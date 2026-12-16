import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { DEMO_ENTRADA } from "../src/nucleo.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  const endereco = servidor.address();
  if (typeof endereco === "object" && endereco) {
    base = `http://127.0.0.1:${endereco.port}`;
  }
});

after(() => servidor.close());

test("health, demo e página", async () => {
  const health = await (await fetch(base + "/api/health")).json();
  assert.deepEqual(health, { ok: true, agente: "ara244", porta: 2440 });
  const demo = await (await fetch(base + "/api/demo")).json();
  assert.equal(demo.organizacao, 53);
  const pagina = await (await fetch(base + "/")).text();
  assert.ok(pagina.includes("MENSAGEM FIXADA"));
  assert.ok(pagina.includes("Ruído × sinal"));
});

test("POST analisar e erro 400", async () => {
  const resp = await fetch(base + "/api/analisar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(DEMO_ENTRADA),
  });
  assert.equal(resp.status, 200);
  const dados = await resp.json();
  assert.equal(dados.mensagens.sinal_pct, 50);
  const erro = await fetch(base + "/api/analisar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  assert.equal(erro.status, 400);
});
