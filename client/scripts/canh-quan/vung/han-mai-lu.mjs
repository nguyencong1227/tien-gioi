// Bộ hình vùng ẩn "Hàn Mai Lư" (QUYET_DINH_M3 mục 96 điểm 6, #2655): lư tranh của ẩn sĩ giữa núi băng và thạch thất truyền thừa phía sau.
// BẢN VẼ THỬ: chưa có bản đồ nên CHƯA đăng ký ở `VUNG` (to-canh-quan.mjs). Cách vẽ như `ho-lam-hai.mjs`: `HINH[slug] = { dang, ve(màu, dáng) -> Tranh }`, mọi điểm ảnh đặc hẳn.
// Hai nửa đối nhau: ngoài lư ấm (gỗ, rơm, đèn vàng, mai hồng), trong thất lạnh (băng lam, trận sáng); người chơi nhìn màu là biết đã sang phần nguy hiểm.
import { bam, tong, tron, Tranh } from "../net.mjs";
import { kho, khoiDa } from "./ho-lam-hai.mjs";
import { phan as phanChung, vo } from "./liet-ho-hoang.mjs";

const TUYET = [0x6c86a8, 0x94aecb, 0xbcd0e4, 0xdce8f4, 0xf2f8fd, 0xffffff];
const DA = [0x232b3a, 0x3c4759, 0x5b687c, 0x7f8da0, 0xa7b4c3, 0xd0dae4];
const BANG = [0x14305a, 0x265688, 0x4286b8, 0x74b8dc, 0xb0e2f4, 0xeefcff];
const GO = [0x1f1618, 0x3c2a28, 0x604438, 0x8a664c, 0xb8926a];
const ROM = [0x3e2f22, 0x64492e, 0x8f6c3e, 0xba9554, 0xdfc27c];
const TUNG = [0x14282c, 0x20403e, 0x305c50, 0x4a7c64, 0x74a07c];
const HOA = [
  [0x8e3c5a, 0xc25e7e, 0xe890a8, 0xfbc6d2, 0xfff2f4],
  [0x7488a8, 0xa4b4cc, 0xd0dcea, 0xf0f5fb, 0xffffff],
];
const AM = [0x7c3a14, 0xc8701e, 0xf8ae3c, 0xffe08c, 0xfff8d8];
const TRAN = [0x2aa0d8, 0x6cdcf8, 0xd8fcff];
const VIEN = 0x0a1220;
const NEN_TOI = 0xa4b8d0; // bóng tiếp đất trên tuyết

const o16 = () => new Tranh(16, 16);
const phan = (v, ve, o = {}) => phanChung(v, ve, { vien: VIEN, ...o });
const than = (v, ong, R, hat, dinh = 0.5, day = 2.4) =>
  phan(v, (t) => t.khoi(ong, vo(R, hat), { dinh, day }));

/** Bóng tiếp đất bằng đốm ĐẶC so le, chỉ vào chỗ trống. */
function bong(v, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
      if (d >= 1 || !v.s.inside(x, y) || v.s.alpha(x, y)) continue;
      if (d < 0.55 || (x + y) % 2 === 0) v.px(x, y, NEN_TOI);
    }
}
/** Tuyết đọng: mọi mép trên của phần đã vẽ (trong khoảng y) đội một lớp `day` điểm, mép dưới lớp hơi xanh. */
function doiTuyet(v, { day = 2, y0 = 0, y1 = 99, hat = 1, phu = 0.9 } = {}) {
  const ds = [];
  for (let x = 0; x < v.w; x++)
    for (let y = Math.max(1, y0); y < Math.min(v.h, y1); y++)
      if (v.dac(x, y) && !v.dac(x, y - 1) && bam(x >> 1, y >> 2, hat) < phu)
        ds.push([x, y, Math.max(1, Math.round(day * (0.6 + bam(x, y, hat + 1) * 0.7)))]);
  for (const [x, y, n] of ds)
    for (let i = 0; i < n; i++)
      if (v.dac(x, y + i)) v.px(x, y + i, TUYET[i === 0 ? 5 : i === n - 1 ? 2 : 4]);
}
/** Ụ tuyết ôm chân vật. */
function uTuyet(v, cx, day, rx, cao, hat = 1) {
  phan(
    v,
    (t) => {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + 0.5 - cx) / rx;
        if (Math.abs(u) >= 1) continue;
        const h = cao * (1 - u * u) * (0.8 + 0.3 * Math.sin(x * 0.7 + hat));
        for (let y = Math.round(day - h); y <= day; y++) {
          const p = (day - y) / Math.max(1, h);
          t.px(x, y, TUYET[p > 0.75 ? 5 : p > 0.35 ? (u > 0.45 ? 3 : 4) : u > 0.2 ? 2 : 3]);
        }
      }
    },
    { vien: 0x4c6484, sang: 0.25 },
  );
}
/** Nhũ băng rủ từ mép dưới của phần đã vẽ. */
function nhu(v, { day = 0.4, dai = 7, y0 = 0, y1 = 99, hat = 1 } = {}) {
  const ds = [];
  for (let x = 0; x < v.w; x++)
    for (let y = y0; y < Math.min(v.h - 1, y1); y++)
      if (v.dac(x, y) && !v.dac(x, y + 1) && bam(x, y, hat) < day)
        ds.push([x, y + 1, 2 + Math.floor(bam(x, 7, hat + 1) ** 2 * dai)]);
  for (const [x, y, n] of ds)
    for (let i = 0; i < n && y + i < v.h; i++) v.px(x, y + i, BANG[i === n - 1 ? 5 : i ? 4 : 3]);
}
/** Tinh thể băng: lăng trụ nghiêng, đầu vát nhọn, ba mặt sáng / vừa / tối. `[x gốc, y gốc, x ngọn, y ngọn, nửa rộng]`, sau -> trước. */
function tinhThe(v, ds, R = BANG) {
  for (const [x0, y0, x1, y1, r] of ds)
    phan(
      v,
      (t) => {
        const L = Math.hypot(x1 - x0, y1 - y0);
        const [dx, dy] = [(x1 - x0) / L, (y1 - y0) / L];
        const vat = Math.min(L * 0.4, r * 2.4);
        for (let y = 0; y < t.h; y++)
          for (let x = 0; x < t.w; x++) {
            const [a, b] = [x + 0.5 - x0, y + 0.5 - y0];
            const doc = a * dx + b * dy;
            const ngang = a * -dy + b * dx;
            if (doc < 0 || doc > L) continue;
            const rr = doc > L - vat ? (r * (L - doc)) / vat : r;
            if (Math.abs(ngang) > rr) continue;
            const u = ngang / r;
            const p = doc / L;
            let k = u < -0.35 ? 4 : u < 0.3 ? 3 : 1;
            if (doc > L - vat) k = Math.min(5, k + 1);
            if (p < 0.28) k = Math.max(0, k - 1);
            if (Math.abs(u + 0.35) < 0.5 / r) k = 5; // sống băng bắt sáng
            t.px(x, y, R[k]);
          }
      },
      { vien: 0x0c2444, sang: 0.5 },
    );
}

