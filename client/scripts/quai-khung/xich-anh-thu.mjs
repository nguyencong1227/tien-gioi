// Xích Ảnh Thủ (Q-47), 88x80: dây xích của phong ấn kết thành HÌNH NGƯỜI đứng canh lối lên cửa trời; bên trong chỉ là bóng tối quanh một đốm ấn sáng lam, trán dán bùa.
// Mỗi mắt xích vẽ thật (mắt nằm, mắt nghiêng xen nhau) chạy dọc tay chân và quấn chéo quanh mình. Tay gần kéo quả chuỳ gai trên dây dài, tay xa còn vòng cùm gãy.
// Đánh: quay chuỳ qua đầu rồi quật xuống trước mặt. Chết: ấn tắt, xích rời ra đổ thành đống. Động tác riêng: BUNG XÍCH, sáu dây từ lưng vươn ra như quạt.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { lerp } from "./dong-tac.mjs";
import { haiChan, haiTay, xuongVien } from "./xuong-vien.mjs";
import { soKhung, theMoi, vetCao } from "./xuong-nguoi.mjs";

const W = 88;
const H = 80;
const DAT = 73;
const TOI = [0x080a12, 0x10141f, 0x1a2030, 0x262e42, 0x343e56];
const SAT = [0x20262f, 0x3a434f, 0x5b6575, 0x828d9c, 0xaeb8c4, 0xdce3ea, 0xffffff];
const AN = [0x1c5c9c, 0x4cb0ec, 0xb0e8ff, 0xffffff];
const BUA = [0xa88430, 0xe4c464, 0xfbeeb0];
const SON = 0xb02c24;

