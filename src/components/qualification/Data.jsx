// ============================================================
//  KUALIFIKASI via Google Sheet — tab "Kualifikasi"
//  ------------------------------------------------------------
//  Kolom tab: Tampilkan | Tab | Judul | Institusi | Periode | Urutan | Folder
//  Kolom "Tab" diisi Education atau Experience (boleh juga
//  Pendidikan/Pengalaman). Urutan dihitung per tab.
//  Kolom "Folder" (opsional) = slug proyek Portfolio (mis.
//  "surveyor-ipm-bandung"). Kalau diisi DAN slug itu punya entri
//  di src/components/work/details.jsx, baris timeline jadi bisa
//  diklik → membuka modal Details yang sama dengan Portfolio.
//  Biarkan kosong untuk peran yang tak punya cerita/karya.
// ============================================================
import { useMemo } from "react";
import { isTruthy, useSheetList } from "../../lib/sheet";

const SHEET_NAME = "Kualifikasi";

// Data cadangan — dipakai saat Sheet tak terjangkau / tab belum ada.
// Disamakan dengan CV terbaru (Des 2026).
export const fallbackQualifications = [
  { tab: "education",  title: "Statistics & Data Science", place: "IPB University",  period: "Aug 2021 - Jan 2026", order: 1, folder: "ipb-university-education" },
  { tab: "education",  title: "Natural Science",           place: "SMAN 1 Cibadak",  period: "Jan 2018 - Apr 2021", order: 2 },
  { tab: "education",  title: "Middle School",             place: "SMPIT Al-Ummah",  period: "Aug 2015 - Aug 2018", order: 3 },
  { tab: "education",  title: "Elementary School",         place: "SDN 2 Cibadak",   period: "Jan 2009 - Apr 2015", order: 4 },
  { tab: "experience", title: "Data Analyst (Analytics Engineering)", place: "Shella Saukia Group", period: "Feb 2026 - Present", order: 1, folder: "data-analyst-ss-group" },
  { tab: "experience", title: "Marketing Specialist & Data Consultant", place: "Statify", period: "Feb 2025 - Feb 2026", order: 2, folder: "marketing-specialist-statify" },
  { tab: "experience", title: "Data Analyst Intern",       place: "PT ASDP Indonesia Ferry (Persero)", period: "Sep 2024 - Dec 2024", order: 3, folder: "data-analyst-asdp" },
  { tab: "experience", title: "Surveyor, Human Development Analysis", place: "IPB University",  period: "Aug 2024", order: 4, folder: "surveyor-ipm-bandung" },
  { tab: "experience", title: "Media and Branding",        place: "KKN-T IPB 2024 | Sukawening Village", period: "Jun 2024 - Aug 2024", order: 5, folder: "works-kknt-ipb" },
  { tab: "experience", title: "Machine Learning Cohort",   place: "Bangkit Academy", period: "Feb 2024 - Jun 2024", order: 6, folder: "tancap-app-bangkit-academy" },
  { tab: "experience", title: "Secretary-General",         place: "Chess Unity of Agriculture IPB", period: "Feb 2023 - Feb 2024", order: 7, folder: "secretary-chess-unity" },
  { tab: "experience", title: "Data Analyst & Graphic Designer", place: "Big Data Agrotourism PKM-RSH IPB University", period: "Feb 2023 - Feb 2024", order: 8, folder: "works-pkm-rsh" },
  { tab: "experience", title: "Staff of Documentation Decoration Design division", place: "PORSTAT IPB 2022", period: "Nov 2022 - Feb 2023", order: 9, folder: "porstat-2022-instagram-feeds" },
  { tab: "experience", title: "Media Branding Department", place: "Gamma Sigma Beta IPB", period: "Sep 2022 - Dec 2022", order: 10 },
  { tab: "experience", title: "Staff of Branding Decor Design Division", place: "SPIRIT FMIPA IPB", period: "Mar 2022 - Sep 2022", order: 11, folder: "spirit-fmipa-2022-instagram-feeds" },
];