// ------------------------------------------------------------------ NGOÀI LƯ
/** Lư tranh: mái rơm dày đội tuyết, vách trát, cửa giấy hắt đèn vàng, hiên gỗ. */
function lu() {
  const v = new Tranh(64, 60);
  // nền đá + bậc
  phan(v, (t) => {
    for (let y = 49; y < 56; y++)
      for (let x = 5; x < 59; x++) {
        const mach = y === 52 || (x + (y > 52 ? 5 : 0)) % 10 === 0;
        t.px(
          x,
          y,
          y === 49 ? DA[5] : mach ? DA[1] : tong(DA, 0.62 + (bam(x >> 1, y, 3) - 0.5) * 0.2),
        );
      }
    for (let y = 55; y < 59; y++)
      for (let x = 25; x < 41; x++) t.px(x, y, y === 55 || y === 57 ? DA[4] : DA[2]);
  });
  // vách trát + khung gỗ
  phan(v, (t) => {
    for (let y = 29; y < 49; y++)
      for (let x = 10; x < 54; x++) {
        const cot = x < 12 || x > 51 || (x > 22 && x < 25) || (x > 40 && x < 43);
        const xa = y > 46 || y === 38;
        const l = 0.72 - (y < 34 ? 0.34 : 0) + (bam(x >> 1, y >> 1, 9) - 0.5) * 0.14;
        t.px(
          x,
          y,
          cot
            ? GO[x % 2 ? 3 : 1]
            : xa && !(x > 24 && x < 41)
              ? GO[2]
              : tong([0x5c5148, 0x84766a, 0xb0a390, 0xd2c8b4, 0xe8e2d2], l),
        );
      }
  });
  // cửa lùa dán giấy, sáng từ trong ra; một cánh hé
  for (let y = 33; y < 47; y++)
    for (let x = 25; x < 41; x++) {
      const nan = x === 25 || x === 29 || x === 33 || x === 40 || y === 33 || y === 37 || y === 41;
      const he = x > 34 && x < 40;
      const d = Math.hypot(x - 36, y - 41) / 11;
      v.px(x, y, he ? (y > 42 ? AM[1] : AM[d < 0.35 ? 4 : 3]) : nan ? GO[1] : AM[d < 0.6 ? 3 : 2]);
    }
  // trong cửa hé: bình mai trên kệ thấp
  for (const [x, y, c] of [
    [37, 42, GO[0]],
    [37, 41, GO[1]],
    [36, 40, GO[1]],
    [38, 40, GO[1]],
    [36, 39, HOA[0][1]],
    [38, 39, HOA[0][2]],
    [37, 38, HOA[0][1]],
    [35, 43, GO[1]],
    [36, 43, GO[1]],
    [37, 43, GO[1]],
    [38, 43, GO[1]],
    [39, 43, GO[1]],
  ])
    v.px(x, y, c);
  // cửa sổ tròn chấn song
  for (const cx of [17, 47])
    for (let y = 32; y < 45; y++)
      for (let x = cx - 5; x <= cx + 5; x++) {
        const d = Math.hypot(x - cx, y - 41 + 1.5);
        if (d > 4.6) continue;
        v.px(x, y, d > 3.5 ? GO[1] : x === cx || y === 40 ? GO[2] : AM[d < 2 ? 3 : 2]);
      }
  // mái rơm: dốc cong, sợi rơm chảy theo dốc, tuyết phủ phần trên thành mảng không đều
  const nua = (y) => 10 + 21 * ((y - 6) / 25) ** 0.8;
  phan(v, (t) => {
    for (let x = 0; x < 64; x++)
      for (let y = 6; y < 34; y++) {
        const u = (x + 0.5 - 32) / nua(Math.min(31, y));
        const rua = 31 + bam(x, 3, 4) * 2.6 - Math.abs(u) ** 6 * 2;
        if (Math.abs(u) > 1 || y > rua) continue;
        const p = (y - 6) / 25;
        const vetTuyet = 0.6 + 0.15 * Math.sin(x * 0.42) + 0.12 * Math.sin(x * 0.17 + 2);
        if (p < vetTuyet) {
          const mep = vetTuyet - p < 0.07;
          t.px(
            x,
            y,
            TUYET[mep ? 2 : u > 0.45 ? 3 : u > 0.05 ? 4 : bam(x >> 2, y >> 1, 6) > 0.8 ? 4 : 5],
          );
          continue;
        }
        const soi = bam(Math.round(32 + u * 40), y >> 3, 8);
        t.px(x, y, tong(ROM, 0.68 - u * 0.2 - (p > 0.93 ? 0.3 : 0) + (soi - 0.5) * 0.5));
      }
  });
  // sống mái bó rơm + nẹp tre
  phan(v, (t) => {
    t.khoi([[21, 6.5, 2.6, 43, 6.5, 2.6]], vo(ROM, 5), { dinh: 0.4, day: 2 });
    for (const x of [24, 29, 34, 39]) for (let y = 4; y < 9; y++) t.px(x, y, GO[1]);
    doiTuyet(t, { day: 3, hat: 3, phu: 1 });
  });
  nhu(v, { day: 0.3, dai: 6, y0: 30, y1: 34, hat: 13 });
  // ống khói bếp nhỏ sau mái không vẽ: khói là hiệu ứng; chum nước + củi ở hiên
  phan(v, (t) => {
    t.khoi([[54, 50, 4, 54, 51.5, 3.4]], vo(GO, 3), {
      day: 3,
    });
    for (let x = 51; x < 58; x++) t.px(x, 46, x % 2 ? TUYET[5] : TUYET[3]);
  });
  for (const [x, y] of [
    [8, 48],
    [12, 48],
    [16, 48],
    [10, 45],
    [14, 45],
  ])
    phan(v, (t) => {
      t.khoi([[x, y, 1.8]], () => GO[3], { dinh: 0.3 });
      t.px(x, y, GO[4]);
      t.px(x - 1, y - 1, GO[1]);
    });
  uTuyet(v, 9, 58, 9, 4, 2);
  uTuyet(v, 53, 58, 10, 4, 5);
  return v;
}