const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [36, 48.6],
  than: 1.5,
  dai: 19,
  co: [10.4, -0.5],
  dui: [11.6, 11.8],
  tay: [12.4, 12],
  chanX: [30, 43],
  tayV: [
    [-3, 21],
    [12, 18],
  ],
  r: { hong: 7.6, bung: 8.6, vai: 11.6, so: 7, tay: 3, chan: 3.6 },
  saiDi: 12,
  saiChay: 17,
  truDi: 0.68,
  truChay: 0.52,
  nhac: 4,
  dong: {
    tho: (k) => ({
      tho: [0, 0.5, 1, 0.5][k],
      y: [0, 0.2, 0.6, 0.3][k],
      dau: [0, 0, -0.05, -0.03][k],
      an: [0.4, 0.7, 1, 0.7][k],
      qua: [11 + [0, 0.6, 0, -0.6][k], 23],
    }),
    di: (k, t) => ({
      tay: haiTay(
        [-1 - 3 * Math.cos(t * 2 * Math.PI), 20.6],
        [9 + 6 * Math.cos(t * 2 * Math.PI), 18],
      ),
      y: -0.7 * Math.cos(t * 4 * Math.PI),
      an: 0.6,
      qua: [-13 - 2 * Math.cos(t * 2 * Math.PI), 23], // chuỳ kéo lê phía sau
    }),
    chay: (k, t) => ({
      than: -0.2,
      dau: 0.1,
      tay: haiTay(
        [-7 - 2 * Math.cos(t * 2 * Math.PI), 17],
        [11 + 8 * Math.cos(t * 2 * Math.PI), 14],
      ),
      y: 1 - 1.6 * Math.abs(Math.sin(t * 2 * Math.PI)),
      an: 0.9,
      qua: [-14, 13 + 5 * Math.sin(t * 2 * Math.PI)],
    }),
    danh: (k) =>
      [
        { x: -1, y: 1, than: 0.02, tay: haiTay([4, 19], [13, 14]), an: 0.6, qua: [-16, 18] },
        {
          x: -3,
          y: 0.6,
          than: 0.12,
          dau: 0.1,
          chan: haiChan([-2, 1]),
          tay: haiTay([-3, -20], [16, 6]),
          an: 0.8,
          qua: [-20, 6],
        },
        {
          x: -3,
          y: 0,
          than: 0.14,
          dau: 0.16,
          chan: haiChan([-2, 2]),
          tay: haiTay([6, -22], [17, 2]),
          an: 1,
          qua: [-15, -2],
        },
        {
          x: -4,
          y: 6,
          than: -0.42,
          dau: 0.12,
          chan: haiChan([-7, 3]),
          tay: haiTay([19, 8], [2, 18]),
          an: 1,
          qua: [21, 22],
          quat: 1,
        },
        {
          x: -4,
          y: 6.6,
          than: -0.44,
          dau: 0.08,
          chan: haiChan([-7, 3]),
          tay: haiTay([17, 13], [2, 18]),
          an: 0.8,
          qua: [23, 22],
          quat: 2,
        },
        {
          x: -2,
          y: 2,
          than: -0.14,
          chan: haiChan([-3, 1]),
          tay: haiTay([8, 19], [10, 17]),
          an: 0.5,
          qua: [16, 23],
        },
      ][k],
    trung: (k) =>
      [
        {
          x: -2,
          y: 1,
          than: 0.2,
          dau: 0.3,
          tay: haiTay([6, 16], [19, 4]),
          an: 0.1,
          qua: [14, 14],
          toe: 1,
        },
        {
          x: -3,
          y: 2.4,
          than: 0.1,
          dau: -0.14,
          tay: haiTay([3, 20], [16, 13]),
          an: 0.2,
          qua: [15, 22],
          toe: 2,
        },
        { x: -1, y: 1, than: 0.02, tay: haiTay([-1, 21], [13, 17]), an: 0.4, qua: [12, 23] },
      ][k],
    chet: (k) =>
      [
        {
          x: -1.6,
          y: 1,
          than: 0.22,
          dau: 0.36,
          tay: haiTay([8, 12], [20, 0]),
          an: 1,
          qua: [14, 16],
          toe: 1,
        },
        {
          x: -2,
          y: 8,
          than: -0.08,
          dau: -0.2,
          tay: haiTay([1, 21], [14, 18]),
          an: 0.4,
          qua: [15, 23],
          toe: 2,
        },
        {
          x: -3,
          y: 14,
          than: -0.3,
          dau: -0.4,
          chan: haiChan([-5, 3]),
          tay: haiTay([4, 22], [16, 18]),
          an: 0.2,
          qua: [18, 23],
          toe: 3,
        },
        { an: 0, y: 15 },
        { an: 0, y: 16 },
        { an: 0, y: 16.4 },
      ][k],
    rieng: (k) => {
      const n = [0.25, 0.7, 1, 1, 0.65, 0.2][k];
      return {
        y: 1.6 * n,
        than: 0.12 * n,
        dau: 0.2 * n,
        chan: haiChan([-2 * n, 2 * n]),
        tay: haiTay([lerp(-3, -14, n), lerp(21, 13, n)], [lerp(12, 21, n), lerp(18, 6, n)]),
        an: 0.4 + 0.6 * n,
        qua: [lerp(11, 6, n), 23],
        bung: n,
      };
    },
  },
};

/** Một mắt xích tâm (cx, cy) theo hướng `g`: `nam` = nhìn thẳng (vòng bầu dục có lỗ), không thì nhìn nghiêng (thanh dày). `co` = nửa dài. */
function veMat(v, cx, cy, g, nam, co, toi) {
  const [c, s] = [Math.cos(g), Math.sin(g)];
  const day = nam ? co * 0.74 : co * 0.36;
  const R = Math.ceil(co + 1);
  for (let y = Math.floor(cy - R); y <= cy + R; y++)
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      if (x < 2 || y < 2 || x > W - 3 || y > DAT + 0.5) continue;
      const [dx, dy] = [x + 0.5 - cx, y + 0.5 - cy];
      const [u, w] = [(dx * c + dy * s) / co, (-dx * s + dy * c) / day];
      const d = u * u + w * w;
      if (d > 1.08) continue;
      if (nam && d < 0.3) {
        if (co > 2.4) v.px(x, y, TOI[1]);
        continue;
      }
      // sáng từ trên-trái
      const l = 0.62 - (dx * 0.52 + dy * 0.66) * (0.34 / co) * 1.5 - toi;
      v.px(x, y, tong(SAT, l));
    }
}
/** Dây xích theo đường gấp `pts`: mắt nằm và mắt nghiêng xen nhau, cách đều. */
function veXich(v, pts, co, toi = 0) {
  const buoc = co * 1.42;
  let con = 0; // quãng còn lại tới mắt kế, tính cả qua khúc gấp
  let i = 0;
  const mat = [];
  for (let j = 0; j + 1 < pts.length; j++) {
    const [[a, b], [c, d]] = [pts[j], pts[j + 1]];
    const l = Math.hypot(c - a, d - b);
    const g = Math.atan2(d - b, c - a);
    let q = con;
    for (; q <= l; q += buoc)
      mat.push([a + Math.cos(g) * q, b + Math.sin(g) * q, g, i++ % 2 === 0]);
    con = q - l;
  }
  // mắt nghiêng nằm dưới, mắt nằm đè lên
  for (const nam of [false, true])
    for (const m of mat) if (m[3] === nam) veMat(v, m[0], m[1], m[2], nam, co, toi);
}
/** Đường võng từ `a` tới `b`, thòng xuống `vong` px. */
const duong = (a, b, vong, n = 10) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [
      lerp(a[0], b[0], t),
      Math.min(DAT - 1.6, lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * vong),
    ];
  });
