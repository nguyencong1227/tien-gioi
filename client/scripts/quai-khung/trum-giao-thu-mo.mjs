// Giao Thủ Mộ (HG-05, TÊN TẠM), 138x104: TRÙM Mộ Rồng ở Hàn Giao Lĩnh (#3434), CHỜ DUYỆT, chưa vào game; tên chờ sổ lore #3424, mã và số đo chờ bảng #3425.
// Giao già da tím than, nặng và thấp, khoác di cốt tổ tiên: sọ rồng úp làm mũ với đôi sừng dài vuốt ngược, lồng sườn ngà ôm hai bên mình, đốt sống chạy tới chót đuôi; chuông mộ bằng đồng treo dưới cổ.
// Đánh: cúi sọ lấy đà rồi húc hất lên. Động tác riêng: LONG CỐT HỘ MỘ, rung chuông, xương sườn rồng trồi khỏi đất khép thành vòm. Chết: gục, mắt sọ tắt.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai } from "./trum-thu.mjs";
import { bongGiao, veDauGiao, xuongGiao } from "./xuong-giao.mjs";
import { theMoi } from "./xuong-nguoi.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 138;
const H = 104;
const DAT = 96;
const PI = Math.PI;
const DA = [0x140e1e, 0x221a32, 0x34284a, 0x4a3a62, 0x64527c, 0x86749a, 0xb0a0bc];
const BUNG = [0x4a3c4e, 0x6c5a68, 0x8e7a80, 0xb4a09c];
const NGA = [0x54442c, 0x8a7448, 0xbca470, 0xe0d0a0, 0xf8f0d0, 0xffffff];
const DONG = [0x4a2c14, 0x8c5820, 0xcc9038, 0xf8d880];
const HON = [0xa85c10, 0xf0a020, 0xffdc60, 0xfffce0];
const U = 9;
const MOM = 0.95;

const SO_DO = {
  rong: W,
  co_the: 1.9,
  dat: DAT,
  hong: [46, 67],
  vai: [77, 64],
  dui: [16, 15],
  tay: [16, 15.4],
  co: [27, 0.36],
  ban: [5, 4.6],
  chan: [80, 41, 88, 49],
  saiDi: 20,
  saiChay: 28,
  truDi: 0.62,
  truChay: 0.34,
  nhac: 6,
  uon: 1.6,
  haToiDa: 17,
  dauSan: 83,
  coCong: 0.9,
  duoi: { dai: [7.4, 6.6, 6, 5.4, 4.8, 4], goc: 0.12, cong: 0.12, song: 0.16 },
  r: { chot: 2.6, hong: 11.6, bung: 13, vai: 13.4, co: 8.6 },
  // cúi sọ -> lùi lấy đà -> lao húc -> hất ngược -> khựng -> thu
  danh: (k, chan) =>
    [
      { x: -2, y: 2, nghieng: -0.06, co_: -0.3, dau: -0.1, duoi: 0.1, chan: chan([0, 0, 0, 0]) },
      {
        x: -6,
        y: 5,
        nghieng: -0.1,
        co_: -0.66,
        dau: -0.06,
        duoi: 0.4,
        chan: chan([-2, 0, 0, 0]),
      },
      {
        x: 5,
        y: 3,
        nghieng: -0.06,
        co_: -0.62,
        dau: 0.1,
        ham: 0.3,
        duoi: 0.2,
        huc: 1,
        chan: chan([8, -4, 6, -2], [4, 0, 0, 0]),
      },
      {
        x: 5,
        y: 0,
        nghieng: 0.14,
        co_: 0.1,
        dau: 0.34,
        ham: 0.8,
        duoi: -0.1,
        huc: 2,
        chan: chan([8, -3, 6, -2]),
      },
      {
        x: 3,
        y: 1,
        nghieng: 0.08,
        co_: 0,
        dau: 0.2,
        ham: 0.5,
        duoi: 0,
        huc: 3,
        chan: chan([6, -2, 4, 0]),
      },
      { x: 0, y: 1, co_: -0.12, dau: 0, duoi: 0.06, chan: chan([2, 0, 2, 0]) },
    ][k],
  rieng: (k, chan) => ({
    y: [3, 5, 2, 0, 0.4, 0.6][k],
    nghieng: [-0.04, -0.08, 0.04, 0.1, 0.08, 0.02][k],
    co_: [-0.2, -0.4, 0, 0.16, 0.12, 0][k],
    dau: [-0.1, -0.2, 0.16, 0.34, 0.26, 0][k],
    ham: [0, 0, 0.5, 1, 0.7, 0.1][k],
    duoi: [0.05, 0.16, 0.24, 0.3, 0.26, 0.1][k],
    van: k + 1,
    chan: chan([1.4, -1.4, 1.4, -1.4].map((a) => a * [0.5, 1, 1, 1, 0.8, 0.3][k])),
  }),
};
const giu = ([a, b]) => [Math.max(3, Math.min(W - 4, a)), Math.max(3, Math.min(DAT, b))];

