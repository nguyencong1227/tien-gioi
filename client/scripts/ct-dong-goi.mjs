// Đóng gói HÌNH CHIÊU TRÙM CT-xx đã duyệt vào game (#2987, hạ tầng CT; `docs/THIET_KE_DO_HOA_TU_LAM.md` mục "Hiệu ứng riêng cho chiêu TRÙM"): chép NGUYÊN BYTE `docs/art/tu-lam/CT-xx/T.png` (năm mã rồng / rắn: `U.png`)
// sang `client/public/assets/fx-ct/ct_xx.png` (tên theo mã, chữ thường, gạch dưới) và ghi `manifest.json` (dạng `HuManifest` của `gfx/fx/hu-store.ts` cộng các trường của chiêu trùm) từ bảng `CT_RIENG`
// của `hieu-ung/ct.mjs`. Chạy: `npm run ct:dong-goi -w client` (ghi), `... -- --kiem` (chỉ kiểm, đỏ nếu tệp trong game lệch nguồn).
// CHỈ mã có trong `CT_DA_DUYET` (người dùng tick ở `~/TT/orchestra/DUYET_DO_HOA.json`; dev chỉ đọc): trọn bộ CT-01..142 (QUYET_DINH_M3 mục 106, 115.4, 116.1, 132).
// Mỗi cặp (trùm, chiêu) có đúng MỘT tờ: khoá tra của client là `<trùm>/<chiêu>` (id `BossDef.kind` / `BossAbility.id` ở `shared/src/bosses.ts`).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { BOSS_BY_KIND } from "@tien-gioi/shared";
import { catKhung } from "./hieu-ung/cat-khung.mjs";
import { khungHuong } from "./hieu-ung/ct-but.mjs";
import { CT_RIENG } from "./hieu-ung/ct.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
export const NGUON = path.join(ROOT, "docs/art/tu-lam");
export const DICH = path.join(ROOT, "client/public/assets/fx-ct");

/** Mã CT người dùng đã duyệt. Thêm mã khi `DUYET_DO_HOA.json` có tick; test `ct-goi-game.test.ts` canh bản này khớp thư mục game. */
export const CT_DA_DUYET = Array.from(
  { length: 142 },
  (_, i) => `CT-${String(i + 1).padStart(2, "0")}`,
);
/** Chiêu vẽ lại đã duyệt phương án U; còn lại là T. Năm chiêu rồng / rắn: 27/12/2026 (QUYET_DINH_M3 mục 115.4); CT-89, CT-119: 02/01/2027 (mục 144). */
export const CT_DUNG_U = new Set(["CT-06", "CT-07", "CT-14", "CT-49", "CT-50", "CT-89", "CT-119"]);
/** Tờ đã duyệt của mã `ma` ở trang duyệt. */
export const nguonCua = (ma) => path.join(NGUON, ma, CT_DUNG_U.has(ma) ? "U.png" : "T.png");

/** `CT-01` -> `ct_01` (id kho / tên tệp: `HU_ID_RE` không nhận gạch ngang). */
export const idCua = (ma) => ma.toLowerCase().replace("-", "_");

const KHOA_RE = /^[a-z][a-z0-9_]{0,63}$/;

/**
 * Hình chiêu THẬT của máy chủ mà client cần để vẽ (`ct-plan.ts` / `ct-layer.ts`): loại hình `t`, báo trước `tele` (ms), và các số theo hình. Ghi vào manifest vì gói client CẮT trường chỉ-máy-chủ của `BOSSES`
 * lúc dựng (`client/build/strip-server-fields.ts`: `telegraphMs`, `shape.r`, `ttlMs`, `ms`, `gapMs`...), nên `BOSS_BY_KIND` ở client không còn các số này. Lấy từ `shared/src/bosses.ts` lúc đóng gói: đổi số trùm
 * thì chạy lại `npm run ct:dong-goi -w client` (test `ct-goi-game.test.ts` đỏ nếu manifest lệch). Chạy bằng `tsx` (đọc được `@tien-gioi/shared`).
 */
export function hinhCua(boss, chieu) {
  const ab = BOSS_BY_KIND[boss]?.abilities.find((a) => a.id === chieu);
  if (!ab) throw new Error(`${boss}/${chieu}: không có chiêu này ở shared/src/bosses.ts`);
  const sh = ab.shape;
  const h = { t: sh.t, tele: ab.telegraphMs };
  switch (sh.t) {
    case "circleAt":
      h.r = sh.r;
      break;
    case "pool":
      h.r = sh.r;
      h.ttlMs = sh.ttlMs;
      break;
    case "blink":
      h.r = sh.landR;
      break;
    case "rain":
      h.r = sh.r;
      h.count = sh.count;
      h.gapMs = sh.gapMs;
      break;
    case "buff":
      h.ms = sh.ms;
      break;
    default:
      break;
  }
  return h;
}

/**
 * Hình có giờ kéo dài nên lặp được một đoạn khung (khớp `lapSpanMs` ở `ct-plan.ts`). Chiêu lao (CT-65, 69, 80, 91) khai đoạn lặp ở mã vẽ nhưng máy chủ không báo lao bao lâu:
 * bỏ đoạn lặp, phát một lượt như mọi chiêu lao khác; để lại thì client từ chối cả hình.
 */
const LAP_DUOC = new Set(["pool", "buff", "heal"]);

