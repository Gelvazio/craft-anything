// Gera as 50 questões objetivas de UMA aula pelo DeepSeek (thinking desligado: regra
// deepseek-sem-thinking, já aplicada pelo cliente do rules-ai) e só grava se a estrutura passar.
// Uso: node gerar-objetivas.mjs <UC> <NN> [--raiz <pasta MATERIAIS/COMUM>]
//      node gerar-objetivas.mjs --validar <arquivo.md>      (valida sem chamar a API, custo zero)
// Raiz padrão: <pasta atual>/MATERIAIS/COMUM ou a variável GERADOR_AULAS_RAIZ.
// Cliente: <RULES_AI>/scripts/deepseek/cliente.mjs (RULES_AI padrão C:/fontes/rules-ai).
// Chave só em DEEPSEEK_API_KEY (ambiente). Saída final: uma linha JSON {ok, ...}.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { balancearGabarito } from './balancear-gabarito.mjs';

const MODELO = process.env.DEEPSEEK_MODELO ?? 'deepseek-flash';
const TOTAL = 50;
const LOTE = 25;
const MIN_POR_LETRA = 8;
const MAX_POR_LETRA = 18;
const TENTATIVAS = 3;
const RAIZ_RULES_AI = process.env.RULES_AI ?? 'C:/fontes/rules-ai';
const EXEMPLO = `## ITEM 01 — Título curto do assunto

- **Capacidade:** C1

**Comando:**
Pergunta objetiva sobre o conteúdo da aula.

**Alternativas:**
- A) Alternativa errada plausível.
- B) Alternativa correta.
- C) Alternativa errada plausível.
- D) Alternativa errada plausível.

**Gabarito:** B

---`;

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
 * Extrai o comando (pergunta) de cada item, para achar repetição.
 * @param {string} texto Markdown com itens.
 * @returns {string[]} Comandos na ordem.
 */
export function comandosDe(texto) {
  const padrao = /\*\*Comando:\*\*\s*\n([\s\S]*?)\n\s*\n\*\*Alternativas/g;
  return [...texto.matchAll(padrao)].map((m) => m[1].trim());
}

/**
 * Valida a estrutura das questões: 50 itens em ordem, 4 alternativas, gabarito A-D equilibrado,
 * sem comando repetido e sem empresa fictícia.
 * @param {string} itens Markdown dos itens.
 * @returns {{problemas: string[], contagem: Record<string, number>}} Problemas e gabarito por letra.
 */
export function validar(itens) {
  const problemas = [];
  const blocos = itens.split(/^## ITEM /m).slice(1);
  if (blocos.length !== TOTAL) problemas.push(`itens=${blocos.length} (esperado ${TOTAL})`);
  const contagem = { A: 0, B: 0, C: 0, D: 0 };
  const vistos = new Set();
  blocos.forEach((bloco, i) => {
    const num = String(i + 1).padStart(2, '0');
    if (!bloco.startsWith(num)) problemas.push(`item fora de ordem: esperado ${num}`);
    const alternativas = [...bloco.matchAll(/^- ([ABCD])\) \S/gm)].map((m) => m[1]).join('');
    if (alternativas !== 'ABCD') problemas.push(`item ${num}: alternativas=${alternativas}`);
    const letra = bloco.match(/\*\*Gabarito:\*\*\s*([ABCD])\b/)?.[1];
    if (letra) contagem[letra] += 1; else problemas.push(`item ${num}: sem gabarito`);
    const [comando] = comandosDe(`**Comando:**\n${bloco.split('**Comando:**')[1] ?? ''}`);
    if (!comando) problemas.push(`item ${num}: sem comando`);
    else if (vistos.has(comando)) problemas.push(`item ${num}: comando repetido`);
    else vistos.add(comando);
  });
  for (const [letra, n] of Object.entries(contagem)) {
    if (n < MIN_POR_LETRA || n > MAX_POR_LETRA) {
      problemas.push(`gabarito ${letra}=${n} fora de ${MIN_POR_LETRA}-${MAX_POR_LETRA}`);
    }
  }
  if (/\b(Ltda|S\.A\.|S\/A|EIRELI)\b/.test(itens)) problemas.push('cita empresa (Ltda/S.A.)');
  return { problemas, contagem };
}

/**
 * Monta o pedido de um lote de itens.
 * @param {{de: number, ate: number, aula: string, tema: string, codigos: string[],
 *   jaFeitas: string[]}} dados Faixa de itens, texto da aula, tema, capacidades e perguntas já feitas.
 * @returns {string} Texto do pedido ao modelo.
 */
