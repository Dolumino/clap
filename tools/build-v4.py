#!/usr/bin/env python3
"""Build Clap V4 (v4/index.html) = V1 app + V3 identity (v3/skin.css) + V4 layer (v4/skin.css, v4/enhance.js).

V4 "Soft tape": rounded, soft surfaces with a light 90s/2000s VHS feel, slide-to-clap CTA.
Logic changes go into index.html; V4 looks go into v4/skin.css; V4-only interactions into v4/enhance.js.

    python3 tools/build-v4.py            # uses ./index.html
    python3 tools/build-v4.py path.html  # another source
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "index.html"
s = src.read_text()
skin3 = (ROOT / "v3" / "skin.css").read_text()
skin4 = (ROOT / "v4" / "skin.css").read_text()
js4 = (ROOT / "v4" / "enhance.js").read_text()


def rep(old, new):
    global s
    if old not in s:
        sys.exit(f"build-v4: expected text not found in {src.name}: {old[:70]}…")
    s = s.replace(old, new, 1)


rep("https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&family=Inter:wght@400..700&display=swap",
    "https://fonts.googleapis.com/css2?family=Outfit:wght@400..900&family=Geologica:wght@300..800&display=swap")
rep("<title>Clap</title>", "<title>Clap V4</title>")
rep('href="manifest.webmanifest?v=3"', 'href="manifest.webmanifest?v=1"')
rep('href="icon-192-v3.png"', 'href="../icon-192-v3.png"')
rep('href="apple-touch-icon-v3.png"', 'href="../apple-touch-icon-v3.png"')
rep('<meta name="apple-mobile-web-app-title" content="Clap">', '<meta name="apple-mobile-web-app-title" content="Clap V4">')
rep('content="#f5ede4" media="(prefers-color-scheme: light)"', 'content="#F7EFDD" media="(prefers-color-scheme: light)"')
rep('content="#130d0b" media="(prefers-color-scheme: dark)"', 'content="#1d1614" media="(prefers-color-scheme: dark)"')
rep("</style>", "\n" + skin3 + "\n" + skin4 + "\n</style>")
i = s.rindex("</body>") if "</body>" in s else len(s)
s = s[:i] + "<script>\n" + js4 + "\n</script>\n" + s[i:]

out = ROOT / "v4" / "index.html"
out.write_text(s)
print(f"build-v4: wrote {out.relative_to(ROOT)} from {src.name} ({len(s)//1024} KB)")
