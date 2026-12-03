<!-- regra-id: global:comando-ponto · versao: 2026-11-16 16:57 · origem: geo · base: 38fc7d53bd43 -->
# 📍 Comando "." — só fazer merge com a branch principal do remoto

Alterada em 2026-11-16 (pedido do usuário: "apenas fazer merge com o master do remoto, nada
mais"). Substitui a versão que listava as tarefas-mãe pendentes (C30, C68).

Quando o usuário mandar só um ponto (`.`) numa conversa, a IA faz isto, sem perguntar:

1. ✅ `git fetch origin`
2. ✅ `git merge origin/<branch principal>` — a branch principal do remoto (`main` ou `master`,
   a que o projeto usar). É **exceção** à proibição de `git merge` de `git-geral.md`, só para o
   ponto.
3. ✅ Responder em 1 linha o resultado do merge (atualizado, já estava em dia, ou conflito).

## Nada mais

- ⛔ Não listar tarefas, não ler o quadro, não consultar o banco, não sincronizar regras.
- ⛔ Não fazer push, não commitar outra coisa, não começar nenhuma tarefa.
- ⛔ **Conflito no merge:** não resolver nem escolher lado. Parar, dizer quais arquivos estão em
  conflito e esperar o usuário.
- Para ver as tarefas pendentes, o usuário pede com palavras (ex.: "liste as tarefas pendentes").
