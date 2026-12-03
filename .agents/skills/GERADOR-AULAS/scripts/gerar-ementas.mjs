// Gera o EMENTA-CHALKIE-AI.md de UMA UC pelo DeepSeek, a partir da seção dela numa
// ementa principal (EMENTA-PRINCIPAL-*.md) ou de um texto de ementa avulso.
// Thinking desligado (regra deepseek-sem-thinking, aplicada pelo cliente do rules-ai).
// Só grava se a estrutura da ementa chalkie passar na validação.
// Uso: node gerar-ementas.mjs <UC> --fonte <EMENTA-PRINCIPAL-*.md|trecho.md>
//        [--saida <pasta destino>] [--nome "Nome oficial da UC"] [--secao "<titulo da seção>"]
//      node gerar-ementas.mjs --validar <arquivo.md>   (valida sem chamar a API)
// --saida padrão: <fonte>/../<UC>/ ou MATERIAIS/COMUM/<UC>/ se --comum.
// Modelo: DEEPSEEK_MODELO (padrão deepseek-flash). Chave só em DEEPSEEK_API_KEY.
// Barra de progresso: ver rodar-ementas.mjs (GERADOR_SUBTAREFA + QUADRO_FRENTE).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MODELO = process.env.DEEPSEEK_MODELO ?? 'deepseek-flash';
const TENTATIVAS = 2;
const RAIZ_RULES_AI = process.env.RULES_AI ?? 'C:/fontes/rules-ai';
const SECOES = ['Capacidades Básicas', 'Conhecimentos', 'Eixos', 'socioemocionais', 'Recursos'];

/**
 * Lê as opções `--nome valor` e os argumentos posicionais.
 * @param {string[]} argumentos Argumentos depois do nome do script.
 * @returns {{posicionais: string[], opcoes: Record<string, string>}} Argumentos separados.
 */
function lerArgumentos(argumentos) {
  const posicionais = [];
  const opcoes = {};
  for (let i = 0; i < argumentos.length; i += 1) {
    if (argumentos[i].startsWith('--')) opcoes[argumentos[i].slice(2)] = argumentos[i + 1] ?? '';
    else if (!argumentos[i - 1]?.startsWith('--')) posicionais.push(argumentos[i]);
  }
  return { posicionais, opcoes };
}

/**
 * Normaliza texto para comparação (sem acento, maiúsculas, só letras e números).
 * @param {string} texto Texto original.
 * @returns {string} Texto normalizado.
 */
