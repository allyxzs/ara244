// nucleo.ts — ARA 244 Grupos de Mensagens.
// Organização e regras para grupos grandes, 100% local: confere a
// cobertura das regras fixadas (respeito, spam, tópico, horário,
// privacidade, moderação), a proporção de administradores por membro e
// a relação ruído × sinal das mensagens recentes, sinalizando amostras
// problemáticas com segredos mascarados. Nenhum mensageiro é acessado.

export const VERSAO = "1.0.0";
export const PORTA_PADRAO = 2440;

export class ErroGrupo extends Error {}

export interface PapelEntrada {
  nome: string;
  quantidade: number;
}

export interface MensagemEntrada {
  autor: string;
  papel?: string;
  texto: string;
  tipo: string;
}

export interface Entrada {
  grupo: string;
  membros: number;
  regras: string[];
  papeis: PapelEntrada[];
  mensagens: MensagemEntrada[];
}

const TIPOS_SINAL = new Set(["anuncio", "pergunta", "resposta", "fixada", "arquivo"]);
const TIPOS_RUIDO = new Set(["link", "midia", "fora_de_topico", "corrente", "bom_dia"]);

const COBERTURA: Array<{ tema: string; palavras: string[]; sugestao: string }> = [
  { tema: "respeito", palavras: ["respeit", "ofensa", "xingamento"],
    sugestao: "adicione uma regra de respeito e convivência" },
  { tema: "spam", palavras: ["spam", "propaganda", "divulgacao", "link"],
    sugestao: "proíba spam/propaganda sem autorização" },
  { tema: "topico", palavras: ["topico", "tema do grupo", "assunto do grupo", "fora de topico"],
    sugestao: "defina o tópico do grupo e o que fica fora dele" },
  { tema: "horario", palavras: ["horario", "madrugada", "silencio"],
    sugestao: "combine horário de silêncio (ex.: 22h–7h)" },
  { tema: "privacidade", palavras: ["privacidade", "dados pessoais", "foto sem", "print"],
    sugestao: "proteja privacidade: nada de dados/fotos de terceiros sem permissão" },
  { tema: "moderacao", palavras: ["advertencia", "remocao", "banimento", "moderacao"],
    sugestao: "explique advertência e remoção: quem decide e em que casos" },
];

export function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function mascarar(texto: string): string {
  return String(texto)
    .replace(/\b(token|senha|password|api[_-]?key|segredo)\s*=\s*\S+/gi, "$1=••••")
    .replace(/\bBearer\s+\S+/gi, "Bearer ••••")
    .replace(/\b([\w.+-])[\w.+-]*@([\w-]+\.[\w.-]+)/g, "$1•••@$2")
    .replace(/\b\d[\d .-]{7,}\d\b/g, (m) => "••••" + m.replace(/\D/g, "").slice(-4));
}

function inteiro(valor: unknown, campo: string, minimo = 0): number {
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor < minimo) {
    throw new ErroGrupo(`campo ${campo} precisa ser número >= ${minimo}`);
  }
  return Math.trunc(valor);
}

