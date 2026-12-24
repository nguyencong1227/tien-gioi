// Khung xương BỌ CẠP (Q-31..36, #2654): thân giáp nhiều tấm, tám chân (hai nhóm bốn chân thay nhau chạm đất), hai càng, đuôi chuỗi đốt có ngòi.
// Số đo loài ghi theo hệ gốc 96x68 của Hạt tộc rồi nhân hệ số `k` (như `quai-tu-lam/hat.mjs`), nên cỡ khung và đường chân khớp hình đang dùng.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he } from "./bon-chan.mjs";
import { buocChan, DONG_TAC, khop, lerp } from "./dong-tac.mjs";

const PI = Math.PI;
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

/**
 * Như `khoi` + `lop` nhưng chỉ tính trong hình bao của các ống: khung bọ cạp to (tới 106x75) và có hơn 30 khối, tính cả khung mỗi khối thì quá chậm.
 * Mép khối đè lên hình đã có thì tối lại để từng tấm giáp, từng đốt tách nhau.
 */
export function lopNho(v, ong, mau, { dam = 0.55, toi = 0x0e0a10, dinh = 0.5, day = 3 } = {}) {
  const o = ong.map(([a, b, r, c = a, d = b, q = r]) => [a, b, r, c, d, q]);
  const x0 = Math.max(
    0,
    Math.floor(Math.min(...o.map((q) => Math.min(q[0] - q[2], q[3] - q[5]))) - 2),
  );
  const y0 = Math.max(
    0,
    Math.floor(Math.min(...o.map((q) => Math.min(q[1] - q[2], q[4] - q[5]))) - 2),
  );
  const x1 = Math.min(
    v.w,
    Math.ceil(Math.max(...o.map((q) => Math.max(q[0] + q[2], q[3] + q[5]))) + 2),
  );
  const y1 = Math.min(
    v.h,
    Math.ceil(Math.max(...o.map((q) => Math.max(q[1] + q[2], q[4] + q[5]))) + 2),
  );
  if (x1 <= x0 || y1 <= y0) return;
  const t = new Tranh(x1 - x0, y1 - y0);
  t.khoi(
    o.map(([a, b, r, c, d, q]) => [a - x0, b - y0, r, c - x0, d - y0, q]),
    (x, y, s, f) => mau(x + x0, y + y0, s, f),
    { dinh, day },
  );
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      if (!t.dac(x, y)) continue;
      const mep = !t.dac(x + 1, y) || !t.dac(x, y + 1) || !t.dac(x - 1, y);
      const [a, b] = [x + x0, y + y0];
      v.px(a, b, mep && dam > 0 && v.dac(a, b) ? tron(t.mau(x, y), toi, dam) : t.mau(x, y));
    }
}

const nghi = () => ({
  x: 0,
  y: 0,
  nghieng: 0, // dương = đầu ngẩng
  d0: 0, // góc gốc đuôi lệch so với lúc nghỉ
  d1: 0, // góc chót đuôi lệch (âm = cụp xuống thêm)
  lat: 0, // 1 = lật ngửa, chân co lên trời
  bep: 1, // đuôi đổ nằm trên đất: chiều cao vòng cuộn nhân hệ số này
  mat: 1,
  tho: 0,
  cang: [
    { x: 0, y: 0, g: 0, mo: 0.35 },
    { x: 0, y: 0, g: 0, mo: 0.35 },
  ], // gần, xa
  chan: Array.from({ length: 8 }, () => ({ x: 0, y: 0, cham: true })), // bốn chân gần (sau -> trước), rồi bốn chân xa
});
/** Càng (gần, xa): [x, y, góc, độ mở]. */
export const haiCang = (a, b = a) => [a, b].map(([x, y, g = 0, mo = 0.35]) => ({ x, y, g, mo }));
/** Tám chân cùng dời ngang `x` (thân đẩy tới lui mà bàn chân bám đất) và choãi `rong`. */
export const tamChan = (x, rong = 0) =>
  Array.from({ length: 8 }, (_, i) => ({ x: x + ((i % 4) - 1.5) * rong, y: 0, cham: true }));

