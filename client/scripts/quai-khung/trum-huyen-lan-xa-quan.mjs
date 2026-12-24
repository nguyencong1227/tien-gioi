// Huyền Lân Xà Quân (T-24), 64x64: TRÙM của Ma Xà Hoang. Mãng xà vảy đen ánh lục được dân cúng tới thành tinh: luôn CUỘN hai vòng, cổ dựng cao bạnh rộng, bụng ngà, vảy lưng bám tro hương, ba nén hương cháy đỏ cắm trên khoanh thân.
// Đánh: ngửa cổ rồi phun vòi độc lục xuống trước mặt, độc toé thành vũng. Động tác riêng: HƯƠNG HỎA KIM THÂN, hương bùng, khói quấn, vảy hoá vàng từ đuôi lên đầu rồi lặn.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const W = 64;
const DAT = 57;
const PI = Math.PI;
const HUYEN = [0x05090c, 0x0b1519, 0x13262a, 0x1c3a38, 0x2e6054, 0x6cb094];
const KIM = [0x5c2c08, 0x945010, 0xd08c1c, 0xf4c03c, 0xffe47c, 0xfffce0];
const NGA = [0x7c6c50, 0xb8a47c, 0xe4d4a8, 0xfcf4d8];
const TRO = [0x7c7c80, 0xb8b4ac];
const HUONG = [0x6c1c14, 0xb03c20, 0xe86c3c];
const DOC = [0x2c6c14, 0x64b820, 0xb8f048, 0xf4ffc0];
const KHOI = 0xe4e8dc;
const VIEN = 0x03080a;

export const SO_DO = {
  co_the: 1.8,
  dat: DAT,
  than: [9, 37],
  song: 17,
  bien: 4.6,
  dau: [43, 25],
  caoDau: 6.4,
  saiDi: 17,
  saiChay: 17,
  truDi: 1,
  truChay: 1,
  phanThan: 0.68,
  cuon: [28, 20, 8, 1.9],
  // đuôi thuôn, giữa thân to nhất, cổ thon rồi bạnh ngay sau đầu
  r: (s) =>
    (s < 0.45 ? 1.4 + 4.8 * Math.sin((s / 0.45) * PI * 0.5) : 6.2 - (s - 0.45) * 4) +
    1.8 * Math.exp(-(((s - 0.88) / 0.07) ** 2)),
};

