<!-- regra-id: global:conversao-pdf-markdown · versao: 2026-12-03 07:04 · origem: geo · base: 8bee1c857156 -->
# 📄 Conversão de PDF para Markdown: sempre MarkItDown (skill `markitdown`)

Decidido em 2026-12-03 (pedido do usuário: TODAS AS IA USEM ESTA FERRAMENTA NA CONVERSAO DE PDF
PARA MARKDOWN). Vale para **todas as IAs** e **todos os projetos**.

## A regra

- ✅ Toda conversão de PDF (e de Word, PowerPoint e Excel) para Markdown usa a skill `markitdown`
  (`python -m markitdown arquivo.pdf -o arquivo.md` ou
  `python ~/.claude/skills/markitdown/converter.py <arquivo-ou-pasta>`).
- ✅ Instalar uma vez por PC: `python -m pip install "markitdown[pdf,docx,pptx,xlsx]"`.
- ✅ No Windows, chamar sempre `python -m markitdown` (o `markitdown.exe` pode dar Permission denied).
- ⛔ Não usar API paga, serviço online, Azure (`--use-docintel`, `--use-cu`) nem conversor próprio,
  sem pedido explícito do usuário.
- ⚠️ PDF escaneado (só imagem) sai vazio: avisar o usuário. OCR só com "sim" dele.
- ✅ Sem Python ou MarkItDown disponível: avisar em 1 linha e só então usar outra ferramenta grátis.

## Como conferir

- ☐ O MarkItDown está instalado (`python -m markitdown --help` responde)?
- ☐ O `.md` gerado tem o texto do PDF (não está vazio)?
- ☐ Os acentos estão certos no `.md` (UTF-8)?