const BANG = {
  // ngả ra sau, càng giương -> hai càng chộp tới -> đuôi vung qua đầu -> ngòi cắm xuống -> rút về -> yên
  danh: [
    {
      x: -3,
      y: 1,
      nghieng: 0.08,
      d0: 0.25,
      d1: 0.3,
      cang: haiCang([-2, -5, 0.5, 0.9], [-1, -6, 0.6, 0.9]),
    },
    {
      x: 1,
      y: 0,
      nghieng: 0.02,
      d0: 0.3,
      d1: 0.5,
      cang: haiCang([5, 0, 0, 0.8], [5, -1, 0.1, 0.8]),
    },
    {
      x: 4,
      y: -1,
      nghieng: -0.06,
      d0: -0.45,
      d1: 0.5,
      cang: haiCang([4, 2, -0.2, 0.05], [4, 2, -0.1, 0.05]),
    },
    {
      x: 5,
      y: 1,
      nghieng: -0.1,
      d0: -0.75,
      d1: -0.25,
      cang: haiCang([3, 3, -0.3, 0], [3, 3, -0.2, 0]),
    },
    { x: 3, y: 1, nghieng: -0.04, d0: -0.4, d1: 0.2, cang: haiCang([2, 1, -0.1, 0.2]) },
    { x: 1, y: 0.4, d0: -0.1, d1: 0.1, cang: haiCang([0, 0, 0, 0.5]) },
  ],
  trung: [
    {
      x: -4,
      y: -2,
      nghieng: 0.2,
      d0: 0.5,
      d1: 0.9,
      mat: 0,
      cang: haiCang([-3, -7, 0.9, 1], [-2, -9, 1, 1]),
    },
    {
      x: -5,
      y: 3,
      nghieng: -0.04,
      d0: 0.2,
      d1: -0.3,
      mat: 0,
      cang: haiCang([-4, 2, -0.4, 0.1]),
      chan: tamChan(0, 1.6),
    },
    { x: -2, y: 1.4, d0: 0.1, d1: 0.1, cang: haiCang([-2, 1, -0.1, 0.3]) },
  ],
  // giật dựng -> khuỵu -> nghiêng -> lật ngửa, chân co -> đuôi đổ -> yên
  chet: [
    {
      x: -3,
      y: -3,
      nghieng: 0.26,
      d0: 0.5,
      d1: 1,
      mat: 0,
      cang: haiCang([-3, -8, 0.9, 1], [-2, -10, 1, 1]),
    },
    {
      x: -1,
      y: 5,
      nghieng: 0.06,
      d0: 0.3,
      d1: 0.7,
      mat: 0,
      cang: haiCang([-2, 3, -0.3, 0.6]),
      chan: tamChan(0, 2.4),
    },
    {
      x: 3,
      y: 4,
      nghieng: 0.1,
      d0: 0.75,
      d1: 0.5,
      lat: 0.5,
      mat: 0,
      cang: haiCang([-4, 0, 0.5, 0.7]),
    },
    {
      x: 7,
      y: 7,
      nghieng: 0.04,
      d0: 0.92,
      d1: -0.3,
      bep: 0.8,
      lat: 1,
      mat: 0,
      cang: haiCang([-6, 3, 0.7, 0.6]),
    },
    { x: 8, y: 7.6, d0: 1, d1: -0.9, bep: 0.6, lat: 1, mat: 0, cang: haiCang([-6, 5, 0.3, 0.4]) },
    {
      x: 8,
      y: 8,
      d0: 1.02,
      d1: -1.25,
      bep: 0.5,
      lat: 1,
      mat: 0,
      cang: haiCang([-6, 6, 0.05, 0.25]),
    },
  ],
};

