// Thân THÚ LỚN của trùm bốn chân (khung 64 trở lên) dựng trên khung xương `bon-chan.mjs`: chân cột có cơ và vuốt, thân vai u, đuôi nhiều đốt, đầu mõm to.
// Chỉ là giải phẫu nhận SỐ ĐO + BẢNG MÀU; bờm, sừng, giáp, đuôi đặc biệt, hiệu ứng và đòn riêng nằm ở tệp từng trùm qua các móc
// `nen`, `truocThan`, `lung`, `sauDau`, `trenDau`, `sau`. Hai trùm không được chỉ khác bảng màu.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
import { hamDuoi } from "./xuong-ran.mjs";

/** Pha 0..1 của khung trong chu kì: hiệu ứng tính theo pha này thì khép kín. */
export const phaThu = (id, k) => k / DONG_TAC.find((d) => d.id === id).khung;

/** Ép điểm vào trong khung (chừa 2 px cho viền), không xuống dưới mặt đất. */
export const giuKhung =
  (v, dat) =>
  ([a, b]) => [Math.max(2, Math.min(v.w - 3, a)), Math.max(2, Math.min(dat + 0.6, b))];

/** Tinh thể / gai nhọn hai mặt: gốc `o`, hướng `g` (radian), dài, nửa rộng; `M` = [mặt khuất, mặt giữa, mặt sáng, chóp]. */
export function gai(v, dat, o, g, dai, rong, M) {
  const giu = giuKhung(v, dat);
  const [ux, uy] = [Math.cos(g), Math.sin(g)];
  const chop = giu([o[0] + ux * dai, o[1] + uy * dai]);
  const N = (l, w) => giu([o[0] + ux * l - uy * w, o[1] + uy * l + ux * w]);
  // mặt nào quay về trái-trên thì sáng
  const e = uy * 0.52 - ux * 0.66 > 0 ? 1 : -1;
  v.da([N(-1, 0), N(0, e * rong), N(dai * 0.35, e * rong * 0.9), chop], M[0]);
  v.da([N(-1, 0), N(0, -e * rong), N(dai * 0.35, -e * rong * 0.9), chop], M[2]);
  v.net([N(0, 0), chop], M[1]);
  v.px(...chop.map(Math.floor), M[3]);
}

function chan(v, L, c, truoc, toi, vuot) {
  const [rt, rs, rc] = L.rChan;
  const r = truoc ? rt : rs;
  const [q, z] = [Math.cos(c.g), Math.sin(c.g)];
  // `le` = bán kính khối tại điểm đó: bàn chân quay mũi xuống cũng không lún dưới đất
  const san = L.soDo.dat + 0.4;
  const B = (a, b, le = 0) => [
    c.ban[0] + a * q - b * z,
    Math.min(san - le, c.ban[1] + a * z + b * q),
  ];
  const gap = [c.gap[0], Math.min(c.gap[1], san - r * 0.66)];
  const co = [c.co[0], Math.min(c.co[1], san - rc)];
  v.khoi(
    [
      [...c.goc, r, ...gap, r * 0.66],
      [...gap, r * 0.66, ...co, rc],
      [...co, rc, ...B(0, -rc * 0.6, rc * 1.08), rc * 1.08],
      [...B(0, -rc * 0.6, rc * 1.08), rc * 1.08, ...B(rc * 1.1, -rc * 0.5, rc * 0.92), rc * 0.92],
    ],
    (x, y, s) => {
      const vet = (bam(Math.round(x / 2 + y), Math.round(y - x / 3), 7) - 0.5) * 0.1;
      if (L.tat && y > c.co[1] - L.tat.cao + bam(x, 3) * 2) return tong(L.tat.R, s * 0.85 - toi);
      return tong(L.R, s * 0.84 - toi + vet);
    },
    { dinh: 0.7, day: 5 },
  );
  // ngón: hai khe tối + ba vuốt
  for (const a of [0.7, 1.5]) v.net([B(rc * a, -rc * 0.9), B(rc * a + 0.4, 0)], L.R[0]);
  for (const a of [0.4, 1.2, 1.9])
    for (let i = 0; i < 2 + (vuot ?? 0); i++)
      v.px(...B(rc * a + 0.6 + i * 0.7, -0.2 + i * i * 0.12).map(Math.floor), L.vuot[i ? 1 : 0]);
}

