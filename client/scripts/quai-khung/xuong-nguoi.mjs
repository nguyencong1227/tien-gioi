// Khung xương NGƯỜI (Q-19..24, 37..43, 47, #2654): khớp lấy từ `xuongVien` (hông, góc thân, hai tay, hai chân), hình vẽ riêng: vạt áo dài bám theo hai chân,
// tay áo loe, mặt người, tóc / mũ / vũ khí gắn qua móc. Loài đi cà nhắc, nhảy cứng hay lướt thì khai hàm động tác riêng ở `soDo.dong`.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { DONG_TAC, lerp } from "./dong-tac.mjs";
import { xuongVien } from "./xuong-vien.mjs";

export const soKhung = (id) => DONG_TAC.find((d) => d.id === id).khung;
const giua = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Chân: ống quần thon + giày mũi hướng trước. `toi` làm tối chi ở xa. */
function veChan(v, M, c, r, toi) {
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.85],
      [...c.gap, r * 0.85, c.ban[0], c.ban[1] - 0.8, r * 0.7],
    ],
    (x, y, s) => tong(M.quan ?? M.R, s * 0.8 - toi),
    { dinh: 0.4, day: 2.6 },
  );
  v.khoi(
    [[c.ban[0] - 0.7, c.ban[1] - 0.1, r * 0.62, c.ban[0] + 2, c.ban[1] + 0.2, r * 0.5]],
    (x, y, s) => tong(M.giay ?? M.D, s * 0.85 - toi),
    { dinh: 0.4, day: 1.8 },
  );
}
/** Tay: ống tay áo loe dần tới cổ tay (`M.loe`), rồi bàn tay. Không khai `M.ao` thì là tay trần. */
function veTay(v, M, c, r, toi) {
  const loe = M.loe ?? 1;
  const co = giua(c.gap, c.ban, M.ao === null ? 1 : 0.72);
  v.khoi([[...c.ban, r * 0.72]], (x, y, s) => tong(M.D, s * 0.9 - toi * 0.7), {
    dinh: 0.4,
    day: 1.8,
  });
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * lerp(1, loe, 0.4)],
      [...c.gap, r * lerp(1, loe, 0.4), ...co, r * loe],
    ],
    (x, y, s) => tong(M.ao === null ? M.D : (M.ao ?? M.R), s * 0.85 - toi),
    { dinh: 0.4, day: 2.8 },
  );
}

/** Mặt người quay phải trong hệ `D`: sọ, hàm, mũi, tai. */
function veDau(v, M, x, r) {
  const { p } = x;
  const D = he(x.dau, x.gocDau);
  const ha = p.ham * r * 0.3;
  lop(v, (t) =>
    t.khoi(
      [
        [...D(0, -r * 0.1), r * 0.94],
        [...D(r * 0.24, r * 0.42 + ha), r * 0.58],
      ],
      (a, b, s) => tong(M.D, s * 0.86 + 0.08),
      { dinh: 0.5, day: 3.4 },
    ),
  );
  v.px(...D(r * 1.02, r * 0.16).map(Math.floor), tong(M.D, 0.7)); // chót mũi
  M.trenDau?.(v, x, D, r);
  return D;
}
function veMat(v, M, x, D, r) {
  if (M.cheMat) return;
  const { p } = x;
  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  for (const ex of [-r * 0.06, r * 0.52]) {
    cham(ex, -r * 0.2, M.may ?? M.D[0]);
    cham(ex + 1, -r * 0.2, M.may ?? M.D[0]);
    if (p.mat) {
      cham(ex, r * 0.02, M.trong ?? 0xfff4e8);
      cham(ex + 1, r * 0.02, M.mat);
    } else cham(ex + 0.5, r * 0.02, M.D[0]);
  }
  if (p.ham > 0.35) {
    for (let j = 0; j <= Math.round(p.ham * r * 0.3); j++)
      for (let a = r * 0.3; a <= r * 0.76; a += 0.8) cham(a, r * 0.5 + j, 0x3a0a12);
    if (M.rang) for (const a of [r * 0.3, r * 0.74]) cham(a, r * 0.5, M.rang);
  } else for (let a = r * 0.36; a <= r * 0.74; a += 0.8) cham(a, r * 0.56, M.D[0]);
}

