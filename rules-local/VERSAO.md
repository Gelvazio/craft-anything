# VERSAO — regras globais do rules-ai

<!-- gerado por scripts/sincronizar.mjs; não editar -->

- **Versão:** 2026-12-03-ffa479d5
- **Algoritmo:** sha256 do texto (sem BOM, fim de linha LF); 16 caracteres por arquivo, 8 na versão
- **Fonte:** https://github.com/Gelvazio/rules-ai/tree/main/regras

## Regras

| # | Arquivo | Código |
|---|---------|--------|
| 0 | INDEX.md | 32c41d09cdc47c6d |
| 1 | sincronizar-regras-banco.md | 258a8ba527281e74 |
| 2 | regra-maior.md | 667657d5b41156d1 |
| 3 | opus-so-sob-pedido.md | 7bf821442250e40f |
| 4 | commit-por-subtarefa.md | 15d2b2fcff474990 |
| 5 | limite-de-tokens.md | 7ace436eb6cbd47a |
| 6 | estimativa-de-tokens.md | 26ae38f5b0c78f35 |
| 7 | inicio-de-conversa.md | c77602e643cfaf55 |
| 8 | propagacao-regras-globais.md | d48affb3da88cc81 |
| 9 | ciclo-da-task.md | 2d65d642da6ab445 |
| 10 | niveis-e-modelos.md | 2800092145c70a10 |
| 11 | frentes-e-reserva.md | f527fa06b3a59338 |
| 12 | subtarefa-sem-duplicidade.md | 830dd1cb3fe628cd |
| 13 | comando-ponto.md | 58c4f34888ddfc3a |
| 14 | comando-interrogacao.md | 518bacdb7810b51e |
| 15 | quadro-de-tarefas.md | f07066a7e6cefa6e |
| 16 | exibicao-de-status.md | c2d59a32c573e8eb |
| 17 | git-geral.md | 776dbe33d9b8490b |
| 18 | testes-validacao.md | eebac2ac3750680f |
| 19 | codigo-limites-nomes.md | c7ea862619071fc4 |
| 20 | codigo-solid.md | 00c1da3c4fd95047 |
| 21 | espec.md | 0707165963e84107 |
| 22 | esforco.md | a452e07f3aaedd43 |
| 23 | graphify.md | 02c9922dd1605f9b |
| 24 | gerenciador-centralizado.md | 98ee80afe45fe73e |
| 25 | rules-local.md | fffddb1ef13fcac4 |
| 26 | herdr.md | d2bc0a850d56e2d7 |
| 27 | jev.md | 6576d1a7ebb2498b |
| 28 | visualizador-gerado.md | d47b43fc321bca98 |
| 29 | memoria-ai.md | c72fe924696ea70d |
| 30 | mcp-quadro.md | 752cf4500449658a |
| 31 | vercel-sem-deploy-de-controle.md | cc5aa48d943daa36 |
| 32 | mods-claude-code.md | e4596aa1528a8912 |
| 33 | lider-coordenador.md | b51c9a134a553ebd |
| 34 | atividades-e-idioma.md | 803790606d43fc11 |
| 35 | css-checkbox-on-off.md | 9fc83d23651519a6 |
| 36 | sem-backup.md | 150bb566b562686b |
| 37 | quadro-sem-banco.md | 293773acc8ee69a1 |
| 38 | auto-instalar-rules-local.md | 53dc026eaa68355d |
| 39 | id-tarefa-sufixo.md | 986448dcded2e324 |
| 40 | memoria-no-repositorio.md | d4f15be18ae78fdd |
| 41 | progresso-no-em-uso-por.md | 86d1eb8b6c6be3f8 |
| 42 | deepseek-sem-thinking.md | 9f03eb22d7a6cea3 |
| 43 | estilo-resposta-curta.md | c4fb89cc28846c94 |
| 44 | habilidades-dr-eggbot.md | 96e32866c719c616 |
| 45 | saida-curta-e-log.md | 0cc7acb0597fdea7 |
| 46 | skill-msep-conteudo-de-aula.md | 03bca6ec8d246452 |
| 47 | conversao-pdf-markdown.md | e241be4d5d6c1d56 |

## Pacote do rules-local (scripts e Jev)

- **Código do pacote:** cb35e212

| # | Arquivo | Código |
|---|---------|--------|
| 0 | baixar.mjs | 5a76a1fe888fb8d2 |
| 1 | comparar.mjs | c8236d3502c0ca3b |
| 2 | conferir.mjs | c82d6e4cb69dbc16 |
| 3 | exportar-memoria-wiki.mjs | c309afe79c34f386 |
| 4 | memoria-filtro.mjs | 670697fdcbdb5a21 |
| 5 | pacote.mjs | 792f53e47f7c2cbd |
| 6 | proxy.mjs | a027d2b70b57a904 |
| 7 | sessao.mjs | cf1f459878707cb9 |
| 8 | jev/cliente.mjs | 6b7824f10440578f |
| 9 | jev/config.mjs | 40c6d99b6227f964 |
| 10 | jev/decidir.mjs | 0548abe0d9805f84 |
| 11 | jev/estado.mjs | f8085b742d5f2927 |
| 12 | jev/ganchos/claude-prompt.mjs | da652d43e1845614 |
| 13 | jev/ganchos/codex-prompt.mjs | cbff42b994d5e2f8 |
| 14 | jev/guardrails/aprovacao.mjs | 960ae110bf3a2f90 |
| 15 | jev/guardrails/comando-destrutivo.mjs | 018623bfa88a7f4d |
| 16 | jev/guardrails/mensagem.mjs | 86fdc067fbb31a90 |
| 17 | jev/guardrails/pasta-proibida.mjs | 5c5d012a60bad0fc |
| 18 | jev/guardrails/redigir.mjs | 005fddf625c0dab1 |
| 19 | jev/guardrails/segredo.mjs | d291c3adabce7a2d |
| 20 | jev/guardrails/seguranca-base.mjs | ef421009a2771efb |
| 21 | jev/mensagem/auditoria.mjs | a87e325f5d6dfa3d |
| 22 | jev/mensagem/classificar.mjs | da0ac005ded640c5 |
| 23 | jev/mensagem/contexto.mjs | faf0c454cedf7705 |
| 24 | jev/mensagem/decisao.mjs | 1b8dae8f13be44c1 |
| 25 | jev/mensagem/estado.mjs | f5070a197804860d |
| 26 | jev/mensagem/limite.mjs | 43777eeb103ac62b |
| 27 | jev/mensagem/perguntas.mjs | b4076242fdb3536e |
| 28 | jev/mensagem/repetida.mjs | 474b24f73b753f48 |
| 29 | jev/modelos.mjs | 85673754f68000db |
| 30 | jev/perguntas.mjs | 5d7b5f7d2b1903ab |
| 31 | jev/proxy.mjs | a027d2b70b57a904 |
| 32 | jev/quadro-formato.mjs | 7ae4298bf789c584 |
