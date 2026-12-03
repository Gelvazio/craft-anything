// Grava no painel do quadro o percentual de avanço do lote (barra de progresso da subtarefa).
// Só age quando as variáveis GERADOR_SUBTAREFA (ex.: aulasenai:MAE.4) e QUADRO_FRENTE (a frente que
// reservou a subtarefa) existem; sem elas é um no-op. Falha ao gravar nunca derruba o lote.
// Cliente: <RULES_AI>/scripts/quadro_cliente.mjs. Chave só em SUPABASE_SERVICE_KEY (ambiente).
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const RAIZ_RULES_AI = process.env.RULES_AI ?? 'C:/fontes/rules-ai';
const VARIAVEL_SUBTAREFA = 'GERADOR_SUBTAREFA';
const VARIAVEL_FRENTE = 'QUADRO_FRENTE';
const PERCENTUAL_MAXIMO = 100;

/**
 * Carrega o cliente do quadro do rules-ai.
 * @returns {Promise<object|null>} Módulo do cliente, ou null se não existir.
 */
async function carregarCliente() {
  const caminho = join(RAIZ_RULES_AI, 'scripts', 'quadro_cliente.mjs');
  if (!existsSync(caminho)) return null;
  return import(pathToFileURL(caminho).href);
}

/**
 * Cria o registrador de progresso do lote.
 * @param {number} total Quantidade de aulas do lote (denominador do percentual).
 * @returns {Promise<{ativo: boolean, avancar: () => Promise<void>}>} `avancar` conta uma aula
 *   concluída (com ou sem sucesso) e grava o novo percentual; fica inativo sem as variáveis.
 */
export async function criarRegistradorProgresso(total) {
  const id = String(process.env[VARIAVEL_SUBTAREFA] ?? '').trim();
  const frente = String(process.env[VARIAVEL_FRENTE] ?? '').trim();
  const cliente = id && frente && total > 0 ? await carregarCliente() : null;
  if (!cliente) return { ativo: false, avancar: async () => {} };

  let conexao;
  try { conexao = cliente.credenciaisDoAmbiente(); } catch (erro) {
    console.error(`progresso desligado: ${erro.message}`);
    return { ativo: false, avancar: async () => {} };
  }

  let concluidas = 0;
  let fila = Promise.resolve();
  const gravar = (percentual) => cliente
    .registrarProgresso({ id, frente, percentual }, conexao)
    .then((r) => { if (!r.ok) console.error(`progresso recusado: ${r.motivo}`); })
    .catch((erro) => console.error(`progresso falhou: ${erro.message}`));

  const avancar = () => {
    concluidas += 1;
    const percentual = Math.min(PERCENTUAL_MAXIMO, Math.round((concluidas / total) * PERCENTUAL_MAXIMO));
    fila = fila.then(() => gravar(percentual));
    return fila;
  };
  await gravar(0);
  return { ativo: true, avancar };
}
