// Thân hổ 48x48 dựng trên khung xương bốn chân: giải phẫu chung (chân cột, thân vai u, đầu tròn mõm ngắn, đuôi có khoang) nhận SỐ ĐO, BẢNG MÀU, KIỂU VẰN từng loài.
// Dáng riêng, phụ kiện, hiệu ứng và đòn riêng ở tệp từng loài qua các móc `truocThan`, `lung`, `trenDau`, `sau`. Hắc Hổ (`ho.mjs`) có hình riêng, không dùng tệp này.
import { tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { DONG_TAC } from "./dong-tac.mjs";

/** Pha 0..2pi của khung trong chu kì động tác: hiệu ứng tính theo pha này thì khép kín. */
export const phaCua = (id, k) => (k / DONG_TAC.find((d) => d.id === id).khung) * Math.PI * 2;

function chan(v, L, c, truoc, toi, vuot) {
  const [rt, rs, rc] = L.rChan;
  const r = truoc ? rt : rs;
  const q = Math.cos(c.g);
  const z = Math.sin(c.g);
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.66],
      [...c.gap, r * 0.64, ...c.co, rc],
      [...c.co, rc, c.ban[0], c.ban[1] - 0.9, rc * 0.96],
      [c.ban[0], c.ban[1] - 0.9, rc, c.ban[0] + 1.9 * q, c.ban[1] - 0.8 + z * 1.6, rc * 0.86],
    ],
    (x, y, s) => {
      const dx = c.co[0] - c.gap[0];
      const dy = c.co[1] - c.gap[1];
      const t = ((x + 0.5 - c.gap[0]) * dx + (y + 0.5 - c.gap[1]) * dy) / (dx * dx + dy * dy || 1);
      if (y > c.ban[1] - 2.6 && L.tat) return tong(L.tat, s * 0.8 - toi); // tất
      if (t > -0.15 && t < 0.95 && s > 0.3 && Math.floor((t + 0.15) * L.khoangChan) % 2 === 1)
        return tong(L.V, s * 0.8 - toi * 0.5);
      return tong(L.R, s * 0.76 - toi);
    },
    { dinh: 0.5, day: 3.4 },
  );
  for (const d of vuot ? [-0.6, 0.8] : [])
    for (let i = 0; i < vuot; i++) {
      const m = 2.6 + i * 0.7;
      const cong = i * i * 0.16;
      v.px(
        Math.floor(c.ban[0] + m * q - z * d - z * cong),
        Math.floor(c.ban[1] - 0.8 + z * m + q * d + q * cong),
        L.mauVuot?.[i % L.mauVuot.length] ?? 0xf4eeda,
      );
    }
}

function duoi(v, L, x) {
  const { p, hong } = x;
  const D = L.duoi;
  const dot = [[hong[0] - L.than.hong * 0.66, hong[1] - L.than.hong * 0.46]];
  let h = Math.PI + D.goc - p.duoi * 0.8 - p.nghieng;
  for (let i = 0; i < D.dot; i++) {
    const [a, b] = dot[i];
    dot.push([
      Math.max(D.r + 1.8, a + Math.cos(h) * D.dai),
      Math.max(D.r + 1.6, Math.min(L.soDo.dat - D.r, b - Math.sin(h) * D.dai)),
    ]);
    h += D.cong[Math.min(i, D.cong.length - 1)] + p.duoiCong * (i < 3 ? -0.12 : 0.22);
  }
  lop(v, (t) =>
    t.khoi(
      dot.slice(1).map((q, i) => [...dot[i], D.r - i * 0.05, ...q, D.r - 0.05 - i * 0.05]),
      (a, b, s) => {
        let gan = 0;
        let d0 = 1e9;
        dot.forEach(([m, n], i) => {
          const d = Math.hypot(a + 0.5 - m, b + 0.5 - n);
          if (d < d0) [d0, gan] = [d, i];
        });
        return gan === D.dot || gan % 2 ? tong(L.V, s * 0.75) : tong(L.R, s * 0.78);
      },
      { dinh: 0.4, day: 2 },
    ),
  );
  return dot;
}

