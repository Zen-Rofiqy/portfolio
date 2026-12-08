// ============================================================
//  URL asli dari sel "chip" Google Sheet (lewat export XLSX)
//  ------------------------------------------------------------
//  Export CSV (gviz?tqx=out:csv) hanya mengirim TEKS sel. Untuk
//  chip Drive (nama dokumen biru), teks itu cuma nama file —
//  URL-nya hilang. URL aslinya tetap tersimpan di export XLSX:
//  tiap sel ber-chip punya <hyperlink> yang menunjuk ke link-nya.
//
//  Fungsi di sini mengunduh XLSX-nya langsung di browser (±40 KB,
//  hanya dipanggil saat memang ada chip), men-unzip-nya pakai
//  DecompressionStream bawaan browser (tanpa library), lalu
//  mengembalikan peta "teks sel → URL".
// ============================================================
import { SHEET_ID } from "./sheet";

const XML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

const decodeXml = (s) =>
  s.replace(/&(#x?[0-9a-fA-F]+|amp|lt|gt|quot|apos);/g, (m, e) => {
    if (e[0] === "#") {
      const code =
        e[1] === "x" || e[1] === "X"
          ? parseInt(e.slice(2), 16)
          : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return XML_ENTITIES[e] ?? m;
  });

// Buka zip (xlsx) dari ArrayBuffer; cukup untuk baca beberapa file XML.
// Format zip: central directory di akhir file menyimpan daftar entri.
function openZip(buffer) {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  let eocd = -1;
  const oldest = Math.max(0, bytes.length - 66000); // comment maks 64 KB
  for (let i = bytes.length - 22; i >= oldest; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;

  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const entries = new Map();

  for (let i = 0; i < count && offset + 46 <= bytes.length; i++) {
    const method = view.getUint16(offset + 10, true);
    const compressed = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const local = view.getUint32(offset + 42, true);
    const name = new TextDecoder().decode(
      bytes.subarray(offset + 46, offset + 46 + nameLen)
    );
    entries.set(name, { method, compressed, local });
    offset += 46 + nameLen + extraLen + commentLen;
  }

  // method 0 = tanpa kompresi, 8 = deflate
  async function read(name) {
    const entry = entries.get(name);
    if (!entry) return null;
    const nameLen = view.getUint16(entry.local + 26, true);
    const extraLen = view.getUint16(entry.local + 28, true);
    const start = entry.local + 30 + nameLen + extraLen;
    const data = bytes.subarray(start, start + entry.compressed);

    if (entry.method === 0) return new TextDecoder().decode(data);
    if (entry.method !== 8 || typeof DecompressionStream === "undefined") {
      return null;
    }
    const stream = new Blob([data])
      .stream()
      .pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(stream).text();
  }

  return { read };
}

// Nama tab → path XML worksheet-nya (mis. "xl/worksheets/sheet7.xml")
async function findSheetPath(zip, sheetName) {
  const workbook = await zip.read("xl/workbook.xml");
  const rels = await zip.read("xl/_rels/workbook.xml.rels");
  if (!workbook || !rels) return null;

  const wanted = sheetName.trim().toLowerCase();
  let rid = null;

  for (const m of workbook.matchAll(/<sheet\b[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(m[0])?.[1];
    if (name && decodeXml(name).trim().toLowerCase() === wanted) {
      rid = /r:id="([^"]*)"/.exec(m[0])?.[1];
      break;
    }
  }
  if (!rid) return null;

  for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) {
    if (/Id="([^"]*)"/.exec(m[0])?.[1] !== rid) continue;
    const target = decodeXml(/Target="([^"]*)"/.exec(m[0])?.[1] || "");
    // Target bisa absolut ("/xl/worksheets/...") atau relatif ("worksheets/...")
    return `xl/${target.replace(/^\/?xl\//, "").replace(/^\//, "")}`;
  }
  return null;
}