/** Mai cổ thụ: thân đen vặn khúc, cành ngang đội tuyết, hoa thành cụm có nhuỵ vàng. */
function mai(m, d) {
  const v = new Tranh(48, 48);
  const H = HOA[m];
  than(
    v,
    [
      [
        [20, 45, 4, 17, 33, 3],
        [17, 33, 3, 25, 24, 2.2],
        [25, 24, 2, 22, 13, 1.2],
        [25, 24, 1.8, 37, 18, 1],
        [17, 33, 1.8, 7, 24, 0.9],
        [22, 14, 1, 29, 6, 0.6],
        [16, 45.6, 1.6, 11, 46.4, 0.7],
        [24, 45.6, 1.6, 30, 46.4, 0.7],
      ],
      [
        [30, 45, 4, 33, 35, 3],
        [33, 35, 2.8, 22, 27, 2.2],
        [22, 27, 2, 9, 24, 1.1],
        [23, 27, 1.8, 26, 13, 1],
        [33, 35, 1.7, 41, 25, 0.8],
        [12, 24, 1, 7, 16, 0.5],
        [34, 45.6, 1.6, 40, 46.4, 0.7],
      ],
      [
        [14, 45, 3.6, 20, 35, 2.8],
        [20, 35, 2.6, 34, 31, 1.9],
        [34, 31, 1.7, 43, 35, 0.8],
        [20, 35, 2.2, 18, 21, 1.4],
        [18, 21, 1.2, 9, 13, 0.6],
        [18, 21, 1.2, 28, 14, 0.7],
        [10, 45.6, 1.4, 5, 46.4, 0.7],
      ],
    ][d],
    [0x17121a, 0x2e242c, 0x4a3c42, 0x71605f, 0x9c8a84],
    21 + d,
    0.5,
    2.6,
  );
  doiTuyet(v, { day: 2, y1: 40, hat: 7 + d, phu: 0.75 });
  const C = [
    [
      [7, 22, 6.6, 4.4],
      [14, 16, 6, 3.6],
      [38, 17, 8, 5],
      [20, 11, 8, 5],
      [30, 8, 9, 5],
      [29, 23, 5, 3],
    ],
    [
      [7, 17, 6.4, 5],
      [12, 25, 6, 3.4],
      [16, 12, 8, 4.4],
      [28, 11, 10, 6],
      [41, 24, 6, 4.4],
      [34, 18, 6, 4],
    ],
    [
      [9, 14, 7.6, 5.4],
      [18, 8, 8, 5],
      [30, 13, 8.6, 5.4],
      [42, 32, 5, 4],
      [33, 27, 8, 4],
    ],
  ][d];
  C.forEach((c, i) =>
    phan(v, (t) => t.tan([c], H, { hat: 31 + i * 3 + d * 11, la: 2.6, sangThem: 0.1 }), {
      vien: m ? 0x2c3c5c : 0x3c1428,
      sang: 0.42,
    }),
  );
  C.forEach(([cx, cy, rx, ry], i) => {
    for (let k = 0; k < 3; k++) {
      const x = Math.round(cx + (bam(k, i, 41 + d) - 0.5) * rx * 1.3);
      const y = Math.round(cy + (bam(k, i, 43 + d) - 0.5) * ry * 1.2);
      for (const [a, b] of [
        [0, -1],
        [-1, 0],
        [1, 0],
        [0, 1],
      ])
        v.px(x + a, y + b, H[4]);
      v.px(x, y, AM[2]);
    }
  });
  uTuyet(v, [20, 30, 14][d], 47, 11, 3.6, d);
  return v;
}
/** Tùng gánh tuyết: tầng cành xoè ngang, mỗi tầng một mảng tuyết riêng (không phải nón đều). */
function tung(_m, d) {
  const v = new Tranh(32, 48);
  const cx = [16, 15, 18][d];
  than(v, [[cx, 46, 2.2, cx + [0, 2, -2][d], 6, 0.8]], GO, 51 + d);
  const n = [6, 5, 5][d];
  for (let i = n - 1; i >= 0; i--) {
    const p = i / (n - 1);
    const y = [8, 9, 9][d] + p * [30, 28, 27][d];
    const r = 3.6 + p * [10, 9, 8][d];
    const lech = Math.sin(i * 2.4 + d * 2) * 2.4 * Math.min(1, i) + [0, 2, -2][d] * (1 - p);
    phan(v, (t) => {
      for (let x = Math.floor(cx + lech - r); x <= cx + lech + r; x++) {
        const u = (x + 0.5 - cx - lech) / r;
        if (Math.abs(u) >= 1) continue;
        const tr = y - 3.2 * (1 - u * u) + Math.abs(u) * 2.2;
        const du = y + 2 + Math.abs(u) * 2.4 + bam(x, i, 53 + d) * 2.6;
        const tuyet = 1.4 + (1 - Math.abs(u)) * 1.8 + bam(x >> 1, i, 55 + d) * 1.6;
        for (let yy = Math.round(tr); yy <= du; yy++) {
          const k = yy - tr;
          t.px(
            x,
            yy,
            k < tuyet
              ? TUYET[k < 1 ? 5 : k > tuyet - 1 ? 2 : u > 0.3 ? 3 : 4]
              : tong(
                  TUNG,
                  0.62 - u * 0.25 - (yy - tr - tuyet) * 0.07 + (bam(x, yy, 57) - 0.5) * 0.3,
                ),
          );
        }
      }
    });
  }
  uTuyet(v, cx, 47, 9, 3, d);
  return v;
}
/** Hàng rào tre thưa, đầu cọc đội tuyết, có đoạn ngã. */
function rao(_m, d) {
  const v = new Tranh(32, 20);
  const T = [0x3c3a24, 0x645e34, 0x908650, 0xbcae74];
  phan(v, (t) => {
    t.net(
      [
        [0, 11],
        [31, d ? 14 : 11],
      ],
      T[1],
    );
    for (let i = 0; i < 5; i++) {
      const x = 2 + i * 6.6;
      const nga = d && i > 2 ? 4 : bam(i, d, 61) * 1.6 - 0.8;
      const y0 = 4 + bam(i, d, 63) * 3 + (d && i > 2 ? 4 : 0);
      t.net(
        [
          [x, 18],
          [x + nga, y0],
        ],
        T[3],
      );
      t.net(
        [
          [x + 1, 18],
          [x + nga + 1, y0],
        ],
        T[0],
      );
      t.px(x + nga, y0 - 1, TUYET[5]);
      t.px(x + nga + 1, y0 - 1, TUYET[4]);
    }
  });
  uTuyet(v, 8, 19, 9, 3, d);
  uTuyet(v, 25, 19, 8, 2.4, d + 3);
  return v;
}
/** Bàn đá, cây đàn bảy dây phủ sương, chén trà nguội: dấu người từng sống ở đây. */
function banDan() {
  const v = new Tranh(32, 24);
  phan(v, (t) => {
    for (let y = 12; y < 18; y++)
      for (let x = 1; x < 31; x++)
        if (!((x < 2 || x > 29) && (y === 12 || y === 17)))
          t.px(x, y, y < 16 ? DA[bam(x >> 1, y, 5) > 0.8 ? 4 : 5] : DA[x > 22 ? 2 : 3]);
    for (const x0 of [4, 23])
      for (let y = 18; y < 23; y++)
        for (let x = x0; x < x0 + 5; x++) t.px(x, y, DA[x < x0 + 2 ? 3 : 1]);
  });
  phan(v, (t) => {
    for (let x = 3; x < 29; x++)
      for (let y = 10; y < 14; y++) {
        if ((x < 5 || x > 26) && (y === 10 || y === 13)) continue;
        t.px(x, y, y === 13 ? 0x2a0e10 : y === 10 ? 0x9c4a34 : 0x6c2620);
      }
    t.net(
      [
        [5, 11],
        [26, 11],
      ],
      ROM[4],
    );
    t.net(
      [
        [5, 12],
        [26, 12],
      ],
      ROM[3],
    );
    for (const x of [8, 12, 16, 20]) t.px(x, 10, AM[3]);
    for (const x of [22, 23, 24, 25, 26]) t.px(x, 10, TUYET[x % 2 ? 5 : 3]);
  });
  phan(v, (t) => {
    for (const [x, y, k] of [
      [22, 15, 5],
      [23, 15, 4],
      [24, 15, 3],
      [22, 16, 4],
      [23, 16, 3],
      [24, 16, 2],
      [23, 17, 1],
    ])
      t.px(x, y, TUYET[k]);
  });
  uTuyet(v, 5, 23, 5, 2, 2);
  uTuyet(v, 27, 23, 4, 2, 4);
  return v;
}
/** Đèn đá: hốc lửa vàng, mũ tuyết; `d` = 1 là đèn đã tắt, đóng băng (đặt gần ranh nguy hiểm). */
function den(_m, d) {
  const v = new Tranh(16, 32);
  phan(v, (t) => {
    for (let y = 18; y < 29; y++)
      for (let x = 6; x < 10; x++) t.px(x, y, DA[x < 7 ? 4 : x < 9 ? 3 : 1]);
    for (let y = 27; y < 30; y++)
      for (let x = 4; x < 12; x++) t.px(x, y, DA[y === 27 ? 4 : x > 8 ? 1 : 2]);
    for (let y = 11; y < 18; y++)
      for (let x = 4; x < 12; x++) {
        const hoc = x > 5 && x < 10 && y > 11 && y < 17;
        t.px(
          x,
          y,
          hoc
            ? d
              ? BANG[y < 14 ? 1 : 2]
              : AM[y < 13 ? 2 : x === 7 || x === 8 ? 4 : 3]
            : DA[x < 6 ? 4 : 2],
        );
      }
  });
  phan(v, (t) => {
    for (let y = 6; y < 11; y++)
      for (let x = 8 - (y - 4); x < 8 + (y - 4); x++) t.px(x, y, DA[y === 10 ? 1 : x < 8 ? 4 : 2]);
    doiTuyet(t, { day: 3, hat: 3, phu: 1 });
  });
  if (d) nhu(v, { day: 0.6, dai: 6, y0: 9, y1: 13, hat: 5 });
  uTuyet(v, 8, 31, 7, 3, d);
  return v;
}

