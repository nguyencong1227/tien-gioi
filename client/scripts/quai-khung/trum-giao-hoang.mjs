// Giao Hoàng (T-12), 112x94: TRÙM, vua loài giao. Cổ rất cao dáng đế vương, mình dài xanh lam đậm viền vảy sáng, vương miện năm mũi băng, dãy gai băng dọc sống lưng, mảng CỔ LÂN xám đá khảm giữa ngực.
// Đánh: giơ cao một vuốt rồi quạt xuống, ba vệt vuốt băng rạch xuống đất. Động tác riêng: CỔ LÂN HỘ THỂ, vảy đá cổ trồi khỏi đất, bay quanh mình rồi khép thành vòm khiên.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai } from "./trum-thu.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { theMoi, veDai } from "./xuong-nguoi.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 112;
const H = 94;
const DAT = 87;
const LAM = [0x060c2c, 0x0c1a50, 0x142c7c, 0x1e44a8, 0x3468cc, 0x5c98e8, 0xa8d4fc];
const BUNG = [0x4c6c9c, 0x84a8cc, 0xbcdcec, 0xf0fcff];
const BANG = [0x3c80c0, 0x84c8ec, 0xd4f4ff, 0xffffff];
const DA = [0x2c303c, 0x4c525e, 0x747a84, 0x9ca4a8, 0xccd0cc];
const VANG = [0x8c5c10, 0xd89c24, 0xfcd850, 0xfff8c0];

const SO_DO = {
  rong: W,
  co_the: 1.5,
  dat: DAT,
  hong: [38, 66],
  vai: [62, 62],
  dui: [12, 11],
  tay: [13, 12.4],
  co: [35, 1.3],
  ban: [3.8, 3.4],
  chan: [65, 35.6, 71, 41.4],
  saiDi: 14,
  saiChay: 22,
  nhac: 5,
  uon: 2.2,
  haToiDa: 15,
  dauSan: 76,
  coCong: 1.5,
  duoi: { dai: [7.6, 7.4, 7, 6.6, 6, 5.4, 4.8], goc: 0.12, cong: 0.06, song: 0.24 },
  r: { chot: 1.8, hong: 8.2, bung: 8.6, vai: 9.2, co: 6 },
  // rụt mình -> giơ vuốt -> cao nhất -> quạt xuống -> ghì đất -> thu
  danh: (k, chan) =>
    [
      { x: -2, y: 1, co_: 0.1, dau: -0.1, chan: chan([0, 0, 0, 0]) },
      {
        x: -4,
        y: 1,
        nghieng: 0.12,
        co_: 0.16,
        dau: -0.2,
        ham: 0.3,
        duoi: 0.1,
        chan: chan([6, 0, 0, 0], [13, 0, 0, 0], [0.9, 0, 0, 0]),
      },
      {
        x: -4,
        y: 0,
        nghieng: 0.2,
        co_: 0.16,
        dau: -0.2,
        ham: 0.8,
        duoi: 0.2,
        chan: chan([13, 0, 1, 0], [25, 0, 0, 0], [1.3, 0, 0, 0]),
      },
      {
        x: 0,
        y: 2,
        nghieng: -0.06,
        co_: -0.2,
        dau: 0,
        ham: 1,
        duoi: 0.3,
        quat: 1,
        chan: chan([17, 0, 2, 0], [7, 0, 0, 0], [0.4, 0, 0, 0]),
      },
      {
        x: 0,
        y: 3,
        nghieng: -0.1,
        co_: -0.24,
        dau: 0,
        ham: 0.5,
        duoi: 0.2,
        quat: 2,
        chan: chan([12, 0, 2, 0]),
      },
      { x: 0, y: 1, co_: -0.06, quat: 3, chan: chan([4, 0, 1, 0]) },
    ][k],
  rieng: (k, chan) => ({
    y: [2, 1, 0.4, 0, 2.6, 0.6][k],
    nghieng: [-0.04, 0, 0.04, 0.06, -0.02, 0][k],
    co_: [-0.16, -0.02, 0.06, 0.08, -0.12, 0][k],
    dau: [-0.16, 0, 0.1, 0.16, -0.06, 0][k],
    ham: [0, 0.2, 0.5, 0.7, 0, 0][k],
    duoi: [0, 0.06, 0.12, 0.16, 0.1, 0][k],
    lan: k + 1,
    chan: chan([1.4, -1.4, 1.4, -1.4]),
  }),
};

const giu = ([a, b]) => [Math.max(2, Math.min(W - 3, a)), Math.max(2, Math.min(DAT + 0.6, b))];

