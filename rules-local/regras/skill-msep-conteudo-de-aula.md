<!-- regra-id: global:skill-msep-conteudo-de-aula · versao: 2026-11-30 07:25 · origem: geo · base: 4fca336f5a70 -->
# 🎓 Conteúdo de sala de aula: sempre chamar a skill `msep`

Decidido em 2026-11-29 (pedido do usuário). Vale para **todas as IAs e todos os agentes**
(líder, executores, subagentes), em todos os projetos.

## A regra

- ✅ **Antes** de gerar ou ajustar qualquer conteúdo que será passado em sala de aula, o agente
  **chama a skill `msep`** (`Skill` com `msep`; em IA sem `Skill`, lê
  `.agents/skills/msep/SKILL.md`) e segue a Metodologia SENAI de Educação Profissional.
- Vale para: plano de aula, plano de ensino, situação de aprendizagem, prova, avaliação,
  rubrica, ementa (criar ou ajustar), questões, atividades, aulas, exercícios, slides de aula e
  qualquer outro material de ensino.
- ✅ O agente confere o alinhamento capacidade → conhecimento → desafio → resultado → critério →
  evidência → instrumento (roteiro da seção 21 da skill) antes de entregar.
- ✅ **Agente delegado:** quem delega (líder) manda o executor chamar a skill `msep` no prompt;
  o executor que não chamou a skill não pode entregar conteúdo de aula.
- ⛔ Não vale para tarefas que só mexem em código, banco ou configuração sem gerar conteúdo de aula.
- Convive com `atividades-e-idioma.md` (português do Brasil, sem empresa fictícia, "Você como
  aluno consultor"): a `msep` define o método; aquela, o texto.

## Fonte

`C:/fontes/rules-ai/.agents/skills/msep/SKILL.md` (manual MSEP 2019). Origem do conteúdo:
`aulasenai/.agents/skills/especialista-msep/ESPECIALISTA-MSEP.md`.