/**
 * Vẽ một khung. `M` = loài: `w`, `h`, `soDo`, `R` (áo, 7 tông), `D` (da, 5 tông), `ao` tay áo (vắng = `R`, null = tay trần), `quan`, `giay`, `mat`, `may`, `rang`, `vien`,
 * `vay` = { toi: vạt tới đâu trên ống chân 0..1, r: [ở hông, ở gấu], gau: bảng màu gấu }, móc: `sauLung`, `trenThan(v, x, k, id)`, `trenDau(v, x, D, r)`, `cam`, `sau`.
 * Trả `x.gau` = hai điểm gấu áo cho móc dùng.
 */
export function veNguoi(M, id, k0) {
  const k = k0 % soKhung(id);
  const sd = M.soDo;
  const v = new Tranh(M.w, M.h);
  const x = xuongVien(id, k, sd);
  const { p, hong, vai, chan } = x;
  const { r } = sd;
  M.sauLung?.(v, x, k, id);
  lop(v, (t) => veTay(t, M, chan[2], r.tay, 0.24), { dam: 0.3 });
  lop(v, (t) => veChan(t, M, chan[3], r.chan, 0.26), { dam: 0.3 });
  lop(v, (t) => veChan(t, M, chan[1], r.chan, 0));
  const B = x.T(0, r.bung * 0.1);
  B[1] = Math.min(B[1], sd.dat - r.bung + 0.4);
  const nam = Math.max(0, Math.min(1, ((p.goc ?? 0) - 1.9) / 0.8)); // 1 = đang nằm ngửa
  if (M.vay) {
    const {
      toi,
      r: [r0, r1],
      gau,
    } = M.vay;
    x.gau = [chan[1], chan[3]].map((c) => {
      const q = giua(c.gap, c.ban, toi);
      return [q[0], Math.min(q[1], sd.dat - r1 * 0.6)];
    });
    lop(v, (t) =>
      t.khoi(
        x.gau.map((q) => [...hong, r0, ...q, r1]),
        (a, b, s, f) => {
          // nếp vải chạy dọc theo vạt, gấu một dải màu
          const [g0, g1] = x.gau;
          const G = [(g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2];
          const [ux, uy] = [G[0] - hong[0], G[1] - hong[1]];
          const l = Math.hypot(ux, uy) || 1;
          const doc = ((a + 0.5 - hong[0]) * ux + (b + 0.5 - hong[1]) * uy) / l;
          const ngang = ((a + 0.5 - hong[0]) * uy - (b + 0.5 - hong[1]) * ux) / l;
          if (gau && doc > l + r1 * 0.35 && f < 3) return tong(gau, s * 0.9);
          const nep = Math.sin(ngang * 1.5 + doc * 0.12) * 0.09 * Math.min(1, doc / 4);
          return tong(M.R, s * 0.84 + nep - 0.02);
        },
        { dinh: 0.9, day: 4 },
      ),
    );
  }
  lop(v, (t) =>
    t.khoi(
      [
        [...hong, r.hong, ...B, r.bung + p.tho * 0.35],
        [...B, r.bung + p.tho * 0.35, ...vai, r.vai],
      ],
      (a, b, s) => {
        const g = Math.atan2(hong[1] - vai[1], vai[0] - hong[0]);
        const [dx, dy] = [a + 0.5 - B[0], b + 0.5 - B[1]];
        const u = dx * Math.cos(g) - dy * Math.sin(g);
        const w = dx * Math.sin(g) + dy * Math.cos(g);
        const vet = (bam(Math.round(u + w / 2), Math.round(w - u / 3), 5) - 0.5) * 0.08;
        return M.mauThan?.(u, w, s, x) ?? tong(M.R, s * 0.86 + 0.02 + vet);
      },
      { dinh: 0.9, day: 4.4 },
    ),
  );
  M.trenThan?.(v, x, k, id);
  const D = veDau(v, M, x, r.so);
  lop(v, (t) => veTay(t, M, chan[0], r.tay, 0));
  M.cam?.(v, x, k, id);
  v.vien(M.vien, { sang: 0.76, khuat: 0.92 });
  veMat(v, M, x, D, r.so);
  M.sau?.(v, x, D, k, id);
  const xs = [
    hong[0],
    ...chan.filter((c) => c.cham).map((c) => c.ban[0]),
    lerp(hong[0], x.dau[0], nam),
  ];
  const [a, b] = [Math.min(...xs), Math.max(...xs)];
  v.bong((a + b) / 2 + 0.6, sd.dat + 0.9, Math.min((b - a) / 2 + 5, M.w / 2 - 2), 2, 78);
  return v.s;
}

/** Móng dài: ba vệt từ bàn tay theo hướng khuỷu -> bàn tay. */
export function veMong(v, c, mau, dai = 3, xoe = 0.5) {
  const g = Math.atan2(c.ban[1] - c.gap[1], c.ban[0] - c.gap[0]);
  for (const [i, h] of [-xoe, 0, xoe].entries())
    for (let j = 1; j <= dai; j++) {
      const [a, b] = [c.ban[0] + Math.cos(g + h) * (j + 1), c.ban[1] + Math.sin(g + h) * (j + 1)];
      if (a > 1 && b > 1 && a < v.w - 2 && b < v.h - 2)
        v.px(a, b, mau[j === dai ? 1 : i === 1 ? 1 : 0]);
    }
}
/** Vệt cào hình lưỡi liềm quanh (cx, cy): cung từ `g0` tới `g1`, đậm dần về cuối. */
export function vetCao(v, [cx, cy], r, g0, g1, mau, day = 2.4) {
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const g = lerp(g0, g1, t);
    for (let j = 0; j < day * Math.sin(t * Math.PI); j++) {
      const [a, b] = [cx + Math.cos(g) * (r - j), cy + Math.sin(g) * (r - j)];
      if (a > 1 && b > 1 && a < v.w - 2 && b < v.h - 3)
        v.phu(a, b, mau[j === 0 ? 1 : 0], 0.45 + t * 0.5);
    }
  }
}

