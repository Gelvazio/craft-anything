---
name: markitdown
description: Converte PDF (e também Word, PowerPoint, Excel, HTML, EPUB) para Markdown, de graça e offline, com o MarkItDown da Microsoft. Use SEMPRE que precisar transformar PDF em Markdown, extrair o texto de um PDF para a IA ler, ou quando pedirem "converter PDF", "PDF para markdown", "pdf to md", "markitdown", "extrair texto do PDF" ou "CONVERSOR-MARKDOWN-GRATIS".
---

# MarkItDown — PDF → Markdown grátis (todas as IAs)

Ferramenta oficial: <https://github.com/microsoft/markitdown> (MIT, Python 3.10–3.14). Roda
local, sem API paga e sem chave. Regra global: `regras/conversao-pdf-markdown.md`.

## 1. Instalar (uma vez por PC)

```
python -m pip install "markitdown[pdf,docx,pptx,xlsx]"
```

Conferir: `python -m markitdown --help`. ⚠️ No Windows o `markitdown.exe` pode ficar bloqueado
(“Permission denied”): **sempre chamar como `python -m markitdown`**.

## 2. Converter

Um arquivo (linha de comando):

```
python -m markitdown arquivo.pdf -o arquivo.md
```

Um arquivo ou uma pasta inteira, com UTF-8 garantido (script desta skill):

```
python ~/.claude/skills/markitdown/converter.py arquivo.pdf
python ~/.claude/skills/markitdown/converter.py pasta-com-pdfs --saida pasta-md --recursivo
```

O script grava `<nome>.md` ao lado do original (ou em `--saida`), imprime `ok`/`erro` por
arquivo e sai com código 1 se algum falhar.

Em Python:

```python
from markitdown import MarkItDown
texto = MarkItDown().convert("arquivo.pdf").text_content
```

## 3. Regras de uso

- ✅ É a ferramenta padrão para PDF → Markdown em todas as IAs e projetos. Não usar API paga,
  serviço online nem escrever conversor próprio quando o MarkItDown resolve.
- ✅ No Windows, rodar com `PYTHONIOENCODING=utf-8` ou pelo `converter.py`, para não quebrar
  acento na saída da tela.
- ✅ Avisos `Could not get FontBBox...` do pdfminer são inofensivos: ignorar.
- ⚠️ **PDF escaneado (só imagem)** sai vazio ou quase vazio: o MarkItDown não faz OCR sozinho.
  Nesse caso avisar o usuário; OCR exige o plugin `markitdown-ocr` com um cliente LLM (pago) ou
  outra ferramenta — só com "sim" do usuário.
- ⚠️ PDF com layout em colunas ou tabela complexa pode sair com espaçamento estranho: revisar o
  `.md` antes de usar como fonte de verdade.
- ⛔ Não usar `--use-docintel` nem `--use-cu` (Azure, pago) sem pedido explícito.
- ⛔ Não versionar o `.md` gerado de documento com dado pessoal ou gabarito.

## 4. Conferir

```
☐ python -m markitdown --help responde?
☐ O .md gerado tem o texto do PDF (não está vazio)?
☐ Acentos corretos no .md (UTF-8)?
```
