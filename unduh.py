import re
import time
from pathlib import Path
from urllib.request import Request, urlopen

BASE = "https://six.itb.ac.id/pub/kur2024"
FOLDER = Path("halaman")


def unduh(url, tujuan):
    req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(req, timeout=30) as res:
        tujuan.write_bytes(res.read())
    print(f"{url} -> {tujuan} ({tujuan.stat().st_size} byte)")


FOLDER.mkdir(exist_ok=True)
unduh(BASE, FOLDER / "index.html")

# Prodi Sarjana berkode 1xx
index = (FOLDER / "index.html").read_text(encoding="utf-8")
kode_prodi = sorted(set(re.findall(r"/pub/kur2024/(1\d\d)\b", index)))
print(f"{len(kode_prodi)} prodi Sarjana ditemukan")

for kode in kode_prodi:
    tujuan = FOLDER / f"{kode}.html"
    if tujuan.exists():
        continue  # sudah pernah diunduh
    try:
        unduh(f"{BASE}/{kode}", tujuan)
    except OSError as e:
        print(f"GAGAL {kode}: {e}")
    time.sleep(1)  # jeda supaya server SIX tidak dibebani