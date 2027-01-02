// Đồ và mốc cảnh của Hồ Lâm Hải mở rộng (QUYET_DINH_M3 mục 131, 144; thẻ KC-63): mỗi khu mới một nhóm để nhìn là biết đang ở đâu.
// Cùng quy ước với `do-am-suong.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Bản mẫu, chưa vào game. Không có chữ trên hình.
import { bam } from "../canh-quan/net.mjs";
import { MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, maiVo, vien } from "../ky-canh/net-chung.mjs";
import { DA, DAT, DONG, GO, LA, VAI, cotDa, da, daLo, dayLeo, go, goDat, reu, vui, xuong } from "./net-canh.mjs"; // prettier-ignore
import { chon, den, O } from "./nha-vung.mjs";

const { abs, atan2, ceil, cos, floor, hypot, max, min, PI, round, sin } = Math;
const PHONG = [0x4e1620, 0x86222a, 0xbe3c2c, 0xe0682e, 0xf29c44, 0xffcf78];
const LONG_CAO = [0x8a3c1c, 0xc4642a, 0xe8904a, 0xfad0a0, 0xfff4e4];
const DO_CUOI = [0x560f1c, 0x8c1c28, 0xc43034, 0xe8604c, 0xffa488];
const NGOI = [0x23272e, 0x343a42, 0x4b535c, 0x68727a, 0x8a949a];
const SON = [0x3c1a1a, 0x662a26, 0x8c3e32, 0xac5c46, 0xc88468];
const VOI = [0x7c7466, 0xa39a86, 0xc6bda6, 0xe2dac4];
const TRANG = [0x9fb4c4, 0xcfdfe6, 0xf2f8f4, 0xffffff];
/** Lửa hồ: lục lam nhạt, khác hẳn đèn người. */
const HO_HOA = [0x2c7a84, 0x5cc4bc, 0xb4f4dc, 0xf6fff4];

const ong = (t, ds, mau, day = 4) => t.khoi(ds.slice(1).map((b, i) => [...ds[i], ...b]), mau, { day }); // prettier-ignore
const lang =
  (R, a = 0.4, b = 3.4) =>
  (_p, _q, s) =>
    chon(R, a + s * b);
/** Quầng sáng mềm quanh (x, y), vẽ sau viền, không đè lên hình. */
const quang = (t, x, y, r, mau, dam = 0.45) => {
  for (let b = -r; b <= r; b++)
    for (let a = -r; a <= r; a++) {
      const k = hypot(a, b) / r;
      if (k < 1 && !t.dac(round(x + a), round(y + b)))
        t.phu(x + a, y + b, mau, (1 - k) ** 1.4 * dam);
    }
};
/** Ngọn lửa hồ cao `c`, chân ở (x, y). */
const hoHoa = (t, x, y, c) => {
  for (let q = 0; q < c; q++) {
    const k = q / c;
    const r = (1 - k) ** 0.7 * c * 0.34 * (k < 0.15 ? 0.75 : 1);
    const lac = sin(k * 4) * k * 1.6;
    for (let p = -ceil(r); p <= r; p++) if (abs(p) <= r + 0.3) t.px(round(x + p + lac), y - q, HO_HOA[abs(p) < r * 0.4 && k < 0.6 ? 3 : abs(p) < r * 0.75 ? 2 : 1]); // prettier-ignore
  }
};
/** Cái đuôi cáo: ống phồng giữa, chóp trắng. */
const duoi = (t, ds, R = LONG_CAO) => {
  const n = ds.length - 1;
  const [cx, cy] = ds[n];
  ong(t, ds, (p, q, s) => chon(hypot(p - cx, q - cy) < ds[n - 1][2] * 1.5 ? [R[3], R[4], R[4]] : R, 0.3 + s * 3.2), 4); // prettier-ignore
};
/** Mặt nạ cáo, tâm (x, y), nửa rộng `r`; `k` chọn nét vẽ. */
const matNa = (t, x, y, r, k = 0) => {
  const [nen, net] = [[TRANG, DO_CUOI[2]], [LONG_CAO, 0xfff4e4], [[0x2a2434, 0x40384c, 0x5c526a, 0x7c7088], 0xf0a83c], [[0xa8405c, 0xd06a80, 0xf0a0a8, 0xfcd4d0], 0xffffff]][k % 4]; // prettier-ignore
  for (const n of [-1, 1]) t.da([[x + n * r, y - r * 0.2], [x + n * r * 0.95, y - r * 1.5], [x + n * r * 0.15, y - r * 0.75]], nen[n < 0 ? 2 : 1]); // prettier-ignore
  for (let b = -ceil(r * 0.8); b <= r * 1.2; b++) {
    const w = b < 0 ? r : r * (1 - (b / (r * 1.25)) ** 1.3);
    for (let a = -floor(w); a <= w; a++) t.px(round(x + a), round(y + b), chon(nen, 2.9 - (a / r + 1) * 0.7 - max(0, b) * 0.06)); // prettier-ignore
  }
  for (const n of [-1, 1]) {
    t.px(round(x + n * r * 0.45), round(y), MUC);
    if (r > 4) t.px(round(x + n * r * 0.7), round(y - 1), MUC);
    t.px(round(x + n * r * 0.75), round(y + r * 0.4), net);
  }
  t.px(round(x), round(y - r * 0.55), net);
  t.px(round(x), round(y + r * 0.85), MUC);
};
/** Lá phong rải quanh chân, từ `x0` tới `x1`. */
const raiLa = (t, x0, x1, y, hat, day = 0.5) => {
  for (let p = x0; p <= x1; p++) for (let q = -2; q <= 2; q++) if (bam(p, q + 9, hat) < day * (1 - abs(q) / 4)) t.px(p, y + q, PHONG[1 + floor(bam(p, q, hat + 3) * 4)]); // prettier-ignore
};

