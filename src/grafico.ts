// grafico.ts — SVG determinístico: ruído × sinal e cobertura (demo).
import { demo } from "./nucleo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(): string {
  const d = demo();
  const barras: Array<[string, number, string]> = [
    ["sinal", d.mensagens.sinal_pct, "#38bdf8"],
    ["ruído", d.mensagens.ruido_pct, "#fb7185"],
    ["neutro", 100 - d.mensagens.sinal_pct - d.mensagens.ruido_pct, "#94a3b8"],
    ["regras cobertas", Math.round((d.temas_cobertos * 100) / d.total_temas), "#a78bfa"],
  ];
  let y = 108;
  const linhas = barras.map(([nome, pct, cor]) => {
    const largura = Math.round(420 * pct / 100);
    const linha =
      `<text x="40" y="${y + 15}" font-size="15" fill="#e8f4ff">${esc(nome)}</text>` +
      `<rect x="210" y="${y}" width="${largura}" height="22" rx="11" fill="${cor}"/>` +
      `<text x="${222 + largura}" y="${y + 15}" font-size="15" fill="#e8f4ff">${pct}%</text>`;
    y += 40;
    return linha;
  }).join("\n");
  const altura = y + 36;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${altura}" ` +
    `viewBox="0 0 ${760} ${altura}" font-family="Arial, sans-serif">\n` +
    `<rect width="760" height="${altura}" fill="#081426"/>\n` +
    `<text x="40" y="46" font-size="23" font-weight="bold" fill="#ffffff">ARA 244 — Grupos de Mensagens</text>\n` +
    `<text x="40" y="76" font-size="15" fill="#a9cdf5">demo local: ${esc(d.grupo)} · ` +
    `${d.membros} membros · organização ${d.organizacao}/100 · ` +
    `${d.membros_por_admin} membros por admin</text>\n` +
    linhas + "\n</svg>\n";
}