export function tuTheHat(id, k0, sd) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const t = k / n;
  const p = nghi();
  const nhom = (i) => ((i < 4 ? i : i + 1) % 2) * 0.5; // chân gần và chân xa cùng số lệch nửa chu kì
  if (id === "tho") {
    p.tho = (1 - cos(t)) / 2;
    p.y = -0.8 * p.tho;
    p.d0 = 0.05 * sin(t);
    p.d1 = 0.16 * sin(t + 0.1);
    p.cang = haiCang(
      [0, -0.8 * p.tho, 0.06 * sin(t), 0.3 + 0.25 * p.tho],
      [0, 0.8 * p.tho, 0, 0.55 - 0.25 * p.tho],
    );
    return p;
  }
  if (id === "di" || id === "chay") {
    const chay = id === "chay";
    const [tru, sai] = chay ? [sd.truChay, sd.saiChay] : [sd.truDi, sd.saiDi];
    p.chan = p.chan.map((_, i) => buocChan(t - nhom(i), tru, sai / sd.k, chay ? 6 : 4.4));
    p.y = (chay ? 1 : 0) - (chay ? 1 : 0.7) * cos(t * 2);
    p.nghieng = 0.02 * sin(t * 2) - (chay ? 0.03 : 0);
    p.d0 = (chay ? 0.24 : 0) + 0.05 * sin(t);
    p.d1 = (chay ? 0.45 : 0) + 0.14 * sin(t + 0.15);
    const lac = sin(t) * 1.4;
    p.cang = chay
      ? haiCang([2 + lac, -2, 0.12, 0.6], [2 - lac, -2, 0.12, 0.6])
      : haiCang([lac, 0, 0.05 * sin(t), 0.35], [-lac, 0, -0.05 * sin(t), 0.35]);
    return p;
  }
  const b = (sd.dong?.[id] ?? BANG[id])[k];
  // thân đẩy tới lui, bàn chân bám đất: chỉ khi nằm ngửa mới rời
  return { ...p, ...b };
}

/**
 * Khớp xương, toạ độ ĐIỂM ẢNH. `sd` (hệ gốc): `k`, `rong` (px), `dat` (px), `tx`, `ty` tâm thân, `than` [nửa dài, nửa cao], `cang` cỡ càng, `dot` số đốt đuôi,
 * `daiDuoi`, `rDuoi` [gốc, chót], `goc` [góc gốc đuôi, góc chót]. `chan`: tám chân `{ hong, gap, ban, cham }`.
 */
