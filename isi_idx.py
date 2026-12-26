import json
from pathlib import Path

FILE = Path("data.json")
IDX_DEFAULT = [80, 75, 70, 65, 55, 50]


def format_json(v, indent=""):
    """Objek ditulis bertingkat, array tetap satu baris."""
    if isinstance(v, dict):
        dalam = indent + "  "
        isi = ",\n".join(f"{dalam}{json.dumps(k)}: {format_json(x, dalam)}" for k, x in v.items())
        return "{\n" + isi + "\n" + indent + "}"
    return json.dumps(v, ensure_ascii=False)


data = json.loads(FILE.read_text(encoding="utf-8"))

jumlah = 0
for matkul in data["courses"].values():
    if not matkul.get("idx"):  # belum ada atau masih kosong
        matkul["idx"] = IDX_DEFAULT
        matkul["idxResmi"] = False
        jumlah += 1

FILE.write_text(format_json(data) + "\n", encoding="utf-8")
print(f"{jumlah} matkul diisi ambang default")