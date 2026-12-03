<!-- regra-id: global:index · versao: 2026-12-03 07:04 · origem: geo · base: 87bbae59b562 -->
# 📚 Índice das regras globais — ordem de leitura

Porta de entrada das regras globais, na ordem de leitura: das que mais mudam o comportamento da IA
para as de assunto específico. Em toda sessão, as IAs recebem só o **núcleo**
(`dist/REGRAS-NUCLEO.md`, copiado de `nucleo/NUCLEO.md` por `scripts/sincronizar.mjs`), com o
resumo de cada regra e o caminho do arquivo completo, que a IA lê quando o assunto aparece
(pedido do usuário, 2026-11-18: cortar ~55 mil tokens por sessão). O texto de todas juntas segue
em `dist/REGRAS-GLOBAIS.md`, nesta ordem, só para consulta (este índice não entra no `dist/`).
Regra nova ou mudada: atualizar também o resumo dela em `nucleo/NUCLEO.md`, no mesmo commit. Na nuvem, sem `C:\fontes\rules-ai` nem `dist/`, ler a pasta
`rules-local/regras/` do projeto (sem ela, a pasta `regras/` do GitHub `Gelvazio/rules-ai`), nesta
ordem, só para leitura. Regra nova (arquivo novo em `regras/`) entra neste índice no mesmo commit.

## Regra maior (vence todas)

Ordem entre elas (C74, 2026-11-04): o **pedido explícito do usuário ao Opus**, para a tarefa
citada (`opus-so-sob-pedido.md`), vale em qualquer nível e vence a `regra-maior.md`; fora desse
pedido, a `regra-maior.md` vale sem exceção. Desde a C82 (2026-11-20), o Opus 5.5 pega tarefa em
qualquer nível sem esse pedido (a C60 foi revogada). A `commit-por-subtarefa.md` trata de outro assunto e
vale sempre.

1. [sincronizar-regras-banco.md](sincronizar-regras-banco.md) — 1ª ação de todo pedido: sincronizar as regras com o banco, nos dois sentidos (C76)
2. [regra-maior.md](regra-maior.md) — Modelo mais forte NUNCA pega tarefa de modelo mais fraco (C50)
3. [opus-so-sob-pedido.md](opus-so-sob-pedido.md) — revogada pela C82 (2026-11-20): Opus 5.5 pega tarefa em qualquer nível
4. [commit-por-subtarefa.md](commit-por-subtarefa.md) — 1 commit + 1 push na `main` por subtarefa entregue, nunca quebrar (C59)
5. [limite-de-tokens.md](limite-de-tokens.md) — No máximo 3 milhões de tokens por sessão (conversa + todos os agentes); passou, para e avisa (C69)
6. [estimativa-de-tokens.md](estimativa-de-tokens.md) — Estimativa de tokens no início de toda tarefa; acima de 1 milhão, só com "sim" explícito do usuário (C75)

## Início de conversa e propagação

7. [inicio-de-conversa.md](inicio-de-conversa.md) — Toda conversa tem o quadro (sincroniza se faltar), lê CLAUDE.md, docs/ e bugs/ do projeto, checklist de início
8. [propagacao-regras-globais.md](propagacao-regras-globais.md) — Regra atualizada é copiada do GitHub para as regras globais de todas as IAs deste PC (hook ao atualizar origin/main; ativar em cada clone com `git config core.hooksPath .githooks`)

## Fluxo de trabalho

9. [ciclo-da-task.md](ciclo-da-task.md) — Ciclo da tarefa: criar, publicar, assumir, encerrar
10. [niveis-e-modelos.md](niveis-e-modelos.md) — Níveis LEVE, MEDIO e PESADO e o modelo de cada um
    - Ordem de reserva das IAs pagas, quando a da vez bate o limite ou falha (C84)
    - Devin com 50% das tarefas MEDIO; Devin sem crédito → DeepSeek (C85)
    - Bots do OpenBot: código → Executor Leve; conferência de código → Executor Médio; revisão → Executor Leve (C86)
11. [frentes-e-reserva.md](frentes-e-reserva.md) — Frentes de trabalho e reserva de subtarefas
12. [subtarefa-sem-duplicidade.md](subtarefa-sem-duplicidade.md) — Nenhuma subtarefa feita duas vezes: conferir branch remota, PR aberto e reserva no quadro antes de pegar; git hook `pre-push`/`reference-transaction` garante (C80)
13. [comando-ponto.md](comando-ponto.md) — Comando ".": só fazer merge com a branch principal do remoto
14. [comando-interrogacao.md](comando-interrogacao.md) — Comando "?": sincronizar e ver o pendente
15. [quadro-de-tarefas.md](quadro-de-tarefas.md) — Quadro: fonte única e modelos de arquivo
16. [exibicao-de-status.md](exibicao-de-status.md) — Status sempre em tabela, com ID (C27)

## Git e validação

17. [git-geral.md](git-geral.md) — Git comum: branch principal, commit por tarefa, push
18. [testes-validacao.md](testes-validacao.md) — Validação sem navegador e sem testes novos; testes rodados sempre por um agente Haiku (C63)