export function xuongHat(id, k0, sd) {
  const p = tuTheHat(id, k0, sd);
  const { k } = sd;
  const datG = sd.dat / k;
  const [dx, dy] = sd.than;
  const tam = [sd.tx + p.x, Math.min(sd.ty + p.y, datG - dy + 0.6)];
  const B = he(tam, p.nghieng);
  const px = ([a, b]) => [a * k, b * k];
  const len = 1 - 2 * p.lat; // 1 = đứng, -1 = ngửa
  const chan = p.chan.map((f, i) => {
    const j = i % 4;
    const xa = i >= 4;
    const u = (j - 1.5) / 1.5;
    const hong = B(u * dx * 0.52 + (xa ? 1.5 : 0), dy * 0.35 * len);
    if (p.lat > 0.3) {
      // ngửa: chân co quắp chĩa lên trời
      const len2 = p.lat < 0.9 ? 0.6 : 1;
      const gap = [hong[0] + u * 6, hong[1] - 7 * len2 - (xa ? 1 : 0)];
      const ban = [hong[0] + u * 2.4 + (xa ? 2 : 0), hong[1] - (11 + (j % 2) * 1.6) * len2];
      return { hong: px(hong), gap: px(gap), ban: px(ban), cham: false };
    }
    const ban = [
      sd.tx + u * (dx * 0.62 + 12.5) + (xa ? 2.4 : 0) + f.x,
      datG - 0.6 - (xa ? 1.2 : 0) - f.y,
    ];
    const ung = [1, -1].map((h) => khop(...hong, ...ban, sd.dui[0], sd.dui[1], h));
    const gap = ung[0][1] < ung[1][1] ? ung[0] : ung[1]; // gối luôn nhô lên
    return { hong: px(hong), gap: px(gap), ban: px(ban), cham: f.cham };
  });
  // đuôi: góc hướng đổi dần từ gốc tới chót
  const g0 = sd.goc[0] + p.d0;
  // đuôi dài (`vuon` < 1) ngửa ra ít hơn để không đụng mép trên khung
  const g1 = sd.goc[1] + (p.d1 > 0 ? p.d1 * (sd.vuon ?? 1) : p.d1);
  const duoi = [B(-dx + 2, -dy * 0.2 * len)];
  const L = sd.daiDuoi / sd.dot;
  const huong = [];
  const rG = (i) => lerp(sd.rDuoi[0], sd.rDuoi[1], i / sd.dot);
  for (let i = 0; i < sd.dot; i++) {
    const h = lerp(g0, g1, (i + 0.5) / sd.dot);
    const [a, b] = duoi[i];
    const r = rG(i + 1);
    huong.push(h);
    duoi.push([
      Math.max(r + 3.6 / k, Math.min(sd.rong / k - r - 3, a + Math.cos(h) * L)),
      Math.max(r + 3 / k, Math.min(datG - r, b - Math.sin(h) * L * p.bep)),
    ]);
  }
  const cg = sd.cang;
  const dauNguc = B(dx + 2.4, 0.2 * len);
  const cang = p.cang.map((c, i) => {
    const vai = B(dx + 5.4, (i ? -1.6 : 1.4) * len);
    const co = [
      Math.min(sd.rong / k - 3 - 10.6 * cg, vai[0] + 6.4 * cg + c.x - i * 1),
      Math.max(
        3 + 11 * cg * Math.max(0.2, Math.sin(c.g)),
        Math.min(
          datG - 2.8 * cg - 6 * cg * Math.max(0, Math.sin(c.mo * 0.9 - c.g)),
          vai[1] + (i ? -5.4 : -0.4) * cg + c.y,
        ),
      ),
    ];
    const dai = Math.max(4.6 * cg, Math.hypot(co[0] - vai[0], co[1] - vai[1]) * 0.56);
    const ung = [1, -1].map((h) => khop(...vai, ...co, dai, dai, h));
    const gap = ung[0][1] > ung[1][1] === (i === 0) ? ung[0] : ung[1]; // khuỷu càng gần chìa xuống, càng xa chìa lên
    return {
      vai: px(vai),
      gap: px([gap[0], Math.min(gap[1], datG - 1.6 * cg)]),
      co: px(co),
      g: c.g,
      mo: c.mo,
    };
  });
  return {
    p,
    k,
    tam: px(tam),
    B: (a, b) => px(B(a, b)),
    len,
    chan,
    duoi: duoi.map(px),
    huong,
    rDuoi: (i) => rG(i) * k,
    dauNguc: px(dauNguc),
    dau: px(dauNguc),
    cang,
  };
}

function veChanHat(v, M, x, c, toi) {
  const r = M.soDo.rChan * x.k;
  lopNho(
    v,
    [
      [...c.hong, r * 1.15, ...c.gap, r],
      [...c.gap, r * 0.95, ...c.ban, Math.max(0.55, r * 0.5)],
    ],
    (a, b, s) => tong(M.R, s * 0.8 - toi),
    { dam: toi > 0.2 ? 0 : 0.5, dinh: 0.3, day: 1.8 },
  );
}
function veCang(v, M, x, c, toi) {
  const { k } = x;
  const q = M.soDo.cang * k;
  const mau = (a, b, s) => tong(M.R, s * 0.9 - toi + 0.04);
  lopNho(v, [[...c.vai, 1.5 * q, ...c.gap, 1.7 * q]], mau, { dam: 0.45 });
  lopNho(v, [[...c.gap, 1.6 * q, ...c.co, 1.9 * q]], mau, { dam: 0.45 });
  const H = he(c.co, c.g);
  // ngón động (dưới) xoay theo độ mở, ngón cố định (trên) liền bàn kìm
  const m = c.mo * 0.9;
  const N = he(H(4.4 * q, 1 * q), c.g - m);
  lopNho(
    v,
    [
      [...N(0, 0), 1.2 * q, ...N(3, 0.7 * q), 1 * q],
      [...N(3, 0.7 * q), 1 * q, ...N(6 * q, -0.5 * q), 0.5 * q],
    ],
    (a, b, s) => tong(M.R, s * 0.85 - toi - 0.05),
    { dinh: 0.3, day: 2 },
  );
  const T = he(H(4.4 * q, -1 * q), c.g + m * 0.55);
  lopNho(
    v,
    [
      [...H(1 * q, 0), 2.5 * q, ...H(3.4 * q, 0), 2.7 * q],
      [...T(0, 0), 1.6 * q, ...T(3 * q, -0.9 * q), 1.2 * q],
      [...T(3 * q, -0.9 * q), 1.2 * q, ...T(6.2 * q, 0.5 * q), 0.55 * q],
    ],
    mau,
    { dinh: 0.5, day: 3.4 * q },
  );
}