/** Một phiến cổ lân: vảy đá đỉnh tròn, chót nhọn mềm, mép sáng, gân lam phát quang ở giữa. `trong` = chỉ vẽ vào chỗ trống. */
function phien(v, [cx, cy], r, bep, trong) {
  const rx = r * bep;
  for (let b = -Math.ceil(r) - 1; b <= r * 1.25; b++)
    for (let a = -Math.ceil(rx) - 1; a <= rx + 1; a++) {
      // nửa trên là nửa elip, nửa dưới thu dần về chót
      const q = b < 0 ? b / (r * 0.8) : b / (r * 1.3);
      const l = b < 0 ? Math.hypot(a / rx, q) : Math.abs(a) / rx + q ** 1.7;
      if (l > 1.12) continue;
      const [x, y] = [Math.round(cx + a), Math.round(cy + b)];
      if (x < 2 || x > W - 3 || y < 2 || y > DAT + 1 || (trong && v.dac(x, y))) continue;
      const sang = 0.62 - (a / rx) * 0.22 - (b / r) * 0.26;
      let c = tong(DA, sang);
      if (l > 0.84) c = 0x181c28;
      else if (l > 0.62) c = DA[a + b < 0 ? 4 : 1];
      else if (Math.abs(b + 0.5 - Math.abs(a) * 0.8) < 0.8)
        c = BANG[2]; // gân chữ V phát sáng
      else if (b > r * 0.3 && b < r * 0.8 && Math.abs(a) < 0.7) c = BANG[1];
      v.px(x, y, c);
    }
}

