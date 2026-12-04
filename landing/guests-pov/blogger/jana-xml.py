#!/usr/bin/env python3
"""Jana templat Blogger (.xml) daripada ../index.html.

Guna:  python3 landing/guests-pov/blogger/jana-xml.py
Hasil: landing/guests-pov/blogger/guests-pov-blogger.xml
"""
import re
import sys
from pathlib import Path

SINI = Path(__file__).resolve().parent
SUMBER = SINI.parent / "index.html"
HASIL = SINI / "guests-pov-blogger.xml"

html = SUMBER.read_text(encoding="utf-8")

def ambil(corak: str) -> str:
    m = re.search(corak, html, re.S)
    if not m:
        sys.exit(f"Tak jumpa: {corak}")
    return m.group(1)

kepala = ambil(r"<head>(.*?)<style>")
css = ambil(r"<style>(.*?)</style>")
badan = ambil(r"<body>(.*?)<script>")
skrip = ambil(r"<script>(.*?)</script>")

# --- Kepala: buang charset/viewport (ditulis semula), tutup tag kosong ---
kepala = re.sub(r'<meta charset[^>]*>\s*|<meta name="viewport"[^>]*>\s*', "", kepala)
kepala = kepala.replace(" crossorigin>", " crossorigin='anonymous'>")
kepala = re.sub(r"<(meta|link)\b([^>]*?)\s*/?>", r"<\1\2/>", kepala)

# --- Penukar ASCII: Blogger kadang-kadang gagal memproses emoji/aksara 4-bait dalam tema.
#     Fail akhir mesti 100% ASCII supaya selamat walau dimuat turun/disimpan di telefon.
def ascii_markup(teks: str) -> str:
    """Bukan-ASCII -> rujukan aksara angka XML (cth 📸 -> &#x1F4F8;)."""
    return "".join(c if ord(c) < 128 else f"&#x{ord(c):X};" for c in teks)

def ascii_css(teks: str) -> str:
    """Bukan-ASCII -> escape CSS (cth ✓ -> \\2713 )."""
    return "".join(c if ord(c) < 128 else f"\\{ord(c):X} " for c in teks)

def ascii_js(teks: str) -> str:
    """Bukan-ASCII -> \\uXXXX (pasangan surrogate untuk emoji)."""
    keluar = []
    for c in teks:
        k = ord(c)
        if k < 128:
            keluar.append(c)
        elif k <= 0xFFFF:
            keluar.append(f"\\u{k:04x}")
        else:
            k -= 0x10000
            keluar.append(f"\\u{0xD800 + (k >> 10):04x}\\u{0xDC00 + (k & 0x3FF):04x}")
    return "".join(keluar)

# '&' yang bukan entiti mesti jadi '&amp;' dalam XML
def eskap_amp(teks: str) -> str:
    return re.sub(r"&(?![a-zA-Z]+;|#[0-9]+;|#x[0-9a-fA-F]+;)", "&amp;", teks)

kepala = eskap_amp(kepala)

# --- Badan: slot gambar dikawal oleh pemboleh ubah GAMBAR dalam skrip ---
badan = re.sub(
    r'<img src="gambar/([a-z]+)\.jpg" alt="" loading="lazy" onerror="this.remove\(\)">',
    r'<img data-gambar="\1" alt="" loading="lazy"/>',
    badan,
)
badan = eskap_amp(badan)
badan = re.sub(r"<(input|img|br|hr)\b([^>]*?)\s*/?>", r"<\1\2/>", badan)
for attr in ("required", "checked", "novalidate", "hidden"):
    badan = re.sub(rf"(<[a-z][^<>]*?\s){attr}(?=[\s/>])(?!=)", rf"\1{attr}='{attr}'", badan)

# --- Skrip: masukkan konfigurasi URL gambar ---
skrip = skrip.replace(
    "  var NOMBOR_WA",
    """  // Gambar dibenam terus (data URI) daripada folder ../gambar/. Kosong = guna ilustrasi.
  var GAMBAR = __GAMBAR__;
  document.querySelectorAll("img[data-gambar]").forEach(function (img) {
    var url = GAMBAR[img.getAttribute("data-gambar")];
    if (!url) { img.remove(); return; }
    img.onerror = function () { img.remove(); };
    img.src = url;
  });

  var NOMBOR_WA""",
    1,
)

css_blogger = """
/* Sembunyikan elemen lalai Blogger */
#navbar,#navbar-iframe,.navbar,#Navbar1,.blogger-hidden{display:none!important}
body{margin:0!important}
"""

# --- Benam gambar: setiap slot data-gambar diisi dari ../gambar/<nama>.jpg (dikecilkan) ---
def jana_gambar() -> str:
    import base64, io, json
    nama = sorted(set(re.findall(r'data-gambar="([a-z]+)"', badan)))
    peta = {}
    for n in nama:
        f = SINI.parent / "gambar" / f"{n}.jpg"
        if not f.exists():
            peta[n] = ""
            continue
        try:
            from PIL import Image
            im = Image.open(f).convert("RGB")
            im.thumbnail((760, 760))
            buf = io.BytesIO()
            im.save(buf, "JPEG", quality=66, optimize=True, progressive=True)
            data = buf.getvalue()
        except ImportError:
            data = f.read_bytes()
        peta[n] = "data:image/jpeg;base64," + base64.b64encode(data).decode("ascii")
    return json.dumps(peta)

skrip = skrip.replace("__GAMBAR__", jana_gambar())

kepala = ascii_markup(kepala)
badan = ascii_markup(badan)
css = ascii_css(css)
skrip = ascii_js(skrip)

if "]]>" in css + skrip:
    sys.exit("CSS/skrip mengandungi ']]>' - tak boleh masuk CDATA")

xml = f"""<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:responsive='true' b:version='2' class='v2' expr:dir='data:blog.languageDirection' lang='ms' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<!-- Templat Blogger Guest's POV. DIJANA AUTOMATIK oleh jana-xml.py daripada ../index.html. Jangan edit terus. -->
<head>
<b:include data='blog' name='all-head-content'/>
<meta content='width=device-width, initial-scale=1' name='viewport'/>
{kepala.strip()}
<b:skin><![CDATA[{css}{css_blogger}]]></b:skin>
</head>
<body>
{badan.strip()}

<div class='blogger-hidden'>
  <b:section class='main' id='main' maxwidgets='1' showaddelement='no'>
    <b:widget id='Blog1' locked='true' title='Catatan' type='Blog'/>
  </b:section>
</div>

<script>
//<![CDATA[
{skrip.strip()}
//]]>
</script>
</body>
</html>
"""
bukan_ascii = sorted({c for c in xml if ord(c) > 127})
if bukan_ascii:
    sys.exit(f"Masih ada aksara bukan-ASCII: {bukan_ascii[:10]}")
HASIL.write_text(xml, encoding="ascii", newline="\n")
print(f"Ditulis: {HASIL} ({len(xml):,} aksara)")