// ------------------------------------------------------------------ RANH NGUY HIỂM + THẠCH THẤT
/**
 * Cửa thạch thất: vòm đá phủ băng, hai cánh đá mở áp vào trụ, hơi lam hắt ra, nhũ băng như răng. Lòng cửa rộng 32 px, mỗi trụ 16 px: khớp vùng chặn
 * `PROP_KINDS.cua_that` (shared/src/props.ts), trong lối không vẽ gì trông như vật cản.
 */
function cua() {
  const v = new Tranh(64, 56);
  for (const o of [
    { cx: 12, cy: 36, rx: 13, ry: 20, hat: 3 },
    { cx: 53, cy: 35, rx: 12, ry: 21, hat: 8 },
    { cx: 22, cy: 17, rx: 15, ry: 12, hat: 5 },
    { cx: 44, cy: 16, rx: 16, ry: 12, hat: 11 },
    { cx: 33, cy: 11, rx: 13, ry: 9, hat: 14 },
  ])
    phan(v, (t) => khoiDa(t, { ...o, n: 8, R: DA, vat: 0.34, dayY: 54 }));
  doiTuyet(v, { day: 5, y1: 34, hat: 9, phu: 0.95 });
  // lòng cửa
  const trong = (x, y) => {
    const u = (x + 0.5 - 32) / 16;
    return Math.abs(u) < 1 && y > 24 - 7 * Math.sqrt(1 - u * u) && y < 56;
  };
  phan(v, (t) => {
    for (let y = 14; y < 56; y++)
      for (let x = 16; x < 48; x++)
        if (trong(x, y)) {
          const d = Math.hypot((x - 32) / 11, (y - 46) / 24);
          t.px(x, y, d < 0.32 ? BANG[3] : d < 0.55 ? BANG[2] : d < 0.85 ? BANG[1] : BANG[0]);
        }
  });
  // hai cánh đá mở áp vào mặt trụ, khắc hoa tuyết sáu cánh
  for (const h of [-1, 1])
    phan(v, (t) => {
      const x0 = h < 0 ? 7 : 48;
      for (let y = 25; y < 54; y++)
        for (let x = x0; x < x0 + 9; x++) {
          const mep = x === (h < 0 ? 15 : 48);
          t.px(
            x,
            y,
            mep ? BANG[4] : tong(DA, 0.6 - (h > 0 ? 0.12 : 0) + (bam(x, y >> 2, 17) - 0.5) * 0.18),
          );
        }
      const cx = x0 + 4;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        for (let r = 0; r < 3.6; r += 0.5)
          t.px(cx + Math.cos(a) * r, 36 + Math.sin(a) * r, TRAN[r > 2.4 ? 1 : 2]);
      }
    });
  for (let x = 17; x < 47; x++) {
    const u = (x + 0.5 - 32) / 16;
    const y0 = Math.ceil(24 - 7 * Math.sqrt(1 - u * u));
    const n = Math.round(3 + bam(x >> 1, 1, 19) ** 2 * 13 * (x % 2 ? 0.55 : 1));
    for (let i = 0; i < n; i++) v.px(x, y0 + i, BANG[i > n - 2 ? 5 : x % 2 ? 3 : 4]);
  }
  tinhThe(v, [
    [6, 54, 2, 38, 3],
    [11, 55, 9, 42, 2.8],
    [58, 54, 62, 36, 3],
    [53, 55, 55, 43, 2.8],
  ]);
  uTuyet(v, 6, 55, 8, 3, 2);
  uTuyet(v, 58, 55, 7, 3, 6);
  return v;
}
/** Cụm băng nhọn. Dáng 3 nứt sáng bên trong: báo sắp nổ (nguy hiểm). */
function cotBang(_m, d) {
  const v = new Tranh(32, 32);
  tinhThe(
    v,
    [
      [
        [20, 29, 27, 12, 3],
        [10, 29, 4, 14, 2.8],
        [15, 30, 16, 2, 4.6],
        [22, 30, 24, 20, 2.4],
      ],
      [
        [12, 29, 7, 7, 3.6],
        [21, 29, 22, 13, 3.8],
        [16, 30, 14, 19, 3],
        [26, 30, 30, 22, 2],
      ],
      [
        [9, 29, 3, 20, 2.4],
        [16, 30, 20, 10, 5],
        [24, 30, 29, 18, 2.6],
        [12, 30, 11, 18, 2.8],
      ],
      [
        [22, 29, 28, 13, 3.2],
        [9, 29, 5, 12, 3],
        [15.5, 30, 15.5, 3, 5.4],
      ],
    ][d],
  );
  if (d === 3) {
    v.net(
      [
        [16, 7],
        [14, 12],
        [17, 16],
        [14, 21],
        [16, 27],
      ],
      TRAN[2],
    );
    v.net(
      [
        [17, 16],
        [20, 18],
      ],
      TRAN[1],
    );
    v.net(
      [
        [14, 12],
        [11, 14],
      ],
      TRAN[1],
    );
    v.net(
      [
        [24, 26],
        [25, 19],
      ],
      TRAN[2],
    );
  }
  uTuyet(v, 16, 31, 13, 2.6, d);
  return v;
}
/** Người đi trước để lại: kiếm gãy và tay nải đóng trong khối băng. Dấu báo nguy đặt ngay trước ranh. */
function dongBang(_m, d) {
  const v = new Tranh(32, 32);
  phan(
    v,
    (t) =>
      khoiDa(t, {
        cx: 16,
        cy: 18,
        rx: 12,
        ry: 13.5,
        hat: 23 + d * 4,
        n: 8,
        R: BANG.slice(1),
        vat: 0.4,
      }),
    { vien: 0x0c2444 },
  );
  if (d === 0) {
    v.net(
      [
        [16, 9],
        [16, 22],
      ],
      TUYET[4],
    );
    v.net(
      [
        [17, 10],
        [17, 22],
      ],
      BANG[1],
    );
    v.net(
      [
        [13, 22],
        [20, 22],
      ],
      ROM[1],
    );
    v.net(
      [
        [16, 23],
        [16, 26],
      ],
      GO[1],
    );
    v.px(17, 26, 0xc84848);
    v.px(18, 27, 0xc84848);
  } else {
    for (let y = 16; y < 25; y++)
      for (let x = 10; x < 21; x++)
        if (((x - 15) / 5.6) ** 2 + ((y - 20) / 4.6) ** 2 < 1)
          v.px(x, y, y < 18 ? GO[4] : x > 16 ? GO[1] : GO[2]);
    v.net(
      [
        [11, 20],
        [15, 17],
        [19, 20],
      ],
      ROM[3],
    );
    v.net(
      [
        [15, 17],
        [15, 24],
      ],
      ROM[3],
    );
    for (const [x, y] of [
      [13, 15],
      [14, 16],
      [17, 14],
      [16, 16],
      [15, 16],
    ])
      v.px(x, y, ROM[4]);
  }
  v.net(
    [
      [9, 12],
      [13, 8],
    ],
    BANG[5],
  );
  v.net(
    [
      [9, 15],
      [15, 9],
    ],
    BANG[5],
  );
  v.net(
    [
      [21, 25],
      [24, 21],
    ],
    BANG[4],
  );
  doiTuyet(v, { day: 2, y1: 14, hat: 25 + d, phu: 0.9 });
  uTuyet(v, 16, 31, 14, 3, d);
  return v;
}
/** Trụ trận: cột đá sáu cạnh, rãnh sáng lam, tinh thể lơ lửng trên đỉnh. Dáng 1 đã gãy, tắt. */
function truTran(_m, d) {
  const v = new Tranh(16, 40);
  const tren = d ? 21 : 13;
  phan(v, (t) => {
    for (let y = tren; y < 36; y++)
      for (let x = 4; x < 12; x++) {
        if (d && y < tren + ((x * 5) % 4)) continue;
        t.px(x, y, DA[x < 6 ? 4 : x < 10 ? 3 : 1]);
      }
    for (let y = 34; y < 38; y++)
      for (let x = 2; x < 14; x++) t.px(x, y, DA[y === 34 ? 5 : x < 9 ? 3 : 1]);
  });
  for (let y = tren + 4; y < 33; y++)
    if (y % 6 !== 0) {
      v.px(7, y, d ? BANG[0] : TRAN[1]);
      v.px(8, y, d ? BANG[0] : TRAN[2]);
    }
  if (d) khoiDa(v, { cx: 12, cy: 36, rx: 3, ry: 2.6, hat: 4, n: 6, R: DA });
  else {
    doiTuyet(v, { day: 2, y0: 12, y1: 15, hat: 3, phu: 1 });
    phan(
      v,
      (t) => {
        for (let y = 0; y < 11; y++)
          for (let x = 4; x < 12; x++) {
            const u = Math.abs(x + 0.5 - 8) / 3.4 + Math.abs(y + 0.5 - 5.5) / 5.2;
            if (u < 1) t.px(x, y, u < 0.35 ? TRAN[2] : x < 8 ? BANG[4] : y < 5 ? BANG[3] : BANG[2]);
          }
      },
      { vien: 0x0c2444 },
    );
  }
  uTuyet(v, 8, 39, 7, 2.4, d);
  return v;
}
/** Trận đồ khắc trên sàn băng (hoạ tiết hoa tuyết sáu cánh, không có chữ): `d` = 0 ngủ, 1 đang sáng. */
function tranDo(_m, d) {
  const v = new Tranh(96, 72);
  const [cx, cy] = [48, 36];
  const S = d ? TRAN : [BANG[0], BANG[4], BANG[5]];
  const cham = (r, a, c) => v.px(cx + Math.cos(a) * r - 0.5, cy + Math.sin(a) * r * 0.74 - 0.5, c);
  const vong = (r, c, dut = 0) => {
    for (let i = 0; i < r * 9; i++) {
      const a = (i / (r * 9)) * Math.PI * 2;
      if (!dut || Math.floor((a / Math.PI) * dut) % 3) cham(r, a, c);
    }
  };
  vong(46, S[0]);
  vong(44, S[1], 18);
  vong(32, S[0]);
  vong(12, S[1]);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    for (let r = 12; r < 44; r += 0.5) cham(r, a, S[r > 30 ? 1 : 2]);
    for (const [r0, n] of [
      [19, 6],
      [25, 7],
      [38, 5],
    ])
      for (const h of [-1, 1])
        for (let i = 0; i < n; i += 0.5) {
          const [x, y] = [r0 + i * 0.8, i * 0.8 * h];
          cham(Math.hypot(x, y), a + Math.atan2(y, x), S[1]);
        }
    // sáu cạnh nối đầu cánh
    const b = a + Math.PI / 3;
    for (let t = 0; t < 1; t += 0.02) {
      const x = 32 * (Math.cos(a) * (1 - t) + Math.cos(b) * t);
      const y = 32 * (Math.sin(a) * (1 - t) + Math.sin(b) * t);
      v.px(cx + x - 0.5, cy + y * 0.74 - 0.5, S[0]);
    }
    for (const [ox, oy] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ])
      v.px(cx + Math.cos(a) * 44 + ox - 0.5, cy + Math.sin(a) * 44 * 0.74 + oy - 0.5, S[2]);
  }
  return v;
}
/** Đài truyền thừa: sen băng ba lớp cánh trên bệ đá, ngọc giản lơ lửng. Dáng 1: đã nhận, sen khép, không còn ngọc giản. */
function dai(_m, d) {
  const v = new Tranh(48, 48);
  phan(v, (t) => {
    for (const [y0, y1, w] of [
      [41, 46, 20],
      [36, 41, 15],
    ])
      for (let y = y0; y < y1; y++)
        for (let x = 24 - w; x < 24 + w; x++) {
          const mep = Math.abs(x + 0.5 - 24) > w - 2 && y === y1 - 1;
          if (!mep)
            t.px(
              x,
              y,
              y === y0
                ? DA[5]
                : tong(DA, 0.62 - ((x - 24) / w) * 0.24 + (bam(x >> 1, y, 3) - 0.5) * 0.12),
            );
        }
    for (let x = 8; x < 40; x += 4) t.px(x, 43, TRAN[d ? 0 : 1]);
  });
  const canh = (g, dai_, r) => {
    const a = (g * Math.PI) / 180;
    return [24 + Math.sin(a) * 4, 37, 24 + Math.sin(a) * dai_, 37 - Math.cos(a) * dai_ * 0.8, r];
  };
  tinhThe(
    v,
    d
      ? [canh(-16, 18, 3), canh(16, 18, 3), canh(0, 21, 3.6)]
      : [
          canh(-24, 19, 3.2),
          canh(24, 19, 3.2),
          canh(0, 17, 3.4),
          canh(-52, 19, 3.2),
          canh(52, 19, 3.2),
          canh(-78, 19, 2.8),
          canh(78, 19, 2.8),
          canh(-30, 11, 3),
          canh(30, 11, 3),
          canh(0, 9, 3.2),
        ],
  );
  if (!d)
    phan(
      v,
      (t) => {
        const N = [0x2c7c68, 0x54b494, 0x96e4c0, 0xdcfff0];
        for (let y = 3; y < 17; y++)
          for (let x = 20; x < 28; x++) {
            if ((y === 3 || y === 16) && (x === 20 || x === 27)) continue;
            t.px(
              x,
              y,
              x === 20 || y === 3
                ? N[3]
                : x > 25
                  ? N[0]
                  : (x + y) % 9 === 0
                    ? N[3]
                    : N[x < 23 ? 2 : 1],
            );
          }
        for (const y of [6, 13]) for (let x = 20; x < 28; x++) t.px(x, y, AM[x < 23 ? 3 : 1]);
        t.net(
          [
            [24, 17],
            [24, 19],
            [25, 21],
          ],
          0xc84848,
        );
      },
      { vien: 0x0c2c30 },
    );
  return v;
}
/** Vách băng khép phòng: rừng trụ băng hai lớp, chu kỳ 32 điểm (đặt cạnh nhau liền khối), tuyết đọng mép trên. */
function vach(_m, d) {
  const v = new Tranh(32, 48);
  // hai lớp trụ băng: lớp sau cao và tối, lớp trước thấp dần ra ngoài, đỉnh vát chéo; quấn vòng theo 32 điểm
  const lop = (ds, toi) =>
    ds.forEach(([x0, b, tr, nga], i) => {
      for (let k = 0; k < b; k++) {
        const x = (x0 + k) % 32;
        const u = k / (b - 1);
        const y0 = Math.round(tr + (nga > 0 ? u : 1 - u) * Math.abs(nga));
        for (let y = y0; y < 48; y++) {
          const p = (y - y0) / (48 - y0);
          let l = (u < 0.16 ? 0.98 : u < 0.55 ? 0.72 : u < 0.8 ? 0.5 : 0.32) - p * 0.34 - toi;
          // vết gãy chéo ngang thân trụ
          const g = (y + k * (nga > 0 ? 0.6 : -0.6) + i * 9 + d * 5) % 17;
          if (g < 1) l += 0.2;
          else if (g < 3) l -= 0.12;
          if (y - y0 < 3) v.px(x, y, TUYET[y === y0 ? 5 : y - y0 === 1 ? 4 : 2]);
          else v.px(x, y, k === b - 1 ? BANG[0] : tong(BANG, l));
        }
      }
    });
  const o = d * 5;
  lop(
    [
      [0 + o, 9, 6, 3],
      [8 + o, 8, 2, -4],
      [15 + o, 10, 7, 3],
      [24 + o, 9, 3, -3],
    ],
    0.2,
  );
  lop(
    [
      [3 + o, 8, 20, -4],
      [12 + o, 6, 27, 3],
      [19 + o, 9, 17, 4],
      [29 + o, 6, 29, -3],
    ],
    0,
  );
  return v;
}
/** Tuyết (màu 0, phía sân) hoặc sương băng (màu 1, trong phòng) dồn ở chân vách, lẫn băng vụn: xoá đường cắt thẳng giữa vách và nền. Rộng hơn ô 2 điểm mỗi bên để gối nhau. */
function tuyetDon(m, d) {
  const v = new Tranh(36, 16);
  const M = m ? [...BANG.slice(2), TUYET[5]] : TUYET.slice(1);
  const day = 12;
  for (let x = 0; x < 36; x++) {
    // hai đầu thấp dần để nối êm với mảnh bên cạnh
    const mep = Math.min(1, (Math.min(x, 35 - x) + 1) / 5);
    const g = Math.sin(x * 0.31 + d * 2.1) + 0.6 * Math.sin(x * 0.73 + d * 4.3);
    const cao = Math.max(1, Math.round((4.5 + g * 1.9) * (0.45 + 0.55 * mep)));
    const lan = Math.round((1.4 + Math.sin(x * 0.42 + d * 3.7 + 1)) * mep);
    for (let y = day - cao; y <= day + lan; y++) {
      const p = (y - day + cao) / (cao + lan + 1);
      if (y === day + lan && bam(x, d, 41) < 0.4) continue; // mép dưới sờn
      v.px(x, y, M[p < 0.2 ? 4 : p < 0.55 ? 3 : p < 0.85 ? 2 : 1]);
    }
  }
  // băng vụn cắm nghiêng trong tuyết
  for (let i = 0; i < 3 + m; i++) {
    const x = 4 + Math.floor(bam(i, d, 43 + m) * 27);
    const n = 2 + Math.floor(bam(i, d, 47 + m) * 4);
    const y1 = day - Math.floor(bam(i, d, 53) * 2);
    for (let k = 0; k <= n; k++) {
      v.px(x, y1 - k, BANG[k === n ? 5 : 4]);
      if (k < n) v.px(x + 1, y1 - k, BANG[k ? 3 : 2]);
    }
  }
  return v;
}
/** Đá tảng đội tuyết. */
function da(_m, d) {
  const v = new Tranh(32, 28);
  for (const o of [
    [
      { cx: 20, cy: 15, rx: 10, ry: 11, hat: 81 },
      { cx: 10, cy: 19, rx: 9, ry: 7, hat: 83 },
    ],
    [{ cx: 16, cy: 16, rx: 14, ry: 9, hat: 87 }],
    [
      { cx: 9, cy: 14, rx: 7, ry: 11, hat: 91 },
      { cx: 21, cy: 19, rx: 9, ry: 7, hat: 94 },
    ],
  ][d])
    phan(v, (t) => {
      khoiDa(t, { ...o, n: 8, R: DA, dayY: 26 });
      doiTuyet(t, { day: 4, y1: o.cy, hat: o.hat, phu: 1 });
    });
  uTuyet(v, 16, 27, 15, 2.4, d);
  return v;
}
/** Cỏ sương / hoa băng nhỏ. */
function co(m, d) {
  const v = o16();
  const R = m
    ? [BANG[0], BANG[1], BANG[2], BANG[3], BANG[5]]
    : [0x34463e, 0x50665a, 0x748468, 0xa0a87c, 0xfbfdf6];
  const n = 5 + d * 2;
  kho(
    v,
    Array.from({ length: n }, (_, i) => {
      const x = 3 + (i * 10) / (n - 1);
      return [x, 14, x + (x - 8) * 0.5, 5 + bam(i, d, 97) * 5, (x - 8) * 0.2, 1];
    }),
    R,
  );
  if (m)
    for (const [x, y] of [
      [5, 6],
      [11, 5],
      [8, 9],
    ].slice(0, d + 1)) {
      for (const [a, b] of [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ])
        v.px(x + a, y + b, BANG[4]);
      v.px(x, y, TRAN[2]);
    }
  bong(v, 8, 14.4, 6, 1.4);
  return v;
}

