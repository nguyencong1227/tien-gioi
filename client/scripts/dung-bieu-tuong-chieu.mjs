// Tờ BIỂU TƯỢNG riêng của từng chiêu (#3875, QUYET_DINH_M3 mục 150.3): sinh từ tờ hiệu ứng đã duyệt `client/public/assets/fx-hu/<id>.png`.
// Mỗi chiêu: lấy khung nhiều điểm đục nhất, cắt sát, hình dài thì xoay chéo (vật đứng `dung` thì giữ thẳng), thu vừa ô 48x48 nền trong suốt. Nền màu hệ và khung phẩm do
// `client/src/skill-icon.ts` vẽ, không nằm trong ảnh.
//
// Ra hai tệp: `client/public/assets/bieu-tuong/chieu.png` (một tờ) và `client/src/bieu-tuong-chieu.json` (`v` = băm của tờ, `cot` = số cột, `o` = cỡ ô, `id` = chiêu theo thứ tự ô).
// Thêm tờ `fx-hu` mới thì chạy lại là chiêu đó có biểu tượng; chiêu chưa có tờ giữ hình vẽ bằng mã.
//
// Chạy: `npm run bieu-tuong-chieu -w client` (`-- --check`: chỉ so, lệch thì thoát mã 1). Cùng đầu vào cho cùng tệp từng byte.
import { Buffer } from "node:buffer";
import console from "node:console";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { decodePNG, Surface } from "./avatar/surface.mjs";

const CLIENT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NGUON = path.join(CLIENT, "public/assets/fx-hu");
export const TEP_ANH = path.join(CLIENT, "public/assets/bieu-tuong/chieu.png");
export const TEP_MUC = path.join(CLIENT, "src/bieu-tuong-chieu.json");

export const O = 48;
export const COT = 12;
/** Lề trong suốt quanh hình trong ô: khung phẩm dày nhất không đè lên hình, ô này không lem sang ô kia. */
const LE = 2;
/** Dài gấp ngần này bề kia thì xoay chéo. */
export const TI_LE_DAI = 1.7;
/** Phần khối lượng ở mỗi mép được cắt bỏ: vài hạt bay lẻ không làm hình chính bé đi. */
const BO_MEP = 0.012;
/** Số mẫu mỗi chiều khi thu nhỏ một điểm ảnh. */
const MAU = 6;

/** Khung nhiều điểm đục nhất (bằng nhau thì khung sớm hơn). */
export function khungDucNhat(anh, w, h, soKhung) {
  let tot = 0;
  let nhieu = -1;
  for (let k = 0; k < soKhung; k++) {
    let n = 0;
    for (let y = 0; y < h; y++)
      for (let x = k * w; x < (k + 1) * w; x++) if (anh.data[(y * anh.w + x) * 4 + 3] >= 128) n++;
    if (n > nhieu) {
      nhieu = n;
      tot = k;
    }
  }
  return tot;
}

/** Khoảng [đầu, cuối) chứa phần giữa của `tong`, bỏ `BO_MEP` khối lượng ở mỗi đầu. */
function khoang(tong) {
  const het = tong.reduce((a, b) => a + b, 0);
  let dau = 0;
  let cuoi = tong.length;
  for (let s = tong[0]; dau < cuoi - 1 && s <= het * BO_MEP; s += tong[++dau]);
  for (let s = tong[cuoi - 1]; cuoi > dau + 1 && s <= het * BO_MEP; s += tong[--cuoi - 1]);
  return [dau, cuoi];
}

/** Một ô `O` x `O` từ khung `k` của dải. */
export function veO(anh, w, h, k, dung) {
  const a = (x, y) =>
    x >= 0 && y >= 0 && x < w && y < h ? anh.data[(y * anh.w + k * w + x) * 4 + 3] : 0;
  /** Hộp bao theo khối lượng của hình sau khi xoay (`cheo`): trả tâm và cỡ trong hệ đã xoay. */
  const hop = (cheo) => {
    const c = cheo ? Math.SQRT1_2 : 1;
    const s = cheo ? Math.SQRT1_2 : 0;
    const R = w + h;
    const [cot, hang] = [new Array(2 * R).fill(0), new Array(2 * R).fill(0)];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = a(x, y);
        if (!v) continue;
        // xoay ngược chiều kim đồng hồ 45 độ: hình chỉ sang phải thành chỉ lên góc phải
        cot[Math.floor((x + 0.5) * c + (y + 0.5) * s) + R] += v;
        hang[Math.floor(-(x + 0.5) * s + (y + 0.5) * c) + R] += v;
      }
    const [x0, x1] = khoang(cot);
    const [y0, y1] = khoang(hang);
    return { c, s, x0: x0 - R, y0: y0 - R, w: x1 - x0, h: y1 - y0 };
  };
  let b = hop(false);
  if (!dung && Math.max(b.w, b.h) > TI_LE_DAI * Math.min(b.w, b.h)) b = hop(true);
  const o = new Surface(O, O);
  const ti = Math.max(b.w, b.h) / (O - 2 * LE);
  const [mx, my] = [b.x0 + b.w / 2, b.y0 + b.h / 2];
  for (let y = LE; y < O - LE; y++)
    for (let x = LE; x < O - LE; x++) {
      let [r, g, bl, al] = [0, 0, 0, 0];
      for (let j = 0; j < MAU; j++)
        for (let i = 0; i < MAU; i++) {
          const u = (x + (i + 0.5) / MAU - O / 2) * ti + mx;
          const v = (y + (j + 0.5) / MAU - O / 2) * ti + my;
          const sx = Math.floor(u * b.c - v * b.s);
          const sy = Math.floor(u * b.s + v * b.c);
          const p = a(sx, sy);
          if (!p) continue;
          const q = (sy * anh.w + k * w + sx) * 4;
          r += anh.data[q] * p;
          g += anh.data[q + 1] * p;
          bl += anh.data[q + 2] * p;
          al += p;
        }
      if (!al) continue;
      const hex = (Math.round(r / al) << 16) | (Math.round(g / al) << 8) | Math.round(bl / al);
      o.set(x, y, hex, Math.round(al / (MAU * MAU)));
    }
  return o;
}

