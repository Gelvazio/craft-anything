// Gera o conteúdo de UMA aula (CONTEUDO/AULA-NN-SLUG.md) pelo DeepSeek a partir da ementa
// e do plano de aulas (thinking desligado: regra deepseek-sem-thinking, já aplicada pelo
// cliente do rules-ai). Só grava se a estrutura das 10 partes da aula passar na validação.
// Uso: node gerar-aulas.mjs <UC> <NN> [--raiz <pasta MATERIAIS/COMUM>]
//        [--ementa <caminho>] [--plano <caminho>] [--curso <nome-do-curso>]
//      node gerar-aulas.mjs --validar <arquivo.md> [--aula NN]   (valida sem chamar a API)
// Raiz padrão: <pasta atual>/MATERIAIS/COMUM ou GERADOR_AULAS_RAIZ. Ementa e plano são
// procurados em <raiz>/<UC>/ e em MATERIAIS/*/<UC>/ (ementa do curso); --curso desempata.
// Modelo: DEEPSEEK_MODELO (padrão deepseek-flash). Chave só em DEEPSEEK_API_KEY.
// Barra de progresso: ver rodar-aulas.mjs (GERADOR_SUBTAREFA + QUADRO_FRENTE).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MODELO = process.env.DEEPSEEK_MODELO ?? 'deepseek-flash';
const TENTATIVAS = 2;
const TAMANHO_MINIMO = 9000;
const TAMANHO_MAXIMO = 90000;
const RAIZ_RULES_AI = process.env.RULES_AI ?? 'C:/fontes/rules-ai';
const PARTES = [
  'Indicadores', 'Objetivos', 'Roteiro da aula', 'Conteúdo',
  'Dinâmica', 'Situação-problema', 'Verificação da aprendizagem', 'Recursos',
];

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
 * Procura um arquivo em <raiz>/<UC>/ e, se não achar, nos cursos MATERIAIS/<CURSO>/<UC>/.
 * @param {string} raiz Pasta MATERIAIS/COMUM.
 * @param {string} uc Nome da UC.
 * @param {string[]} subcaminhos Partes do caminho dentro da pasta da UC.
 * @param {string} [curso] Nome do curso para desempatar.
 * @returns {string|null} Caminho absoluto do arquivo ou null.
 */
function procurar(raiz, uc, subcaminhos, curso) {
  const candidatos = [join(raiz, uc, ...subcaminhos)];
  const materiais = dirname(raiz);
  if (existsSync(materiais)) {
    for (const c of readdirSync(materiais).sort()) {
      if (curso && c !== curso) continue;
      candidatos.push(join(materiais, c, uc, ...subcaminhos));
    }
  }
  return candidatos.find((c) => existsSync(c)) ?? null;
}

/**
 * Converte o tema em slug de nome de arquivo (maiúsculas, sem acento, com hífens).
 * @param {string} tema Tema da aula.
 * @returns {string} Slug.
 */
