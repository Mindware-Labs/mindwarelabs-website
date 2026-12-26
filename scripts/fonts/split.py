"""Reparte cada fuente en dos archivos sin tocar sus dibujos.

`-text` lleva lo que se escribe en español y en inglés, y es lo único que la
página descarga de entrada. `-more` lleva el resto de letras latinas: solo se pide
si alguna aparece, por ejemplo en un nombre escrito en el formulario.

    pip install fonttools brotli
    python scripts/fonts/split.py

Los originales de Fontsource se conservan en `app/fonts`. Si cambia TEXT, copiar el
rango que imprime en `geist.module.css` y `newsreader.module.css`, en `app/fonts`.
"""

from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

FONTS = Path(__file__).parents[2] / "app/fonts"
TEXT = {*range(0x20, 0x7F), *map(ord, "\u00a0¡¿«»©ªº·×áéíóúüñÁÉÍÓÚÜÑ–—‘’“”•…←↑→↓−\u0301\u0303\u0308")}


def cut(source: Path, name: str, wanted: set[int]) -> None:
    font = TTFont(source)
    options = Options()
    options.set(layout_features="*", name_IDs="*", name_languages="*", notdef_outline=True, hinting=True)
    options.flavor = "woff2"
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=wanted)
    subsetter.subset(font)
    font.flavor = "woff2"
    target = source.with_name(f"{source.stem}-{name}.woff2")
    font.save(target)
    print(f"{target.name}: {target.stat().st_size} bytes")


def ranges(points: set[int]) -> str:
    runs: list[list[int]] = []
    for point in sorted(points):
        if runs and point == runs[-1][1] + 1:
            runs[-1][1] = point
        else:
            runs.append([point, point])
    return ", ".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in runs)


rest: set[int] = set()
for source in (FONTS / "geist-latin.woff2", FONTS / "newsreader-latin-italic.woff2"):
    points = set(TTFont(source).getBestCmap())
    cut(source, "text", points & TEXT)
    cut(source, "more", points - TEXT)
    rest |= points - TEXT
print(ranges(rest))