function montarPedido({ de, ate, aula, tema, codigos, jaFeitas }) {
  const cap = codigos.length
    ? `Códigos de capacidade que existem na aula: ${codigos.join(', ')}. Use só esses na linha Capacidade.`
    : 'A aula não traz códigos de capacidade: omita a linha "- **Capacidade:**".';
  const primeira = de === 1
    ? 'Na PRIMEIRA linha escreva "CAPACIDADE: " e UMA frase (até 220 caracteres) com a capacidade avaliada; depois uma linha em branco e os itens.'
    : `Comece direto em "## ITEM ${String(de).padStart(2, '0')}", sem introdução.`;
  const proibidas = jaFeitas.length
    ? `\nPERGUNTAS JÁ FEITAS (não repita, não reformule, não use o mesmo assunto central):\n${jaFeitas.map((c, i) => `${i + 1}. ${c}`).join('\n')}\n`
    : '';
  return `Você escreve questões objetivas para alunos do SENAI. Use SOMENTE o conteúdo da aula; não invente fatos.

Gere os itens ${String(de).padStart(2, '0')} a ${String(ate).padStart(2, '0')} de uma prova de ${TOTAL} questões de múltipla escolha, no formato EXATO do exemplo ("## ITEM NN — título curto", "- **Capacidade:** Cn", "**Comando:**", "**Alternativas:**" A) B) C) D), "**Gabarito:** X" e "---" entre itens).
Regras: uma única correta; erradas plausíveis; gabarito equilibrado entre A, B, C e D (cada letra em 20% a 30%); varie o nível (lembrar, aplicar, analisar); alguns itens no formato "Você, como aluno consultor, ..." SEM inventar empresa, marca ou pessoa; cubra todo o conteúdo sem repetir pergunta: cada comando deve ser textualmente diferente dos demais e tratar de um assunto distinto (nunca duas questões com o mesmo enunciado, nem com palavras trocadas).
${cap}
${primeira}
Responda SÓ com o Markdown, sem comentários e sem cercas de código.
${proibidas}
EXEMPLO DE FORMATO:
${EXEMPLO}

CONTEÚDO DA AULA (${tema}):
${aula}`;
}

/**
 * Carrega o cliente da DeepSeek do rules-ai e fixa os limites de tokens e tempo da geração.
 * @returns {Promise<Function>} `chamarDeepseek`.
 * @throws {Error} Se o cliente não existir em RULES_AI.
 */
async function carregarCliente() {
  process.env.DEEPSEEK_MAX_TOKENS ??= '12000';
  process.env.DEEPSEEK_TIMEOUT_MS ??= '240000';
  const caminho = join(RAIZ_RULES_AI, 'scripts', 'deepseek', 'cliente.mjs');
  if (!existsSync(caminho)) throw new Error(`cliente DeepSeek não encontrado: ${caminho} (defina RULES_AI)`);
  return (await import(pathToFileURL(resolve(caminho)).href)).chamarDeepseek;
}

/**
 * Gera uma faixa de itens.
 * @param {Function} chamar `chamarDeepseek`.
 * @param {object} dados Dados de {@link montarPedido}.
 * @returns {Promise<{texto: string, uso: object}>} Texto e uso de tokens.
 * @throws {Error} Se a chamada falhar.
 */
async function gerarFaixa(chamar, dados) {
  const r = await chamar({ modelo: MODELO, mensagens: [{ role: 'user', content: montarPedido(dados) }] });
  if (!r.ok) throw new Error(`DeepSeek: ${r.erro.tipo}`);
  return { texto: r.texto.trim(), uso: r.uso ?? {} };
}

/**
 * Monta o cabeçalho do arquivo de atividade.
 * @param {{nn: string, tema: string, capacidade: string, arquivoAula: string}} d Dados da aula.
 * @returns {string} Cabeçalho em Markdown.
 */
function montarCabecalho({ nn, tema, capacidade, arquivoAula }) {
  return `# Atividade: ${tema} — ${TOTAL} Questões

- **Aula:** ${nn}
- **Tema:** ${tema}
- **Ícone:** 📝
- **Duração:** 90–120 minutos
- **Formato:** Múltipla escolha (A, B, C, D)
- **Total de questões:** ${TOTAL}
- **Pontuação:** 1 ponto por questão correta (total: ${TOTAL} pontos)
- **Capacidade avaliada:** ${capacidade}
- **Conteúdo-base:** \`../../CONTEUDO/${arquivoAula}\`
- **Folha de respostas:** sim

> Fonte única: o HTML \`ATIVIDADES-AULA-${nn}-${TOTAL}-QUESTOES.html\` é gerado a partir deste arquivo por \`assets/gerador-atividades/gerar_atividades.py\`. A linha **Gabarito** alimenta o gabarito do PDF.

---

`;
}

