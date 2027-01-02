// Đóng gói NPC NHIỀU KHUNG đã duyệt vào game (#3114): đọc dải `docs/art/tu-lam/<mã>/T.png` mà người dùng đã tick, bỏ khung trùng, ghi `client/public/assets/npc-dt/<mã>.png`
// (PNG bảng màu, không mất điểm nào) và `manifest.json` (cỡ ô, neo, thứ tự khung, ms). Chạy: `npm run npc:dong-goi -w client` (ghi), `... -- --kiem` (chỉ kiểm).
// Đọc từ THẺ chứ không vẽ lại: gói luôn là đúng hình người dùng đã xem. Mỗi NPC một tệp để client nạp lười theo bản đồ.
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { decodePNG, Surface } from "./avatar/surface.mjs";
import {
  NPC_DONG_TAC,
  NPC_DONG_TAC_CHO_DUYET,
  SO_KHUNG,
  THO_MS,
} from "./npc-tu-lam/dong-tac-npc.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const NGUON = path.join(ROOT, "docs/art/tu-lam");
export const DICH = path.join(ROOT, "client/public/assets/npc-dt");
/** Người đã tick phương án T ở `DUYET_DO_HOA.json` (68 thẻ ngày 25/12/2026, thêm NPC-74..76 ở #3853). NPC thêm sau này phải ghi vào `CHUA_TICK` tới khi có tick. */
export const CHUA_TICK = [];
/** Khung hình đứng trong atlas: mọi NPC 36x42, đặt bằng tâm. */
const GOC = [36, 42];

/** Tách dải của một NPC: các khung khác nhau và thứ tự phát của hai động tác. */
function tachKhung(id, v) {
  const dai = decodePNG(fs.readFileSync(path.join(NGUON, v.ma, "T.png")));
  const [w, h] = v.co ?? GOC;
  if (dai.w !== w * SO_KHUNG * 2 || dai.h !== h)
    throw new Error(`${id}: dải ${dai.w}x${dai.h}, cần ${w * SO_KHUNG * 2}x${h}`);
  const khung = [];
  const so = new Map();
  const thuTu = Array.from({ length: SO_KHUNG * 2 }, (_, i) => {
    const o = new Surface(w, h);
    // điểm trong suốt thì bỏ màu, để hai khung nhìn giống nhau được gộp
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const p = (y * dai.w + i * w + x) * 4;
        if (dai.data[p + 3]) o.data.set(dai.data.subarray(p, p + 4), (y * w + x) * 4);
      }
    const khoa = Buffer.from(o.data).toString("latin1");
    if (!so.has(khoa)) so.set(khoa, khung.push(o) - 1);
    return so.get(khoa);
  });
  const to = new Surface(w * khung.length, h);
  khung.forEach((k, i) =>
    k.data.forEach((_, p) => {
      if (p % (w * 4) === 0)
        to.data.set(k.data.subarray(p, p + w * 4), (p / (w * 4)) * to.w * 4 + i * w * 4);
    }),
  );
  return { to, w, h, so: khung.length, thuTu };
}

/** Dựng nội dung gói (không ghi đĩa): `{ manifest, tep: Map<tên, Buffer> }`. */
export function dungGoi() {
  const sheets = {};
  const tep = new Map();
  for (const [id, v] of Object.entries({ ...NPC_DONG_TAC, ...NPC_DONG_TAC_CHO_DUYET })) {
    if (CHUA_TICK.includes(v.ma)) continue;
    const { to, w, h, so, thuTu } = tachKhung(id, v);
    const [gx, gy] = v.goc ?? [0, 0];
    // tên theo mã thẻ, KHÔNG theo id: `duoc_su.png`... là tên thân NPC của gói riêng đã gỡ, chốt chặn ở `private-npc.test.ts` cấm
    const ten = `${v.ma.replace(/-DT$/, "").toLowerCase()}.png`;
    sheets[id] = {
      ma: v.ma,
      tep: ten,
      w,
      h,
      frames: so,
      // điểm của ô trùng TÂM hình đứng `npc-<id>`: đặt `setOrigin(neo[0] / w, neo[1] / h)` thì đổi hình không nhảy
      neo: [gx + GOC[0] / 2, gy + GOC[1] / 2],
      tho: { khung: thuTu.slice(0, SO_KHUNG), ms: THO_MS },
      nghe: { ten: v.nghe.ten, khung: thuTu.slice(SO_KHUNG), ms: v.nghe.ms },
    };
    tep.set(ten, to.toPNGBang());
  }
  tep.set("manifest.json", Buffer.from(json({ version: 1, sheets })));
  return { manifest: { version: 1, sheets }, tep };
}

/** JSON thụt 2 ô, mảng số viết trên một dòng (đúng dạng Prettier giữ). */
function json(v) {
  const s = JSON.stringify(v, null, 2).replace(
    /\[\n\s+(-?\d+(?:,\n\s+-?\d+)*)\n\s+\]/g,
    (_, m) => `[${m.replace(/,\n\s+/g, ", ")}]`,
  );
  return `${s}\n`;
}

const CREDITS = path.join(ROOT, "CREDITS.md");
const MOC = ["<!-- AUTO-NPC-DT-LIST:START -->", "<!-- AUTO-NPC-DT-LIST:END -->"];

/** Ghi gói ra `dich`; ghi vào game thì cập nhật luôn danh sách tệp ở CREDITS. */
export function ghiGoi(dich = DICH) {
  const { tep } = dungGoi();
  fs.mkdirSync(dich, { recursive: true });
  for (const [ten, b] of tep) fs.writeFileSync(path.join(dich, ten), b);
  if (dich === DICH) {
    const c = fs.readFileSync(CREDITS, "utf8");
    const [i, j] = MOC.map((m) => c.indexOf(m));
    if (i < 0 || j < i) throw new Error("CREDITS.md thiếu khối AUTO-NPC-DT-LIST");
    const ds = [...tep.keys()].map((t) => `\`${t}\``).join(", ");
    fs.writeFileSync(CREDITS, c.slice(0, i) + MOC[0] + ds + c.slice(j));
  }
  return tep;
}

/** Danh sách lệch giữa gói trên đĩa và thẻ đã duyệt (rỗng = khớp từng byte, không thừa không thiếu). */
export function kiemGoi(dich = DICH) {
  const { tep } = dungGoi();
  const co = fs.existsSync(dich) ? fs.readdirSync(dich) : [];
  const loi = co.filter((f) => !tep.has(f)).map((f) => `thừa ${f}`);
  for (const [ten, b] of tep)
    if (!co.includes(ten)) loi.push(`thiếu ${ten}`);
    else if (!fs.readFileSync(path.join(dich, ten)).equals(b)) loi.push(`lệch ${ten}`);
  return loi;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--kiem")) {
    const loi = kiemGoi();
    process.stdout.write(
      loi.length ? `Gói npc-dt lệch:\n  ${loi.join("\n  ")}\n` : "Gói npc-dt khớp thẻ đã duyệt.\n",
    );
    process.exitCode = loi.length ? 1 : 0;
  } else process.stdout.write(`Đã ghi ${ghiGoi().size} tệp vào ${path.relative(ROOT, DICH)}\n`);
}
