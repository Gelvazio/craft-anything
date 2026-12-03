<!-- regra-id: global:niveis-e-modelos · versao: 2026-11-26 15:05 · origem: geo · base: e1949d58e217 -->
# 🎚️ Níveis de tarefa — quem pega o quê

> **Projeto no banco (C58):** no `rules-ai` (e no `aulasenai`, depois do corte) não existe `tasks/STATUS.md`, `task_complete.md`, `RECADOS.md` nem etapa em `.md`: onde esta regra os cita, vale a tabela `quadro_*` equivalente do Supabase (`quadro-de-tarefas.md`, "Cada informação em um lugar só"), lida com a chave `anon` e gravada só pelas RPC. Mudança na tabela de níveis vai para `quadro_decisoes`; a entrega do Haiku é a RPC `entregar`. Nos projetos em `.md`, o texto abaixo vale como está.

> ✅ **Regra C82 (2026-11-20):** o Opus 5.5 pega tarefa em `LEVE`, `MEDIO` e `PESADO` (revoga a C60 para o Opus; o Fable continua fora).
> 🥇 **Regra maior (C50):** modelo mais forte NUNCA pega tarefa de modelo mais fraco — `regra-maior.md`.
> 🧠 **Regra C52:** o nível e o modelo de toda subtarefa são SEMPRE escolhidos pelo Jev AI; NUNCA, JAMAIS
> pela IA sozinha — `ciclo-da-task.md` (seção do Jev) e `jev.md`.

Cada subtarefa tem um **nível**, para que modelos mais fracos façam as tarefas simples e o modelo
forte fique com as difíceis. Vale para **todas as IAs**. Reserva: `frentes-e-reserva.md`.

## Os 3 níveis

| Nível | Em palavras simples | Sinais |
|---|---|---|
| `PESADO` | difícil | banco (SQL, RLS, RPC, seeds), login/papéis/permissões, chaves ou segredos, segurança, arquitetura, mais de 3 arquivos ligados, mudança em massa, apagar dados |
| `MEDIO` | média | código com lógica (JS, Python, geradores, telas), de 1 a 3 arquivos |
| `LEVE` | fácil | só `.md`, textos, linhas do quadro, formatação, configuração simples sem lógica |

- **O sinal mais restritivo vence** ("1 arquivo, mas é SQL" = `PESADO`). **Na dúvida, sobe o nível.**
- **Exceção C86:** nos bots do OpenBot, tarefa que muda código é tratada como `LEVE` (seção "C86", abaixo).

## Quem pega cada nível

| Ferramenta | `LEVE` | `MEDIO` | `PESADO` |
|---|---|---|---|
| **Claude Code** | Haiku 5.5, ou Opus 5.5 (C82) | Sonnet, ou Haiku 5.5 com `effort xhigh` (C70), ou Opus 5.5 (C82) | **Sonnet, com `effort xhigh`** (C61), ou Opus 5.5 (C82) |
| **Gemini CLI** | Flash | Pro | ⛔ |
| **Antigravity** | Gemini Flash | ⛔ | ⛔ |
| **Grok** | rápido | principal | ⛔ |
| **DeepSeek** | V4 Flash | raciocínio, ou V4 Pro (C71) | ✅ só V4 Pro, com `effort high` (C81) |
| **OpenCode** | DeepSeek V4 Flash (`deepseek-flash`) | DeepSeek V4 Flash com thinking (`deepseek-flash`) | ⛔ (C61) |
| **Codex** / **Cursor** | ✅ | ✅ | ⛔ |
| **Qoder** | ✅ | ✅ | ⛔ |
| **Devin** (SWE-2) | ✅ | ✅ (C85: 50% do `MEDIO`) | ✅ (C64) |
| **Copilot** | ✅ | ✅ | ⛔ |
| **Qwen** | ✅ (C84) | ⛔ | ⛔ |