// ------------------------------------------------------------------ LỐI VÀO (đặt ở bản đồ ngoài)
// Máy chủ giữ chỗ nào đang mở, nên hình phải đặt GIỐNG HỆT ở mọi chỗ ứng viên: nhìn hình không suy ra được chỗ thật.
/** Đá chồng ven núi, khe hẹp nửa khuất sau rèm băng. Dáng 0 có khe; dáng 1, 2 là đá thường cùng kiểu để lẫn vào. */
function daKhe(_m, d) {
  const v = new Tranh(48, 44);
  const ds = [
    [
      { cx: 14, cy: 21, rx: 13, ry: 20, hat: 117 },
      { cx: 35, cy: 25, rx: 13, ry: 17, hat: 121 },
      { cx: 31, cy: 36, rx: 7, ry: 6, hat: 133 },
    ],
    [
      { cx: 15, cy: 21, rx: 14, ry: 20, hat: 117 },
      { cx: 34, cy: 26, rx: 13, ry: 16, hat: 121 },
    ],
    [
      { cx: 32, cy: 20, rx: 15, ry: 19, hat: 126 },
      { cx: 12, cy: 27, rx: 12, ry: 15, hat: 129 },
      { cx: 25, cy: 34, rx: 10, ry: 8, hat: 133 },
    ],
  ][d];
  ds.forEach((o, i) => {
    phan(v, (t) => {
      khoiDa(t, { ...o, n: 8, R: DA, vat: 0.36, dayY: 41 });
      doiTuyet(t, { day: 5, y1: o.cy, hat: o.hat, phu: 1 });
    });
    if (d === 0 && i === 1) {
      // khe tối giữa hai tảng, rộng vừa một người nghiêng mình; đáy có chút hơi lam
      for (let y = 17; y < 42; y++) {
        const r = 0.4 + 1.5 * Math.sin(((y - 14) / 30) * Math.PI * 0.8);
        const x0 = 24 + Math.sin(y * 0.3) * 0.9;
        for (let x = Math.round(x0 - r); x <= x0 + r; x++)
          v.px(x, y, y > 37 && Math.abs(x - x0) < 1 ? BANG[0] : VIEN);
      }
    }
  });
  // nhũ băng rủ ở cả ba dáng, để rèm băng trước khe không phải dấu riêng
  for (const [x, y, n] of [
    [
      [22, 19, 5],
      [23, 18, 9],
      [24, 18, 6],
      [25, 19, 8],
      [26, 21, 4],
    ],
    [
      [23, 22, 6],
      [24, 22, 8],
      [25, 21, 4],
    ],
    [
      [20, 20, 5],
      [21, 20, 8],
      [22, 21, 5],
    ],
  ][d])
    for (let i = 0; i < n; i++) v.px(x, y + i, BANG[i === n - 1 ? 5 : x % 2 ? 4 : 3]);
  uTuyet(v, 12, 43, 12, 4, d);
  uTuyet(v, 37, 43, 11, 3.4, d + 3);
  return v;
}
/** Dấu hiệu tự nhiên, càng gần khe càng nhiều: 0 cánh mai rơi trên tuyết (quanh đó không có cây mai), 1 vạt tuyết tan mỏng, 2 dấu chân dứt giữa chừng. */
function dauHieu(_m, d) {
  const v = new Tranh(32, 16);
  if (d === 0)
    for (let i = 0; i < 9; i++) {
      const x = 2 + bam(i, 1, 141) * 27;
      const y = 2 + bam(i, 2, 141) * 12;
      v.px(x, y, HOA[0][3]);
      v.px(x + 1, y, HOA[0][2]);
      if (i % 3 === 0) v.px(x, y + 1, HOA[0][1]);
    }
  else if (d === 1) {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 32; x++) {
        const q =
          ((x - 16) / 14) ** 2 +
          ((y - 8 - Math.sin(x * 0.4) * 2) / 4.6) ** 2 +
          (bam(x >> 1, y >> 1, 143) - 0.5) * 0.7;
        if (q > 1) continue;
        v.px(x, y, q > 0.6 ? TUYET[2] : bam(x >> 1, y, 145) > 0.5 ? DA[5] : TUYET[1]);
      }
    kho(
      v,
      [
        [9, 10, 7, 5, -0.4, 2],
        [10, 10, 11, 4, 0.2, 2],
        [22, 11, 24, 6, 0.4, 2],
      ],
      TUNG,
    );
  } else
    [
      [3, 12],
      [8, 8],
      [13, 11],
      [18, 6],
      [23, 9],
    ].forEach(([x, y], i) => {
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
        [2, 0],
      ].slice(0, 5 - (i > 3 ? 2 : 0)))
        v.px(x + a, y + b, TUYET[b ? 0 : 1]);
    });
  return v;
}

