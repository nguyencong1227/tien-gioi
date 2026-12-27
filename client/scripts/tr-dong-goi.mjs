// Đóng gói DẤU HIỆU TRẠNG THÁI TR-xx đã duyệt vào game (#2987 mục 106.1; `docs/THIET_KE_DO_HOA_TU_LAM.md`): chép NGUYÊN BYTE `docs/art/tu-lam/TR-xx/T.png`
// sang `client/public/assets/fx-tr/<trạng thái>.png` (tên theo `StatusId`: `burn`, `poison`...) và ghi `manifest.json` (dạng `HuManifest` của `gfx/fx/hu-store.ts`, thêm `ms` mỗi
// khung) từ bảng `TR` của `hieu-ung/tr.mjs`. Chạy: `npm run tr:dong-goi -w client` (ghi), `... -- --kiem` (chỉ kiểm, đỏ nếu tệp trong game lệch nguồn).
// CHỈ mã có trong `TR_DA_DUYET` (người dùng tick ở `~/TT/orchestra/DUYET_DO_HOA.json`; dev chỉ đọc): TR-01..07 tick 25/12/2026 19:15, TR-08..16 tick 27/12/2026 10:03 (mục 116).
// Tờ còn nhiều khoảng trống (phù chín hệ 54 khung, lá bùa chỉ chiếm góc) có thêm bảng cắt `cat` (#3112): tệp giữ nguyên byte, lúc nạp chỉ phần có hình lên GPU.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { TR } from "./hieu-ung/tr.mjs";
import { catKhung } from "./hieu-ung/cat-khung.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
export const NGUON = path.join(ROOT, "docs/art/tu-lam");
export const DICH = path.join(ROOT, "client/public/assets/fx-tr");

/** Mã TR người dùng đã tick (phương án T). Thêm mã khi `DUYET_DO_HOA.json` có tick; test `tr-goi-game.test.ts` canh bản này khớp thư mục game. */
export const TR_DA_DUYET = Array.from(
  { length: 16 },
  (_, i) => `TR-${String(i + 1).padStart(2, "0")}`,
);

/** Dựng nội dung gói (không ghi đĩa): `{ manifest, tep: [{ten, nguon}] }`. Ném lỗi nếu mã duyệt thiếu ở bảng `TR` / thiếu tờ / sai cỡ. */
export function dungGoi() {
  const sheets = {};
  const tep = [];
  for (const ma of TR_DA_DUYET) {
    const t = TR[ma];
    if (!t) throw new Error(`${ma}: không có trong bảng TR`);
    const id = t.trang_thai;
    if (!/^[a-z][a-z0-9_]{0,63}$/.test(id))
      throw new Error(`${ma}: trạng thái "${id}" không hợp lệ làm tên tệp`);
    const nguon = path.join(NGUON, ma, "T.png");
    const buf = fs.readFileSync(nguon);
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    if (w !== t.w * t.so_khung || h !== t.h)
      throw new Error(`${ma}: tờ ${w}x${h}, bảng TR đòi ${t.w * t.so_khung}x${t.h}`);
    // tờ chín hệ: mỗi hệ một động tác cùng số khung, cùng nhịp; tờ thường: đúng một động tác
    const dt = t.dong_tac?.[0];
    if (
      !dt?.lap ||
      dt.khung * t.dong_tac.length !== t.so_khung ||
      t.dong_tac.some((d) => d.khung !== dt.khung || d.ms !== dt.ms || !d.lap)
    )
      throw new Error(`${ma}: động tác lặp không phủ đều ${t.so_khung} khung`);
    const cat = catKhung(buf, t.w, t.h, t.so_khung);
    sheets[id] = {
      ma,
      w: t.w,
      h: t.h,
      frames: t.so_khung,
      shape: "dau",
      element: id,
      neo: [t.neo[0], t.neo[1]],
      pha: { lap: [0, dt.khung - 1] },
      ms: dt.ms,
      ...(cat && cat.w * cat.h * 4 < w * h ? { cat } : {}),
    };
    tep.push({ ten: `${id}.png`, nguon });
  }
  return { manifest: { version: 1, sheets }, tep };
}