function ve(id, k0) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k0, SO_DO);
  const { p, chan, diem, t, k } = x;
  const chet = id === "chet" ? k : 0;
  const nam = chet > 2;
  const lan = p.lan ?? 0;
  const ruc = lan > 1 && lan < 6;
  const CH = { R: LAM, vuot: [0x5c80a4, 0xc4e8f8, 0xffffff], r: 4.5 };

  const goc = (i) => (i / 9) * 2 * Math.PI + k * 0.42;
  const tam = [55, 58];
  /** Vòng vảy bay: nửa sau vẽ trước thân, nửa trước đè lên. */
  const vong = (truoc) => {
    if (lan !== 3 && lan !== 4) return;
    for (let i = 0; i < 9; i++) {
      const g = goc(i);
      if (Math.sin(g) >= 0 !== truoc) continue;
      phien(
        v,
        [tam[0] + Math.cos(g) * 46, tam[1] + Math.sin(g) * 15 + (truoc ? 5 : -4)],
        truoc ? 6.4 : 5,
        0.45 + 0.4 * Math.abs(Math.sin(g)),
      );
    }
  };
  vong(false);

  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.2 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.2 });
  const chu = toThan(v, x, ({ s, dai, ngang, sang }) => {
    // cổ lân: mảng vảy đá to khảm từ ngực lên giữa cổ
    const q = (s - x.sVai - 0.11) / 0.105;
    const w = (ngang - 0.34) / 0.6;
    const m = q * q + w * w;
    if (m < 1) {
      if (m > 0.8) return 0x202634;
      // vảy lợp hàng: tính từ vai nên hoa văn không trôi khi mình co duỗi
      const d = s * 150;
      const h = Math.floor(d / 5);
      const c = Math.abs(((((ngang * 1.7 + (h % 2) * 0.5) % 1) + 1) % 1) - 0.5) * 2;
      const e = d / 5 - h - 0.42 * c * c;
      if (e < 0.02 && e > -0.2) return ruc ? BANG[2] : DA[0];
      return tong(DA, sang * 0.7 + 0.3 - (e < 0 ? 0.16 : 0) + (e > 0.4 ? 0.1 : 0));
    }
    if (ngang > 0.42) return tong(BUNG, sang * 0.86 + 0.12 - (Math.round(dai) % 5 === 0 ? 0.3 : 0));
    // vảy lớn xếp so le, mép dưới bắt sáng
    const hang = Math.floor((ngang + 1) * 3.6);
    const e = (((dai + (hang % 2) * 2.5) % 5) + 5) % 5;
    return tong(LAM, sang * 0.9 + 0.04 - (e < 1.1 ? 0.16 : 0) + (e > 3.8 ? 0.09 : 0));
  });

  // gai băng dọc sống lưng: to nhỏ xen kẽ, cao nhất ở vai và gáy
  const dai = diem.at(-1).dai;
  for (let i = 0; i < 15; i++) {
    const f = 0.16 + (i / 14) * 0.76;
    const g = chanGai(v, x, chu, dai * f);
    if (!g) continue;
    const l = (4 + 7.4 * Math.sin(Math.PI * Math.min(1, f * 0.86 + 0.06))) * (i % 2 ? 0.6 : 1);
    const h = Math.atan2(g.u[1] - g.t[1] * 0.75, g.u[0] - g.t[0] * 0.75);
    gai(v, DAT, [g.x, g.y + 0.6], h, l * (nam ? 0.75 : 1) * (ruc ? 1.15 : 1), 2.2, BANG);
  }
  // chót đuôi: chùm ba mũi băng
  {
    const q = diem[1];
    const g = Math.atan2(-q.t[1], -q.t[0]);
    for (const [e, l] of [
      [0.7, 7],
      [-0.7, 7],
      [0, 9],
    ])
      gai(v, DAT, giu([Math.max(7, q.x + 1), q.y]), g + e, l, 2.2, BANG);
  }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  for (const c of [chan[1], chan[0]])
    gai(v, DAT, [c.gap[0] - 1.4, Math.min(DAT - 4, c.gap[1])], Math.PI + 0.5, 6.4, 2, BANG);

  const u = 7.6;
  const D = veDauGiao(v, x, {
    R: LAM,
    BUNG,
    u,
    mom: 0.84,
    sau: (_, D) => {
      // bờm vây má: bốn dải lam nhạt hất ra sau
      const g = Math.PI - x.gocDau;
      for (const [a, b, e, l] of [
        [-3, 5.4, -0.7, 4],
        [-4.6, 3, -0.34, 5],
        [-5, 0.4, -0.02, 5.6],
      ])
        veDai(
          v,
          D(a, b),
          [l, l, l * 0.7],
          g + e,
          g + e * 0.5 + 0.16 * Math.sin((t + e) * 2 * Math.PI) - 0.2,
          [2.6, 0.5],
          LAM.slice(2),
          DAT,
          0.4,
        );
      mien(D, true);
    },
    truoc: (_, D) => mien(D, false),
  });
  /** Vương miện: năm mũi băng xoè trên đai vàng; hai mũi xa vẽ sau sọ. */
  function mien(D, xa) {
    const h0 = -x.gocDau;
    for (const [a, b, e, l] of xa
      ? [
          [-4.6, -5, -2.14, 11],
          [2.6, -6, -1.2, 11],
        ]
      : [
          [-6, -3.6, -2.6, 10],
          [3.4, -5.4, -1.02, 8],
          [-1, -6.4, -1.68, 15],
        ])
      gai(v, DAT, giu(D(a, b)), h0 + e - (nam ? 0.95 : 0), l * (nam ? 0.55 : 1), 2.7, BANG);
    if (xa) return;
    for (let i = 0; i <= 24; i++) {
      const q = i / 24;
      const [a, b] = [-6.6 + q * 8, -4.6 - 3.2 * Math.sin(Math.PI * (0.12 + q * 0.8))];
      for (const [d, c] of [
        [0, 3],
        [1, 2],
        [2, 1],
      ])
        v.px(
          ...giu(D(a, b + d)).map(Math.floor),
          VANG[i % 6 === 3 && d === 1 ? 3 : c - (d ? 0 : 1)],
        );
    }
  }
  v.vien(0x040820, { sang: 0.8, khuat: 0.94 });
  veMatGiao(v, x, D, {
    R: LAM,
    u,
    mom: 0.84,
    mat: [VANG[1], VANG[2], 0x201004],
    rau: { dai: nam ? 8 : 17, mau: [BANG[2], BANG[1]] },
    dat: DAT,
  });
  if (p.mat)
    for (const [a, b, c] of [
      [0.26, -0.26, LAM[0]],
      [0.4, -0.28, LAM[0]],
      [0.54, -0.28, LAM[0]],
      [0.68, -0.26, LAM[0]],
      [0.14, -0.12, LAM[0]],
      [0.27, -0.12, VANG[1]],
      [0.4, -0.14, VANG[2]],
      [0.54, -0.14, VANG[3]],
      [0.68, -0.12, 0x201004],
      [0.82, -0.06, VANG[2]],
      [0.5, 0.02, VANG[1]],
    ])
      v.px(...D(a * u, b * u).map(Math.floor), c);
  if (p.ham < 0.25)
    for (const a of [6, 11]) {
      v.px(...giu(D(a, 0.72 * u)).map(Math.floor), 0xffffff);
      v.px(...giu(D(a, 0.72 * u + 1)).map(Math.floor), 0xd4e8f4);
    }

  if (p.quat) {
    // lưỡi liềm băng quạt theo vuốt, rồi mảnh băng cắm đất
    if (p.quat < 3)
      // ba vệt vuốt song song, giữa dày hai đầu nhọn
      for (const [cach, m] of [
        [0, 1],
        [6.5, 0.9],
        [13, 0.7],
      ])
        for (let i = 0; i <= 260; i++) {
          const q = i / 260;
          const g = (-0.72 + q * (p.quat === 1 ? 1.5 : 1.7)) * (1 - cach * 0.012);
          const day = 4.6 * m * Math.sin(Math.PI * q) ** 0.8 * (p.quat === 1 ? 1 : 0.5);
          for (let d = 0; d < day; d += 0.5) {
            const l = 32 - cach - d;
            const [a, b] = [76 + Math.cos(g) * l, 66 + Math.sin(g) * l * 0.95];
            if (a > W - 3 || b > DAT || v.dac(Math.floor(a), Math.floor(b))) continue;
            v.phu(a, b, BANG[d < 1.4 ? 3 : d < 2.8 ? 2 : 1], 0.96);
          }
        }
    if (p.quat > 1)
      for (const [a, l, g] of [
        [86, 8, -1.9],
        [92, 15, -1.45],
        [99, 19, -1.25],
        [104, 10, -1.1],
      ])
        gai(v, DAT, [a, DAT + 0.4], g, l * (p.quat === 2 ? 1 : 0.5), 2.8, BANG);
  }
  if (lan) {
    if (lan < 3)
      // vảy đá trồi khỏi đất hai bên mình, đất nứt sáng
      for (let i = 0; i < 8; i++) {
        const a = [9, 21, 50, 58, 80, 91, 101, 30][i];
        const cao = lan === 1 ? 1 + bam(i, 171) * 3 : 13 + bam(i, 172) * 24;
        phien(v, [a, DAT - cao], 5 + bam(i, 173) * 1.4, 0.8, true);
        for (let d = -4; d <= 4; d++)
          if (a + d < W - 3)
            v.px(a + d, DAT + (Math.abs(d) > 2 ? 0 : 1), BANG[Math.abs(d) > 2 ? 0 : 2]);
        if (lan === 2)
          for (let y = DAT - cao + 9; y < DAT; y += 3)
            if (!v.dac(a, Math.round(y))) v.phu(a, y, BANG[1], 0.8);
      }
    vong(true);
    if (lan >= 5) {
      // vòm khiên khép: vảy lợp kín theo cung, màng sáng mỏng bên trong
      const [cx, cy, rx, ry] = [56, DAT, 47, 76];
      for (let y = 3; y <= DAT; y++)
        for (let a = 2; a < W - 2; a++) {
          const l = Math.hypot((a - cx) / rx, (y - cy) / ry);
          if (l > 1 || v.dac(a, y)) continue;
          if (lan === 5) v.phu(a, y, tron(BANG[0], BANG[2], l ** 3), 0.1 + 0.5 * l ** 4);
          else if (l > 0.95 && bam(a >> 1, y >> 1, 174) > 0.45) v.phu(a, y, BANG[2], 0.8);
        }
      const n = 19;
      for (let i = 0; i < n; i++) {
        const g = -Math.PI * (0.02 + (0.96 * i) / (n - 1));
        const o = [cx + Math.cos(g) * rx, cy + Math.sin(g) * ry];
        if (lan === 5) phien(v, o, 6, 0.95, true);
        else if (i % 2) phien(v, [o[0], o[1] + 3 + bam(i, 175) * 5], 3.4, 0.8, true);
      }
    }
  }
  if (chet < 3 && !lan && !p.quat)
    for (let i = 0; i < 7; i++) {
      // bụi băng rơi khỏi vương miện và gai lưng
      const f = (t + bam(i, 176)) % 1;
      const [a, b] = [24 + i * 7 - f * 5, 34 + bam(i, 177) * 14 + f * 12];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, BANG[2 + (i % 2)], 0.9 * (1 - f * 0.6));
    }
  bongGiao(v, x, DAT, 8);
  return v.s;
}

export const GIAO_HOANG = {
  ma: "T-12",
  the: { ...theMoi("T-12", "Giao Hoàng", W, H), nhom: "T" },
  w: W,
  h: H,
  rieng: "Cổ Lân Hộ Thể",
  chu_thich:
    "Giao Hoàng 112x94, 39 khung: thở, đi, chạy, giơ vuốt quạt ba vệt băng, trúng đòn, chết gục, gọi vảy đá cổ bay quanh rồi khép thành vòm khiên; vương miện năm mũi băng, gai băng lưng, mảng cổ lân xám ở ngực",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
