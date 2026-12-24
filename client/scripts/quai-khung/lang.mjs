// Hôi Lang (Q-02), 40x40, bảy động tác. Sói xám gầy: vai cao, eo thắt, bờm gáy dựng, đuôi chổi chóp nhạt; động tác riêng: TRU.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";

const R = [0x1c2234, 0x323c52, 0x4e5d75, 0x72839b, 0x9cacbd, 0xc8d3da, 0xf0f4f0];
const VIEN = 0x0c101c;

export const SO_DO = {
  co_the: 1,
  dat: 33.6,
  hong: [13.6, 20.8],
  vai: [24.2, 20.2],
  dui: [5.4, 5],
  tay: [5, 4.8],
  ban: [4, 2.6],
  co: [7.2, 0.88],
  chan: [25.6, 12, 22.8, 15],
  saiDi: 7,
  saiChay: 11,
  nhac: 2.6,
  // tru: ngồi hạ hông, hít vào, ngửa cổ, hàm há dài, rồi hạ xuống
  rieng(k, chan) {
    const B = [
      { y: 0.6, co_: -0.25, dau: -0.1, tai: 0.3, duoi: -0.2 },
      { y: 1.4, nghieng: 0.14, co_: 0.1, dau: 0.2, tai: 0.6, duoi: -0.3 },
      { y: 1.8, nghieng: 0.26, co_: 0.3, dau: 0.66, ham: 0.45, tai: 1, duoi: -0.4, mat: 0 },
      {
        y: 1.6,
        nghieng: 0.3,
        co_: 0.36,
        dau: 0.86,
        ham: 0.75,
        tai: 1,
        duoi: -0.45,
        tho: 1,
        mat: 0,
      },
      {
        y: 1.8,
        nghieng: 0.29,
        co_: 0.32,
        dau: 0.8,
        ham: 0.6,
        tai: 1,
        duoi: -0.4,
        tho: 0.4,
        mat: 0,
      },
      { y: 0.9, nghieng: 0.1, co_: 0.05, dau: 0.15, ham: 0.1, tai: 0.4, duoi: -0.15 },
    ];
    return { ...B[k], chan: chan([0, 0.6, 0, 0.6]) };
  },
};

function chan(v, c, truoc, toi) {
  const r = truoc ? 2.1 : 3;
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.58],
      [...c.gap, r * 0.55, ...c.co, 0.9],
      [...c.co, 0.9, c.ban[0], c.ban[1] - 0.5, 0.85],
      [
        c.ban[0],
        c.ban[1] - 0.4,
        0.95,
        c.ban[0] + 1.6 * Math.cos(c.g),
        c.ban[1] - 0.3 + Math.sin(c.g) * 1.2,
        0.8,
      ],
    ],
    // cẳng chân nhạt dần về bàn (tất trắng), đùi theo màu thân
    (x, y, s) => tong(R, s * 0.78 - toi + (y > c.gap[1] + 1.5 ? 0.16 : 0)),
    { dinh: 0.5, day: 3 },
  );
}

