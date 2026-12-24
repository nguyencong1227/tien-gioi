// Khung xương VƯỢN (Q-75..81, #2654): hông + góc thân + hai tay + hai chân. Một khung dùng cho cả con chạy bốn chân (thân gần nằm ngang), con chống tay dài
// lẫn con đứng hai chân (thân dựng). Tay hoặc BÁM ĐẤT (đi bằng đốt ngón) hoặc TỰ DO (nâng, ném, đập). Hình riêng của từng loài gắn qua các móc ở `veVien`.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { buocChan, DONG_TAC, khop, lerp } from "./dong-tac.mjs";

const PI = Math.PI;
const sin = (t) => Math.sin(t * 2 * PI);
const cos = (t) => Math.cos(t * 2 * PI);

const nghi = () => ({
  x: 0,
  y: 0, // hông lệch, dương = xuống
  than: 0, // thân dựng thêm (dương) / chúi (âm)
  co_: 0,
  dau: 0, // đầu ngẩng thêm
  ham: 0,
  mat: 1,
  tho: 0,
  duoi: 0,
  chan: [
    { x: 0, y: 0, cham: true },
    { x: 0, y: 0, cham: true },
  ],
  tay: [null, null], // null = thế nghỉ của loài; { x, y, cham } = bám đất; { v: [dx, dy] } = tự do, tính từ vai
});
/** Hai bàn chân lệch `xs`, nhấc `ys`. */
export const haiChan = (xs, ys = [0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: ys[i] === 0 }));
/** Hai tay tự do (gần, xa) tính từ vai. */
export const haiTay = (a, b) => [a && { v: a }, b && { v: b }];

/**
 * Bảng chung của họ vượn cho trúng đòn và chết. `ngua` = ngã NGỬA (con đứng hai chân); còn lại thì gục SẤP. Góc `than` là góc tuyệt đối khi có `goc`.
 */
function bang(id, k, sd) {
  const h = sd.dat - sd.hong[1]; // hông cao bao nhiêu: dùng để hạ xuống đất
  const r = sd.r.hong;
  const L = sd.tay[0] + sd.tay[1];
  if (id === "trung")
    return [
      {
        x: -1.6,
        than: 0.3,
        dau: 0.45,
        ham: 1,
        mat: 0,
        duoi: 0.8,
        tay: haiTay([L * 0.55, -L * 0.25], [L * 0.6, L * 0.1]),
      },
      {
        x: -2.4,
        y: 1.6,
        than: 0.08,
        dau: -0.3,
        ham: 0.4,
        mat: 0,
        duoi: 0.4,
        tay: haiTay([L * 0.42, L * 0.2], [L * 0.45, L * 0.3]),
      },
      { x: -1, y: 0.8, than: 0.04, dau: -0.12, duoi: 0.1 },
    ][k];
  if (sd.ngua)
    return [
      {
        x: -0.6,
        than: 0.16,
        dau: 0.5,
        ham: 1,
        mat: 0,
        duoi: 0.6,
        tay: haiTay([L * 0.5, -L * 0.4], [L * 0.5, -L * 0.2]),
      },
      {
        x: 1,
        y: h * 0.16,
        than: 0.4,
        dau: 0.4,
        ham: 0.6,
        mat: 0,
        chan: haiChan([0.6, 1.4]),
        tay: haiTay([L * 0.2, -L * 0.75], [L * 0.5, -L * 0.5]),
      },
      {
        x: 3.4,
        y: h * 0.45,
        goc: 2.15,
        dau: 0.2,
        ham: 0.5,
        mat: 0,
        chan: haiChan([4.2, 3.4], [2, 0]),
        tay: haiTay([L * 0.1, -L * 0.8], [L * 0.5, -L * 0.5]),
      },
      {
        x: 7.6,
        y: h - r,
        goc: 2.75,
        dau: -0.1,
        ham: 0.5,
        mat: 0,
        chan: haiChan([10.2, 8.8], [4, 1.4]),
        tay: haiTay([-L * 0.3, -L * 0.6], [L * 0.4, -L * 0.6]),
      },
      {
        x: 8.6,
        y: h - r,
        goc: 3.02,
        dau: -0.25,
        ham: 0.35,
        mat: 0,
        chan: haiChan([12, 10.6], [0.6, 0]),
        tay: haiTay([L * 0.1, L * 0.5], [L * 0.45, -L * 0.1]),
      },
      {
        x: 8.6,
        y: h - r + 0.4,
        goc: 3.08,
        dau: -0.35,
        ham: 0.2,
        mat: 0,
        chan: haiChan([12.2, 11], [0, 0]),
        tay: haiTay([L * 0.3, L * 0.5], [L * 0.5, L * 0.3]),
      },
    ][k];
  // gục sấp: chồm lên đau -> khuỵu tay -> ngực chạm đất -> mông đổ -> duỗi ra
  const R = [L * 0.7, L * 0.5];
  return [
    {
      x: -0.8,
      than: 0.42,
      dau: 0.4,
      ham: 1,
      mat: 0,
      duoi: 0.7,
      tay: haiTay([L * 0.55, -L * 0.2], [L * 0.6, L * 0.1]),
    },
    { x: -0.6, y: 0.8, than: 0.05, dau: -0.1, ham: 0.6, mat: 0, duoi: 0.4 },
    {
      x: -1,
      y: h * 0.18,
      goc: -0.12,
      dau: 0.1,
      ham: 0.5,
      mat: 0,
      tay: haiTay(R, [L * 0.8, L * 0.3]),
    },
    {
      x: -1.6,
      y: h * 0.42,
      goc: -0.05,
      dau: 0,
      ham: 0.4,
      mat: 0,
      duoi: -0.5,
      chan: haiChan([-1.6, -2.4]),
      tay: haiTay(R, [L * 0.8, L * 0.3]),
    },
    {
      x: -1.8,
      y: h - r,
      goc: 0.04,
      dau: -0.2,
      ham: 0.3,
      mat: 0,
      duoi: -0.9,
      chan: haiChan([-3.4, -4.6]),
      tay: haiTay([L * 0.75, L * 0.4], [L * 0.85, L * 0.3]),
    },
    {
      x: -1.8,
      y: h - r + 0.5,
      goc: 0,
      dau: -0.34,
      ham: 0.15,
      mat: 0,
      duoi: -1.1,
      chan: haiChan([-3.8, -5]),
      tay: haiTay([L * 0.8, L * 0.4], [L * 0.9, L * 0.3]),
    },
  ][k];
}

