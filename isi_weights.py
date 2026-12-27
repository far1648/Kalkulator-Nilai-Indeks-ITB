import json
from pathlib import Path

FILE = Path("data.json")
BOBOT_DEFAULT = [["UTS", 30], ["UAS", 30], ["Kuis", 25], ["Tugas", 15]]


def format_json(v, indent=""):
    """Objek ditulis bertingkat, array tetap satu baris."""
    if isinstance(v, dict):
        dalam = indent + "  "
        isi = ",\n".join(f"{dalam}{json.dumps(k)}: {format_json(x, dalam)}" for k, x in v.items())
        return "{\n" + isi + "\n" + indent + "}"
    return json.dumps(v, ensure_ascii=False)


data = json.loads(FILE.read_text(encoding="utf-8"))

baru = lama = 0
for kode, matkul in data["courses"].items():
    if "weightsResmi" in matkul:  # sudah ditandai, jangan diubah
        continue
    if matkul.get("weights"):
        matkul["weightsResmi"] = kode != "PLACEHOLDER"
        lama += 1
    else:
        matkul["weights"] = BOBOT_DEFAULT
        matkul["weightsResmi"] = False
        baru += 1

FILE.write_text(format_json(data) + "\n", encoding="utf-8")
print(f"{baru} diisi bobot default, {lama} sudah punya bobot")