---
name: gerador-aulas
description: Gera pelo DeepSeek (thinking desligado, em paralelo, com validação e barra de progresso no quadro) as atividades objetivas de 50 questões, o conteúdo das aulas (CONTEUDO/AULA-NN) e as ementas EMENTA-CHALKIE-AI.md das UCs de MATERIAIS/COMUM. Use quando pedirem "gerar objetivas", "gerar aulas", "gerar ementas", "atividades que faltam", "GERADOR-AULAS" ou para rodar o lote de aulas de MATERIAIS/COMUM.
---

# GERADOR-AULAS — objetivas, aulas e ementas pelo DeepSeek

Fonte única: `.agents/skills/GERADOR-AULAS/` do `rules-ai` (as cópias nas IAs são geradas por
`sincronizar.mjs`; não editar as cópias). Regras que valem aqui: `deepseek-sem-thinking.md`,
`atividades-banco.md` do aulasenai (tamanho: objetiva = 50 questões) e "você como aluno consultor"
(sem empresa fictícia).

## O que faz

Três geradores, todos pelo **DeepSeek** com thinking desligado (o Claude só roda o comando: a
geração não gasta tokens dele):

1. **Objetivas** (`gerar-objetivas.mjs` + `rodar-lote.mjs`): para cada aula
   `MATERIAIS/COMUM/<UC>/CONTEUDO/AULA-NN-*.md` gera
   `ATIVIDADES/CONTEUDO/ATIVIDADES-AULA-NN-50-QUESTOES.md` (cabeçalho + 50 itens com `**Gabarito:**`).
2. **Aulas** (`gerar-aulas.mjs` + `rodar-aulas.mjs`, 2026-11-17): gera o conteúdo
   `CONTEUDO/AULA-NN-SLUG.md` a partir da `EMENTA-CHALKIE-AI.md` + `PLANO-AULAS.md` da UC,
   nas 10 partes da aula (`docs/regras/materias.md` §3). Acha a ementa/plano sozinho em
   `MATERIAIS/<CURSO>/<UC>/`; `--ementa`/`--plano`/`--curso`/`--nome`/`--secao` desempata.
   `--faltantes` gera só as aulas do plano sem arquivo em `CONTEUDO/`.
3. **Ementas** (`gerar-ementas.mjs` + `rodar-ementas.mjs`, 2026-11-17): extrai a seção da UC da
   `EMENTA-PRINCIPAL-*.md` do curso e gera o `EMENTA-CHALKIE-AI.md` no padrão do projeto.
   Seção ambígua (ex.: INTRODUCAO-TIC) pede `--nome "<nome oficial>"` ou `--secao "<título>"`.

- **Thinking desligado** sempre (o cliente do `rules-ai` já envia `thinking: disabled`).
- **Só grava se a validação passar** (estrutura de cada tipo); até 2 tentativas por item, com os
  problemas da validação devolvidos ao modelo na tentativa seguinte.
- Objetivas: 50 itens em ordem, 4 alternativas A–D, gabarito equilibrado, sem comando repetido,
  sem "Ltda"/"S.A.". Aulas: 10 seções, roteiro com total, tamanho mínimo, sem gabarito.
  Ementas: campos e seções oficiais, sem inventar conteúdo. **Um professor revisa o conteúdo.**

## Pré-requisitos

- `DEEPSEEK_API_KEY` no ambiente (variável de usuário do Windows; nunca em arquivo nem no chat).
- `rules-ai` em `C:/fontes/rules-ai` (ou `RULES_AI=<pasta>`), de onde sai o cliente da DeepSeek.
- Rodar na raiz do projeto (`aulasenai`), ou passar `--raiz <pasta MATERIAIS/COMUM>`.

## Comandos

Caminho dos scripts: a pasta desta skill (`.../GERADOR-AULAS/scripts/`).