/** Thế cuộn: đầu cao hơn lúc trườn nhiều. */
const CAO = { ...SO_DO, dau: [43, 16] };
const TU_THE = {
  tho: (k) => {
    const t = (k / 4) * 2 * PI;
    return {
      cuon: 1,
      dau: [0.4 * Math.sin(t), -0.5 * Math.cos(t)],
      goc: 0.05 * Math.sin(t),
      phong: 0.5 - 0.5 * Math.cos(t),
      luoi: [0, 1, 0.5, 0][k],
    };
  },
  danh: (k) =>
    [
      { dau: [-2, 0.6], goc: 0.16, phong: 0.6 },
      { dau: [-4.6, 0], goc: 0.5, phong: 1.6, ham: 0.35, cong: 1.3 },
      { dau: [1.4, 2.4], goc: -0.3, phong: 1.2, ham: 1.1, cong: 0.8, phun: 1 },
      { dau: [1.8, 3], goc: -0.34, phong: 0.8, ham: 1.1, cong: 0.8, phun: 2 },
      { dau: [0.8, 2.2], goc: -0.2, ham: 0.6, phun: 3 },
      { dau: [-0.4, 0.6], goc: 0, phun: 4 },
    ][k],
  trung: (k) =>
    [
      { dau: [-5, 0.2], goc: 0.7, cong: 1.4, ham: 0.9, mat: 0 },
      { dau: [-5.4, 3.4], goc: -0.1, cong: 1.6, ham: 0.4, mat: 0 },
      { dau: [-1.8, 1.2], goc: 0, cong: 1.1 },
    ][k],
  rieng: (k) =>
    [
      { dau: [-0.6, 1.4], goc: -0.1, kim: 0, khoi: 0.4 },
      { dau: [-1.4, 3], goc: -0.24, mat: 0, kim: 0.34, khoi: 0.8 },
      { dau: [-1, 1], goc: 0, mat: 0, kim: 0.7, khoi: 1 },
      { dau: [0, -1.6], goc: 0.2, kim: 1.1, khoi: 1, phong: 1.6, ham: 0.7, hao: 1 },
      { dau: [0, -1.4], goc: 0.16, kim: 1.1, khoi: 0.8, phong: 1.4, ham: 0.4, hao: 2 },
      { dau: [0, 0], goc: 0.05, kim: 0.5, khoi: 0.5, phong: 0.4 },
    ][k],
};
/** Chết: khoanh rã dần rồi duỗi ra lật bụng. */
const CHET = [
  { cuon: 1, dau: [-2, -0.6], goc: 0.8, cong: 0.8, ham: 1, mat: 0 },
  { cuon: 1, dau: [-4.4, 5], goc: 0.3, cong: 1.5, ham: 0.8, mat: 0 },
  { cuon: 0.9, dau: [1.6, 13], goc: -0.4, cong: 1, ham: 0.6, mat: 0 },
  { cuon: 0.45, dau: [4, 99], goc: 0, cong: 0.4, ham: 0.5, mat: 0, ngua: 0.4 },
  { dau: [3.4, 99], goc: 0.04, cong: 0.3, ham: 0.4, mat: 0, bien: 1, ngua: 1, luoi: 0.6 },
  { dau: [3.4, 99], goc: 0, cong: 0.3, ham: 0.3, mat: 0, bien: 0.96, ngua: 1, luoi: 1 },
];

function xuong(id, k) {
  if (id === "chet") return xuongRan("rieng", k, { ...CAO, rieng: () => CHET[k] });
  if (TU_THE[id])
    return xuongRan("rieng", k, { ...CAO, rieng: () => ({ cuon: 1, ...TU_THE[id](k) }) });
  return xuongRan(id, k, SO_DO);
}

const trong = (a, b) => a > 1 && a < W - 2 && b > 1 && b <= DAT + 1;

/** Khói hương: dải mảnh uốn lên từ `o`, cao `cao`, loang dần. */
function khoi(v, [ox, oy], cao, pha, dam, i) {
  for (let j = 0; j < cao; j++) {
    const t = j / cao;
    const a = ox + Math.sin(j * 0.42 + i * 2 - pha * 2 * PI) * (0.4 + t * 2.4) - t * 1.6;
    const b = Math.round(oy - j);
    const r = 0.5 + t * (0.8 + dam);
    for (let e = -r; e <= r; e += 0.7) {
      const m = Math.round(a + e);
      if (trong(m, b) && !v.dac(m, b)) v.phu(m, b, KHOI, (0.4 + dam * 0.4) * (1 - t) ** 0.7);
    }
  }
}