/** Tư thế khung `k` (đã cuộn vòng theo số khung của động tác). Loài thay hẳn động tác nào thì khai hàm `sd.dong[id](k, t)`. */
export function tuTheVien(id, k0, sd) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const t = k / n;
  const p = nghi();
  const L = sd.tay[0] + sd.tay[1];
  const chong = !sd.tayV; // nghỉ bằng cách chống tay xuống đất
  if (id === "tho") {
    p.tho = (1 - cos(t)) / 2;
    p.y = -0.5 * p.tho;
    p.than = 0.05 * p.tho;
    p.co_ = 0.05 * sin(t);
    p.duoi = 0.3 * sin(t);
    p.mat = k === 3 ? 0 : 1;
  } else if (id === "di") {
    // chân gần / xa lệch nửa chu kì; tay đi chéo với chân
    p.chan = [0, 0.5].map((f) => buocChan(t - f, sd.truDi, sd.saiDi, sd.nhac));
    if (chong)
      p.tay = (sd.phaTay ?? [0.25, 0.75]).map((f) => buocChan(t - f, sd.truDi, sd.saiDi, sd.nhac));
    else
      p.tay = [0.5, 0].map((f, i) => {
        const [dx, dy] = sd.tayV[i];
        const lac = cos(t - f);
        return { v: [dx + lac * L * 0.3, dy - Math.abs(lac) * L * 0.07] };
      });
    p.y = -0.5 * cos(t * 2);
    p.than = 0.04 * sin(t * 2);
    p.dau = -0.05 * sin(t * 2 + 0.2);
    p.duoi = 0.35 * sin(t);
  } else if (id === "chay") {
    if (chong) {
      // phi: hai tay đón cùng lúc, rồi hai chân thu lên trước đạp
      p.chan = [0, 0.1].map((f) => buocChan(t - f, sd.truChay, sd.saiChay, sd.nhac * 1.6));
      p.tay = [0.5, 0.6].map((f) => buocChan(t - f, sd.truChay, sd.saiChay, sd.nhac * 1.6));
      p.y = -0.4 - 1.3 * cos(t - 0.42);
      p.than = 0.2 * cos(t - 0.25);
      p.dau = 0.1 - 0.16 * cos(t - 0.25);
    } else {
      p.chan = [0, 0.5].map((f) => buocChan(t - f, sd.truChay, sd.saiChay, sd.nhac * 1.7));
      p.tay = [0.5, 0].map((f) => {
        const lac = cos(t - f);
        return { v: [L * (0.32 + 0.42 * lac), L * (0.42 - 0.26 * lac)] };
      });
      p.y = -0.3 - 0.9 * Math.abs(sin(t));
      p.than = -0.3 + 0.04 * cos(t * 2);
      p.dau = 0.16;
    }
    p.duoi = 0.5 + 0.35 * sin(t);
    p.ham = 0.3;
  } else if (!sd.dong[id]) Object.assign(p, bang(id, k, sd));
  if (id === "chet") p.xep = Math.max(0, Math.min(1, (k - 1) / 3));
  if (sd.dong[id]) Object.assign(p, sd.dong[id](k, t, p));
  return p;
}

