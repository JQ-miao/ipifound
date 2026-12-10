"""Subset CJK fonts to every character used in src/.

Usage: python scripts/subset-fonts.py <NotoSansSC[wght].ttf> <851tegaki_zatsu.ttf>
Then run scripts/optimize-fonts.py to regenerate the WOFF2 files.
Requires: pip install fonttools brotli
"""
import string
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

root = Path(__file__).resolve().parent.parent
fonts = root / "public/fonts"
sources = root / "fonts-src"
noto_source, hand_source = map(Path, sys.argv[1:3])

chars = set(string.printable) | set("，。、！？：；“”‘’（）《》【】—…·～￥")
for path in (root / "src").rglob("*"):
    if path.suffix in {".ts", ".tsx", ".json", ".css"}:
        chars |= {c for c in path.read_text(encoding="utf-8") if c.isprintable()}
text = "".join(sorted(chars))
(fonts / "subset-chars.txt").write_text(text, encoding="utf-8")


def write_subset(font: TTFont, output: Path) -> None:
    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    font.save(output)
    print(f"{output.name}: {len(font.getBestCmap())} glyphs, {output.stat().st_size / 1000:.0f} KB")


for weight in (300, 400, 500, 700):
    variable = TTFont(noto_source)
    write_subset(instancer.instantiateVariableFont(variable, {"wght": weight}), sources / f"noto-{weight}.ttf")

write_subset(TTFont(hand_source), sources / "hand.ttf")