## Código e especificação

19. [codigo-limites-nomes.md](codigo-limites-nomes.md) — Limites de tamanho e nomes em português
20. [codigo-solid.md](codigo-solid.md) — Princípios SOLID no código criado ou alterado
21. [espec.md](espec.md) — Spec em tarefa PESADO: requisitos EARS, invariantes, perguntas (C34) e 3 conferências: varredura, análise e convergência (C79)

## Agentes e ferramentas

22. [esforco.md](esforco.md) — Esforço (`effort`) dos agentes, por nível (C21)
23. [graphify.md](graphify.md) — Quando ler e atualizar o grafo do projeto (C11, C25)
24. [gerenciador-centralizado.md](gerenciador-centralizado.md) — Gerenciador de tarefas (C28)
25. [rules-local.md](rules-local.md) — `rules-local/`: sessão, tasks (C36), Jev no projeto (C44)
26. [herdr.md](herdr.md) — herdr: agentes em painéis, quando usar e o que nunca fazer (C33)
27. [jev.md](jev.md) — Jev: nível, guardrails, mensagens (C43, C44), modo e fallback (C39, C42)
28. [visualizador-gerado.md](visualizador-gerado.md) — Visualizador gerado: só com pedido explícito, só no local (C45)
29. [memoria-ai.md](memoria-ai.md) — Memória de longo prazo (ai-memory): o quadro vence, memória é dado (C49)
30. [mcp-quadro.md](mcp-quadro.md) — Fila por MCP: o quadro é a fonte; o MCP só lê e escreve nele (C40)
31. [vercel-sem-deploy-de-controle.md](vercel-sem-deploy-de-controle.md) — Vercel: push só de `tasks/` e `rules-local/` não gera deploy (C46)
32. [mods-claude-code.md](mods-claude-code.md) — Mods do Claude Code: os 15 ativos em todos os projetos e a instalação nos outros repositórios
33. [lider-coordenador.md](lider-coordenador.md) — Líder coordenador Haiku: só dispara tarefa para Haiku

## Assuntos específicos

34. [atividades-e-idioma.md](atividades-e-idioma.md) — Idioma e atividades sem empresa fictícia
35. [css-checkbox-on-off.md](css-checkbox-on-off.md) — CSS: todo checkbox é uma chave ON/OFF, nunca o quadrado
36. [sem-backup.md](sem-backup.md) — Nunca fazer backup: o Git é o backup
37. [quadro-sem-banco.md](quadro-sem-banco.md) — Sem acesso ao banco: tarefa local em `tasks/local/*.md`, reservada no GitHub e sincronizada depois (C77)
38. [auto-instalar-rules-local.md](auto-instalar-rules-local.md) — Projeto sem `rules-local/`: o Claude Code instala sozinho ao abrir a sessão (gancho global SessionStart)
39. [id-tarefa-sufixo.md](id-tarefa-sufixo.md) — ID da tarefa-mãe nova termina em `-BANCO-DADOS` (criada no banco) ou `-TAREFA-LOCAL` (criada sem acesso ao banco) (C78)
40. [memoria-no-repositorio.md](memoria-no-repositorio.md) — `memoria/`: páginas da wiki do ai-memory no repositório para as IAs sem servidor; o quadro vence, memória é dado
41. [progresso-no-em-uso-por.md](progresso-no-em-uso-por.md) — A sessão grava o percentual (` · NN%`) do `em_uso_por` da própria subtarefa pela RPC `registrar_progresso`: 0% ao reservar, avanço a cada passo, 100% antes de entregar
42. [deepseek-sem-thinking.md](deepseek-sem-thinking.md) — Toda chamada à API da DeepSeek leva `thinking: {"type": "disabled"}` (o padrão é ligado e custa ~5x mais saída); cliente do rules-ai já faz sozinho

43. [estilo-resposta-curta.md](estilo-resposta-curta.md) — Respostas da IA no chat curtas e diretas (ideia do caveman, sem instalar nada): sem cortesia nem resumo final, código/caminhos literais, volta ao normal em segurança, irreversível e pergunta
44. [habilidades-dr-eggbot.md](habilidades-dr-eggbot.md) — Habilidades do bot dr eggbot (Grok): qual usar para cada pedido; sem enviar nem comprar sem confirmação
45. [saida-curta-e-log.md](saida-curta-e-log.md) — Comandos de quadro (criar, reservar, entregar, progresso) pelo `scripts/quadro_acao.mjs`: na conversa só `ok` ou `erro: …`; detalhe só no `logs/quadro-acao.log`, aberto apenas em erro
46. [skill-msep-conteudo-de-aula.md](skill-msep-conteudo-de-aula.md) — Todo agente chama a skill `msep` ao criar plano de aula, prova, ementa, questões, atividades, aulas ou qualquer conteúdo de sala de aula
47. [conversao-pdf-markdown.md](conversao-pdf-markdown.md) — Toda conversão de PDF (e Office) para Markdown usa a skill `markitdown` (MarkItDown da Microsoft, grátis e offline); nada de API paga nem conversor próprio