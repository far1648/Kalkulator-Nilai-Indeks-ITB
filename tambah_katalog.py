import json
from html.parser import HTMLParser
from pathlib import Path


class TabelKatalog(HTMLParser):
    """Mengambil baris [kode, nama, kategori, sks] di tab 'Katalog Mata Kuliah'."""

    def __init__(self):
        super().__init__()
        self.depth = 0
        self.baris = []
        self.sel = None

    def handle_starttag(self, tag, attrs):
        if tag == "div" and (self.depth or dict(attrs).get("id") == "katalog"):
            self.depth += 1
        if not self.depth:
            return
        if tag == "tr":
            self.baris.append([])
        elif tag == "td":
            self.sel = ""

    def handle_data(self, data):
        if self.sel is not None:
            self.sel += data

    def handle_endtag(self, tag):
        if tag == "td" and self.sel is not None:
            self.baris[-1].append(" ".join(self.sel.split()))
            self.sel = None
        elif tag == "div" and self.depth:
            self.depth -= 1


FILE = Path("data.json")
BOBOT_DEFAULT = [["UTS", 30], ["UAS", 30], ["Kuis", 25], ["Tugas", 15]]
IDX_DEFAULT = [80, 75, 70, 65, 55, 50]


def format_json(v, indent=""):
    """Objek ditulis bertingkat, array tetap satu baris."""
    if isinstance(v, dict):
        dalam = indent + "  "
        isi = ",\n".join(f"{dalam}{json.dumps(k)}: {format_json(x, dalam)}" for k, x in v.items())
        return "{\n" + isi + "\n" + indent + "}"
    return json.dumps(v, ensure_ascii=False)


data = json.loads(FILE.read_text(encoding="utf-8"))
sebelum = len(data["courses"])

for halaman in sorted(Path("halaman").glob("[0-9]*.html")):
    parser = TabelKatalog()
    parser.feed(halaman.read_text(encoding="utf-8"))
    for baris in parser.baris:
        if len(baris) != 4 or not baris[3].isdigit():
            continue  # baris judul
        kode, nama, _kategori, sks = baris
        # setdefault: matkul yang sudah ada tidak diubah sama sekali
        data["courses"].setdefault(kode, {
            "name": nama,
            "sks": int(sks),
            "weights": BOBOT_DEFAULT,
            "weightsResmi": False,
            "idx": IDX_DEFAULT,
            "idxResmi": False,
        })

FILE.write_text(format_json(data) + "\n", encoding="utf-8")
print(f"{len(data['courses']) - sebelum} matkul ditambahkan, total {len(data['courses'])}")