/**
 * Nền trước khe (nằm dưới chân người, vẽ kèm MỌI vật `da_khe`): vạt tuyết tan sát khe, cánh mai thưa dần về phía nam, dấu chân đi tới rồi dứt.
 * Gộp `dau_hieu` thành MỘT hình cố định để năm chỗ ứng viên không thể khác nhau.
 */
function nenKhe() {
  const v = new Tranh(64, 48);
  for (const [d, x0, y0] of [
    [2, 4, 32],
    [2, 22, 20],
    [1, 16, 0],
    [0, 2, 9],
    [0, 31, 15],
  ]) {
    const t = dauHieu(0, d);
    for (let y = 0; y < t.h; y++)
      for (let x = 0; x < t.w; x++) if (t.dac(x, y)) v.px(x0 + x, y0 + y, t.mau(x, y));
  }
  return v;
}

/**
 * Hình của từng loại vật đặt tay (`PROP_KINDS` ở shared, docs/VUNG_AN.md): `hinh` neo giữa cạnh đáy (`phang`: nằm trên đất); `nen` là hình nằm trên đất, giữa cạnh TRÊN đặt tại điểm neo.
 * Mỗi loại đúng một dáng: vật giống nhau thì hình giống nhau, máy khách không có gì để lộ chỗ đang mở.
 */