/** Vẽ một khung. `L`: loài (xem `ho-au.mjs`). */
export function veHoLon(L, id, k0) {
  const k = k0 % DONG_TAC.find((d) => d.id === id).khung;
  const v = new Tranh(48, 48);
  const x = xuong(id, k, L.soDo);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  L.nen?.(v, x, k, id);
  lop(v, (t) => chan(t, L, x.chan[3], false, 0.26), { dam: 0 });
  lop(v, (t) => chan(t, L, x.chan[2], true, 0.26, p.vuotXa), { dam: 0 });
  const dotDuoi = duoi(v, L, x);
  L.truocThan?.(v, x, k, id);

  // thân: `u` dọc lưng tính từ hông, `w` ngang thân (âm = sống lưng)
  const T = L.than;
  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  const dai = Math.hypot(vai[0] - hong[0], vai[1] - hong[1]);
  const goc = Math.hypot(L.soDo.vai[0] - L.soDo.hong[0], L.soDo.vai[1] - L.soDo.hong[1]);
  const { buoc, rong, sau, xien } = L.van;
  const mauThan = (a, b, s) => {
    const dx = a + 0.5 - hong[0];
    const dy = b + 0.5 - hong[1];
    const u = ((dx * Math.cos(ngang) + dy * Math.sin(ngang)) * goc) / dai;
    const w = -dx * Math.sin(ngang) + dy * Math.cos(ngang);
    const lech = (u + Math.sin((w + 6) * 0.55) * xien + 4) / buoc;
    const i = Math.floor(lech);
    const het = sau[((i % sau.length) + sau.length) % sau.length];
    const day = rong * (1 - Math.max(0, w + 2) / (het + 4));
    if (w < het && lech - i < day && u < goc + 5) return tong(L.V, s * 0.8 - (w > 1.4 ? 0.1 : 0));
    if (w > T.bung) return tong(L.B, s * 0.7 + 0.14);
    return tong(L.R, s * 0.76 + (w < -2.6 ? 0.04 : 0.02));
  };
  lop(v, (t) =>
    t.khoi(
      [
        [...hong, T.hong, lung[0], lung[1] + 0.3, T.lung],
        [lung[0], lung[1] + 0.3, T.lung, vai[0] - 0.6, vai[1] + 0.4, T.nguc + p.tho * 0.5],
        [vai[0] - 1.4, vai[1] - T.uCao * (1 - nam * 0.85), T.u],
        [vai[0] + 0.6, vai[1] - 0.8, T.co, dau[0] - 1.6, dau[1] + 0.8, T.gay],
      ],
      mauThan,
      { dinh: 0.8, day: 6 },
    ),
  );
  L.lung?.(v, x, k, id);
  lop(v, (t) => chan(t, L, x.chan[1], false, 0.02));
  lop(v, (t) => chan(t, L, x.chan[0], true, 0.02, p.vuot));

  // đầu: vẽ theo hệ riêng, `to` = cỡ đầu
  const to = L.dau.to;
  const D0 = he(dau, x.gocDau);
  const D = (a, b) => D0(a * to, b * to);
  const tai = (dx, toi, long) => {
    const [tx, ty] = [-1.7 + dx - p.tai * 1.4, -4.4 + p.tai * 1.3];
    v.khoi([[...D(tx, ty), L.dau.tai]], (a, b, s) => tong(L.R, s * 0.7 + toi), {
      dinh: 0.3,
      day: 2,
    });
    if (long && p.tai < 0.8) {
      const m = D(tx + 0.1, ty + 0.2).map(Math.floor);
      v.px(...m, L.longTai);
      v.px(m[0], m[1] + 1, L.longTai);
    }
  };
  tai(4, -0.12, false);
  lop(v, (t) => {
    const hh = p.ham * 0.72;
    const H = (a, b) =>
      D(
        0.6 + (a - 0.6) * Math.cos(hh) - (b - 2) * Math.sin(hh),
        2 + (a - 0.6) * Math.sin(hh) + (b - 2) * Math.cos(hh),
      );
    t.khoi(
      [[...H(0.6, 2.8), 1.8 * to, ...H(4.2, 2.8), 1.15 * to]],
      (a, b, s) => tong(L.B, s * 0.6 + 0.2),
      { dinh: 0.4, day: 2 },
    );
    if (p.ham > 0.3) t.da([D(1, 1.6), D(5.2, 1.8), H(4.4, 2.2), H(1, 2.4)], 0x8a2430);
    const c = Math.cos(x.gocDau);
    const n = Math.sin(x.gocDau);
    t.khoi(
      [
        [...D(-0.4, -0.4), 4.5 * to],
        [...D(-1.8, 2), (L.dau.ma ?? 3.2) * to],
        [...D(2.4, 0.9), 2.3 * to, ...D(4.4, 1.1), 1.9 * to],
      ],
      (a, b, s) => {
        const ax = (a + 0.5 - dau[0]) / to;
        const ay = (b + 0.5 - dau[1]) / to;
        const m = ax * c - ay * n;
        const w = ax * n + ay * c;
        const rieng = L.dau.mau?.(m, w, s);
        if (rieng !== undefined) return rieng;
        if (w < -1.9 && m > -2.8 && m < 2.6 && Math.floor(m + 3) % 2 === 0)
          return tong(L.V, s * 0.7);
        if (m < -1.8 && w > 0 && Math.floor(w + 10) % 3 === 0) return tong(L.V, s * 0.7);
        if ((w > 0.7 && m > 1.4) || w > 2.2) return tong(L.B, s * 0.7 + 0.24);
        return tong(L.R, s * 0.78 + 0.04);
      },
      { dinh: 0.6, day: 4 },
    );
  });
  tai(-0.6, 0.1, true);
  L.trenDau?.(v, x, D, k, id);
  v.vien(L.vien, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, m) => v.px(...D(a, b).map(Math.floor), m);
  if (p.mat) {
    const [mx, my] = D(1.8, -0.4).map(Math.floor);
    v.px(mx, my - 1, L.V[0]);
    v.px(mx + 1, my - 1, L.V[0]);
    v.px(mx, my, L.mat);
    v.px(mx + 1, my, 0x140c0a);
  } else {
    cham(1.6, 0, L.V[0]);
    cham(2.6, 0.2, L.V[0]);
  }
  cham(5.4, 0.1, L.mui);
  cham(5.3, 1.1, 0x1a1012);
  if (p.ham > 0.3) {
    cham(5, 2.6, 0xfffaf0);
    if (p.ham > 0.6 && L.dau.nanh !== 1) cham(5, 3.5, 0xfffaf0);
    cham(3.3, 2.6, 0xfffaf0);
  } else {
    cham(4.6, 2.5, L.V[1]);
    cham(3.6, 2.7, L.V[1]);
  }
  L.sau?.(v, x, D, k, id, dotDuoi);
  const cao = x.chan.filter((c) => !c.cham).length;
  v.bong((hong[0] + vai[0]) / 2 + 0.6, L.soDo.dat + 1, L.bong - cao * 1.1 + nam * 2, 2.3, 80);
  return v.s;
}
