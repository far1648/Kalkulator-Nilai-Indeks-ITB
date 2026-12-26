import json
import re
from html import unescape
from pathlib import Path

from baca import baca_wajib

FILE = Path("data.json")


def format_json(v, indent=""):
    """Objek ditulis bertingkat, array tetap satu baris supaya mudah diedit."""
    if isinstance(v, dict):
        dalam = indent + "  "
        isi = ",\n".join(f"{dalam}{json.dumps(k)}: {format_json(x, dalam)}" for k, x in v.items())
        return "{\n" + isi + "\n" + indent + "}"
    return json.dumps(v, ensure_ascii=False)


def cari_jurusan(tree, nama):
    for fakultas in tree.values():
        if nama in fakultas["jurusan"]:
            return fakultas["jurusan"][nama]
    return None


data = json.loads(FILE.read_text(encoding="utf-8"))

for halaman in sorted(Path("halaman").glob("[0-9]*.html")):
    html = halaman.read_text(encoding="utf-8")
    judul = re.search(r"<small>\s*([^<]+?)\s*\(\d{3}\)\s*</small>", html)
    nama_prodi = unescape(judul[1]) if judul else halaman.name
    jurusan = cari_jurusan(data["tree"], nama_prodi)
    if jurusan is None:
        print(f"DILEWATI, jurusan tidak ada di tree: {nama_prodi}")
        continue

    for semester, daftar in baca_wajib(html).items():
        kode_semester = []
        for kode, nama, sks in daftar:
            if not kode:
                print(f"  tanpa kode, dilewati: {nama} ({sks} SKS), semester {semester}")
                continue
            matkul = data["courses"].setdefault(kode, {"name": nama})
            matkul["sks"] = sks  # nama dan bobot yang sudah ada tidak diubah
            kode_semester.append(kode)
        jurusan["semester"][str(semester)] = kode_semester
    print(f"OK: {nama_prodi}")

FILE.write_text(format_json(data) + "\n", encoding="utf-8")