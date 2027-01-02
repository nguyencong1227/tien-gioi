// NGỰ KIẾM (QUYET_DINH_M3 mục 138.6, thẻ NV-30 .. NV-36, đã duyệt bản U ở mục 144): đứng trên phi kiếm, có cất cánh và đáp xuống, đủ năm hướng vẽ (ba hướng trái là gương).
// Thân, áo, tóc dùng đúng khung 40x52 và các lớp đang có; PHI KIẾM là một hình riêng nằm dưới chân, nên đổi trang phục hay đổi kiếm không phải vẽ lại nhau.
// Trong gói v2 là nhóm tờ `ngu_kiem` (`NHOM` ở `goi-v2.mjs`), tên động tác thêm đầu `ngu_`. Tờ cho mọi món và chỗ phát ở client chưa có.
import { laCheo } from "./goc-cheo.mjs";
import { chanToi, nacToc } from "./khop.mjs";
import { Layer, lerp, RAMP } from "./layers.mjs";
import { pose } from "./rig.mjs";

/** Độ cao lưỡi kiếm khi bay (px trên bóng dưới đất). */
export const CAO_BAY = 24;
/** Các đoạn: số khung, thời lượng mỗi khung (ms), lặp. */
export const NGU_KIEM = {
  cat_canh: { ten: "cất cánh", khung: 12, ms: 80, lap: false, nhay: 5, dung: 6 },
  bay: { ten: "bay", khung: 8, ms: 90, lap: true },
  lo_lung: { ten: "lơ lửng tại chỗ", khung: 6, ms: 190, lap: true },
  dap: { ten: "đáp xuống", khung: 10, ms: 75, lap: false, roi: 4, cham: 5 },
};

/**
 * Một khung chốt. `L` / `R` = tay [trước-sau, dang, gập, cẳng tay dang]; `c` = [chân phải ra trước, chân trái ra trước, hông cao] (đơn vị = chiều dài đùi);
 * `cao` = bàn chân cách đất (px); `k` = phi kiếm {toi: ra trước, ben: sang phải nhân vật, cao, to: tỉ lệ, ngua: mũi hếch (radian)}; `cam` = kiếm còn trong tay [góc, dang].
 */