export const DAT_TAY = {
  da_khe: { hinh: "da_khe", nen: "nen_khe" },
  lu_tranh: { hinh: "lu_tranh" },
  cua_that: { hinh: "cua_that" },
  tran_do: { hinh: "tran_do", phang: true },
};

/** Màu sàn băng tại (x, y): tấm lớn nứt, sáng dần theo bậc về (cx, cy). `sang` = màu ở giữa. Dùng chung với phối cảnh. */
export function mauSanBang(x, y, cx, cy, rx, ry, sang = 0x7cb4d8) {
  const song = Math.sin(x * 0.045 + Math.sin(y * 0.06) * 1.8) + Math.sin(y * 0.09 + x * 0.02);
  const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
  const [ux, uy] = [x + Math.sin(y * 0.11) * 5, y + Math.sin(x * 0.09) * 4];
  const nut = Math.abs((ux + uy * 0.6) % 46) < 0.9 || Math.abs((uy - ux * 0.35 + 400) % 38) < 0.9;
  let c = tron(sang, 0x264c7a, Math.min(1, Math.floor(d * 5) / 5));
  if (song > 1.2) c = tron(c, 0xd0ecf8, 0.18);
  return nut ? tron(c, 0xe4f6fc, 0.28) : c;
}
/** Sàn thạch thất: MỘT tấm phủ cả phòng (20 x 15 ô), sáng nhất ở chỗ trận đồ. */
function sanBang() {
  const v = new Tranh(320, 240);
  for (let y = 0; y < 240; y++)
    for (let x = 0; x < 320; x++) v.px(x, y, mauSanBang(x, y, 160, 64, 180, 170, 0x5a92bc));
  return v;
}

