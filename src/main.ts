// main.ts — CLI do ARA 244 Grupos de Mensagens.
//
//   bin/ara244 demo
//   bin/ara244 analisar exemplo/grupo-exemplo.json
//   bin/ara244 grafico [arquivo]
//   bin/ara244 serve [--porta 2440]
//   bin/ara244 --version
//
// Nada acessa mensageiros: você fornece regras, papéis e mensagens.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { analisar, demo, ErroGrupo, VERSAO } from "./nucleo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const AJUDA = `ARA 244 · Grupos de Mensagens ${VERSAO}
Organização e regras para grupos grandes, sem sair da máquina.

Uso:
  ./bin/ara244 demo                              demonstração offline
  ./bin/ara244 analisar <arquivo.json>           regras, papéis e ruído × sinal
  ./bin/ara244 grafico [arquivo]                 SVG da demo (padrão: stdout)
  ./bin/ara244 serve [--porta ${PORTA_PADRAO}]          painel em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara244 --version                         versão
  ./bin/ara244 help                              esta ajuda

Segredos nas mensagens aparecem sempre mascarados (••••).
`;

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
      case "version":
        console.log(`ara244 ${VERSAO}`);
        return 0;
      case "demo":
        console.log(JSON.stringify(demo(), null, 2));
        return 0;
      case "analisar": {
        const arquivo = args.find((a) => !a.startsWith("--"));
        if (!arquivo) throw new ErroGrupo("uso: analisar <arquivo.json>");
        const dados = JSON.parse(readFileSync(arquivo, "utf8"));
        console.log(JSON.stringify(analisar(dados), null, 2));
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) {
          writeFileSync(destino, svg);
          console.log(`gráfico gravado em ${destino}`);
        } else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroGrupo(`porta inválida: ${args[i + 1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.log(AJUDA);
        return 1;
    }
  } catch (erro) {
    if (erro instanceof ErroGrupo || erro instanceof SyntaxError ||
        (erro as NodeJS.ErrnoException)?.code === "ENOENT") {
      console.error(`erro: ${(erro as Error).message}`);
      return 1;
    }
    throw erro;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
