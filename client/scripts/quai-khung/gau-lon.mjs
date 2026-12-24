// Thân gấu 48x48 dựng trên khung xương bốn chân: giải phẫu chung (chân cột bàn dẹt lộ vuốt, mông tròn, u vai, đầu to mõm sáng, tai nhỏ, đuôi cụt, lông bết từng cụm)
// nhận SỐ ĐO và BẢNG MÀU từng loài. Giáp, gai, đá, cây, hiệu ứng ở tệp từng loài qua các móc `mauThan`, `nen`, `truocThan`, `lung`, `trenDau`, `sau`.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

const VUOT = 0xf4e8cc;

/** Cụm lông: lệch tông theo ô xiên gắn với thân (`dx`, `dy` tính từ hông) nên lông đi theo thân, không nhấp nháy. */
const long = (dx, dy) =>
  (bam(Math.floor((dx + dy * 0.6 + 60) / 2), Math.floor((dy + 60) / 3), 7) - 0.5) * 0.2;

function chan(v, L, c, truoc, toi, vuot) {
  const [rt, rs, rc] = L.rChan;
  const r = truoc ? rt : rs;
  const q = Math.cos(c.g);
  const z = Math.sin(c.g);
  const M = (m, d) => [c.ban[0] + m * q - z * d, c.ban[1] + z * m + q * d]; // `m` dọc bàn chân, `d` xuống
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.8],
      [...c.gap, r * 0.78, ...c.co, rc],
      [...c.co, rc, ...M(-0.4, -1.4), rc],
      [...M(-0.6, -1.3), rc * 0.86, ...M(truoc ? 2 : 2.8, -1.1), rc * 0.7],
    ],
    (x, y, s) => {
      const l = s * 0.76 - toi + long(x - c.gap[0], y - c.gap[1]);
      return tong(L.chan && y > c.gap[1] + 1 ? L.chan : L.R, l);
    },
    { dinh: 0.5, day: 3.8 },
  );
  // vuốt luôn lộ; `vuot` > 0 thì duỗi dài khi cào
  const mau = L.mauVuot ?? VUOT;
  const cham = ([a, b]) => v.px(Math.floor(a), Math.floor(Math.min(b, L.soDo.dat - 0.4)), mau); // vuốt không cắm xuống đất
  const dau = truoc ? 2.6 : 3.4;
  if (vuot)
    for (const d of [-3, -1, 1])
      for (let i = 0; i < vuot + 2; i++) cham(M(dau + 0.4 + i * 0.8, d + i * i * 0.12));
  else for (const m of [dau - 3, dau - 1.4, dau + 0.2]) cham(M(m, -0.7));
}