- `LEVE` é **Haiku 5.5** (Claude Code) **ou DeepSeek V4 Flash** — a coluna `Modelo` do quadro grava
  `só Haiku 5.5 ou DeepSeek V4 Flash` (C53, 2026-10-24; o nome era escrito "V4.1" e foi corrigido
  para V4 Flash em 2026-11-20, decisão do usuário). Ordem no `LEVE`: C84, abaixo.
  **(2026-11-09, ordem do usuário): Devin (SWE-2) também pega `LEVE`** — a coluna `Modelo` pode
  gravar `LEVE · Haiku 5.5, DeepSeek V4 Flash ou Devin (SWE-2)`; a linha do Devin na matriz já
  marcava `✅` nos 3 níveis (C64), só faltava esta liberação na coluna Modelo.
- ⚡ **C61 (2026-11-01, ordem do usuário): TODA tarefa `PESADO` vai para o Sonnet, com `effort xhigh`** — a coluna `Modelo`
  grava `PESADO · só Sonnet · effort xhigh`; Fable e DeepSeek **não** pegavam `PESADO` (o Opus pega desde a C82) — o DeepSeek volta a pegar pela C65 e, desde a C81, só o V4 Pro (abaixo).
  **C64 (2026-11-01, ordem do usuário): Devin (SWE-2) também pega `PESADO`** — a coluna `Modelo` pode
  gravar `PESADO · só Sonnet ou Devin (SWE-2 High Lightning) · effort xhigh`; Copilot segue `⛔`.
  **C65 (2026-11-01, ordem do usuário): DeepSeek V4 Flash, com `effort high`, também pega `PESADO`**
  — a coluna `Modelo` pode gravar `PESADO · só Sonnet, Devin (SWE-2 High Lightning) ou DeepSeek V4 Flash · effort xhigh/high`;
  DeepSeek V4 Pro e DeepSeek raciocínio seguem fora do `PESADO` (C61). *(Substituída pela C81.)*
  ⚡ **C81 (2026-11-20, ordem do usuário): no `PESADO`, o DeepSeek é só o V4 Pro, com `effort high`**
  (substitui a C65) — a coluna `Modelo` pode gravar
  `PESADO · só Sonnet, Devin (SWE-2 High Lightning) ou DeepSeek V4 Pro · effort xhigh/high`.
  DeepSeek V4 Flash e raciocínio ficam fora do `PESADO`; o V4 Pro segue também em `MEDIO` (C71).
- ⚡ **C82 (2026-11-20, ordem do usuário): Opus 5.5 liberado em `LEVE`, `MEDIO` e `PESADO`** (altera a
  C60 e a `opus-so-sob-pedido.md`), sem pedido por tarefa. Motivo: os bots do OpenBot rodam no Opus 5.5
  e precisam reservar e entregar no quadro. Fable segue fora.
- ⚡ **C70 (2026-11-03, ordem do usuário): Haiku 5.5 com `effort xhigh` pega `MEDIO`** — a coluna
  `Modelo` pode gravar `MEDIO · só Sonnet ou Haiku 5.5 · effort xhigh`. `PESADO` segue sem Haiku.
  O histórico abaixo (C35, C37, C48) fica só como registro:
- (histórico) `PESADO` exigia **Claude Code com Sonnet, Opus 5.5 ou superior, ou Fable, ou DeepSeek** — no **OpenCode**,
  com `deepseek-v4-pro` (C35 e C37, 2026-10-18; altera a C22: o DeepSeek deixou de ser `⛔` em
  `PESADO`; C48, 2026-10-22: o Sonnet também pega `PESADO`).
- ⛔ **NUNCA executar subtarefa que não é do seu modelo** (C2, 2026-10-16 22:53): cada IA só pega
  os níveis marcados na **sua** linha — no Claude Code, Haiku `LEVE` **e** `MEDIO` (este só com `effort xhigh`, C70), Sonnet `MEDIO` **e** `PESADO`
  (C48, C61); o Fable não pega tarefa; o Opus 5.5 pega em qualquer nível (C82). Nem acima nem abaixo, e **sem exceção**.