// prettier-ignore
const CHOT = {
  cat_canh: [
    // tay kiếm đưa lên, tay kia bắt kiếm quyết trước ngực
    { lean: 1, L: [30, -8, 84], R: [34, 12, 40], c: [0.1, -0.1, 1.9], cam: [120, 14] },
    { lean: -5, L: [44, -12, 88], R: [112, 18, 20], c: [0.2, -0.2, 1.84], cam: [176, 12], toc: [-1, 1], vat: [0, 1] },
    // phóng kiếm: kiếm rời tay, lớn dần rồi lượn xuống dưới chân
    { lean: 9, L: [40, -12, 88], R: [84, 10, 0], c: [0.5, -0.42, 1.76], k: { toi: 9, ben: 9, cao: 27, to: 0.62, ngua: 1.15 }, toc: [2, -1], vat: [2, -1] },
    { lean: 6, L: [44, -14, 90], R: [56, 16, 6], c: [0.42, -0.36, 1.72], k: { toi: 9, ben: 9, cao: 15, to: 0.76, ngua: 0.3 }, toc: [2, 1], vat: [2, 1] },
    { lean: 17, L: [-22, 24, 20], R: [-22, 24, 20], c: [0.34, -0.3, 1.36], k: { toi: 4, ben: 1, cao: 3, to: 0.94, ngua: -0.06 }, toc: [1, 1], vat: [1, 1] },
    // nhảy lên: gối co, tay hất
    { lean: 5, L: [30, 52, 20], R: [30, 52, 20], c: [0.5, 0.05, 1.42], cao: 11, k: { cao: 1, to: 1, ngua: 0 }, toc: [-2, -1], vat: [0, -1, 2] },
    // đặt chân lên lưỡi: khuỵu, lưỡi lún nhẹ
    { lean: 15, L: [14, 58, 12], R: [-14, 52, 12], c: [0.46, -0.46, 1.36], cao: 3, k: { cao: 3, to: 1, ngua: -0.06 }, toc: [1, 1], vat: [1, 1, 2] },
    { lean: 12, L: [12, 62, 8], R: [-16, 58, 8], c: [0.46, -0.46, 1.42], cao: 6, k: { cao: 6, to: 1, ngua: 0.1 }, toc: [1, -1], vat: [1, -1, 1] },
    { lean: 9, L: [22, 44, 26], R: [-22, 44, 8], c: [0.46, -0.46, 1.56], cao: 12, k: { cao: 12, to: 1, ngua: 0.16 }, toc: [0, 1], vat: [1, 1] },
    { lean: 5, L: [38, 12, 62], R: [-28, 26, 4], c: [0.46, -0.46, 1.7], cao: 19, k: { cao: 19, to: 1, ngua: 0.14 }, toc: [1, -1], vat: [1, -1] },
    { lean: 1, L: [44, -10, 84], R: [-30, 14, 0, -24], c: [0.46, -0.46, 1.82], cao: 26, k: { cao: 26, to: 1, ngua: 0.05 }, toc: [1, 1], vat: [1, 1] },
    { lean: 0, L: [44, -14, 88], R: [-30, 12, 0, -34], c: [0.46, -0.46, 1.84], cao: 25, k: { cao: 25, to: 1, ngua: 0 }, toc: [1, 0], vat: [1, 0] },
  ],
  dap: [
    // ghìm lại: người ngả sau, mũi kiếm hếch
    { lean: -9, L: [36, 40, 30], R: [-10, 44, 14], c: [0.5, -0.42, 1.74], cao: 22, k: { cao: 22, to: 1, ngua: 0.2 }, toc: [-1, 1], vat: [0, 1, 1] },
    { lean: 2, L: [14, 58, 12], R: [-8, 54, 12], c: [0.46, -0.46, 1.64], cao: 16, k: { cao: 16, to: 1, ngua: 0.08 }, toc: [0, -1], vat: [0, -1, 2] },
    { lean: 8, L: [10, 62, 10], R: [-10, 58, 10], c: [0.46, -0.46, 1.54], cao: 9, k: { cao: 9, to: 1, ngua: 0 }, toc: [0, 1], vat: [0, 1, 2] },
    { lean: 15, L: [-10, 46, 16], R: [-16, 46, 16], c: [0.46, -0.46, 1.38], cao: 4, k: { cao: 4, to: 1, ngua: 0 }, toc: [1, -1], vat: [1, -1, 1] },
    // bước khỏi lưỡi kiếm
    { lean: 3, L: [24, 54, 16], R: [20, 54, 16], c: [0.44, -0.1, 1.54], cao: 9, k: { toi: 2, cao: 3, to: 0.96, ngua: 0.1 }, toc: [-2, 1], vat: [0, 1, 2] },
    // chạm đất khuỵu gối; kiếm vọt lên, nhỏ dần rồi về tay
    { lean: 24, L: [-14, 44, 16], R: [-18, 44, 16], c: [0.44, -0.34, 1.3], k: { toi: 9, ben: 9, cao: 15, to: 0.76, ngua: 0.6 }, toc: [2, 1], vat: [2, 1, 2] },
    { lean: 9, L: [-4, 26, 18], R: [88, 16, 4], c: [0.36, -0.3, 1.66], k: { toi: 9, ben: 8, cao: 29, to: 0.62, ngua: 1.15 }, toc: [1, -1], vat: [1, -1] },
    { lean: -3, L: [2, 14, 14], R: [112, 18, 18], c: [0.24, -0.2, 1.84], cam: [176, 12], toc: [-1, 1], vat: [0, 1] },
    { lean: 1, L: [4, 9, 12], R: [30, 14, 26], c: [0.12, -0.1, 1.92], cam: [60, 14], toc: [1, 0], vat: [1, 0] },
    { lean: 0, L: [3, 7, 8], R: [3, 9, 10], c: [0, 0, 1.96], cam: [-14, 12] },
  ],
};
/** Bay tới: người đổ trước, tay kiếm quyết chỉ đường, tay kia thả sau; lưỡi dập dềnh, thân nhún theo trễ nửa nhịp. */
function bay(f) {
  const t = (2 * Math.PI * f) / NGU_KIEM.bay.khung;
  const song = Math.sin(t);
  const tre = Math.sin(t - 0.9);
  const cao = CAO_BAY + Math.round(song * 1.4);
  return {
    lean: 18 + tre * 1.5,
    L: [66 + tre * 3, 0, 14 - tre * 3],
    R: [-48 + tre * 5, 18, -4],
    c: [0.52, -0.5, 1.68 - 0.06 * tre],
    cao,
    k: { cao, to: 1, ngua: 0.03 * Math.cos(t) },
    toc: [2.6 + Math.sin(t * 2 - 0.5) * 1.9, Math.sin(t - 1.2) * 3.2],
    vat: [6.5 + Math.sin(t * 2) * 3.5, Math.sin(t - 0.8) * 3.4, 2 + Math.cos(t * 2) * 1.4],
  };
}
/** Lơ lửng: đứng thẳng, tay bắt quyết trước ngực, tay kia chắp sau lưng. */
function loLung(f) {
  const t = (2 * Math.PI * f) / NGU_KIEM.lo_lung.khung;
  const tre = Math.sin(t - 0.9);
  const cao = CAO_BAY + Math.round(Math.sin(t) * 1.4);
  return {
    lean: tre * 0.8,
    L: [44, -14, 88 + tre * 2],
    R: [-30 + tre * 2, 12, 0, -34],
    c: [0.46, -0.46, 1.84 - 0.03 * tre],
    cao,
    k: { cao, to: 1, ngua: 0 },
    toc: [1 + tre, tre * 1.4],
    vat: [1 + tre * 0.8, tre * 1.3],
    tho: 0.6 + tre * 0.5,
  };
}
const chotCua = (a, f) => (a === "bay" ? bay(f) : a === "lo_lung" ? loLung(f) : CHOT[a][f]);