/** Khúc xương cong qua các điểm [x, y, r], tô ngà; `toi` cho xương ở xa, `lui` cắt bớt chót. */
function xuongCong(v, Q, toi = 0, dam = 0.6) {
  const q = Q.map(([a, b, r]) => [...giu([a, b]), r]);
  lop(
    v,
    (s) =>
      s.khoi(
        q.slice(1).map((e, i) => [...q[i], ...e]),
        (a, b, l) => tong(NGA, l * 0.86 + 0.04 - toi),
        { dinh: 0.35, day: 2.2 },
      ),
    { dam },
  );
}

/** Chân: đùi nở phủ vảy, ống chân bọc mảnh xương, bàn bè ba vuốt dài. `toi` làm tối chi ở xa. */
function veChan(v, c, truoc, toi = 0) {
  const r = 6.4;
  const san = (q, le) => Math.min(q, DAT + 0.6 - le);
  const [bx, by] = [c.ban[0] + 0.6, san(c.ban[1], 0)];
  const gap = [c.gap[0], san(c.gap[1], r * 0.8)];
  const co = [c.co[0], san(c.co[1], r * 0.7)];
  lop(
    v,
    (s) => {
      s.khoi(
        [
          [...c.goc, r * (truoc ? 1.1 : 1.4), ...gap, r * 0.82],
          [...gap, r * 0.82, ...co, r * 0.64],
          [...co, r * 0.64, bx, san(by, r * 0.62), r * 0.62],
          [bx, san(by, 2.8), 2.8, bx + 4, san(by, 2.6), 2.4],
        ],
        (a, b, l) => {
          // vảy so le bám theo gốc chân nên không trôi khi bước
          const [m, n] = [Math.round(a - c.goc[0]), Math.round(b - c.goc[1])];
          const vay = n % 4 === 0 && (m + (n % 8 === 0 ? 0 : 2)) % 4 !== 0 && b < co[1];
          return tong(DA, l * 0.94 - toi - (vay ? 0.14 : 0));
        },
        { dinh: 0.45, day: 3.4 },
      );
    },
    { dam: toi ? 0.3 : 0.6 },
  );
  // ống xương che cẳng chân
  const [dx, dy] = [co[0] - gap[0], co[1] - gap[1]];
  const l = Math.hypot(dx, dy) || 1;
  const n = dy > 0 ? [dy / l, -dx / l] : [-dy / l, dx / l]; // phía trước ống chân
  const E = (f, e, rr) => [gap[0] + dx * f + n[0] * e, san(gap[1] + dy * f + n[1] * e, rr), rr];
  xuongCong(v, [E(-0.1, 1.6, 2.8), E(0.4, 2, 2.2), E(0.95, 2, 1.4)], toi * 1.4, 0.4);
  for (const j of [-2.6, 0.8, 4.2]) {
    const o = giu([bx + j + 1, by - 1.6]);
    v.da(
      [[o[0] - 1.4, o[1] - 1.4], [o[0] + 1.4, o[1] - 1], giu([o[0] + 3, by + 0.6])],
      NGA[toi ? 2 : 4],
    );
  }
}

