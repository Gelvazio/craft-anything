<!-- regra-id: global:git-geral · versao: 2026-11-30 09:41 · origem: geo · base: be76848bfaea -->
# 🔀 Git — regras comuns a todos os projetos

> 🔒 **REGRA INVIOLÁVEL (C59):** cada subtarefa entregue = **1 commit + 1 push na `main`**, na hora, antes
> de qualquer outra coisa — também com o quadro no banco (commit e push **antes** da RPC `entregar`).
> **Nunca pode ser quebrada.** Regra completa: `commit-por-subtarefa.md`.

Cada projeto pode ter regras mais específicas (hooks, push automático); elas valem no projeto,
exceto onde dizem expressamente "sem push".
Pontos de conflito entre projetos estão em `CONFLITOS.md`.

- ✅ Trabalhar direto na branch principal (`main`/`develop`). ⛔ Sem `git worktree` e sem branches
  paralelas, salvo se o projeto disser o contrário. Pasta `.worktrees`: apagar depois de conferir.
- ✅ **Um commit por tarefa concluída e conferida**, com mensagem descritiva. ⛔ Nada de commit
  de tarefa incompleta ou falhando, nem várias tarefas num commit só. Commit e atualização do
  quadro saem sem perguntar.
- ✅ **1 commit + 1 push a CADA ENTREGA** (regra principal, pedido do usuário em 2026-10-24): cada
  subtarefa entregue, cada lote de arquivos conferido e cada atualização do quadro vira um commit
  e um push na hora, sem esperar a tarefa-mãe fechar. ⛔ Juntar entregas num commit só, ou deixar
  entrega sem push para depois, é infração. Histórico já feito não se reescreve (sem `--force`).
- ✅ `git add <arquivos da tarefa>` pelo caminho; conferir com `git diff --cached --name-only`.
  ⛔ Nunca `git add .`.
- ✅ Na raiz `C:\fontes` (C57, `raiz-fontes.md`): o `.gitignore` tem as pastas com `.git` próprio
  e `DEMAIS-PROJETOS-*`; ⛔ nunca `git add` dessas pastas.
- ⛔ `git merge` e `git pull` sem `--rebase` (usar `git pull --rebase`); sem PR para entregar tarefa.
- ✅ **Sempre `git pull --rebase --autostash` ANTES de todo commit e de todo push** (2026-11-30, pedido
  do usuário): o `--autostash` guarda e devolve sozinho os arquivos não commitados de outras
  tarefas, então o pull nunca deixa de rodar por "working tree sujo" e o push não é recusado.
  Ordem: `git add <arquivos>` → `git commit` → `git pull --rebase --autostash origin <branch>` →
  `git push`. Conflito no rebase ou na volta do autostash → parar e avisar o usuário.
- ⛔ `git status` repetido entre comandos ou depois do commit (o git já avisa erros).
- ✅ **Ao finalizar uma tarefa: commit + `git push`** (na branch principal), sem esperar pedido
  (C13, 2026-10-16). Push recusado porque o remoto andou → `git pull --rebase --autostash` e push de novo.
- ⛔ `git push --force`.
- ✅ Mensagem de commit feita por IA termina com a linha `Co-Authored-By: <modelo> <noreply@anthropic.com>`
  (ex.: `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`), quando a ferramenta não a põe sozinha.
- ✅ Usuário pede "faça commit agora" → na hora, mesmo no meio da tarefa; "só commit, sem push"
  → respeitar (vale só para aquele pedido).
- ✅ Não versionar o que o projeto proíbe (`.env`, chaves, tokens, dados pessoais, gabaritos…).
- Rodar comandos de git sem perguntar "posso executar?".
