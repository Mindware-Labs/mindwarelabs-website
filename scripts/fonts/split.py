"""Reparte cada fuente en dos archivos y deja solo los pesos que se usan.

`-text` lleva lo que se escribe en español y en inglés, y es lo único que la
página descarga de entrada. `-more` lleva el resto de letras latinas: solo se pide
si alguna aparece, por ejemplo en un nombre escrito en el formulario.

    pip install fonttools brotli
    python scripts/fonts/split.py

Los pesos que quedan se dibujan igual que en el original. Fuera de WEIGHTS el
navegador usa el más próximo: para emplear otro, ampliar aquí el margen, volver a
ejecutar y repetirlo en `font-weight`, dentro de las dos hojas.

Los originales de Fontsource se conservan en `src/styles/fonts`. Si cambia TEXT, copiar el
rango que imprime en `geist.module.css` y `newsreader.module.css`, en `src/styles/fonts`.
"""

from pathlib import Path

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONTS = Path(__file__).parents[2] / "src/styles/fonts"
TEXT = {*range(0x20, 0x7F), *map(ord, "\u00a0¡¿«»©ªº·×áéíóúüñÁÉÍÓÚÜÑ–—‘’“”•…←↑→↓−\u0301\u0303\u0308")}

# Mínimo, el propio de la fuente y máximo.
WEIGHTS = {"geist-latin": (400, 400, 700), "newsreader-latin-italic": (340, 400, 430)}


def cut(source: Path, name: str, wanted: set[int]) -> None:
    font = TTFont(source)
    options = Options()
    options.set(layout_features="*", name_IDs="*", name_languages="*", notdef_outline=True, hinting=True)
    options.flavor = "woff2"
    subsetter = Subsetter(options)
    subsetter.populate(unicodes=wanted)
    subsetter.subset(font)
    # El margen se recorta después de quitar letras: al revés, fontTools no encuentra algunas.
    font = instantiateVariableFont(font, {"wght": WEIGHTS[source.stem]})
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
