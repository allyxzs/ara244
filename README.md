# ARA 244 — Grupos de Mensagens

![Demonstração do ARA 244](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo: mensagem fixada azul com alfinete">

**Organização e regras para grupos grandes — a mensagem fixada, a equipe e o ruído, medidos.**

O ARA 244 audita a organização do seu grupo a partir de dados que você
fornece: confere se as regras fixadas cobrem os seis temas essenciais
(respeito, spam, tópico, horário, privacidade e moderação), mede a
proporção de administradores/moderadores por membro, classifica as
mensagens recentes em sinal, ruído e neutro, e sinaliza amostras
problemáticas (link externo, repetição, `@todos`, caixa alta, segredo
exposto). No fim, um índice de organização de 0 a 100 com
recomendações. TypeScript no Node 22+ (type stripping), zero
dependências.

> **Ressalva honesta:** a classificação sinal/ruído segue o `tipo` que
> você informa para cada mensagem e a cobertura de regras é por
> palavras-chave — é um espelho para organizar, não um moderador
> automático. Quem decide advertência e remoção são pessoas.

## O que ele faz

- **Cobertura das regras fixadas** — tema a tema, com sugestão pronta
  para o que falta.
- **Papéis proporcionais** — admins + moderadores por membro, com
  alerta quando a equipe fica enxuta (acima de ~150 membros por pessoa).
- **Ruído × sinal** — anúncios, perguntas, respostas, fixadas e
  arquivos são sinal; links, mídias soltas, correntes, bom-dia em massa
  e fora de tópico são ruído. Medidor visual na interface.
- **Mensagens sinalizadas** — motivos claros, segredos mascarados
  (`token=••••`, `Bearer ••••`).
- **Índice de organização** — combina cobertura, sinal, equipe e
  sinalizações.

## Formato de entrada (JSON)

```json
{
  "grupo": "Clube de Corrida do Parque",
  "membros": 318,
  "regras": ["Respeito acima de tudo, sem ofensa."],
  "papeis": [{"nome": "admin", "quantidade": 2},
             {"nome": "moderador", "quantidade": 2},
             {"nome": "membro", "quantidade": 314}],
  "mensagens": [
    {"autor": "coach", "papel": "admin",
     "texto": "Treino de sábado sai às 7h.", "tipo": "anuncio"}
  ]
}
```

Tipos de sinal: `anuncio`, `pergunta`, `resposta`, `fixada`, `arquivo`.
Tipos de ruído: `link`, `midia`, `fora_de_topico`, `corrente`,
`bom_dia`. Qualquer outro tipo conta como neutro. Veja
`exemplo/grupo-exemplo.json`.

## Demonstração (valores conferidos)

```console
$ ./bin/ara244 demo
```

A demo embutida (simulação local, referência 2026-12-16) é o grupo
"Moradores do Bairro Central": **842 membros**, regras cobrindo **5 de
6 temas** (falta privacidade), **5 admins/moderadores** — 168 membros
por pessoa da equipe, enxuta — e, de 10 mensagens recentes, **50%
sinal, 40% ruído** e 10% neutro, com 4 sinalizadas. **Índice de
organização 53/100**.

![Interface: azul-vidro com mensagem fixada](assets/print.png)

![Gráfico: ruído × sinal e cobertura](assets/grafico.svg)

## Como rodar

Pré-requisito: Node 22.18+. Sem dependências externas.

```bash
./bin/ara244 demo                              # demonstração offline
./bin/ara244 analisar exemplo/grupo-exemplo.json
./bin/ara244 grafico assets/grafico.svg        # regenera o gráfico
./bin/ara244 serve                             # http://127.0.0.1:2440
./bin/ara244 --version
```

## Interface web

`./bin/ara244 serve` sobe o painel azul-vidro em
**http://127.0.0.1:2440** (somente localhost): mensagem fixada com as
regras numeradas e pílulas de cobertura, papéis com contadores grandes,
medidor ruído × sinal, mensagens sinalizadas, recomendações e
formulário para colar o JSON do seu grupo.

API JSON local:

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara244","porta":2440}` |
| `GET /api/demo` | a auditoria da demo (simulação local) |
| `POST /api/analisar` | corpo JSON do grupo → cobertura, papéis, ruído × sinal e índice |

## Testes

```bash
make test    # node --test: núcleo, cobertura, máscaras, servidor
make check   # testes + grafico byte a byte + demo + exemplo
```

## Privacidade

Local e privado por construção: nenhum mensageiro é acessado, o JSON é
lido do seu disco, a interface escuta só em `127.0.0.1`, segredos são
mascarados antes de qualquer saída e não há contas nem telemetria.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
