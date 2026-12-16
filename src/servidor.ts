// servidor.ts — HTTP local do ARA 244, só em 127.0.0.1:2440.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { analisar, demo, ErroGrupo, PORTA_PADRAO, VERSAO } from "./nucleo.ts";
import { PAGINA } from "./pagina.ts";

export { PORTA_PADRAO, VERSAO };
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroGrupo("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroGrupo("corpo não é JSON válido");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const rota = (req.url ?? "/").split("?")[0];
      if (req.method === "GET" && rota === "/") {
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
        });
        res.end(PAGINA);
      } else if (req.method === "GET" && rota === "/api/health") {
        responderJson(res, 200, { ok: true, agente: "ara244", porta: PORTA_PADRAO });
      } else if (req.method === "GET" && rota === "/api/demo") {
        responderJson(res, 200, demo());
      } else if (req.method === "POST" && rota === "/api/analisar") {
        responderJson(res, 200, analisar(await lerJson(req)));
      } else {
        responderJson(res, 404, { erro: "rota não encontrada" });
      }
    } catch (erro) {
      if (erro instanceof ErroGrupo) responderJson(res, 400, { erro: erro.message });
      else responderJson(res, 500, { erro: "erro interno" });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 244 Grupos de Mensagens em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
  return servidor;
}