/**
 * Tư thế khung `f` của đoạn `a` nhìn từ `dir`, cùng dạng với `tuThe` của `dong-tac.mjs`. Thêm `kiemBay` (phi kiếm, `null` = chưa có / đã về tay) và `tayKhong` (không vẽ kiếm trong tay).
 */
export function tuTheNguKiem(a, f, dir) {
  const h = dir === "left" ? "right" : dir;
  const K = chotCua(a, f);
  const tay = ([g, s, e, s2]) => ({ a: g, s, e, s2: s2 ?? s * 0.7 });
  const p = pose("idle", 0);
  const ngang = h === "right" || laCheo(h);
  const [sau, ben, xoe = 0] = K.vat ?? [0, 0];
  const toc = K.toc ?? [0, 0];
  Object.assign(p, {
    lean: K.lean,
    breath: K.tho ?? 0,
    dau: 0.3,
    armL: tay(K.L),
    armR: tay(K.R),
    legR: chanToi(K.c[0], K.c[2]),
    legL: chanToi(K.c[1], K.c[2]),
    wp: { a: K.cam?.[0] ?? 0, s: K.cam?.[1] ?? 0 },
    hair: nacToc(ngang ? toc[0] : toc[1] * (h === "down" ? -1 : 1)),
    vat: { sau, lac: ben, xoe },
    nep: ben * 0.04,
    phu: true,
    gau: 3,
    goi: 1,
    tayKhong: !K.cam,
    doi: { x: 0, y: 0, cao: Math.round(K.cao ?? 0) },
    kiemBay: K.k ? { toi: 0, ben: 0, ...K.k } : null,
  });
  // chéo lên, kiếm chếch ra ngoài thì lưỡi bị khung cắt: dựng thẳng lên (giơ kiếm) hoặc buông thẳng xuống (thu kiếm)
  if (h === "up_right" && ((a === "cat_canh" && f === 0) || (a === "dap" && f === 8)))
    p.kiem = { ang: f ? 2 : 6, z: "front" };
  return p;
}