- A tabela é do usuário: mudança nela vai para o "Registro de decisões" do `tasks/STATUS.md`.
- Regras de banco (quem pode falar com o banco, produção) são do projeto.

## Ordem de reserva das pagas (C84)

⚡ **C84 (2026-11-20, ordem do usuário):** quando a IA da vez bate o limite ou falha, a tarefa
passa para a próxima desta lista:

1. Claude Code — assinatura 01 (conta principal)
2. Claude Code — assinatura 02
3. Codex
4. Devin AI
5. Gemini
6. DeepSeek
7. Grok
8. Qwen

- **Ordem no `LEVE`** (emenda de 2026-11-20, decisão do usuário: "Sim, DeepSeek V4 Flash"):
  1. IA grátis — gateway FREE-LLM-API (`C:\fontes\FREE-LLM-API`), pelo BOT FREE-LLM-API;
  2. DeepSeek V4 Flash;
  3. Claude Code — Haiku 5.5.

  Se as três falharem, segue a lista acima, pulando quem já foi tentado. O gateway grátis vale só
  no `LEVE`; `MEDIO` e `PESADO` começam direto nas pagas, nesta ordem. Tarefa que muda código
  não usa esta ordem: vai ao Executor Leve (C86).
- **A ordem nunca troca o nível da tarefa:** cada IA da lista só pega o nível que a matriz acima
  permite (C50, C81, C82); se a próxima não puder pegar aquele nível, pula para a seguinte.
- **No `MEDIO`, metade começa no Devin:** ver a C85, abaixo.

## Devin no `MEDIO` (C85)