/**
 * Gera, valida e grava as questões de uma aula.
 * @param {{raiz: string, uc: string, nn: string}} alvo Pasta COMUM, UC e número da aula.
 * @returns {Promise<{ok: boolean, [k: string]: any}>} Resultado (uma linha JSON no fim).
 */
async function gerarAula({ raiz, uc, nn }) {
  const pasta = join(raiz, uc, 'CONTEUDO');
  const arquivoAula = existsSync(pasta)
    ? readdirSync(pasta).find((n) => n.startsWith(`AULA-${nn}-`) && n.endsWith('.md'))
    : null;
  if (!arquivoAula) return { ok: false, problemas: [`sem CONTEUDO/AULA-${nn}-*.md em ${uc}`] };
  const aula = readFileSync(join(pasta, arquivoAula), 'utf8');
  const tema = (aula.match(/^#\s+(.+)$/m)?.[1] ?? arquivoAula).replace(/^AULA\s*\d+\s*[—:-]\s*/i, '').trim();
  const codigos = [...new Set(aula.match(/\bC\d{1,2}\b/g) ?? [])].slice(0, 12);
  const chamar = await carregarCliente();
  const uso = { tokensEntrada: 0, tokensSaida: 0 };
  let primeira = null;
  let ultimo = { problemas: [] };
  for (let t = 1; t <= TENTATIVAS; t += 1) {
    primeira ??= await gerarFaixa(chamar, { de: 1, ate: LOTE, aula, tema, codigos, jaFeitas: [] });
    const segunda = await gerarFaixa(chamar, {
      de: LOTE + 1, ate: TOTAL, aula, tema, codigos, jaFeitas: comandosDe(primeira.texto),
    });
    for (const u of [primeira.uso, segunda.uso]) {
      uso.tokensEntrada += u.tokensEntrada ?? 0;
      uso.tokensSaida += u.tokensSaida ?? 0;
    }
    const capacidade = primeira.texto.match(/^CAPACIDADE:\s*(.+)$/m)?.[1]?.trim() ?? tema;
    const corpoA = primeira.texto.replace(/^CAPACIDADE:.*\n+/m, '').trim();
    const itens = balancearGabarito(`${corpoA}\n\n---\n\n${segunda.texto.replace(/^---\s*/m, '').trim()}\n`);
    ultimo = validar(itens);
    if (ultimo.problemas.length === 0) {
      const destino = join(raiz, uc, 'ATIVIDADES', 'CONTEUDO', `ATIVIDADES-AULA-${nn}-${TOTAL}-QUESTOES.md`);
      mkdirSync(join(raiz, uc, 'ATIVIDADES', 'CONTEUDO'), { recursive: true });
      writeFileSync(destino, montarCabecalho({ nn, tema, capacidade, arquivoAula }) + itens, 'utf8');
      return { ok: true, arquivo: destino, tentativa: t, gabarito: ultimo.contagem, uso };
    }
  }
  return { ok: false, problemas: ultimo.problemas.slice(0, 8), uso };
}

/**
 * Ponto de entrada: valida um arquivo existente ou gera uma aula.
 * @returns {Promise<void>}
 */
async function principal() {
  const { posicionais, opcoes } = lerArgumentos(process.argv.slice(2));
  if (opcoes.validar) {
    const texto = readFileSync(opcoes.validar, 'utf8');
    const v = validar(texto.slice(Math.max(texto.indexOf('## ITEM 01'), 0)));
    console.log(JSON.stringify({ ok: v.problemas.length === 0, problemas: v.problemas.slice(0, 8), gabarito: v.contagem }));
    process.exitCode = v.problemas.length === 0 ? 0 : 2;
    return;
  }
  const [uc, nn] = posicionais;
  if (!uc || !nn) { console.error('Uso: node gerar-objetivas.mjs <UC> <NN> [--raiz <pasta>]'); process.exitCode = 1; return; }
  const raiz = resolve(opcoes.raiz ?? process.env.GERADOR_AULAS_RAIZ ?? join(process.cwd(), 'MATERIAIS', 'COMUM'));
  const r = await gerarAula({ raiz, uc, nn });
  console.log(JSON.stringify(r));
  process.exitCode = r.ok ? 0 : 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal().catch((erro) => { console.error(erro.message); process.exitCode = 1; });
}
