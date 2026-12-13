#!/usr/bin/env python3
"""Build Clap V5 (v5/index.html): the V4 "Soft tape" identity rebuilt on daisyUI 5 components.

Stack (cascade order, weakest first):
  1. V1 app CSS, wrapped in @layer app       -> daisyUI components win over it
  2. daisyUI 5.8.3 components (inlined, MIT)  -> @layer base / utilities
  3. V3 + V4 skins, minus every rule on a component daisyUI now owns (buttons, chips, segments,
     badges, inputs, range, dock, toasts, match ring)
  4. v5/skin.css: the "clap" daisyUI theme (Kodak palette, Fibonacci radii) + V5 layout
JS: v5/enhance.js puts daisyUI classes on the app's elements (and keeps them on re-render).

    python3 tools/build-v5.py   # daisyUI 5.8.3 component CSS is vendored in tools/vendor/daisyui (MIT)
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VENDOR = ROOT / "tools" / "vendor" / "daisyui"
src = ROOT / "index.html"
s = src.read_text()
DAISY = ["base/properties", "base/rootcolor", "components/button", "components/badge", "components/join", "components/range",
         "components/input", "components/dock", "components/card", "components/alert", "components/radialprogress", "components/loading"]
daisy = "\n".join((VENDOR / f"{p}.css").read_text() for p in DAISY)

OWNED = [".btn", ".fab", "#go", ".clap", ".seg", ".chip", ".assist", ".d-act", ".navbar", ".nav-item", ".nav-ind", ".searchbar",
         ".input-wrap", ".rtag", ".rpct", ".match", ".seen-tag", "#fame", ".snack", ".pct", ".upd-go", ".hero-actions", "#shuffle", "#reset", ".refresh-row .btn", ".icon-btn"]

def split_top(css):
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0: break
        k, depth = j + 1, 1
        while k < n and depth:
            if css[k] == "{": depth += 1
            elif css[k] == "}": depth -= 1
            k += 1
        out.append((css[i:j].strip(), css[j + 1:k - 1])); i = k
    return out

def strip(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    res = []
    for sel, body in split_top(css):
        if sel.startswith("@media") or sel.startswith("@supports"):
            inner = strip(body)
            if inner.strip(): res.append(f"{sel}{{{inner}}}")
        elif sel.startswith("@"):
            res.append(f"{sel}{{{body}}}")
        else:
            parts = [p for p in sel.split(",") if not any(t in p for t in OWNED)]
            if parts: res.append(",".join(parts) + "{" + body + "}")
    return "\n".join(res)

skin3 = strip((ROOT / "v3" / "skin.css").read_text())
skin4 = strip((ROOT / "v4" / "skin.css").read_text())
skin5 = (ROOT / "v5" / "skin.css").read_text()
js5 = (ROOT / "v5" / "enhance.js").read_text()

def rep(old, new):
    global s
    if old not in s: sys.exit(f"build-v5: not found: {old[:70]}")
    s = s.replace(old, new, 1)

rep("https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&family=Inter:wght@400..700&display=swap",
    "https://fonts.googleapis.com/css2?family=Outfit:wght@400..900&family=Geologica:wght@300..800&display=swap")
rep("<title>Clap</title>", "<title>Clap V5</title>")
rep('href="manifest.webmanifest?v=3"', 'href="manifest.webmanifest?v=1"')
rep('href="icon-192-v3.png"', 'href="../icon-192-v3.png"')
rep('href="apple-touch-icon-v3.png"', 'href="../apple-touch-icon-v3.png"')
rep('<meta name="apple-mobile-web-app-title" content="Clap">', '<meta name="apple-mobile-web-app-title" content="Clap V5">')
rep('content="#f5ede4" media="(prefers-color-scheme: light)"', 'content="#F7EFDD" media="(prefers-color-scheme: light)"')
rep('content="#130d0b" media="(prefers-color-scheme: dark)"', 'content="#1d1614" media="(prefers-color-scheme: dark)"')
# wrap the whole first app <style> in a low layer
a = s.index("<style>") + len("<style>"); b = s.index("</style>", a)
app_css = s[a:b]
s = s[:a] + "\n@layer app, base, utilities;\n@layer app{\n" + app_css + "\n}\n" + daisy + "\n" + skin3 + "\n" + skin4 + "\n" + skin5 + "\n" + s[b:]
i = s.rindex("</body>")
s = s[:i] + "<script>\n" + js5 + "\n</script>\n" + s[i:]
out = ROOT / "v5" / "index.html"; out.write_text(s)
print(f"build-v5: wrote {out.relative_to(ROOT)} ({len(s)//1024} KB)")
