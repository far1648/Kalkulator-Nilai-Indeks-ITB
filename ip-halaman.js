const $ = id => document.getElementById(id);
let COURSES = {}, TREE = {};
const nilai = {}; 
const tambahan = {};

function isiSelect(sel, placeholder, opsi) {
  sel.innerHTML = `<option value="">${placeholder}</option>` +
    opsi.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
  sel.disabled = opsi.length === 0;
}

function jurusanTerpilih() {
  const fakultas = TREE[$("selFakultas").value];
  return fakultas && fakultas.jurusan[$("selJurusan").value];
}

function onFakultas() {
  const fakultas = TREE[$("selFakultas").value];
  isiSelect($("selJurusan"), "Pilih jurusan",
    fakultas ? Object.keys(fakultas.jurusan).map(j => [j, j]) : []);
  tampilkan();
}

const BATAS_SKS = 30;
const SEMESTER_TERKUNCI = ["1", "2"]; // tidak boleh tambah matkuls

const kunciSemester = semester => `${$("selJurusan").value}|${semester}`;
const jumlahSks = kode => kode.reduce((jumlah, k) => jumlah + COURSES[k].sks, 0);

// Matkul wajib dari kurikulum + matkul yang ditambahkan sendiri
function matkulSemester(semester) {
  const jurusan = jurusanTerpilih();
  if (!jurusan || !semester) return [];
  const ekstra = tambahan[kunciSemester(semester)] || [];
  return [...jurusan.semester[semester], ...ekstra].filter(k => COURSES[k]);
}

function kodeSemester() {
  return matkulSemester($("selSemester").value);
}

// Mengembalikan pesan kesalahan, atau null kalau berhasil
function tambahMatkul(kode) {
  const semester = $("selSemester").value;
  if (!jurusanTerpilih() || !semester) return "Pilih semester dan jurusan dulu.";
  if (SEMESTER_TERKUNCI.includes(semester)) return "Semester 1 dan 2 tidak bisa ditambah matkul.";
  if (!COURSES[kode] || kode === "PLACEHOLDER") return "Kode matkul tidak ditemukan.";

  const ada = [1, 2, 3, 4, 5, 6, 7, 8].find(s => matkulSemester(s).includes(kode));
  if (ada) return `Matkul ini sudah ada di semester ${ada}.`;

  const total = jumlahSks(kodeSemester()) + COURSES[kode].sks;
  if (total > BATAS_SKS) return `Melebihi batas ${BATAS_SKS} SKS (jadi ${total} SKS).`;

  (tambahan[kunciSemester(semester)] ||= []).push(kode);
  tampilkan();
  simpan();
  return null;
}

function hapusMatkul(kode) {
  const kunci = kunciSemester($("selSemester").value);
  tambahan[kunci] = (tambahan[kunci] || []).filter(k => k !== kode);
  delete nilai[kode];
  tampilkan();
  simpan();
}

function tampilkan() {
  const semester = $("selSemester").value;
  const siap = Boolean(jurusanTerpilih() && semester);
  const kode = kodeSemester();
  const ekstra = tambahan[kunciSemester(semester)] || [];
  // Panel tetap tampil walau kosong, supaya matkul bisa ditambahkan
  $("panelMatkul").classList.toggle("hidden", !siap);
  $("panelHasil").classList.toggle("hidden", !siap);
  document.querySelector(".tambah").classList.toggle("hidden", SEMESTER_TERKUNCI.includes(semester));

  const judul = `<p><b>Total semester ini: ${jumlahSks(kode)} SKS</b> <span class="muted">· ${kode.length} matkul</span></p>`;

  $("daftarMatkul").innerHTML = judul + kode.map(k => {
    const tombol = Object.keys(GRADES).map(g =>
      `<button type="button" class="grade" data-kode="${k}" data-nilai="${g}" aria-pressed="${nilai[k] === g}">${g}</button>`
    ).join("");
    const hapus = ekstra.includes(k)
      ? `<button type="button" class="hapus" data-hapus="${k}">Hapus</button>` : "";
    return `<div class="course">${COURSES[k].name} <span class="muted">· ${COURSES[k].sks} SKS</span> ${hapus}
      <div class="grade-row">${tombol}</div></div>`;
  }).join("");
  if (siap) hitung();
}

function bersihkanCari() {
  $("cariMatkul").value = "";
  $("hasilCari").innerHTML = "";
  $("pesanTambah").textContent = "";
}

function onCari() {
  const teks = $("cariMatkul").value.trim().toLowerCase();
  $("pesanTambah").textContent = "";
  if (teks.length < 2) {
    $("hasilCari").innerHTML = "";
    return;
  }
  const cocok = Object.entries(COURSES)
    .filter(([k, c]) => k !== "PLACEHOLDER" && `${k} ${c.name}`.toLowerCase().includes(teks))
    .slice(0, 8); // cukup 8 teratas supaya ringan
  $("hasilCari").innerHTML = cocok.map(([k, c]) =>
    `<button type="button" class="saran" data-tambah="${k}">${k} · ${c.name} (${c.sks} SKS)</button>`
  ).join("") || `<p class="muted">Tidak ditemukan.</p>`;
}

