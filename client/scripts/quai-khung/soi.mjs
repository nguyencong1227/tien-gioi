// Thân sói lớn 48x44 dựng trên khung xương bốn chân: phần giải phẫu chung (chân, thân, đầu, đuôi) nhận SỐ ĐO và BẢNG MÀU của từng loài.
// Dáng riêng, bờm, gai, hiệu ứng và đòn riêng nằm ở tệp từng loài qua các móc `truocThan`, `lung`, `sau`: đây không phải một hình đổi màu.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

export const tron01 = (a, b, t) => a + (b - a) * t;

function chan(v, L, c, truoc, toi) {
  const [rt, rs, rc] = L.rChan;
  const r = truoc ? rt : rs;
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.58],
      [...c.gap, r * 0.55, ...c.co, rc],
      [...c.co, rc, c.ban[0], c.ban[1] - 0.5, rc],
      [
        c.ban[0],
        c.ban[1] - 0.5,
        rc * 1.08,
        c.ban[0] + 1.8 * Math.cos(c.g),
        c.ban[1] - 0.4 + Math.sin(c.g) * 1.3,
        rc * 0.9,
      ],
    ],
    (x, y, s) => tong(L.R, s * 0.78 - toi + (y > c.gap[1] + 1.6 ? L.tat : 0)),
    { dinh: 0.5, day: 3.2 },
  );
}

/** Đuôi `dot.length` đốt cong dần; trả các điểm đốt để loài gắn thêm hình. */
function duoi(v, L, x) {
  const { p, hong } = x;
  const { goc, dai, cong, r } = L.duoi;
  const dot = [[hong[0] - L.than[0] * 0.62, hong[1] - L.than[0] * 0.36]];
  let h = Math.PI + goc - p.duoi * 1.05 - p.nghieng;
  for (let i = 0; i < dai.length; i++) {
    const [a, b] = dot[i];
    const rr = r[i + 1];
    dot.push([
      Math.max(rr + 2.4, a + Math.cos(h) * dai[i]),
      Math.min(L.soDo.dat - rr, b - Math.sin(h) * dai[i]),
    ]);
    h += cong - p.duoiCong * 0.4 - p.duoi * 0.2;
  }
  const tongDai = dai.reduce((a, b) => a + b, 0);
  lop(v, (t) =>
    t.khoi(
      dot.slice(1).map((q, i) => [...dot[i], r[i], ...q, r[i + 1]]),
      (a, b, s) => {
        const d = Math.hypot(a - dot[0][0], b - dot[0][1]) / tongDai;
        return tong(
          L.R,
          s * 0.7 -
            0.03 +
            L.mauDuoi(d) +
            (bam(Math.round(d * 9), Math.round(a - b), 9) - 0.5) * 0.12,
        );
      },
      { dinh: 0.7, day: 3.2 },
    ),
  );
  return dot;
}

