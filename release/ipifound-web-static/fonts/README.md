Self-hosted fonts. Noto Sans SC, Josefin Sans and Blinker come from Google Fonts
(https://fonts.google.com/) under the SIL Open Font License (notices alongside).

Noto Sans SC: https://fonts.google.com/noto/specimen/Noto+Sans+SC
Josefin Sans: https://fonts.google.com/specimen/Josefin+Sans
Blinker: https://fonts.google.com/specimen/Blinker
hand.*: 851手書き雑フォント (851tegakizatsu) by 851 (https://pm85122.onamae.jp/851H_kktt.html),
the handwriting face used in the Figma design; supplied by the design team.

Noto Sans SC and 851tegakizatsu are subset to every character in src/
(listed in subset-chars.txt). Intermediate TTFs live in fonts-src/ so they are
not deployed. After adding copy, regenerate:

  python scripts/subset-fonts.py <NotoSansSC[wght].ttf> <851tegaki_zatsu_normal_0883.ttf>
  python scripts/optimize-fonts.py

tests/font-coverage.test.mjs fails when src/ uses a character not in the subsets.