/**
 * Khớp xương. `sd`: `rong` bề ngang khung, `dat`, `hong` [x, y], `than` góc thân nghỉ, `dai` hông -> vai, `co` [dài, góc], `dui` / `tay` [l1, l2], `chanX` / `tayX` x bàn chân / tay lúc nghỉ
 * [gần, xa], `tayV` (con đứng hai chân) tay nghỉ tính từ vai, `r` bán kính `{ hong, bung, vai, so, tay, chan }`.
 * `chan` trả về theo thứ tự chung của bộ kiểm: [tay gần, chân gần, tay xa, chân xa].
 */
export function xuongVien(id, k, sd) {
  const p = tuTheVien(id, k, sd);
  const san = (r) => sd.dat - r; // không khớp nào lún xuống đất
  const goc = p.goc ?? sd.than + p.than;
  const hong = [sd.hong[0] + p.x, Math.min(sd.hong[1] + p.y, san(sd.r.hong - 0.6))];
  const vai = [
    hong[0] + Math.cos(goc) * sd.dai,
    Math.min(hong[1] - Math.sin(goc) * sd.dai, san(sd.r.vai - 0.6)),
  ];
  const gocThan = Math.atan2(hong[1] - vai[1], vai[0] - hong[0]);
  const gc = gocThan + sd.co[1] + p.co_;
  const dau = [
    vai[0] + Math.cos(gc) * sd.co[0],
    Math.min(vai[1] - Math.sin(gc) * sd.co[0], san(sd.r.so - 0.6)),
  ];
  const chi = (g, b, [l1, l2], huong, cham) => {
    const d = Math.hypot(b[0] - g[0], b[1] - g[1]);
    const m = l1 + l2 - 0.05;
    // tay tự do với quá tầm thì rút về đúng tầm; chân bám đất giữ nguyên chỗ để không trượt
    const ban =
      cham || d <= m ? b : [g[0] + ((b[0] - g[0]) * m) / d, g[1] + ((b[1] - g[1]) * m) / d];
    const gap = khop(...g, ...ban, l1, l2, huong);
    gap[1] = Math.min(gap[1], san(1.6));
    return { goc: g, gap, ban, cham };
  };
  const tay = p.tay.map((f, i) => {
    const g = [vai[0] + (i ? 1.2 : -0.4), vai[1] + 0.6];
    const q = f ?? (sd.tayV ? { v: sd.tayV[i] } : { x: 0, y: 0, cham: true });
    if (q.v) {
      // tay dài duỗi hết cỡ vẫn nằm trọn trong khung (chừa bàn tay + viền)
      const bx = Math.max(4, Math.min(sd.rong - 4.4, g[0] + q.v[0]));
      const by = Math.max(4, Math.min(g[1] + q.v[1], san(1.2)));
      return chi(g, [bx, by], sd.tay, q.gap ?? 1, false);
    }
    return chi(g, [sd.tayX[i] + q.x, sd.dat - 1.2 - q.y - i * 0.7], sd.tay, 1, q.cham);
  });
  const chan = p.chan.map((f, i) =>
    chi(
      [hong[0] + (i ? 1.4 : 0), hong[1] + 1],
      [sd.chanX[i] + f.x, sd.dat - 1 - f.y - i * 0.7],
      sd.dui,
      -1,
      f.cham,
    ),
  );
  // đầu giữ hướng nhìn thẳng dù thân dựng hay chúi; ngã ngửa thì quay theo thân
  const gocDau =
    p.goc === undefined ? p.dau + p.than * 0.3 : p.dau + (goc > PI / 2 ? goc - PI / 2 : goc);
  return {
    p,
    hong,
    vai,
    dau,
    gocDau,
    T: he([(hong[0] + vai[0]) / 2, (hong[1] + vai[1]) / 2], gocThan), // (dọc sống lưng về đầu, về phía bụng)
    chan: [tay[0], chan[0], tay[1], chan[1]],
  };
}

