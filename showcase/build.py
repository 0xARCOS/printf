"""Compila ft_printf a WebAssembly y genera docs/index.html."""

import base64
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FONTS = (("Bowlby", 400), ("Archivo", 400), ("Archivo", 700))


def compile_wasm() -> bytes:
    """Compila el ft_printf.c original, sin cambiarlo, para el navegador."""
    out = HERE / "ft_printf.wasm"
    subprocess.run(
        ["clang", "--target=wasm32", "-O1", "-nostdlib", "-ffreestanding",
         "-fno-builtin", "-w", f"-I{HERE / 'wasm'}", "-Wl,--no-entry",
         "-Wl,--strip-all", "-o", str(out),
         str(ROOT / "printf" / "ft_printf.c"), str(HERE / "wasm" / "demo.c")],
        check=True)
    return out.read_bytes()


def font(name: str, weight: int) -> str:
    """Incrusta una fuente en la página."""
    raw = (HERE / "fonts" / f"{name.lower()}-{weight}.woff2").read_bytes()
    code = base64.b64encode(raw).decode()
    return (f"@font-face{{font-family:{name};font-weight:{weight};"
            f"src:url(data:font/woff2;base64,{code}) format('woff2')}}")


def main() -> None:
    """Monta la página con el código compilado, las fuentes y la escena."""
    page = (HERE / "template.html").read_text(encoding="utf-8")
    wasm = base64.b64encode(compile_wasm()).decode()
    parts = {
        "/*FONTS*/": "\n".join(font(*one) for one in FONTS),
        "/*WORLD*/": (HERE / "world.bundle.js").read_text(encoding="utf-8"),
        "/*GLYPHS*/0": (HERE / "glyphs.json").read_text(encoding="utf-8"),
        '/*WASM*/""': f'"{wasm}"',
    }
    for mark, text in parts.items():
        page = page.replace(mark, text)
    out = ROOT / "docs" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"docs/index.html: {len(page) // 1024} KB")


if __name__ == "__main__":
    main()