/** Vẽ một khung. `L`: loài (xem `hung-au.mjs`). */
export function veGau(L, id, k0) {
  const k = k0 % DONG_TAC.find((d) => d.id === id).khung;
  const v = new Tranh(48, 48);
  const x = xuong(id, k, L.soDo);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  const T = L.than;
  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  const dai = Math.hypot(vai[0] - hong[0], vai[1] - hong[1]);
  const goc = Math.hypot(L.soDo.vai[0] - L.soDo.hong[0], L.soDo.vai[1] - L.soDo.hong[1]);
  /** Điểm gắn trên thân: `u` dọc lưng từ hông (0) tới vai (`x.dai`), `w` ngang thân (âm = sống lưng). */
  x.dai = goc;
  x.T = (u, w) => {
    const t = (u * dai) / goc;
    return [
      hong[0] + t * Math.cos(ngang) - w * Math.sin(ngang),
      hong[1] + t * Math.sin(ngang) + w * Math.cos(ngang),
    ];
  };
  /** Nửa bề dày thân ở `u` (tới sống lưng). */
  x.day = (u) => {
    const t = Math.max(0, Math.min(1, u / goc));
    const u2 = Math.max(0, 1 - Math.abs(t - 0.9) / 0.5) * (T.u + T.uCao - T.nguc);
    return (
      (t < 0.5 ? T.hong + (T.lung - T.hong) * t * 2 : T.lung + (T.nguc - T.lung) * (t * 2 - 1)) +
      Math.max(0, u2) * (1 - nam * 0.8)
    );
  };
  L.nen?.(v, x, k, id);
  lop(v, (t) => chan(t, L, x.chan[3], false, 0.24), { dam: 0 });
  lop(v, (t) => chan(t, L, x.chan[2], true, 0.24, p.vuotXa), { dam: 0 });
  L.truocThan?.(v, x, k, id);

  lop(v, (t) => {
    // đuôi cụt vẫy nhẹ
    t.khoi([[...x.T(-T.hong * 0.92, -T.hong * 0.3 - p.duoi * 1.2), 1.8]], (a, b, s) =>
      tong(L.R, s * 0.7),
    );
    t.khoi(
      [
        [...hong, T.hong, lung[0], lung[1] + 0.3, T.lung],
        [lung[0], lung[1] + 0.3, T.lung, vai[0] - 0.6, vai[1] + 0.4, T.nguc + p.tho * 0.6],
        [...x.T(goc - 1, -T.uCao * (1 - nam * 0.8)), T.u],
        [vai[0] + 0.6, vai[1] - 0.8, T.co, dau[0] - 1.4, dau[1] + 0.8, T.gay],
      ],
      (a, b, s) => {
        const dx = a + 0.5 - hong[0];
        const dy = b + 0.5 - hong[1];
        const u = ((dx * Math.cos(ngang) + dy * Math.sin(ngang)) * goc) / dai;
        const w = -dx * Math.sin(ngang) + dy * Math.cos(ngang);
        const rieng = L.mauThan?.(u, w, s, x, k, id);
        if (rieng !== undefined) return rieng;
        return tong(L.R, s * 0.78 + (w > T.bung ? -0.12 : 0) + long(u + 0.001, w));
      },
      { dinh: 0.8, day: 6.4 },
    );
    // chùm lông dựng dọc sống lưng, ngả về mông
    for (let i = 0; i < (L.chum ?? 0); i++) {
      const u = -T.hong * 0.6 + ((i + bam(i, 42)) / L.chum) * (goc + T.hong * 0.8);
      const r = x.day(u) - (u < 0 ? (u * u) / (T.hong * 1.6) : 0);
      const cao = 0.4 + bam(i, 41) * 2;
      t.da(
        [x.T(u - 1.8, -r + 0.8), x.T(u - 2 - cao * 0.6, -r - cao), x.T(u + 2, -r + 0.6)],
        L.mauChum ?? L.R[3],
      );
    }
  });
  L.lung?.(v, x, k, id);
  lop(v, (t) => chan(t, L, x.chan[1], false, 0.02));
  if (!L.tayTruocDau) lop(v, (t) => chan(t, L, x.chan[0], true, 0.02, p.vuot));

  const to = L.dau.to;
  const D0 = he(dau, x.gocDau);
  const D = (a, b) => D0(a * to, b * to);
  const S = L.S;
  const tai = (dx, toi) => {
    const [tx, ty] = [-2.4 + dx - p.tai * 0.8, -4 + p.tai * 1.1];
    const r = L.dau.tai ?? 1.9;
    v.khoi([[...D(tx, ty), r]], (a, b, s) => tong(L.R, s * 0.76 + toi), { dinh: 0.3, day: 2 });
    if (p.tai < 0.8 && !toi) v.px(...D(tx + 0.3, ty + 0.3).map(Math.floor), L.R[0]);
  };
  tai(4.6, -0.12);
  lop(v, (t) => {
    const hh = p.ham * 0.7;
    const H = (a, b) =>
      D(
        1 + (a - 1) * Math.cos(hh) - (b - 2) * Math.sin(hh),
        2 + (a - 1) * Math.sin(hh) + (b - 2) * Math.cos(hh),
      );
    t.khoi([[...H(1, 3), 1.9 * to, ...H(5, 3), 1.2 * to]], (a, b, s) => tong(S, s * 0.56 + 0.1), {
      dinh: 0.4,
      day: 2,
    });
    if (p.ham > 0.3) t.da([D(1.4, 1.8), D(6.4, 2.2), H(5.4, 2.4), H(1.4, 2.6)], 0x8a2430);
    const c = Math.cos(x.gocDau);
    const n = Math.sin(x.gocDau);
    t.khoi(
      [
        [...D(-0.4, -0.4), 4.7 * to],
        [...D(-1.8, 1.8), 3.8 * to],
        [...D(2.4, 0.9), 2.4 * to, ...D(5.2, 1.3), 1.8 * to],
      ],
      (a, b, s) => {
        const ax = (a + 0.5 - dau[0]) / to;
        const ay = (b + 0.5 - dau[1]) / to;
        const m = ax * c - ay * n;
        const w = ax * n + ay * c;
        const rieng = L.dau.mau?.(m, w, s);
        if (rieng !== undefined) return rieng;
        if (m > 2.6 && w > -0.9) return tong(S, s * 0.72 + 0.16);
        return tong(L.R, s * 0.8 + 0.03 + long(m * 1.2, w * 1.2) * 0.8);
      },
      { dinh: 0.6, day: 4.4 },
    );
  });
  tai(-0.4, 0);
  L.trenDau?.(v, x, D, k, id);
  if (L.tayTruocDau) lop(v, (t) => chan(t, L, x.chan[0], true, 0.02, p.vuot));
  L.truocVien?.(v, x, D, k, id);
  // bàn chân, bụng nặng BẸT theo mặt đất: bỏ phần khối tròn thò xuống dưới
  for (let y = Math.floor(L.soDo.dat) + 1; y < v.h; y++)
    for (let a = 0; a < v.w; a++) v.s.set(a, y, 0, 0);
  v.vien(L.vien, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, m) => v.px(...D(a, b).map(Math.floor), m);
  if (p.mat) {
    const [mx, my] = D(1.7, -1).map(Math.floor);
    v.px(mx, my - 1, L.R[0]);
    v.px(mx + 1, my - 1, L.R[0]);
    v.px(mx, my, L.mat);
    v.px(mx + 1, my, L.mat2 ?? L.R[0]);
  } else {
    cham(1.4, -0.4, L.R[0]);
    cham(2.4, -0.4, L.R[0]);
  }
  cham(6.6, 0.1, L.mui ?? 0x16101a);
  cham(5.7, 0, L.mui ?? 0x16101a);
  cham(6.5, 1, 0x2a1c20);
  if (p.ham > 0.3) {
    cham(5.8, 2.7, 0xfffaf0);
    if (p.ham > 0.6) cham(5.8, 3.6, 0xfffaf0);
    cham(3.8, 2.9, 0xfffaf0);
  } else {
    cham(5.2, 2.8, S[0]);
    cham(4.2, 3, S[0]);
  }
  L.sau?.(v, x, D, k, id);
  const cao = x.chan.filter((c) => !c.cham).length;
  v.bong((hong[0] + vai[0]) / 2 + 0.6, L.soDo.dat + 1, L.bong - cao * 1.1 + nam * 2, 2.3, 80);
  return v.s;
}

/** Tư thế chồm đứng: `m` 0..1 mức dựng, `[ax, ay]` / `[bx, by]` = bàn tay gần / xa so với chỗ nghỉ. */
export const chom = (chan, m, a, b, them = {}) => ({
  nghieng: 0.6 * m,
  x: -2.6 * m,
  y: 0,
  co_: -0.2 * m,
  dau: -0.16 * m,
  tai: 0.5,
  chan: chan([a[0], 1.4 * m, b[0], 1.6 * m], [a[1], 0, b[1], 0], [-0.9 * m, 0, -0.8 * m, 0]),
  ...them,
});
