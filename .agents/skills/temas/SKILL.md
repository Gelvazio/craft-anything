---
name: temas
description: Aplica rapidamente em qualquer projeto web os 6 temas visuais prontos (escuro, roxo, tech, youtube, futurista, profissional) trocáveis por <html data-tema="...">. Use quando pedirem "temas", "trocar o tema", "tema escuro/roxo/futurista/profissional/youtube/tech", "dark mode com paleta", "adicionar tema novo", ou ao montar um painel/dashboard que precise de visual trocável. Traz o temas.css pronto, o trocador em JS e o verificador do contrato.
---

# Temas — 6 visuais trocáveis por atributo

Um único `temas.css` troca o visual inteiro do projeto mudando `<html data-tema="…">`.
Os componentes usam **só `var(--…)`**, nunca cor literal; todo tema define as mesmas variáveis.

Arquivos desta skill (pasta `~/.claude/skills/temas/`):
- `temas.css` — o CSS pronto (cópia de `C:\fontes\rules-ai\assets\temas.css`).
- `verificar-temas.mjs` — confere se cada tema define todo o contrato.

## Usar em 1 minuto

1. Copie `temas.css` da skill para o projeto (ex.: `css/temas.css`).
2. Ligue-o em todas as páginas e escolha o tema inicial:

```html
<html lang="pt-BR" data-tema="escuro">
  <head>
    <link rel="stylesheet" href="css/temas.css">
  </head>
```

3. Nos seus estilos, use apenas as variáveis: `background: var(--surface); color: var(--text);
   border: 1px solid var(--line); accent-color: var(--cyan);`.
4. Fontes: o `temas.css` já faz `@import` do Google Fonts (Inter, Oswald).
   Sem internet, remova o `@import` e as fontes caem para `system-ui`.

## Trocador de tema (JS)

```js
const CHAVE_TEMA = 'tema';
const TEMA_PADRAO = 'escuro';
const TEMAS_VALIDOS = ['escuro', 'roxo', 'tech', 'youtube', 'futurista', 'profissional'];

/**
 * Aplica o tema no <html> e guarda a escolha.
 * @param {string} nomeTema - Um dos TEMAS_VALIDOS.
 * @returns {boolean} true se aplicou, false se o nome é inválido.
 */
function aplicarTema(nomeTema) {
  if (!TEMAS_VALIDOS.includes(nomeTema)) return false;

  document.documentElement.dataset.tema = nomeTema;
  localStorage.setItem(CHAVE_TEMA, nomeTema);
  return true;
}

/** Lê o tema salvo (ou o padrão) e aplica; chame no carregamento da página. */
function restaurarTema() {
  aplicarTema(localStorage.getItem(CHAVE_TEMA) ?? TEMA_PADRAO);
}

/** Liga um <select id="seletor-tema"> ao trocador. */
function ligarSeletorDeTema() {
  const seletor = document.getElementById('seletor-tema');
  if (!seletor) return;

  seletor.innerHTML = TEMAS_VALIDOS.map((t) => `<option value="${t}">${t}</option>`).join('');
  seletor.value = document.documentElement.dataset.tema ?? TEMA_PADRAO;
  seletor.addEventListener('change', () => aplicarTema(seletor.value));
}

restaurarTema();
document.addEventListener('DOMContentLoaded', ligarSeletorDeTema);
```

Para evitar "piscada" do tema errado, rode `restaurarTema()` num `<script>` no `<head>`.

## Os 6 temas

| `data-tema` | Destaque (`--cyan`) | Clima | Fontes / extras |
|---|---|---|---|
| `escuro` | `#a5b4fc` | grafite com brilho azul, vidro | Inter |
| `roxo` | `#a78bfa` | vidro escuro com brilho violeta | Inter |
| `tech` | `#60a5fa` | azul-marinho, brilho laranja no canto | Inter |
| `youtube` | `#fb923c` (botão `#e62117`) | vermelho e preto com grade, cantos 3px | Oswald nos títulos; `--grid` |
| `futurista` | `#00f0ff` | cyberpunk: neon ciano/magenta/violeta | Inter; `--magenta --violeta --sucesso --alerta` |
| `profissional` | `#ff4fa3` (+ `#34e0d7`, `#ffb84d`) | violeta profundo, três acentos | Inter; `--h1 --h2 --h3 --link --link-hov --warn-red --warn-green` |

