<!-- regra-id: global:subtarefa-sem-duplicidade · versao: 2026-11-15 13:30 · origem: geo · base: c39004592114 -->
# 🚫 Nenhuma subtarefa feita duas vezes — conferir branch, PR e reserva antes de pegar (C80)

Decidida em 2026-11-15 (pedido do usuário). Vale para **todas as IAs e todos os projetos**.
Complementa `frentes-e-reserva.md` ("Pegar uma subtarefa"), `quadro-de-tarefas.md` e
`quadro-sem-banco.md`. Motivo: no `controlemercadoria`, a subtarefa
`LOCAL-FINANCEIRO-20261108-0020-9AFA.35` foi feita duas vezes (PRs #2 e #3; o #3 foi fechado
como duplicado) porque ninguém conferiu se já havia branch ou PR aberto para ela.

## A regra

- ✅ **Antes de pegar (reservar ou começar) uma subtarefa**, a IA confere as **três** fontes, pelo
  código da subtarefa (`<MÃE>.<n>`):
  1. **Branch remota** com o código no nome: `git fetch --all --prune` e
     `git ls-remote --heads origin` (ou `git branch -r`).
  2. **PR aberto** com o código no título ou na branch:
     `gh pr list --state open --search "<CÓDIGO>"` (conferir também `headRefName`).
  3. **Reserva no quadro:** no banco, a linha da subtarefa em `quadro_tarefas` com
     `em_uso_por`/`reservado_em` preenchidos ou `status_codigo` em andamento (`em_execucao`) ou
     já `concluido`; no modo local (C77), a seção da subtarefa em `tasks/local/*.md` (🔄 ou
     `em_uso_por`); em projeto `.md` (C55), a linha do `tasks/STATUS.md` (🔄 ou "Em uso por").
- ⛔ **Achou qualquer uma das três → PARA e avisa o usuário** (qual branch, qual PR ou quem
  reservou e desde quando). Não reserva, não cria branch, não abre PR, não "continua por cima".
  Escolher outra subtarefa só depois de avisar.
- ✅ A reserva da **própria frente** não conta (é a sua). Reserva de outra frente nunca se
  sobrescreve (`frentes-e-reserva.md`, "Limites").
- ⛔ Não deu para conferir alguma fonte (sem `gh`, sem rede, sem credencial de leitura do banco):
  **não pega a subtarefa**; diz ao usuário em 1 linha o que faltou.

## Nome da branch de subtarefa

- ✅ Quando o projeto trabalha em branch (PR), o nome leva o código da subtarefa no **começo de
  um trecho** separado por `/`: `feat/<CÓDIGO>` ou `feat/<CÓDIGO>-<descrição>`
  (ex.: `feat/LOCAL-FINANCEIRO-20261108-0020-9AFA.35-recibo`). É assim que o gancho reconhece
  a branch como de subtarefa. **Uma** branch e **um** PR por subtarefa.
- Branch sem código (`main`, `feat/ajuste`, `ccr-…`) não é de subtarefa: o gancho não confere.
- Códigos `#N` dos quadros `.md` antigos não entram em nome de branch e não são reconhecidos.

## O gancho que garante (git hook)

- ✅ **`.githooks/pre-push`**: recusa **empurrar** branch de subtarefa quando já existe **outra**
  branch no remoto ou PR aberto (de outra branch) com o mesmo código, ou quando a subtarefa está
  reservada por outra frente (ou já concluída) no quadro.
- ✅ **`.githooks/reference-transaction`** (fase `prepared`): recusa **criar** a branch de
  subtarefa nas mesmas condições (`git checkout -b`, `git branch`, `git switch -c`).
- ✅ A trava é `scripts/anti-duplicidade.mjs` (rules-ai). Ela **só lê**: `git ls-remote`,
  `gh pr list` e o quadro pelos leitores que já existem (`supabase-rest.mjs` com a chave `anon`,
  `quadro_local_leitor.mjs`, `gerenciador/quadro.mjs`). Não grava no quadro e **nunca imprime
  chave** (lê `SUPABASE_URL`/`SUPABASE_ANON_KEY` do ambiente ou, no Windows, do registro).
- ✅ **Sem `gh`, sem rede ou sem credencial**: bloqueia, com a mensagem do que faltou.
- ✅ **Sua reserva:** defina `QUADRO_FRENTE` com o mesmo texto da frente usado no `reservar`
  (ex.: `QUADRO_FRENTE="Claude Code (Sonnet 5.5) (local · main)"`); sem ela, toda reserva
  conta como de outra frente e bloqueia.
- ⚠️ **Atalhos (só com ordem do usuário, registrada na subtarefa):**
  - `ANTI_DUPLICIDADE_IGNORAR=1 git push …` pula toda a conferência (como `--no-verify`);
  - `ANTI_DUPLICIDADE_SEM_BANCO=1` pula só o banco (projeto sem credencial de leitura); branch,
    PR e quadro em arquivo continuam conferidos;
  - `ANTI_DUPLICIDADE_REPO_GITHUB=<dono>/<repo>` quando o remoto usa apelido de SSH;
  - `RULES_AI_RAIZ=<pasta>` quando o `rules-ai` não está em `../rules-ai` nem em
    `C:\fontes\rules-ai`.
- ⛔ O gancho **não substitui** a conferência da regra: ele é a última barreira. A IA confere
  antes de reservar.

## Instalar nos projetos

- **No `rules-ai`:** os ganchos já estão em `.githooks/`; em cada clone, uma vez:
  `git config core.hooksPath .githooks` (o mesmo da `propagacao-regras-globais.md`).
- **Nos demais projetos** (`controlemercadoria`, `sistemafinanceiro`, `aulasenai`…), a partir da
  raiz do `rules-ai`:

  ```
  node scripts/instalar-anti-duplicidade.mjs C:\fontes\<projeto> --dry-run   # mostra o que faria
  node scripts/instalar-anti-duplicidade.mjs C:\fontes\<projeto>             # instala
  ```

  O instalador grava `anti-duplicidade.sh`, `pre-push` e `reference-transaction` em `.githooks/`
  do projeto (ou na pasta de `core.hooksPath`, se já houver), liga `core.hooksPath` e põe
  `.githooks/* text eol=lf` no `.gitattributes`. Gancho do projeto com o mesmo nome **não** é
  sobrescrito (o instalador mostra a linha para encadear à mão), e `.git/hooks/` com ganchos
  ativos faz o instalador recusar (sem `--forcar`). Depois: commit da pasta `.githooks/` e do
  `.gitattributes` no projeto (no Windows, `git update-index --chmod=+x .githooks/*`), e em cada
  outro clone rodar o instalador de novo (ou `git config core.hooksPath .githooks`).
- Os ganchos do projeto chamam a trava do `rules-ai` (não há cópia do código); precisam do
  `node`, do `gh` logado (`gh auth status`) e de `SUPABASE_URL` + `SUPABASE_ANON_KEY`.
- Teste: `node scripts/testes/anti-duplicidade.mjs` (mocks + ganchos num repositório temporário;
  sem rede e sem tocar no quadro).

## Como conferir

```
☐ Antes de pegar a subtarefa, conferi branch remota, PR aberto e reserva no quadro pelo código?
☐ Achei algum dos três? Parei e avisei o usuário (sem reservar, sem branch, sem PR)?
☐ A branch da subtarefa tem o código no nome (feat/<CÓDIGO>…)? Uma branch e um PR só?
☐ core.hooksPath aponta para .githooks neste clone, e o pre-push está lá?
☐ Usei ANTI_DUPLICIDADE_IGNORAR só com ordem do usuário, registrada na subtarefa?
```