// ------------------------------------------------------------------ RỪNG PHONG LỬA
/** Phong mẹ: thân hai người ôm, hốc gốc có đôi mắt nhìn ra, dây bện đỏ treo mặt nạ, tán ba tầng cháy rực. */
export function phongMe() {
  const t = to(176, 158);
  const [x, y] = [88, t.h - 8];
  t.tan([[x - 42, 50, 32, 20], [x + 44, 48, 33, 20], [x, 30, 42, 22]], PHONG, { hat: 4, la: 3, sangThem: -0.16 }); // prettier-ignore
  const vo = (p, q, s) => chon(GO, 0.4 + s * 3.9 - ((p * 3 + floor(q / 4) + floor(sin(q * 0.16) * 2) + 90) % 9 < 2 ? 1.1 : 0)); // prettier-ignore
  for (const [a, r] of [[-38, 4], [-22, 6], [24, 6], [40, 4]]) ong(t, [[x + a * 0.3, y - 22, 9], [x + a * 0.7, y - 8, r], [x + a, y - 1, r * 0.5]], vo, 5); // prettier-ignore
  ong(
    t,
    [
      [x, y - 15, 17],
      [x - 2, y - 30, 15],
      [x + 1, y - 58, 12.5],
      [x, y - 78, 10],
    ],
    vo,
    9,
  );
  ong(
    t,
    [
      [x - 2, y - 58, 8],
      [x - 24, y - 76, 5.4],
      [x - 46, y - 88, 3.2],
    ],
    vo,
    5,
  );
  ong(
    t,
    [
      [x + 2, y - 62, 7.4],
      [x + 26, y - 78, 5],
      [x + 50, y - 90, 3],
    ],
    vo,
    5,
  );
  // hốc cáo ở gốc
  t.da(
    [
      [x - 10, y - 2],
      [x - 11, y - 15],
      [x - 5, y - 24],
      [x + 3, y - 25],
      [x + 9, y - 16],
      [x + 9, y - 2],
    ],
    MUC,
  );
  t.net(
    [
      [x - 12, y - 4],
      [x - 12, y - 16],
      [x - 5, y - 26],
      [x + 4, y - 27],
      [x + 11, y - 16],
      [x + 10, y - 4],
    ],
    GO[4],
  );
  for (const n of [-1, 1]) { t.px(x - 1 + n * 3, y - 11, 0xffe08a); t.px(x - 1 + n * 4, y - 12, 0xf0a83c); } // prettier-ignore
  t.tan([[x - 54, 62, 27, 14], [x + 56, 60, 28, 14], [x, 62, 26, 15], [x - 24, 50, 32, 17], [x + 24, 48, 33, 17], [x, 26, 36, 18]], PHONG, { hat: 9, la: 3 }); // prettier-ignore
  // dây bện đỏ và mặt nạ treo
  t.khoi([[x - 14, y - 40, 2.2, x + 14, y - 37, 2.2]], (p, _q, s) => chon(DO_CUOI, (p % 5 < 2 ? 0.2 : 1.2) + s * 2.6), { day: 2 }); // prettier-ignore
  for (const [a, d, k] of [
    [-9, 9, 0],
    [1, 13, 1],
    [10, 8, 2],
  ]) {
    t.net(
      [
        [x + a, y - 38],
        [x + a, y - 38 + d - 4],
      ],
      DO_CUOI[1],
    );
    matNa(t, x + a, y - 38 + d, 4, k);
  }
  for (const [a, b, d] of [
    [-40, 74, 15],
    [38, 73, 19],
  ]) {
    t.net(
      [
        [x + a, b - 14],
        [x + a, b + d],
      ],
      DO_CUOI[2],
    );
    den(t, x + a, b + d);
  }
  raiLa(t, x - 60, x + 60, y, 5, 0.6);
  for (const [a, r] of [[-34, 4], [-20, 3], [17, 3.4], [33, 4.4]]) t.khoi([[x + a - 4, y - 1, r, x + a + 4, y, r * 0.8]], (p, q, s) => chon(PHONG, 0.4 + s * 3 + (bam(p >> 1, q >> 1, 7) - 0.5) * 2.4), { day: 4 }); // prettier-ignore
  return vien(t, MUC);
}

/** Đống lá phong: 1 = đống trơn, 2 = lòi chóp đuôi cáo, 3 = lòi đôi tai và mắt. */
export function dongLa(hat = 1) {
  const t = to(46, 36);
  const y = t.h - 5;
  if (hat === 2)
    duoi(t, [
      [27, y - 7, 3],
      [34, y - 14, 4.4],
      [37, y - 21, 3.8],
      [34, y - 27, 1.4],
    ]);
  if (hat === 3) {
    t.khoi([[22, y - 13, 7.5]], lang(LONG_CAO, 0.6, 2.4), { day: 5 });
    for (const n of [-1, 1]) t.da([[22 + n * 7, y - 15], [22 + n * 7, y - 26], [22 + n * 1, y - 19]], LONG_CAO[n < 0 ? 2 : 1]); // prettier-ignore
  }
  t.khoi([[12, y - 3, 6, 32, y - 3, 6], [22, y - (hat === 3 ? 5 : 9), hat === 3 ? 6 : 8]], (p, q, s) => chon(PHONG, 0.2 + s * 3.6 + (bam(p >> 1, q >> 1, hat) - 0.5) * 2.4), { day: 7 }); // prettier-ignore
  if (hat === 3) for (const n of [-1, 1]) { t.px(22 + n * 3, y - 14, MUC); t.px(22 + n * 4, y - 14, 0xffe08a); } // prettier-ignore
  raiLa(t, 3, 42, y + 1, hat, 0.5);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ HỒ NGUYỆT ẢNH
/** Lòng trống của cổng trăng (ô). */
export const LONG_TRANG = 4;
/** Cổng trăng ở gò giữa hồ: vòng đá tròn đi xuyên qua, mái ngói nhỏ, hai bên tường lửng; đá khảm trăng khuyết trên đỉnh. */
export function congTrang() {
  const t = to(120, 112);
  const [cx, y] = [60, t.h - 4];
  const tam = y - 37;
  for (let q = y - 80; q <= y; q++)
    for (let p = 6; p <= 114; p++) {
      const r = hypot(p + 0.5 - cx, q - tam);
      const cach = abs(p + 0.5 - cx);
      if (r < 37 || (q > tam && cach < 33)) continue;
      const vong = r < 43;
      if (!vong && !(cach < 53 && q > y - 34) && !(cach < 47 && q > y - 76)) continue;
      if (vong) {
        const goc = ((atan2(q - tam, p - cx) + PI) / PI) * 12;
        t.px(
          p,
          q,
          chon(DA, (r < 38 || goc % 1 < 0.1 ? 0.9 : r > 41.6 ? 4.6 : 3.6) - (p > cx ? 0.9 : 0)),
        );
      } else {
        const gach = q % 6 === 0 || (p + (floor(q / 6) % 2) * 6) % 12 === 0;
        const nut = bam(p >> 3, q >> 3, 12) > 0.86;
        t.px(p, q, nut ? chon(DA, 1.6 + bam(p, q, 2)) : chon(VOI, gach ? 1 : 2.5 - (p > cx ? 0.6 : 0) + (bam(p >> 1, q >> 1, 3) - 0.5) * 0.7)); // prettier-ignore
      }
    }
  // gờ tường lửng và mái nhỏ
  for (const n of [-1, 1]) hop(t, cx + n * 50 - 7, y - 37, cx + n * 50 + 7, y - 34, (_p, q) => NGOI[q === y - 37 ? 4 : q === y - 34 ? 0 : 2]); // prettier-ignore
  maiVo(
    t,
    { NGOI, DONG: [DONG[0], DONG[0], DONG[1], DONG[2], DONG[3]] },
    cx,
    54,
    y - 76,
    y - 94,
    7,
    15,
    0.12,
    5,
  );
  hop(t, cx - 16, y - 97, cx + 16, y - 94, (_p, q) => NGOI[q === y - 97 ? 4 : 1]);
  for (const n of [-1, 1]) duoi(t, [[cx + n * 15, y - 95, 2.4], [cx + n * 20, y - 100, 2.4], [cx + n * 19, y - 105, 1]], [DA[1], DA[2], DA[3], DA[4], DA[5]]); // prettier-ignore
  // trăng khuyết khảm
  for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) if (hypot(a, b) < 6.2 && hypot(a - 2.6, b - 1.6) > 4.8) t.px(cx + a, y - 84 + b, TRANG[a < 0 ? 3 : 2]); // prettier-ignore
  for (const [a, b, d] of [
    [14, y - 74, 26],
    [103, y - 72, 18],
    [24, y - 72, 14],
  ])
    dayLeo(t, a, b, d);
  daLo(t, [[10, 3.4], [110, 3]], y); // prettier-ignore
  reu(t, 4, 0.22);
  const v = vien(t, MUC);
  quang(v, cx, y - 84, 15, 0xe8f6ff, 0.35);
  return v;
}

