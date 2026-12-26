const $ = id => document.getElementById(id);
let COURSES = {}, TREE = {};
const nilai = {}; 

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

function kodeSemester() {
  const jurusan = jurusanTerpilih();
  const semester = $("selSemester").value;
  return jurusan && semester ? jurusan.semester[semester] : [];
}

function tampilkan() {
  const kode = kodeSemester();
  $("panelMatkul").classList.toggle("hidden", !kode.length);
  $("panelHasil").classList.toggle("hidden", !kode.length);
  $("daftarMatkul").innerHTML = kode.map(k => {
    const tombol = Object.keys(GRADES).map(g =>
      `<button type="button" class="grade" data-kode="${k}" data-nilai="${g}" aria-pressed="${nilai[k] === g}">${g}</button>`
    ).join("");
    return `<div class="course">${COURSES[k].name} <span class="muted">· ${COURSES[k].sks} SKS</span>
      <div class="grade-row">${tombol}</div></div>`;
  }).join("");
  hitung();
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

  const { sks, ip } = hitungIPK(jurusan.semester, nilai, COURSES);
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

const STORE_KEY = "ipJurusan.data";

function simpan() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      nilai,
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
  $("cekIpk").addEventListener("change", tampilkan);
    pulihkan();
  document.addEventListener("change", simpan);
  document.addEventListener("click", simpan);
}

mulai();