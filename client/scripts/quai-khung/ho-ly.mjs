// Sương Hồ (Q-04), 40x40, bảy động tác. Hồ ly màu băng nhạt: thân thon chân mảnh, tai lớn lòng hồng, mõm nhọn, HAI đuôi bông vẫy lệch nhịp, sương quanh chân.
// Đòn đánh riêng: nhảy vọt rồi chúi mõm cắn xuống (kiểu cáo vồ mồi). Động tác riêng: TAN thành sương rồi hiện lại.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

const R = [0x35586c, 0x5686a0, 0x82b2c8, 0xacd2e0, 0xd0e8f0, 0xf2fbfc];
const VIEN = 0x16303f;
const SUONG = 0xdff4fa;
const TAN = [0.12, 0.42, 0.78, 0.7, 0.36, 0.1]; // phần thân tan thành sương ở động tác riêng

export const SO_DO = {
  co_the: 0.9,
  dat: 34.2,
  hong: [16.4, 23],
  vai: [25, 22.6],
  dui: [4.8, 4.8],
  tay: [4.6, 4.8],
  ban: [3.8, 2.4],
  co: [6.4, 0.86],
  chan: [26.4, 15, 24, 17.6],
  saiDi: 6,
  saiChay: 10,
  nhac: 2.6,
  danh(k, chan) {
    return [
      {
        x: -0.6,
        y: 2,
        nghieng: -0.06,
        co: -0.8,
        co_: -0.2,
        dau: 0.1,
        tai: 0.4,
        duoi: 0.2,
        chan: chan([0, 0, 0, 0]),
      },
      {
        x: -0.8,
        y: 1.6,
        nghieng: 0.2,
        co: -1,
        gu: 0.8,
        co_: -0.1,
        tai: 0.7,
        duoi: 0.5,
        chan: chan([-0.4, 0.4, -0.4, 0.4], [1.4, 0, 0.6, 0]),
      },
      {
        x: 0,
        y: -4,
        nghieng: 0.12,
        co: 0.6,
        gu: 1.6,
        co_: -0.5,
        dau: -0.2,
        ham: 0.4,
        tai: 1,
        duoi: 0.1,
        chan: chan([2.4, -1, 1.4, 0], [7.4, 4.6, 6.4, 5], [-0.3, 1, -0.2, 0.9]),
      },
      {
        x: 0.6,
        y: -1.4,
        nghieng: -0.34,
        co: 0.4,
        gu: 1.4,
        co_: -0.72,
        dau: -0.3,
        ham: 1,
        tai: 1,
        duoi: 0.7,
        chan: chan([2.6, -1.6, 1.4, -0.6], [2, 6, 1.4, 6.4], [-0.3, 1.1, -0.1, 1]),
      },
      {
        x: 0.4,
        y: 2,
        nghieng: -0.24,
        gu: 0.8,
        co_: -0.7,
        dau: -0.2,
        ham: 0.1,
        tai: 0.8,
        duoi: 0.4,
        chan: chan([1.6, 0, 0.6, 0.6]),
      },
      { x: 0, y: 0.8, nghieng: -0.05, co_: -0.2, tai: 0.3, duoi: 0.1, chan: chan([0.4, 0, 0, 0]) },
    ][k];
  },
  rieng(k, chan) {
    return [
      { y: 0.8, co_: -0.1, tai: 0.5, duoi: 0.3, duoiCong: 0.4, chan: chan([0, 0, 0, 0]) },
      {
        y: 1,
        nghieng: 0.06,
        gu: 0.6,
        co_: -0.1,
        dau: 0.1,
        tai: 0.6,
        duoi: 0.5,
        duoiCong: 0.8,
        mat: 0,
        chan: chan([-0.4, 0.4, 0, 0]),
      },
      {
        y: 0.4,
        nghieng: 0.1,
        gu: 0.8,
        co_: 0,
        tai: 0.4,
        duoi: 0.7,
        duoiCong: 1,
        mat: 0,
        chan: chan([-0.6, 0.6, 0, 0]),
      },
      {
        x: 0.6,
        y: 0.2,
        nghieng: 0.04,
        co_: -0.1,
        tai: 0.2,
        duoi: 0.6,
        duoiCong: -0.6,
        chan: chan([0.6, 0.4, 0, 0]),
      },
      {
        x: 0.4,
        y: 0.8,
        nghieng: -0.05,
        co_: -0.2,
        ham: 0.4,
        tai: 0.7,
        duoi: 0.4,
        duoiCong: -0.4,
        chan: chan([1, 0, 0, 0]),
      },
      { y: 0.3, co_: -0.05, tai: 0.2, duoi: 0.1, chan: chan([0.2, 0, 0, 0]) },
    ][k];
  },
};