/** Trụ đầu cầu: cáo đá ngồi chầu, ngậm viên ngọc sáng. `hat` chẵn quay mặt sang trái. */
export function caoCau(hat = 1) {
  const t = to(40, 62);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 19.5 + n * a;
  const y = t.h - 4;
  hop(t, 5, y - 5, 34, y, (p, q) => DA[q === y - 5 ? 5 : p % 10 === 0 ? 1 : p < 19 ? 3 : 2]);
  hop(t, 8, y - 15, 31, y - 6, (p, q) => chon(DA, (q === y - 15 ? 4.6 : p < 12 ? 3.4 : p > 27 ? 1.4 : 2.5) - (bam(p >> 1, q >> 1, hat) > 0.85 ? 1 : 0))); // prettier-ignore
  const d = [DA[1], DA[2], DA[3], DA[4], DA[5]];
  duoi(
    t,
    [
      [X(-6), y - 18, 3.4],
      [X(-13), y - 26, 4],
      [X(-13), y - 36, 3.6],
      [X(-9), y - 43, 1.4],
    ],
    d,
  );
  t.khoi(
    [
      [X(-3), y - 20, 6.4, X(1), y - 31, 5],
      [X(3), y - 31, 4, X(5), y - 18, 2.6],
    ],
    da,
    { day: 6 },
  ); // mình, chân trước
  t.khoi([[X(3), y - 39, 5.6, X(9), y - 37, 2.6]], da, { day: 5 });
  for (const a of [0, 5])
    t.da(
      [
        [X(a - 2), y - 42],
        [X(a - 1), y - 51],
        [X(a + 3), y - 43],
      ],
      DA[a ? 4 : 3],
    );
  t.px(X(6), y - 39, MUC);
  t.px(X(7), y - 39, MUC);
  t.khoi([[X(12), y - 35, 2.7]], (_p, _q, s) => chon(HO_HOA, 0.8 + s * 2.6), { day: 2 });
  reu(t, hat, 0.4);
  const v = vien(t, MUC);
  quang(v, X(12), y - 35, 10, HO_HOA[2], 0.5);
  return v;
}

/** Cọc cầu: trụ đá thấp đầu búp sen, nối nhau bằng xích khi đặt liền. */
export function cocCau(hat = 1) {
  const t = to(20, 34);
  const y = t.h - 4;
  const ng = hat % 2 ? 0 : 1.6;
  hop(t, 4, y - 3, 15, y, (p, q) => DA[q === y - 3 ? 4 : p < 10 ? 3 : 1]);
  ong(
    t,
    [
      [9.5, y - 4, 3.8],
      [9.5 + ng, y - 17, 3.2],
    ],
    da,
    4,
  );
  t.khoi([[9.5 + ng, y - 20, 4.2, 9.5 + ng, y - 24, 1.6]], (p, q, s) => chon(DA, 1 + s * 4 - (abs(p - 9.5 - ng) % 3 < 1 ? 0.9 : 0)), { day: 4 }); // prettier-ignore
  if (hat === 2)
    t.net(
      [
        [13, y - 15],
        [15, y - 9],
        [14, y - 4],
      ],
      DONG[1],
    );
  reu(t, hat + 2, 0.5);
  return vien(t, MUC);
}

/** Lan can cầu 3 ô đi ngang: trụ đầu búp sen hai đầu, hai tấm đá khoét trăng khuyết; `hat` 2 mất một tấm. Đặt liền nhau thì trụ trùng trụ. */
export function lanCan(hat = 1) {
  const t = to(3 * O + 8, 30);
  const y = t.h - 4;
  const X = [3.5, 27.5, 51.5];
  hop(t, 2, y - 3, 53, y, (p, q) => DA[q === y - 3 ? 4 : p % 12 === 0 ? 1 : 2]);
  for (const i of [0, 1]) {
    const gay = hat === 2 && i === 1;
    for (let p = X[i] + 1.5; p < X[i + 1]; p++) {
      const d = gay ? 4 + max(0, 7 - (p - X[i])) + bam(p >> 1, 3, 5) * 3 : 15;
      for (let q = ceil(y - 3 - d); q < y - 3; q++) {
        const [a, b] = [p - (X[i] + X[i + 1]) / 2, q - (y - 9)];
        const khoet = !gay && hypot(a, b) < 4.4 && hypot(a - 2, b - 1) > 3.2;
        t.px(
          round(p),
          q,
          khoet
            ? MUC
            : chon(
                DA,
                q < y - 16 ? 5 : q < y - 14 ? 1.2 : 3 + (bam(p >> 1, q >> 1, i) - 0.5) * 0.8,
              ),
        );
      }
    }
  }
  for (const x of X) {
    hop(t, round(x) - 2, y - 19, round(x) + 2, y, (p, q) =>
      chon(DA, 3.9 - (p - x + 2) * 0.55 - (q === y - 16 ? 1.5 : 0)),
    );
    t.khoi([[x, y - 21, 2.8, x, y - 24, 0.8]], da, { day: 3 });
  }
  reu(t, hat + 3, 0.3);
  return vien(t, MUC);
}

/** Cụm súng trắng nở đêm trên mặt nước: lá tròn khía, hoa trắng, một hoa phát sáng. */
export function sungTrang(hat = 1) {
  const t = to(56, 30);
  const DS = [[[14, 17, 9], [32, 12, 8], [42, 20, 9], [25, 23, 7]], [[12, 14, 8], [27, 20, 10], [44, 14, 8]], [[18, 13, 9], [36, 20, 11], [16, 23, 6]]][(hat - 1) % 3]; // prettier-ignore
  for (const [i, [x, y, r]] of DS.entries())
    for (let b = -ceil(r * 0.5); b <= r * 0.5; b++)
      for (let a = -r; a <= r; a++) {
        const k = hypot(a / r, b / (r * 0.5));
        const g = atan2(b * 2, a);
        if (k > 1 || abs(g - (i % 2 ? 0.5 : 2.4)) < 0.24) continue;
        t.px(
          x + a,
          y + b,
          chon(LA, (k > 0.86 ? 4 : 2.6) - (abs(((g + 3.2) * 2.6) % 1) < 0.16 ? 1 : 0) - b * 0.1),
        );
      }
  const v = vien(t, 0x1c3c48);
  const HOA = [
    [
      [32, 9],
      [15, 14],
    ],
    [[27, 15]],
    [
      [35, 15],
      [18, 10],
    ],
  ][(hat - 1) % 3];
  for (const [x, y] of HOA) {
    for (const [a, h] of [[-5, 3], [5, 3], [-3, 6], [3, 6], [0, 7]]) v.khoi([[x, y, 1.6, x + a, y - h, 0.9]], lang(TRANG, 0.9, 3), { day: 2 }); // prettier-ignore
    v.px(x, y - 2, 0xffe08a);
    v.px(x - 1, y - 2, 0xf0a83c);
  }
  quang(v, HOA[0][0], HOA[0][1] - 3, 9, 0xe8fbff, 0.4);
  return v;
}

