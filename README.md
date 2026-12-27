# Kalkulator Nilai dan IP ITB

Kalkulator akademik tidak resmi untuk mahasiswa ITB. Semua perhitungan berjalan di browser, dan nilaimu tidak dikirim ke server.

- [Nilai Jurusan](https://far1648.github.io/Kalkulator-Nilai-Indeks-ITB/): hitung nilai yang dibutuhkan untuk mencapai indeks target.
- [IP dan IPK](https://far1648.github.io/Kalkulator-Nilai-Indeks-ITB/ip.html): hitung IP per semester dan IPK.

## Sumber ide

Ide kalkulator ini berasal dari [Kalkulator Index Nilai Akhir](https://github.com/guildmedal/Kalkulator-Index-Nilai-Akhir)
karya **guildmedal** ([situsnya](https://guildmedal.github.io/Kalkulator-Index-Nilai-Akhir/)).

## Soal keakuratan data

Daftar matkul dan SKS diambil dari [Kurikulum 2024 di SIX](https://six.itb.ac.id/pub/kur2024).
**Sebagian besar bobot nilai dan ambang indeks masih asumsi.** Matkul seperti itu
ditandai peringatan. Selalu cek aturan dari dosen kelasmu. 

Beberapa bobot nilai dan ambang indeks diambil dari dokumen aturan perkuliahan.

## Bantu lengkapi bobot nilai

Punya silabus atau kontrak kuliah? Ada dua cara berkontribusi:

**Lewat Instagram (paling gampang).** Kirim DM ke [@farrr_1648](https://www.instagram.com/farrr_1648/)
berisi kode matkul, bobot nilai, dan sumbernya.

**Lewat Issue (tanpa ngoding).** Buat [Issue baru](https://github.com/far1648/Kalkulator-Nilai-Indeks-ITB/issues/new)
berisi kode matkul, komponen dan bobotnya, ambang indeks (kalau ada), serta sumber dan tahun ajarannya.

**Lewat Pull Request.** Fork repo ini, lalu ubah entri matkulnya di `data.json`.
Contoh bentuknya (angkanya hanya ilustrasi):

```json
"XX1234": {
  "name": "Nama Mata Kuliah",
  "sks": 3,
  "weights": [["UTS", 35], ["UAS", 35], ["Tugas", 30]],
  "weightsResmi": true,
  "idx": [80, 73, 65, 57, 50, 40],
  "idxResmi": true
}
```

- Total `weights` harus 100.
- `idx` berurutan: batas minimal A, AB, B, BC, C, D.
- Ubah `weightsResmi` atau `idxResmi` menjadi `true` hanya untuk bagian yang ada sumbernya.
- Sebutkan sumbernya di deskripsi Pull Request.

## Menjalankan di komputer

```bash
python -m http.server
```

Lalu buka `http://localhost:8000`. Membuka file HTML langsung (klik dua kali) tidak akan memuat data.

## Memperbarui data kurikulum

Jalankan berurutan:

```bash
python unduh.py
python gabung.py
python tambah_katalog.py
python isi_weights.py
python isi_idx.py
```

`gabung.py` **menimpa** daftar matkul per semester dengan data dari SIX,
jadi periksa `git diff` sebelum commit.