function chan(v, c, truoc, toi) {
  const r = truoc ? 1.8 : 2.7;
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.58],
      [...c.gap, r * 0.54, ...c.co, 0.85],
      [...c.co, 0.85, c.ban[0], c.ban[1] - 0.4, 0.8],
      [
        c.ban[0],
        c.ban[1] - 0.4,
        0.85,
        c.ban[0] + 1.4 * Math.cos(c.g),
        c.ban[1] - 0.3 + Math.sin(c.g),
        0.7,
      ],
    ],
    // hồ ly đi tất: cẳng chân SẪM dần xuống bàn, ngược với sói
    (x, y, s) => tong(R, s * 0.8 - toi - (y > c.gap[1] + 2 ? 0.26 : 0)),
    { dinh: 0.5, day: 2.6 },
  );
}

/** Một đuôi bông năm đốt: phồng to ở hai phần ba, chóp trắng nhọn. */
function duoi(v, goc, h0, cong, toi, dai) {
  const dot = [goc];
  let h = h0;
  for (let i = 0; i < 4; i++) {
    const [a, b] = dot[i];
    dot.push([
      Math.max(4.4, a + Math.cos(h) * dai),
      Math.min(SO_DO.dat - 2, b - Math.sin(h) * dai),
    ]);
    h -= 0.34 + cong * 0.2;
  }
  const r = [1.1, 1.9, 2.6, 2.2, 0.5];
  lop(v, (t) =>
    t.khoi(
      dot.slice(1).map((q, i) => [...dot[i], r[i], ...q, r[i + 1]]),
      (a, b, s) => {
        const d = Math.hypot(a + 0.5 - goc[0], b + 0.5 - goc[1]) / (dai * 3.6);
        return tong(
          R,
          s * 0.74 -
            toi +
            (d > 0.72 ? 0.34 : 0) +
            (bam(Math.round(d * 8), Math.round(a + b), 3) - 0.5) * 0.12,
        );
      },
      { dinh: 0.7, day: 2.8 },
    ),
  );
}