// ------------------------------------------------------------------ CỬU ĐỘNG
/** Khối chặn của cửa động (ô). */
export const SAU_DONG = 2;
/** Cửa động: vách đá dựng quanh miệng hang, phướn đuôi cáo hai bên, trong hang có lửa hồ (1), đôi mắt (2) hoặc bậc đá dẫn xuống (3). Rộng 5 ô. */
export function cuaDong(hat = 1) {
  const t = to(5 * O + 12, 88);
  const [cx, y] = [t.w / 2, t.h - 5];
  for (const [a, r, c, ng] of [[-27, 11, 58, 3], [27, 11, 54, -3], [-16, 12, 72, 2], [17, 12, 68, -2], [0, 14, 76, 0]]) cotDa(t, cx + a, y, r, c - (hat * 5 + a) % 7, hat * 3 + abs(a), { ng, nhon: 0.55 }); // prettier-ignore
  const w = [16, 18, 15][hat - 1];
  const c = [36, 31, 38][hat - 1];
  const trong = (p, q) => {
    const v = (y - q) / c;
    const r = w * (v < 0.55 ? 1 : Math.sqrt(max(0, 1 - ((v - 0.55) / 0.47) ** 2)));
    return r - abs(p + 0.5 - cx) + (bam(q >> 1, p < cx ? 1 : 2, hat) - 0.5) * 2;
  };
  for (let q = y - c - 2; q <= y; q++)
    for (let p = floor(cx - w - 5); p <= cx + w + 5; p++) {
      const k = trong(p, q);
      if (k < -3.4) continue;
      const day = (y - q) / c;
      if (k < 0) t.px(p, q, chon(DA, p < cx ? 4.3 : 2));
      else if (hat === 3 && day < 0.36)
        t.px(p, q, (y - q) % 4 === 3 ? DA[3] : chon(DA, 1.4 - day * 3));
      else t.px(p, q, k < 2 ? 0x2c2430 : day < 0.14 ? 0x2a2430 : 0x17121c);
    }
  if (hat === 1)
    for (const [a, d, h] of [
      [-7, 4, 9],
      [6, 6, 11],
      [0, 12, 8],
    ])
      hoHoa(t, cx + a, y - d, h);
  if (hat === 2) for (const [a, b] of [[-7, 13], [6, 17], [1, 9]]) for (const n of [0, 4]) { t.px(cx + a + n, y - b, 0xffe08a); t.px(cx + a + n, y - b - 1, 0xf0a83c); } // prettier-ignore
  // phướn: cọc gỗ, đuôi cáo rủ
  for (const n of [-1, 1]) {
    const x = cx + n * (w + 9);
    t.khoi([[x, y, 1.6, x + n, y - 46, 1.3]], go, { day: 2 });
    duoi(t, [
      [x + n, y - 45, 1.6],
      [x + n * 5, y - 40, 3],
      [x + n * 6, y - 31, 3.4],
      [x + n * 4, y - 22, 1.2],
    ]);
    hop(t, round(x + n) - 2, y - 47, round(x + n) + 2, y - 45, DO_CUOI[2]);
    goDat(t, x, y, 4);
  }
  for (const [a, b, d] of [
    [-22, y - 62, 22],
    [12, y - 70, 18],
    [25, y - 52, 16],
  ])
    dayLeo(t, cx + a, b, d);
  reu(t, hat + 5, 0.5);
  const v = vien(t, MUC);
  return v;
}

/** Đài chín đuôi: bệ đá ba bậc, cáo đá ngồi giữa chín đuôi xoè như quạt, chóp đuôi cháy lửa hồ. */
export function daiCuuVi() {
  const t = to(132, 124);
  const [cx, y] = [66, t.h - 5];
  for (const [r, b, h] of [[40, 0, 6], [32, 7, 6], [24, 14, 7]])
    hop(t, cx - r, y - b - h, cx + r, y - b, (p, q) => chon(DA, (q === y - b - h ? 5 : p < cx ? 3.2 : 2.1) - ((p + b) % 13 === 0 && q > y - b - h ? 1.4 : 0) - (bam(p >> 1, q >> 1, 5) > 0.88 ? 1 : 0))); // prettier-ignore
  const goc = y - 24;
  const d = [DA[1], DA[2], DA[3], DA[4], DA[5]];
  const chop = [];
  // đuôi xa vẽ trước, hai đuôi ngoài cùng vẽ sau
  for (const i of [4, 3, 5, 2, 6, 1, 7, 0, 8]) {
    const g = ((i - 4) / 4) * 1.3;
    const L = 62 - abs(i - 4) * 3.2;
    const P = (k, r) => [cx + sin(g + k * (i - 4) * 0.07) * L * k, goc - 4 - cos(g + k * (i - 4) * 0.07) * L * k * 0.98, r]; // prettier-ignore
    duoi(t, [P(0.12, 3), P(0.45, 4.6), P(0.75, 5.4), P(1, 2)], d);
    chop.push(P(1.02, 0));
  }
  t.khoi([[cx, goc - 7, 11, cx, goc - 23, 7.4], [cx - 6, goc - 10, 4, cx - 6, goc, 3.4], [cx + 6, goc - 10, 4, cx + 6, goc, 3.4]], da, { day: 8 }); // prettier-ignore
  t.khoi([[cx, goc - 34, 9, cx, goc - 29, 4]], da, { day: 7 });
  for (const n of [-1, 1]) {
    t.da(
      [
        [cx + n * 9, goc - 37],
        [cx + n * 10, goc - 53],
        [cx + n * 2, goc - 42],
      ],
      DA[n < 0 ? 4 : 2],
    );
    hop(t, cx + n * 4 - 1, goc - 35, cx + n * 4 + 1, goc - 34, HO_HOA[2]);
  }
  t.px(cx, goc - 29, MUC);
  t.khoi([[cx - 8, goc - 20, 1.8, cx + 8, goc - 20, 1.8]], lang(DO_CUOI, 0.8, 3), { day: 2 });
  for (const [a, b] of chop) hoHoa(t, round(a), round(b), 9);
  for (const [a, k] of [
    [-33, 0],
    [34, 2],
  ])
    matNa(t, cx + a, y - 13, 5, k); // mặt nạ dâng lên bệ
  reu(t, 7, 0.26);
  daLo(
    t,
    [
      [cx - 46, 3.6],
      [cx + 47, 3],
    ],
    y,
  );
  const v = vien(t, MUC);
  for (const [a, b] of chop) quang(v, a, b - 4, 9, HO_HOA[1], 0.3);
  return v;
}