/** JSON thụt 2 ô nhưng mảng số (`neo`, khoảng khung, hộp cắt) viết trên MỘT dòng cho gọn (đúng dạng Prettier giữ, như `jsonGon` của `dong-goi-hu.ts`). */
const jsonGon = (v) =>
  JSON.stringify(v, null, 2).replace(
    /\[\s+(-?\d+(?:,\s+-?\d+)*)\s+\]/g,
    (_, s) => `[${s.replace(/\s+/g, " ")}]`,
  );
const json = (m) => `${jsonGon(m)}\n`;

const CREDITS = path.join(ROOT, "CREDITS.md");
export const CREDITS_BAT_DAU = "<!-- AUTO-TR-FX-LIST:START -->";
export const CREDITS_KET_THUC = "<!-- AUTO-TR-FX-LIST:END -->";
/** Khối CREDITS: mỗi tên tệp một token để `check:credits` nhận. */
export function khoiCredits(tep) {
  return `${CREDITS_BAT_DAU}${tep.map((t) => `\`${t}\``).join(", ")}${CREDITS_KET_THUC}`;
}

/** Ghi gói ra `dich`; trả danh sách tệp đã ghi. */
export function ghiGoi(dich = DICH, capNhatCredits = dich === DICH) {
  const { manifest, tep } = dungGoi();
  fs.mkdirSync(dich, { recursive: true });
  for (const f of tep) fs.copyFileSync(f.nguon, path.join(dich, f.ten));
  fs.writeFileSync(path.join(dich, "manifest.json"), json(manifest));
  const ten = [...tep.map((f) => f.ten), "manifest.json"];
  if (capNhatCredits && fs.existsSync(CREDITS)) {
    const c = fs.readFileSync(CREDITS, "utf8");
    const i = c.indexOf(CREDITS_BAT_DAU);
    const j = c.indexOf(CREDITS_KET_THUC);
    if (i >= 0 && j > i)
      fs.writeFileSync(
        CREDITS,
        c.slice(0, i) + khoiCredits(ten) + c.slice(j + CREDITS_KET_THUC.length),
      );
  }
  return ten;
}

/** Danh sách lệch giữa gói trong game và nguồn (rỗng = khớp từng byte, không thừa không thiếu tệp). */
export function kiemGoi(dich = DICH) {
  const { manifest, tep } = dungGoi();
  const loi = [];
  const co = fs.existsSync(dich) ? fs.readdirSync(dich) : [];
  const can = new Set([...tep.map((f) => f.ten), "manifest.json"]);
  for (const f of co) if (!can.has(f)) loi.push(`thừa ${f}`);
  for (const f of tep) {
    const p = path.join(dich, f.ten);
    if (!fs.existsSync(p)) loi.push(`thiếu ${f.ten}`);
    else if (!fs.readFileSync(p).equals(fs.readFileSync(f.nguon))) loi.push(`lệch nguồn ${f.ten}`);
  }
  const mp = path.join(dich, "manifest.json");
  if (!fs.existsSync(mp)) loi.push("thiếu manifest.json");
  else if (fs.readFileSync(mp, "utf8") !== json(manifest)) loi.push("manifest.json lệch bảng TR");
  return loi;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--kiem")) {
    const loi = kiemGoi();
    if (loi.length) {
      process.stderr.write(
        `Gói fx-tr lệch:\n  ${loi.join("\n  ")}\nChạy: npm run tr:dong-goi -w client\n`,
      );
      process.exit(1);
    }
    process.stdout.write("Gói fx-tr khớp nguồn.\n");
  } else process.stdout.write(`Đã ghi ${ghiGoi().length} tệp vào ${path.relative(ROOT, DICH)}\n`);
}