async function readSharedStrings(zip) {
  const xml = await zip.read("xl/sharedStrings.xml");
  if (!xml) return [];

  // <si>…</si> (boleh berisi beberapa <t> untuk teks kaya) atau <si/>
  const out = [];
  for (const m of xml.matchAll(/<si\b[^>]*\/>|<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
    const inner = m[1] || "";
    out.push(
      decodeXml(
        [...inner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)]
          .map((t) => t[1])
          .join("")
      )
    );
  }
  return out;
}

// Ambil teks sebuah sel (mis. "C2") dari XML worksheet.
function cellText(sheetXml, sharedStrings, ref) {
  const cell = new RegExp(
    `<c\\b[^>]*\\br="${ref.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}"[^>]*>([\\s\\S]*?)<\\/c>`
  ).exec(sheetXml);
  if (!cell) return "";

  const body = cell[1];
  const type = / t="([^"]*)"/.exec(cell[0])?.[1] || "";
  if (type === "s") {
    const idx = parseInt(/<v>([\s\S]*?)<\/v>/.exec(body)?.[1] || "", 10);
    return Number.isFinite(idx) ? (sharedStrings[idx] || "").trim() : "";
  }
  if (type === "inlineStr") {
    return decodeXml(/<t\b[^>]*>([\s\S]*?)<\/t>/.exec(body)?.[1] || "").trim();
  }
  return decodeXml(/<v>([\s\S]*?)<\/v>/.exec(body)?.[1] || "").trim();
}

// Peta "teks sel → URL" untuk semua sel ber-link di satu tab.
// Kosong/null kalau XLSX tak bisa diambil atau diparse.
// Hasil di-cache per tab (satu unduhan per kunjungan, seperti sheet.js).
const cache = new Map();

export function fetchChipLinks(sheetName) {
  if (!cache.has(sheetName)) {
    cache.set(
      sheetName,
      loadChipLinks(sheetName)
        .then((links) => {
          // Jangan simpan kegagalan — biar kunjungan berikutnya / render
          // berikutnya masih bisa mencoba.
          if (!links) cache.delete(sheetName);
          return links;
        })
        .catch((err) => {
          cache.delete(sheetName);
          throw err;
        })
    );
  }
  return cache.get(sheetName);
}

async function loadChipLinks(sheetName) {
  if (!SHEET_ID) return null;

  try {
    const res = await fetch(
      `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=xlsx`
    );
    if (!res.ok) throw new Error(`XLSX HTTP ${res.status}`);

    const zip = openZip(await res.arrayBuffer());
    if (!zip) return null;

    const sheetPath = await findSheetPath(zip, sheetName);
    if (!sheetPath) return null;

    const sheetXml = await zip.read(sheetPath);
    if (!sheetXml) return null;

    const relsPath = sheetPath.replace(/^(.*\/)([^/]+)$/, "$1_rels/$2.rels");
    const relsXml = await zip.read(relsPath);

    const targets = new Map();
    for (const m of (relsXml || "").matchAll(/<Relationship\b[^>]*>/g)) {
      const id = /Id="([^"]*)"/.exec(m[0])?.[1];
      const url = decodeXml(/Target="([^"]*)"/.exec(m[0])?.[1] || "");
      if (id && url) targets.set(id, url);
    }
    if (!targets.size) return null;

    const sharedStrings = await readSharedStrings(zip);
    const links = new Map();

    for (const m of sheetXml.matchAll(/<hyperlink\b[^>]*>/g)) {
      const rid = /r:id="([^"]*)"/.exec(m[0])?.[1];
      const url = targets.get(rid);
      if (!url) continue;

      // ref bisa satu sel ("C2") atau rentang ("C2:C4") → pakai sel pertama
      const ref = (/ref="([^"]*)"/.exec(m[0])?.[1] || "").split(":")[0];
      if (!ref) continue;

      const text = cellText(sheetXml, sharedStrings, ref);
      if (text) links.set(text, url);
    }

    return links;
  } catch (err) {
    console.warn("Sheet: gagal membaca link chip dari export XLSX.", err);
    return null;
  }
}