/** Hình xếp cảnh trong vùng (xep-han-mai-lu.ts đặt lên các ô chặn): tên -> số màu. */
export const XEP_CANH = {
  san_bang: 1,
  vach_bang: 1,
  tuyet_don: 2,
  tung_ganh_tuyet: 1,
  mai_co: 2,
  da_doi_tuyet: 1,
  cum_bang: 1,
  co_suong: 2,
  den_da: 1,
  ban_dan: 1,
};

export const HINH = {
  san_bang: { dang: 1, ve: sanBang, phang: true },
  nen_khe: { dang: 1, ve: nenKhe },
  da_khe: { dang: 3, ve: daKhe },
  dau_hieu: { dang: 3, ve: dauHieu },
  lu_tranh: { dang: 1, ve: lu },
  mai_co: { dang: 3, ve: mai },
  tung_ganh_tuyet: { dang: 3, ve: tung },
  rao_tre: { dang: 2, ve: rao },
  ban_dan: { dang: 1, ve: banDan },
  den_da: { dang: 2, ve: den },
  da_doi_tuyet: { dang: 3, ve: da },
  co_suong: { dang: 3, ve: co },
  cua_that: { dang: 1, ve: cua },
  cum_bang: { dang: 4, ve: cotBang },
  vat_dong_bang: { dang: 2, ve: dongBang },
  tru_tran: { dang: 2, ve: truTran },
  tran_do: { dang: 2, ve: tranDo },
  dai_truyen_thua: { dang: 2, ve: dai },
  vach_bang: { dang: 3, ve: vach },
  tuyet_don: { dang: 3, ve: tuyetDon },
};
