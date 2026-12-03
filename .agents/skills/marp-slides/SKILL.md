---
name: marp-slides
description: Create beautiful MARP presentation decks with SVG charts, dashboard components, dark and light themes. Triggers on marp, slides, presentation, deck.
---

> Skill de terceiro criada por robonuggets, sem licenca declarada no repositorio, distribuida com atribuicao e uso educacional. Repositorio oficial: https://github.com/robonuggets/marp-slides

Este e o fallback offline. O download normal busca o SKILL.md completo e atualizado direto do repositorio oficial. Se voce esta lendo isso, o GitHub estava inacessivel na hora do download.

Resumo do metodo, que vive no repositorio com 22 decks de exemplo: slides separados por ---, frontmatter YAML controla tema e paginacao, HTML habilitado destrava SVG, cards, graficos e animacoes. Template escuro usa Outfit 800 em titulos e Raleway 100 a 200 no corpo, accent laranja. Componentes de dashboard: metric card com borda de gradiente, status dots em SVG, verdict tags, hover rows. Graficos SVG: linha com area em gradiente, donut com stroke-dasharray, gauge, sparkline e barras verticais. Export com npx @marp-team/marp-cli slides.md --pdf --allow-local-files. Regras: 1 ideia por slide, maximo 6 linhas por lista, graficos no lugar de numeros, caminhos relativos nas imagens, sempre preview antes de entregar.