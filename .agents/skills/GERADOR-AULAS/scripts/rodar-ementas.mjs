// Gera EMENTA-CHALKIE-AI.md de VÁRIAS UCs em paralelo (um processo por UC), chamando
// gerar-ementas.mjs. Todas as UCs usam a mesma --fonte (ementa principal do curso).
// Uso: node rodar-ementas.mjs --fonte <EMENTA-PRINCIPAL-*.md> [--saida <pasta base>]
//        [--comum] [--nome "..."] <UC> [<UC2> ...]
//   --saida <pasta>: grava <saida>/<UC>/EMENTA-CHALKIE-AI.md (padrão: pasta da fonte)
//   --comum: grava em MATERIAIS/COMUM/<UC>/EMENTA-CHALKIE-AI.md
// Mostra uma linha por UC, os tokens somados e o custo estimado. Chave só em DEEPSEEK_API_KEY.
// Barra de progresso no painel: defina GERADOR_SUBTAREFA (ex.: aulasenai:MAE.4) e QUADRO_FRENTE
// (frente que reservou a subtarefa) e SUPABASE_URL/SUPABASE_SERVICE_KEY; sem elas, não grava nada.
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarRegistradorProgresso } from './progresso-painel.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const GERADOR = join(AQUI, 'gerar-ementas.mjs');
const MODELO = process.env.DEEPSEEK_MODELO ?? 'deepseek-flash';
// US$ por milhão de tokens, fora do pico (tabela oficial conferida em 2026-11-17). O pico dobra.
const PRECOS = {
  'deepseek-flash': { entrada: 0.15, saida: 0.6 },
  'deepseek-v4-pro': { entrada: 0.66, saida: 1.98 },
};
const PRECO = PRECOS[MODELO] ?? PRECOS['deepseek-flash'];
const FATOR_PICO = 2;

/**
 * Lê opções `--nome valor` e posicionais.
 * @param {string[]} argumentos Argumentos do script.
 * @returns {{posicionais: string[], opcoes: Record<string, string>, flags: string[]}} Separados.
 */
function lerArgumentos(argumentos) {
  const posicionais = [];
  const opcoes = {};
  const flags = [];
  for (let i = 0; i < argumentos.length; i += 1) {
    if (argumentos[i].startsWith('--')) {
      if (['--fonte', '--saida', '--nome', '--secao'].includes(argumentos[i])) {
        opcoes[argumentos[i].slice(2)] = argumentos[i + 1]; i += 1;
      } else flags.push(argumentos[i].slice(2));
    } else posicionais.push(argumentos[i]);
  }
  return { posicionais, opcoes, flags };
}

/**
 * Roda o gerador de uma UC em um processo filho.
 * @param {object} alvo UC e opções da geração.
 * @returns {Promise<object>} Resultado com segundos e o JSON do gerador.
 */
function rodar({ uc, fonte, saidaDir, nome, secao }) {
  return new Promise((resolver) => {
    const inicio = Date.now();
    const filho = spawn('node', [
      GERADOR, uc, '--fonte', fonte, '--saida', saidaDir,
      ...(nome ? ['--nome', nome] : []), ...(secao ? ['--secao', secao] : []),
    ], { env: process.env });
    let saida = '';
    let erro = '';
    filho.stdout.on('data', (d) => { saida += d; });
    filho.stderr.on('data', (d) => { erro += d; });
    filho.on('close', () => {
      let json = null;
      try { json = JSON.parse(saida.trim().split('\n').pop()); } catch { /* sem JSON */ }
      resolver({ uc, segundos: Math.round((Date.now() - inicio) / 1000), json, erro: erro.trim().split('\n').pop() });
    });
  });
}

/**
 * Ponto de entrada: roda o lote em paralelo e imprime o resumo.
 * @returns {Promise<void>}
 */
async function principal() {
  const { posicionais, opcoes, flags } = lerArgumentos(process.argv.slice(2));
  if (!opcoes.fonte || posicionais.length === 0) {
    console.error('Uso: node rodar-ementas.mjs --fonte <EMENTA-PRINCIPAL-*.md> [--saida <pasta base>|--comum] [--nome "..."] <UC> [<UC2> ...]');
    process.exitCode = 1;
    return;
  }
  const fonte = resolve(opcoes.fonte);
  const baseComum = join(dirname(fonte).replace(/[\\/][^\\/]+$/, ''), 'COMUM');
  const base = flags.includes('comum') ? baseComum : resolve(opcoes.saida ?? dirname(fonte));
  const progresso = await criarRegistradorProgresso(posicionais.length);
  const resultados = await Promise.all(posicionais.map(async (uc) => {
    const saidaDir = join(base, uc);
    const resultado = await rodar({ uc, fonte, saidaDir, nome: opcoes.nome, secao: opcoes.secao });
    await progresso.avancar();
    return resultado;
  }));
  let entrada = 0;
  let saida = 0;
  for (const r of resultados) {
    entrada += r.json?.uso?.tokensEntrada ?? 0;
    saida += r.json?.uso?.tokensSaida ?? 0;
    const detalhe = r.json?.ok ? r.json.arquivo : (r.json?.problemas ?? [r.erro || 'sem resposta']).join('; ');
    console.log(`${r.json?.ok ? 'OK   ' : 'FALHA'} ${r.uc} (${r.segundos}s) ${detalhe}`);
  }
  const custo = (entrada * PRECO.entrada + saida * PRECO.saida) / 1e6;
  console.log(`\n${resultados.filter((r) => r.json?.ok).length}/${resultados.length} ok | tokens entrada ${entrada}, saída ${saida}`
    + ` | custo estimado US$ ${custo.toFixed(3)} (até US$ ${(custo * FATOR_PICO).toFixed(3)} no pico)`);
}

principal().catch((erro) => { console.error(erro.message); process.exitCode = 1; });
