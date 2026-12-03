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
//            WAJIB link/ID dokumen — menulis judul dokumen
//            (mis. "CV - Angga Fathan Rofiqy") tidak bisa dipakai,
//            karena Google butuh ID dokumen di URL.
// ============================================================
import { isTruthy, useSheetList } from "../../lib/sheet";

const SHEET_NAME = "CV";

// Dipakai kalau Sheet tak terjangkau / tab "CV" belum ada / isi Link tak valid.
// ID ini = dokumen "CV - Angga Fathan Rofiqy" (CV Umum, versi pendek).
// JANGAN pakai "..._Long" di sini — dulu nilai fallback menunjuk dokumen Long,
// jadi saat sel Sheet tak terbaca, tombol Download CV malah mengunduh versi Long.
const FALLBACK_DOC_ID = "1IcWlTnbl7lCamzykIDEKuZs1lClApylNMVVuJqBlSBs";

const exportUrl = (docId) =>
  `https://docs.google.com/document/d/${docId}/export?format=pdf`;

export const fallbackCV = [{ url: exportUrl(FALLBACK_DOC_ID), order: 1 }];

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

  if (/^[A-Za-z0-9_-]{20,}$/.test(v)) return exportUrl(v);

  return null;
}

const mapRow = (r) => {
  if (!isTruthy(r.aktif)) return null;
  const url = toPdfUrl(r.link);
  if (!url) {
    if (r.link) {
      console.warn(
        `CV: kolom Link baris "${r.nama || ""}" bukan link/ID Google Docs — diabaikan.`
      );
    }
    return null;
  }
  return { url, order: 1 };
};

export function useCVUrl() {
  const list = useSheetList(SHEET_NAME, mapRow, fallbackCV);
  return list[0]?.url || fallbackCV[0].url;
}
