// ============================================================
//  DETAIL PORTFOLIO (modal "Details" ala LinkedIn)
//  ------------------------------------------------------------
//  Konten kaya per proyek (deskripsi, media, link). Di-keyed
//  berdasarkan `Folder` (slug) yang sama dengan tab Portfolio.
//
//  SUMBER DATA: dua tab Google Sheet, digabung lewat useDetails():
//    - tab "Details"     : 1 baris = 1 folder. Kolom:
//        Folder | Org | Logo | LinkOrg | Subtitle | Meta |
//        Deskripsi | Skills
//        (Meta/Deskripsi/Skills = multi-baris dalam 1 sel,
//         pakai Alt+Enter; tiap baris jadi 1 item.)
//    - tab "DetailMedia" : 1 baris = 1 item media. Kolom:
//        Folder | Urutan | Judul | Tipe | Nilai | Thumb
//        (Tipe: img = gambar/lightbox, file = buka tab baru,
//         link = URL luar. Nilai = nama file di folder / URL.)
//  `projectDetails` di bawah = DATA CADANGAN, dipakai kalau
//  Sheet tak terjangkau / tab belum dibuat. Sebaiknya ikut
//  disinkronkan saat konten di Sheet berubah permanen.
//
//  Cara menambah / mengubah:
//    1. Taruh file media di public/portfolio/<folder>/
//       (foto .jpg, dokumen .pdf, dll). Cover tetap cover.jpg.
//    2. Isi baris di tab "Details" & "DetailMedia" (key = folder).
//
//  Sumber kebenaran konten = CV terbaru. Kalau CV berubah, samakan entri di
//  sini sekaligus baris di tab "Details"/"DetailMedia". Selama Sheet belum
//  disamakan, folder di `CODE_WINS` memakai isi kode (lihat catatan di sana).
//
//  Struktur satu entri (dan bentuk hasil dari Sheet):
//    org      : (opsional) organisasi terkait — { name, logo, link }
//               - name : nama org (mis. "IPB University")
//               - logo : nama file logo di public/orgs/ (mis. "ipb-university.jpg")
//               - link : (opsional) URL profil org (mis. LinkedIn) → nama & logo
//                        jadi bisa diklik untuk kredibilitas
//    subtitle : teks kecil di bawah nama org (mis. jenis/peran)
//    meta     : baris info singkat (tanggal, lokasi, dll) — array
//    description : paragraf/bullet deskripsi — array of string
//    media    : array item media. Tiap item PUNYA SALAH SATU dari:
//               - img  : nama file gambar → klik buka gambar besar (lightbox)
//               - file : nama file lokal (mis. .pdf) → klik buka di tab baru
//               - link : URL luar → klik buka di tab baru
//               Field bersama:
//               - title : judul media (wajib)
//               - thumb : (opsional) nama file gambar untuk thumbnail.
//                         Wajib untuk file/link kalau mau ada preview
//                         (mis. screenshot halaman-1 PDF). Kalau kosong,
//                         thumbnail jadi ikon placeholder.
//    skills   : (opsional) daftar tag skill — array of string
// ============================================================
import { useEffect, useState } from "react";
import { fetchSheetRows } from "../../lib/sheet";

// Nama file lama → nama baru.
// Repo sudah di-rename ke kebab-case (commit b345ce9) supaya URL-nya bersih,
// tapi sel di tab "DetailMedia" masih menyimpan nama lama. Selama itu belum
// diubah, tombol media akan menunjuk file yang sudah tidak ada (404).
// Alias ini menjaga link-nya tetap hidup. Hapus entri di sini begitu Sheet
// sudah diperbarui — daftar selnya ada di README folder public/credentials/.
const LEGACY_FILES = {
  "Sertifikat Surveyor_IPM Bandung_Angga Fathan Rofiqy.pdf":
    "sertifikat-surveyor-ipm-bandung.pdf",
  "Buku Profil dan Potensi Desa Sukawening.pdf": "buku-profil-desa-sukawening.pdf",
};

const resolveFile = (file) => {
  const name = String(file || "").trim();
  return LEGACY_FILES[name] || file;
};

