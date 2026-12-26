import re
from html.parser import HTMLParser
from pathlib import Path


class TabelWajib(HTMLParser):
    """Mengambil baris tabel di tab 'Mata Kuliah Wajib' sebagai [(teks, colspan), ...]."""

    def __init__(self):
        super().__init__()
        self.depth = 0       # kedalaman <div> di dalam div#wajib
        self.baris = []
        self.sel = None      # sel yang sedang dibaca: [teks, colspan]

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "div" and (self.depth or a.get("id") == "wajib"):
            self.depth += 1
        if not self.depth:
            return
        if tag == "tr":
            self.baris.append([])
        elif tag in ("td", "th"):
            self.sel = ["", int(a.get("colspan") or 1)]

    def handle_data(self, data):
        if self.sel:
            self.sel[0] += data

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.sel:
            self.baris[-1].append((" ".join(self.sel[0].split()), self.sel[1]))
            self.sel = None
        elif tag == "div" and self.depth:
            self.depth -= 1


def baca_wajib(html):
    parser = TabelWajib()
    parser.feed(html)
    hasil, semester = {}, {}   # semester: {kolom awal: nomor semester}
    for baris in parser.baris:
        kolom, sel = 0, {}
        for teks, lebar in baris:
            sel[kolom] = teks
            kolom += lebar
        judul = {k: int(m[1]) for k, t in sel.items() if (m := re.fullmatch(r"Semester (\d+)", t))}
        if judul:
            semester = judul
            for s in judul.values():
                hasil.setdefault(s, [])
            continue
        for awal, s in semester.items():
            kode, nama, sks = (sel.get(awal + i, "") for i in range(3))
            if nama and sks.isdigit():
                hasil[s].append((kode, nama, int(sks)))
    return hasil


if __name__ == "__main__":
    html = Path("halaman/135.html").read_text(encoding="utf-8")
    for s, daftar in sorted(baca_wajib(html).items()):
        print(f"Semester {s} ({sum(m[2] for m in daftar)} SKS)")
        for kode, nama, sks in daftar:
            print(f"  {kode:8} {nama} ({sks})")