function onPilihSaran(e) {
  const tombol = e.target.closest("[data-tambah]");
  if (!tombol) return;
  const pesan = tambahMatkul(tombol.dataset.tambah);
  if (pesan) $("pesanTambah").textContent = pesan;
  else bersihkanCari();
}

function onHapus(e) {
  const tombol = e.target.closest("[data-hapus]");
  if (tombol) hapusMatkul(tombol.dataset.hapus);
}

function hitung() {
  const kode = kodeSemester();
  const { sks, terisi, ip } = hitungIP(kode, nilai, COURSES);
  $("hasilIp").innerHTML = ip === null
    ? `<p class="muted">Pilih indeks minimal satu mata kuliah.</p>`
    : `<div>IP Semester ${$("selSemester").value}${terisi < kode.length ? " (sementara)" : ""}</div>
       <div class="big">${ip.toFixed(2).replace(".", ",")}</div>
       <div class="muted">${terisi} dari ${kode.length} matkul · ${sks} SKS</div>`;
  hitungDanTampilkanIpk();
}

function hitungDanTampilkanIpk() {
  const jurusan = jurusanTerpilih();
  const aktif = $("cekIpk").checked && Boolean(jurusan);
  $("hasilIpk").classList.toggle("hidden", !aktif);
  if (!aktif) return;

  const semua = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(s => [s, matkulSemester(s)]));
  const { sks, ip } = hitungIPK(semua, nilai, COURSES);
  $("hasilIpk").innerHTML = ip === null
    ? `<p class="muted">IPK muncul setelah ada indeks yang diisi.</p>`
    : `<div>IPK</div>
       <div class="big">${ip.toFixed(2).replace(".", ",")}</div>
       <div class="muted">Dari ${sks} SKS yang sudah diisi di semua semester</div>`;
}

function onNilai(e) {
  const tombol = e.target.closest("[data-nilai]");
  if (!tombol) return;
  const { kode, nilai: g } = tombol.dataset;
  if (nilai[kode] === g) delete nilai[kode]; // ketuk lagi untuk mengosongkan
  else nilai[kode] = g;
  tampilkan();
}

function onReset() {
  if (!confirm("Kosongkan semua indeks di semester ini?")) return;
  kodeSemester().forEach(k => delete nilai[k]);
  tampilkan();
}

const STORE_KEY = "ipJurusan.data";

function simpan() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      nilai,
      tambahan,
      semester: $("selSemester").value,
      fakultas: $("selFakultas").value,
      jurusan: $("selJurusan").value,
      ipk: $("cekIpk").checked
    }));
  } catch (e) {} // penyimpanan diblokir browser: abaikan
}

function pulihkan() {
  let data;
  try { data = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) {}
  if (!data) return;

  Object.assign(nilai, data.nilai);
  Object.assign(tambahan, data.tambahan);
  $("cekIpk").checked = Boolean(data.ipk);
  $("selSemester").value = data.semester || "";
  $("selFakultas").value = data.fakultas || "";
  onFakultas(); // mengisi opsi jurusan
  $("selJurusan").value = data.jurusan || "";
  tampilkan();
}

async function mulai() {
  try {
    const res = await fetch("data.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    ({ courses: COURSES, tree: TREE } = await res.json());
  } catch (e) {
    console.error(e);
    $("panelMatkul").classList.remove("hidden");
    $("daftarMatkul").textContent = "Data gagal dimuat. Coba refresh halaman.";
    return;
  }

  isiSelect($("selSemester"), "Pilih semester",
    [1, 2, 3, 4, 5, 6, 7, 8].map(s => [s, `Semester ${s}`]));
  isiSelect($("selFakultas"), "Pilih fakultas",
    Object.entries(TREE).map(([k, f]) => [k, `${k} · ${f.name}`]));
  isiSelect($("selJurusan"), "Pilih jurusan", []);

  $("selSemester").addEventListener("change", tampilkan);
  $("selFakultas").addEventListener("change", onFakultas);
  $("selJurusan").addEventListener("change", tampilkan);
  $("daftarMatkul").addEventListener("click", onNilai);
  $("daftarMatkul").addEventListener("click", onHapus);
  $("cariMatkul").addEventListener("input", onCari);
  $("hasilCari").addEventListener("click", onPilihSaran);
  ["selSemester", "selFakultas", "selJurusan"].forEach(id =>
    $(id).addEventListener("change", bersihkanCari));
  $("btnReset").addEventListener("click", onReset);
  $("cekIpk").addEventListener("change", tampilkan);
    pulihkan();
  document.addEventListener("change", simpan);
  document.addEventListener("click", simpan);
}

mulai();