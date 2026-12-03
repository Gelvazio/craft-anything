<!-- regra-id: global:habilidades-dr-eggbot · versao: 2026-11-19 06:24 · origem: geo · base: 2788c1a859b7 -->
# 🥚 Habilidades do bot dr eggbot (Grok): quando usar cada uma

Vale quando o pedido for sobre o bot dr eggbot (Grok) ou sobre as habilidades dele. Essas habilidades
vêm do template do bot, do plugin pstack, da Cursor e de outros plugins instalados. Nenhuma foi criada
pela IA deste projeto, então não mude uma habilidade só porque ela aparece aqui. Para mudar uma delas,
o usuário pede.

Antes de usar uma habilidade, leia a descrição dela no próprio bot. Esta regra só diz qual escolher.

## 1. Escolher pelo pedido

| Se o pedido for... | Use |
|---|---|
| criar um bot novo | **Design a Grok Bot** (faz perguntas de preferência e cria o bot de uma vez) |
| montar uma página ou painel com botões que acorda um bot por webhook | **Make Bot UI** |
| revisar rotinas em busca de desperdício de uso | **Routine healthcheck** |
| achar atrito nas conversas e sugerir skills, bots ou rotinas | **Transcript healthcheck** |
| copiar o bot para compartilhar | **export-bot-template** |
| criar ou ajustar rotina agendada ou disparada por evento | **routines** |
| salvar, mudar ou apagar uma skill | **skill-authoring** |
| instalar e conectar um conector novo | **add-connector** |

## 2. Trabalho de programação (pstack, estilo poteto-mode)

- **poteto-mode:** trabalhar com texto limpo, código simples e trabalho sempre verificado.
- **poteto-help:** explicar o pstack e escolher a skill certa.
- **setup-pstack:** configurar modelos e orçamento do pstack.
- **architect:** desenhar tipos, assinaturas e estrutura antes de escrever código.
- **arena:** rodar várias tentativas em paralelo e juntar a melhor.
- **swarm:** dividir um trabalho em frentes paralelas.
- **interrogate:** revisão crítica com vários revisores.
- **blast-radius:** avaliar o que uma mudança pode quebrar.
- **benchmark-checklist:** conferir se uma medição de desempenho é confiável.
- **correct:** achar erros que os agentes repetem num repositório e impedir que voltem.
- **create-verification-skill** e **maintain-verification-skill:** criar e manter uma skill que testa o app como um usuário.
- **create-formal-verification-skill** e **maintain-formal-verification-skill:** verificação formal das partes mais críticas.
- **figure-it-out:** plano para trabalhos grandes, como uma migração.
- **tdd:** escrever primeiro o teste que falha, **só quando o usuário pedir**.
- **statechart:** modelar um sistema por estados (TLA+).
- **no-comments:** tirar comentários desnecessários do código.
- **technical-writing:** padrão para documentação técnica.

## 3. Explicar, resumir e reescrever

- **how**, **why** e **teach:** explicar como algo funciona, por que foi feito assim, ou ensinar um assunto a fundo.
- **bro:** reescrever a última mensagem em linguagem simples.
- **in-your-own-words:** repetir com as próprias palavras o que o usuário quer.
- **ketchup** e **ketchup-video:** resumir o que mudou na conversa, em texto ou vídeo curto.
- **sharpen:** aprofundar e reescrever um pedido.
- **unslop:** tirar cara de texto escrito por IA.
- **recall** e **reflect:** recuperar o contexto recente e transformar aprendizados em ajustes nas skills.
- **show-me-your-work:** registrar um trabalho longo para revisão depois.
- **automate-me:** transformar preferências de trabalho em skill.
- **make-bot-ui:** versão pstack da skill Make Bot UI.

## 4. Princípios aplicados no trabalho

A habilidade do pstack aplica estes princípios enquanto trabalha. Eles não são comandos separados:
corrigir a causa raiz, provar que funciona, não bloquear esperando o humano, subtrair antes de
somar, testar comportamento e não implementação, migrar os chamadores antes de apagar a API antiga,
e manter as operações idempotentes. A lista completa está na própria habilidade.

## 5. Navegador, arquivos, e-mail e compras (Cursor)

Vêm em todo bot:

- **canvas:** páginas, relatórios e painéis. **slides:** apresentações.
- **box-desktop, sign-in, in-chat-forms, no-connector-fallback, unblock-research:** navegador do bot, login, formulário no chat e saída quando algo trava.
- **vault e purchases:** logins, contatos e cartões guardados com segurança, e compras.
- **agent-email e send-on-behalf:** e-mail e mensagens em nome do usuário. **Sempre com rascunho antes de enviar.**
- **meetings, scheduling e microsoft-teams:** reuniões, agenda e Teams.
- **channels e group-chat-turns:** canais externos e conversas em grupo.
- **voice:** responder com áudio.
- **learn-from-demonstration:** transformar uma gravação de tela em skill.
- **usage-review e recent-changes:** consumo do plano e novidades do app.
- **Dia a dia:** shopping, grocery-shopping, food-ordering, orders-and-returns, subscription-management, restaurant-booking, restaurant-recommendations, accommodation-booking, flight-booking, rideshare e job-search.
- **Roteiros por site (site-playbooks):** voos, hotéis, lojas, marketplaces, imóveis, entregas e rastreio, além de LinkedIn e Luma. A lista completa está na habilidade.

## 6. Plugins de programação, pesquisa e dados

- **Vercel:** deploy, domínios, variáveis de ambiente, filas, firewall, storage, CLI e outros (lista completa na habilidade).
- **Supabase:** supabase e supabase-postgres-best-practices. **GitLab:** gitlab-ci-author.
- **Firecrawl:** pesquisa, scraping, leads, SEO, preços e vagas. **Bright Data:** busca, scraping, navegador e dados estruturados.

## Regras de uso

- ⛔ Não enviar mensagem, e-mail ou pedido de compra sem confirmação explícita do usuário.
- ⛔ Não usar **tdd** sem pedido do usuário.
- ⛔ Não guardar login, cartão ou senha fora do **vault**.
- ✅ Para uma tarefa que muda configuração, criar rotina ou alterar skill, seguir a regra de tarefa do projeto (`ciclo-da-task.md`) antes de agir.