function veChuy(v, [cx, cy], r) {
  lop(v, (t) => {
    for (let i = 0; i < 8; i++) {
      const g = (i / 8) * 2 * Math.PI + 0.2;
      for (let j = r - 1; j < r + 2.8; j += 0.5) {
        const [a, b] = [cx + Math.cos(g) * j, Math.min(DAT + 0.4, cy + Math.sin(g) * j)];
        if (a < 2 || b < 2 || a > W - 3) continue;
        t.px(a, b, SAT[j > r + 1.4 ? 5 : 3]);
        if (j < r + 1) t.px(a + 0.8, b, SAT[2]);
      }
    }
    t.khoi([[cx, cy, r]], (a, b, s) => tong(SAT, s * 0.8), { dinh: 0.3, day: 3.4 });
    t.px(cx - 1.6, cy - 1.8, SAT[6]);
  });
}
/** Đốm ấn: vòng khắc quanh lõi sáng. */
function veAn(v, [cx, cy], an) {
  for (let j = -6; j <= 6; j++)
    for (let i = -6; i <= 6; i++) {
      const d = Math.hypot(i, j);
      const [a, b] = [Math.round(cx) + i, Math.round(cy) + j];
      if (d > 5.6 || b > DAT) continue;
      if (d > 4.4) v.px(a, b, SAT[i + j < 0 ? 5 : 2]);
      else if (an <= 0) v.px(a, b, TOI[d > 2 ? 1 : 2]);
      else if (d > 3.2) v.px(a, b, TOI[0]);
      else v.px(a, b, AN[d < 1 + an ? 3 : d < 1.6 + an ? 2 : 1]);
    }
  if (an > 0.3)
    // song xích chữ thập giam lõi
    for (let i = -4; i <= 4; i++) {
      if (Math.abs(i) < 2) continue;
      v.px(Math.round(cx) + i, Math.round(cy), SAT[3]);
      v.px(Math.round(cx), Math.round(cy) + i, SAT[3]);
    }
}
function veDau(v, x, an) {
  const r = SO_DO.r.so;
  const D = he(x.dau, x.gocDau);
  lop(v, (t) =>
    t.khoi(
      [
        [...D(0, 0), r],
        [...D(1, r * 0.4), r * 0.8],
      ],
      (a, b, s) => tong(SAT, s * 0.7 - 0.04),
      { dinh: 0.5, day: 4 },
    ),
  );
  // xích quấn hai vòng quanh đầu
  lop(v, (t) => {
    veXich(
      t,
      [D(-r * 0.9, -r * 0.1), D(-r * 0.4, -r * 0.86), D(r * 0.5, -r * 0.92), D(r * 1, -r * 0.4)],
      2.2,
    );
    veXich(t, [D(-r * 0.8, r * 0.7), D(0, r * 1.02), D(r * 0.9, r * 0.9)], 2.2);
  });
  // khe mắt
  v.da(
    [D(-r * 0.2, -r * 0.24), D(r * 1.06, -r * 0.24), D(r * 1.02, r * 0.4), D(-r * 0.2, r * 0.4)],
    TOI[0],
  );
  if (an > 0.05)
    for (const e of [0.2, 0.74]) {
      const [a, b] = D(r * e, r * 0.06).map(Math.floor);
      v.px(a, b, AN[3]);
      v.px(a + 1, b, AN[2]);
      v.px(a - 1, b, AN[1]);
      if (an > 0.8) v.px(a - 1, b - 1, AN[1]);
    }
  // lá bùa dán lệch trên trán, nét son ngoằn ngoèo (không phải chữ)
  const phat = x.p.dau * 2;
  v.da(
    [
      D(-r * 0.74, -r * 0.94),
      D(-r * 0.12, -r * 1.12),
      D(-r * 0.04 + phat, r * 0.62),
      D(-r * 0.66 + phat, r * 0.62),
    ],
    (a, b) => BUA[(a + b * 3) % 7 === 0 ? 1 : 2],
  );
  v.net(
    [D(-r * 0.5, -r * 0.7), D(-r * 0.26, -r * 0.4), D(-r * 0.54, -r * 0.1), D(-r * 0.26, r * 0.24)],
    SON,
  );
}
/** Đống xích lúc chết: gò mắt xích chồng nhau, mũ và chuỳ nằm trên; `s` = độ cao còn lại. */
function veDong(v, k) {
  const [cao, rong] = [
    [34, 27],
    [27, 32],
    [24, 34],
  ][k - 3];
  const cx = 38;
  lop(v, (t) =>
    t.khoi(
      [
        [cx - rong + 9, DAT - 6, 7, cx + rong - 9, DAT - 6, 7],
        [cx - 3, DAT - cao + 12, 11.5, cx + 2, DAT - 10, 11],
      ],
      (a, b, s) => (b > DAT ? null : tong(TOI, s * 0.9)),
      { dinh: 2.4, day: 5 },
    ),
  );
  const mat = [];
  for (let i = 0; i < 150; i++) {
    const a = cx + (bam(i, 81) * 2 - 1) * rong;
    const q = 1 - ((a - cx) / rong) ** 2;
    const b = DAT - 1.8 - bam(i, 82) * (cao - 3) * q ** 0.8;
    mat.push([a, b, bam(i, 83) * Math.PI, i % 3 !== 0]);
  }
  mat.sort((a, b) => a[1] - b[1]);
  lop(v, (t) => {
    for (const [a, b, g, nam] of mat) veMat(t, a, b, g, nam, 2.9, (b - DAT + cao) * 0.004);
  });
  const y = DAT - cao - [1, -1, -2][k - 3];
  veDau(
    v,
    { dau: [cx + 8 + (k - 3) * 2, y + 6], gocDau: [-0.4, -0.7, -0.76][k - 3], p: { dau: 0 } },
    0,
  );
  veAn(v, [cx - 8, DAT - cao * 0.42], 0);
  veChuy(v, [77, DAT - 6], 5.4);
  veXich(v, duong([cx + rong - 6, DAT - 4], [72, DAT - 3], 2, 5), 2.4);
}