// PENYESUAIAN SEMENTARA — tab "Kualifikasi" di Sheet masih memakai versi CV
// lama (mis. Statify "Present", SS Group belum ada, kolom Folder kosong).
// `match` mengenali baris hasil Sheet, `fix` menimpa field-nya; `folder`
// menyambungkan baris timeline ke modal Details (slug di details.jsx).
// Hapus entri di sini begitu tab Kualifikasi sudah diperbarui ke CV terbaru.
const sheetFixes = [
  {
    match: (q) => q.tab === "education" && /^ipb university$/i.test(q.place),
    fix: {
      period: "Aug 2021 - Jan 2026",
      folder: "ipb-university-education",
    },
  },
  {
    match: (q) => /^data analyst$/i.test(q.title) && /^ss group$/i.test(q.place),
    fix: {
      title: "Data Analyst (Analytics Engineering)",
      place: "Shella Saukia Group",
      folder: "data-analyst-ss-group",
    },
  },
  {
    match: (q) => /^marketing specialist$/i.test(q.title) && /^statify$/i.test(q.place),
    fix: {
      title: "Marketing Specialist & Data Consultant",
      period: "Feb 2025 - Feb 2026",
      folder: "marketing-specialist-statify",
    },
  },
  {
    match: (q) => /^data analyst$/i.test(q.title) && /asdp/i.test(q.place),
    fix: { title: "Data Analyst Intern", period: "Sep 2024 - Dec 2024" },
  },
  {
    match: (q) => /^surveyor/i.test(q.title) && /^ipb university$/i.test(q.place),
    fix: { title: "Surveyor, Human Development Analysis", period: "Aug 2024" },
  },
  {
    match: (q) => /bangkit/i.test(q.place),
    fix: { period: "Feb 2024 - Jun 2024" },
  },
  {
    match: (q) => /^secretary$/i.test(q.title) && /chess/i.test(q.place),
    fix: { title: "Secretary-General", folder: "secretary-chess-unity" },
  },
  {
    match: (q) => /pkm-rsh/i.test(q.place),
    fix: { title: "Data Analyst & Graphic Designer", period: "Feb 2023 - Feb 2024", folder: "works-pkm-rsh" },
  },
  {
    match: (q) => /^porstat/i.test(q.place),
    fix: { folder: "porstat-2022-instagram-feeds" },
  },
  {
    match: (q) => /^spirit fmipa/i.test(q.place),
    fix: { folder: "spirit-fmipa-2022-instagram-feeds" },
  },
];

// "Education"/"Pendidikan" -> education, selain itu -> experience
const normalizeTab = (v) => {  const s = String(v).trim().toLowerCase();
  return s.startsWith("edu") || s.startsWith("pend") ? "education" : "experience";
};

const mapRow = (r) =>
  isTruthy(r.tampilkan) && r.judul
    ? {
        tab: normalizeTab(r.tab),
        title: r.judul,
        place: r.institusi || "",
        period: r.periode || "",
        order: Number(r.urutan) || 0,
        folder: r.folder || "",
      }
    : null;

// Entri yang sudah ada di CV & LinkedIn tapi belum punya baris di tab
// "Kualifikasi". Digabung ke hasil Sheet supaya keduanya tidak harus diubah
// bersamaan. Begitu baris dengan judul + institusi yang sama ditambahkan di
// Sheet, entri di sini otomatis diabaikan (tidak dobel).
const extraQualifications = [
  {
    tab: "experience",
    title: "Teaching Assistant, Data Visualization",
    place: "IPB University",
    period: "Feb 2025 - Jul 2025",
    // Urutan di Sheet: 1 = SS Group (Feb 2026), 2 = Statify (Feb 2025 - Feb 2026),
    // 3 = ASDP (Sep 2024) — jadi TA jatuh di antara Statify dan ASDP.
    order: 2.5,
    folder: "teaching-assistant-ipb",
  },
];

const keyOf = (q) => `${q.title}|${q.place}`.toLowerCase();

const applyFixes = (items) =>
  items.map((q) => {
    const hit = sheetFixes.find((f) => f.match(q));
    return hit ? { ...q, ...hit.fix } : q;
  });

const withExtras = (items) => {
  const seen = new Set(items.map(keyOf));
  return [...items, ...extraQualifications.filter((q) => !seen.has(keyOf(q)))]
    .sort((a, b) => (a.order || 0) - (b.order || 0));
};

export function useQualifications() {
  const items = useSheetList(SHEET_NAME, mapRow, fallbackQualifications);
  return useMemo(() => withExtras(applyFixes(items)), [items]);
}
