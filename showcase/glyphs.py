"""Pasa los contornos de la fuente a glyphs.json, que lee three.js."""

import json
from pathlib import Path

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
CHARS = ("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
         "ÁÉÍÓÚÜÑÇáéíóúüñç.,-%'&?!")


class Outline(BasePen):  # type: ignore[misc]
    """Escribe el contorno como texto: m, l, q (curva cuadrática)."""

    def __init__(self, glyphs: object) -> None:
        super().__init__(glyphs)
        self.out: list[str] = []

    def _add(self, name: str, *points: tuple[float, float]) -> None:
        self.out.append(name)
        self.out += [f"{round(v)}" for point in points for v in point]

    def _moveTo(self, pt: tuple[float, float]) -> None:
        self._add("m", pt)

    def _lineTo(self, pt: tuple[float, float]) -> None:
        self._add("l", pt)

    def _qCurveToOne(self, pt1: tuple[float, float],
                     pt2: tuple[float, float]) -> None:
        self._add("q", pt2, pt1)

    def _curveToOne(self, pt1: tuple[float, float], pt2: tuple[float, float],
                    pt3: tuple[float, float]) -> None:
        self._add("b", pt3, pt1, pt2)


def main() -> None:
    """Lee la fuente y guarda los contornos."""
    font = TTFont(HERE / "fonts" / "bowlby-400.woff2")
    names, shapes = font.getBestCmap(), font.getGlyphSet()
    glyphs = {}
    for char in CHARS:
        pen = Outline(shapes)
        shapes[names[ord(char)]].draw(pen)
        glyphs[char] = {"ha": shapes[names[ord(char)]].width,
                        "o": " ".join(pen.out)}
    head, hhea = font["head"], font["hhea"]
    data = {"glyphs": glyphs, "resolution": head.unitsPerEm,
            "familyName": "Bowlby One", "ascender": hhea.ascent,
            "descender": hhea.descent, "underlineThickness": 0,
            "boundingBox": {"yMin": head.yMin, "yMax": head.yMax}}
    (HERE / "glyphs.json").write_text(json.dumps(data, ensure_ascii=False),
                                      encoding="utf-8")


if __name__ == "__main__":
    main()
