// Gera o conteúdo de VÁRIAS aulas em paralelo (um processo por aula), chamando gerar-aulas.mjs.
// Uso: node rodar-aulas.mjs <UC>:<NN,NN,...> [<UC>:<NN,...> ...] [--raiz <pasta MATERIAIS/COMUM>]
//        [--ementa <arq>] [--plano <arq>] [--curso <nome>] [--forcar]
//      node rodar-aulas.mjs --faltantes [<UC> ...] [--raiz <pasta>]   (só as aulas sem CONTEUDO)
// Mostra uma linha por aula, os tokens somados e o custo estimado. Chave só em DEEPSEEK_API_KEY.
// Modelo: DEEPSEEK_MODELO (padrão deepseek-flash; deepseek-v4-pro usa a tabela do Pro).
// Barra de progresso no painel: defina GERADOR_SUBTAREFA (ex.: aulasenai:MAE.4) e QUADRO_FRENTE
// (frente que reservou a subtarefa) e SUPABASE_URL/SUPABASE_SERVICE_KEY; sem elas, não grava nada.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarRegistradorProgresso } from './progresso-painel.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const GERADOR = join(AQUI, 'gerar-aulas.mjs');
// US$ por milhão de tokens, fora do pico (tabela oficial conferida em 2026-11-17). O pico dobra.
const PRECOS = {
  'deepseek-flash': { entrada: 0.15, saida: 0.6 },
  'deepseek-v4-pro': { entrada: 0.66, saida: 1.98 },
};
const MODELO = process.env.DEEPSEEK_MODELO ?? 'deepseek-flash';
const PRECO = PRECOS[MODELO] ?? PRECOS['deepseek-flash'];
const FATOR_PICO = 2;

/**
 * Aulas do plano de uma UC que ainda não têm arquivo em CONTEUDO/.
 * @param {string} raiz Pasta MATERIAIS/COMUM.
 * @param {string} uc Nome da UC.
 * @param {string} [planoArq] Caminho do PLANO-AULAS.md, se já resolvido.
 * @returns {string[]} Números das aulas (`01`, `02`…).
 */
function aulasFaltantes(raiz, uc, planoArq) {
  const conteudo = join(raiz, uc, 'CONTEUDO');
  const existentes = existsSync(conteudo) ? readdirSync(conteudo) : [];
  const numerosFeitos = new Set(existentes.map((n) => n.match(/^AULA-(\d+)-/)?.[1]).filter(Boolean));
  const plano = planoArq && existsSync(planoArq) ? readFileSync(planoArq, 'utf8') : '';
  return [...plano.matchAll(/^\|\s*(\d{2})\s*\|/gm)].map((m) => m[1])
    .filter((nn) => !numerosFeitos.has(nn));
}

/**
 * Monta a lista de [UC, aula] a gerar a partir dos argumentos.
 * @param {string[]} posicionais Argumentos `UC:NN,NN` ou nomes de UC (com --faltantes).
 * @param {boolean} faltantes Se é para detectar as aulas sem conteúdo.
 * @param {string} raiz Pasta MATERIAIS/COMUM.
 * @param {string[]} extras Opções repassadas ao gerador (--ementa, --plano, --curso, --forcar).
 * @returns {[string, string][]} Pares UC e número da aula.
 */
function montarLista(posicionais, faltantes, raiz, extras) {
  if (!faltantes) {
    return posicionais.flatMap((p) => {
      const [uc, lista = ''] = p.split(':');
      return lista.split(',').filter(Boolean).map((nn) => [uc, nn]);
    });
  }
  const ucs = posicionais.length ? posicionais : readdirSync(raiz).filter((n) => existsSync(join(raiz, n)));
  const indicePlano = extras.indexOf('--plano');
  const plano = indicePlano >= 0 ? extras[indicePlano + 1] : null;
  return ucs.flatMap((uc) => aulasFaltantes(raiz, uc, plano).map((nn) => [uc, nn]));
}

/**
 * Roda o gerador de uma aula em um processo filho.
 * @param {string} uc UC.
 * @param {string} nn Número da aula.
 * @param {string} raiz Pasta MATERIAIS/COMUM.
 * @param {string[]} extras Opções repassadas ao gerador.
 * @returns {Promise<object>} Resultado com segundos e o JSON do gerador.
 */
function rodar(uc, nn, raiz, extras) {
  return new Promise((resolver) => {
    const inicio = Date.now();
    const filho = spawn('node', [GERADOR, uc, nn, '--raiz', raiz, ...extras], { env: process.env });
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
  const valoresOpcoes = new Set(['--raiz', '--ementa', '--plano', '--curso']);
  const extras = [];
  const posicionais = [];
  for (let i = 0; i < argumentos.length; i += 1) {
    if (argumentos[i].startsWith('--')) {
      if (valoresOpcoes.has(argumentos[i])) { extras.push(argumentos[i], argumentos[i + 1]); i += 1; }
      else extras.push(argumentos[i]);
    } else posicionais.push(argumentos[i]);
  }
  const indiceRaiz = extras.indexOf('--raiz');
  const raiz = resolve(indiceRaiz >= 0 ? extras[indiceRaiz + 1] : join(process.cwd(), 'MATERIAIS', 'COMUM'));
  const lista = montarLista(posicionais, argumentos.includes('--faltantes'), raiz, extras);
  if (lista.length === 0) { console.log('nada a gerar'); return; }
  const progresso = await criarRegistradorProgresso(lista.length);
  const resultados = await Promise.all(lista.map(async ([uc, nn]) => {
    const resultado = await rodar(uc, nn, raiz, extras.filter((a) => a !== '--raiz' && a !== extras[indiceRaiz + 1]));
    await progresso.avancar();
    return resultado;
  }));
  let entrada = 0;
  let saida = 0;
  for (const r of resultados) {
    entrada += r.json?.uso?.tokensEntrada ?? 0;
    saida += r.json?.uso?.tokensSaida ?? 0;
    const detalhe = r.json?.ok ? r.json.arquivo : (r.json?.problemas ?? [r.erro || 'sem resposta']).join('; ');
    console.log(`${r.json?.ok ? 'OK   ' : 'FALHA'} ${r.uc} aula ${r.nn} (${r.segundos}s) ${detalhe}`);
  }
  const custo = (entrada * PRECO.entrada + saida * PRECO.saida) / 1e6;
  console.log(`\n${resultados.filter((r) => r.json?.ok).length}/${resultados.length} ok | tokens entrada ${entrada}, saída ${saida}`
    + ` | custo estimado US$ ${custo.toFixed(3)} (até US$ ${(custo * FATOR_PICO).toFixed(3)} no pico)`);
}

principal().catch((erro) => { console.error(erro.message); process.exitCode = 1; });