/** Lồng sườn khoác trên mình: từng rẻ xương từ sống lưng cong ôm xuống bụng. */
function longSuon(v, x) {
  const { diem, sHong, sVai } = x;
  for (let i = 0; i < 5; i++) {
    const s = sHong - 0.02 + ((sVai - sHong) * (i + 0.2)) / 4.6;
    const q = diem.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
    const n = [q.t[1], -q.t[0]]; // ra phía lưng
    const E = (doc, ngang, r) => [
      q.x + n[0] * q.r * doc + q.t[0] * ngang,
      q.y + n[1] * q.r * doc + q.t[1] * ngang,
      r,
    ];
    xuongCong(v, [E(1, 0, 2), E(0.5, -2.6, 1.9), E(-0.1, -2.8, 1.6), E(-0.66, 0.4, 0.9)]);
  }
}

/** Chuông mộ treo dưới cổ, lắc theo `g`. */
function chuong(v, o, g) {
  const D = (a, b) =>
    giu([o[0] + a * Math.cos(g) - b * Math.sin(g), o[1] + a * Math.sin(g) + b * Math.cos(g)]);
  v.net([D(0, -2), D(0, 3)], DONG[0]);
  lop(
    v,
    (s) => {
      s.da(
        [D(-2, 3), D(2, 3), D(3.4, 6), D(3.8, 10), D(5, 12), D(-5, 12), D(-3.8, 10), D(-3.4, 6)],
        (a) => DONG[a < o[0] - 2 ? 2 : a < o[0] ? 3 : a < o[0] + 2.6 ? 2 : 1],
      );
      s.net([D(-3.6, 9), D(3.6, 9)], DONG[0]);
      s.px(...D(0, 13), DONG[1]);
    },
    { dam: 0.4 },
  );
}

/** Sừng rồng: từ thái dương vuốt ngược ra sau rồi ngóc lên, có một nhánh ngắn. */
function sung(v, D, dx, toi) {
  const L = (Q) => Q.map(([a, b, r]) => [...D(a + dx, b), r]);
  xuongCong(
    v,
    L([
      [-5, -10, 2],
      [-7, -15.4, 0.7],
    ]),
    toi,
    0.3,
  );
  xuongCong(
    v,
    L([
      [0, -6, 3.2],
      [-6, -10.4, 2.8],
      [-14, -12, 2.2],
      [-20, -15.4, 1.6],
      [-23, -21, 0.7],
    ]),
    toi,
    0.4,
  );
}

/** Sọ rồng úp ngoài đầu: vòm sọ, sống mũi, hốc mắt sâu, răng hàm trên. */
function soRong(v, D, song) {
  lop(
    v,
    (s) =>
      s.khoi(
        [
          [...D(-3.6, -2), 8],
          [...D(1, -2.8), 6.6, ...D(10, -1.4), 4.4],
          [...D(10, -1.4), 4.4, ...D(18.6, 0), 4],
        ],
        (a, b, l) => tong(NGA, l * 0.84 + 0.1),
        { dinh: 0.7, day: 4 },
      ),
    { dam: 0.5 },
  );
  // hốc mắt, khe mũi, đường nứt
  v.da([D(-0.4, -4.6), D(5.6, -4), D(6.2, -0.6), D(2, 0.8), D(-0.8, -1)], NGA[0]);
  v.da([D(0.4, -3.8), D(5, -3.2), D(5.2, -1), D(2, 0)], 0x140a10);
  v.da([D(16, -2.6), D(19, -2), D(18, 0)], NGA[0]);
  v.net([D(-9, -4), D(-6, -3), D(-5.4, 0), D(-3, 1.4)], NGA[1]);
  v.net([D(7.6, -3), D(14.6, -2)], NGA[1]);
  if (song) {
    v.da([D(1, -3), D(4.4, -2.6), D(4.6, -1), D(2, -0.6)], HON[1]);
    v.net([D(2, -2), D(4, -1.8)], HON[2]);
    v.px(...D(3, -2).map(Math.floor), HON[3]);
  }
  // răng thõng xuống
  for (const [a, l] of [
    [5, 2],
    [8.4, 3],
    [11.8, 2],
    [15, 3.4],
    [18.6, 4],
  ])
    v.da([D(a - 1.2, 3), D(a + 1.2, 3), D(a + 0.2, 3.6 + l)].map(giu), NGA[4]);
}

