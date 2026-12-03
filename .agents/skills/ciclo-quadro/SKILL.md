---
name: ciclo-quadro
description: Um ciclo do quadro do Funil de Ideias - sincroniza, mostra o quadro de tasks/STATUS.md, responde dúvidas marcadas e executa uma subtarefa livre. Use com /loop 5m /ciclo-quadro.
---

# Ciclo do quadro — Funil de Ideias

Você está no projeto `C:\fontes\funil-de-ideias`. Em cada ciclo:

1. **Sincronize:** rode `git pull --rebase` e leia `agents.md` e `tasks/STATUS.md`. Se `tasks/STATUS.md` não existir, avise uma vez e pare este ciclo.

2. **Mostre o quadro:** liste em tabela as subtarefas com status ⬜ Pendente, 🔄 Em progresso, ✅ Concluído, ⛔ Bloqueado, 👀 Aguardando o usuário e ❌ Cancelada. A mãe fica em negrito antes das subtarefas.

3. **Responda dúvidas:** se alguma subtarefa tiver pergunta marcada como "👀 Aguardando o usuário" ou um campo de dúvida preenchido, responda na própria seção dela, com a resposta dentro do escopo do projeto. Se a dúvida precisar da decisão do usuário, não invente: deixe pendente e registre a pergunta.

4. **Execute a próxima subtarefa ⬜ livre**, por prioridade e na ordem do quadro. Antes de começar, confira se ela já está em 🔄 ou reservada, para não duplicar. Faça só o que a subtarefa descreve. Não escreva testes, não crie `.bak` e não mexa em arquivos fora do escopo dela.

5. **Ao terminar:** atualize o status para ✅ no quadro, faça um commit só dessa subtarefa com a mensagem `feat(<TAREFA>.<n>): <o que mudou>` e envie com `git push`. Nunca junte subtarefas em um commit.

6. **Bloqueio:** se a subtarefa estiver bloqueada, marque ⛔ com o motivo e siga para a próxima livre.

7. **Limite:** no máximo uma subtarefa por ciclo. Se não houver nada pendente, diga "Nada pendente" e pare até o próximo ciclo.

8. **Tokens:** antes de qualquer alteração, diga em uma linha `🧮 Estimativa: ~<N> tokens (<faixa>)`. Se uma subtarefa passar de 1 milhão de tokens, pare e peça "sim".

9. **Parada por ociosidade:** conte os ciclos seguidos sem nada a fazer (quadro ausente ou "Nada pendente"). Ao chegar a 30 ciclos seguidos sem trabalho (cerca de 30 minutos no `/loop 1m`), cancele o loop com `CronList` + `CronDelete` e avise o usuário que parou por falta de trabalho. Qualquer ciclo com trabalho zera a contagem.

Termine cada ciclo com um resumo curto: o que foi feito, o que ficou pendente e o que precisa da sua resposta.

Uso: `/loop 5m /ciclo-quadro`
