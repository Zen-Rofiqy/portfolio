// ============================================================
//  CV AKTIF via Google Sheet — tab "CV"
//  ------------------------------------------------------------
//  Kolom tab: Aktif | Nama | Link
//  - Aktif : checkbox. Centang SATU baris = itu yang dipakai
//            tombol "Download CV" (kalau lebih dari satu dicentang,
//            yang paling atas yang dipakai).
//  - Nama  : label bebas untuk Anda sendiri (mis. "CV ATS - Data Analyst").
//  - Link  : link share/edit Google Docs-nya (bukan link export).
//            Kode otomatis ubah jadi link download PDF.
//            Boleh URL biasa, boleh chip Drive (nama dokumen biru) —
//            URL asli chip diambil dari export XLSX (lihat
//            src/lib/sheetLinks.js). Menulis judul dokumen sebagai
//            teks biasa TIDAK bisa dipakai, karena Google butuh ID
//            dokumen di URL.
// ============================================================
import { useEffect, useState } from "react";
import { fetchSheetRows, isTruthy } from "../../lib/sheet";
import { fetchChipLinks } from "../../lib/sheetLinks";

const SHEET_NAME = "CV";

// Dipakai kalau Sheet tak terjangkau / tab "CV" belum ada / isi Link tak valid.
// ID ini = dokumen "CV - Angga Fathan Rofiqy" (CV Umum, versi pendek).
// JANGAN pakai "..._Long" di sini — dulu nilai fallback menunjuk dokumen Long,
// jadi saat sel Sheet tak terbaca, tombol Download CV malah mengunduh versi Long.
const FALLBACK_DOC_ID = "1IcWlTnbl7lCamzykIDEKuZs1lClApylNMVVuJqBlSBs";

const exportUrl = (docId) =>
  `https://docs.google.com/document/d/${docId}/export?format=pdf`;

export const fallbackCV = [{ url: exportUrl(FALLBACK_DOC_ID), order: 1 }];

// ID dokumen Google: ~25–60 karakter base64url (huruf/angka/-/_), hampir selalu
// mengandung angka dan jarang punya lebih dari 2 tanda hubung.
// Judul dokumen yang ditulis rapat — mis. chip Drive di Sheet yang terbaca
// sebagai "Angga-Fathan-Rofiqy-CV-Data-Analyst" — juga panjangnya >20 karakter,
// dulu lolos sebagai ID mentah dan menghasilkan link
// /document/d/<judul>/export → Google: "the file you have requested does not exist".
function isDocId(v) {
  return (
    /^[A-Za-z0-9_-]{25,60}$/.test(v) &&
    /\d/.test(v) &&
    (v.match(/-/g) || []).length <= 2
  );
}

// Ubah isi kolom Link jadi URL download PDF. Bentuk yang diterima:
//   - link Google Docs     : .../document/d/<ID>/edit
//   - Google Docs "publish": .../document/d/e/<ID>/pub
//   - PDF di Google Drive  : drive.google.com/file/d/<ID>/view
//   - ID dokumen mentah (mis. dari template sheet)
// Selain itu → null, mis. sel yang tak sengaja diisi JUDUL dokumen
// ("CV - Angga Fathan Rofiqy"). Dulu nilai itu dipakai apa adanya sehingga
// tombol Download CV menuju /document/d/CV - Angga Fathan Rofiqy/export
// dan Google membalas "the file you have requested does not exist".
function toPdfUrl(link) {
  const v = String(link || "").trim();
  if (!v) return null;

  const published = v.match(/\/document\/d\/e\/([A-Za-z0-9_-]+)/);
  if (published) {
    return `https://docs.google.com/document/d/e/${published[1]}/pub?output=pdf`;
  }

  const docs = v.match(/\/document\/d\/([A-Za-z0-9_-]{20,})/);
  if (docs) return exportUrl(docs[1]);

  const drive = v.match(/\/file\/d\/([A-Za-z0-9_-]{20,})/);
  if (drive) return `https://drive.google.com/uc?export=download&id=${drive[1]}`;

  if (isDocId(v)) return exportUrl(v);

  return null;
}

export function useCVUrl() {
  const [url, setUrl] = useState(fallbackCV[0].url);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const rows = await fetchSheetRows(SHEET_NAME);
        const row = rows?.find((r) => isTruthy(r.aktif));
        if (!row || !alive) return;

        const direct = toPdfUrl(row.link);
        if (direct) {
          setUrl(direct);
          return;
        }
        if (!row.link) return;

        // Sel Link berbentuk chip Drive: CSV cuma mengirim nama dokumennya.
        // Ambil URL aslinya dari export XLSX.
        const links = await fetchChipLinks(SHEET_NAME);
        if (!alive) return;

        const fromChip = toPdfUrl(links?.get(String(row.link).trim()));
        if (fromChip) {
          setUrl(fromChip);
          return;
        }
        console.warn(
          `CV: sel Link baris "${row.nama || ""}" tidak terbaca sebagai URL maupun chip — ` +
            `tombol Download CV memakai CV bawaan situs.`
        );
      } catch (err) {
        console.warn(`Sheet "CV": gagal diambil, pakai CV bawaan situs.`, err);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return url;
}
