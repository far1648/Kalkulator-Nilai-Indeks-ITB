const GRADES = { A: 4, AB: 3.5, B: 3, BC: 2.5, C: 2, D: 1, E: 0 };

// IP dari sekumpulan kode matkul. grades berbentuk { "MA1201": "AB" }
function hitungIP(codes, grades, courses) {
  let sks = 0, mutu = 0, terisi = 0;
  for (const code of codes) {
    const c = courses[code], g = grades[code];
    if (!c || !(g in GRADES)) continue; // tanpa data atau belum diisi
    sks += c.sks;
    mutu += c.sks * GRADES[g];
    terisi++;
  }
  return { sks, mutu, terisi, ip: sks ? mutu / sks : null };
}

// IPK: gabungkan semua semester, tiap kode dihitung sekali
function hitungIPK(semesters, grades, courses) {
  const codes = new Set(Object.values(semesters).flat());
  return hitungIP([...codes], grades, courses);
}