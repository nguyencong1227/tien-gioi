// TỜ PHI KIẾM và VỆT GIÓ dưới chân người ngự kiếm (mục 138.6, 144): hai tờ texture riêng, không phải lớp của ngoại hình, chỉ nạp khi thấy người đang bay.
//   node client/scripts/avatar/phi-kiem.mjs      ghi `phi-kiem.png`, `vet-gio.png`, `phi-kiem.json` vào gói game
// Thẻ duyệt (`the-ngu-kiem.mjs`) vẽ bằng đúng hai hàm `kiemVien`, `vetKhi` ở đây, nên hình trong game là hình đã duyệt.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { GOI_V2, GOI_V2_VET } from "./goi-v2-du.mjs";
import { HUONG_VE } from "./goi-v2.mjs";
import { choKiem, NGU_KIEM, O_KIEM, phiKiem, tuTheNguKiem } from "./ngu-kiem.mjs";
import { replaceMarker } from "../sync-asset-docs.mjs";
import { Surface } from "./surface.mjs";

/** Màu khí: viền quanh lưỡi và các sợi gió. Không phải màu quy ước nên nhuộm kiếm không đổi nó. */
export const KHI = 0xbfeaff;

/** Phi kiếm kèm viền khí nhạt quanh lưỡi, chỗ đứng ở giữa ô `O_KIEM`. `pal` = bảng tô (thiếu thì màu quy ước, như các tờ lớp). */
export function kiemVien(dir, k, pal) {
  const im = phiKiem(dir, k).paint(pal);
  const o = new Surface(im.w, im.h);
  for (let j = 0; j < im.h; j++)
    for (let i = 0; i < im.w; i++) {
      if (im.alpha(i, j)) continue;
      const gan =
        im.alpha(i - 1, j) || im.alpha(i + 1, j) || im.alpha(i, j - 1) || im.alpha(i, j + 1);
      if (gan) o.set(i, j, KHI, 120);
    }
  return o.blit(im, 0, 0);
}
/** Vệt khí khung `f` trên mặt trống `w` x `h`, lưỡi kiếm ở (x, y): ba vệt sau đuôi kiếm và gió lướt hai bên người, chạy lùi dần theo khung. */
export function vetKhi(w, h, x, y, dir, f) {
  const [a, b] = [
    choKiem({ toi: 1000, ben: 0, cao: 0 }, dir),
    choKiem({ toi: 0, ben: 1000, cao: 0 }, dir),
  ];
  const net = new Surface(w, h);
  // gió lướt ngược qua hai bên người, mỗi sợi chạy một quãng rồi lặp
  const L = Math.hypot(a.x, a.y);
  const [ux, uy] = [a.x / L, a.y / L];
  for (let i = 0; i < 4; i++) {
    const ngang = [-15, 14, -11, 17][i];
    const dau = 20 - ((f * 5 + i * 13) % 40);
    for (let t = 0; t < 10; t += 0.5)
      net.set(
        Math.round(x + ux * (dau - t) - uy * ngang),
        Math.round(y - 20 + uy * (dau - t) * 0.8 + ux * ngang),
        KHI,
        Math.round(190 * (1 - t / 10)),
      );
  }
  [-3.4, 0, 3.4].forEach((s, i) => {
    const dau = 20 + ((f * 3 + i * 5) % 8);
    const dai = i === 1 ? 9 : 7;
    for (let t = 0; t < dai; t += 0.5) {
      const l = -(dau + t);
      const X = Math.round(x + (a.x * l + b.x * s) / 1000);
      const Y = Math.round(y + (a.y * l + b.y * s) / 1000);
      net.set(X, Y, KHI, Math.round(255 * (1 - t / dai) ** 0.7));
    }
  });
  return net;
}
/** Kiếm đang lượn phía trước mặt thì vẽ TRÊN người; dưới chân hay sau lưng thì vẽ dưới. */
export const truocMat = (k, dir) => k.toi > 5 && (dir === "down" || dir === "down_right");

/** Cạnh ô vệt gió; lưỡi kiếm ở giữa ngang, cách đáy `CHAN_GIO`. */
export const O_GIO = 96;
export const CHAN_GIO = 40;