function normalizar(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Extrai os trechos de seção de UC de uma ementa principal (headings "### ...").
 * @param {string} fonte Texto da ementa principal.
 * @returns {{titulo: string, texto: string}[]} Seções de UC encontradas.
 */
export function secoesUc(fonte) {
  const linhas = fonte.split(/\r?\n/);
  const secoes = [];
  let atual = null;
  for (const linha of linhas) {
    const h = linha.match(/^###\s+(.+)$/);
    if (h) {
      if (atual) secoes.push(atual);
      atual = { titulo: h[1].trim(), texto: linha };
    } else if (linha.match(/^##\s+/) && atual) {
      secoes.push(atual);
      atual = null;
    } else if (atual) atual.texto += `\n${linha}`;
  }
  if (atual) secoes.push(atual);
  return secoes.filter((s) => /\(\s*\d+\s*h\s*\)/i.test(s.titulo) || /capacidades/i.test(s.texto));
}

/**
 * Escolhe a seção da UC pelo nome da pasta ou pelo nome oficial informado.
 * @param {{titulo: string, texto: string}[]} secoes Seções extraídas.
 * @param {string} uc Nome da pasta da UC.
 * @param {string} [nome] Nome oficial da UC.
 * @returns {{secao: object|null, candidatos: string[]}} Seção escolhida e títulos candidatos.
 */
export function escolherSecao(secoes, uc, nome) {
  const alvo = normalizar(nome ?? uc.replace(/-/g, ' '));
  const palavras = alvo.split(' ').filter((p) => p.length > 2);
  const scores = secoes.map((s) => {
    const titulo = normalizar(s.titulo.replace(/\(\s*\d+\s*h(?:oras?)?\s*\)/i, ''));
    const acertos = palavras.filter((p) => new RegExp(`\\b${p}\\b`).test(titulo)).length;
    return { s, score: palavras.length ? acertos / palavras.length : 0 };
  }).sort((a, b) => b.score - a.score);
  const [melhor, segundo] = scores;
  const ambiguo = melhor && segundo && melhor.score >= 0.5
    && melhor.score < 0.9 && melhor.score - segundo.score < 0.15;
  return {
    secao: melhor && melhor.score >= 0.5 && !ambiguo ? melhor.s : null,
    candidatos: scores.filter((x) => x.score >= 0.3).map((x) => x.s.titulo),
  };
}

/**
 * Valida a estrutura do EMENTA-CHALKIE-AI.md gerado.
 * @param {string} texto Markdown da ementa.
 * @returns {string[]} Lista de problemas (vazia = válida).
 */
export function validarEmenta(texto) {
  const problemas = [];
  if (!/^#\s+.*EMENTA-CHALKIE-AI/im.test(texto)) problemas.push('sem título EMENTA-CHALKIE-AI');
  if (!/Unidade curricular/i.test(texto)) problemas.push('sem campo Unidade curricular');
  if (!/Carga horária/i.test(texto)) problemas.push('sem carga horária');
  for (const s of SECOES) {
    if (!new RegExp(s, 'i').test(texto)) problemas.push(`sem trecho "${s}"`);
  }
  if (texto.length < 3000) problemas.push(`curta demais: ${texto.length} chars`);
  return problemas;
}

/**
 * Monta o pedido de geração da ementa.
 * @param {{uc: string, nome: string, secao: string, problemas: string[]}} dados Dados do pedido.
 * @returns {string} Texto do pedido ao modelo.
 */
function montarPedido({ uc, nome, secao, problemas }) {
  const reforco = problemas.length
    ? `\nA versão anterior foi REPROVADA nestes pontos — corrija TODOS:\n${problemas.map((p) => `- ${p}`).join('\n')}\n`
    : '';
  return `Você prepara ementas de unidades curriculares do curso SENAI para o projeto Aulas SENAI.
A partir do trecho da ementa oficial abaixo, escreva o arquivo EMENTA-CHALKIE-AI.md da UC "${nome || uc}", no formato EXATO do padrão do projeto:

- Título "# 🤖 EMENTA-CHALKIE-AI — <nome da UC>" e bloco "> Fonte da verdade" + tabela de campos (Curso, Unidade curricular, Módulo, Carga horária, Fonte, Status, Criado em);
- Seção "## Ementa da UC" com tabela de campos e, na sequência: Objetivo geral, Capacidades Básicas (lista numerada), Conhecimentos (lista, com a numeração oficial dos itens quando houver), Eixos BNCC e capacidades integradoras, Capacidades socioemocionais, Recursos e Orientações para IA.

Regras: copie o conteúdo oficial SEM inventar capacidades, conhecimentos ou carga horária; não acrescente nada que não esteja no trecho; se o trecho não trouxer um campo, escreva "Não detalhado no Projeto de Curso para esta UC."; português do Brasil; sem gabarito nem atividades. Extensão entre 8 e 25 mil caracteres.
${reforco}
TEXTO OFICIAL DA UC (extraído da ementa principal):
${secao}

Responda SÓ com o Markdown do arquivo, sem comentários e sem cercas de código.`;
}

/**
 * Carrega o cliente da DeepSeek do rules-ai.
 * @returns {Promise<Function>} `chamarDeepseek`.
 * @throws {Error} Se o cliente não existir em RULES_AI.
 */
async function carregarCliente() {
  process.env.DEEPSEEK_MAX_TOKENS ??= '12000';
  process.env.DEEPSEEK_TIMEOUT_MS ??= '180000';
  const caminho = join(RAIZ_RULES_AI, 'scripts', 'deepseek', 'cliente.mjs');
  if (!existsSync(caminho)) throw new Error(`cliente DeepSeek não encontrado: ${caminho} (defina RULES_AI)`);
  return (await import(pathToFileURL(resolve(caminho)).href)).chamarDeepseek;
}

/**
 * Gera, valida e grava a ementa de uma UC.
 * @param {{uc: string, fonte: string, saida?: string, nome?: string, secao?: string,
 *   comum?: boolean}} alvo Dados da geração.
 * @returns {Promise<{ok: boolean, [k: string]: any}>} Resultado (uma linha JSON no fim).
 */
export async function gerarEmenta({ uc, fonte, saida, nome, secao: secaoForcada, comum }) {
  const fonteArq = resolve(fonte);
  if (!existsSync(fonteArq)) return { ok: false, problemas: [`fonte não existe: ${fonteArq}`] };
  const textoFonte = readFileSync(fonteArq, 'utf8');
  let secao = null;
  if (/EMENTA-CHALKIE-AI/i.test(textoFonte.slice(0, 400)) || textoFonte.length < 20000) {
    secao = { titulo: basename(fonteArq), texto: textoFonte };
  } else {
    const { secao: escolhida, candidatos } = escolherSecao(secoesUc(textoFonte), uc, nome);
    if (secaoForcada) {
      secao = secoesUc(textoFonte).find((s) => s.titulo.toLowerCase().includes(secaoForcada.toLowerCase()))
        ?? { titulo: secaoForcada, texto: textoFonte };
    } else if (escolhida) secao = escolhida;
    else return { ok: false, problemas: ['seção da UC não identificada', ...candidatos.slice(0, 15)] };
  }
  const chamar = await chamarClienteSeguro();
  const uso = { tokensEntrada: 0, tokensSaida: 0 };
  let problemas = [];
  let texto = '';
  for (let t = 1; t <= TENTATIVAS; t += 1) {
    const r = await chamar({
      modelo: MODELO,
      mensagens: [{ role: 'user', content: montarPedido({ uc, nome, secao: secao.texto.slice(0, 60000), problemas }) }],
    });
    if (!r.ok) return { ok: false, problemas: [`DeepSeek: ${r.erro.tipo}`], uso };
    uso.tokensEntrada += r.uso?.tokensEntrada ?? 0;
    uso.tokensSaida += r.uso?.tokensSaida ?? 0;
    texto = r.texto.trim();
    problemas = validarEmenta(texto);
    if (problemas.length === 0) break;
  }
  if (problemas.length) return { ok: false, problemas: problemas.slice(0, 8), uso };
  const destinoDir = saida
    ? resolve(saida)
    : comum ? join(dirname(fonteArq).replace(/[^/\\]+$/, ''), 'COMUM', uc) : dirname(fonteArq);
  mkdirSync(destinoDir, { recursive: true });
  const destino = join(destinoDir, 'EMENTA-CHALKIE-AI.md');
  writeFileSync(destino, texto.endsWith('\n') ? texto : `${texto}\n`, 'utf8');
  return { ok: true, arquivo: destino, secao: secao.titulo, uso };
}

/**
 * Envolve carregarCliente para manter gerarEmenta enxuta.
 * @returns {Promise<Function>} `chamarDeepseek`.
 */
async function chamarClienteSeguro() {
  return carregarCliente();
}

/**
 * Ponto de entrada.
 * @returns {Promise<void>}
 */
async function principal() {
  const { posicionais, opcoes } = lerArgumentos(process.argv.slice(2));
  if (opcoes.validar) {
    const texto = readFileSync(opcoes.validar, 'utf8');
    const v = validarEmenta(texto);
    console.log(JSON.stringify({ ok: v.length === 0, problemas: v.slice(0, 8) }));
    process.exitCode = v.length === 0 ? 0 : 2;
    return;
  }
  const [uc] = posicionais;
  if (!uc || !opcoes.fonte) {
    console.error('Uso: node gerar-ementas.mjs <UC> --fonte <EMENTA-PRINCIPAL-*.md|trecho.md> [--saida <pasta>] [--nome "..."] [--secao "..."] [--comum]');
    process.exitCode = 1;
    return;
  }
  const r = await gerarEmenta({
    uc, fonte: opcoes.fonte, saida: opcoes.saida, nome: opcoes.nome,
    secao: opcoes.secao, comum: opcoes.comum !== undefined,
  });
  console.log(JSON.stringify(r));
  process.exitCode = r.ok ? 0 : 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal().catch((erro) => { console.error(erro.message); process.exitCode = 1; });
}