## Contrato de variáveis (todo tema define TODAS)

| Grupo | Variáveis |
|---|---|
| Fundos | `--bg0 --bg1 --bg2 --body-bg --surface --surface2 --surface3 --opt-bg` |
| Painéis | `--panel --panel2 --line --side-bg --side-solid --topbar-bg` |
| Texto | `--text --muted --dim` |
| Acento | `--cyan` (cor de destaque, nome histórico) `--acc` (= `--cyan`) `--acc-rgb` (R,G,B para `rgba()`) `--on-acc --acc-hover` |
| Botão | `--btn-bg --btn-bg-h --on-btn` |
| Dados | `--data --ref --chart-bg --code-bg --code-fg` |
| Marca | `--logo-bg --logo-fg --fab-bg --fab-fg` |
| Fontes | `--fonte-titulo --fonte-corpo --fonte-mono` (padrão na base; temas podem trocar) |

Uso do `--acc-rgb`: `box-shadow: 0 0 12px rgba(var(--acc-rgb), .5);`.

## Classes que o CSS já estiliza por tema

Os temas mexem nestas classes; use-as para herdar o visual sem escrever CSS:
`.panel .kpi .ikpi .pipeline .v-card .ch-card .login-card .modal` (cartões), `.btn.primary`
(botão principal), `.nav.active` (item de menu ativo), `.brand h1` / `.brand .logo`,
`.ph h2` (título de página), `.panel h3`, `.empty .drop` (youtube), `.oppc` (cartão de oportunidade).

| Tema | O que altera além das variáveis |
|---|---|
| `escuro`, `roxo`, `tech` | vidro nos cartões (brilho no topo + sombra), brilho no `.btn.primary` e `.nav.active` |
| `youtube` | cantos 3px, títulos em Oswald maiúsculos, `.nav.active` com barra laranja, borda tracejada em `.empty` |
| `futurista` | neon (`box-shadow` ciano), títulos maiúsculos com espaçamento, foco magenta |
| `profissional` | cartões com borda e sombra, título da marca com gradiente, `.nav.active` com barra rosa |

## Criar um tema novo

1. Copie um bloco existente (`:root[data-tema="roxo"]{…}`) e troque o nome.
2. Defina **todas** as variáveis do contrato (tabela acima). Sem `--acc-rgb`, os brilhos quebram.
3. Acrescente o nome em `TEMAS_VALIDOS` no JS.
4. Regras extras só em `:root[data-tema="novo"] .classe{…}`, nunca no bloco de variáveis.
5. Rode o verificador:

```bash
node ~/.claude/skills/temas/verificar-temas.mjs caminho/do/seu/temas.css
```

Saída `PASSOU (N temas)` = contrato completo; `FALHOU` lista as variáveis que faltam.

## Armadilhas

- `.panel` etc. usam `--red` em `.oppc.crit`, mas **nenhum tema define `--red`**: defina no seu CSS.
- `--grid` existe só no `youtube`; `--h1 --h2 --h3 --link …` só no `profissional`; `--magenta --violeta …`
  só no `futurista`. Quem usa essas variáveis precisa de fallback: `var(--grid, rgba(255,255,255,.09))`.
- `--acc` é `var(--cyan)` na base; mude a cor em `--cyan`, não em `--acc`.
- `prefers-reduced-motion` já desliga animações; não religue com `!important`.
- Cor literal no componente (`#fff`, `#333`) quebra a troca de tema: use sempre `var(--…)`.
- Checkbox do projeto segue a regra global ON/OFF (`css-checkbox-on-off.md`), independente do tema.