/** Vòm xương sườn trồi khỏi đất; `n` 1..6, `truoc` = hàng trước thân. */
function vomXuong(v, n, truoc) {
  const lan = [0, 0, 0.24, 0.7, 1, 1, 0.4][n];
  if (!lan) return;
  // [gốc, hướng, vươn vào, cao]
  const COT = truoc
    ? [
        [22, 1, 9, 26],
        [116, -1, 9, 24],
      ]
    : [
        [9, 1, 46, 78],
        [29, 1, 36, 90],
        [108, -1, 34, 90],
        [128, -1, 44, 78],
      ];
  for (const [c, h, vuon, cao] of COT) {
    const r = truoc ? 2.8 : 3.4;
    // một phần tư elip: chân dựng đứng, chót khép vào đỉnh vòm; chưa trồi hết thì phần gốc còn dưới đất
    const Q = Array.from({ length: 13 }, (_, i) => {
      const f = i / 12;
      const g = (f * PI) / 2;
      return [
        c + h * vuon * (1 - Math.cos(g)),
        DAT - cao * (Math.sin(g) - 1 + lan),
        r * (1 - f * 0.72) + (i % 4 === 2 ? 0.5 : 0),
      ];
    }).filter((q) => q[1] <= DAT);
    if (Q.length < 2) continue;
    xuongCong(
      v,
      [[Q[0][0], DAT - r, r], ...Q.filter((q) => q[1] < DAT - r)],
      truoc ? 0 : 0.12,
      0.4,
    );
    // vân cổ cháy sáng dọc thân xương
    if (n === 4 || n === 5)
      for (const i of [2, 4, 6, 8]) {
        const q = Q[i];
        if (q) v.net([giu([q[0], q[1] - 1.6]), giu([q[0], q[1] + 1.6])], HON[n === 4 ? 2 : 1]);
      }
    // đất đá bật quanh gốc: từng cục lởm chởm
    for (let i = 0; i < 7; i++) {
      const [a, rr] = [Q[0][0] + (i - 3) * 2.4, 1.8 + bam(i, c, 471) * 1.8];
      v.da(
        [
          [a - rr, DAT + 1],
          [a - rr * 0.4, DAT + 1 - rr * 2.4],
          [a + rr * 0.6, DAT + 1 - rr * 1.7],
          [a + rr, DAT + 1],
        ].map(giu),
        i % 2 ? 0x5a5a68 : 0x82848f,
      );
    }
  }
}