/**
 * Vẽ một khung. `M`: `w`, `h`, `soDo`, `R` (vỏ, 7 tông), `BU` (bụng, 4 tông), `mat`, `vien`, `tam` số tấm giáp lưng,
 * `mauDot(t)` bảng màu đốt đuôi, `ngoi` bảng màu ngòi (4 tông), `mauVo(u, w, s, i)` thay màu tấm, móc `sauDuoi`, `trenThan`, `trenDau`, `sau`.
 */
export function veHatKhung(M, id, k0) {
  const k = k0 % DONG_TAC.find((d) => d.id === id).khung;
  const sd = M.soDo;
  const v = new Tranh(M.w, M.h);
  const x = xuongHat(id, k, sd);
  const { p, B, len } = x;
  const K = x.k;
  const [dx, dy] = sd.than;
  for (const c of x.chan.slice(4)) veChanHat(v, M, x, c, 0.28);
  veCang(v, M, x, x.cang[1], 0.2);

  // đuôi: đốt nào ra đốt nấy, đốt sau đè đốt trước
  const veDuoi = () => {
    for (let i = 0; i < sd.dot; i++) {
      const [a, b] = [x.duoi[i], x.duoi[i + 1]];
      const R = M.mauDot?.((i + 0.5) / sd.dot) ?? M.R;
      const r = x.rDuoi(i);
      const g = [lerp(a[0], b[0], 0.28), lerp(a[1], b[1], 0.28)];
      const h = [lerp(a[0], b[0], 0.8), lerp(a[1], b[1], 0.8)];
      lopNho(v, [[...g, r * 0.92, ...h, r]], (m, n, s) => tong(R, s * 0.9 + 0.03), {
        dam: 0.6,
        day: r * 1.1,
      });
    }
    // ngòi: bầu độc + kim cong
    const e = x.duoi[sd.dot];
    const H = he(e, x.huong[sd.dot - 1] - 0.35);
    const r = sd.rDuoi[1] * K * 1.12;
    lopNho(
      v,
      [
        [...H(r * 0.5, 0), r],
        [...H(r * 1.5, 0.1 * r), r * 0.6],
      ],
      (m, n, s) => tong(M.ngoi, s * 0.95),
      { dam: 0.55, day: r },
    );
    const kim = [H(r * 1.7, 0), H(r * 2.7, r * 0.5), H(r * 3.3, r * 1.4)].map(([m, y]) => [
      m,
      Math.min(y, sd.dat - 0.4),
    ]);
    for (let i = 0; i < 2; i++)
      lopNho(
        v,
        [[...kim[i], (0.9 - i * 0.25) * K, ...kim[i + 1], (0.62 - i * 0.1) * K]],
        (m, n, s) => tong(M.ngoi, s * 0.6),
        { dam: 0, day: 1 },
      );
    x.kim = kim[2];
    M.sauDuoi?.(v, x, k, id);
  };
  if (p.lat < 0.3) veDuoi();

  // tấm giáp lưng, sau -> trước; bụng sáng lộ ở mép dưới (ngửa thì ở trên)
  const n = M.tam ?? 6;
  for (let i = 0; i < n; i++) {
    const u = lerp(-dx + 2.5, dx - 2, i / (n - 1));
    const cao = dy * (0.7 + 0.3 * Math.sin(((i + 0.9) / n) * PI)) * (1 + p.tho * 0.04);
    const c = B(u, 0);
    lopNho(
      v,
      [[...B(u - dx * 0.06, -0.3 * len), cao * K, ...B(u + dx * 0.08, 0), cao * K * 0.97]],
      (a, b, s) => {
        const w =
          (((a + 0.5 - c[0]) * Math.sin(p.nghieng) + (b + 0.5 - c[1]) * Math.cos(p.nghieng)) /
            (cao * K)) *
          len;
        if (w > 0.42 && p.lat !== 0.5) return tong(M.BU, s * 0.7 + (len < 0 ? 0.25 : 0.3));
        const vet = (bam(Math.round(a - c[0]), Math.round(b - c[1]), i) - 0.5) * 0.12;
        return M.mauVo?.(a - c[0], w, s, i) ?? tong(M.R, s * 0.92 + 0.02 + vet);
      },
      { dam: 0.6, day: dy * K * 0.8 },
    );
  }
  M.trenThan?.(v, x, k, id);
  // đầu ngực
  const D = he(x.dauNguc, p.nghieng);
  lopNho(
    v,
    [
      [...D(-1.6 * K, 0), dy * 0.86 * K, ...D(2.6 * K, 0.6 * len * K), dy * 0.66 * K],
      [...D(4 * K, 2.2 * len * K), 1.7 * K],
    ],
    (a, b, s) => tong(M.R, s * 0.95 + 0.05),
    { dam: 0.6, dinh: 0.8, day: dy * K * 0.8 },
  );
  if (p.lat >= 0.3) veDuoi();
  M.trenDau?.(v, x, D, k, id);
  for (const c of x.chan.slice(0, 4)) veChanHat(v, M, x, c, 0.02);
  veCang(v, M, x, x.cang[0], 0);
  M.truocVien?.(v, x, k, id);
  v.vien(M.vien, { sang: 0.76, khuat: 0.92 });
  // mắt: cụm hai chấm sáng, nhắm thì chỉ còn chấm tối
  if (!M.cheMat) {
    const [a, b] = D(2.4 * K, -dy * 0.34 * len * K).map(Math.floor);
    v.px(a, b, p.mat ? M.mat : M.R[0]);
    v.px(a + 1, b, p.mat ? M.mat : M.R[0]);
    if (p.mat) {
      v.px(a + 1, b - 1, tron(M.mat, 0xffffff, 0.5));
      v.px(a - 2, b, tron(M.mat, 0x000000, 0.3));
    }
  }
  M.sau?.(v, x, D, k, id);
  const xs = x.chan.filter((c) => c.cham).map((c) => c.ban[0]);
  const [a, b] = xs.length
    ? [Math.min(...xs), Math.max(...xs)]
    : [x.tam[0] - dx * K, x.tam[0] + dx * K];
  v.bong((a + b) / 2 + 1, sd.dat + 0.4, (b - a) / 2 + 5 * K, 2.4 * K + 0.3, 80);
  return v.s;
}

/** Số đo chung của Hạt tộc theo hệ gốc 96x68; loài ghi đè cái mình khác. */
export const soDoHat = (k, rong, rieng = {}) => ({
  k,
  rong,
  dat: 63 * k,
  tx: 40,
  ty: 48,
  than: [17, 7.4],
  cang: 1,
  dot: 5,
  daiDuoi: 56,
  rDuoi: [4.2, 2.9],
  goc: [2.2, -0.8],
  dui: [11.5, 14.5],
  rChan: 1.5,
  saiDi: 9 * k,
  saiChay: 14 * k,
  truDi: 0.62,
  truChay: 0.5,
  ...rieng,
});
