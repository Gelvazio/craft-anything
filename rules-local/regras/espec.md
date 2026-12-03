<!-- regra-id: global:espec · versao: 2026-11-15 09:08 · origem: geo · base: 11a61d404a6f -->
# 🧾 Spec em tarefa `PESADO` — requisitos, invariantes, perguntas abertas e 3 conferências (C34, C79)

Decidido em 2026-10-18 (C34); as 3 conferências entraram em 2026-11-14 (C79, pedido do usuário).
Vale para **todas as IAs e todos os projetos**. Complementa `ciclo-da-task.md` (o plano continua
sendo a **etapa**, nunca em `docs/` — C10), `testes-validacao.md` e `niveis-e-modelos.md`.

## Quando vale

- ✅ **Só tarefa `PESADO`** (a definição é a de `ciclo-da-task.md`: banco, segurança, várias partes,
  estrutura/gerador novo, mudança em massa, apagar dados).
- ❌ `LEVE` e `MEDIO` **não** usam spec: seguem só a etapa normal. Não transformar tarefa pequena em
  cerimônia.

## As 3 seções obrigatórias na etapa

Antes de reservar ou executar a **primeira** subtarefa, a etapa ganha três seções (modelos prontos em
`spec/templates/`, um arquivo por seção):

| Seção | O que exige |
|---|---|
| `### Requisitos` | cada requisito com critério **EARS** e a **Verificação** (comando, leitura ou consulta) |
| `### Invariantes` | regra que vale para **toda** entrada, com o **domínio** e **como conferir** — ou `N/A` justificado |
| `### Perguntas abertas` | toda dúvida que muda o resultado, **fechada** (nenhum `⬜`) |

Formas EARS aceitas (só estas cinco): `QUANDO … O SISTEMA DEVE …` · `SE …, ENTÃO …` ·
`ENQUANTO …, …` · `ONDE …, …` · `O SISTEMA DEVE …`. Proibido adjetivo sem número ou comportamento
observável ("rápido", "amigável", "tratar erros").

## As 3 conferências (C79)

Além das 3 seções, a etapa de `PESADO` ganha três conferências, cada uma numa seção própria da
**etapa** (modelos em `spec/templates/`). São as três etapas do Spec Kit que a C34 não tinha
(`clarify`, `analyze` e `converge`), adaptadas: sem pasta `.specify/`, sem comando `/speckit-*`,
sem lista de tarefas em arquivo.

| Quando | Seção | O que exige |
|---|---|---|
| Antes de fechar as perguntas abertas | `### Varredura de clareza` | as **8 categorias** do modelo avaliadas (`Claro`, `Parcial`, `Falta` ou `N/A`); `Parcial` e `Falta` com destino: pergunta aberta (`P<n>`) ou linha em Decisões (`D<n>`) |
| Depois de criar as subtarefas, antes de executar a primeira | `### Análise de consistência` | todo requisito com subtarefa na coluna **Cobre**; toda subtarefa ligada a um requisito; achados com gravidade; nenhum `CRÍTICO` ou `ALTO` em `⬜` |
| Depois da última subtarefa entregue, antes de fechar a tarefa-mãe | `### Convergência` | cada requisito e cada invariante conferido contra o que **existe** (arquivo, comando ou consulta); toda lacuna vira **subtarefa nova no quadro** |

- A **varredura** existe para a pergunta aparecer antes do código: a IA passa pelas 8 categorias
  em vez de perguntar só o que lembrou. Não vira interrogatório: o que não muda o resultado é
  decidido e registrado em Decisões.
- A **análise** é só leitura: não muda requisito nem subtarefa. O conserto é feito depois, na
  etapa, e registrado em Decisões.
- Na **convergência**, subtarefa marcada como entregue não é prova. Resultado por requisito:
  `Atende`, `Falta`, `Parcial`, `Contradiz` ou `Não pedido`. A lacuna entra no quadro pela RPC
  `criar_subtarefa` (sem banco: `quadro-sem-banco.md`), com nível e modelo pela regra de sempre
  (`niveis-e-modelos.md`). ⛔ Não reescrever, renumerar nem apagar subtarefa já entregue, e não
  consertar o código durante a conferência.
- Quem faz: a varredura e a análise, quem monta a etapa; a convergência, quem entrega a última
  subtarefa, na Verificação dela.

## Regras

1. **Pergunta aberta com `⬜` bloqueia a execução**: não reservar nem executar subtarefa enquanto
   houver. Dúvida que não muda o resultado não vira pergunta — vira linha em **Decisões**.
2. Requisito sem critério EARS **não entra**; invariante sem "como conferir" **não entra**.
3. **Teste automatizado de invariante é permitido só em `PESADO`** (exceção de
   `testes-validacao.md`), declarado na seção Invariantes, com o comando na Verificação da subtarefa.
   Fora de `PESADO`, a conferência é por leitura, comando ou consulta.
4. O **gate** faz parte da Verificação da primeira subtarefa:
   `node spec/verificar-spec.mjs tasks/etapas/ETAPA-<n>-<hash>-<NOME>.md` (sai com código 1 quando
   falta seção, EARS, invariante ou pergunta fechada, quando falta `Nível`/`Modelo`/`Effort`, e
   quando a varredura ou a análise da C79 falta ou está incompleta).
5. Mudança **material** de requisito depois de aprovado → atualizar a etapa e registrar em
   **Decisões**; não alterar em silêncio.
6. A spec vale para `PESADO` criada **depois** desta regra; etapas anteriores não são revalidadas.
   As 3 conferências valem para `PESADO` criada depois de 2026-11-14 (no `--todas`, o gate não
   cobra a C79 de etapa que não tem as seções).
7. **`CRÍTICO` ou `ALTO` em `⬜` na análise bloqueia a execução**, como pergunta aberta.
8. A tarefa-mãe `PESADO` só fecha com a convergência conferida:
   `node spec/verificar-spec.mjs --convergencia tasks/etapas/ETAPA-<n>-<hash>-<NOME>.md` (sai com
   código 1 quando falta a seção, sobra requisito em `⬜` ou há lacuna sem subtarefa criada). As
   subtarefas criadas pela convergência seguem o ciclo normal; fechadas, a convergência roda de novo.

## O que a spec não é

- ❌ Não é `docs/` nem pasta paralela: o plano é a **etapa**.
- ❌ Não é PRD, não é promessa de teste, não duplica regra de outro arquivo — aponta para ele.
- ❌ Não é obrigatória em `LEVE`/`MEDIO`, nem desculpa para alongar tarefa simples.
- ❌ Não é o Spec Kit instalado: a pasta `spec-kit/` do `rules-ai` é só a cópia de consulta. Nenhuma
  IA roda `specify init`, cria `.specify/` ou segue o `AGENTS.md` de dentro dela.