function ve(id, k) {
  const v = new Tranh(W, 64);
  const x = xuong(id, k);
  const { p, dau, diem } = x;
  const t0 = phaCua(id, k);
  const kim = p.kim ?? 0;
  const vang = (s) => s < kim;
  const chu = toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang, nz }) => {
      const K = vang(s);
      if (kim > 0 && kim < 1 && Math.abs(s - kim) < 0.012) return KIM[5];
      if (bung) return tong(NGA, sang * 0.85 + 0.16 - (Math.round(dai) % 3 === 0 ? 0.26 : 0));
      const R = K ? KIM : HUYEN;
      // vảy lớn xếp so le: mỗi vảy có gờ sáng và mép tối
      const hang = Math.floor((ngang + 1) * 2.6);
      const e = (((dai + (hang % 2) * 2) % 4) + 4) % 4;
      const l = sang * 0.94 + (e > 2.4 ? 0.13 : e < 0.9 ? -0.16 : 0);
      // tro hương bám mặt trên khúc thân
      if (!K && ngang < -0.35 && nz > 0.2 && bam(Math.round(dai), hang, 481) < 0.2)
        return TRO[sang > 0.6 ? 1 : 0];
      return tong(R, K ? l * 0.94 : l);
    },
    { ngua: p.ngua },
  );

  // hai chấm mắt giả vàng trên cổ bạnh
  if (!p.ngua) {
    const q = diem.reduce((a, b) => (Math.abs(b.s - 0.87) < Math.abs(a.s - 0.87) ? b : a));
    const [a, b] = [q.x - q.t[1] * -3, q.y + q.t[0] * -3];
    for (const [d, e, c] of [
      [0, 0, 0xffd850],
      [1, 0, 0xe89c20],
      [0, 1, 0xe89c20],
      [-1, 0, HUYEN[0]],
      [0, -1, HUYEN[0]],
      [1, 1, HUYEN[0]],
    ])
      if (v.dac(Math.floor(a + d), Math.floor(b + e)))
        v.px(Math.floor(a + d), Math.floor(b + e), c);
  }

  // đầu trăn: sọ bằng, má bạnh, mõm vuông; to hơn hệ rắn thường 1,16 lần
  const D0 = he(dau, p.goc);
  const D = (a, b) => D0(a * 1.16, b * 1.16);
  const R = vang(1) ? KIM : HUYEN;
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -2, 2.2, p.ham * 0.74);
      if (p.ham > 0.2) {
        t.da([D(-2, 1), D(9.4, 1.2), H(8.8, 2.8), H(-2, 3.6)], 0x5c1028);
        t.da([D(0, 2.2), H(6, 2.2), H(0, 3.2)], 0xd84c60);
      }
      t.khoi([[...H(-1.8, 3), 2.4, ...H(7, 3), 1.6]], (a, b, s) => tong(NGA, s * 0.8 + 0.12), {
        dinh: 0.4,
        day: 2.4,
      });
      t.khoi(
        [
          [...D(-4.4, 0.6), 4.6, ...D(-0.6, -0.4), 4.9],
          [...D(0.6, -0.4), 4.4, ...D(7, 0.2), 3],
          [...D(8.4, 0), 2.3],
        ],
        (a, b, s) => tong(R, s * 0.95 + 0.06),
        { dinh: 0.7, day: 5 },
      );
      // vảy mày gồ, sọc má ngà
      t.da([D(-1, -4.4), D(4.4, -3.2), D(5, -1.6), D(0, -2.4)], R[4]);
      t.net([D(-5.4, 2.6), D(0, 2.2), D(8.6, 1.8)], NGA[2]);
      t.net([D(-6.4, 0.2), D(-1, 0.4)], R[0]);
      t.net([D(-3, -4), D(-6.6, -2.4)], R[5]);
    },
    { dam: 0.5, toi: VIEN },
  );
  v.vien(VIEN, { sang: 0.76, khuat: 0.92 });

  // mắt vàng lục, đồng tử dọc
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    v.da([D(0.8, -1.9), D(4.2, -1.2), D(3.6, 0.5), D(1.2, 0.3)], p.hao ? 0xffffff : 0xd8f060);
    cham(1, 0, 0x7ca020);
    v.net([D(2.7, -1.4), D(2.5, 0)], 0x10180c);
  } else v.net([D(1, -0.6), D(3.8, -0.4)], HUYEN[0]);
  cham(8.8, -0.8, HUYEN[0]);
  if (p.ham > 0.2) {
    v.da([D(6.4, 2.2), D(8.2, 2.2), D(7, 6)], 0xfffbe8);
    v.da([D(3.6, 2.2), D(4.9, 2.2), D(4, 4.6)], 0xf0e4c8);
  } else v.net([D(-2, 3.2), D(3.6, 3), D(9, 2.6)], HUYEN[0]);
  if (p.luoi > 0) veLuoi(v, D(10, 2.4), p.luoi > 0.7 ? 5 : 3, DAT);

  // ba nén hương cắm ở lưng khoanh phía sau; trườn thì vẫn cắm trên lưng, ngả theo gió
  const chet = id === "chet" ? k : -1;
  const ngon = [];
  if (chet < 3)
    for (const [i, u] of [0.62, 0.655, 0.692].entries()) {
      const s0 = u * SO_DO.phanThan;
      const q = diem.reduce((a, b) => (Math.abs(b.s - s0) < Math.abs(a.s - s0) ? b : a));
      // gốc nén ở mặt trên của lưng tại đó, kể cả khi khúc thân đang dựng dốc
      let y = q.y;
      while (y > 3 && (chu[Math.floor(y - 1) * W + Math.floor(q.x)] ?? -1) >= 0) y--;
      const o = [q.x, Math.max(y, q.y - q.r * 2.4) + 1.6];
      const g =
        -PI / 2 +
        (i - 1) * 0.16 -
        (id === "chay" ? 0.5 : id === "di" ? 0.2 : 0) -
        (chet > 0 ? chet * 0.3 : 0);
      const dai = 12 + (i === 1 ? 2.4 : 0);
      for (let j = 0; j <= dai; j += 0.5) {
        const [a, b] = [Math.floor(o[0] + Math.cos(g) * j), Math.floor(o[1] + Math.sin(g) * j)];
        // chỉ gốc nén hương cắm vào thân, phần trên bị thân, cổ, đầu phía trước che
        if (j > 2 && v.dac(a, b) && chu[b * W + a] !== -2) continue;
        chu[b * W + a] = -2;
        const dinh = j > dai - 1.6;
        v.px(a, b, dinh ? (chet > 1 ? 0x50484c : 0xffd860) : j > dai - 3.2 ? HUONG[2] : HUONG[1]);
        if (!dinh && id !== "di" && id !== "chay" && !v.dac(a + 1, b)) v.px(a + 1, b, HUONG[0]);
      }
      const n = [o[0] + Math.cos(g) * dai, o[1] + Math.sin(g) * dai];
      ngon.push(n);
      if (chet < 2)
        // quầng đỏ quanh đầu nén
        for (const [d, e] of [
          [-1, 0],
          [1, 0],
          [0, -1],
        ])
          if (trong(n[0] + d, n[1] + e) && !v.dac(Math.floor(n[0] + d), Math.floor(n[1] + e)))
            v.phu(Math.floor(n[0] + d), Math.floor(n[1] + e), 0xff7030, 0.75);
    }
  else
    // hương gãy nằm rải trên đất
    for (const [a, l] of [
      [14, 7],
      [29, 5],
      [44, 6],
    ])
      for (let j = 0; j < l; j++)
        v.px(a + j, DAT + 1 - (j > l / 2 ? 1 : 0), HUONG[j === l - 1 ? 0 : 1]);

  const dam = p.khoi ?? 0;
  ngon.forEach((n, i) => khoi(v, n, Math.min(n[1] - 2, 17 + dam * 12), t0, chet > 0 ? 0 : dam, i));

  if (dam > 0.6)
    // khói quấn quanh mình thành hai vành, nửa trước đè lên thân
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 110; i++) {
        const g = (i / 110) * 2 * PI;
        const [a, b] = [
          Math.round(32 + Math.cos(g) * (27 - r * 4)),
          Math.round(44 - r * 15 + Math.sin(g + t0 * 2) * 4.6),
        ];
        const manh = 0.5 + 0.5 * Math.sin(g * 3 + t0 * 4 * PI + r);
        if (!trong(a, b) || (Math.sin(g) < 0 && v.dac(a, b))) continue;
        v.phu(a, b, tron(KHOI, 0xffe48c, 0.5), 0.75 * manh);
        if (trong(a, b - 1)) v.phu(a, b - 1, KHOI, 0.4 * manh);
      }
  if (p.hao) {
    // hào quang vàng: tia ngắn toả quanh đầu, chỉ vào chỗ trống
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * 2 * PI + (p.hao === 2 ? 0.2 : 0);
      for (let l = 11; l < (i % 2 ? 15 : 18) + p.hao; l++) {
        const [a, b] = [
          Math.round(dau[0] + 1 + Math.cos(g) * l),
          Math.round(dau[1] + Math.sin(g) * l),
        ];
        if (trong(a, b) && !v.dac(a, b))
          v.phu(a, b, l < 14 ? KIM[4] : KIM[3], p.hao === 1 ? 0.94 : 0.6);
      }
    }
  }

  if (p.phun) {
    // vòi độc: cung từ miệng xuống đất, rồi vũng độc sôi
    const [mx, my] = D(8.4, 3.6);
    if (p.phun < 3)
      // ba lượt: vỏ sẫm, thân lục, lõi sáng
      for (const [m0, co] of [
        [DOC[0], 1],
        [DOC[1], 0.68],
        [DOC[2], 0.34],
      ])
        for (let i = 0; i <= 80; i++) {
          const f = (i / 80) * (p.phun === 1 ? 0.8 : 1);
          const [a, b] = [mx + (56.6 - mx) * (1 - (1 - f) ** 2.4), my + (DAT - 1 - my) * f ** 1.6];
          const r = (1.7 + f * 1.3 + 0.4 * Math.sin(i * 0.7 + p.phun * 2)) * co;
          for (let e = -3; e <= 3; e++)
            for (let q = -3; q <= 3; q++)
              if (Math.hypot(e, q) <= r && trong(a + e, b + q))
                v.px(Math.floor(a + e), Math.floor(b + q), m0);
        }
    if (p.phun > 1) {
      const rx = [0, 0, 5, 7.6, 7][p.phun];
      for (let b = DAT - 2; b <= DAT + 2; b++)
        for (let a = 40; a < W - 2; a++) {
          const d = Math.hypot((a - 53.6) / rx, (b - DAT) / 2);
          if (d < 1) v.phu(a, b, DOC[d < 0.45 ? 2 : d < 0.8 ? 1 : 0], p.phun === 4 ? 0.6 : 0.95);
        }
      for (let i = 0; i < 11; i++) {
        const g = -PI * (0.12 + 0.76 * bam(i, 483));
        const l = [0, 0, 6, 11, 14][p.phun] * (0.5 + 0.6 * bam(i, 484));
        const [a, b] = [
          Math.round(54 + Math.cos(g) * l * 0.8),
          Math.round(DAT - 2 + Math.sin(g) * l),
        ];
        if (trong(a, b)) {
          v.phu(a, b, DOC[i % 3 ? 2 : 3], p.phun === 4 ? 0.5 : 0.94);
          if (trong(a, b + 1)) v.phu(a, b + 1, DOC[1], p.phun === 4 ? 0.4 : 0.9);
        }
      }
    }
  }
  bongRan(v, x, DAT, 6, 2.8);
  return v.s;
}

export const HUYEN_LAN_XA_QUAN = {
  ma: "T-24",
  w: W,
  h: 64,
  rieng: "Hương Hỏa Kim Thân",
  chu_thich:
    "Huyền Lân Xà Quân 64x64, 39 khung: mãng xà vảy đen ánh lục cuộn hai vòng, cổ bạnh dựng cao bụng ngà, ba nén hương cháy trên lưng; trườn, phun độc thành vũng, vảy hoá vàng trong khói hương, chết duỗi",
  ngay: "2026-12-25",
  soDo: SO_DO,
  xuong,
  ve,
};