/** Ổ xương trước hang: xương thú, sọ người, mặt nạ vỡ. */
export function oXuong(hat = 1) {
  const t = to(52, 32);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 26 + n * a;
  const y = t.h - 5;
  for (const [a, b, c, d] of [
    [-18, -3, -4, -9],
    [-10, -2, 8, -6],
    [4, -10, 18, -3],
    [10, -2, 20, -8],
  ]) {
    ong(
      t,
      [
        [X(a), y + b, 1.7],
        [X(c), y + d, 1.5],
      ],
      xuong,
      2,
    );
    for (const [p, q] of [[a, b], [c, d]]) t.khoi([[X(p) - 1, y + q - 1, 1.7, X(p) + 1, y + q + 1, 1.7]], xuong, { day: 2 }); // prettier-ignore
  }
  t.khoi([[X(-5), y - 12, 6, X(-4), y - 8, 4]], xuong, { day: 5 });
  for (const a of [-7, -3]) hop(t, X(a) - 1, y - 12, X(a) + 1, y - 10, MUC);
  t.px(X(-5), y - 8, MUC);
  matNa(t, X(12), y - 9, 5, hat % 2 ? 0 : 3);
  t.net(
    [
      [X(12), y - 14],
      [X(13), y - 9],
      [X(11), y - 5],
    ],
    MUC,
  );
  vui(t, 4, 47, y, 2.6, DAT, hat);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ PHỦ VÔ CHỦ
/** Tường phủ chạy dọc bắc nam, dài 3 ô, cùng chiều cao với `tuongPhu`: 1 = nguyên, 2 = sụp quãng giữa. Khúc nam che mặt đầu tường của khúc bắc nên đặt liền là thành dải. */
export function tuongDoc(hat = 1) {
  const t = to(18, 84);
  const y = t.h - 4;
  for (let j = 0; j <= 47; j++) {
    const day = y - 47 + j;
    for (let p = 2; p <= 15; p++) {
      const c = hat === 1 ? 31 : round(min(31, 13 + abs(j - 24) * 1.2 + bam(p >> 1, j >> 2, 40) * 6)); // prettier-ignore
      for (let q = day - c; q <= day; q++) {
        const d = day - q;
        if (c === 31 && d > 25)
          t.px(p, q, NGOI[p === 8 || p === 9 ? 4 : j % 4 === 0 ? 0 : p < 8 ? 3 : 1]); // prettier-ignore
        else if (p === 2 || p === 15) continue;
        else if (d < 5) t.px(p, q, chon(DA, d === 4 ? 4 : 2));
        else if (c < 31 && d > c - 2) t.px(p, q, VOI[p < 9 ? 3 : 2]);
        else if (c < 31 || bam(p >> 2, d >> 2, hat + 42) > 0.84)
          t.px(p, q, d % 5 === 0 ? SON[0] : chon(SON, 2.2 + (bam(p >> 2, d >> 2, 6) - 0.5))); // prettier-ignore
        else t.px(p, q, chon(VOI, 2.2 - (d > 22 ? 1.4 : 0) - (p > 9 ? 0.6 : 0)));
      }
    }
  }
  if (hat === 2) daLo(t, [[5, 2.4], [13, 2]], y - 14); // prettier-ignore
  reu(t, hat + 5, 0.16);
  return vien(t, MUC);
}

/** Cổng phủ: hai trụ son tróc, mái ngói thủng, dải lụa cưới rách, một đèn còn treo một đèn rơi. Lòng 4 ô. */
export function congPhu() {
  const t = to(128, 106);
  const [cx, y] = [64, t.h - 4];
  for (const n of [-1, 1]) {
    hop(
      t,
      cx + n * 42 - 9,
      y - 5,
      cx + n * 42 + 9,
      y,
      (p, q) => DA[q === y - 5 ? 5 : p < cx + n * 42 ? 3 : 2],
    );
    hop(t, cx + n * 42 - 5, y - 64, cx + n * 42 + 5, y - 6, (p, q) => {
      const troc = bam(p >> 1, q >> 2, 21 + n) > 0.8;
      return troc
        ? GO[2]
        : chon(SON, 3.6 - ((p - cx - n * 42 + 5) / 10) * 2.8 - (q > y - 12 ? 1 : 0));
    });
  }
  hop(t, cx - 52, y - 66, cx + 52, y - 60, (p, q) =>
    q === y - 66 ? SON[4] : p % 16 < 2 ? DONG[1] : SON[q > y - 62 ? 1 : 2],
  );
  hop(t, cx - 46, y - 54, cx + 46, y - 51, (_p, q) => SON[q === y - 54 ? 4 : 1]);
  // bảng tên bỏ trống, nứt đôi
  hop(t, cx - 15, y - 63, cx + 15, y - 50, (p, q) => (p === cx - 15 || p === cx + 15 || q === y - 63 || q === y - 50 ? DONG[1] : GO[1])); // prettier-ignore
  t.net(
    [
      [cx + 5, y - 62],
      [cx + 1, y - 56],
      [cx + 4, y - 51],
    ],
    MUC,
  );
  maiVo(
    t,
    { NGOI, DONG: [DONG[0], DONG[0], DONG[1], DONG[2], DONG[3]] },
    cx,
    59,
    y - 66,
    y - 88,
    9,
    20,
    0.34,
    11,
  );
  hop(t, cx - 21, y - 91, cx + 21, y - 87, (p, q) => (bam(p >> 2, 1, 6) > 0.85 && q < y - 89 ? null : NGOI[q === y - 91 ? 4 : 1]) ?? NGOI[2]); // prettier-ignore
  // lụa cưới vắt ngang, đứt một bên
  for (let p = -40; p <= 30; p++) {
    const q = y - 50 + round(7 * sin(((p + 40) / 35) * PI) ** 2);
    for (let b = 0; b < 4; b++) t.px(cx + p, q + b, DO_CUOI[b === 0 ? 3 : b === 3 ? 1 : 2]);
  }
  for (const [a, d] of [[-39, 30], [30, 22], [-5, 12]]) for (let k = 0; k < d; k++) for (let b = 0; b < 4 - (k > d - 5 ? 2 : 0); b++) t.px(round(cx + a + b + sin(k * 0.3) * 1.4), y - 48 + k, DO_CUOI[b ? 2 : 1]); // prettier-ignore
  den(t, cx - 24, y - 51, [0x8a8478, 0xd8d0bc, 0xf4eedc]);
  t.khoi([[cx + 25, y - 4, 4]], lang([0x8a8478, 0xc4bca8, 0xe8e0cc], 0.2, 2.6), { day: 3 });
  for (const [a, b, d] of [
    [cx - 47, y - 50, 24],
    [cx + 42, y - 46, 20],
  ])
    dayLeo(t, a, b, d);
  reu(t, 3, 0.2);
  return vien(t, MUC);
}

/** Tường phủ 3 ô, chỗ vỡ vẫn cao ngang hông để nhìn là biết không bước qua được: 1 = còn nguyên, 2 = vỡ giữa lộ gạch, 3 = sụp nửa phải, 4 = sụp nửa trái. Hai đoạn nguyên đặt liền thì khít nhau. */
export function tuongPhu(hat = 1) {
  const t = to(3 * O + 2, 44);
  const y = t.h - 4;
  const cao = (p) => {
    if (hat === 1) return 31;
    if (hat === 2)
      return 31 - max(0, 12 - abs(p - 25)) * 1.05 - (abs(p - 25) < 12 ? bam(p >> 1, 2, 40) * 4 : 0);
    const k = hat === 3 ? p : 49 - p;
    return k < 20 ? 31 : max(15, 31 - (k - 20) * 0.9 - bam(k >> 1, 3, 40) * 5);
  };
  for (let p = 1; p <= 48; p++) {
    const c = cao(p);
    const nguyen = c === 31;
    for (let q = floor(y - c); q <= y; q++) {
      const d = y - q;
      const gach = d % 5 === 0 || (p + (floor(d / 5) % 2) * 4) % 8 === 0;
      const lo = d < 5 || c - d < 5 + bam(p >> 1, 5, 41) * 4 || bam(p >> 2, q >> 2, hat + 42) > 0.9;
      if (nguyen && d > 25)
        t.px(p, q, d > 29 ? NGOI[4] : d > 26 ? NGOI[p % 4 === 0 ? 0 : p % 4 < 3 ? 3 : 2] : NGOI[0]);
      else if (d < 5) t.px(p, q, chon(DA, (d === 4 ? 4.4 : 2.4) - (p % 12 === 0 ? 1.4 : 0)));
      else if (lo && !(nguyen && d > 21))
        t.px(p, q, gach ? SON[0] : chon(SON, 2 + (bam(p >> 3, floor(d / 5), 6) - 0.5) * 1.4));
      else
        t.px(
          p,
          q,
          chon(
            VOI,
            2.4 + (bam(p >> 2, q >> 2, 7) - 0.5) * 1.1 - (d > 22 ? 1.4 : 0) - (d < 9 ? 0.7 : 0),
          ),
        );
    }
  }
  if (hat > 1) daLo(t, hat === 2 ? [[22, 2.8], [30, 2.2]] : hat === 3 ? [[31, 2.4], [37, 3.4], [44, 2.8]] : [[18, 2.4], [12, 3.4], [5, 2.8]], y); // prettier-ignore
  if (hat !== 2) dayLeo(t, hat === 4 ? 40 : 9, y - 26, 15);
  reu(t, hat + 1, 0.18);
  return vien(t, MUC);
}

/** Nhà đổ: nửa trái còn vách và mái sụp, nửa phải chỉ còn cột và đống ngói. `hat` 2 lật ngang. Chặn 6 x 2 ô. */
export function nhaDo(hat = 1) {
  const t = to(120, 92);
  const n = hat % 2 ? 1 : -1;
  const X = (a) => 60 + n * a;
  const H = (a0, b0, a1, b1, f) =>
    hop(t, round(min(X(a0), X(a1))), b0, round(max(X(a0), X(a1))), b1, f);
  const y = t.h - 5;
  H(-54, y - 5, 54, y, (p, q) => chon(DA, (q === y - 5 ? 4.6 : 2.6) - (p % 14 === 0 ? 1.4 : 0) - (bam(p >> 2, q >> 1, 3) > 0.84 ? 1 : 0))); // prettier-ignore
  // vách vôi: mép phải gãy bậc
  for (let a = -48; a <= 10; a++) {
    const cao = a < -6 ? 38 : 38 - (a + 6) * 1.9 - bam(a >> 2, 4, 5) * 6;
    for (let q = floor(y - 6 - cao); q <= y - 6; q++) {
      const lo = bam((a + 60) >> 2, q >> 2, 9) > 0.87;
      t.px(X(a), q, lo ? SON[1] : chon(VOI, 2.3 + (bam((a + 60) >> 1, q >> 1, 7) - 0.5) - (q > y - 14 ? 1 : 0) - (q < y - 42 ? 1 : 0))); // prettier-ignore
    }
  }
  // cửa mở toang, chữ hỉ không có: chỉ mảnh giấy đỏ tròn rách
  H(-32, y - 30, -18, y - 6, MUC);
  for (const a of [-33, -17]) H(a, y - 32, a, y - 6, SON[3]);
  H(-34, y - 33, -16, y - 32, SON[4]);
  t.da([[X(-17), y - 29], [X(-9), y - 26], [X(-9), y - 2], [X(-17), y - 6]], (p, q) => chon(SON, (p + q) % 5 === 0 ? 1 : 2.6)); // prettier-ignore
  for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (hypot(a, b) < 4.3 && a + b < 4) t.px(X(-13) + a, y - 17 + b, DO_CUOI[hypot(a, b) < 2 ? 1 : 2]); // prettier-ignore
  // cột son: còn, gãy, nghiêng
  for (const [a, c, d] of [[-48, 42, 0], [-4, 36, 0], [20, 30, 2], [36, 17, 0], [50, 36, -5]]) ong(t, [[X(a), y - 5, 3.2], [X(a + d), y - 5 - c, 2.8]], (p, q, s) => (bam(p >> 1, q >> 2, 4) > 0.84 ? GO[2] : chon(SON, 0.4 + s * 3.8)), 3); // prettier-ignore
  // xà gãy gác chéo
  ong(
    t,
    [
      [X(20), y - 34, 2.6],
      [X(46), y - 11, 2.4],
    ],
    go,
    3,
  );
  ong(
    t,
    [
      [X(-4), y - 40, 2.4],
      [X(22), y - 35, 2.2],
    ],
    go,
    3,
  );
  // mái sụp về phía gãy
  for (let a = -58; a <= 12; a++) {
    const k = (a + 58) / 70;
    const tren = y - 66 + k * k * 16 + max(0, -40 - a) * 0.9;
    const duoiM = y - 41 + k * k * 15 - max(0, -50 - a) * 0.5 - (a > 2 ? bam(a >> 1, 2, 8) * 7 : 0);
    for (let q = floor(tren); q <= duoiM; q++) {
      if (bam((a + 60) >> 2, q >> 2, 17) > 0.93 - k * 0.14) { t.px(X(a), q, MUC); continue; } // prettier-ignore
      const s = (a + 60) % 5;
      t.px(
        X(a),
        q,
        q < tren + 2 ? NGOI[4] : q > duoiM - 2 ? DONG[0] : NGOI[s < 1 ? 0 : s < 3 ? 3 : 2],
      );
    }
  }
  // đống ngói vỡ
  for (let i = 0; i < 26; i++) {
    const [a, b] = [16 + bam(i, 1, 30) * 36, bam(i, 2, 30)];
    const q = round(y - 2 - b * (9 - abs(a - 32) * 0.3));
    H(a, q - 1, a + 4, q, NGOI[1 + floor(bam(i, 3, 30) * 4)]);
  }
  for (const [a, b, d] of [
    [-40, y - 44, 22],
    [-22, y - 42, 14],
  ])
    dayLeo(t, round(X(a)), b, d);
  reu(t, hat + 1, 0.3);
  return vien(t, MUC);
}

/** Kiệu cưới bỏ lại: thân sơn đỏ nghiêng trên đòn gãy, rèm hé, trong tối có đốm mắt. */
export function kieuCuoi() {
  const t = to(104, 78);
  const y = t.h - 5;
  const g = 0.09;
  const P = (a, b) => [50 + a * cos(g) + b * sin(g), y - 3 + a * sin(g) - b * cos(g)];
  const O4 = (a0, b0, a1, b1, c) => t.da([P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)], c);
  ong(
    t,
    [
      [...P(-46, 10), 2],
      [...P(-16, 10), 2.2],
    ],
    go,
    2,
  );
  ong(
    t,
    [
      [...P(16, 10), 2.2],
      [...P(40, 10), 2],
    ],
    go,
    2,
  );
  O4(-19, 0, 19, 42, (p, q) =>
    chon(DO_CUOI, 2.5 - (p - 50) * 0.035 + (bam(p >> 1, q >> 1, 3) - 0.5) * 0.6),
  );
  for (const b of [0, 3, 38, 42]) t.net([P(-19, b), P(19, b)], DONG[b > 30 ? 3 : 2]);
  for (const a of [-19, 19]) t.net([P(a, 0), P(a, 42)], DONG[2]);
  // lòng kiệu và rèm
  O4(-11, 5, 11, 35, MUC);
  for (let a = -11; a <= 11; a++) {
    const d = a < -3 ? 29 : a < 4 ? 9 + bam(a + 20, 1, 4) * 4 : 23;
    for (let b = 35; b > 35 - d; b--)
      t.px(...P(a, b).map(round), DO_CUOI[(a + 30) % 4 === 0 ? 1 : (a + 30) % 4 < 3 ? 3 : 2]);
  }
  for (const a of [-1, 3]) { t.px(...P(a, 17).map(round), 0xffe08a); t.px(...P(a, 18).map(round), 0xf0a83c); } // prettier-ignore
  // phượng vàng hai bên thân: nét cong không thành chữ
  for (const n of [-1, 1])
    t.net([P(n * 15, 10), P(n * 13, 18), P(n * 16, 24), P(n * 14, 31)], DONG[3]);
  // mái bốn góc cong, chóp đồng
  t.da([P(-26, 40), P(-20, 46), P(-9, 55), P(9, 55), P(20, 46), P(26, 40)], (p, q) => chon(DO_CUOI, (p + (q >> 1)) % 6 === 0 ? 0.8 : 2.8 - (p - 50) * 0.03)); // prettier-ignore
  t.net([P(-27, 40), P(0, 42), P(27, 40)], DONG[3]);
  t.net([P(-9, 55), P(9, 55)], DONG[3]);
  t.khoi([[...P(0, 58), 2.8, ...P(0, 62), 1.2]], lang(DONG, 0.5, 2.8), { day: 2 });
  for (const n of [-1, 1]) {
    duoi(
      t,
      [
        [...P(n * 25, 40), 1.6],
        [...P(n * 30, 43), 1.4],
        [...P(n * 31, 48), 0.8],
      ],
      [...DONG, DONG[3]],
    );
    t.net([P(n * 24, 40), P(n * 24, 30)], DO_CUOI[3]);
    t.net([P(n * 24 + 1, 36), P(n * 24 + 1, 28)], DO_CUOI[1]);
  }
  goDat(t, 91, y, 5);
  raiLa(t, 24, 80, y + 1, 6, 0.35);
  vui(t, 22, 84, y + 1, 7, DAT, 4);
  reu(t, 8, 0.12);
  return vien(t, MUC);
}