export function validarEntrada(bruto: unknown): Entrada {
  if (typeof bruto !== "object" || bruto === null) {
    throw new ErroGrupo("entrada precisa ser um objeto JSON");
  }
  const d = bruto as Record<string, unknown>;
  const grupo = typeof d.grupo === "string" && d.grupo.trim() ? d.grupo : "Grupo sem nome";
  const membros = inteiro(d.membros, "membros", 1);
  const regras = Array.isArray(d.regras)
    ? d.regras.filter((r): r is string => typeof r === "string" && r.trim() !== "")
    : [];
  if (!Array.isArray(d.papeis) || d.papeis.length === 0) {
    throw new ErroGrupo("informe os papéis em 'papeis' (admin, moderador, membro…)");
  }
  const papeis = d.papeis.map((p, i) => {
    const papel = p as Record<string, unknown>;
    if (typeof papel.nome !== "string" || !papel.nome.trim()) {
      throw new ErroGrupo(`papel ${i + 1} sem nome`);
    }
    return { nome: papel.nome, quantidade: inteiro(papel.quantidade, `papeis[${i}].quantidade`) };
  });
  if (!Array.isArray(d.mensagens)) {
    throw new ErroGrupo("'mensagens' precisa ser uma lista");
  }
  const mensagens = d.mensagens.map((m, i) => {
    const msg = m as Record<string, unknown>;
    if (typeof msg.texto !== "string" || !msg.texto.trim()) {
      throw new ErroGrupo(`mensagem ${i + 1} sem texto`);
    }
    return {
      autor: typeof msg.autor === "string" ? msg.autor : "anonimo",
      papel: typeof msg.papel === "string" ? msg.papel : "membro",
      texto: msg.texto,
      tipo: typeof msg.tipo === "string" ? normalizar(msg.tipo) : "texto",
    };
  });
  return { grupo, membros, regras, papeis, mensagens };
}

export function analisar(bruto: unknown) {
  const entrada = validarEntrada(bruto);
  const regrasNorm = entrada.regras.map(normalizar).join(" \n ");
  const cobertura = COBERTURA.map((c) => ({
    tema: c.tema,
    coberto: c.palavras.some((p) => regrasNorm.includes(p)),
    sugestao: c.sugestao,
  }));
  const temasCobertos = cobertura.filter((c) => c.coberto).length;

  const admins = entrada.papeis
    .filter((p) => /admin|moderador/.test(normalizar(p.nome)))
    .reduce((soma, p) => soma + p.quantidade, 0);
  const membrosPorAdmin = admins > 0 ? Math.round(entrada.membros / admins) : entrada.membros;
  const equipeOk = admins > 0 && membrosPorAdmin <= 150;

  let sinal = 0;
  let ruido = 0;
  let neutro = 0;
  const porTipo: Record<string, number> = {};
  const sinalizadas: Array<Record<string, unknown>> = [];
  const vistos = new Set<string>();
  for (const m of entrada.mensagens) {
    porTipo[m.tipo] = (porTipo[m.tipo] ?? 0) + 1;
    if (TIPOS_SINAL.has(m.tipo)) sinal++;
    else if (TIPOS_RUIDO.has(m.tipo)) ruido++;
    else neutro++;
    const motivos: string[] = [];
    if (/\b(token|senha|password|api[_-]?key)\s*=|Bearer\s+\S+/i.test(m.texto)) {
      motivos.push("segredo_exposto");
    }
    if (/https?:\/\/|www\./i.test(m.texto)) motivos.push("link_externo");
    if (/@todos|@all|@everyone/i.test(m.texto)) motivos.push("mencao_geral");
    const letras = [...m.texto].filter((c) => /\p{L}/u.test(c));
    if (letras.length >= 10 &&
        letras.filter((c) => c === c.toUpperCase() && c !== c.toLowerCase()).length /
          letras.length > 0.7) {
      motivos.push("caixa_alta");
    }
    const chave = normalizar(m.autor) + "|" + normalizar(m.texto);
    if (vistos.has(chave)) motivos.push("repeticao");
    vistos.add(chave);
    if (motivos.length > 0) {
      sinalizadas.push({
        autor: mascarar(m.autor), papel: m.papel, texto: mascarar(m.texto),
        tipo: m.tipo, motivos,
      });
    }
  }
  const total = entrada.mensagens.length;
  const sinalPct = total > 0 ? Math.round((sinal * 100) / total) : 0;
  const ruidoPct = total > 0 ? Math.round((ruido * 100) / total) : 0;

  let organizacao = Math.round((temasCobertos / COBERTURA.length) * 40) +
    Math.round(sinalPct * 0.4) + (equipeOk ? 20 : admins > 0 ? 8 : 0) -
    sinalizadas.length * 2;
  organizacao = Math.max(0, Math.min(100, organizacao));

  const recomendacoes: string[] = [];
  for (const c of cobertura) {
    if (!c.coberto) recomendacoes.push(c.sugestao);
  }
  if (admins === 0) {
    recomendacoes.push("nomeie ao menos um administrador/moderador");
  } else if (!equipeOk) {
    recomendacoes.push(
      `equipe enxuta demais: ${membrosPorAdmin} membros por admin/moderador ` +
      "(mire até ~150) — recrute moderadores");
  }
  if (ruidoPct >= 40) {
    recomendacoes.push("ruído alto: crie um tópico/canal só para links e mídias");
  }
  if (sinalizadas.length > 0) {
    recomendacoes.push("revise as mensagens sinalizadas e reforce a regra correspondente");
  }
  if (recomendacoes.length === 0) {
    recomendacoes.push("grupo bem organizado: regras completas, equipe proporcional e sinal alto");
  }

  return {
    grupo: mascarar(entrada.grupo),
    simulacao_local: true,
    membros: entrada.membros,
    regras_fixadas: entrada.regras.map(mascarar),
    cobertura_regras: cobertura,
    temas_cobertos: temasCobertos,
    total_temas: COBERTURA.length,
    papeis: entrada.papeis,
    administradores_e_moderadores: admins,
    membros_por_admin: membrosPorAdmin,
    equipe_proporcional: equipeOk,
    mensagens: {
      total, sinal, ruido, neutro,
      sinal_pct: sinalPct, ruido_pct: ruidoPct,
      por_tipo: Object.fromEntries(Object.entries(porTipo).sort()),
    },
    sinalizadas,
    organizacao,
    recomendacoes,
    nota: "análise local dos dados que você forneceu; nenhum mensageiro foi acessado",
  };
}

