<!-- regra-id: global:saida-curta-e-log · versao: 2026-11-28 09:26 · origem: geo · base: 337e70591a00 -->
# 🧾 Saída curta e log nos comandos de quadro

Comando que só atualiza o quadro (criar, reservar, entregar, registrar progresso) não deve trazer
o resultado completo para a conversa, porque tudo que volta da ferramenta entra no contexto e
custa tokens a cada turno.

## Regra

- O comando roda pelo script `scripts/quadro_acao.mjs` (uso: `node scripts/quadro_acao.mjs <acao> '<json>'`).
- Na tela (e na conversa) sai **uma linha só**: `ok` ou `erro: <resumo>`.
- O detalhe completo (ação, horário, resultado, motivo) vai para `logs/quadro-acao.log`, que é
  ignorado pelo Git.
- A IA responde o resultado de quadro com a linha curta (`ok`, `erro: …`), no formato do
  `estilo-resposta-curta.md`.
- O log só é aberto quando der `erro` ou quando alguém pedir. Abrir o log custa tokens; não abrir
  é o que economiza.
- A chave do Supabase nunca vai para o log nem para a tela: vem de `SUPABASE_URL` e
  `SUPABASE_SERVICE_KEY` do ambiente.

## Por quê

Os tokens gastos com um comando vêm do que volta para a conversa e é reprocessado a cada turno.
Uma linha de resultado custa quase nada; um JSON completo custa muito mais, sem informação nova.

## Como aplicar

- Atualização de quadro sem pensamento (listar, reservar, entregar): usar o script, nunca colar o
  JSON de volta no chat.
- Execução de subtarefa (escrever código, análise, texto): não entra aqui; segue a estimativa 🧮 e
  o nível da tarefa.
- Escrita no banco continua só por RPC com a chave de serviço, como em
  [[quadro-de-tarefas]].

**Why:** pedido do usuário em 2026-11-28, para que comandos de quadro gastem o mínimo de tokens e
só usem tokens quando houver erro para investigar.

**How to apply:** ao rodar um comando de quadro, use o script e relate só `ok` ou `erro: …`; só
leia o log se houver erro ou se o usuário pedir.
