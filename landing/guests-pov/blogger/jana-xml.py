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
    """  // Tampal URL gambar (upload ke Blogger/Google Photos) di sini. Kosong = guna ilustrasi.
  var GAMBAR = { pelamin: "", selfie: "", keluarga: "", kek: "" };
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

if "]]>" in css + skrip:
    sys.exit("CSS/skrip mengandungi ']]>' — tak boleh masuk CDATA")

xml = f"""<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' b:responsive='true' b:version='2' expr:dir='data:blog.languageDirection' lang='ms' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<!-- Templat Blogger Guest's POV — DIJANA AUTOMATIK oleh jana-xml.py daripada ../index.html. Jangan edit terus. -->
<head>
<meta charset='utf-8'/>
<meta content='width=device-width, initial-scale=1' name='viewport'/>
{kepala.strip()}
<b:skin><![CDATA[{css}{css_blogger}]]></b:skin>
</head>
<body>
{badan.strip()}

<div class='blogger-hidden'>
  <b:section class='main' id='main' maxwidgets='1' showaddelement='no'>
    <b:widget id='Blog1' locked='true' title='Catatan' type='Blog' version='2' visible='true'/>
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
HASIL.write_text(xml, encoding="utf-8")
print(f"Ditulis: {HASIL} ({len(xml):,} aksara)")