/** Đuôi: `L.duoi` = { dai: [đốt], goc, cong, r: [gốc, ngọn] }. Trả các điểm đốt. */
function duoi(v, L, x, pha, lap) {
  const { p, hong } = x;
  const d = L.duoi;
  const nam = p.nam ?? 0;
  const dot = [[hong[0] - L.than.hong * 0.7, hong[1] - L.than.hong * 0.45]];
  const vay = lap ? Math.sin(pha * 2 * Math.PI) * 0.1 : 0;
  let h = Math.PI + d.goc * (1 - nam) - p.duoi * 0.8 * (1 - nam) + nam * 0.6 - p.nghieng;
  const n = d.dai.length;
  const R = (i) => d.r[0] + ((d.r[1] - d.r[0]) * i) / n;
  for (let i = 0; i < n; i++) {
    const r = R(i + 1);
    const [a, b] = dot[i];
    dot.push([
      Math.max(r + (d.le ?? 3), a + Math.cos(h) * d.dai[i]),
      Math.max(r + 3, Math.min(L.soDo.dat - r, b - Math.sin(h) * d.dai[i])),
    ]);
    h += (d.cong + p.duoiCong * 0.12 + vay) * (1 - nam);
  }
  lop(v, (t) =>
    t.khoi(
      dot.slice(1).map((q, i) => [...dot[i], R(i), ...q, R(i + 1)]),
      (a, b, s) => tong(L.R, s * 0.84 - 0.04),
      { dinh: 0.5, day: 4 },
    ),
  );
  return dot;
}

