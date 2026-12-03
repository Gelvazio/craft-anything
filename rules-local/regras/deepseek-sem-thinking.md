<!-- regra-id: global:deepseek-sem-thinking · versao: 2026-11-16 21:25 · origem: geo · base: 33e349c428fe -->
# 🧠 DeepSeek — toda chamada com o `thinking` DESLIGADO

Decidida em 2026-11-17 (pedido do usuário). Vale para **todas as IAs e todos os projetos** que
chamam a API da DeepSeek (`api.deepseek.com`), por script, cliente próprio ou ferramenta.
Cliente do `rules-ai`: `scripts/deepseek/cliente.mjs`. Integração: `docs/DEEPSEEK-INTEGRACAO.md`.

## Por quê

O **padrão da API é `thinking` LIGADO**: o modelo gasta raciocínio escondido e **você paga por ele**
como saída. Medido em 2026-11-17 (`deepseek-flash`, 1 item de prova com a aula inteira de contexto):

| Chamada | Tokens de saída |
|---|---|
| Padrão (sem o campo `thinking`) | 720, dos quais 614 de raciocínio |
| `thinking: {"type": "disabled"}` | **138** |

Uma aula de 50 questões custou US$ 0,0057 com o thinking desligado; com ele ligado, a tentativa
equivalente gastou 40 mil tokens de saída e ainda falhou.

## A regra

- ✅ **Todo corpo enviado à API da DeepSeek leva `"thinking": {"type": "disabled"}`**, em todos os
  modelos (`deepseek-flash`, `deepseek-v4-pro`…) e em todos os níveis (LEVE, MEDIO, PESADO).
- ⛔ **Nunca omitir o campo** (omitir = ligado). Nunca `{"type": "enabled"}`.
- ✅ No cliente do `rules-ai` isso já é automático: `montarCorpo` envia `disabled` sempre, e o
  campo `raciocinio` do pedido é aceito e **ignorado**.
- ✅ Código novo que chame a DeepSeek fora desse cliente (curl, `fetch`, SDK, `.env` de harness)
  repete o campo no corpo da requisição. Em SDK compatível com OpenAI, via parâmetro extra do corpo.
- ✅ **Conferir** depois de uma chamada: `usage.completion_tokens_details.reasoning_tokens` deve ser
  `0` ou ausente. Se vier maior que zero, o thinking está ligado: corrigir antes de seguir.
- ✅ **Exceção** só por ordem escrita do usuário para uma chamada ou tarefa citada, registrada na
  seção da subtarefa (quem pediu, quando).

## Marca nas tarefas (Jev)

- ✅ Quando o **Jev classifica** (`node scripts/jev.mjs classificar --gravar`), toda tarefa cujo texto
  de modelos inclui o DeepSeek (hoje `LEVE` e `PESADO`) sai com o sufixo
  ` · DeepSeek: thinking desligado` na coluna Modelo (e na linha Modelo da etapa). Quem executa a
  tarefa pelo DeepSeek sabe, sem consultar esta regra, que o thinking vai desligado.
- A marca vale para tarefas classificadas **a partir de 2026-11-17**; as antigas não são reescritas.
- A reserva continua lendo só `só ` e os nomes dos modelos da coluna: a marca não a atrapalha.

## Efeito sobre os níveis

A tabela de `roteador.mjs` ainda marca `MEDIO` como "com raciocínio", mas a chamada sai com o
thinking desligado. Tarefa que precise mesmo de raciocínio vai para outro modelo da matriz
(`niveis-e-modelos.md`) ou pede a exceção acima.

## Como conferir

```
☐ O corpo da requisição tem "thinking": {"type": "disabled"}?
☐ reasoning_tokens da resposta é 0 ou ausente?
☐ Chamada fora do cliente do rules-ai também envia o campo?
```
