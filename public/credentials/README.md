# credentials/

File sertifikat yang **ditautkan langsung dari CV**, bukan dari halaman portfolio.

Bedanya dengan `public/portfolio/<slug>/`: isi folder ini tidak dibaca dari Google Sheet, jadi
nama filenya tidak akan berubah-ubah dan URL-nya aman dipakai jangka panjang.

## Aturan nama file

- huruf kecil semua, kata dipisah tanda hubung
- tanpa spasi, tanpa karakter khusus (`%`, `(`, `&`, `_`)
- format: `<lembaga>-<jenis>-<tahun>.<ext>`

Tujuannya: URL bisa dibaca manusia dan tidak perlu di-encode jadi `%20`.

## Isi

| File | Sertifikat | Untuk CV |
|---|---|---|
| `dev-cert-ml-tensorflow.pdf` | Dev Certified for Machine Learning with TensorFlow (dev.id, ID 7208JRD056) | CERTIFICATIONS |
| `bangkit-certificate-2024.pdf` | Bangkit Academy 2024, Machine Learning path, 93.42/100 | EDUCATION |
| `surveyor-ipm-bandung.pdf` | Surveyor, Human Development Analysis Survey, IPB | WORK EXPERIENCE |
| `asdp-internship-certificate.pdf` | Magang Data Analyst, PT ASDP Indonesia Ferry | WORK EXPERIENCE |
| `chess-cua-secretary-general.pdf` | Sertifikat Sekretaris Umum 2, CUA IPB 2023 | LEADERSHIP |
| `pkm-rsh-funding-2023.pdf` | Sertifikat pendanaan PKM-RSH, Kemendikbudristek, no. 7308/E2/DT.01.00/2023 | LEADERSHIP |

## Catatan tentang dua sertifikat terakhir

`pkm-rsh-funding-2023.pdf` adalah **sertifikat peraih pendanaan**, bukan surat keterangan
peserta. Isinya mencantumkan lima nama anggota tim, termasuk Angga, dengan bidang PKMRSH
dan judul "Aktualisasi Segmentasi Pasar Agrowisata di sekitar Taman Safari Bogor Berbasis
Big Data". Ini yang mendukung klaim "funded by Ministry" di CV.

`chess-cua-secretary-general.pdf` adalah sertifikat **Sekretaris Umum 2** CUA IPB 2023,
lengkap dengan QR verifikasi `design.ipb.ac.id`. Ukurannya 1,7 MB karena latar dan
bingkainya gambar resolusi tinggi — wajar untuk sertifikat, tapi paling berat di folder ini.

Menambah sertifikat baru: cukup taruh filenya di folder ini dengan nama kebab-case, tidak
perlu mengubah kode, karena URL-nya dipakai mentah di CV.

## Catatan

- `surveyor-ipm-bandung.pdf` adalah **salinan** dari `public/portfolio/surveyor-ipm-bandung/`.
  Salinan ini sengaja dibuat supaya link di CV tidak bergantung pada Google Sheet
  (`DetailMedia`). Kalau sertifikatnya diperbarui, ganti **keduanya**.
- Jangan taruh transkrip nilai, KTP, atau dokumen pribadi lain di sini. Folder `public/`
  bisa diakses siapa saja yang tahu URL-nya.

## Sel Sheet yang masih menyimpan nama file lama

Commit `b345ce9` mengganti nama dua PDF di `public/portfolio/` ke kebab-case. Isi repo sudah
konsisten, tapi **tab `DetailMedia` di Google Sheet belum** — selama sel di bawah ini belum
diubah, tombol media di modal portfolio akan menunjuk file yang tidak ada.

| Folder | Judul | Kolom `Nilai` sekarang | Diganti jadi |
|---|---|---|---|
| `surveyor-ipm-bandung` | Certificate of Appreciation | `Sertifikat Surveyor_IPM Bandung_Angga Fathan Rofiqy.pdf` | `sertifikat-surveyor-ipm-bandung.pdf` |
| `works-kknt-ipb` | (baris buku profil, kalau ditambahkan) | `Buku Profil dan Potensi Desa Sukawening.pdf` | `buku-profil-desa-sukawening.pdf` |

Sementara belum diperbarui, `LEGACY_FILES` di `src/components/work/details.jsx` memetakan nama
lama ke nama baru supaya link tetap hidup. **Setelah Sheet diubah**, hapus dua entri di sana
supaya tidak ada dua sumber kebenaran.