function veChi(v, M, c, r, toi, laTay) {
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.74],
      [...c.gap, r * 0.74, c.ban[0], c.ban[1] - 0.6, r * 0.66],
    ],
    (x, y, s) =>
      tong(
        M.R,
        s * 0.8 - toi + (bam(Math.round(x - c.goc[0]), Math.round(y - c.goc[1]), 7) - 0.5) * 0.12,
      ),
    { dinh: 0.5, day: 3 },
  );
  // bàn tay nắm tròn, bàn chân dài ra trước
  const q = laTay
    ? [c.ban[0] - 0.3, c.ban[1], r * 0.72, c.ban[0] + 0.5, c.ban[1], r * 0.72]
    : [c.ban[0] - 0.8, c.ban[1] - 0.1, r * 0.55, c.ban[0] + 1.9, c.ban[1] + 0.1, r * 0.5];
  v.khoi([q], (x, y, s) => tong(M.D, s * 0.85 - toi * 0.8), { dinh: 0.4, day: 2 });
}

/** Đuôi: chuỗi đốt cong từ sau hông. `duoi` = { dai: [...], goc, cong, r }. */
function veDuoi(v, M, x, sd) {
  if (!M.duoi) return;
  const { dai, goc, cong, r } = M.duoi;
  const dot = [x.T(-sd.dai / 2 - sd.r.hong * 0.55, -sd.r.hong * 0.3)];
  const xep = x.p.xep ?? 0; // chết: đuôi buông thẳng xuống đất
  let h = lerp(PI + goc - x.p.duoi * 0.5, PI + 0.5, xep);
  for (const [i, d] of dai.entries()) {
    const [a, b] = dot[i];
    dot.push([
      Math.max(r + 2.2, a + Math.cos(h) * d),
      Math.max(r + 1.6, Math.min(sd.dat - r, b - Math.sin(h) * d)),
    ]);
    h += (cong - x.p.duoi * 0.22) * (1 - xep) - 0.12 * xep;
  }
  lop(v, (t) =>
    t.khoi(
      dot.slice(1).map((q, i) => [...dot[i], lerp(r, r * 0.8, i / dai.length), ...q, r * 0.8]),
      (a, b, s) => tong(M.R, s * 0.72),
      { dinh: 0.4, day: 2 },
    ),
  );
}

/** Đầu vượn quay phải trong hệ `D`: tai, sọ lông, mặt da, gờ mày, mõm; hàm mở theo `p.ham`. */
function veDau(v, M, x, r) {
  const { p } = x;
  const D = he(x.dau, x.gocDau);
  lop(v, (t) => {
    t.khoi(
      [
        [...D(0, 0), r],
        [...D(-r * 0.25, r * 0.4), r * 0.72],
      ],
      (a, b, s) =>
        tong(
          M.R,
          s * 0.84 +
            0.03 +
            (bam(Math.round(a - x.dau[0]), Math.round(b - x.dau[1]), 3) - 0.5) * 0.1,
        ),
      { dinh: 0.5, day: 3.6 },
    );
  });
  lop(
    v,
    (t) => {
      // hàm dưới hạ xuống khi há
      const ha = p.ham * r * 0.34;
      if (ha > 0.5)
        t.khoi([[...D(r * 0.5, r * 0.62 + ha), r * 0.36]], (a, b, s) => tong(M.D, s * 0.7), {
          dinh: 0.4,
          day: 1.6,
        });
      t.khoi(
        [
          [...D(r * 0.36, -r * 0.08), r * 0.5],
          [...D(r * 0.58, r * 0.4), r * 0.44, ...D(r * 0.82, r * 0.42), r * 0.36],
        ],
        (a, b, s) => tong(M.D, s * 0.88),
        { dinh: 0.5, day: 2.4 },
      );
    },
    { dam: 0.34 },
  );
  lop(v, (t) =>
    t.khoi([[...D(-r * 0.5, r * 0.08), r * 0.3]], (a, b, s) => tong(M.D, s * 0.7 - 0.05), {
      dinh: 0.4,
      day: 1.4,
    }),
  );
  M.trenDau?.(v, x, D, r);
  return D;
}
function veMat(v, M, x, D, r) {
  const { p } = x;
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  for (const ex of [r * 0.2, r * 0.74]) {
    cham(ex, -r * 0.36, M.R[0]);
    cham(ex + 1, -r * 0.36, M.R[0]);
    if (p.mat) {
      cham(ex, -r * 0.36 + 1, M.mat);
      cham(ex + 1, -r * 0.36 + 1, 0x140c10);
    } else cham(ex, -r * 0.36 + 1, M.D[0]);
  }
  if (p.ham * r * 0.34 > 0.5) {
    for (let a = r * 0.3; a <= r * 0.95; a += 0.8) cham(a, r * 0.72, 0x5a1420);
    cham(r * 0.9, r * 0.66, 0xf8f4e8);
    cham(r * 0.4, r * 0.66, 0xf8f4e8);
  } else for (let a = r * 0.45; a <= r * 1.05; a += 0.8) cham(a, r * 0.6, M.D[0]);
}

