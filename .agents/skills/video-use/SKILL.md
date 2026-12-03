---
name: video-use
description: Edit any video by conversation. Transcribe, cut, color grade, generate overlay animations, burn subtitles. For talking heads, montages, tutorials, travel, interviews. Ask questions, confirm the plan, execute, iterate, persist.
---

> Skill de terceiro criada por browser-use, licenca MIT. Repositorio oficial: https://github.com/browser-use/video-use

Este e o fallback offline. O download normal busca o SKILL.md completo e atualizado direto do repositorio oficial. Se voce esta lendo isso, o GitHub estava inacessivel na hora do download.

Instale a versao completa clonando o repositorio oficial e seguindo o install.md dele: ffmpeg, ffprobe, Python com as dependencias do projeto e chave da API de transcricao. A skill roda o pipeline tecnico de edicao, o usuario decide o corte.

Fluxo resumido: probe do arquivo com ffprobe, transcricao com timestamps de palavra, analise de cenas e energia de audio, proposta de corte em texto claro, confirmacao do usuario, execucao, preview curto em baixa resolucao, iteracao. Corte em keyframe com stream copy quando der, reencode com libx264 crf 18 quando o corte cair no meio do GOP. Normalize inputs antes de concatenar. loudnorm para -16 LUFS. Nunca sobrescreva o arquivo de origem.