/** Cắt mọi ô về CHUNG một hộp bao (mọi ô cùng cỡ để client chọn khung bằng số): `{ x, y, w, h }`. */
function hopChung(ds) {
  let [x1, y1, x2, y2] = [1e9, 1e9, -1, -1];
  for (const im of ds)
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++)
        if (im.alpha(x, y)) {
          [x1, x2] = [Math.min(x1, x), Math.max(x2, x)];
          [y1, y2] = [Math.min(y1, y), Math.max(y2, y)];
        }
  return { x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1 };
}
/** Xếp lưới `hang[h][c]` (thiếu ô thì để trống), mỗi ô cắt theo hộp bao chung; `neo` = chỗ đứng (`gx`, `gy` trong ô gốc) tính từ góc ô đã cắt. */
function xep(hang, gx, gy) {
  const B = hopChung(hang.flat());
  const cot = Math.max(...hang.map((h) => h.length));
  const to = new Surface(cot * B.w, hang.length * B.h);
  hang.forEach((ds, r) =>
    ds.forEach((im, c) => {
      // chép nguyên bốn kênh: `blit` hoà điểm bán trong suốt với nền trống (đen) làm viền khí tối đi
      for (let y = 0; y < B.h; y++) {
        const s = ((B.y + y) * im.w + B.x) * 4;
        to.data.set(im.data.subarray(s, s + B.w * 4), ((r * B.h + y) * to.w + c * B.w) * 4);
      }
    }),
  );
  return { to, ta: { o: [B.w, B.h], cot, neo: [gx - B.x, gy - B.y] } };
}

/**
 * Hai tờ và bảng chỗ đặt. Hàng = hướng vẽ (`HUONG_VE`). `khung[động tác][hướng][f]` = `[cột, x, y]`: ô nào của hàng đó và lệch bao nhiêu px so với chỗ đứng DƯỚI ĐẤT (y âm = lên cao); thêm số 1 ở cuối = vẽ TRÊN người; `null` = chưa phóng kiếm / kiếm đã về tay.
 * Hướng trái: lật ô và đổi dấu `x`. Vệt gió chỉ có khi bay tới: cột = số khung, đặt tại chỗ của kiếm.
 */
export function toPhiKiem() {
  const khung = {};
  const hang = HUONG_VE.map((d) => {
    const cot = []; // ô khác nhau của hàng này
    for (const [a, { khung: n }] of Object.entries(NGU_KIEM))
      (khung[`ngu_${a}`] ??= {})[d] = Array.from({ length: n }, (_, f) => {
        const k = tuTheNguKiem(a, f, d).kiemBay;
        if (!k) return null;
        const im = kiemVien(d, k);
        let c = cot.findIndex((x) => x.data.every((v, i) => v === im.data[i]));
        if (c < 0) c = cot.push(im) - 1;
        const { x, y } = choKiem(k, d);
        return truocMat(k, d) ? [c, x, y, 1] : [c, x, y];
      });
    return cot;
  });
  const gio = HUONG_VE.map((d) =>
    Array.from({ length: NGU_KIEM.bay.khung }, (_, f) =>
      vetKhi(O_GIO, O_GIO, O_GIO / 2, O_GIO - CHAN_GIO, d, f),
    ),
  );
  const kiem = xep(hang, O_KIEM / 2, O_KIEM / 2);
  const vet = xep(gio, O_GIO / 2, O_GIO - CHAN_GIO);
  return {
    kiem: kiem.to,
    gio: vet.to,
    bang: { huong: HUONG_VE, kiem: kiem.ta, gio: vet.ta, khung },
  };
}
/** Ba tệp của bộ này trong `avatar-v2-fx/`. */
export const TEP_PHI_KIEM = ["phi-kiem.png", "vet-gio.png", "phi-kiem.json"];
/** Mọi tệp: tên -> nội dung. */
export function tepPhiKiem() {
  const { kiem, gio, bang } = toPhiKiem();
  const noi = [kiem.toPNG(), gio.toPNG(), `${JSON.stringify(bang)}\n`];
  return Object.fromEntries(TEP_PHI_KIEM.map((t, i) => [t, noi[i]]));
}
export const DIR_PHI_KIEM = GOI_V2_VET;
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [ten, noi] of Object.entries(tepPhiKiem()))
    fs.writeFileSync(path.join(DIR_PHI_KIEM, ten), noi);
  // tên từng tệp phải có trong CREDITS.md: cùng danh sách với `goi-v2-du.mjs`
  const f = fileURLToPath(new URL("../../../CREDITS.md", import.meta.url));
  const ten = [GOI_V2, GOI_V2_VET].flatMap((d) => fs.readdirSync(d).sort()).map((t) => `\`${t}\``);
  fs.writeFileSync(f, replaceMarker(fs.readFileSync(f, "utf8"), "AUTO-AVATAR-V2-LIST", ten.join(", "))); // prettier-ignore
}
