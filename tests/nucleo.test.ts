import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, demo, mascarar, ErroGrupo, DEMO_ENTRADA } from "../src/nucleo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { executar } from "../src/main.ts";

test("demo: valores conferidos", () => {
  const d = demo();
  assert.equal(d.membros, 842);
  assert.equal(d.temas_cobertos, 5);
  assert.equal(d.total_temas, 6);
  assert.equal(d.administradores_e_moderadores, 5);
  assert.equal(d.membros_por_admin, 168);
  assert.equal(d.equipe_proporcional, false);
  assert.deepEqual(
    [d.mensagens.total, d.mensagens.sinal, d.mensagens.ruido, d.mensagens.neutro],
    [10, 5, 4, 1]);
  assert.equal(d.mensagens.sinal_pct, 50);
  assert.equal(d.mensagens.ruido_pct, 40);
  assert.equal(d.sinalizadas.length, 4);
  assert.equal(d.organizacao, 53);
  assert.equal(d.simulacao_local, true);
});

test("cobertura: falta só privacidade na demo", () => {
  const d = demo();
  const faltando = d.cobertura_regras.filter((c) => !c.coberto).map((c) => c.tema);
  assert.deepEqual(faltando, ["privacidade"]);
  assert.ok(d.recomendacoes.some((r) => r.includes("privacidade")));
});

test("grupo exemplar do exemplo pontua alto", () => {
  const d = analisar({
    grupo: "Clube", membros: 318,
    regras: ["Respeito, sem ofensa", "Sem spam", "Tópico do grupo: treinos",
      "Horário de silêncio 22h", "Privacidade: fotos só com permissão",
      "Advertência e remoção pela moderação"],
    papeis: [{ nome: "admin", quantidade: 2 }, { nome: "moderador", quantidade: 2 }],
    mensagens: [
      { autor: "coach", texto: "Treino sábado 7h", tipo: "anuncio" },
      { autor: "bia", texto: "Carona?", tipo: "pergunta" },
    ],
  });
  assert.equal(d.temas_cobertos, 6);
  assert.equal(d.equipe_proporcional, true);
  assert.equal(d.mensagens.sinal_pct, 100);
  assert.equal(d.organizacao, 100);
});

test("sinalizadas: motivos da demo", () => {
  const d = demo();
  const motivos = d.sinalizadas.map((s) => (s.motivos as string[]).join("+"));
  assert.deepEqual(motivos, ["link_externo", "link_externo+repeticao",
    "mencao_geral", "caixa_alta"]);
});

test("segredos mascarados", () => {
  assert.equal(mascarar("senha=segredo123 ok"), "senha=•••• ok");
  assert.equal(mascarar("Bearer abc123"), "Bearer ••••");
  const d = analisar({ ...DEMO_ENTRADA, mensagens: [
    { autor: "x", texto: "token=abc999 vazou", tipo: "texto" }] });
  assert.ok(!JSON.stringify(d).includes("abc999"));
  assert.equal((d.sinalizadas[0].motivos as string[])[0], "segredo_exposto");
});

test("erros de entrada", () => {
  assert.throws(() => analisar(null), ErroGrupo);
  assert.throws(() => analisar({ membros: 0, papeis: [{ nome: "admin", quantidade: 1 }],
    mensagens: [] }), ErroGrupo);
  assert.throws(() => analisar({ membros: 10, papeis: [], mensagens: [] }), ErroGrupo);
  assert.throws(() => analisar({ membros: 10,
    papeis: [{ nome: "admin", quantidade: 1 }],
    mensagens: [{ autor: "x", texto: "", tipo: "texto" }] }), ErroGrupo);
});

test("grafico determinístico com valores", () => {
  const g = gerarGrafico();
  assert.equal(g, gerarGrafico());
  assert.ok(g.includes("organização 53/100"));
  assert.ok(g.includes("842 membros"));
});

test("cli: versão e comando desconhecido", () => {
  assert.equal(executar(["--version"]), 0);
  assert.equal(executar(["nada"]), 1);
});
