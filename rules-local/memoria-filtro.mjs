// Filtro de privacidade da exportação da wiki do ai-memory para `memoria/`
// (AI-MEMORY-WIKI-REPO-BANCO-DADOS.3). Página com chave, CPF, RG, telefone, e-mail ou caminho
// de `ignore_paths` NÃO sai: não é mascarada e copiada, é deixada de fora. Só leitura, nunca
// imprime o valor achado (só o tipo e a contagem).
// Fica no pacote do `rules-local/`; o `redigir.mjs` do Jev vem de `./jev/` (projeto) ou de
// `../jev/` (fonte, no `rules-ai`).

const CAMINHOS_REDIGIR = ['./jev/guardrails/redigir.mjs', '../jev/guardrails/redigir.mjs'];
const MOTIVO_CAMINHO = 'caminho de ignore_paths';
const MOTIVO_PROIBIDO = 'termo proibido';
const PADRAO_BLOCO_IGNORE = /ignore_paths\s*=\s*\[([\s\S]*?)\]/;
const PADRAO_TEXTO_ENTRE_ASPAS = /"((?:[^"\\]|\\.)*)"|'([^']*)'/g;
const PADRAO_TOKEN = /[^\s"'`()<>[\],;]+/g;
const PADRAO_PONTUACAO_FINAL = /[.:!?*]+$/;
const PADROES_PROIBIDOS = [
  /service_role/i,
  /\bsb_secret_/i,
  /variaveis\.js/i,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

/**
 * Carrega o `redigirTexto` do Jev, de onde ele estiver em relação a este arquivo.
 * @returns {Promise<(texto: string) => {achados: {tipo: string}[]}>} Função que acha dado
 *   sensível.
 * @throws {Error} Se o `redigir.mjs` não existir (o filtro nunca deixa passar sem ele).
 */
async function carregarRedigir() {
  for (const caminho of CAMINHOS_REDIGIR) {
    try {
      return (await import(caminho)).redigirTexto;
    } catch (erro) {
      if (erro?.code !== 'ERR_MODULE_NOT_FOUND') throw erro;
    }
  }
  throw new Error('memoria-filtro: jev/guardrails/redigir.mjs não encontrado');
}

const redigirTexto = await carregarRedigir();

/**
 * Lê a lista `ignore_paths` do `.ai-memory.toml`.
 * @param {string} textoToml Conteúdo do `.ai-memory.toml` (pode ser vazio).
 * @returns {string[]} Padrões, sem os comentários.
 */
export function lerIgnorePaths(textoToml) {
  const bloco = String(textoToml ?? '').match(PADRAO_BLOCO_IGNORE)?.[1] ?? '';
  const semComentario = bloco.split(/\r?\n/).filter((linha) => !linha.trim().startsWith('#'));
  return [...semComentario.join('\n').matchAll(PADRAO_TEXTO_ENTRE_ASPAS)]
    .map((achado) => achado[1] ?? achado[2]);
}

/**
 * Converte um padrão de `ignore_paths` (`*`, `?`, `**`) em expressão regular ancorada.
 * `**` casa zero ou mais pastas (mais amplo que o ai-memory: erra para o lado seguro).
 * @param {string} padrao Padrão relativo à raiz do projeto.
 * @returns {RegExp} Expressão que casa o caminho inteiro.
 */
export function padraoParaRegex(padrao) {
  const normalizado = padrao.replace(/\\/g, '/').replace(/^~\//, '');
  const corpo = normalizado
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*\//g, '\u0000')
    .replace(/\*\*/g, '\u0001')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]')
    .replace(/\u0000/g, '(?:.*/)?')
    .replace(/\u0001/g, '.*');
  return new RegExp(`^${corpo}$`, 'i');
}

/**
 * Diz se o texto cita algum caminho coberto por `ignore_paths`.
 * @param {string} texto Texto da página.
 * @param {RegExp[]} regexes Padrões já convertidos.
 * @returns {boolean} true se algum trecho do texto casa com um padrão.
 */
function citaCaminhoIgnorado(texto, regexes) {
  if (regexes.length === 0) return false;
  const trechos = texto.replace(/\\/g, '/').match(PADRAO_TOKEN) ?? [];
  return trechos.some((trecho) => {
    const limpo = trecho.replace(PADRAO_PONTUACAO_FINAL, '').replace(/^\.\//, '');
    return regexes.some((regex) => regex.test(limpo));
  });
}

/**
 * Resume os achados do Jev por tipo, sem valores.
 * @param {{tipo: string}[]} achados Achados de `redigirTexto`.
 * @returns {string[]} Ex.: `['chave x2', 'cpf x1']`.
 */
function resumirPorTipo(achados) {
  const contagem = {};
  for (const { tipo } of achados) contagem[tipo] = (contagem[tipo] ?? 0) + 1;
  return Object.entries(contagem).map(([tipo, quantidade]) => `${tipo} x${quantidade}`);
}

/**
 * Decide se uma página da wiki pode ir para `memoria/`.
 * @param {{texto: string, ignorePaths: string[]}} entrada Texto da página e os `ignore_paths`.
 * @returns {{permitida: boolean, motivos: string[]}} `permitida` só sem nenhum motivo; os
 *   motivos trazem só tipo e contagem (nunca o valor achado).
 */
export function avaliarPagina({ texto, ignorePaths }) {
  const conteudo = String(texto ?? '');
  const motivos = resumirPorTipo(redigirTexto(conteudo).achados);
  if (PADROES_PROIBIDOS.some((padrao) => padrao.test(conteudo))) motivos.push(MOTIVO_PROIBIDO);
  if (citaCaminhoIgnorado(conteudo, ignorePaths.map(padraoParaRegex))) motivos.push(MOTIVO_CAMINHO);
  return { permitida: motivos.length === 0, motivos };
}