```bash
# uma aula
node scripts/gerar-objetivas.mjs INTRODUCAO-INDUSTRIA-40 02

# várias aulas EM PARALELO (UC:aulas); mostra linha por aula, tokens e custo
node scripts/rodar-lote.mjs INTRODUCAO-INDUSTRIA-40:02,03,04 SAUDE-E-SEGURANCA-NO-TRABALHO:01,02

# só as aulas que ainda não têm objetiva (todas as UCs, ou as UCs citadas)
node scripts/rodar-lote.mjs --faltantes
node scripts/rodar-lote.mjs --faltantes INTRODUCAO-A-QUALIDADE-E-PRODUTIVIDADE

# validar um arquivo existente, sem chamar a API (custo zero)
node scripts/gerar-objetivas.mjs --validar MATERIAIS/COMUM/<UC>/ATIVIDADES/CONTEUDO/ATIVIDADES-AULA-01-50-QUESTOES.md

# conteúdo de uma aula (CONTEUDO/AULA-NN-SLUG.md) e lote de aulas
node scripts/gerar-aulas.mjs SAUDE-E-SEGURANCA-NO-TRABALHO 01
node scripts/rodar-aulas.mjs --faltantes CRIACAO-E-MANIPULACAO-DE-BANCO-DADOS
node scripts/gerar-aulas.mjs --validar MATERIAIS/COMUM/<UC>/CONTEUDO/AULA-01-*.md

# ementa chalkie de uma UC a partir da ementa principal do curso
node scripts/gerar-ementas.mjs SAUDE-E-SEGURANCA-NO-TRABALHO --fonte MATERIAIS/<CURSO>/EMENTA-PRINCIPAL-<CURSO>.md
node scripts/rodar-ementas.mjs --fonte MATERIAIS/<CURSO>/EMENTA-PRINCIPAL-<CURSO>.md --comum UC1 UC2 UC3
node scripts/gerar-ementas.mjs --validar MATERIAIS/<CURSO>/<UC>/EMENTA-CHALKIE-AI.md
```

No Windows, em PowerShell, carregue a chave do registro antes (a sessão antiga não a vê):
`$env:DEEPSEEK_API_KEY = [Environment]::GetEnvironmentVariable("DEEPSEEK_API_KEY","User")`.

## Custo (medido em 2026-11-17, `deepseek-flash`, thinking desligado)

- ~US$ 0,006 por aula (≈10 mil tokens de entrada e 7 mil de saída); as 15 aulas do primeiro lote
  custaram ~US$ 0,21 já contando as repetições. Preço fora do pico; no pico (01–04 e 06–10 UTC, seg a
  sex) é o dobro. Concorrência aceita pela conta: 2.500 chamadas simultâneas no `deepseek-flash`.
- Aula que falha 3 rodadas (conteúdo curto, perguntas repetidas) fica sem arquivo: gerar com menos
  questões, como a aula 03 de INTRODUCAO-TIC (25), é decisão do usuário. Regra do projeto: 3 falhas
  → 1 tentativa com `DEEPSEEK_MODELO=deepseek-v4-pro`; se falhar, Claude Code Sonnet xhigh
  (`aulasenai/.claude/rules/atividades-banco.md`).
- **Aula completa** (`gerar-aulas`): medido em 2026-11-17 com `deepseek-v4-pro` — ~1,5 mil tokens
  de entrada (ementa + plano) e ~6 mil de saída → **≈ US$ 0,013 fora do pico / US$ 0,027 no pico**
  por aula. Com `deepseek-flash` sai mais barato, mas o texto corrido rende menos.
- **Ementa** (`gerar-ementas`): extrai só a seção da UC da ementa principal (~2–5 mil tokens de
  entrada) → centavos de real por UC.

## Depois de gerar

1. Ler uns 10 itens por UC (a estrutura é validada, o conteúdo não).
2. Commit só dos arquivos novos (`git add <pasta>/ATIVIDADES/CONTEUDO/ATIVIDADES-AULA-*-50-QUESTOES.md`);
   `*QUESTOES.md` já está no `.vercelignore` (o gabarito fica fora do site).
3. O HTML e o banco seguem o fluxo normal do projeto (`gerar_atividades.py`, seeds).

## Barra de progresso no painel

O `rodar-lote.mjs` grava o percentual do lote (aulas concluídas ÷ total) na subtarefa do quadro.
Antes de rodar, reserve a subtarefa e defina `GERADOR_SUBTAREFA` (ex.: `aulasenai:MAE.4`),
`QUADRO_FRENTE` (a frente que reservou), `SUPABASE_URL` e `SUPABASE_SERVICE_KEY`. Sem elas o lote
roda normal, sem gravar progresso; falha ao gravar nunca derruba o lote.

## Limites

- Objetivas, conteúdo de aula e ementa chalkie. Prática/discursiva, avaliações e `DADOS/*.json`
  são outras tarefas do projeto.
- `gerar-aulas` não substitui a regra "a IA gera o conteúdo da aula" (`materias-global.md`): é uma
  opção de geração em massa; o professor revisa.
- Não grava nada fora de `CONTEUDO/`, `ATIVIDADES/CONTEUDO/` ou da pasta da UC; não usa git; não
  imprime a chave.
