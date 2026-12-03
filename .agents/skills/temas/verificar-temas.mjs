// Confere se cada tema do temas.css define todas as variáveis do contrato.
// Uso: node verificar-temas.mjs [caminho/do/temas.css]   (sai com código 1 se faltar variável)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA_DA_SKILL = dirname(fileURLToPath(import.meta.url));
const CAMINHO_PADRAO = join(PASTA_DA_SKILL, 'temas.css');
const REGEX_BLOCO_TEMA = /:root\[data-tema="([a-z0-9-]+)"\]\s*\{([^}]*)\}/g;
const VARIAVEIS_OBRIGATORIAS = [
  '--bg0', '--bg1', '--bg2', '--body-bg', '--surface', '--surface2', '--surface3', '--opt-bg',
  '--panel', '--panel2', '--line', '--side-bg', '--side-solid', '--topbar-bg',
  '--text', '--muted', '--dim',
  '--cyan', '--acc-rgb', '--on-acc', '--acc-hover',
  '--btn-bg', '--btn-bg-h', '--on-btn',
  '--data', '--ref', '--chart-bg', '--code-bg', '--code-fg',
  '--logo-bg', '--logo-fg', '--fab-bg', '--fab-fg',
];

/**
 * Lê o CSS e devolve, por tema, o conjunto de variáveis definidas no bloco raiz dele.
 * @param {string} css - Conteúdo do temas.css.
 * @returns {Map<string, Set<string>>} Nome do tema -> variáveis definidas.
 */
function extrairTemas(css) {
  const temas = new Map();
  for (const [, nome, corpo] of css.matchAll(REGEX_BLOCO_TEMA)) {
    const definidas = temas.get(nome) ?? new Set();
    for (const [, variavel] of corpo.matchAll(/(--[a-z0-9-]+)\s*:/g)) definidas.add(variavel);
    temas.set(nome, definidas);
  }
  return temas;
}

/**
 * Lista as variáveis do contrato que o tema não define.
 * @param {Set<string>} definidas - Variáveis definidas pelo tema.
 * @returns {string[]} Variáveis ausentes.
 */
function listarFaltantes(definidas) {
  return VARIAVEIS_OBRIGATORIAS.filter((variavel) => !definidas.has(variavel));
}

/**
 * Verifica todos os temas, imprime o resultado e devolve o código de saída.
 * @param {string} caminho - Caminho do temas.css.
 * @returns {number} 0 se todos passaram, 1 se faltar variável ou nenhum tema for achado.
 */
function verificar(caminho) {
  const temas = extrairTemas(readFileSync(caminho, 'utf8'));
  if (temas.size === 0) {
    console.error('FALHOU: nenhum bloco :root[data-tema="..."] encontrado.');
    return 1;
  }
  let codigo = 0;
  for (const [nome, definidas] of temas) {
    const faltantes = listarFaltantes(definidas);
    if (faltantes.length > 0) codigo = 1;
    console.log(`${faltantes.length ? 'FALHOU' : 'OK    '} ${nome}: ${faltantes.join(' ') || 'completo'}`);
  }
  console.log(codigo === 0 ? `PASSOU (${temas.size} temas)` : 'FALHOU');
  return codigo;
}

process.exit(verificar(process.argv[2] ?? CAMINHO_PADRAO));