/** Trục của phi kiếm trên màn hình theo hướng: `t` = mũi kiếm (phía trước), `s` = bên phải nhân vật. Mặt đất nhìn chếch nên chiều dọc ngắn lại. */
const TRUC = {
  down: { t: [0, 0.8], s: [-1, 0] },
  up: { t: [0, -0.8], s: [1, 0] },
  right: { t: [1, 0], s: [0, 0.55] },
  down_right: { t: [0.76, 0.42], s: [-0.66, 0.4] },
  up_right: { t: [0.76, -0.42], s: [0.66, 0.4] },
};
/** Chỗ phi kiếm lệch khỏi chỗ đứng (px màn hình), tính cả độ cao. */
export function choKiem(k, dir) {
  const { t, s } = TRUC[dir];
  return {
    x: Math.round(t[0] * k.toi + s[0] * k.ben),
    y: Math.round(t[1] * k.toi + s[1] * k.ben - k.cao),
  };
}
const MUI = 24;
const CHUOI = -11;
/** Nửa bề rộng lưỡi tại `t` (gốc -11, mũi 24): hơi thắt giữa, mũi thon. */
function nuaLuoi(t) {
  if (t < CHUOI || t > MUI) return 0;
  const v = (t - CHUOI) / (MUI - CHUOI);
  return v < 0.72
    ? lerp(3.9, 3.4, Math.sin(v * Math.PI))
    : 3.7 * Math.sqrt(Math.max(0, (1 - v) / 0.28));
}
/**
 * Hình PHI KIẾM nhìn từ `dir`: ô vuông cạnh `O_KIEM`, chỗ đứng ở giữa ô. Dải màu như lớp vũ khí (chính = màu kiếm, phụ = màu độ hiếm) nên nhuộm theo kiếm đang đeo.
 * `to` = tỉ lệ, `ngua` = mũi hếch lên (radian, pi / 2 = dựng đứng).
 */
export const O_KIEM = 64;
export function phiKiem(dir, { to = 1, ngua = 0 } = {}) {
  const L = new Layer(O_KIEM, O_KIEM);
  const o = O_KIEM / 2;
  const { t: T, s: B } = TRUC[dir];
  const [c, n] = [Math.cos(ngua), Math.sin(ngua)];
  let [tx, ty] = [T[0] * c * to, (T[1] * c - n) * to];
  let [sx, sy] = [B[0] * to, B[1] * to];
  // mũi kiếm chĩa gần thẳng vào người xem thì hình co thành một cục: giữ chiều dài ít nhất 0,6
  const dai = Math.hypot(tx, ty);
  const gian = Math.max(1, (0.6 * to) / dai);
  [tx, ty] = [tx * gian, ty * gian];
  // kiếm đang lượn (dựng lên) thì xoay mặt lưỡi về phía người xem cho khỏi mỏng thành một nét
  const mat = ngua > 0.25 ? 0.95 : 0.5;
  if (Math.abs(tx * sy - ty * sx) / (dai * gian) < mat * to)
    [sx, sy] = [(-ty / dai) * mat * to, (tx / dai) * mat * to];
  const D = tx * sy - ty * sx;
  const day = Math.max(1, Math.round(2 * to)); // bề dày lưỡi: mặt bên tối ở phía dưới
  for (let y = 0; y < O_KIEM; y++)
    for (let x = 0; x < O_KIEM; x++)
      for (let lop = day; lop >= 0; lop--) {
        const [px, py] = [x + 0.5 - o, y + 0.5 - o - lop];
        const t = (px * sy - py * sx) / D;
        const s = (tx * py - ty * px) / D;
        const as = Math.abs(s);
        const sang = lop ? 2 : 1;
        let ramp = -1;
        let tone = sang;
        if (t >= CHUOI && t <= MUI && as <= nuaLuoi(t)) {
          ramp = RAMP.STEEL;
          // sống kiếm và cổ kiếm mang màu của thanh kiếm
          if (!lop) tone = s * (B[0] + B[1]) < 0 ? 0 : 1;
          if (as < 0.95 && t < MUI - 6) ramp = RAMP.MAIN;
          if (t < CHUOI + 3) ramp = RAMP.SUB;
        } else if (t >= CHUOI - 3 && t < CHUOI && as <= 6 - Math.abs(t - CHUOI + 1.5) * 0.6)
          ramp = RAMP.GOLD;
        else if (t >= CHUOI - 9 && t < CHUOI - 3 && as <= 1.7) ramp = RAMP.GRIP;
        else if (t >= CHUOI - 11.5 && t < CHUOI - 9 && as <= 2.4) ramp = RAMP.GOLD;
        if (ramp >= 0) L.put(x, y, ramp, tone, 40, lop ? 0 : 1);
      }
  return L.finish();
}
