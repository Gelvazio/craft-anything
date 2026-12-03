// Equilibra as letras do gabarito depois que o modelo gerou os itens. O modelo não consegue
// distribuir A, B, C e D em duas chamadas separadas (25 itens cada); então o script reordena as
// alternativas de cada item para a resposta certa cair numa letra sorteada de forma balanceada.
// Itens cuja alternativa depende da posição ("todas as anteriores", "nenhuma das...") não mudam.
const LETRAS = ['A', 'B', 'C', 'D'];
const SEMENTE_PADRAO = 20261116;
const DEPENDE_DA_POSICAO = /\b(todas as (alternativas )?anteriores|nenhuma das|ambas|as alternativas [a-d]|letras? [a-d]\b)/i;
const PADRAO_ALTERNATIVA = /^- ([ABCD])\) (.+)$/gm;
const PADRAO_GABARITO = /(\*\*Gabarito:\*\*\s*)([ABCD])\b/;
const TOTAL_ALTERNATIVAS = 4;

/**
 * Gerador pseudoaleatório determinístico (mulberry32), para o resultado ser reproduzível.
 * @param {number} semente Semente inteira.
 * @returns {() => number} Função que devolve números em [0, 1).
 */
function criarAleatorio(semente) {
  let estado = semente >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Lê um item e diz se dá para reordenar as alternativas dele.
 * @param {string} bloco Markdown de um item.
 * @returns {{alternativas: string[], certa: string}|null} Dados do item, ou null se fixo.
 */
function lerItem(bloco) {
  const alternativas = [...bloco.matchAll(PADRAO_ALTERNATIVA)];
  const certa = bloco.match(PADRAO_GABARITO)?.[2];
  const completo = alternativas.length === TOTAL_ALTERNATIVAS && certa;
  if (!completo || DEPENDE_DA_POSICAO.test(bloco)) return null;
  return { alternativas: alternativas.map((m) => m[2]), certa };
}

/**
 * Sorteia as letras de destino do gabarito dos itens móveis, deixando o total equilibrado.
 * @param {string[]} fixas Letras de gabarito dos itens que não podem mudar.
 * @param {number} moveis Quantidade de itens móveis.
 * @param {() => number} aleatorio Gerador pseudoaleatório.
 * @returns {string[]} Letras de destino, uma por item móvel.
 */
function sortearDestinos(fixas, moveis, aleatorio) {
  const total = fixas.length + moveis;
  const pool = Array.from({ length: total }, (_, i) => LETRAS[i % TOTAL_ALTERNATIVAS]);
  for (const letra of fixas) {
    const posicao = pool.indexOf(letra);
    pool.splice(posicao >= 0 ? posicao : 0, 1);
  }
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(aleatorio() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/**
 * Reescreve o item com a alternativa certa na letra de destino.
 * @param {string} bloco Markdown do item.
 * @param {{alternativas: string[], certa: string}} item Dados do item.
 * @param {string} destino Letra em que a resposta certa deve ficar.
 * @returns {string} Item reescrito.
 */
function reordenar(bloco, item, destino) {
  const textoCerto = item.alternativas[LETRAS.indexOf(item.certa)];
  const outras = item.alternativas.filter((_, i) => LETRAS[i] !== item.certa);
  const novas = LETRAS.map((letra) => (letra === destino ? textoCerto : outras.shift()));
  let indice = 0;
  const comAlternativas = bloco.replace(PADRAO_ALTERNATIVA, () => {
    const linha = `- ${LETRAS[indice]}) ${novas[indice]}`;
    indice += 1;
    return linha;
  });
  return comAlternativas.replace(PADRAO_GABARITO, `$1${destino}`);
}

/**
 * Equilibra o gabarito de todos os itens do Markdown.
 * @param {string} itens Markdown com os itens (`## ITEM NN ...`).
 * @param {number} [semente] Semente do sorteio (padrão fixo, resultado reproduzível).
 * @returns {string} Markdown com o gabarito equilibrado.
 */
export function balancearGabarito(itens, semente = SEMENTE_PADRAO) {
  const partes = itens.split(/^(?=## ITEM )/m);
  const lidos = partes.map((p) => (p.startsWith('## ITEM ') ? lerItem(p) : null));
  const fixas = partes
    .map((p, i) => (p.startsWith('## ITEM ') && !lidos[i] ? p.match(PADRAO_GABARITO)?.[2] : null))
    .filter(Boolean);
  const destinos = sortearDestinos(fixas, lidos.filter(Boolean).length, criarAleatorio(semente));
  return partes
    .map((parte, i) => (lidos[i] ? reordenar(parte, lidos[i], destinos.shift()) : parte))
    .join('');
}