/**
 * Vẽ một khung. `M` = loài: `w`, `h`, `soDo`, bảng màu lông `R` (7 tông) / da `D` (5 tông), `mat`, `vien`, `duoi`, và các móc
 * `truocThan`, `trenThan`, `trenDau` (trước viền), `sau` (sau viền, hiệu ứng). `dauTruoc`: đầu che vai gần (con đi bốn chân).
 */
export function veVien(M, id, k0) {
  const k = k0 % DONG_TAC.find((d) => d.id === id).khung;
  const sd = M.soDo;
  const v = new Tranh(M.w, M.h);
  const x = xuongVien(id, k, sd);
  const { p, hong, vai, chan } = x;
  const { r } = sd;
  veDuoi(v, M, x, sd);
  lop(v, (t) => veChi(t, M, chan[3], r.chan, 0.26, false), { dam: 0 });
  M.truocThan?.(v, x, k, id);
  lop(v, (t) => veChi(t, M, chan[2], r.tay, 0.26, true), { dam: 0.3 });
  const B = x.T(0, r.bung * 0.1);
  B[1] = Math.min(B[1], sd.dat - r.bung + 0.4); // bụng to nằm xuống thì tì lên đất, không lún
  lop(v, (t) =>
    t.khoi(
      [
        [...hong, r.hong, ...B, r.bung + p.tho * 0.4],
        [...B, r.bung + p.tho * 0.4, ...vai, r.vai],
      ],
      (a, b, s) => {
        const [dx, dy] = [a + 0.5 - B[0], b + 0.5 - B[1]];
        const g = Math.atan2(hong[1] - vai[1], vai[0] - hong[0]);
        const u = dx * Math.cos(g) - dy * Math.sin(g);
        const w = dx * Math.sin(g) + dy * Math.cos(g);
        const da =
          M.nguc && ((u - M.nguc[0]) / M.nguc[2]) ** 2 + ((w - M.nguc[1]) / M.nguc[3]) ** 2 < 1;
        if (da) return tong(M.D, s * 0.85);
        const vet = (bam(Math.round(u + w / 2), Math.round(w - u / 3), 5) - 0.5) * 0.16;
        return M.mauThan?.(u, w, s) ?? tong(M.R, s * 0.82 + 0.02 + vet);
      },
      { dinh: 0.9, day: 5 },
    ),
  );
  M.trenThan?.(v, x, k, id);
  lop(v, (t) => veChi(t, M, chan[1], r.chan, 0, false));
  const tayGan = () => lop(v, (t) => veChi(t, M, chan[0], r.tay, 0, true));
  // con đi bốn chân: đầu che vai gần, trừ khi tay giơ cao hơn vai
  const dauTruoc = M.dauTruoc && chan[0].ban[1] > vai[1];
  if (dauTruoc) tayGan();
  const D = veDau(v, M, x, r.so);
  if (!dauTruoc) tayGan();
  M.cam?.(v, x, k, id);
  v.vien(M.vien, { sang: 0.74, khuat: 0.92 });
  veMat(v, M, x, D, r.so);
  M.sau?.(v, x, D, k, id);
  const xs = [hong[0], vai[0], ...chan.filter((c) => c.cham).map((c) => c.ban[0])];
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  v.bong((a + b) / 2, sd.dat + 0.9, Math.min((b - a) / 2 + 5, M.w / 2 - 2), 2, 78);
  return v.s;
}
