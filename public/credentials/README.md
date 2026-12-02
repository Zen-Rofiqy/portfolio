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

## Belum ada

| File yang ditunggu | Keterangan |
|---|---|
| `chess-cua-secretary-general.pdf` | Sertifikat Sekretaris Umum 2, CUA IPB 2023 |
| `pkm-rsh-funding-2023.pdf` | Surat pendanaan PKM-RSH, Kemendikbudristek, no. 7308/E2/DT.01.00/2023 |

Kalau dua file ini ditambahkan, cukup taruh di folder ini dengan nama di atas — tidak perlu
mengubah kode apa pun, karena URL-nya dipakai mentah di CV.

## Catatan

- `surveyor-ipm-bandung.pdf` adalah **salinan** dari `public/portfolio/surveyor-ipm-bandung/`.
  Salinan ini sengaja dibuat supaya link di CV tidak bergantung pada Google Sheet
  (`DetailMedia`). Kalau sertifikatnya diperbarui, ganti **keduanya**.
- Jangan taruh transkrip nilai, KTP, atau dokumen pribadi lain di sini. Folder `public/`
  bisa diakses siapa saja yang tahu URL-nya.
