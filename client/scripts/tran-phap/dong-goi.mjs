// Đóng gói ba trận pháp vào game (mục 121 B5, #3508): vẽ từ `tran-phap.mjs` ra `client/public/assets/fx-tran/`. CHỈ ghép vào `main` sau khi người dùng tick TP-01..04.
// Chạy: `npm run tran:dong-goi -w client` (ghi), `... -- --kiem` (chỉ kiểm, đỏ nếu gói lệch mã vẽ).
//  - `<loại>.png`: lớp sát đất đủ khung (đặt, sống, tàn), chỉ bậc Cao trở lên nạp;
//  - `<loại>-1.png`: đúng một khung đứng yên cho bậc Thấp / Vừa (VRAM hai bậc này gần chạm trần);
//  - `vat.png`: mọi vật dựng (trận bàn, linh thạch, khiên, cọc) của cả ba trận, mọi bậc dùng chung;
//  - `manifest.json`: hộp cắt, ô của từng vật và chỗ đặt vật theo khung.
import { Buffer } from "node:buffer";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { decodePNG, Surface } from "../avatar/surface.mjs";
import { KHUNG, LOAI, lopDat, PHA, vatDung } from "./tran-phap.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const DICH = path.join(ROOT, "client/public/assets/fx-tran");
/** Phần khung có hình (chung mọi trận, mọi khung): cắt lề trống cho nhẹ VRAM. Vẽ tràn ra ngoài thì `cat` ném lỗi. */
export const HOP = { x: 13, y: 8, w: 182, h: 178 };
/** Khung đứng yên của bậc Thấp / Vừa. */
const TINH = ["song", 0];

const khungs = Object.entries(PHA).flatMap(([p, n]) => Array.from({ length: n }, (_, k) => [p, k]));

function cat(s) {
  const o = new Surface(HOP.w, HOP.h);
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      if (!s.alpha(x, y)) continue;
      const [a, b] = [x - HOP.x, y - HOP.y];
      if (!o.inside(a, b)) throw new Error(`hình tràn khỏi HOP ở ${x},${y}`);
      o.set(a, b, s.rgb(x, y), s.alpha(x, y));
    }
  return o;
}
const maCua = (s) => `${s.w}x${s.h}:${Buffer.from(s.data).toString("base64")}`;

/** Dựng gói (không ghi đĩa): `{ manifest, tep: Map<tên, Surface> }`. */
export function dungGoi() {
  const tep = new Map();
  const vat = new Map(); // nội dung -> { s, i }
  const loai = {};
  for (const l of LOAI) {
    const to = new Surface(HOP.w * khungs.length, HOP.h);
    khungs.forEach(([p, k], i) => to.blit(cat(lopDat(l, p, k)), i * HOP.w, 0));
    tep.set(`${l}.png`, to);
    tep.set(`${l}-1.png`, cat(lopDat(l, ...TINH)));
    // mỗi khung một danh sách [ô, x trái, y trên, chân] tính từ tâm trận; chân `null` = nằm sát đất, dưới mọi thân
    loai[l] = khungs.map(([p, k]) =>
      vatDung(l, p, k).map(({ s, x, y, cao, tam }) => {
        const ma = maCua(s);
        if (!vat.has(ma)) vat.set(ma, { s, i: vat.size });
        const [a, b] = [Math.round(x - s.w / 2), Math.round(y - s.h - cao)];
        return [vat.get(ma).i, a, b, tam && !cao ? null : Math.round(y)];
      }),
    );
  }
  const ds = [...vat.values()].map((v) => v.s);
  const to = new Surface(
    ds.reduce((a, s) => a + s.w + 1, 0),
    Math.max(...ds.map((s) => s.h)),
  );
  let x = 0;
  const o = ds.map((s) => {
    to.blit(s, x, 0);
    x += s.w + 1; // chừa một cột trống để không lem ô bên cạnh
    return [x - s.w - 1, 0, s.w, s.h];
  });
  tep.set("vat.png", to);
  const manifest = {
    version: 1,
    w: HOP.w,
    h: HOP.h,
    neo: [KHUNG.cx - HOP.x, KHUNG.cy - HOP.y],
    pha: PHA,
    vat: o,
    loai,
  };
  return { manifest, tep };
}

const json = (m) => `${JSON.stringify(m)}\n`;
export const TEN_TEP = [...LOAI.flatMap((l) => [`${l}.png`, `${l}-1.png`]), "vat.png"];

export function ghiGoi(dich = DICH) {
  const { manifest, tep } = dungGoi();
  fs.mkdirSync(dich, { recursive: true });
  for (const [ten, s] of tep) fs.writeFileSync(path.join(dich, ten), s.toPNGBang());
  fs.writeFileSync(path.join(dich, "manifest.json"), json(manifest));
}

/** Chỗ lệch giữa gói trên đĩa và mã vẽ (so ĐIỂM ẢNH, không so byte nén). */
export function kiemGoi(dich = DICH) {
  const { manifest, tep } = dungGoi();
  const co = fs.existsSync(dich) ? fs.readdirSync(dich) : [];
  const loi = co.filter((f) => !tep.has(f) && f !== "manifest.json").map((f) => `thừa ${f}`);
  for (const [ten, s] of tep) {
    if (!co.includes(ten)) loi.push(`thiếu ${ten}`);
    else if (maCua(decodePNG(fs.readFileSync(path.join(dich, ten)))) !== maCua(s))
      loi.push(`lệch ${ten}`);
  }
  if (!co.includes("manifest.json")) loi.push("thiếu manifest.json");
  else if (fs.readFileSync(path.join(dich, "manifest.json"), "utf8") !== json(manifest))
    loi.push("lệch manifest.json");
  return loi;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv.includes("--kiem")) ghiGoi();
  const loi = kiemGoi();
  process.stdout.write(loi.length ? `Gói fx-tran lệch:\n  ${loi.join("\n  ")}\n` : "Gói fx-tran khớp mã vẽ.\n"); // prettier-ignore
  process.exitCode = loi.length ? 1 : 0;
}