export const DEMO_ENTRADA: Entrada = {
  grupo: "Moradores do Bairro Central",
  membros: 842,
  regras: [
    "Respeito sempre: sem ofensa nem xingamento.",
    "Nada de spam ou propaganda sem autorização da moderação.",
    "Assunto do grupo: avisos e vida do bairro; política fica fora.",
    "Horário de silêncio das 22h às 7h, salvo emergência.",
  ],
  papeis: [
    { nome: "admin", quantidade: 2 },
    { nome: "moderador", quantidade: 3 },
    { nome: "membro", quantidade: 837 },
  ],
  mensagens: [
    { autor: "síndica", papel: "admin", texto: "Assembleia quinta, 19h, no salão.", tipo: "anuncio" },
    { autor: "paulo", papel: "membro", texto: "Alguém sabe do vazamento da rua B?", tipo: "pergunta" },
    { autor: "rita", papel: "moderador", texto: "A concessionária já foi acionada, previsão 14h.", tipo: "resposta" },
    { autor: "joao", papel: "membro", texto: "ganhe dinheiro https://exemplo.invalid/oferta", tipo: "link" },
    { autor: "maria", papel: "membro", texto: "Bom dia, bairro lindo!", tipo: "bom_dia" },
    { autor: "pedro", papel: "membro", texto: "Foto do pôr do sol de ontem", tipo: "midia" },
    { autor: "lucia", papel: "membro", texto: "Ata da última assembleia em anexo.", tipo: "arquivo" },
    { autor: "joao", papel: "membro", texto: "ganhe dinheiro https://exemplo.invalid/oferta", tipo: "link" },
    { autor: "ana", papel: "membro", texto: "@todos feira de sábado confirmada na praça", tipo: "anuncio" },
    { autor: "carlos", papel: "membro", texto: "QUEM MEXEU NA MINHA VAGA DE NOVO???", tipo: "texto" },
  ],
};

export function demo() {
  return { ...analisar(DEMO_ENTRADA), data_referencia: "2026-12-16" };
}