/** Dựng nội dung gói (không ghi đĩa): `{ manifest, tep: [{ten, nguon}] }`. Ném lỗi nếu mã duyệt thiếu ở bảng `CT_RIENG` / thiếu tờ / sai cỡ / trùng cặp (trùm, chiêu). */
export function dungGoi() {
  const sheets = {};
  const tep = [];
  const cap = new Map();
  for (const ma of CT_DA_DUYET) {
    const goc = CT_RIENG[ma];
    // tờ U thiếu trường nào thì theo T (số khung, đoạn lặp, nhịp vận có thể khác T)
    const t = goc && CT_DUNG_U.has(ma) ? { ...goc, ...goc.u } : goc;
    if (!t) throw new Error(`${ma}: không có trong bảng CT_RIENG`);
    if (!KHOA_RE.test(t.boss) || !KHOA_RE.test(t.chieu))
      throw new Error(`${ma}: trùm "${t.boss}" / chiêu "${t.chieu}" không hợp lệ làm khoá`);
    const khoa = `${t.boss}/${t.chieu}`;
    if (cap.has(khoa)) throw new Error(`${ma}: trùng cặp ${khoa} với ${cap.get(khoa)}`);
    cap.set(khoa, ma);
    const nguon = nguonCua(ma);
    const buf = fs.readFileSync(nguon);
    const w = buf.readUInt32BE(16);
    const h = buf.readUInt32BE(20);
    if (w !== t.w * t.so_khung || h !== t.h)
      throw new Error(`${ma}: tờ ${w}x${h}, bảng CT_RIENG đòi ${t.w * t.so_khung}x${t.h}`);
    const id = idCua(ma);
    // Bảng cắt khoảng trống (#3112 của M): lúc nạp chỉ đưa phần có hình của từng khung lên GPU, tệp ảnh giữ nguyên byte; `undefined` khi cắt không lợi
    const cat = catKhung(buf, t.w, t.h, t.so_khung);
    const hinh = hinhCua(t.boss, t.chieu);
    sheets[id] = {
      ma,
      w: t.w,
      h: t.h,
      frames: t.so_khung,
      shape: "chieu_trum",
      element: t.boss,
      boss: t.boss,
      chieu: t.chieu,
      neo: [t.neo[0], t.neo[1]],
      hinh,
      ...(t.pha?.lap && LAP_DUOC.has(hinh.t) ? { pha: { lap: [t.pha.lap[0], t.pha.lap[1]] } } : {}),
      ...(t.van ? { van: t.van } : {}),
      ...(t.bam ? { bam: true } : {}),
      ...(t.ti_le && t.ti_le !== 1 ? { ti_le: t.ti_le } : {}),
      ...(cat ? { cat: { w: cat.w, h: cat.h, o: cat.o } } : {}),
    };
    tep.push({ ten: `${id}.png`, nguon });
    // Chiêu có vật đứng (#3337): thêm tờ vẽ cho đòn lên / xuống. Mục riêng trong manifest, trỏ về tờ gốc bằng `goc`; giờ, hình chiêu, tỉ lệ lấy của tờ gốc
    for (const huong of t.doc ? ["len", "xuong"] : []) {
      const k = khungHuong(huong, t.w, t.h, t.neo);
      const f = path.join(NGUON, ma, `T-${huong}.png`);
      const b = fs.readFileSync(f);
      if (b.readUInt32BE(16) !== k.w * t.so_khung || b.readUInt32BE(20) !== k.h)
        throw new Error(`${ma} ${huong}: tờ sai cỡ, bảng đòi ${k.w * t.so_khung}x${k.h}`);
      const c = catKhung(b, k.w, k.h, t.so_khung);
      sheets[`${id}_${huong}`] = {
        ma,
        w: k.w,
        h: k.h,
        frames: t.so_khung,
        shape: "chieu_trum",
        element: t.boss,
        goc: id,
        neo: k.neo,
        ...(c ? { cat: { w: c.w, h: c.h, o: c.o } } : {}),
      };
      tep.push({ ten: `${id}_${huong}.png`, nguon: f });
    }
  }
  return { manifest: { version: 1, sheets }, tep };
}

/** JSON thụt 2 ô nhưng mảng số (`neo`, khoảng khung, hộp cắt) viết trên MỘT dòng cho gọn (đúng dạng Prettier giữ, như `dong-goi-hu.ts`). */
const jsonGon = (v) =>
  JSON.stringify(v, null, 2).replace(
    /\[\s+(-?\d+(?:,\s+-?\d+)*)\s+\]/g,
    (_, so) => `[${so.replace(/\s+/g, " ")}]`,
  );
const json = (m) => `${jsonGon(m)}\n`;

const CREDITS = path.join(ROOT, "CREDITS.md");
export const CREDITS_BAT_DAU = "<!-- AUTO-CT-FX-LIST:START -->";
export const CREDITS_KET_THUC = "<!-- AUTO-CT-FX-LIST:END -->";
/** Khối CREDITS: mỗi tên tệp một token để `check:credits` nhận. */
export function khoiCredits(tep) {
  return `${CREDITS_BAT_DAU}${tep.map((t) => `\`${t}\``).join(", ")}${CREDITS_KET_THUC}`;
}

/** Ghi gói ra `dich`; trả danh sách tệp đã ghi. Ghi đích mặc định thì cập nhật luôn khối danh sách ở CREDITS.md. */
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
  else if (fs.readFileSync(mp, "utf8") !== json(manifest))
    loi.push("manifest.json lệch bảng CT_RIENG");
  return loi;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--kiem")) {
    const loi = kiemGoi();
    if (loi.length) {
      process.stderr.write(
        `Gói fx-ct lệch:\n  ${loi.join("\n  ")}\nChạy: npm run ct:dong-goi -w client\n`,
      );
      process.exit(1);
    }
    process.stdout.write("Gói fx-ct khớp nguồn.\n");
  } else process.stdout.write(`Đã ghi ${ghiGoi().length} tệp vào ${path.relative(ROOT, DICH)}\n`);
}
