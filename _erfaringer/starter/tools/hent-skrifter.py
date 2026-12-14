#!/usr/bin/env python3
"""Hent skrifttyper fra Google Fonts og host dem selv (GDPR: ingen forbindelse til Google ved besøg).

Brug:  python3 tools/hent-skrifter.py "Inter:wght@400;600;700" "DM+Serif+Display"
Skriver woff2-filer og src/assets/fonts/fonts.css. Kun latin og latin-ext (dansk), så filerne er små.
Skrifterne er under SIL Open Font License, som tillader selvhosting.
"""
import hashlib, pathlib, re, subprocess, sys

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
OUT = pathlib.Path(__file__).resolve().parent.parent / "src/assets/fonts"
if len(sys.argv) < 2: sys.exit(__doc__)

get = lambda url: subprocess.run(["curl", "-sSfL", "-A", UA, url], capture_output=True, check=True).stdout
q = "&".join("family=" + f for f in sys.argv[1:])
css = get(f"https://fonts.googleapis.com/css2?{q}&display=swap").decode()
out = ["/* Hostet lokalt via tools/hent-skrifter.py. SIL Open Font License. */"]
for sub, block in re.findall(r"/\* ([a-z-]+) \*/\s*(@font-face \{.*?\})", css, re.S):
    if sub not in ("latin", "latin-ext"): continue
    url = re.search(r"url\((https://[^)]+)\)", block)[1]
    fam = re.search(r"font-family: '([^']+)'", block)[1]
    name = f"{fam.lower().replace(' ', '-')}-{sub}-{hashlib.sha1(url.encode()).hexdigest()[:8]}.woff2"
    if not (OUT / name).exists(): (OUT / name).write_bytes(get(url))
    out.append(f"/* {sub} */\n" + block.replace(url, name))
(OUT / "fonts.css").write_text("\n".join(out) + "\n")
print(f"{len(out) - 1} skrifter gemt i {OUT}. Husk at sætte --sans og --serif i style.css.")
