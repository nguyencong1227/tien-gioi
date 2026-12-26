// Ranh giới và cổng theo vùng cho khu dân cư (QUYET_DINH_M3 mục 114): rào / tường ngang, dọc và cổng của tám nơi, đi cùng nhà ở `nha-vung*.mjs` (Dev M).
// Nửa cỡ: 1 điểm = 2 px, một ô = 16 điểm. Chân hình là GIỮA CẠNH ĐÁY. Rào ngang ghép liền nhau theo ô; cổng có lòng `rong` ô, mỗi chân nằm gọn trong 1 ô hai bên.
import { bam } from "../canh-quan/net.mjs";
import { DA, DO, DONG, LUA, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";

const O = 16;
const CAO_COT = 30;
const TUYET = [0xa9bfd6, 0xcddcea, 0xe8f1f8, 0xffffff];
const THEP = [0x3c4654, 0x66788a, 0x94a8b6, 0xc4d4da, 0xf4fbfc];
const TRE = [0x3a4028, 0x5c6638, 0x86904e, 0xaeb46c, 0xd4d496];

/** `R` gỗ / đá năm bậc, `DEN` đèn ba bậc, `kieu` cách dựng rào: coc (cọc + thanh) | xay (tường xây) | nhon (cọc vót) | kiem. */
export const RANH = {
  am_suong: { kieu: "coc", R: TRE, DAY: 0xc4baa6, DEN: [0x2c7c8a, 0x5cc0c8, 0xe0fff4] },
  trieu_khu: {
    kieu: "coc",
    R: [0x201a28, 0x3a3044, 0x5a4a60, 0x80697c, 0xaa909c],
    DAY: 0xb09468,
    DEN: [0x3c6c30, 0x84c850, 0xf0ffb8],
  },
  u_hon_dien: {
    kieu: "coc",
    R: [0x2a2430, 0x4a4250, 0x746a74, 0xa49a98, 0xd8d0bc],
    DAY: 0x7a5a98,
    DEN: [0x1f6a58, 0x4cd0a0, 0xe4fff0],
  },
  han_van: {
    kieu: "xay",
    R: [0x424850, 0x666e78, 0x8a939c, 0xaeb8be, 0xd4dce0],
    GO: [0x2e2420, 0x54402f, 0x7c5c40, 0xa67f56, 0xcfa878],
    DEN: [0xb0302c, 0xf0705a, 0xfff0a8],
  },
  lang_hoang: {
    kieu: "xay",
    R: [0x3a4048, 0x565e68, 0x757e88, 0x98a0a6, 0xc2c8c8],
    DEN: LUA,
  },
  thien_mon_ha: {
    kieu: "xay",
    R: [0x4c6c90, 0x7ca0c0, 0xaccce0, 0xd4e8f2, 0xffffff],
    DEN: [0x3a78b8, 0x84c8f0, 0xffffff],
  },
  hac_phong: {
    kieu: "nhon",
    R: [0x2e2420, 0x54402f, 0x7c5c40, 0xa67f56, 0xcfa878],
    DEN: [0xb0301c, 0xec6a24, 0xfff0a8],
  },
  kiem_trach: {
    kieu: "kiem",
    R: [0x3a4048, 0x565e68, 0x757e88, 0x98a0a6, 0xc2c8c8],
    DEN: [0x2c5f7c, 0x4a90a8, 0xe0f8ff],
  },
};

/** Thân tròn: sáng bên trái, tối bên phải. */
const thanTron = (t, R, x0, x1, y0, y1, dot = 0) =>
  hop(t, x0, y0, x1, y1, (x, y) => {
    if (dot && y % dot === 0) return R[0];
    const k = (x - x0) / Math.max(1, x1 - x0);
    return R[k < 0.2 ? 3 : k < 0.45 ? 4 : k < 0.75 ? 2 : 1];
  });

function denLong(t, x, y, V) {
  hop(t, x, y - 2, x, y, MUC);
  hop(t, x - 2, y, x + 2, y, DONG[3]);
  hop(t, x - 3, y + 1, x + 3, y + 7, (a, b) => {
    const goc = Math.abs(a - x) === 3 && (b === y + 1 || b === y + 7);
    return goc ? null : a === x || a === x - 1 ? V[2] : a < x ? V[1] : V[0];
  });
  hop(t, x - 1, y + 8, x + 1, y + 8, DONG[2]);
  t.px(x, y + 9, V[1]);
}

/** Lửa đuốc nhỏ trên giá. */
function duoc(t, x, y) {
  hop(t, x - 3, y, x + 3, y + 2, (a, b) => DA[b === y ? 3 : a < x ? 2 : 0]);
  for (let k = 0; k < 9; k++) {
    const r = Math.round(3 * Math.sin(Math.min(1, (9 - k) / 7) * 1.6) - (k > 6 ? 1 : 0));
    hop(
      t,
      x - r,
      y - 1 - k,
      x + r,
      y - 1 - k,
      (a) => LUA[Math.abs(a - x) < r - 1 ? 3 : k > 5 ? 0 : 1],
    );
  }
}

/** Mặt đá xây: mạch so le, viên to nhỏ xen màu; `sang` bậc sáng của mặt (mặt đứng 2, mặt trên 3). */
const daXay =
  (R, sang = 2) =>
  (x, y) => {
    const h = Math.floor(y / 6);
    const mach = y % 6 === 0 || (x + (h % 2) * 8) % 16 === 0;
    if (mach) return R[sang - 1];
    const s = bam((x + (h % 2) * 8) >> 4, h, 9);
    return R[s > 0.78 ? sang + 1 : sang];
  };

function kiem(t, x, y, h, { gay = false, ban = 1 } = {}) {
  const chuoi = Math.round(h * 0.3);
  const luoi = gay ? h : h - chuoi;
  for (let k = 0; k < luoi; k++) {
    const r = gay && k > luoi - 4 ? Math.min(ban, luoi - k - 1) : ban;
    hop(t, x - r, y - k, x + r, y - k, (a) => THEP[a === x ? 2 : a < x ? 4 : 1]);
  }
  if (gay) return;
  const c = ban * 3 + 1;
  hop(
    t,
    x - c,
    y - luoi - 1,
    x + c,
    y - luoi + (ban > 1 ? 1 : 0),
    (a, b) => DONG[b === y - luoi - 1 ? 4 : a > x + c / 2 ? 1 : 3],
  );
  const g = Math.max(1, ban - 1);
  hop(t, x - g, y - h + 3, x + g, y - luoi - 2, (a, b) => (b % 3 ? DO[a > x ? 0 : 1] : DONG[2]));
  hop(
    t,
    x - g - (ban > 1 ? 1 : 0),
    y - h,
    x + g + (ban > 1 ? 1 : 0),
    y - h + 2,
    (a) => DONG[a > x ? 2 : 4],
  );
}

/** Phủ tuyết lên mép trên: dày mỏng theo cột. */
const tuyetTren = (t, x0, x1, y, day = 4) => {
  for (let x = x0; x <= x1; x++) {
    const d = day + Math.round((bam(x >> 2, y, 3) - 0.4) * 3);
    hop(t, x, y, x, y + d, (_a, b) => TUYET[b === y ? 3 : b === y + d ? 0 : 2]);
  }
};

/** Phần trên của tường xây theo vùng (dùng cho cả tường và cổng). */
function dinhTuong(t, vung, x0, x1, y) {
  const { R } = RANH[vung];
  if (vung === "han_van") tuyetTren(t, x0, x1, y - 2, 5);
  else {
    hop(t, x0, y, x1, y + 2, (_x, b) => R[b === y ? 4 : b === y + 2 ? 0 : 3]);
    if (vung === "lang_hoang") {
      for (let x = x0; x <= x1; x++)
        if (x % 8 < 5)
          hop(t, x, y - 5, x, y - 1, (_a, b) => R[b === y - 5 ? 4 : x % 8 === 4 ? 1 : 2]);
    } else
      // lan can ngọc: chấm tròn trên mũ tường
      for (let x = x0; x <= x1; x++) {
        const p = x % 16;
        if (p > 5 && p < 11)
          hop(
            t,
            x,
            y - (p === 6 || p === 10 ? 3 : 4),
            x,
            y - 1,
            (_a, b) => R[p < 8 && b < y - 1 ? 4 : p < 9 ? 3 : 1],
          );
      }
  }
}

/** Rào / tường ngang `n` ô, cao `CAO_COT` điểm trên đất. */
export function raoNgang(vung, n) {
  const K = RANH[vung];
  const { R } = K;
  const w = n * O;
  const t = to(w, CAO_COT + 6);
  const y1 = t.h - 2;
  if (K.kieu === "xay") {
    const f = daXay(R);
    hop(t, 0, 10, w - 1, y1, (x, y) => (y > y1 - 3 ? R[y === y1 ? 0 : 1] : f(x, y)));
    dinhTuong(t, vung, 0, w - 1, 8);
  } else if (K.kieu === "nhon")
    for (let i = 0; i < n * 2; i++) {
      const x = i * 8;
      const d = 3 + (i % 2) * 2;
      for (let k = 0; k < 3; k++) hop(t, x + 3 - k, d + k, x + 4 + k, d + k, R[k ? 3 : 4]);
      thanTron(t, R, x + 1, x + 6, d + 3, y1);
      hop(t, x, d + 4, x, y1, MUC);
      hop(t, x + 7, d + 4, x + 7, y1, MUC);
      for (const y of [13, 24])
        hop(t, x, y, x + 7, y + 2, (_a, b) => R[b === y ? 4 : b === y + 2 ? 0 : 3]);
    }
  else if (K.kieu === "kiem") {
    const f = daXay(R);
    for (let i = 0; i < n; i++) {
      const c = i % 3;
      kiem(t, i * O + 4, y1 - 6, [26, 28, 25][c]);
      kiem(t, i * O + 12, y1 - 6, [17, 22, 14][c], { gay: true });
    }
    hop(t, 0, y1 - 8, w - 1, y1, (x, y) => (y === y1 - 8 ? R[4] : y === y1 ? R[0] : f(x, y)));
  } else {
    for (const y of [14, 24])
      hop(t, 0, y, w - 1, y + (vung === "u_hon_dien" ? 0 : 1), (x, b) => {
        // dây chùng giữa hai cọc, hoặc sào tre thẳng
        if (vung === "am_suong") return R[b === y ? 4 : 1];
        return null;
      });
    if (vung !== "am_suong")
      for (let x = 0; x < w; x++) {
        const v = Math.round(Math.sin((((x + 8) % 16) / 16) * Math.PI) * 4);
        for (const y of [12, 22])
          hop(t, x, y + v, x, y + v + 1, (_a, b) => (b === y + v ? K.DAY : R[0]));
      }
    for (let i = 0; i < n; i++) {
      const x = i * O + 8;
      cocDon(t, vung, x, y1, i);
    }
    if (vung === "am_suong")
      // phên đan chéo dưới sào
      for (let x = 0; x < w; x++)
        for (let y = 16; y < 24; y++)
          if (((x + y) % 6 === 0 || (x - y + 96) % 6 === 0) && Math.abs((x % O) - 8) > 2)
            t.px(x, y, R[2]);
  }
  return vien(t, MUC);
}

/** Một cọc rào, chân ở (x, y); `thap` bớt chiều cao khi nhìn dọc hàng rào. */
function cocDon(t, vung, x, y, i, thap = 0) {
  const { R, DEN, DAY } = RANH[vung];
  if (vung === "am_suong") {
    thanTron(t, R, x - 2, x + 2, y - 26 + thap, y, 7);
    hop(t, x - 2, y - 27 + thap, x + 2, y - 27 + thap, R[0]);
  } else if (vung === "trieu_khu") {
    thanTron(t, R, x - 3, x + 3, y - 24 + thap, y);
    hop(t, x - 3, y - 25 + thap, x + 3, y - 25 + thap, R[4]);
    for (const k of thap ? [8, 10] : [10, 12, 20, 22]) hop(t, x - 3, y - k, x + 3, y - k, DAY);
  } else {
    // cọc xương cong, cách một cọc treo một ngọn đèn hồn
    const cao = 28 - thap;
    for (let k = 0; k < cao; k++) {
      const dx = Math.round(Math.sin((k / cao) * 2.4) * 2) * (i % 2 ? -1 : 1);
      const r = k > cao - 6 ? 1 : 2;
      hop(t, x + dx - r, y - k, x + dx + r, y - k, (a) => R[a < x + dx ? 4 : a === x + dx ? 3 : 1]);
    }
    if (i % 2 === 0) denLong(t, x, y - 18 + (thap >> 1), DEN);
  }
}

/** Rào / tường dọc `n` ô: thấy mặt trên chạy dài, đầu dưới thấy mặt đứng. */
export function raoDoc(vung, n) {
  const K = RANH[vung];
  const { R } = K;
  const w = 18;
  const cx = 9;
  const t = to(w, n * O + CAO_COT);
  const y1 = t.h - 2;
  if (K.kieu === "coc") {
    // nhìn dọc cọc che nhau: hai ô một cọc, giữa hai cọc thấy sào hoặc dây chạy lùi xa
    const xa = y1 - (n - 1) * O;
    for (const k of [13, 7])
      for (let y = xa - k; y <= y1 - k; y++) {
        const v =
          vung === "am_suong" ? 0 : Math.round(Math.sin(((y1 - k - y) / 32) * Math.PI) ** 2 * 2);
        const x = cx + (k > 10 ? -3 : 1) + v;
        if (vung === "am_suong") hop(t, x, y, x + 1, y, (a) => R[a === x ? 4 : 1]);
        else hop(t, x, y, x + 1, y, (a) => (a === x ? K.DAY : R[0]));
      }
    const m = Math.floor((n - 1) / 2);
    for (let i = m; i >= 0; i--) cocDon(t, vung, cx, y1 - i * 2 * O, i * 2, 10);
    return vien(t, MUC);
  }
  if (K.kieu === "nhon" || K.kieu === "kiem") {
    // từng cọc / kiếm xếp chồng từ xa tới gần
    const b = K.kieu === "nhon" ? 8 : O / 2;
    const f = daXay(R);
    const m = Math.round((n * O) / b);
    if (K.kieu === "kiem")
      hop(t, 2, CAO_COT - 14, w - 3, y1 - 8, (x, y) => (x < 4 ? R[4] : f(y, x)));
    for (let i = 0; i < m; i++) {
      const y = y1 - (m - 1 - i) * b;
      if (K.kieu === "kiem") {
        kiem(t, cx + (i % 2 ? 2 : -2), y - 7, i % 2 ? 16 : 25, { gay: i % 2 === 1 });
        continue;
      }
      for (let k = 0; k < 3; k++) hop(t, cx - k, y - 27 + k, cx + 1 + k, y - 27 + k, R[k ? 3 : 4]);
      thanTron(t, R, cx - 3, cx + 4, y - 24, y);
      hop(t, cx - 4, y - 24, cx - 4, y, MUC);
      hop(t, cx + 5, y - 24, cx + 5, y, MUC);
      hop(t, cx - 3, y - 20, cx + 4, y - 20, MUC);
    }
    if (K.kieu === "kiem") hop(t, 2, y1 - 8, w - 3, y1, (x, y) => (y === y1 - 8 ? R[4] : f(x, y)));
    return vien(t, MUC);
  }
  const f = daXay(R);
  const day = y1 - 20; // mặt đứng ở đầu dưới
  hop(t, 2, 4, w - 3, y1, (x, y) => {
    if (y > day) return y > y1 - 3 ? R[y === y1 ? 0 : 1] : f(x, y);
    if (y === day) return R[0];
    if (vung === "lang_hoang") {
      // hai hàng lỗ châu mai kẹp đường tuần
      if (x < 5 || x > w - 6) return y % 8 < 5 ? R[y % 8 === 4 ? 0 : x < 5 ? 4 : 3] : R[1];
      return R[(y + (x > cx ? 4 : 0)) % 9 === 0 || x === 5 ? 1 : 2];
    }
    if (x > w - 6) return R[(y + x) % 7 === 0 ? 0 : 1]; // mặt đông khuất sáng cho ra khối
    if (vung === "han_van") {
      const mep = x < 4 || x > w - 5;
      return mep
        ? R[(y + x) % 7 === 0 ? 0 : 2]
        : TUYET[x === w - 5 ? 0 : bam(x >> 1, y >> 2, 4) > 0.75 ? 1 : 3];
    }
    if (Math.hypot(x - cx + 0.5, (y % O) - 8) < 3.4) return R[x < cx ? 4 : 1]; // núm ngọc
    return R[x < 4 ? 4 : x > w - 6 ? 1 : 3];
  });
  return vien(t, MUC);
}

/** Cổng vùng: lòng `rong` ô để trống từ đất lên tới 40 điểm, chân mỗi bên gọn trong 1 ô. */
export function congVung(vung, rong = 3) {
  const K = RANH[vung];
  const { R, DEN } = K;
  const lo = rong * O;
  const t = to(lo + 2 * O + 16, 92);
  const cx = t.w / 2;
  const y1 = t.h - 2;
  const T = cx - lo / 2 - 8; // tâm chân trái
  const P = cx + lo / 2 + 7;
  const chan = [T, P];
  const V = VE_CONG[vung];
  V(t, { cx, y1, T, P, chan, lo, R, DEN, K });
  return vien(t, MUC);
}

/** Mái nhỏ dốc cong, tô bằng `chat(x, y, v)`; `v` 0 ở nóc, 1 ở diềm. */
function maiCong(t, cx, nua, noc, yNoc, yMai, chat) {
  for (let y = yNoc; y <= yMai; y++) {
    const v = (y - yNoc) / (yMai - yNoc);
    const r = Math.round(noc + (nua - noc) * v ** 1.7);
    hop(t, cx - r, y, cx + r - 1, y, (x) => chat(x, y, v));
  }
}

const VE_CONG = {
  // Xóm chài: cột tre bó, mái rạ thấp, chuông gió vỏ ốc
  am_suong(t, { cx, y1, chan, lo, R, DEN }) {
    for (const x of chan) {
      for (const d of [-4, 0, 4]) thanTron(t, R, x + d - 1, x + d + 1, 30 - Math.abs(d), y1, 9);
      for (const y of [48, 70])
        hop(t, x - 6, y, x + 6, y + 2, (_a, b) => (b === y + 1 ? 0xe0d4ba : 0x9a8a74));
    }
    hop(
      t,
      cx - lo / 2 - 16,
      34,
      cx + lo / 2 + 15,
      37,
      (x, y) => R[y === 34 ? 4 : y === 37 ? 0 : x % 13 === 0 ? 1 : 3],
    );
    const M = [0x3a4440, 0x59655c, 0x7b8674, 0xa0a78e, 0xc6c8ac];
    maiCong(
      t,
      cx,
      lo / 2 + 18,
      lo / 2 - 2,
      12,
      32,
      (x, y, v) => M[Math.min(4, Math.floor(bam(x >> 1, y >> 3, 2) * 2.4 + (v > 0.85 ? 0 : 1.6)))],
    );
    hop(
      t,
      cx - lo / 2,
      9,
      cx + lo / 2 - 1,
      13,
      (x, y) => R[x % 11 === 0 ? 0 : y === 9 ? 4 : y === 13 ? 1 : 2],
    );
    for (let i = -2; i <= 2; i++) {
      const x = Math.round(cx + i * 6);
      const l = 4 + ((i + 4) % 3) * 2;
      hop(t, x, 38, x, 38 + l, 0x9a8a74);
      hop(t, x - 1, 38 + l, x + 1, 40 + l, (a) =>
        a < x ? 0xfff6e4 : a === x ? 0xf0c8b4 : 0xb08478,
      );
    }
    for (const h of [-1, 1]) denLong(t, Math.round(cx + h * (lo / 2 - 4)), 40, DEN);
  },
  // Bến Vong Xuyên: hai cột buồm, buồm rách cuộn ngang, neo sắt
  trieu_khu(t, { cx, y1, T, P, chan, R, DEN, K }) {
    for (const x of chan) {
      thanTron(t, R, x - 4, x + 4, 8, y1);
      hop(t, x - 5, 6, x + 5, 8, (_a, b) => R[b === 6 ? 4 : 1]);
      for (const y of [26, 28, 30, 62, 64, 66]) hop(t, x - 4, y, x + 4, y, K.DAY);
    }
    hop(t, T - 12, 16, P + 12, 19, (x, y) => R[y === 16 ? 4 : y === 19 ? 0 : 2]);
    const B = [0x1c3c44, 0x2c5c60, 0x4a8480, 0x74aca0];
    for (let x = T + 6; x <= P - 6; x++) {
      const k = (x - T) / (P - T);
      const d = 32 + Math.round(Math.sin(k * Math.PI * 3) * 3 + bam(x >> 2, 1, 5) * 4);
      hop(t, x, 20, x, d, (_a, y) =>
        y === d ? B[0] : B[(x + (y >> 3)) % 12 < 2 ? 0 : x % 12 < 7 ? 2 : 1],
      );
      if (x % 12 === 4) hop(t, x, 20, x, d - 1, B[3]);
    }
    // neo sắt giữa buồm
    const S = [0x282c38, 0x9aa8b0];
    hop(t, cx - 1, 20, cx, 31, (a) => S[a < cx ? 1 : 0]);
    for (let a = 0; a <= 1; a += 0.05) {
      const g = Math.PI * a;
      hop(
        t,
        cx + Math.cos(g) * 7,
        25 + Math.sin(g) * 7,
        cx + Math.cos(g) * 7 + 1,
        26 + Math.sin(g) * 7,
        S[a > 0.5 ? 1 : 0],
      );
    }
    hop(t, cx - 5, 22, cx + 4, 23, S[1]);
    denLong(t, T - 10, 22, DEN);
    denLong(t, P + 10, 22, DEN);
  },
  // Hàn Vân: cột gỗ cả cây trên đế đá, mái ván trĩu tuyết, băng rủ
  han_van(t, { cx, y1, chan, lo, R, DEN, K }) {
    const G = K.GO;
    for (const x of chan) {
      thanTron(t, G, x - 4, x + 4, 32, y1 - 8);
      hop(t, x - 7, y1 - 10, x + 7, y1, (a, y) => (y === y1 - 10 ? R[4] : R[a > x + 3 ? 1 : 2]));
      tuyetTren(t, x - 7, x + 7, y1 - 12, 3);
    }
    hop(
      t,
      cx - lo / 2 - 15,
      34,
      cx + lo / 2 + 14,
      39,
      (x, y) => G[y === 34 ? 4 : y === 39 ? 0 : 2],
    );
    maiCong(t, cx, lo / 2 + 20, lo / 2 - 6, 10, 32, (x, y, v) => {
      const bo = 0.62 + (bam(x >> 3, 4, 2) - 0.5) * 0.3;
      if (v < bo)
        return TUYET[v < 0.1 ? 3 : v > bo - 0.12 ? 0 : bam(x >> 3, y >> 2, 1) > 0.7 ? 1 : 2];
      return G[y % 5 === 0 ? 0 : x % 9 === 0 ? 1 : 2];
    });
    hop(t, cx - lo / 2 - 19, 32, cx + lo / 2 + 18, 33, (_x, y) => TUYET[y === 32 ? 3 : 0]);
    for (let x = cx - lo / 2; x < cx + lo / 2; x += 7) {
      const l = 2 + Math.floor(bam(x, 3, 8) * 5);
      hop(t, x, 40, x, 40 + l, 0xbfe4f4);
      hop(t, x + 1, 40, x + 1, 39 + (l >> 1), 0x7fb4d4);
    }
    for (const h of [-1, 1]) denLong(t, Math.round(cx + h * (lo / 2 - 7)), 42, DEN);
  },
  // Tuyết Đao Quan: hai trụ đá có lỗ châu mai, xà đá, đuốc và cờ đao
  lang_hoang(t, { cx, y1, chan, lo, R }) {
    const f = daXay(R);
    for (const x of chan) {
      hop(t, x - 8, 26, x + 8, y1, (a, y) => (y > y1 - 4 ? R[1] : a > x + 5 ? R[1] : f(a + 16, y)));
      hop(t, x - 9, 23, x + 9, 26, (_a, y) => R[y === 23 ? 4 : y === 26 ? 0 : 3]);
      for (const d of [-9, -2, 5])
        hop(t, x + d, 17, x + d + 4, 22, (a, y) => R[y === 17 ? 4 : a > x + d + 2 ? 1 : 2]);
    }
    hop(t, cx - lo / 2, 28, cx + lo / 2 - 1, 38, (x, y) =>
      y === 28 ? R[4] : y === 38 ? R[0] : f(x, y),
    );
    for (let x = cx - lo / 2 + 2; x < cx + lo / 2 - 2; x++)
      if ((x + 3) % 8 < 5) hop(t, x, 23, x, 27, (_a, y) => R[y === 23 ? 4 : 2]);
    // cờ đỏ có lưỡi đao, không chữ
    hop(t, cx - 9, 30, cx + 8, 48, (x, y) => {
      if (y > 44 && Math.abs(x + 0.5 - cx) < y - 44) return null;
      return DO[x < cx - 6 ? 2 : x > cx + 5 ? 0 : 1];
    });
    for (let k = 0; k < 11; k++) {
      const x = Math.round(cx - 4 + k * 0.8 - Math.sin((k / 11) * Math.PI) * 2);
      hop(t, x, 43 - k, x + (k > 2 && k < 10 ? 2 : 1), 43 - k, (a) =>
        k < 3 ? DONG[2] : THEP[a === x ? 4 : 2],
      );
    }
    for (const x of chan) duoc(t, x, 12);
  },
  // Vọng Quan: cột xương cong chụm đầu, màn vải tím vén hai bên, đèn hồn
  u_hon_dien(t, { cx, y1, T, P, chan, lo, R, DEN }) {
    const M = [0x2c1c40, 0x4a2e68, 0x6e4894, 0x9a74bc];
    for (let x = T; x <= P; x++) {
      const k = Math.abs(x + 0.5 - cx) / ((P - T) / 2);
      const day = 26 + Math.round(k ** 2.2 * 26);
      hop(t, x, 18 + Math.round((1 - k) * -3), x, day, (_a, y) =>
        y > day - 2
          ? DONG[y === day ? 1 : 3]
          : M[(x + Math.round(y * 0.3 * Math.sign(cx - x))) % 7 < 2 ? 0 : (x % 7) % 3 ? 2 : 1],
      );
    }
    for (const [i, x] of chan.entries()) {
      const h = i ? 1 : -1;
      for (let k = 0; k <= y1 - 6; k++) {
        const v = k / (y1 - 6);
        const dx = Math.round(h * (Math.sin(v * Math.PI) * 5 - v * v * 6));
        const r = v < 0.1 ? 5 : v < 0.75 ? 4 : v < 0.92 ? 3 : 1;
        hop(t, x + dx - r, y1 - k, x + dx + r, y1 - k, (a) =>
          k % 13 === 0 && k > 4 ? R[1] : R[a < x + dx - 1 ? 4 : a < x + dx + 2 ? 3 : 1],
        );
      }
    }
    denLong(t, Math.round(cx), 27, DEN);
    for (const h of [-1, 1]) denLong(t, Math.round(cx + h * lo * 0.27), 31, DEN);
  },
  // Trại cản gió: cọc vót, xà buộc thừng, sọ thú sừng cong, dải vải đỏ
  hac_phong(t, { cx, y1, chan, lo, R }) {
    const X = [0x6e6250, 0xa89a7c, 0xd8ccaa, 0xf4ecd0];
    for (const x of chan)
      for (const [d, y0] of [
        [-4, 22],
        [4, 14],
      ]) {
        for (let k = 0; k < 4; k++) hop(t, x + d - k, y0 + k, x + d + k, y0 + k, R[k ? 3 : 4]);
        thanTron(t, R, x + d - 3, x + d + 3, y0 + 4, y1);
        hop(t, x + d + 4, y0 + 5, x + d + 4, y1, MUC);
      }
    for (const y of [28, 37])
      hop(t, cx - lo / 2 - 14, y, cx + lo / 2 + 13, y + 4, (x, b) =>
        b === y ? R[4] : b === y + 4 ? R[0] : R[(x >> 3) % 5 === 0 ? 1 : 2],
      );
    for (const x of chan)
      for (const y of [27, 36, 62, 65])
        hop(t, x - 7, y, x + 8, y + 1, (_a, b) => (b === y ? 0xd8bc88 : 0x86643c));
    for (const h of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = Math.round(cx + h * (lo / 2 - 5 - i * 6));
        const l = 8 - i * 2;
        hop(t, x - 2, 42, x + 1, 42 + l, (a, y) =>
          y === 42 + l && a % 2 ? null : DO[a < x ? 2 : 0],
        );
      }
    // sọ thú
    for (let y = -7; y <= 10; y++) {
      const r =
        y < 1 ? Math.round(Math.sqrt(Math.max(0, 64 - y * y)) * 0.95) : Math.round(7 - y * 0.42);
      hop(
        t,
        cx - r,
        32 + y,
        cx + r - 1,
        32 + y,
        (x) => X[x < cx - r + 2 ? 2 : x > cx + r - 4 ? 1 : 3],
      );
    }
    for (const h of [-1, 1]) {
      hop(t, cx + h * 4 - 2, 31, cx + h * 4 + 1, 34, MUC);
      hop(t, cx + h * 2 - 1, 39, cx + h * 2 - 1, 40, MUC);
      for (let k = 0; k < 15; k++) {
        const x = Math.round(cx + h * (7 + Math.sin((k / 15) * 2) * 9));
        const r = k < 6 ? 2 : k < 11 ? 1 : 0;
        hop(t, x - r, 28 - k, x + r, 28 - k, (b) => X[b < x ? 2 : k % 4 === 0 ? 0 : 1]);
      }
    }
  },
  // Tiểu Phong Quan: hai thanh cự kiếm cắm đế đá, xích sắt nối, treo kiếm bài
  kiem_trach(t, { cx, y1, T, P, chan, R, DEN }) {
    for (let x = T; x <= P; x++) {
      const y = 26 + Math.round(Math.sin(((x - T) / (P - T)) * Math.PI) * 8);
      hop(t, x, y, x, y + 2, (_a, b) => THEP[x % 5 === 0 ? 0 : b === y ? 4 : 1]);
    }
    const f = daXay(R);
    for (const x of chan) {
      kiem(t, x, y1 - 8, 78, { ban: 4 });
      hop(t, x, y1 - 58, x, y1 - 12, DEN[1]);
      hop(t, x - 8, y1 - 11, x + 8, y1, (a, y) =>
        y === y1 - 11 ? R[4] : a > x + 5 ? R[1] : f(a + 16, y),
      );
      hop(t, x - 5, y1 - 14, x + 5, y1 - 11, (_a, y) => R[y === y1 - 14 ? 4 : 2]);
    }
    hop(t, cx - 1, 36, cx, 38, DONG[2]);
    for (let y = 38; y <= 50; y++) {
      const r = y < 41 ? y - 34 : y > 46 ? 52 - y : 6;
      hop(t, cx - r, y, cx + r - 1, y, (x) =>
        x === cx - r || x === cx + r - 1 || y === 38 || y === 50
          ? DONG[3]
          : x === cx - 1
            ? DEN[2]
            : 0x1c2c3c,
      );
    }
    hop(t, cx - 3, 46, cx + 2, 46, DONG[4]);
  },
  // Bến Cuối: cột ngọc trắng, xà mây, mái lưu ly xanh băng, viên minh châu
  thien_mon_ha(t, { cx, y1, chan, lo, R, DEN }) {
    for (const x of chan) {
      thanTron(t, R, x - 4, x + 4, 36, y1 - 6);
      for (let k = 0; k < 30; k++)
        t.px(x + Math.round(Math.sin(k * 0.42) * 3), 42 + k, k % 2 ? DEN[1] : DEN[0]);
      hop(t, x - 7, y1 - 7, x + 7, y1, (a, y) =>
        y === y1 - 7 ? R[4] : y === y1 ? R[0] : R[a > x + 3 ? 1 : 3],
      );
      hop(t, x - 6, 35, x + 6, 37, (_a, y) => DONG[y === 35 ? 4 : 2]);
    }
    hop(t, cx - lo / 2 - 15, 28, cx + lo / 2 + 14, 34, (x, y) => {
      if (y === 28) return R[4];
      if (y === 34) return R[0];
      return (x + 200) % 12 < 6 && (y === 31 || ((x + 200) % 12 === 5 && y === 30))
        ? DONG[3]
        : R[3];
    });
    const M = [0x1c3a64, 0x2c5c90, 0x4a88bc, 0x84bce0, 0xd4f0fc];
    maiCong(
      t,
      cx,
      lo / 2 + 20,
      lo / 2 - 8,
      10,
      27,
      (x, _y, v) =>
        M[v > 0.93 ? 4 : (x + 200) % 5 === 0 ? 0 : (x + 200) % 5 === 1 ? 3 : v < 0.4 ? 2 : 1],
    );
    hop(
      t,
      cx - lo / 2 + 5,
      8,
      cx + lo / 2 - 6,
      11,
      (_x, y) => DONG[y === 8 ? 4 : y === 11 ? 1 : 3],
    );
    for (const h of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const x = Math.round(cx + h * (lo / 2 + 19 + Math.min(i, 2)));
        hop(t, x - 1, 26 - i, x, 26 - i, DONG[3]);
      }
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        const d = Math.hypot(x, y);
        if (d < 4.4)
          t.px(cx + x, 6 + y < 1 ? 1 : 6 + y, d > 3.4 ? DEN[0] : x + y < -2 ? 0xffffff : DEN[1]);
      }
  },
};