export function slugDe(tema) {
  return tema.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

/**
 * Valida a estrutura da aula: título, as 8 seções obrigatórias, roteiro com total,
 * tamanho mínimo e sem vazamento de gabarito.
 * @param {string} texto Markdown da aula.
 * @param {string} nn Número da aula.
 * @returns {string[]} Lista de problemas (vazia = válida).
 */
export function validarAula(texto, nn) {
  const problemas = [];
  if (!new RegExp(`^#\\s+Aula\\s+0*${Number(nn)}\\b`, 'im').test(texto)) {
    problemas.push(`título inicial não é "# Aula ${nn}"`);
  }
  for (const parte of PARTES) {
    if (!new RegExp(`^##\\s+.*${parte}`, 'im').test(texto)) problemas.push(`sem seção "${parte}"`);
  }
  if (!/\*\*Total\*\*/.test(texto)) problemas.push('roteiro sem linha de Total');
  if (texto.length < TAMANHO_MINIMO) problemas.push(`curta demais: ${texto.length} chars`);
  if (texto.length > TAMANHO_MAXIMO) problemas.push(`longa demais: ${texto.length} chars`);
  if (/\*\*Gabarito:\*\*/.test(texto)) problemas.push('contém gabarito (vazamento)');
  if (/\b(Ltda|S\.A\.|S\/A|EIRELI)\b/.test(texto)) problemas.push('cita empresa (Ltda/S.A.)');
  return problemas;
}

/**
 * Monta o pedido de geração da aula.
 * @param {{nn: string, total: string, ementa: string, plano: string|null, temaAnterior: string,
 *   problemas: string[]}} dados Dados da aula e da UC.
 * @returns {string} Texto do pedido ao modelo.
 */
function montarPedido({ nn, total, ementa, plano, temaAnterior, problemas }) {
  const blocoPlano = plano
    ? `PLANO DE AULAS DA UC (use SOMENTE a linha da aula ${nn}; as demais são só referência):\n${plano}\n\n`
    : '';
  const reforco = problemas.length
    ? `\nA versão anterior foi REPROVADA nestes pontos — corrija TODOS:\n${problemas.map((p) => `- ${p}`).join('\n')}\n`
    : '';
  const contexto = temaAnterior ? `A aula anterior (${temaAnterior}) já foi gerada; não repita o conteúdo dela.\n` : '';
  return `Você escreve o conteúdo de aulas do curso SENAI para o projeto Aulas SENAI. Gere a aula ${nn} de ${total} da unidade curricular, em Markdown, seguindo ESTRITAMENTE as 10 partes nesta ordem:

1. Título "# Aula ${nn} — Tema" e cabeçalho (matéria, curso, carga horária, conhecimentos da ementa com numeração oficial, capacidades código + texto, estratégias, link da prática se houver);
2. "## Indicadores" (números e textos);
3. "## Objetivos";
4. "## Roteiro da aula" (tabela momento × tempo × o que acontece, terminando com linha **Total** — some o tempo da aula, ex.: 240 min em 4 h com intervalo);
5. "## Conteúdo" (seções numeradas, com exemplos, tabelas e código quando a matéria pede; pelo menos 2.500 palavras aqui);
6. Exemplo no contexto do curso;
7. "## Dinâmica" (objetivo, materiais, passo a passo, fechamento);
8. "## Situação-problema e entrega da aula";
9. "## Verificação da aprendizagem";
10. "## Recursos" (da ementa).

Regras: use SOMENTE o que a ementa e o plano trazem — não invente fatos, capacidades ou conhecimentos; exemplos com o aluno como consultor, sem empresa fictícia com nome (Ltda/S.A. proibido); linguagem clara para estudante SENAI; nada de gabarito, atividades ou questões — só o conteúdo da aula. Extensão total entre 12 e 30 mil caracteres.
${contexto}${blocoPlano}EMENTA DA UC:
${ementa}
${reforco}
Responda SÓ com o Markdown da aula, sem comentários e sem cercas de código.`;
}

/**
 * Carrega o cliente da DeepSeek do rules-ai e fixa os limites da geração longa.
 * @returns {Promise<Function>} `chamarDeepseek`.
 * @throws {Error} Se o cliente não existir em RULES_AI.
 */
async function carregarCliente() {
  process.env.DEEPSEEK_MAX_TOKENS ??= '16000';
  process.env.DEEPSEEK_TIMEOUT_MS ??= '300000';
  const caminho = join(RAIZ_RULES_AI, 'scripts', 'deepseek', 'cliente.mjs');
  if (!existsSync(caminho)) throw new Error(`cliente DeepSeek não encontrado: ${caminho} (defina RULES_AI)`);
  return (await import(pathToFileURL(resolve(caminho)).href)).chamarDeepseek;
}

/**
 * Extrai o tema do título "# Aula NN — Tema".
 * @param {string} texto Markdown da aula.
 * @param {string} nn Número da aula.
 * @returns {string} Tema.
 */
function temaDe(texto, nn) {
  const titulo = texto.match(new RegExp(`^#\\s+Aula\\s+0*${Number(nn)}\\s*[—:-]\\s*(.+)$`, 'im'))?.[1];
  return (titulo ?? 'AULA').trim();
}

/**
 * Gera, valida e grava o conteúdo de uma aula.
 * @param {{raiz: string, uc: string, nn: string, ementaPath?: string, planoPath?: string,
 *   curso?: string, forcar?: boolean}} alvo Dados da geração.
 * @returns {Promise<{ok: boolean, [k: string]: any}>} Resultado (uma linha JSON no fim).
 */
export async function gerarAula({ raiz, uc, nn, ementaPath, planoPath, curso, forcar }) {
  const ementaArq = ementaPath ?? procurar(raiz, uc, ['EMENTA-CHALKIE-AI.md'], curso);
  if (!ementaArq) return { ok: false, problemas: [`sem EMENTA-CHALKIE-AI.md para ${uc} (use --ementa)`] };
  const planoArq = planoPath ?? procurar(raiz, uc, ['DOCUMENTACAO', 'PLANO-AULAS.md'], curso);
  const ementa = readFileSync(ementaArq, 'utf8');
  const plano = planoArq ? readFileSync(planoArq, 'utf8') : null;
  if (!plano) console.error(`aviso: sem PLANO-AULAS.md para ${uc}; a aula sai só com a ementa`);
  const total = String(plano?.match(/\|\s*0*(\d+)\s*\|[^\n]*\|\s*\*\*Total\*\*/)?.[1]
    ?? [...(plano ?? '').matchAll(/^\|\s*(\d{2})\s*\|/gm)].at(-1)?.[1] ?? '??');
  const chamar = await carregarCliente();
  const uso = { tokensEntrada: 0, tokensSaida: 0 };
  const pasta = join(raiz, uc, 'CONTEUDO');
  if (!forcar && existsSync(pasta)) {
    const existente = readdirSync(pasta).find((n) => new RegExp(`^AULA-0*${Number(nn)}-.+\\.md$`).test(n));
    if (existente) return { ok: false, problemas: [`já existe: ${existente} (use --forcar)`] };
  }
  let problemas = [];
  let texto = '';
  for (let t = 1; t <= TENTATIVAS; t += 1) {
    const r = await chamar({
      modelo: MODELO,
      mensagens: [{ role: 'user', content: montarPedido({ nn, total, ementa, plano, temaAnterior: '', problemas }) }],
    });
    if (!r.ok) return { ok: false, problemas: [`DeepSeek: ${r.erro.tipo}`], uso };
    uso.tokensEntrada += r.uso?.tokensEntrada ?? 0;
    uso.tokensSaida += r.uso?.tokensSaida ?? 0;
    texto = r.texto.trim();
    problemas = validarAula(texto, nn);
    if (problemas.length === 0) break;
  }
  if (problemas.length) return { ok: false, problemas: problemas.slice(0, 8), uso };
  const tema = temaDe(texto, nn);
  const slug = slugDe(tema);
  mkdirSync(pasta, { recursive: true });
  const destino = join(pasta, `AULA-${nn}-${slug}.md`);
  if (existsSync(destino) && !forcar) {
    return { ok: false, problemas: [`já existe: ${basename(destino)} (use --forcar)`], uso };
  }
  writeFileSync(destino, texto.endsWith('\n') ? texto : `${texto}\n`, 'utf8');
  return { ok: true, arquivo: destino, tema, tentativa: TENTATIVAS, uso };
}

/**
 * Ponto de entrada: valida um arquivo existente ou gera uma aula.
 * @returns {Promise<void>}
 */
async function principal() {
  const { posicionais, opcoes } = lerArgumentos(process.argv.slice(2));
  if (opcoes.validar) {
    const texto = readFileSync(opcoes.validar, 'utf8');
    const nn = opcoes.aula ?? (texto.match(/^#\s+Aula\s+(\d+)/im)?.[1] ?? '01');
    const v = validarAula(texto, nn);
    console.log(JSON.stringify({ ok: v.length === 0, problemas: v.slice(0, 8) }));
    process.exitCode = v.length === 0 ? 0 : 2;
    return;
  }
  const [uc, nn] = posicionais;
  if (!uc || !nn) {
    console.error('Uso: node gerar-aulas.mjs <UC> <NN> [--raiz <pasta>] [--ementa <arq>] [--plano <arq>] [--curso <nome>] [--forcar]');
    process.exitCode = 1;
    return;
  }
  const raiz = resolve(opcoes.raiz ?? process.env.GERADOR_AULAS_RAIZ ?? join(process.cwd(), 'MATERIAIS', 'COMUM'));
  const r = await gerarAula({
    raiz, uc, nn, ementaPath: opcoes.ementa, planoPath: opcoes.plano,
    curso: opcoes.curso, forcar: opcoes.forcar !== undefined,
  });
  console.log(JSON.stringify(r));
  process.exitCode = r.ok ? 0 : 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal().catch((erro) => { console.error(erro.message); process.exitCode = 1; });
}