/** Vẽ một khung. `L`: loài (xem `han-lang.mjs`). Thứ tự lớp: chân xa, đuôi, thân, chân gần, bờm / gai, đầu, viền, mắt, hiệu ứng. */
export function veSoi(L, id, k0) {
  const k = k0 % DONG_TAC.find((d) => d.id === id).khung; // hạt hiệu ứng cũng phải khép kín theo chu kì
  const v = new Tranh(48, 44);
  const x = xuong(id, k, L.soDo);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  lop(v, (t) => chan(t, L, x.chan[3], false, 0.3), { dam: 0 });
  lop(v, (t) => chan(t, L, x.chan[2], true, 0.3), { dam: 0 });
  const dotDuoi = duoi(v, L, x);
  L.truocThan?.(v, x, k, id);

  const [rh, rl, rn, rc, rc2] = L.than;
  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  lop(v, (t) =>
    t.khoi(
      [
        [...hong, rh, lung[0], lung[1] - 0.3, rl],
        [lung[0], lung[1] - 0.3, rl, vai[0] - 0.4, vai[1] + 0.4, rn + p.tho * 0.5],
        [vai[0] + 0.4, vai[1] - 1.5, rc, dau[0] - 1.6, dau[1] + 1, rc2],
      ],
      (a, b, s) => {
        const u = (a - hong[0]) * Math.cos(ngang) + (b - hong[1]) * Math.sin(ngang);
        const w = -(a - hong[0]) * Math.sin(ngang) + (b - hong[1]) * Math.cos(ngang);
        const vet = (bam(Math.round(u / 2 + w), Math.round(w - u / 3), 5) - 0.5) * 0.13;
        return (
          L.mauThan?.(u, w, s) ??
          tong(L.R, s * 0.78 + 0.02 + (w < -1.8 ? -L.lungSam : w > 2.6 ? L.bungSang : 0.02) + vet)
        );
      },
      { dinh: 0.9, day: 5.4 },
    ),
  );
  lop(v, (t) => chan(t, L, x.chan[1], false, 0.02));
  lop(v, (t) => chan(t, L, x.chan[0], true, 0.02));

  // sống lưng: điểm + pháp tuyến theo t 0 (hông) .. 1 (gáy), để loài cắm gai / bờm lên đúng thân
  const P = [
    [hong[0] - 1, hong[1] - rh + 0.6],
    [lung[0], lung[1] - 0.3 - rl + 0.5],
    [vai[0] - 1.2, vai[1] - rn + 0.2],
    [dau[0] - 3.4, dau[1] - rc2 + 0.8],
  ];
  const song = (t) => {
    const q = Math.min(2.999, Math.max(0, t * 3));
    const i = Math.floor(q);
    const f = q - i;
    const [a, b] = [P[i], P[i + 1]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return {
      x: tron01(a[0], b[0], f),
      y: tron01(a[1], b[1], f),
      nx: (b[1] - a[1]) / d,
      ny: -(b[0] - a[0]) / d,
    };
  };
  L.lung?.(v, x, song, k, id);

  // đầu
  const D = he(dau, x.gocDau);
  const { so, mom, taiCao, taiRong } = L.dau;
  const cup = p.tai;
  const tai = (dx, mau, long) => {
    const chop = [
      tron01(-0.6, -taiCao * 0.85, cup) + dx,
      tron01(-so * 0.7 - taiCao, -so - 0.8, cup),
    ];
    v.da([D(-taiRong + dx, -so * 0.4), D(...chop), D(1.1 + dx, -so * 0.8)], mau);
    if (long && cup < 0.5) {
      const m = D(-0.6 + dx, -so - taiCao * 0.2);
      v.px(m[0], m[1], long);
      v.px(m[0], m[1] + 1, long);
    }
  };
  tai(2.2, L.R[1]);
  lop(v, (t) => {
    const h = p.ham * 0.8;
    const H = (a, b) =>
      D(
        0.8 + (a - 0.8) * Math.cos(h) - (b - 1.8) * Math.sin(h),
        1.8 + (a - 0.8) * Math.sin(h) + (b - 1.8) * Math.cos(h),
      );
    if (p.ham > 0.3)
      t.da([D(1.4, 1.3), D(mom - 0.8, 1.1), H(mom - 1.4, 1.8), H(1.4, 2.2)], L.hong ?? 0x7a2430);
    t.khoi(
      [[...H(0.8, 2.4), 1.4, ...H(mom - 1.2, 2.2), 0.8]],
      (a, b, s) => tong(L.R, s * 0.6 + 0.2),
      { dinh: 0.4, day: 1.7 },
    );
    t.khoi(
      [
        [...D(-0.6, 0), so],
        [...D(-2, 1.8), so * 0.76],
        [...D(1.7, 0.4), so * 0.62, ...D(mom, 1), 1.25],
      ],
      (a, b, s) => {
        const w = (a + 0.5 - dau[0]) * Math.sin(x.gocDau) + (b + 0.5 - dau[1]) * Math.cos(x.gocDau);
        return tong(L.R, s * 0.76 + (w > 0.8 ? L.maSang : 0));
      },
      { dinh: 0.55, day: 3.4 },
    );
  });
  tai(-0.6, L.R[3], L.trongTai);
  L.trenDau?.(v, x, D, k, id);
  v.vien(L.vien, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    cham(1.6, -1.3, L.R[0]);
    cham(2.7, -1, L.R[0]);
    cham(2.8, 0, 0x14101a);
    cham(1.8, -0.1, L.mat);
  } else {
    cham(1.6, 0, L.R[0]);
    cham(2.6, 0.2, L.R[0]);
  }
  cham(mom + 0.7, 0.3, 0x0c0e16);
  cham(mom + 0.3, 1.2, 0x0c0e16);
  if (p.ham > 0.3) {
    cham(mom - 0.8, 2.1, 0xf8f6ee);
    cham(mom - 2.8, 2.1, 0xf8f6ee);
  } else {
    cham(mom - 1.6, 1.9, L.R[1]);
    cham(mom - 2.8, 2, L.R[1]);
  }
  L.sau?.(v, x, D, k, id, dotDuoi);
  const cao = x.chan.filter((c) => !c.cham).length;
  v.bong((hong[0] + vai[0]) / 2 + 0.6, L.soDo.dat + 0.9, 15.4 - cao * 1.1 + nam * 2, 2.1, 78);
  return v.s;
}

/** Chấm một điểm hiệu ứng chỉ khi nằm trong khung (chừa mép 1 px). */
export function hat(v, x, y, c, a, de = false) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  if (i < 1 || j < 1 || i > v.w - 2 || j > v.h - 2 || (!de && v.dac(i, j))) return;
  if (de && v.dac(i, j)) v.px(i, j, c);
  else v.s.set(i, j, c, Math.round(a * 255));
}