/** Vẽ một khung. `L` = { w, h, soDo, than, rChan, duoi, dau, R, B (bụng), vuot, vien, mat, tat?, mauThan?(u, w, s, x), ...móc }. */
export function veThu(L, id, k0) {
  const dt = DONG_TAC.find((d) => d.id === id);
  const k = k0 % dt.khung;
  const v = new Tranh(L.w, L.h);
  const x = xuong(id, k, L.soDo);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  const T = L.than;
  x.pha = phaThu(id, k);
  x.dat = L.soDo.dat;
  L.nen?.(v, x, k, id);
  lop(v, (t) => chan(t, L, x.chan[3], false, 0.26), { dam: 0 });
  lop(v, (t) => chan(t, L, x.chan[2], true, 0.26, p.vuot), { dam: 0 });
  x.dotDuoi = duoi(v, L, x, x.pha, dt.lap);
  L.truocThan?.(v, x, k, id);

  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  lop(v, (t) =>
    t.khoi(
      [
        [...hong, T.hong, lung[0], lung[1] + 0.4, T.lung],
        [lung[0], lung[1] + 0.4, T.lung, vai[0] - 1, vai[1] + 0.8, T.nguc + p.tho * 0.8],
        [vai[0] - 2, vai[1] - T.uCao * (1 - nam * 0.8), T.u],
        [vai[0] + 1, vai[1] - 1.4, T.co, dau[0] - 2.4, dau[1] + 1.6, T.gay],
      ],
      (a, b, s) => {
        const [dx, dy] = [a + 0.5 - hong[0], b + 0.5 - hong[1]];
        const u = dx * Math.cos(ngang) + dy * Math.sin(ngang);
        const w = -dx * Math.sin(ngang) + dy * Math.cos(ngang);
        const rieng = L.mauThan?.(u, w, s, x);
        if (rieng !== undefined) return rieng;
        const vet = (bam(Math.round(u / 3 + w), Math.round(w - u / 4), 5) - 0.5) * 0.12;
        if (w > T.bung + bam(Math.round(u), 9) * 1.6) return tong(L.B, s * 0.8 + 0.06);
        return tong(L.R, s * 0.86 + vet);
      },
      { dinh: 1.2, day: 9 },
    ),
  );
  // sống lưng: điểm + pháp tuyến theo t 0 (hông) .. 1 (gáy) để cắm gai / bờm
  const P = [
    [hong[0] - T.hong * 0.5, hong[1] - T.hong * 0.82],
    [lung[0], lung[1] + 0.4 - T.lung],
    [vai[0] - 2.4, vai[1] - T.uCao * (1 - nam * 0.8) - T.u * 0.94],
    [dau[0] - T.gay, dau[1] - T.gay * 0.7],
  ];
  x.song = (t) => {
    const q = Math.min(2.999, Math.max(0, t * 3));
    const i = Math.floor(q);
    const f = q - i;
    const [a, b] = [P[i], P[i + 1]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return {
      o: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f],
      g: Math.atan2(-(b[0] - a[0]) / d, (b[1] - a[1]) / d),
    };
  };
  L.lung?.(v, x, k, id);
  lop(v, (t) => chan(t, L, x.chan[1], false, 0));
  lop(v, (t) => chan(t, L, x.chan[0], true, 0, p.vuot));

  // đầu: hệ `D` tính theo cỡ `to` (1 = sọ bán kính 7)
  const { to, mom, momR = 4.4, ha = 3.4 } = L.dau;
  const D0 = he(dau, x.gocDau);
  const D = (a, b) => D0(a * to, b * to);
  x.D = D;
  L.sauDau?.(v, x, k, id);
  const HD = hamDuoi((a, b) => [a, b], 0, 3, p.ham * 0.62);
  const H = (a, b) => D(...HD(a, b));
  x.H = H;
  lop(
    v,
    (t) => {
      if (p.ham > 0.2) {
        t.da([D(1, 2), D(mom, 3), H(mom - 1, 4.6), H(1, 5.4)], L.hong ?? 0x6c1830);
        t.da([D(2, 4), H(mom - 2.6, 4), H(2, 5)], L.luoi ?? 0xd8606c);
      }
      t.khoi(
        [[...H(0.4, 4.6), ha * to, ...H(mom - 1.8, 4.8), ha * 0.66 * to]],
        (a, b, s) => tong(L.B, s * 0.72 + 0.06),
        { dinh: 0.5, day: 3 },
      );
      t.khoi(
        [
          [...D(-0.6, -0.6), 7 * to],
          [...D(-2.4, 2.4), 5.2 * to],
          [...D(2.6, 0.6), 4.8 * to, ...D(mom, 1.6), momR * to],
        ],
        (a, b, s) => {
          const [m, w] = [
            ((a + 0.5 - dau[0]) * Math.cos(x.gocDau) - (b + 0.5 - dau[1]) * Math.sin(x.gocDau)) /
              to,
            ((a + 0.5 - dau[0]) * Math.sin(x.gocDau) + (b + 0.5 - dau[1]) * Math.cos(x.gocDau)) /
              to,
          ];
          const rieng = L.dau.mau?.(m, w, s);
          if (rieng !== undefined) return rieng;
          if (w > 1.8 && m > 2.4) return tong(L.B, s * 0.8 + 0.12);
          return tong(L.R, s * 0.9 + 0.04 + (m > 3 && w < -0.8 ? 0.1 : 0));
        },
        { dinh: 0.8, day: 6 },
      );
    },
    { dam: 0.5 },
  );
  L.trenDau?.(v, x, k, id);
  v.vien(L.vien, { sang: 0.74, khuat: 0.92 });

  // mặt: mày, mắt, mũi, nanh
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  v.da([D(-0.4, -4), D(5.6, -1.6), D(5.2, -0.2), D(-0.2, -2.2)], L.may ?? L.R[0]);
  if (p.mat) {
    v.da([D(1, -1.8), D(4.8, -0.4), D(4.4, 1.2), D(1.6, 0.8)], L.mat[1]);
    v.net([D(1.4, 0.9), D(4, 1.4)], L.mat[0]);
    v.net([D(3.4, -0.7), D(3.2, 0.7)], L.mat[2]);
  } else v.net([D(1.4, 0), D(3.8, 0.4)], L.R[0]);
  const mui = mom + momR * 0.72;
  v.da(
    [D(mui - 1.8, -1.6), D(mui + 0.8, -1.2), D(mui + 0.6, 0.8), D(mui - 0.8, 0.6)],
    L.mui ?? 0x14141c,
  );
  if (p.ham > 0.2) {
    for (const [a, l] of [
      [mom + 1.4, 3.4],
      [mom - 2.6, 2],
    ])
      v.da([D(a - 0.9, 3.4), D(a + 0.9, 3.4), D(a + 0.2, 3.4 + l)], 0xfdfdf4);
    v.da([H(mom - 1.4, 4.2), H(mom + 0.2, 4.2), H(mom - 0.4, 2)], 0xe8ecec);
  } else {
    v.net([D(1.4, 4.4), D(mom - 1, 5), D(mom + 2.6, 3.6)], L.R[0]);
    v.da([D(mom - 0.6, 4), D(mom + 1, 4), D(mom + 0.3, 7)], 0xfdfdf4);
  }
  L.sau?.(v, x, k, id);
  const cao = x.chan.filter((c) => !c.cham).length;
  v.bong((hong[0] + vai[0]) / 2 + 1, x.dat + 1, L.bong - cao * 1.6 + nam * 4, 3, 80);
  return v.s;
}