export function veHoLy(id, k0) {
  const { khung } = DONG_TAC.find((d) => d.id === id);
  const k = k0 % khung;
  const v = new Tranh(40, 40);
  const x = xuong(id, k, SO_DO);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  lop(v, (t) => chan(t, x.chan[3], false, 0.3), { dam: 0 });
  lop(v, (t) => chan(t, x.chan[2], true, 0.3), { dam: 0 });
  // hai đuôi: xa vểnh cao, gần rủ hơn, lệch nhịp
  const g = Math.PI - 0.1 - p.nghieng + nam * 0.7;
  const goc = [hong[0] - 2.2, hong[1] - 1.6];
  duoi(v, goc, g - 0.45 - p.duoi * 0.5 - p.duoiCong * 0.2, -p.duoiCong, 0.16, 2.9);
  duoi(v, [goc[0], goc[1] + 0.8], g + 0.5 - p.duoi * 0.5 + p.duoiCong * 0.16, p.duoiCong, 0, 2.9);

  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  lop(v, (t) =>
    t.khoi(
      [
        [hong[0], hong[1], 3.5, lung[0], lung[1] - 0.2, 2.9],
        [lung[0], lung[1] - 0.2, 2.9, vai[0], vai[1] + 0.3, 3.8 + p.tho * 0.4],
        [vai[0] + 0.4, vai[1] - 0.8, 3.4, dau[0] - 1.2, dau[1] + 1, 2.3],
      ],
      (a, b, s) => {
        const w = -(a + 0.5 - hong[0]) * Math.sin(ngang) + (b + 0.5 - hong[1]) * Math.cos(ngang);
        return tong(R, s * 0.8 + (w < -1.6 ? -0.14 : w > 1.4 ? 0.2 : 0.02));
      },
      { dinh: 0.8, day: 4 },
    ),
  );
  lop(v, (t) => chan(t, x.chan[1], false, 0));
  lop(v, (t) => chan(t, x.chan[0], true, 0));
  // yếm lông trắng trước ức
  const [ux, uy] = [(vai[0] + dau[0]) / 2 + 1, (vai[1] + dau[1]) / 2 + 2.4];
  v.da(
    [
      [ux - 1.4, uy - 2.6],
      [ux + 1.8, uy - 1.2],
      [ux + 0.8, uy + 1.4],
      [ux - 0.4, uy + 3.4],
      [ux - 1.8, uy + 0.6],
    ],
    R[5],
  );

  const D = he(dau, x.gocDau);
  const tai = (dx, mau, long) => {
    const c = p.tai;
    const chop = [-1.4 - c * 3.4 + dx, -8.2 + c * 3.4];
    v.da([D(-2.8 + dx, -1.2), D(...chop), D(1.2 + dx, -2.2)], mau);
    if (long && c < 0.8) {
      v.net(
        [D(-0.9 + dx, -2.8), D(chop[0] * 0.6 + dx * 0.4 - 0.1, chop[1] * 0.66)].map((q) =>
          q.map(Math.floor),
        ),
        0xd890a0,
      );
    }
    v.px(...D(chop[0] + 0.3, chop[1] + 1.4).map(Math.floor), R[0]);
  };
  tai(2.4, R[1], false);
  lop(v, (t) => {
    const h = p.ham * 0.75;
    const H = (a, b) =>
      D(
        0.6 + (a - 0.6) * Math.cos(h) - (b - 1.4) * Math.sin(h),
        1.4 + (a - 0.6) * Math.sin(h) + (b - 1.4) * Math.cos(h),
      );
    if (p.ham > 0.3) t.da([D(1, 1), D(5.2, 1.1), H(4.6, 1.4), H(1, 1.9)], 0xa03c50);
    t.khoi([[...H(0.6, 1.8), 1, ...H(4.8, 1.7), 0.6]], (a, b, s) => tong(R, s * 0.5 + 0.5), {
      dinh: 0.4,
      day: 1.4,
    });
    t.khoi(
      [
        [...D(-0.5, -0.1), 3],
        [...D(-1.8, 1.4), 2.1],
        [...D(1.2, 0.4), 1.7, ...D(6, 1), 0.75],
      ],
      (a, b, s) => {
        const w = (a + 0.5 - dau[0]) * Math.sin(x.gocDau) + (b + 0.5 - dau[1]) * Math.cos(x.gocDau);
        return tong(R, s * 0.78 + (w > 0.6 ? 0.3 : 0));
      },
      { dinh: 0.5, day: 2.8 },
    );
  });
  tai(-0.8, R[3], true);
  v.vien(VIEN, { sang: 0.68, khuat: 0.9 });
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  cham(0.4, -1.9, 0x6fe0e8); // đốm sương trên trán
  if (p.mat) {
    cham(2.4, -0.1, 0x0e2830);
    cham(1.5, -0.4, 0x1fc0a8);
  } else {
    cham(1.5, 0, R[0]);
    cham(2.4, 0.2, R[0]);
  }
  cham(6.1, 0.4, 0x14222c);
  if (p.ham > 0.3) cham(4.6, 1.6, 0xffffff);

  // tan thành sương: điểm ảnh rụng dần từ dưới lên, chỗ rụng để lại hơi mờ trôi lên
  if (id === "rieng") {
    const muc = TAN[k];
    const an = [];
    for (let y = 0; y < v.h; y++)
      for (let xx = 0; xx < v.w; xx++) {
        if (!v.dac(xx, y)) continue;
        const cao = (y - 8) / 28; // chân tan trước đầu
        if (bam(xx >> 1, y >> 1, 21) * 0.55 + bam(xx, y, 22) * 0.45 < muc * (0.55 + cao * 0.75))
          an.push([xx, y]);
        else if (muc > 0.3) v.px(xx, y, tron(v.mau(xx, y), SUONG, muc * 0.45));
      }
    for (const [a, b] of an) v.s.set(a, b, SUONG, Math.round(120 - muc * 40));
    for (const [a, b] of an)
      if (bam(a, b, 23) < 0.16) {
        const y = b - 1 - Math.floor(bam(b, a, 24) * 5 * muc);
        if (y > 0 && a > 0 && a < 39 && !v.dac(a, y)) v.s.set(a, y, SUONG, 90);
      }
  }
  // làn sương quanh chân: ba dải trôi qua lại, khép kín theo chu kì
  const t = (k / khung) * Math.PI * 2;
  for (let i = 0; i < 3; i++) {
    const cx = 11 + i * 9 + Math.sin(t + i * 2.1) * 1.8;
    const cy = 33.4 + (i % 2) * 1.2 - Math.cos(t + i) * 0.4;
    for (let y = 30; y < 38; y++)
      for (let a = 1; a < 39; a++) {
        const d = ((a + 0.5 - cx) / 6.4) ** 2 + ((y + 0.5 - cy) / 1.5) ** 2;
        if (d < 1) v.phu(a, y, SUONG, d < 0.4 ? 0.42 : 0.22);
      }
  }
  v.bong((hong[0] + vai[0]) / 2 + 0.6, 35, 11 + nam * 2, 1.7, 56);
  return v.s;
}

export const HO_LY = {
  ma: "Q-04",
  w: 40,
  h: 40,
  rieng: "Tan thành sương",
  chu_thich:
    "Sương Hồ 40x40, 39 khung: thở, đi, chạy, nhảy vọt chúi mõm cắn, trúng đòn, chết, tan thành sương rồi hiện lại; lông băng nhạt, hai đuôi bông vẫy lệch nhịp",
  ngay: "2026-12-24",
  soDo: SO_DO,
  ve: veHoLy,
};