/** Độ sáng trung bình (0..255) của phần đục; hình dưới `TOI` gần như chìm vào nền tối của ô. */
const TOI = 62;
const VIEN_SANG = 0xc9bfe6;

/** Màu hệ, như `ELEMENT_COLOR` của `client/src/skill-bar.ts` (test canh): nền của ô do `skill-icon.ts` vẽ từ màu này. */
export const MAU_HE = {
  kim: 0xe0c25a,
  moc: 0x5fbf6a,
  thuy: 0x4a90e2,
  hoa: 0xe8573a,
  tho: 0xb8885a,
  bang: 0x8fd8f0,
  phong: 0x9fe3c2,
  loi: 0xc58cf2,
  am: 0x8a6fb0,
  none: 0xb9b3a6,
};
const sang = (r, g, b) => r * 0.299 + g * 0.587 + b * 0.114;
const sangHex = (m) => sang((m >> 16) & 255, (m >> 8) & 255, m & 255);
/** Phần màu hệ trong nền ô, như `phanNenHe` của `client/src/skill-icon.ts` (test canh). */
export const phanNenHe = (he) => (he === "tho" ? 0.1 : 0.28);
/** Độ sáng nền ô: màu hệ phủ trên nền #15120e. */
const nenHe = (he) =>
  phanNenHe(he) * sangHex(MAU_HE[he] ?? MAU_HE.none) + (1 - phanNenHe(he)) * sangHex(0x15120e);
/** Điểm lệch sáng với nền quá ngần này thì mắt tách được; dưới `RO_MIN` phần ô như vậy thì coi là chìm. */
const LECH = 40;
const RO_MIN = 0.065;

/** Phần của ô (0..1) đọc được trên nền màu hệ `he`. */
export function phanRo(o, he) {
  const nen = nenHe(he);
  let n = 0;
  for (let i = 0; i < o.data.length; i += 4) {
    const p = o.data[i + 3] / 255;
    if (Math.abs(sang(o.data[i], o.data[i + 1], o.data[i + 2]) - nen) * p > LECH) n++;
  }
  return n / (o.w * o.h);
}

/** Hình quá tối (chiêu hệ Ám...) hoặc chìm vào nền màu hệ `he` được thêm viền sáng 1 px NẰM DƯỚI hình; hình khác giữ nguyên. */
export function vienSang(o, he = "none") {
  let tong = 0;
  let het = 0;
  for (let i = 0; i < o.data.length; i += 4) {
    const p = o.data[i + 3];
    tong += sang(o.data[i], o.data[i + 1], o.data[i + 2]) * p;
    het += p;
  }
  if (!het || (tong / het >= TOI && phanRo(o, he) >= RO_MIN)) return o;
  const ra = new Surface(o.w, o.h);
  for (let y = 0; y < o.h; y++)
    for (let x = 0; x < o.w; x++) {
      const i = (y * o.w + x) * 4;
      const p = o.data[i + 3] / 255;
      let ke = 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const [u, v] = [x + dx, y + dy];
        if (u >= 0 && v >= 0 && u < o.w && v < o.h)
          ke = Math.max(ke, o.data[(v * o.w + u) * 4 + 3]);
      }
      const q = (ke / 255) * 0.75 * (1 - p); // phần viền lộ ra dưới hình
      if (p + q <= 0) continue;
      for (let c = 0; c < 3; c++)
        ra.data[i + c] = Math.round(
          (o.data[i + c] * p + ((VIEN_SANG >> (16 - 8 * c)) & 255) * q) / (p + q),
        );
      ra.data[i + 3] = Math.round((p + q) * 255);
    }
  return ra;
}