/** Nấm mồ nhà chồng: ụ đất, bia đá rộng để trơn buộc dải trắng, bát hương nguội; `hat` 2 bị bới một bên. */
export function moPhu(hat = 1) {
  const t = to(48, 46);
  const y = t.h - 5;
  hop(t, 14, y - 32, 34, y - 8, (p, q) => (q === y - 32 && (p === 14 || p === 34) ? null : chon(DA, (q < y - 30 || p < 16 ? 5 : p > 32 ? 1.6 : 3.4) - (bam(p >> 1, q >> 1, hat) > 0.86 ? 1 : 0)))); // prettier-ignore
  hop(t, 18, y - 28, 30, y - 12, (p, q) => DA[q === y - 28 || p === 18 ? 1 : 2]); // lòng bia lõm, để trống
  t.khoi([[14, y - 23, 1.5, 34, y - 22, 1.5]], lang(TRANG, 0.3, 2.6), { day: 2 });
  t.net(
    [
      [33, y - 22],
      [36, y - 16],
      [34, y - 11],
    ],
    TRANG[1],
  );
  t.khoi([[7, y - 2, 4.4, 41, y - 2, 4.4], [17, y - 5, 5.6, 31, y - 5, 5.6], [24, y - 7, 6.4]], (p, q, s) => bam(p >> 1, q >> 1, 5) > 0.55 ? chon(LA, 1 + s * 2.4) : chon([0x3c3428, ...DAT], 0.3 + s * 3.4), { day: 6 }); // prettier-ignore
  if (hat % 2 === 0) { for (let b = -5; b <= 5; b++) for (let a = -7; a <= 7; a++) if (hypot(a / 7, b / 5) < 1) t.px(36 + a, y - 4 + b, b < -2 ? 0x3c3428 : MUC); daLo(t, [[43, 2.2]], y); } // prettier-ignore
  t.khoi([[22, y - 1, 3, 26, y - 1, 3]], lang(DONG, 0, 2.6), { day: 3 });
  for (const a of [22, 24, 26])
    t.net(
      [
        [a, y - 4],
        [a, y - 8 - (a % 3)],
      ],
      VAI[2],
    );
  reu(t, hat + 3, 0.5);
  return vien(t, MUC);
}