function ve(id, k0) {
  const k = k0 % soKhung(id);
  const f = k / soKhung(id);
  const v = new Tranh(W, H);
  const x = xuongVien(id, k, SO_DO);
  const { p, hong, vai, chan } = x;
  const an = p.an ?? 0.5;
  const trong = (a, b) => a > 1 && b > 1 && a < W - 2 && b <= DAT;
  if (id === "chet" && k > 2) {
    veDong(v, k);
    v.vien(0x05070c, { sang: 0.8, khuat: 0.94 });
    for (let i = 0; i < 8; i++) {
      // hơi ấn thoát lên
      const [a, b] = [22 + i * 5, 36 - (k - 3) * 9 - bam(i, 85) * 9];
      if (trong(a, b))
        for (const j of [0, 1, 2]) v.phu(a, b + j, AN[1], (0.7 - j * 0.2) * (1 - (k - 3) * 0.3));
    }
    v.bong(40, DAT + 1, 40, 2.4, 78);
    return v.s;
  }
  const T = x.T;
  if (p.bung)
    // sáu dây từ lưng vươn ra như quạt, đầu dây là móc
    for (let i = 0; i < 6; i++) {
      const g = -Math.PI * (0.06 + (i / 5) * 0.96) + Math.sin(f * 2 * Math.PI + i) * 0.05;
      const l = (30 + (i % 2) * 5) * p.bung;
      const G = [vai[0] - 2, vai[1] + 4];
      const pts = Array.from({ length: 9 }, (_, j) => {
        const q = j / 8;
        const h = g + Math.sin(q * 3.4 + i + f * 5) * 0.16;
        return [
          Math.max(6, Math.min(W - 7, G[0] + Math.cos(h) * l * q * 1.16)),
          Math.max(6, Math.min(DAT - 3, G[1] + Math.sin(h) * l * q)),
        ];
      });
      lop(v, (t) => veXich(t, pts, 2.5, 0.12), { dam: 0.3 });
      const [a, b] = pts[8];
      v.da(
        [
          [a - 2, b - 1],
          [a + Math.cos(g) * 4, b + Math.sin(g) * 4],
          [a + 2, b + 1],
        ],
        AN[2],
      );
    }
  const veChi = (c, r, toi, laChan) => {
    lop(v, (t) => {
      t.khoi(
        [
          [...c.goc, r + 0.6, ...c.gap, r],
          [...c.gap, r, c.ban[0], c.ban[1] - (laChan ? 2 : 0), r * 0.9],
        ],
        (a, b, s) => tong(TOI, s - toi * 0.6),
        { dinh: 0.5, day: 3 },
      );
      if (laChan) {
        // bàn chân: khối cùm sắt
        const [a, b] = c.ban;
        const y = b + 2;
        t.da(
          [
            [a - 5, y + 0.6],
            [a - 4.4, y - 5],
            [a + 2, y - 5.6],
            [a + 6.6, y - 2.6],
            [a + 7, y + 0.6],
          ],
          (m, n) => tong(SAT, 0.66 - toi - (n - y + 5) * 0.06),
        );
      }
      const q = laChan ? [c.ban[0], c.ban[1] - 4] : c.ban;
      veXich(t, [c.goc, c.gap, q], 3.5, toi);
    });
  };
  const veCum = ([a, b], g, toi) =>
    // vòng cùm ở cổ tay
    lop(v, (t) => veMat(t, a, Math.min(b, DAT - 4), g + Math.PI / 2, true, 4.8, toi));

  veChi(chan[3], SO_DO.r.chan, 0.24, true);
  veChi(chan[2], SO_DO.r.tay, 0.22, false);
  {
    const c = chan[2];
    const g = Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
    veCum(c.ban, g, 0.18);
    // khúc xích đứt đung đưa dưới cùm
    const lac = Math.sin(f * 2 * Math.PI) * 1.6;
    veXich(
      v,
      [
        [c.ban[0], c.ban[1] + 4],
        [c.ban[0] + lac, Math.min(DAT - 2, c.ban[1] + 12)],
      ],
      2.2,
      0.16,
    );
  }
  veChi(chan[1], SO_DO.r.chan, 0, true);
  // mình: bóng tối, bốn vòng xích quấn chéo
  const B = T(0, 0.6);
  B[1] = Math.min(B[1], DAT - 9);
  lop(v, (t) => {
    t.khoi(
      [
        [...hong, SO_DO.r.hong, ...B, SO_DO.r.bung + p.tho * 0.4],
        [...B, SO_DO.r.bung + p.tho * 0.4, ...vai, SO_DO.r.vai],
      ],
      (a, b, s) => tong(TOI, s * 0.95),
      { dinh: 1.2, day: 5 },
    );
    const phu = new Tranh(W, H);
    for (const [u, r, h] of [
      [-7.4, 7.6, 2.6],
      [-0.6, 9, -3],
      [6.6, 11.4, 3],
      [13.6, 10.6, -2.6],
    ])
      veXich(phu, [T(u - h, -r), T(u + 0.4, 0), T(u + h, r)], 3.3, u < -3 ? 0.08 : 0);
    // xích chỉ nằm trên mình (dải đầu cuối không thò ra ngoài quá một điểm)
    for (let b = 0; b < H; b++)
      for (let a = 0; a < W; a++)
        if (phu.dac(a, b) && (t.dac(a, b) || t.dac(a - 1, b) || t.dac(a + 1, b)))
          t.px(a, b, phu.mau(a, b));
  });
  veAn(v, T(3, 6.4), an);
  veDau(v, x, an);
  // chuỳ gai trên dây
  const c = chan[0];
  const tamQua = [
    Math.max(9, Math.min(W - 10, c.ban[0] + p.qua[0])),
    Math.max(9, Math.min(DAT - 5.6, c.ban[1] + p.qua[1])),
  ];
  const vong = id === "danh" && k > 0 && k < 4 ? -3 : id === "chay" ? 3 : 5;
  const veDay = () => {
    lop(v, (t) => veXich(t, duong(c.ban, tamQua, vong), 2.6));
    veChuy(v, tamQua, 5.4);
  };
  const sauLung = p.qua[0] < 0;
  if (sauLung) veDay();
  veChi(c, SO_DO.r.tay, 0, false);
  veCum(c.ban, Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]), 0);
  if (!sauLung) veDay();
  // vòng cùm lớn đỡ vai
  lop(v, (t) => {
    const [a, b] = c.goc;
    t.khoi([[a - 1, b, 6.4]], (m, n, s, q) => (q < 2.6 ? tong(SAT, s * 0.98) : tong(TOI, s)), {
      dinh: 0.4,
      day: 3,
    });
    veMat(t, a - 1, b, 0.6, true, 3, 0);
  });
  v.vien(0x05070c, { sang: 0.8, khuat: 0.94 });

  if (an > 0.8) {
    // ánh ấn hắt ra khe xích
    const [cx, cy] = T(3, 6.4);
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * 2 * Math.PI + 0.3;
      for (let r = 7; r < 11 + (i % 2) * 3; r++)
        if (v.dac(Math.round(cx + Math.cos(g) * r), Math.round(cy + Math.sin(g) * r)))
          v.phu(cx + Math.cos(g) * r, cy + Math.sin(g) * r, AN[1], 0.6 * (1 - (r - 7) / 8));
    }
  }
  if (p.toe)
    for (let i = 0; i < 12; i++) {
      // mắt xích văng + tia lửa lam
      const g = bam(i, 87) * 2 * Math.PI;
      const r = 12 + p.toe * 5 + bam(i, 88) * 7;
      const [a, b] = [vai[0] + 4 + Math.cos(g) * r, vai[1] + 8 + Math.sin(g) * r];
      if (!trong(a, b) || a < 5 || a > W - 6 || b < 5 || b > DAT - 4) continue;
      if (i % 3 === 0) veMat(v, a, b, g, true, 2.6, 0);
      else v.px(a, b, AN[2 + (i % 2)]);
    }
  if (p.quat === 1) {
    // cung dài: chia ba đoạn cho nét liền
    for (const [a, b] of [
      [-1.3, -0.5],
      [-0.75, 0.1],
      [-0.15, 0.62],
    ])
      vetCao(v, [46, 40], 36, a, b, [AN[1], SAT[6]], 3.4);
  }
  if (p.quat)
    for (let i = 0; i < 12; i++) {
      // bụi chỗ chuỳ chạm (không nứt đất: đòn này không phải đập đất)
      const g = -(i / 11) * Math.PI;
      const r = 8 + p.quat * 3;
      const [a, b] = [tamQua[0] + Math.cos(g) * r, DAT - 1 + Math.sin(g) * r * 0.5];
      if (trong(a, b)) {
        v.phu(a, b, 0xd0ccc0, 0.8 / p.quat);
        v.phu(a + 1, b, 0xa8a498, 0.7 / p.quat);
      }
    }
  const xs = [hong[0], ...chan.filter((q) => q.cham).map((q) => q.ban[0])];
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  v.bong((a + b) / 2 + 1, DAT + 1, (b - a) / 2 + 13, 2.4, 78);
  return v.s;
}

export const XICH_ANH_THU = {
  ma: "Q-47",
  the: theMoi("Q-47", "Xích Ảnh Thủ", W, H),
  w: W,
  h: H,
  rieng: "Bung xích",
  chu_thich:
    "Xích Ảnh Thủ 88x80, 39 khung: người bằng dây xích phong ấn, đi kéo lê chuỳ gai, lao tới, quay chuỳ quật xuống, trúng đòn, ấn tắt rồi đổ thành đống xích, bung sáu dây từ lưng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, SO_DO),
  ve,
};
