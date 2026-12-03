"""Converte PDF (e Office) para Markdown com o MarkItDown da Microsoft.

Uso:
    python converter.py <arquivo-ou-pasta> [--saida PASTA] [--recursivo]

- Arquivo: grava <nome>.md ao lado (ou em --saida).
- Pasta: converte todos os .pdf dela (e das subpastas com --recursivo).
- Sai com código 1 se algum arquivo falhar; o resumo vai para a tela.

Requer: python -m pip install "markitdown[pdf,docx,pptx,xlsx]"
"""
import argparse
import logging
import sys
from pathlib import Path

EXTENSOES_ACEITAS = {".pdf", ".docx", ".pptx", ".xlsx", ".xls", ".html", ".htm", ".epub"}


def criar_conversor():
    """Cria o conversor do MarkItDown ou encerra com a instrução de instalação."""
    try:
        from markitdown import MarkItDown
    except ImportError:
        sys.exit('MarkItDown ausente: python -m pip install "markitdown[pdf,docx,pptx,xlsx]"')
    logging.getLogger("pdfminer").setLevel(logging.ERROR)
    return MarkItDown(enable_plugins=False)


def listar_arquivos(origem, recursivo):
    """Lista os arquivos a converter: o próprio arquivo ou os aceitos da pasta."""
    if origem.is_file():
        return [origem]
    padrao = "**/*" if recursivo else "*"
    return sorted(p for p in origem.glob(padrao) if p.suffix.lower() in EXTENSOES_ACEITAS)


def destino_de(arquivo, pasta_saida):
    """Caminho do .md: ao lado do arquivo ou dentro da pasta de saída."""
    pasta = pasta_saida if pasta_saida else arquivo.parent
    return pasta / f"{arquivo.stem}.md"


def converter_um(conversor, arquivo, pasta_saida):
    """Converte um arquivo e grava o .md em UTF-8. Devolve o caminho gravado."""
    resultado = conversor.convert(str(arquivo))
    destino = destino_de(arquivo, pasta_saida)
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(resultado.text_content, encoding="utf-8")
    return destino


def main():
    """Lê os argumentos, converte e imprime o resumo."""
    parser = argparse.ArgumentParser(description="PDF/Office -> Markdown (MarkItDown)")
    parser.add_argument("origem", type=Path)
    parser.add_argument("--saida", type=Path, default=None)
    parser.add_argument("--recursivo", action="store_true")
    args = parser.parse_args()
    if not args.origem.exists():
        sys.exit(f"erro: não existe {args.origem}")

    conversor = criar_conversor()
    falhas = 0
    for arquivo in listar_arquivos(args.origem, args.recursivo):
        try:
            print(f"ok   {converter_um(conversor, arquivo, args.saida)}")
        except Exception as erro:  # noqa: BLE001 — segue para o próximo arquivo
            falhas += 1
            print(f"erro {arquivo}: {erro}")
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