// ------------------------------------------------------------------ CHỢ ĐÊM HỒ ẢNH
const BAT = [[DO_CUOI, TRANG], [[0x1e3450, 0x2c5074, 0x4a7ca4, 0x86b4cc, 0xc0dce4], TRANG], [[0x6a4418, 0xa06c24, 0xd49c3c, 0xf0c870, 0xffe8b0], DO_CUOI]]; // prettier-ignore
/** Sạp chợ đêm rộng 4 ô: 1 = mặt nạ, 2 = lọ thuốc và cuộn lụa, 3 = đèn lồng; bạt sọc mỗi sạp một màu. */
export function sapDem(hat = 1) {
  const t = to(4 * O + 12, 76);
  const [cx, y] = [t.w / 2, t.h - 4];
  const [B, S] = BAT[(hat - 1) % 3];
  for (const a of [-29, 29]) t.khoi([[cx + a, y, 1.8, cx + a, y - 50, 1.6]], go, { day: 2 });
  hop(t, cx - 27, y - 46, cx + 27, y - 18, (p, q) =>
    chon([0x2c2430, 0x3c3240, 0x4e4252], 1.3 + (bam(p >> 2, q >> 3, 4) - 0.5)),
  ); // vách vải tối
  // quầy
  hop(t, cx - 31, y - 20, cx + 31, y - 17, (p, q) => GO[q === y - 20 ? 4 : q === y - 17 ? 1 : 3]);
  hop(t, cx - 29, y - 16, cx + 29, y - 1, (p, q) => chon(GO, 2.6 - ((p - cx + 60) % 8 === 0 ? 1.6 : 0) + (bam((p - cx + 60) >> 3, 1, hat) - 0.5) * 1.1 - (q > y - 5 ? 0.8 : 0))); // prettier-ignore
  for (let p = cx - 26; p <= cx + 26; p++) { const d = 7 + round(2 * abs(sin((p - cx) * 0.18))); for (let b = 0; b < d; b++) t.px(p, y - 16 + b, chon(B, b > d - 2 ? 3.4 : 1.8)); } // prettier-ignore
  if (hat === 1) {
    for (const [i, a] of [-20, -7, 7, 20].entries()) matNa(t, cx + a, y - 33, 5, i);
    for (const [i, a] of [-15, 1, 16].entries()) matNa(t, cx + a, y - 24, 4, i + 1);
  } else if (hat === 2) {
    for (const [i, a] of [-22, -14, -7].entries()) { t.khoi([[cx + a, y - 24, 3]], lang([[0x2c6a5c, 0x58a888, 0xb4ecc8], [0x6a3474, 0xa860b0, 0xe4b0e4], [0x8c5420, 0xd89840, 0xffe0a0]][i], 0.2, 2.6), { day: 3 }); hop(t, cx + a - 1, y - 29, cx + a + 1, y - 27, GO[3]); } // prettier-ignore
    for (const [i, [a, b]] of [[6, 23], [14, 23], [22, 23], [10, 28], [18, 28]].entries()) t.khoi([[cx + a - 2, y - b, 2.6, cx + a + 2, y - b, 2.6]], lang([DO_CUOI, TRANG, BAT[1][0], BAT[2][0], LONG_CAO][i], 0.6, 2.8), { day: 2 }); // prettier-ignore
    for (const a of [-19, -8]) duoi(t, [[cx + a, y - 44, 1.6], [cx + a + 2, y - 39, 2.6], [cx + a, y - 33, 1]]); // prettier-ignore
  } else {
    for (const [a, b] of [[-20, 44], [-10, 41], [0, 44], [10, 41], [20, 44]]) den(t, cx + a, y - b, a % 20 ? [0x8a5a1c, 0xe8a83c, 0xfff0a8] : undefined); // prettier-ignore
    for (const a of [-17, 0, 17]) t.khoi([[cx + a, y - 25, 4.4]], (p, q, s) => ((p - cx - a + 20) % 3 === 0 ? 0xb0302c : chon([0xd05040, 0xf0906a, 0xffe8a0], s * 2.6)), { day: 4 }); // prettier-ignore
  }
  // bạt sọc dốc ra trước, diềm răng cưa
  for (let q = y - 66; q <= y - 47; q++) {
    const k = (q - y + 66) / 19;
    const r = 27 + k * 8;
    for (let p = -floor(r); p <= r; p++) {
      const soc = floor((p / r) * 4.5 + 20) % 2;
      const rang = q > y - 50 && (p + 64) % 8 > 7 - (q - y + 50) * 1.6;
      if (!rang)
        t.px(
          round(cx + p),
          q,
          chon(
            soc ? B : S,
            (soc ? 2.9 : 2.2) - k * 0.9 - (q === y - 52 ? 0.8 : 0) + (q < y - 64 ? 1 : 0),
          ),
        );
    }
  }
  for (const n of [-1, 1]) den(t, round(cx + n * 33), y - 49);
  const v = vien(t, MUC);
  for (const n of [-1, 1]) quang(v, cx + n * 33, y - 45, 10, 0xffc870, 0.4);
  return v;
}