/** Gộp màu cả tờ về tối đa 255 màu (cắt trung vị trên RGBA, tất định) để ghi được PNG bảng màu: nhẹ hơn RGBA nhiều lần. */
export function gopMau(s, toiDa = 255) {
  const dem = new Map();
  for (let i = 0; i < s.data.length; i += 4) {
    if (s.data[i + 3] < 12)
      s.data.fill(0, i, i + 4); // gần như trong suốt: bỏ
    // năm bit cao mỗi kênh màu, bốn bit độ đục là đủ phân nhóm; màu thật cộng dồn để lấy trung bình
    else {
      const d = s.data;
      const k =
        (d[i] >> 3) | ((d[i + 1] >> 3) << 5) | ((d[i + 2] >> 3) << 10) | ((d[i + 3] >> 4) << 15);
      let e = dem.get(k);
      if (!e) dem.set(k, (e = { k, n: 0, t: [0, 0, 0, 0] }));
      e.n++;
      for (let c = 0; c < 4; c++) e.t[c] += d[i + c];
    }
  }
  const diem = [...dem.values()].sort((a, b) => a.k - b.k);
  for (const e of diem) e.m = e.t.map((v) => v / e.n);
  const danhGia = (ds) => {
    let [kenh, lech] = [0, -1];
    const n = ds.reduce((a, e) => a + e.n, 0);
    for (let c = 0; c < 4; c++) {
      const tb = ds.reduce((a, e) => a + e.m[c] * e.n, 0) / n;
      const v = ds.reduce((a, e) => a + (e.m[c] - tb) ** 2 * e.n, 0);
      if (v > lech) [kenh, lech] = [c, v];
    }
    return { ds, kenh, lech, n };
  };
  const nhom = diem.length ? [danhGia(diem)] : [];
  while (nhom.length < toiDa) {
    let j = -1;
    nhom.forEach((g, i) => {
      if (g.ds.length > 1 && (j < 0 || g.lech > nhom[j].lech)) j = i;
    });
    if (j < 0) break;
    const { ds, kenh, n } = nhom[j];
    ds.sort((a, b) => a.m[kenh] - b.m[kenh] || a.k - b.k);
    let cat = 1;
    for (let t = ds[0].n; cat < ds.length - 1 && t < n / 2; t += ds[cat++].n);
    nhom.splice(j, 1, danhGia(ds.slice(0, cat)), danhGia(ds.slice(cat)));
  }
  const mau = new Map();
  for (const { ds, n } of nhom) {
    const tb = [0, 1, 2, 3].map((c) => Math.round(ds.reduce((a, e) => a + e.t[c], 0) / n));
    for (const e of ds) mau.set(e.k, tb);
  }
  for (let i = 0; i < s.data.length; i += 4) {
    const d = s.data;
    if (!d[i + 3]) continue;
    const k =
      (d[i] >> 3) | ((d[i + 1] >> 3) << 5) | ((d[i + 2] >> 3) << 10) | ((d[i + 3] >> 4) << 15);
    d.set(mau.get(k), i);
  }
  return s;
}

/** Dựng cả tờ: `{ png, muc }` (`muc` = nội dung chữ của tệp chỉ mục). */
export function dung(nguon = NGUON) {
  const { sheets } = JSON.parse(fs.readFileSync(path.join(nguon, "manifest.json"), "utf8"));
  const id = Object.keys(sheets).sort();
  const to = new Surface(COT * O, Math.ceil(id.length / COT) * O);
  id.forEach((ten, i) => {
    const e = sheets[ten];
    const anh = decodePNG(fs.readFileSync(path.join(nguon, `${ten}.png`)));
    const k = khungDucNhat(anh, e.w, e.h, e.frames);
    const o = vienSang(veO(anh, e.w, e.h, k, e.dung === true), e.element);
    const [ox, oy] = [(i % COT) * O, Math.floor(i / COT) * O];
    for (let y = 0; y < O; y++)
      to.data.set(o.data.subarray(y * O * 4, (y + 1) * O * 4), ((oy + y) * to.w + ox) * 4);
  });
  const png = gopMau(to).toPNGBang();
  const v = crypto.createHash("sha256").update(png).digest("hex").slice(0, 8);
  return { png, muc: `${JSON.stringify({ v, cot: COT, o: O, id }, null, 2)}\n` };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { png, muc } = dung();
  if (process.argv.includes("--check")) {
    const lech = [
      [TEP_ANH, png],
      [TEP_MUC, Buffer.from(muc)],
    ].filter(([tep, moi]) => !fs.existsSync(tep) || !fs.readFileSync(tep).equals(moi));
    for (const [tep] of lech) console.error(`✗ ${path.relative(CLIENT, tep)} khác bản sinh lại`);
    if (lech.length) {
      console.error("Chạy: npm run bieu-tuong-chieu -w client");
      process.exit(1);
    }
    console.log("✓ Tờ biểu tượng chiêu khớp bản sinh lại.");
  } else {
    fs.mkdirSync(path.dirname(TEP_ANH), { recursive: true });
    fs.writeFileSync(TEP_ANH, png);
    fs.writeFileSync(TEP_MUC, muc);
    console.log(`✓ ${JSON.parse(muc).id.length} biểu tượng, ${(png.length / 1024).toFixed(1)} KB`);
  }
}