/** Thẻ trang duyệt cho mã chưa từng có bản tự làm; `hien-tai.png` cắt một lần từ khung `mon-<id>-0` của atlas. */
export const theMoi = (ma, doi_tuong, w, h) => ({
  doi_tuong,
  nhom: "Q",
  hien_tai: {
    anh: `${ma}/hien-tai.png`,
    chu_thich: "hình đang dùng trong game, một thế đứng",
    co_goc: [w, h],
  },
});
/**
 * Dải mềm (tóc dài, khăn, tà áo) buông từ `goc`: chuỗi đốt dài `dai`, hướng đổi dần từ `h0` tới `h1` (radian, PI/2 = rủ thẳng xuống), không xuống dưới `dat`.
 * `r` = [bán kính gốc, bán kính ngọn].
 */
export function veDai(v, goc, dai, h0, h1, [r0, r1], R, dat, dam = 0.3) {
  const d = [goc];
  dai.forEach((l, i) => {
    const h = lerp(h0, h1, i / Math.max(1, dai.length - 1));
    const [a, b] = d[i];
    const r = lerp(r0, r1, (i + 1) / dai.length);
    d.push([
      Math.max(r + 2.4, Math.min(v.w - r - 3, a + Math.cos(h) * l)),
      Math.max(r + 2, Math.min(dat - r + 0.4, b + Math.sin(h) * l)),
    ]);
  });
  lop(
    v,
    (t) =>
      t.khoi(
        d
          .slice(1)
          .map((q, i) => [
            ...d[i],
            lerp(r0, r1, i / dai.length),
            ...q,
            lerp(r0, r1, (i + 1) / dai.length),
          ]),
        (a, b, s) => tong(R, s * 0.82 + Math.sin(a * 1.6 + b * 0.3) * 0.08),
        { dinh: 0.4, day: 2.4 },
      ),
    { dam },
  );
  return d;
}
/** Giọt / cầu máu tròn có lõi sáng, vệt đuôi dài `duoi` px về phía sau. */
export function veCau(v, [cx, cy], r, mau, duoi = 0) {
  for (let i = duoi; i > 0; i--)
    for (let j = -1; j <= 1; j++)
      if (Math.abs(j) < r * (1 - i / (duoi + 1)) && cx - r - i > 1)
        v.phu(cx - r - i, cy + j, mau[0], 0.8 * (1 - i / (duoi + 2)));
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > r || x < 1 || y < 1 || x > v.w - 2 || y > v.h - 2) continue;
      const loi = Math.hypot(x - cx + r * 0.3, y - cy + r * 0.3);
      v.px(x, y, mau[loi < r * 0.35 ? 2 : d < r * 0.75 ? 1 : 0]);
    }
}