// Bangun path media: kalau berupa URL penuh dipakai apa adanya,
// selain itu diambil dari folder proyek di public/portfolio/.
export const mediaUrl = (folder, file) => {
  if (/^https?:\/\//i.test(file)) return file;
  // Path absolut dari akar situs (mis. "/credentials/sertifikat.pdf")
  // dipakai apa adanya, supaya media bisa menunjuk file di luar folder proyek.
  if (/^\//.test(file)) return encodeURI(file);
  // encodeURI supaya nama file berspasi (mis. "Day 1 Survey.jpg",
  // PDF sertifikat) tetap aman saat dibuka di tab baru / <img>.
  return encodeURI(`${import.meta.env.BASE_URL}portfolio/${folder}/${resolveFile(file)}`);
};

// Logo organisasi disimpan bersama di public/orgs/ (bisa dipakai
// ulang lintas proyek, mis. IPB di beberapa proyek).
export const orgLogoUrl = (file) =>
  /^https?:\/\//i.test(file)
    ? file
    : encodeURI(`${import.meta.env.BASE_URL}orgs/${file}`);

export const projectDetails = {
  "data-analyst-asdp": {
    org: {
      name: "PT ASDP Indonesia Ferry (Persero)",
      logo: "asdp-indonesia-ferry.jpg",
      link: "https://www.linkedin.com/company/asdpindonesiaferry/",
    },
    subtitle: "Internship · On-site",
    meta: ["Sep 2024 - Dec 2024 · 4 mos", "Central Jakarta, Indonesia"],
    description: [
      "Data Analyst Intern in the Business Support division.",
      "Handled transaction, production and performance data requests using SQL, Python and Excel.",
      "Built Market Share and Portwise dashboards in Tableau to visualize company performance for internal stakeholders.",
      "Monitored operational dashboards and supported tariff simulation data entry.",
      "Awarded Best Presentation among 18 interns for the internship final report.",
    ],
    media: [
      { title: "A few examples of my work", img: "A few examples of my work.jpg" },
      { title: "Final presentation", img: "Final presentation.jpg" },
      { title: "Best Presentation Award", img: "Best Presentation Award.jpg" },
      { title: "Prizes for the Best Presentations Award", img: "Prizes for the Best Presentations Award.jpg" },
      { title: "Internship certificate", img: "Internship certificate.jpg" },
      { title: "Last Day", img: "Last Day.jpg" },
    ],
    skills: [
      "SQL",
      "Python",
      "Microsoft Excel",
      "Tableau",
      "Statistical Analysis",
      "Data Visualization",
      "Dashboard Development",
    ],
  },

  "surveyor-ipm-bandung": {
    org: {
      name: "IPB University",
      logo: "ipb-university.jpg",
      link: "https://www.linkedin.com/school/ipbuniversityindonesia/",
    },
    subtitle: "Part-time · On-site",
    meta: ["Aug 2025 · 1 mo", "Bandung Regency, West Java, Indonesia"],
    description: [
      "Interviewed 25 respondents per enumerator across five villages in Pasirjambu and Baleendah, Bandung Regency, in five days.",
      "Part of a 31-student IPB Statistics team supporting the regency's human development analysis.",
    ],
    media: [
      {
        title: "Certificate of Appreciation",
        file: "sertifikat-surveyor-ipm-bandung.pdf",
        // Taruh screenshot halaman-1 sertifikat sebagai Sertifikat.jpg
        // di folder ini. Kalau belum ada, thumbnail otomatis jadi ikon PDF.
        thumb: "Sertifikat.jpg",
      },
      { title: "Departing for Survey", img: "Departing for Survey.jpg" },
      { title: "Day 1 Survey", img: "Day 1 Survey.jpg" },
      { title: "Day 2 Survey", img: "Day 2 Survey.jpg" },
      { title: "Day 3 Survey", img: "Day 3 Survey.jpg" },
    ],
    skills: [
      "Effective Communication and Public Relations",
      "Data Collection",
    ],
  },

  "teaching-assistant-ipb": {
    org: {
      name: "IPB University",
      logo: "ipb-university.jpg",
      link: "https://www.linkedin.com/school/ipbuniversityindonesia/",
    },
    subtitle: "Part-time · On-site",
    meta: ["Feb 2025 - Jul 2025 · 6 mos", "Bogor, West Java, Indonesia"],
    description: [
      "Taught data visualization principles from Better Data Visualizations (Jonathan Schwabish) to 40 undergraduate students.",
      "Guided student projects in R (ggplot2, esquisse) and Tableau, from infographic posters to interactive dashboards built on SUSENAS socio-economic data.",
    ],
    media: [
      { title: "Teaching session", img: "teaching-session.jpg" },
      { title: "Data Visualization class, parallel 1", img: "visdat-parallel-1.jpg" },
      { title: "With the class coordinator (PJ)", img: "asprak-dan-pj.jpg" },
      { title: "Thank you session with students", img: "photo-session.jpg" },
      { title: "Tableau and ggplot2 stickers for the class", img: "gift-stickers.jpg" },
    ],
    skills: ["Data Visualization", "R", "ggplot2", "Tableau", "Teaching"],
  },

  "works-kknt-ipb": {
    org: {
      name: "KKN-T IPB 2024 | Desa Sukawening",
      logo: "kkn-t-ipb.jpg",
      link: "",
    },
    subtitle: "Part-time · Hybrid",
    meta: [
      "Jun 2024 - Aug 2024 · 3 mos",
      "Bogor Regency, West Java, Indonesia",
    ],
    description: [
      "Developed and managed 42 Instagram posts.",
      "Served as prayer reader and MC in workshops and events.",
      "Taught and mentored 5th-grade students in a waste management program.",
      "Designed and analyzed a survey, compiled findings into a village profile book.",
      "Added 33 street names on Google Maps and created street signs.",
      "Assisted SMEs with QRIS installation and online presence.",
    ],
    media: [
      {
        title: "2024 Sukawening Village Profile and Potential Book",
        file: "buku-profil-desa-sukawening.pdf",
        thumb: "2024 Sukawening Village Profile and Potential Book.jpg",
      },
      { title: "Instagram Feeds 1", img: "Instagram Feeds 1.jpg" },
      { title: "Instagram Feeds 2", img: "Instagram Feeds 2.jpg" },
      { title: "Instagram Feeds 3", img: "Instagram Feeds 3.jpg" },
      { title: "Instagram Feeds 4", img: "Instagram Feeds 4.jpg" },
    ],
    skills: ["Graphic Design", "Instagram Feed design"],
  },

  "marketing-specialist-statify": {
    org: {
      name: "Statify",
      logo: "statify.jpg",
      link: "https://www.linkedin.com/company/statifyipb/",
    },
    subtitle: "Full-time · On-site",
    meta: ["Feb 2025 - Feb 2026 · 1 yr", "Bogor, Indonesia"],
    description: [
      "Built the company's monthly performance dashboard end to end in Tableau, from raw data preparation to published post, replacing ad-hoc manual reporting.",
      "Provided statistical consulting for client projects: path analysis in SPSS and panel data modelling in EViews.",
      "Designed cross-platform branding assets for Instagram, LinkedIn, and client presentations using Figma, Illustrator, and Photoshop.",
    ],
    // Contoh media tipe LINK (buka tab baru). Belum ada gambar
    // preview, jadi thumbnail otomatis jadi ikon link. Tambahkan
    // field `thumb: "namafile.jpg"` bila mau ada preview.
    media: [
      {
        title: "Statify Website",
        link: "https://statifyipb.wixsite.com/profile",
      },
      {
        title: "STATify (@statify.id) · Instagram profile",
        link: "https://www.instagram.com/statify.id/",
      },
    ],
    skills: ["Project Management", "Tableau", "SPSS", "EViews", "Graphic Design", "Statistical Consulting"],
  },

  "tancap-app-bangkit-academy": {
    org: {
      name: "Bangkit Academy 2024 (Google, Tokopedia, Gojek, Traveloka)",
      logo: "",
      link: "https://grow.google/bangkit/",
    },
    subtitle: "Certified Independent Study · Machine Learning path",
    meta: ["Feb - Jun 2024", "Online"],
    description: [
      "Graduated with distinction, top 10% of the Machine Learning path. Final score 93.42/100.",
      "Selected for the 50 Best Showcase Team (Challenge 2: Project Management).",
      "Completed five DeepLearning.AI specializations as part of the curriculum.",
      "Capstone: Tancap, an app translating sign language into speech and text.",
    ],
    media: [
      {
        title: "Bangkit Academy certificate",
        // File ada di public/credentials/, bukan di folder proyek ini.
        file: "/credentials/bangkit-certificate-2024.pdf",
        thumb: "cover.jpg",
      },
    ],
    skills: ["Python", "TensorFlow", "Machine Learning", "Deep Learning"],
  },

  // --- Pengalaman yang belum punya kartu Portfolio (muncul di Qualification) ---
  "data-analyst-ss-group": {
    org: {
      name: "Shella Saukia Group",
      logo: "",
      link: "",
    },
    subtitle: "Full-time · On-site",
    meta: ["Feb 2026 - Present", "Jakarta, Indonesia"],
    description: [
      "Own the data stack for two fashion and beauty brands across six Shopee and TikTok Shop accounts: platform exports into an 11.9M-row, SKU-level Parquet warehouse (2021-2026), queried in SQL for daily and monthly finance reporting.",
      "Built the group's net-income dashboard in Streamlit — six pages from revenue and margin to product P&L, refunds and province-level sales — replacing the Looker Studio prototype and now used by the owner, GM, finance, operations and CS.",
      "Reconciles each period with a Python engine that allocates order-level revenue to SKU and auto-balances against platform settlement, replacing manual Excel matching; the monthly report now refreshes weekly.",
      "Rebuilt stock reconciliation across 1,063 SKUs against physical counts and the live-selling record, matching 98.4% of rows.",
      "Added a data-quality gate (date coverage, empty exports, column drift) after a Shopee export arrived half-empty without raising an error; every import into the warehouse now passes it first.",
      "Turned 30+ ad-hoc requests from 10+ stakeholders into reusable datasets and self-serve views, and documented the pipeline for a second analyst.",
    ],
    skills: [
      "Python",
      "SQL",
      "DuckDB",
      "Parquet",
      "Streamlit",
      "Analytics Engineering",
      "Data Modeling",
      "Microsoft Excel",
    ],
  },

  "secretary-chess-unity": {
    org: {
      name: "Chess Unity of Agriculture IPB",
      logo: "",
      link: "",
    },
    subtitle: "Student organization · Secretary-General",
    meta: ["Feb 2023 - Feb 2024", "Bogor, Indonesia"],
    description: ["Ran a 40+ participant welcome event and trained 20+ members."],
    skills: ["Leadership", "Event Management", "Team Management"],
  },

  "ipb-university-education": {
    org: {
      name: "IPB University",
      logo: "ipb-university.jpg",
      link: "https://www.linkedin.com/school/ipbuniversityindonesia/",
    },
    subtitle: "Bachelor's degree · Statistics and Data Science",
    meta: ["Aug 2021 - Jan 2026", "GPA 3.60/4.00", "Bogor, Indonesia"],
    description: [
      "Thesis: Spatiotemporal Prediction of Public Transport Passenger Volume Using Deep Learning — integrating isochrone features from the road network.",
      "TabNet on Singapore bus and rail ridership (Mar-Sep 2025), with POI accessibility features built from 200-800 m road-network isochrones instead of circular buffers; R² above 0.98 for both modes.",
    ],
    skills: ["Python", "Deep Learning", "Spatial Statistics", "TabNet", "R"],
  },

  "works-pkm-rsh": {
    org: {
      name: "PKM-RSH IPB University · Big Data Agrotourism",
      logo: "ipb-university.jpg",
      link: "",
    },
    subtitle: "Ministry-funded research · Part-time",
    meta: ["Feb 2023 - Feb 2024", "Bogor, Indonesia"],
    description: [
      "Ministry-funded study: analyzed 300+ survey respondents plus Google Maps and TripAdvisor reviews using sentiment analysis.",
    ],
    skills: ["Sentiment Analysis", "Python", "Survey Analysis", "Data Visualization"],
  },

  "porstat-2022-instagram-feeds": {
    org: {
      name: "PORSTAT IPB 2022",
      logo: "",
      link: "",
    },
    subtitle: "Staff · Documentation & Decoration Design",
    meta: ["Nov 2022 - Feb 2023", "Bogor, Indonesia"],
    description: [
      "Documentation and decoration design staff for PORSTAT IPB 2022, the Statistics Student Association's annual program.",
      "Designed Instagram feeds and event decoration for the series of events.",
    ],
    skills: ["Graphic Design", "Instagram Feed Design", "Event Documentation"],
  },

  "spirit-fmipa-2022-instagram-feeds": {
    org: {
      name: "SPIRIT FMIPA IPB",
      logo: "",
      link: "",
    },
    subtitle: "Staff · Branding & Decor Design",
    meta: ["Mar 2022 - Sep 2022", "Bogor, Indonesia"],
    description: [
      "Branding and decoration design staff for SPIRIT FMIPA IPB 2022.",
      "Designed Instagram feeds and event decoration for the series of events.",
    ],
    skills: ["Graphic Design", "Instagram Feed Design", "Branding"],
  },
};

// Folder yang baris di tab "Details"/"DetailMedia" masih memakai versi CV lama.
// Selama Sheet belum disamakan, isi di `projectDetails` di atas yang dipakai
// (Sheet tidak menimpanya). Hapus folder dari daftar ini begitu Sheet sudah
// diperbarui, supaya kembali hanya ada satu sumber kebenaran.
const CODE_WINS = [
  "data-analyst-asdp",
  "surveyor-ipm-bandung",
  "marketing-specialist-statify",
];

// Ambil detail satu proyek berdasarkan slug folder (atau null).
// Dipakai untuk data CADANGAN; untuk data hidup pakai useDetails().
export const getDetail = (folder) => projectDetails[folder] || null;

// Detail MINIMAL untuk proyek yang belum punya baris di tab "Details"/
// "DetailMedia" (dan tidak punya Link di tab "Portfolio"). Isinya cuma
// cover proyek — supaya tombol "Details" tetap ada dan membuka modal
// (cover bisa dilihat besar lewat lightbox), bukan tautan mati `href="#"`.
// Begitu tab "Details"/"DetailMedia" diisi untuk folder itu, entri asli
// otomatis menggantikan versi minimal ini.
export const simpleDetail = () => ({
  media: [{ title: "Cover", img: "cover.jpg" }],
});

// ============================================================
//  DETAIL via Google Sheet — tab "Details" + "DetailMedia"
//  ------------------------------------------------------------
//  Dua tab digabung (join) lewat kolom "Folder" jadi satu peta
//  { [folder]: entri } berbentuk sama dengan projectDetails.
// ============================================================
const TAB_DETAILS = "Details";
const TAB_MEDIA = "DetailMedia";

// Pecah sel multi-baris (Alt+Enter) jadi array item, buang kosong.
const splitLines = (v) =>
  String(v || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

// Ubah 1 baris tab DetailMedia jadi item media { title, img|file|link, thumb }.
const buildMediaItem = (r) => {
  const item = { title: r.judul };
  const tipe = String(r.tipe || "").trim().toLowerCase();
  const val = r.nilai || "";
  if (tipe === "img" || tipe === "image") item.img = val;
  else if (tipe === "link" || tipe === "url") item.link = val;
  else if (tipe === "file") item.file = val;
  // Tanpa Tipe: tebak dari nilainya (URL → link, ekstensi gambar → img, sisanya file).
  else if (/^https?:\/\//i.test(val)) item.link = val;
  else if (/\.(jpe?g|png|webp|gif|avif|svg)$/i.test(val)) item.img = val;
  else item.file = val;
  if (r.thumb) item.thumb = r.thumb;
  return item;
};

// Gabung baris kedua tab jadi peta detail.
const buildDetails = (detailRows, mediaRows) => {
  const map = {};

  (detailRows || []).forEach((r) => {
    if (!r.folder) return;
    const entry = { media: [] };
    if (r.org) entry.org = { name: r.org, logo: r.logo || "", link: r.linkorg || "" };
    if (r.subtitle) entry.subtitle = r.subtitle;
    const meta = splitLines(r.meta);
    if (meta.length) entry.meta = meta;
    const desc = splitLines(r.deskripsi);
    if (desc.length) entry.description = desc;
    const skills = splitLines(r.skills);
    if (skills.length) entry.skills = skills;
    map[r.folder] = entry;
  });

  // Kelompokkan media per folder, urutkan, lalu tempel.
  const byFolder = {};
  (mediaRows || []).forEach((r) => {
    if (!r.folder || !r.judul) return;
    (byFolder[r.folder] = byFolder[r.folder] || []).push(r);
  });
  Object.keys(byFolder).forEach((folder) => {
    const list = byFolder[folder]
      .sort((a, b) => (Number(a.urutan) || 0) - (Number(b.urutan) || 0))
      .map(buildMediaItem);
    if (map[folder]) map[folder].media = list;
    else map[folder] = { media: list }; // media saja, tanpa baris Details
  });

  return map;
};

// Hook: mulai dari data cadangan, lalu ditimpa hasil join dari Sheet.
// Mengembalikan peta { [folder]: entri }; lookup dengan details[folder].
export function useDetails() {
  const [details, setDetails] = useState(projectDetails);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchSheetRows(TAB_DETAILS).catch(() => null),
      fetchSheetRows(TAB_MEDIA).catch(() => null),
    ])
      .then(([dRows, mRows]) => {
        if (!alive) return;
        if (!dRows && !mRows) return; // Sheet kosong / tab belum ada → cadangan
        const map = buildDetails(dRows, mRows);
        // Sheet menimpa per folder, bukan mengganti seluruh peta: entri yang
        // belum punya baris di Sheet (mis. KKNT, Bangkit) tetap pakai cadangan.
        const merged = { ...projectDetails, ...map };
        // Folder yang barisnya di Sheet masih versi CV lama → pakai kode.
        CODE_WINS.forEach((folder) => {
          if (projectDetails[folder]) merged[folder] = projectDetails[folder];
        });
        if (Object.keys(merged).length) setDetails(merged);
      })
      .catch((err) =>
        console.warn("Details: gagal ambil Google Sheet, pakai data cadangan.", err)
      );
    return () => {
      alive = false;
    };
  }, []);

  return details;
}