function ve(id, k0) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k0, SO_DO);
  const { p, chan, diem, t, k } = x;
  const chet = id === "chet" ? k : 0;
  const nam = chet > 2;
  if (chet > 1) {
    // gục: hàm khép bớt, sọ ngửa lên vừa đủ gối trên đất, không cắm xuống
    p.ham *= 0.5;
    x.gocDau = Math.max(x.gocDau, -0.26);
  }
  const n = p.van ?? 0;
  const lay = Math.sin(t * 2 * PI);

  if (n) vomXuong(v, n, false);
  veChan(v, chan[2], true, 0.2);
  veChan(v, chan[3], false, 0.2);
  // chót đuôi: chùm gai xương
  {
    const q = diem[3];
    const g = Math.atan2(-q.t[1], -q.t[0]);
    const o = [q.x, Math.min(DAT - 3, q.y)];
    for (const [e, l] of [
      [0.62, 9],
      [-0.62, 9],
      [0, 13],
    ])
      gai(v, DAT, o, g + e, l, 2.8, [NGA[1], NGA[2], NGA[4], NGA[5]]);
  }
  const chu = toThan(v, x, ({ dai, ngang, sang }) => {
    if (ngang > 0.56) return tong(BUNG, sang * 0.9 + 0.1 - (Math.round(dai) % 5 === 0 ? 0.26 : 0));
    const hang = Math.floor((ngang + 1) * 4);
    const lech = dai + (hang % 2) * 2.6;
    const e = ((lech % 5.2) + 5.2) % 5.2;
    const seo = bam(Math.floor(lech / 5.2), hang, 472) > 0.9 ? 0.14 : 0; // vảy bạc màu vì tuổi
    return tong(DA, sang * 0.92 + 0.04 - (e < 1.1 ? 0.15 : 0) + seo);
  });
  // đốt sống rồng dọc lưng
  const dai = diem.at(-1).dai;
  for (let i = 0; i < 13; i++) {
    const f = 0.1 + (i / 12) * 0.76;
    const g = chanGai(v, x, chu, dai * f);
    if (!g) continue;
    const l = (4 + 5.4 * Math.sin(PI * f)) * (nam ? 0.8 : 1);
    gai(v, DAT, [g.x, g.y], Math.atan2(g.u[1], g.u[0]) - 0.4, l, 2.6, [
      NGA[1],
      NGA[2],
      NGA[4],
      NGA[5],
    ]);
  }
  longSuon(v, x);
  veChan(v, chan[1], false);
  veChan(v, chan[0], true);
  // bả vai xương úp trên khớp chân trước
  {
    const [a, b] = chan[0].goc;
    xuongCong(v, [
      [a - 4, b - 7, 3.4],
      [a + 1, b - 1, 4.4],
      [a + 3, b + 5, 2],
    ]);
  }
  // chuông ở gốc cổ, phía ngực
  if (!nam) {
    const q = diem.at(-13);
    chuong(
      v,
      [q.x - q.t[1] * q.r * 0.9, q.y + q.t[0] * q.r * 0.9],
      n ? [0, 0.3, -0.5, 0.6, -0.5, 0.4, -0.2][n] : 0.14 * lay + (p.huc ? -0.4 : 0),
    );
  }
  const D = veDauGiao(v, x, {
    R: DA,
    BUNG,
    u: U,
    mom: MOM,
    sau: (_, D) => sung(v, D, 4, 0.22),
    truoc: (_, D) => {
      soRong(v, D, p.mat);
      sung(v, D, -3, 0);
    },
  });
  if (n) vomXuong(v, n, true);
  v.vien(0x0a0612, { sang: 0.8, khuat: 0.94 });

  // hồn hoả rỉ khỏi hốc mắt, kéo ngược ra sau
  if (p.mat)
    for (let i = 0; i < 9; i++) {
      const f = (i / 9 + t) % 1;
      const [a, b] = giu(D(2 - f * 9, -5 - f * 5 - 1.4 * Math.sin(f * 6 + i)));
      v.phu(a, b, HON[f < 0.3 ? 2 : f < 0.65 ? 1 : 0], 0.95 * (1 - f * 0.5));
    }
  if (p.huc > 1) {
    // vệt húc hất: cung sáng trước mõm, mảnh xương và bụi đá văng
    const m = p.huc === 2;
    for (let i = 0; i <= 60; i++) {
      const g = 0.9 - (i / 60) * 2;
      for (let w = 0; w < (m ? 4 : 1.6) * Math.sin((PI * i) / 60); w += 0.5) {
        const [a, b] = [104 + Math.cos(g) * (29 - w), 66 + Math.sin(g) * (34 - w)];
        if (a < W - 3 && b < DAT && !v.dac(Math.round(a), Math.round(b)))
          v.px(a, b, HON[w < 1 ? 3 : w < 2.4 ? 2 : 1]);
      }
    }
  }
  if (p.huc)
    for (let i = 0; i < 12; i++) {
      const [a, b] = giu([96 + bam(i, 473) * 36, DAT - bam(i, 474) * [0, 6, 20, 12][p.huc]]).map(
        Math.round,
      );
      if (!v.dac(a, b)) v.px(a, b, i % 3 ? 0x6c6c7a : 0xa8a8b4);
    }
  if (n === 4 || n === 5)
    for (let i = 0; i < 20; i++) {
      const [a, b] = giu([8 + bam(i, 475) * 122, 14 + bam(i, 476) * 76 - (n - 4) * 5]);
      if (!v.dac(Math.round(a), Math.round(b))) v.px(a, b, HON[1 + (i % 3)]);
    }
  bongGiao(v, x, DAT, 7);
  return v.s;
}

export const GIAO_THU_MO = {
  ma: "HG-05",
  the: { ...theMoi("HG-05", "Giao Thủ Mộ", W, H), nhom: "T" },
  w: W,
  h: H,
  rieng: "Long Cốt Hộ Mộ",
  chu_thich:
    "Giao Thủ Mộ (tên tạm) 138x104, 39 khung: giao già khoác giáp xương rồng, chuông mộ; thở, đi, chạy, cúi sọ húc hất, trúng đòn, chết gục, gọi sườn rồng trồi đất khép vòm",
  ngay: "2026-12-29",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