/** Dây đèn bắc ngang lối chợ: hai sào tre, dây võng treo đèn xen mặt nạ. Dài `dai` ô, đi lọt bên dưới. */
export function dayDen(dai = 5) {
  const t = to(dai * O + 14, 72);
  const y = t.h - 4;
  const [x0, x1] = [7, t.w - 8];
  const TRE = [0x3e4226, 0x66693a, 0x969550, 0xc4bd76];
  for (const x of [x0, x1]) {
    t.khoi(
      [[x, y, 1.9, x, y - 62, 1.5]],
      (_p, q, s) => (q % 12 === 0 ? TRE[0] : chon(TRE, 0.2 + s * 3.2)),
      { day: 2 },
    );
    goDat(t, x, y, 3.6);
  }
  const Q = (p) => y - 58 + round(sin(((p - x0) / (x1 - x0)) * PI) * 9);
  for (let p = x0; p <= x1; p++) t.px(p, Q(p), GO[1]);
  const n = dai + 1;
  for (let i = 1; i < n; i++) {
    const p = round(x0 + ((x1 - x0) * i) / n);
    if (i % 3 === 0) { t.px(p, Q(p) + 1, GO[1]); matNa(t, p, Q(p) + 7, 4, i); } // prettier-ignore
    else den(t, p, Q(p), i % 2 ? undefined : [0x8a5a1c, 0xe8a83c, 0xfff0a8]);
  }
  for (const x of [x0, x1]) t.khoi([[x, y - 64, 2.2]], lang(DO_CUOI, 0.8, 3), { day: 2 });
  const v = vien(t, MUC);
  for (let i = 1; i < n; i++) if (i % 3) { const p = round(x0 + ((x1 - x0) * i) / n); quang(v, p, Q(p) + 4, 9, 0xffc870, 0.35); } // prettier-ignore
  return v;
}

/** Đồ chợ vặt: 1 = bàn trà hai chén còn bốc khói, 2 = giỏ và chum, 3 = giá treo áo người. */
export function doCho(hat = 1) {
  const t = to(48, 50);
  const y = t.h - 6;
  if (hat === 1) {
    for (const a of [10, 37]) t.khoi([[a, y - 4, 4.6]], lang(DO_CUOI, 0.2, 3.2), { day: 3 }); // đôn
    hop(t, 13, y - 14, 34, y - 11, (p, q) => GO[q === y - 14 ? 4 : q === y - 11 ? 1 : 3]);
    for (const a of [16, 31]) hop(t, a - 1, y - 10, a + 1, y, (p) => GO[p < a ? 3 : 1]);
    for (const a of [18, 29]) hop(t, a - 1, y - 17, a + 1, y - 15, (p) => TRANG[p < a ? 3 : 1]);
    t.khoi([[23.5, y - 18, 3.2]], lang([0x3a4c5c, 0x5c7c8c, 0x9cc0c4], 0.2, 2.6), { day: 3 });
  } else if (hat === 2) {
    for (const [x, r, R] of [
      [13, 8, [0x4a3a2c, 0x74583c, 0xa07c50, 0xc8a470]],
      [33, 9, [0x3a3a44, 0x565864, 0x7c808c, 0xa8acb4]],
    ]) {
      t.khoi([[x, y - r, r, x, y - r - 3, r * 0.8]], (p, q, s) => chon(R, 0.1 + s * 3.4 - (r === 8 && (p + q) % 4 === 0 ? 0.9 : 0)), { day: 6 }); // prettier-ignore
      hop(t, x - 5, y - r * 2 - 3, x + 5, y - r * 2 - 1, (_p, q) => R[q < y - r * 2 - 2 ? 3 : 1]);
    }
    for (const [a, b] of [
      [10, 20],
      [14, 21],
      [17, 20],
    ])
      t.khoi([[a, y - b, 2]], lang([0xa84820, 0xe88838, 0xffc868], 0.3, 2.4), { day: 2 }); // hồng chín
  } else {
    for (const a of [7, 40]) { t.khoi([[a, y, 1.5, a, y - 40, 1.3]], go, { day: 2 }); goDat(t, a, y, 3); } // prettier-ignore
    t.khoi([[4, y - 39, 1.4, 43, y - 39, 1.4]], go, { day: 2 });
    for (const [x, R] of [
      [16, [0x8c9cac, 0xbccad4, 0xe6eef0]],
      [31, [0x6e1e30, 0xa83444, 0xdc6464]],
    ]) {
      t.da([[x - 7, y - 34], [x - 3, y - 38], [x + 3, y - 38], [x + 7, y - 34], [x + 5, y - 26], [x + 6, y - 9], [x - 6, y - 9], [x - 5, y - 26]], (p, q) => chon(R, 1.5 - (p - x) * 0.1 - ((p - x + 30) % 4 === 0 && q > y - 26 ? 0.8 : 0))); // prettier-ignore
      hop(t, x - 5, y - 27, x + 5, y - 26, DONG[1]);
      t.net(
        [
          [x - 2, y - 38],
          [x, y - 31],
          [x + 2, y - 38],
        ],
        R[0],
      );
    }
  }
  const v = vien(t, MUC);
  if (hat === 1)
    for (let k = 0; k < 9; k++)
      v.phu(23 + round(sin(k * 0.8) * 1.6), y - 23 - k, 0xffffff, 0.5 - k * 0.045);
  return v;
}