export function veLang(id, k) {
  const v = new Tranh(40, 40);
  const x = xuong(id, k, SO_DO);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  // chân xa: tối hẳn một bậc để tách với chân gần
  lop(v, (t) => chan(t, x.chan[3], false, 0.3), { dam: 0 });
  lop(v, (t) => chan(t, x.chan[2], true, 0.3), { dam: 0 });

  // đuôi chổi ba đốt: gốc nhỏ, bụng phồng, chóp nhạt
  const g1 = Math.PI + 0.5 - p.duoi * 1.1 - p.nghieng;
  const d0 = [hong[0] - 2.6, hong[1] - 1.6];
  const d1 = [d0[0] + Math.cos(g1) * 3.8, d0[1] - Math.sin(g1) * 3.8];
  const g2 = g1 + 0.5 - p.duoiCong * 0.6 - p.duoi * 0.3;
  const datDuoi = (y, r) => Math.min(y, SO_DO.dat - r);
  const d2 = [d1[0] + Math.cos(g2) * 3.6, datDuoi(d1[1] - Math.sin(g2) * 3.6, 1.8)];
  const d3 = [d2[0] + Math.cos(g2 + 0.2) * 2.2, datDuoi(d2[1] - Math.sin(g2 + 0.2) * 2.2, 0.6)];
  d1[1] = datDuoi(d1[1], 2.4);
  lop(v, (t) =>
    t.khoi(
      [
        [...d0, 1.7, ...d1, 2.5],
        [...d1, 2.5, ...d2, 2.1],
        [...d2, 2.1, ...d3, 0.5],
      ],
      (a, b, s) => {
        const xa = Math.hypot(a - d0[0], b - d0[1]) / 9.6;
        return tong(
          R,
          s * 0.68 -
            0.04 +
            (xa > 0.72 ? 0.24 : 0) +
            (bam(Math.round(xa * 9), Math.round(a - b), 9) - 0.5) * 0.12,
        );
      },
      { dinh: 0.7, day: 3 },
    ),
  );

  // thân: hông, eo thắt, ngực sâu, cổ. Lưng sẫm, sườn vừa, bụng nhạt; vân lông bám theo thân (không nhấp nháy giữa các khung)
  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  const thanMau = (a, b, s) => {
    const u = (a - hong[0]) * Math.cos(ngang) + (b - hong[1]) * Math.sin(ngang);
    const w = -(a - hong[0]) * Math.sin(ngang) + (b - hong[1]) * Math.cos(ngang);
    const vet = (bam(Math.round(u / 2 + w), Math.round(w - u / 3), 5) - 0.5) * 0.13;
    return tong(R, s * 0.78 + 0.02 + (w < -1.4 ? -0.18 : w > 2.2 ? 0.24 : 0.02) + vet);
  };
  const nguc = 5.1 + p.tho * 0.45;
  lop(v, (t) =>
    t.khoi(
      [
        [hong[0], hong[1], 4.3, lung[0], lung[1] - 0.3, 3.7],
        [lung[0], lung[1] - 0.3, 3.7, vai[0] - 0.4, vai[1] + 0.4, nguc],
        [vai[0] + 0.4, vai[1] - 1.4, 4.6, dau[0] - 1.6, dau[1] + 1, 3.3],
      ],
      thanMau,
      { dinh: 0.9, day: 5 },
    ),
  );

  // chân gần
  lop(v, (t) => chan(t, x.chan[1], false, 0.02));
  lop(v, (t) => chan(t, x.chan[0], true, 0.02));

  // bờm: gai lông chồng dọc vai -> gáy, dựng cao hơn khi giận (tai cụp)
  const n = 7;
  const dung = 1.7 + p.tai * 0.9 - nam * 1.2;
  const gx = dau[0] - 2.4 - (vai[0] - 5);
  const gy = dau[1] - 2.6 - (vai[1] - 4.8);
  const gd = Math.hypot(gx, gy) || 1;
  const phap = [gy / gd, -gx / gd];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const cong = Math.sin(t * Math.PI) * -0.8;
    const bx = vai[0] - 5 + gx * t - phap[0] * -cong;
    const by = vai[1] - 4.8 + gy * t - phap[1] * -cong;
    const cao = dung * (0.75 + 0.5 * Math.sin(t * 2.4 + 0.4));
    v.da(
      [
        [bx - (gx / gd) * 1.4 - phap[0], by - (gy / gd) * 1.4 - phap[1]],
        [bx + phap[0] * cao - (gx / gd) * 1.5, by + phap[1] * cao - (gy / gd) * 1.5],
        [bx + (gx / gd) * 1.5 - phap[0], by + (gy / gd) * 1.5 - phap[1]],
      ],
      i % 2 ? R[1] : R[2],
    );
  }

  // đầu: hệ riêng quay theo cổ; gốc ở giữa sọ, mõm hướng +x
  const D = he([dau[0], dau[1]], x.gocDau);
  const T = (pts) => pts.map(([a, b]) => D(a, b));
  const cup = p.tai;
  const tai = (dx, mauNgoai, mauTrong) => {
    const chop = [lerpTai(-0.8, -4.4, cup) + dx, lerpTai(-7.4, -4.4, cup)];
    v.da(T([[-2.8 + dx, -1.4], chop, [1 + dx, -2.7]]), mauNgoai);
    if (mauTrong && cup < 0.5) {
      const m = D(lerpTai(-0.7, -2.2, cup) + dx, lerpTai(-3.9, -3.2, cup));
      v.px(m[0], m[1], mauTrong);
      v.px(m[0], m[1] + 1, mauTrong);
    }
  };
  tai(2, R[1]);
  lop(v, (t) => {
    // hàm dưới mở quanh gốc hàm
    const h = p.ham * 0.8;
    const H = (a, b) =>
      D(
        0.8 + (a - 0.8) * Math.cos(h) - (b - 1.6) * Math.sin(h),
        1.6 + (a - 0.8) * Math.sin(h) + (b - 1.6) * Math.cos(h),
      );
    if (p.ham > 0.3) t.da([D(1.4, 1.2), D(5.6, 1), H(5, 1.6), H(1.4, 2)], 0x7a2430);
    t.khoi([[...H(0.8, 2.2), 1.3, ...H(5.2, 2), 0.75]], (a, b, s) => tong(R, s * 0.6 + 0.2), {
      dinh: 0.4,
      day: 1.6,
    });
    t.khoi(
      [
        [...D(-0.6, 0), 3.4],
        [...D(-1.8, 1.6), 2.5],
        [...D(1.6, 0.3), 2.1, ...D(6.2, 0.9), 1.15],
      ],
      (a, b, s) => {
        const [ox, oy] = D(0, 0);
        const c = Math.cos(x.gocDau);
        const n1 = Math.sin(x.gocDau);
        const w = (a + 0.5 - ox) * n1 + (b + 0.5 - oy) * c; // dưới sống mũi = má, mõm nhạt
        return tong(R, s * 0.76 + (w > 0.7 ? 0.28 : 0));
      },
      { dinh: 0.55, day: 3.2 },
    );
  });
  tai(-0.6, R[3], 0x8a5a62);
  v.vien(VIEN, { sang: 0.72, khuat: 0.92 });

  // nét mặt vẽ sau viền: mày tối, mắt hổ phách, mũi, răng
  const cham = (a, b, c) => v.px(...D(a, b).map((q) => Math.floor(q)), c);
  if (p.mat) {
    cham(1.6, -1.2, R[0]);
    cham(2.6, -0.9, R[0]);
    // tròng vẽ SAU con ngươi: làm tròn trùng điểm thì vẫn còn mắt
    cham(2.7, 0, 0x2a1a10);
    cham(1.8, -0.1, 0xffc23c);
  } else {
    cham(1.6, 0, R[0]);
    cham(2.6, 0.2, R[0]);
  }
  cham(7, 0.2, 0x0c0e16);
  cham(6.6, 1, 0x0c0e16);
  if (p.ham > 0.3) {
    cham(5.4, 1.9, 0xf6f2e6);
    cham(3.6, 1.9, 0xf6f2e6);
  } else {
    cham(4.6, 1.7, R[1]);
    cham(3.4, 1.8, R[1]);
  }
  // bóng: thu nhỏ khi thân nhấc khỏi đất
  const cao = x.chan.filter((c) => !c.cham).length;
  v.bong((hong[0] + vai[0]) / 2 + 0.6, 34.4, 13 - cao * 0.9 + nam * 2, 1.9, 76);
  return v.s;
}
function lerpTai(a, b, t) {
  return a + (b - a) * t;
}

export const LANG = {
  ma: "Q-02",
  w: 40,
  h: 40,
  rieng: "Tru",
  chu_thich:
    "Hôi Lang 40x40, 39 khung: thở, đi, chạy phi, vồ cắn, trúng đòn, chết, ngửa cổ tru; sói xám vai cao, bờm gáy dựng khi giận, đuôi chổi chóp nhạt",
  ngay: "2026-12-24",
  soDo: SO_DO,
  ve: veLang,
};
