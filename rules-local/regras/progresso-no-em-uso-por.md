<!-- regra-id: global:progresso-no-em-uso-por · versao: 2026-11-16 20:55 · origem: geo · base: e2695ad2171d -->
# 📈 Progresso da subtarefa — percentual gravado no `em_uso_por`

Decidida em 2026-11-17 (pedido do usuário: "faz a sessão gravar o progresso"). Vale para **todas as
IAs** que reservam subtarefa **no banco**. Complementa `frentes-e-reserva.md` e
`quadro-de-tarefas.md`. Tarefa `FRENTE-GRAVA-PROGRESSO-BANCO-DADOS`.

## Para quê

O `/live` (GROK DESK) e o dashboard mostram o avanço de cada subtarefa em execução lendo o sufixo
` · NN%` de `quadro_tarefas.em_uso_por` (por Realtime). Sem a sessão gravar esse percentual, a tarefa
aparece "sem percentual".

## A regra

- ✅ **Quem reserva grava o percentual da própria subtarefa**, pela RPC `registrar_progresso`:

  ```bash
  node scripts/frente-progresso.mjs <subtarefa> <0-100> --frente "<frente>"
  ```

  A frente é a identidade completa usada na reserva; sem `--frente`, vale a variável
  `QUADRO_FRENTE`. No código: `registrarProgresso` em `scripts/quadro_cliente.mjs`.
- ✅ **Quando gravar:**
  1. **0%** logo depois de `reservar`;
  2. **a cada passo concluído** da subtarefa (um valor que o passo representa; não precisa ser
     exato, mas nunca volta para trás sem motivo);
  3. **100%** antes de commit + push e da RPC `entregar`.
- ✅ A RPC troca **só** o sufixo ` · NN%` e mantém `(desde <data hora>)`. Só funciona na subtarefa
  `em_execucao` reservada pela **própria** frente (`motivo`: `frente`, `nao_em_execucao`,
  `nao_encontrado`, `percentual_invalido`, `payload_invalido`).
- ⛔ O percentual é **acompanhamento**: não muda status, reserva, nível, dependência nem entrega, e
  ninguém decide nada a partir dele. Entregar continua exigindo commit + push e a RPC `entregar`.
- ⛔ Nada de `UPDATE` direto em `em_uso_por` (regra C58). Só a chave de serviço, só por RPC, lida de
  `SUPABASE_SERVICE_KEY` (nunca em arquivo, log, commit ou resposta).
- ✅ Falha ao gravar (sem rede, sem chave, `ok = false`) **não bloqueia** o trabalho: seguir e avisar
  em 1 linha. Sem banco, vale o modo local (`quadro-sem-banco.md`, percentual escrito na linha).

## Como conferir

```
☐ Gravei 0% depois de reservar e 100% antes de entregar?
☐ Gravei o avanço a cada passo concluído?
☐ Usei o comando/RPC, sem UPDATE direto?
☐ Falha ao gravar não travou a subtarefa?
```
