// Gera as questões de VÁRIAS aulas em paralelo (um processo por aula), chamando gerar-objetivas.mjs.
// Uso: node rodar-lote.mjs <UC>:<NN,NN,...> [<UC>:<NN,...> ...] [--raiz <pasta MATERIAIS/COMUM>]
//      node rodar-lote.mjs --faltantes [<UC> ...] [--raiz <pasta>]   (só as aulas sem objetiva)
// Mostra uma linha por aula, os tokens somados e o custo estimado. Chave só em DEEPSEEK_API_KEY.
// Barra de progresso no painel: defina GERADOR_SUBTAREFA (ex.: aulasenai:MAE.4) e QUADRO_FRENTE
// (frente que reservou a subtarefa) e SUPABASE_URL/SUPABASE_SERVICE_KEY; sem elas, não grava nada.
import { existsSync, readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarRegistradorProgresso } from './progresso-painel.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const GERADOR = join(AQUI, 'gerar-objetivas.mjs');
// US$ por milhão de tokens do deepseek-flash fora do pico (tabela oficial conferida em 2026-11-17).
const PRECO_ENTRADA = 0.15;
const PRECO_SAIDA = 0.6;
const FATOR_PICO = 2;

/**
 * Lista as aulas de uma UC que ainda não têm a objetiva de 50 questões.
 * @param {string} raiz Pasta MATERIAIS/COMUM.
 * @param {string} uc Nome da UC.
 * @returns {string[]} Números das aulas (`01`, `02`…).
 */
function aulasFaltantes(raiz, uc) {
  const conteudo = join(raiz, uc, 'CONTEUDO');
  if (!existsSync(conteudo)) return [];
  const feitas = join(raiz, uc, 'ATIVIDADES', 'CONTEUDO');
  const existentes = existsSync(feitas) ? readdirSync(feitas) : [];
  return readdirSync(conteudo)
    .map((n) => n.match(/^AULA-(\d+)-.+\.md$/)?.[1])
    .filter(Boolean)
    .filter((nn) => !existentes.some((n) => new RegExp(`^ATIVIDADES-AULA-${nn}-\\d+-QUESTOES`).test(n)));
}

/**
 * Monta a lista de [UC, aula] a gerar a partir dos argumentos.
 * @param {string[]} posicionais Argumentos `UC:NN,NN` ou nomes de UC (com --faltantes).
 * @param {boolean} faltantes Se é para detectar as aulas sem objetiva.
 * @param {string} raiz Pasta MATERIAIS/COMUM.
 * @returns {[string, string][]} Pares UC e número da aula.
 */
function montarLista(posicionais, faltantes, raiz) {
  if (!faltantes) {
    return posicionais.flatMap((p) => {
      const [uc, lista = ''] = p.split(':');
      return lista.split(',').filter(Boolean).map((nn) => [uc, nn]);
    });
  }
  const ucs = posicionais.length ? posicionais : readdirSync(raiz);
  return ucs.flatMap((uc) => aulasFaltantes(raiz, uc).map((nn) => [uc, nn]));
}

/**
 * Roda o gerador de uma aula em um processo filho.
 * @param {string} uc UC.
 * @param {string} nn Número da aula.
 * @param {string} raiz Pasta MATERIAIS/COMUM.
 * @returns {Promise<object>} Resultado com segundos e o JSON do gerador.
 */
function rodar(uc, nn, raiz) {
  return new Promise((resolver) => {
    const inicio = Date.now();
    const filho = spawn('node', [GERADOR, uc, nn, '--raiz', raiz], { env: process.env });
    let saida = '';
    let erro = '';
    filho.stdout.on('data', (d) => { saida += d; });
    filho.stderr.on('data', (d) => { erro += d; });
    filho.on('close', () => {
      let json = null;
      try { json = JSON.parse(saida.trim().split('\n').pop()); } catch { /* sem JSON */ }
      const ultimaLinhaDeErro = erro.trim().split('\n').pop();
      resolver({ uc, nn, segundos: Math.round((Date.now() - inicio) / 1000), json, erro: ultimaLinhaDeErro });
    });
  });
}

/**
 * Ponto de entrada: roda o lote em paralelo e imprime o resumo.
 * @returns {Promise<void>}
 */
async function principal() {
  const argumentos = process.argv.slice(2);
  const indiceRaiz = argumentos.indexOf('--raiz');
  const raiz = resolve(indiceRaiz >= 0 ? argumentos[indiceRaiz + 1] : join(process.cwd(), 'MATERIAIS', 'COMUM'));
  const posicionais = argumentos.filter((a, i) => !a.startsWith('--') && (indiceRaiz < 0 || i !== indiceRaiz + 1));
  const lista = montarLista(posicionais, argumentos.includes('--faltantes'), raiz);
  if (lista.length === 0) { console.log('nada a gerar'); return; }
  const progresso = await criarRegistradorProgresso(lista.length);
  const resultados = await Promise.all(lista.map(async ([uc, nn]) => {
    const resultado = await rodar(uc, nn, raiz);
    await progresso.avancar();
    return resultado;
  }));
  let entrada = 0;
  let saida = 0;
  for (const r of resultados) {
    entrada += r.json?.uso?.tokensEntrada ?? 0;
    saida += r.json?.uso?.tokensSaida ?? 0;
    const detalhe = r.json?.ok ? JSON.stringify(r.json.gabarito) : (r.json?.problemas ?? [r.erro || 'sem resposta']).join('; ');
    console.log(`${r.json?.ok ? 'OK   ' : 'FALHA'} ${r.uc} aula ${r.nn} (${r.segundos}s) ${detalhe}`);
  }
  const custo = (entrada * PRECO_ENTRADA + saida * PRECO_SAIDA) / 1e6;
  console.log(`\n${resultados.filter((r) => r.json?.ok).length}/${resultados.length} ok | tokens entrada ${entrada}, saída ${saida}`
    + ` | custo estimado US$ ${custo.toFixed(3)} (até US$ ${(custo * FATOR_PICO).toFixed(3)} no pico)`);
}

principal().catch((erro) => { console.error(erro.message); process.exitCode = 1; });