⚡ **C85 (2026-11-20, ordem do usuário: "ele deve fazer medio tambem"; "50% dos nivel medio, e pro
deepseek se ele n tiver mais credito"):** emenda a C84 só no `MEDIO`.

- **50% do `MEDIO` vai para o Devin:** quem distribui (o Coordenador Líder ou outro líder) alterna
  as tarefas `MEDIO`: 1 vai para um bot com o Devin como IA principal, a seguinte para os outros
  executores, e assim por diante. A conta é feita no quadro (subtarefas `MEDIO` com IA Devin).
- **Devin sem crédito, no limite ou com falha → DeepSeek V4 Pro** (`MEDIO` pela C71); depois segue a
  ordem da C84, pulando quem já foi tentado. A outra metade segue a C84 desde o 1º item.
- **Modelo do Devin no `MEDIO`:** SWE-2. No OpenBot, o provedor Devin só oferece o SWE-2 dentro de
  um Fusion: usar um Fusion com **SWE-2 Medium**, nunca um Fusion com Fable (o Fable não pega
  tarefa). A coluna `Modelo` segue o padrão C71: `MEDIO · só Sonnet, DeepSeek V4 Pro ou Devin (SWE-2) · effort medium`.
- `LEVE` e `PESADO` não mudam: no `PESADO` o Devin segue pela C64.
- A conta dos 50% conta só as tarefas `MEDIO` que sobram depois da C86 (código vai ao Executor Leve).

## Código, conferência e revisão nos bots do OpenBot (C86)

⚡ **C86 (2026-11-26, ordem do usuário):** nos bots do OpenBot (`openbots/bots.json`):

1. **Tarefa que muda código = `LEVE` e vai sempre ao EXECUTOR-LEVE** (ocupado → EXECUTOR-LEVE-2), **mesmo
   que o Jev dê `MEDIO`**. Vale **no lugar** da ordem do `LEVE` (IA grátis do FREE-LLM-API, C84) e dos
   executores médios. A mensagem leva `JEV: LEVE` e cita a C86; o quadro grava o nível `LEVE`.
   - **Exceções** (seguem o nível do Jev e a ordem de sempre, C84/C85): layout do Controle Mercadoria;
     frontend com 2 ou mais partes independentes.
   - O Jev segue classificando (C52); a C86 só decide **quem executa**. `PESADO` não muda (C61, C64, C81).
2. **Conferência de código** (checar o código entregue) vai a um **EXECUTOR-MEDIO** (1, 2 ou 3).
   Rodar testes segue a C63 (agente Haiku).
3. **Revisão** vai ao **EXECUTOR-LEVE**.
- A C86 não muda a matriz "Quem pega cada nível" nem a equipe de subagentes do Claude Code (C41, C73).

## Como usar

- **Reserva com IA + modelo:** "Em uso por" = `<IA (modelo)> (<frente>) (desde <data hora>)`. É
  assim que se sabe o nível máximo de quem reservou.
- Cada IA só pega subtarefa do **seu** nível (a coluna **Modelo** do quadro diz qual). Sem
  subtarefa livre do seu nível → não pega nenhuma e avisa o usuário.
- **Onde fica o nível:** 1º item da seção da subtarefa na etapa —
  `- **Nível:** MEDIO — motivo curto` (o sinal que decidiu).
- **Quem classifica:** **sempre o Jev** (C52). Quem cria ou divide a subtarefa **não escreve** o
  nível: roda `node scripts/jev.mjs classificar --id <ID> --gravar`. Subtarefa sem nível → o Jev
  classifica antes de alguém pegar; sem o Jev, recebe o padrão C71 (`MEDIO · só Sonnet, DeepSeek V4 Pro ou Devin (SWE-2) · effort medium`).
- Subtarefa de outro nível → liberar a reserva, reclassificar ou dividir; ⛔ nunca mudar o nível
  para caber na sua ferramenta.

## Quem classifica: o Jev (C47)

- Subtarefa **sem nível** é classificada pelo Jev (`node scripts/jev.mjs classificar --gravar`,
  `jev.md`): com confiança ≥ 0,80 ele grava nível, modelo e `effort`, podendo **subir ou baixar**;
  abaixo disso, vale o sinal mais restritivo que o **próprio comando do Jev** aplica (**na dúvida,
  sobe o nível**). Se o Jev **falhar ou estiver desligado**, nada é gravado (C52).
- Fica em cada subtarefa o campo `JEV-AI-SUGGESTION: SIM|NAO` (`SIM` = o Jev escolheu).
- Nível escrito por pessoa não é reclassificado sem `--reclassificar` pedido pelo usuário. A matriz
  "quem pega cada nível" continua do usuário; o Jev não a altera.

## Equipe de agentes do Claude Code

O líder (de qualquer modelo; o Opus também executa desde a C82) reserva **uma subtarefa
por vez**, delega ao agente do nível (`executor-leve` = Haiku, `executor-medio` = Sonnet,
`executor-pesado` = **Sonnet `xhigh`**, C61) e valida a entrega. O líder reserva (commit + push da reserva) e edita o quadro; o `classificador-tarefas` só
grava a linha `- **Nível:**` nas etapas.

**Commit e push da entrega são do modelo que executa a subtarefa (C73, 2026-11-04; substitui a C41).** O texto abaixo, da C41, vale só para a conferência: Quando o executor entrega, o Haiku
(`executor-leve`) confere (arquivos, sintaxe e o registro da Verificação), move a linha para o
`task_complete.md` no mesmo commit e dá o push. Em entrega `PESADO` ele confere só arquivos,
sintaxe e Verificação, sem consultar banco. Se achar problema, **não commita** e cria na mesma mãe
a subtarefa `Verificação: <problema>` (C26), sem nível, modelo nem `effort` (o Jev classifica, C52; Jev fora: padrão C71). O Haiku executa `MEDIO` só com
`effort xhigh` (C70) e nunca `PESADO` (C22). Sessão que trabalha sozinha, sem equipe, mantém o fluxo
normal: quem executa commita.

Quem **executa** é o agente do nível: na reserva vai o modelo dele, ex.:
`Claude Code (Haiku 5.5 · executor-leve; líder Opus 5.5) (<frente>) (desde …)`.
