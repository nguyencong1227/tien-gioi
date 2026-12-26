// Bộ mảnh nhà / tường / cổng dùng chung cho khu dân cư (QUYET_DINH_M3 mục 114). Vẽ ở nửa cỡ: 1 điểm = 2 px trong game, một ô = 16 điểm.
// Mọi hàm trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY. Kiểu vùng nằm ở `KIEU` (màu ngói, vách, gỗ): vùng mới chỉ thêm một bảng màu.
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DO, DONG, GO, LUA, MUC, N, TAU, to } from "../ky-canh/do-tran.mjs";
import { hop, maiVo, vien } from "../ky-canh/net-chung.mjs";

export const O = 16;
const AM = [0x7c3a14, 0xc8701e, 0xf8ae3c, 0xffe08c];

export const KIEU = {
  /** Trấn ven sông: ngói xanh đen, vách vôi trắng ngà, khung gỗ nâu. */
  lac_ha: {
    NGOI: [0x26384a, 0x34506a, 0x466a86, 0x6490a8, 0x94b8c4],
    DIEM: [0x2a2422, 0x54483e, 0x86786a, 0xb0a48e, 0xd8ceb4],
    VACH: [0x9a8a74, 0xc4b498, 0xe0d4ba, 0xf2ead6],
    COT: [0x3a2018, 0x5c3524, 0x855034, 0xad7446],
    TUONG: [0x6a6258, 0x9c9282, 0xc8bea8, 0xe4dcc6],
  },
  /** Hoàng thành: ngói vàng nung viền sẫm, cột son, tường đỏ. */
  uy_van: {
    NGOI: [0x5a3416, 0x8a5420, 0xb87a2c, 0xdca644, 0xf4d47c],
    DIEM: [0x1e3a34, 0x2e5c50, 0x4a8a72, 0x7cb898, 0xb4dcbc],
    VACH: [0x7a5a48, 0xb08c6c, 0xd8b890, 0xf0dcb8],
    COT: [0x4a1218, 0x7c1e24, 0xac3030, 0xd25a48],
    TUONG: [0x4e1a1e, 0x74262a, 0x98383a, 0xb85650],
  },
  /** Nhà dân trong kinh: ngói xám, cùng cột son. */
  uy_van_dan: {
    NGOI: [0x2e3038, 0x464a54, 0x626872, 0x868c92, 0xb0b4b4],
    DIEM: [0x3a2018, 0x6a3426, 0x9a5038, 0xc47a50, 0xe4ac78],
    VACH: [0x7a6a5c, 0xa8967e, 0xcab89c, 0xe6d8bc],
    COT: [0x4a1218, 0x702024, 0x983434, 0xc05a48],
    TUONG: [0x4e1a1e, 0x74262a, 0x98383a, 0xb85650],
  },
};

/** Dấu hiệu nghề trên biển treo: hình vẽ, không chữ. */
const DAU = {
  bua: ["..##.", ".####", "..##.", "..#..", ".#..."],
  thuoc: ["..#..", ".###.", "#.#.#", ".###.", "..#.."],
  dan: [".###.", "#####", "#####", ".###.", "#...#"],
  phu: ["#####", "#.#.#", "#####", "#.#.#", "#####"],
  vai: ["##.##", "#####", ".###.", ".###.", "#####"],
  luoc: ["#####", "#.#.#", "#.#.#", "#.#.#", "....."],
  ruou: [".##..", ".##..", "####.", "#####", ".###."],
  so: ["##.##", "#.#.#", "##.##", "#.#.#", "##.##"],
  den: ["..#..", ".###.", "#####", ".###.", "..#.."],
  kiem: ["....#", "...#.", "#.#..", ".#...", "#.#.."],
  bao: ["..#..", ".###.", "#####", ".###.", "..#.."],
};
function bien(t, cx, y, dau) {
  hop(t, cx - 6, y, cx + 6, y + 8, (x, b) =>
    x === cx - 6 || x === cx + 6 || b === y || b === y + 8 ? DONG[2] : 0x2a1a1c,
  );
  (DAU[dau] ?? []).forEach((h, j) =>
    [...h].forEach((c, i) => c === "#" && t.px(cx - 2 + i, y + 2 + j, DONG[4])),
  );
}

/** Vách mặt tiền có cột, cửa sổ chấn song, cửa lớn ở giữa. `x0..x1`, `y0..y1`. */
function matTien(t, K, x0, x1, y0, y1, { cua = 1, hat = 1, sang = true, nhip = 15 } = {}) {
  const cx = (x0 + x1) / 2;
  hop(t, x0, y0, x1, y1, (x, y) => {
    const l = y < y0 + 5 ? 0 : y < y0 + 7 ? 1 : bam(x >> 2, y >> 1, hat) > 0.85 ? 2 : 3;
    return K.VACH[x > x1 - 3 ? Math.max(0, l - 1) : l];
  });
  hop(t, x0, y1 - 3, x1, y1, (x, y) => K.COT[y === y1 - 3 ? 3 : 1]); // xà chân
  const n = Math.max(2, Math.round((x1 - x0) / nhip));
  const gian = (x1 - x0 - 1) / n;
  for (let i = 0; i < n; i++) {
    const a = Math.round(x0 + i * gian) + 4;
    const b = Math.round(x0 + (i + 1) * gian) - 2;
    if (cua && Math.abs((a + b) / 2 - cx) < gian * 0.55 * cua) continue;
    if (b - a < 4) continue;
    hop(t, a, y0 + 7, b, y1 - 6, (x, y) =>
      x === a || x === b || y === y0 + 7 || y === y1 - 6
        ? K.COT[1]
        : (x - a) % 3 === 0 || (y - y0) % 4 === 3
          ? K.COT[2]
          : sang && bam(i, hat, 7) > 0.35
            ? AM[y > y1 - 10 ? 3 : 2]
            : 0x4a4450,
    );
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + i * gian);
    hop(t, x, y0, x + 1, y1, (a) => K.COT[a === x ? 3 : 1]);
  }
  if (cua) {
    const r = Math.round(6 * cua);
    const c = Math.round(cx);
    const d = Math.max(y0 + 4, y1 - 19);
    hop(t, c - r - 1, d, c + r + 1, y1, K.COT[1]);
    hop(t, c - r, d + 2, c + r, y1, (x, y) => {
      if (Math.abs(x - c) < r - 3) return sang ? AM[y < d + 6 ? 1 : y > y1 - 5 ? 3 : 2] : 0x2a2028;
      return K.COT[x === c - r || x === c + r ? 0 : (y - d) % 6 === 0 ? 1 : 2];
    });
  }
}

/** Mái cong nguyên vẹn, nóc có diềm và hai đầu kìm uốn lên. */
function mai(t, K, cx, nua, yMai, yNoc, { venh = 5, noc = nua * 0.62, to: lon = false } = {}) {
  maiVo(t, { NGOI: K.NGOI, DONG: K.DIEM }, cx, nua, yMai, yNoc, venh, noc, 0, 3);
  const n = Math.round(noc);
  hop(t, cx - n, yNoc - 3, cx + n, yNoc, (x, y) =>
    y === yNoc - 3
      ? K.DIEM[4]
      : y === yNoc
        ? K.DIEM[0]
        : (x - cx + 200) % 6 === 0
          ? K.DIEM[1]
          : K.DIEM[2],
  );
  if (lon) {
    // hồ lô vàng giữa nóc
    for (const [dy, a] of [
      [4, 2],
      [5, 2],
      [6, 1],
      [7, 2],
      [8, 1],
      [9, 0],
    ])
      hop(t, cx - a, yNoc - dy, cx + a, yNoc - dy, (x) => DONG[x < cx ? 4 : x === cx ? 3 : 1]);
  }
  for (const h of [-1, 1]) {
    // bờ dải chạy theo mép mái
    for (let k = 0; k <= 1; k += 0.02) {
      const x = cx + h * (noc + (nua - noc) * k);
      const y = yNoc + (yMai - 3 - venh * ((noc + (nua - noc) * k) / nua) ** 4 - yNoc) * k ** 0.62;
      t.px(x, y - 1, K.DIEM[3]);
      t.px(x, y, K.DIEM[1]);
    }
    const c = lon ? 7 : 5;
    for (let i = 0; i < c; i++) {
      t.px(
        cx + h * (n + Math.round(Math.sin(i * 0.5) * 2)),
        yNoc - 3 - i,
        K.DIEM[i > c - 2 ? 4 : 3],
      );
      t.px(cx + h * (n - 1 + Math.round(Math.sin(i * 0.5) * 2)), yNoc - 3 - i, K.DIEM[1]);
    }
  }
}

function them(t, x0, x1, y0, y1) {
  hop(t, x0, y0, x1, y1, (x, y) =>
    y === y0
      ? DA[4]
      : (x + (((y - y0) / 3) | 0) * 5) % 11 === 0
        ? DA[1]
        : y === y1
          ? DA[1]
          : DA[x < (x0 + x1) / 2 ? 3 : 2],
  );
}
function bac(t, cx, r, y0, n) {
  for (let i = 0; i < n; i++)
    hop(
      t,
      cx - r - i,
      y0 + i * 2,
      cx + r + i,
      y0 + i * 2 + 1,
      (x, y) => DA[y === y0 + i * 2 ? 4 : 1],
    );
}
/** Đèn lồng nhỏ treo dưới mái, đung đưa quanh móc: hàng càng thấp càng lệch. Móc ở `NEO_DEN`. */
export const NEO_DEN = [5, 1];
export function denTreo(k = 0) {
  const g = to(11, 11);
  const t = to(11, 11);
  const [x, y] = NEO_DEN;
  g.px(x, y, GO[1]);
  hop(g, x - 2, y + 1, x + 2, y + 6, (a, b) =>
    (a === x - 2 || a === x + 2) && (b === y + 1 || b === y + 6)
      ? null
      : a === x
        ? LUA[3]
        : b === y + 1 || b === y + 6
          ? DONG[2]
          : a < x
            ? DO[3]
            : DO[2],
  );
  g.px(x, y + 7, DONG[3]);
  g.px(x, y + 8, DO[2]);
  const nga = Math.sin((k / N) * TAU);
  for (let b = 0; b < g.h; b++)
    for (let a = 0; a < g.w; a++)
      if (g.dac(a, b)) t.px(a + Math.round((nga * (b - y)) / 6), b, g.s.rgb(a, b));
  return vien(t, MUC);
}

/** Ống khói gạch trên mái, khói bếp bay lên rồi tan. Neo ở chân ống. */
export const NEO_KHOI = [11, 38];
export function khoiBep(k = 0) {
  const t = to(22, 38);
  hop(t, 8, 29, 13, 36, (x, y) => DA[(y - 29) % 3 === 0 ? 1 : x < 10 ? 3 : 2]);
  hop(t, 7, 27, 14, 28, (x, y) => DA[y === 27 ? 4 : 1]);
  vien(t, MUC);
  // cột khói liền dải, to và nhạt dần; viền dưới phải sẫm để nổi trên cả nền cỏ lẫn gạch đỏ
  const cuon = Array.from({ length: 6 }, (_, i) => (k / N + i) / 6);
  for (const v of cuon.reverse()) {
    const [cx, cy] = [10.5 + Math.sin(v * 5) * (0.5 + v * 3), 25 - v * 20];
    const r = 2 + v * 2.6;
    for (let b = -5; b <= 5; b++)
      for (let a = -5; a <= 5; a++) {
        const [x, y] = [Math.round(cx + a), Math.round(cy + b)];
        if (Math.hypot(a, b) >= r || y > 26 || !t.s.inside(x, y)) continue;
        t.phu(x, y, a + b > r * 0.6 ? 0xa4aab2 : 0xf0f2ee, 0.8 * (1 - v) ** 0.7);
      }
  }
  return t;
}

/**
 * Nhà ngói `rong` ô, `tang` 1..3 tầng. `dau` biển nghề, `den` treo đèn lồng, `hien` hiên có cột phía trước.
 * Đèn lồng và ống khói là hình RIÊNG để chuyển động (`denTreo`, `khoiBep`): hàm chỉ trả chỗ treo ở `treo` = [tên, x, y].
 * Phần chặn đường là `rong` x 3 ô dưới; mái cao hơn thì người đứng sau bị che, lúc đó mái mờ đi.
 */
export function nha(
  K,
  { rong, tang = 1, dau, den = false, bep = 0, hat = 1, sang = true, lon = false },
) {
  const w = rong * O;
  const cao = lon ? 28 : 23;
  const maiCao = Math.min(lon ? 32 : 27, 15 + w * 0.16);
  const T = [];
  for (let i = 0; i < tang; i++) T.push(w / 2 - 5 - i * 9);
  const H = 10 + tang * cao + maiCao + (tang - 1) * 12 + (lon ? 14 : 12);
  const W = w + 14;
  const t = to(W, Math.ceil(H));
  const cx = Math.floor(W / 2);
  let y = t.h - 2;
  const bacN = lon ? 4 : 2;
  them(t, cx - w / 2 + 1, cx + w / 2 - 1, y - (lon ? 8 : 5), y);
  const nen = y - (lon ? 9 : 6);
  let day = nen;
  const veTang = [];
  T.forEach((r, i) => {
    const dinh = day - cao + 1;
    veTang.push({ r, day, dinh, i });
    day = dinh - (i === tang - 1 ? 0 : 11);
  });
  // vẽ từ tầng dưới lên: mái hiên của tầng dưới che chân tầng trên
  for (const v of veTang) {
    matTien(t, K, cx - v.r, cx + v.r, v.dinh, v.day, {
      cua: v.i ? 0 : lon ? 1.4 : 1,
      hat: hat + v.i * 3,
      sang,
    });
    if (v.i === tang - 1) mai(t, K, cx, v.r + 11, v.dinh + 5, v.dinh + 5 - maiCao, { to: lon });
    else mai(t, K, cx, v.r + 11, v.dinh + 5, v.dinh - 9, { venh: 4, noc: v.r - 4 });
  }
  if (tang > 1)
    for (const v of veTang.slice(1))
      // lan can tầng trên
      hop(t, cx - v.r - 1, v.day - 5, cx + v.r + 1, v.day - 1, (x, yy) =>
        yy === v.day - 5
          ? K.COT[3]
          : yy === v.day - 1
            ? K.COT[1]
            : (x - cx + 200) % 4 === 0
              ? K.COT[2]
              : null,
      );
  bac(t, cx, lon ? 14 : 8, t.h - 2 - bacN * 2 + 1, bacN);
  const g = veTang[0];
  if (dau) bien(t, cx, g.dinh + 5, dau);
  t.treo = [];
  if (den)
    for (const h of [-1, 1])
      t.treo.push(["den_treo", cx + h * Math.round(lon ? 24 : 12), g.dinh + 6]);
  if (bep) {
    // ống khói đứng trên sườn mái, chân ngập dưới mặt ngói
    const m = veTang.at(-1);
    t.treo.push([
      "khoi_bep",
      Math.round(cx + bep * m.r * 0.55),
      Math.round(m.dinh + 5 - maiCao * 0.8),
    ]);
  }
  return vien(t, MUC);
}

/** Tường ngang một đoạn `n` ô: mặt tường, mũ ngói hoặc lỗ châu mai. `cao` điểm. */
export function tuongNgang(K, n, { cao = 22, thanh = false } = {}) {
  const w = n * O;
  const t = to(w, cao + 9);
  const y1 = t.h - 1;
  hop(t, 0, 8, w - 1, y1, (x, y) => {
    const h = Math.floor(y / 5);
    const mach = y % 5 === 0 || (x + (h % 2) * 6) % 12 === 0;
    if (y === y1 - 4) return K.TUONG[0];
    if (y > y1 - 4) return DA[y === y1 - 3 ? 3 : mach ? 0 : 1];
    if (thanh) return K.TUONG[mach ? 1 : bam(x >> 3, h, 5) > 0.8 ? 3 : 2];
    return K.TUONG[y < 13 ? 1 : bam(x >> 2, y >> 2, 5) > 0.88 ? 2 : 3];
  });
  if (thanh) {
    hop(t, 0, 5, w - 1, 9, (x, y) => (y === 5 ? DA[4] : y === 9 ? K.TUONG[0] : DA[2]));
    for (let x = 0; x < w; x++)
      if (x % 8 < 5)
        hop(t, x, 0, x, 5, (a, y) => (y === 0 ? DA[4] : x % 8 === 4 ? DA[1] : K.TUONG[2]));
  } else {
    hop(t, 0, 3, w - 1, 10, (x, y) =>
      y === 3
        ? K.DIEM[4]
        : y === 10
          ? K.DIEM[0]
          : K.NGOI[x % 4 === 0 ? 0 : x % 4 === 1 ? 3 : y > 7 ? 1 : 2],
    );
    hop(t, 0, 1, w - 1, 3, (x, y) => K.DIEM[y === 1 ? 3 : 1]);
  }
  return t;
}
/** Tường dọc `n` ô: nhìn từ trên thấy mặt tường (thành) hoặc hai mái ngói xuôi hai bên sống (tường trấn); đầu dưới thấy mặt tường. */
export function tuongDoc(K, n, { cao = 22, thanh = false } = {}) {
  const w = 14;
  const h = n * O + cao;
  const t = to(w, h);
  hop(t, 0, 0, w - 1, h - 1, (x, y) => {
    if (y > h - cao) {
      const g = Math.floor(y / 5);
      if (y > h - 5) return DA[1];
      if (thanh) return K.TUONG[y % 5 === 0 || (x + (g % 2) * 6) % 12 === 0 ? 1 : 2];
      return x < 1 || x > w - 2 ? null : K.TUONG[y < h - cao + 4 ? 1 : 3];
    }
    if (thanh) {
      // hai hàng lỗ châu mai kẹp đường tuần lát đá
      if (x < 4 || x > w - 5)
        return y % 8 < 5
          ? x === 0 || x === w - 4
            ? DA[4]
            : y % 8 === 4
              ? K.TUONG[0]
              : K.TUONG[2]
          : K.TUONG[1];
      return DA[
        (y + (x > 6 ? 4 : 0)) % 9 === 0 || x === 4 ? 1 : bam(x >> 1, y >> 2, 4) > 0.7 ? 3 : 2
      ];
    }
    if (x === 6 || x === 7) return K.DIEM[x === 6 ? 4 : 2];
    if (x === 0 || x === w - 1) return K.DIEM[x ? 0 : 3];
    const g = y % 4;
    return K.NGOI[g === 0 ? 0 : x < 6 ? (g === 1 ? 4 : 3) : g === 1 ? 2 : 1];
  });
  return t;
}
/** Vọng lâu góc thành: khối vuông trên tường, chòi mái cong. */
export function vongLau(K, { r = 20, thanh = true } = {}) {
  const t = to(r * 2 + 16, thanh ? 88 : 66);
  const cx = r + 8;
  const y1 = t.h - 2;
  const than = thanh ? 42 : 28;
  hop(t, cx - r, y1 - than, cx + r, y1, (x, y) => {
    const h = Math.floor(y / 5);
    const mach = y % 5 === 0 || (x + (h % 2) * 6) % 12 === 0;
    return y > y1 - 5 ? DA[mach ? 0 : 1] : K.TUONG[x > cx + r - 5 ? (mach ? 0 : 1) : mach ? 1 : 2];
  });
  hop(
    t,
    cx - r - 2,
    y1 - than - 3,
    cx + r + 2,
    y1 - than,
    (x, y) => DA[y === y1 - than - 3 ? 4 : 2],
  );
  matTien(t, K, cx - r + 5, cx + r - 5, y1 - than - 18, y1 - than - 3, {
    cua: 0,
    nhip: 11,
    hat: 4,
  });
  mai(t, K, cx, r + 5, y1 - than - 14, y1 - than - 34, { noc: r * 0.45 });
  return vien(t, MUC);
}
/**
 * Cổng: `rong` ô là LỐI ĐI (trống hẳn, người đi qua được), hai trụ mỗi bên một ô. `lau` = cổng thành có lầu; không thì cổng trấn ba nhịp mái.
 */
export function cong(K, { rong, lau = false, be = 2 }) {
  const lo = rong * O;
  const tru = lau ? be * O - 1 : 9; // `be` ô mỗi khối gạch hai bên
  const W = lo + tru * 2 + 24;
  const t = to(W, lau ? 112 : 84);
  const cx = Math.floor(W / 2);
  const y1 = t.h - 2;
  const r = lo / 2;
  if (!lau) {
    for (const h of [-1, 1]) {
      const x = Math.round(cx + h * (r + 4));
      hop(t, x - 3, 30, x + 3, y1 - 6, (a) => K.COT[a < x - 1 ? 3 : a < x + 2 ? 2 : 0]);
      hop(t, x - 5, y1 - 8, x + 5, y1, (a, y) => DA[y === y1 - 8 ? 4 : a < x ? 3 : 1]);
    }
    hop(t, cx - r - 12, 38, cx + r + 12, 43, (x, y) => K.COT[y === 38 ? 3 : y === 43 ? 0 : 2]);
    hop(t, cx - r, 48, cx + r, 50, (x, y) => K.COT[y === 48 ? 3 : 1]);
    for (let x = cx - r + 4; x < cx + r; x += 6) hop(t, x, 44, x + 1, 47, DONG[2]);
    mai(t, K, cx, r + 16, 38, 16, { noc: r * 0.8, venh: 7, to: true });
    hop(t, cx - 13, 40, cx + 13, 52, (x, y) =>
      x === cx - 13 || x === cx + 13 || y === 40 || y === 52 ? DONG[3] : LUA_TOI,
    );
    // biển hình núi và nước, không chữ
    for (let x = -9; x <= 9; x++) {
      t.px(cx + x, 48 - Math.max(0, 5 - Math.abs(x + 2) * 1.1), DONG[4]);
      t.px(cx + x, 50 + (Math.abs(x) % 4 < 2 ? 0 : -1), 0x8cc8cc);
    }
    for (const h of [-1, 1]) denTreo(t, cx + h * Math.round(r - 8), 51);
    return vien(t, MUC);
  }
  // cổng thành: hai khối gạch, vòm lối đi trống, lầu hai tầng mái phía trên
  const dinh = y1 - 58;
  const vom = (x) => y1 - 26 - Math.sqrt(Math.max(0, 1 - ((x + 0.5 - cx) / r) ** 2)) * 17;
  hop(t, cx - r - tru, dinh, cx + r + tru, y1, (x, y) => {
    if (Math.abs(x + 0.5 - cx) < r) {
      const v = vom(x);
      if (y > v) return null;
      if (y > v - 4) return DA[(x + y) % 7 === 0 ? 1 : 3];
    } else if (Math.abs(x + 0.5 - cx) < r + 3 && y > y1 - 27) return DA[y % 7 === 0 ? 1 : 3];
    const h = Math.floor(y / 5);
    const mach = y % 5 === 0 || (x + (h % 2) * 6) % 12 === 0;
    if (y > y1 - 6) return DA[mach ? 0 : 1];
    return K.TUONG[mach ? 1 : bam(x >> 3, h, 5) > 0.82 ? 3 : 2];
  });
  hop(
    t,
    cx - r - tru - 2,
    dinh - 4,
    cx + r + tru + 2,
    dinh,
    (x, y) => DA[y === dinh - 4 ? 4 : y === dinh ? 0 : 2],
  );
  for (let x = cx - r - tru - 2; x <= cx + r + tru + 2; x++)
    if ((x + 400) % 9 < 6)
      hop(t, x, dinh - 9, x, dinh - 4, (a, y) => (y === dinh - 9 ? DA[4] : K.TUONG[2]));
  const lr = r + 8;
  matTien(t, K, cx - lr, cx + lr, dinh - 25, dinh - 5, { cua: 0, nhip: 12, hat: 9 });
  mai(t, K, cx, lr + 13, dinh - 20, dinh - 44, { venh: 7, noc: lr - 6, to: true });
  hop(t, cx - 13, dinh + 2, cx + 13, dinh + 12, (x, y) =>
    x === cx - 13 || x === cx + 13 || y === dinh + 2 || y === dinh + 12 ? DONG[3] : 0x1c2440,
  );
  for (const [x, y] of [
    [-6, 7],
    [-3, 5],
    [0, 4],
    [3, 5],
    [6, 7],
    [-3, 9],
    [0, 8],
    [3, 9],
    [0, 6],
  ])
    hop(t, cx + x - 1, dinh + y, cx + x + 1, dinh + y, DONG[4]); // vân mây
  for (const h of [-1, 1]) denTreo(t, cx + h * Math.round(r + 12), dinh + 12);
  return vien(t, MUC);
}
const LUA_TOI = 0x1c3040;

/** Trụ cổng nhỏ cho cổng bên: hai trụ rời hai mép đường, không che lối đi. */
export function truCong(K) {
  const t = to(26, 52);
  hop(t, 6, 18, 19, 50, (x, y) =>
    y > 45 ? DA[x < 12 ? 3 : 1] : K.TUONG[x > 15 ? 1 : y % 6 === 0 ? 1 : 2],
  );
  mai(t, K, 13, 11, 20, 7, { venh: 4, noc: 3 });
  denTreo(t, 13, 26);
  return vien(t, MUC);
}
/** Giếng đá có mái nhỏ. */
export function gieng(K) {
  const t = to(38, 48);
  for (const x of [8, 28]) hop(t, x, 16, x + 1, 38, (a) => GO[a === x ? 3 : 1]);
  mai(t, K, 19, 17, 18, 5, { venh: 4, noc: 8 });
  hop(t, 18, 19, 19, 31, GO[4]);
  for (let y = 30; y < 46; y++)
    for (let x = 4; x < 34; x++) {
      const u = (x + 0.5 - 19) / 14;
      const mieng = u * u + ((y - 33.5) / 4) ** 2;
      if (mieng < 0.62) t.px(x, y, y < 33 ? 0x141c28 : 0x2c5f7c);
      else if (mieng < 1) t.px(x, y, DA[y < 33 ? 3 : 4]);
      else if (Math.abs(u) < 1 && y > 33 && y < 41 + Math.sqrt(1 - u * u) * 4)
        t.px(x, y, DA[(y % 5 === 0 || (x + (y > 39 ? 4 : 0)) % 9 === 0 ? 0 : 2) + (u < 0 ? 1 : 0)]);
    }
  return vien(t, MUC);
}
/** Đình nghỉ bốn cột, thoáng: đứng trong được, chỉ cột chặn. */
export function dinh(K) {
  const t = to(70, 72);
  them(t, 5, 64, 62, 69);
  hop(t, 8, 56, 61, 62, (x, y) => (y === 56 ? DA[4] : DA[3]));
  for (const x of [16, 52]) hop(t, x, 34, x + 1, 56, (a) => K.COT[a === x ? 2 : 0]);
  hop(t, 27, 47, 42, 49, (x, y) => DA[y === 47 ? 4 : 2]);
  hop(t, 33, 49, 36, 56, (x) => DA[x < 35 ? 3 : 1]);
  for (const x of [9, 58]) hop(t, x, 32, x + 3, 61, (a) => K.COT[a === x ? 3 : a < x + 2 ? 2 : 0]);
  hop(t, 10, 53, 21, 54, K.COT[3]);
  hop(t, 49, 53, 60, 54, K.COT[3]);
  for (let x = 11; x < 60; x += 3) if (x < 22 || x > 48) hop(t, x, 55, x, 60, K.COT[2]);
  mai(t, K, 35, 33, 34, 12, { venh: 8, noc: 5 });
  t.khoi([[35.5, 7, 3.4]], (x, y, s) => DONG[Math.min(4, 1 + Math.floor(s * 4))], { day: 2 });
  return vien(t, MUC);
}
/** Đài thử linh căn: bệ đá ba bậc, trụ pha lê năm sắc sáng dần theo ngũ hành. */
export function daiLinhCan() {
  const t = to(60, 74);
  for (let i = 0; i < 3; i++)
    hop(
      t,
      2 + i * 6,
      66 - i * 6,
      57 - i * 6,
      71 - i * 6,
      (x, y) => DA[y === 66 - i * 6 ? 4 : (x + i * 5) % 12 === 0 ? 0 : x < 30 ? 3 : 2],
    );
  const MAU = [0x58c878, 0xf06a3c, 0xe8c050, 0xe8eef4, 0x4c9ce0];
  [10, 19, 30, 41, 50].forEach((x, i) => {
    const h = [15, 20, 0, 20, 15][i];
    if (!h) return;
    const y = i % 4 ? 58 : 63;
    t.da(
      [
        [x - 3, y],
        [x - 3, y - h + 4],
        [x, y - h],
        [x + 3, y - h + 4],
        [x + 3, y],
      ],
      (a) =>
        tron(MAU[i], a < x - 1 ? 0xffffff : a > x + 1 ? 0x182040 : MAU[i], a > x + 1 ? 0.4 : 0.55),
    );
  });
  // trụ chính: thạch anh trắng ngà nhiều mặt, lõi ánh lam; năm viên nhỏ mới mang màu ngũ hành
  const NG = [0x5c7c98, 0x8cb0c8, 0xb8d6e4, 0xdceef4, 0xffffff];
  t.da(
    [
      [23, 53],
      [21, 30],
      [26, 17],
      [31, 11],
      [37, 19],
      [39, 32],
      [37, 53],
    ],
    (x, y) => {
      const m = x + (y - 30) * 0.06;
      let k = m < 25 ? 3 : m < 27 ? 4 : m < 32 ? 2 : m < 34 ? 3 : 1;
      if (y < 20) k = Math.min(4, k + 1);
      if (y > 47) k = Math.max(0, k - 1);
      return NG[k];
    },
  );
  for (let y = 26; y < 46; y++)
    for (const d of [0, 1])
      t.px(30 + Math.round(Math.sin(y * 0.5)) + d, y, y % 7 < 4 ? 0x6cdcf8 : 0xd8fcff);
  return vien(t, MUC);
}
/** Cầu đá ngang qua nước: `n` ô rộng theo chiều đi, `sau` ô bề ngang mặt cầu. Vẽ sát đất. */
export function cauDa(n, sau, go = false) {
  const w = n * O + 12;
  const h = sau * O;
  const t = to(w, h + 18);
  const R = go ? [GO[0], GO[1], GO[2], GO[3], GO[4]] : DA;
  const cong = (x) => Math.round(-Math.sin((x / (w - 1)) * Math.PI) * 5);
  for (let x = 0; x < w; x++) {
    const d = cong(x);
    for (let y = 8 + d; y < 8 + h + d; y++) {
      const mach = go
        ? x % 5 === 0
        : (y - d) % 8 === 0 || (x + (((y - d) >> 3) % 2) * 7) % 14 === 0;
      t.px(x, y, R[mach ? 1 : bam(x >> 2, (y - d) >> 2, 6) > 0.8 ? 4 : 3]);
    }
    for (let y = 8 + h + d; y < Math.min(t.h, 8 + h + d + 7); y++)
      t.px(x, y, R[y === 8 + h + d ? 2 : 0]);
    for (const y0 of [5 + d, 4 + h + d]) {
      if (x % 12 < 3)
        for (let y = y0 - 4; y < y0 + 4; y++)
          t.px(x, y, R[x % 12 === 0 ? 4 : x % 12 === 1 ? 3 : 1]);
      t.px(x, y0 - 1, R[4]);
      t.px(x, y0, R[2]);
      t.px(x, y0 + 3, R[1]);
    }
  }
  return t;
}
/** Luống linh thảo `n` x `m` ô có rào tre thấp. */
export function vuonThuoc(n, m) {
  const w = n * O;
  const h = m * O;
  const t = to(w, h + 6);
  for (let y = 6; y < h + 4; y++)
    for (let x = 2; x < w - 2; x++)
      t.px(x, y, y % 12 < 7 ? (bam(x >> 1, y >> 1, 3) > 0.7 ? 0x6e4a30 : 0x5a3a26) : 0x86603e);
  const C = [
    [0x3f7a3c, 0x7cc05c, 0xf4d060],
    [0x2f6a5c, 0x5cc0a4, 0xb8f0ff],
    [0x5a4a86, 0x9478c8, 0xf0c0f0],
  ];
  for (let y = 11, j = 0; y < h + 4; y += 12, j++)
    for (let x = 6; x < w - 5; x += 7) {
      const R = C[(j + (x > w / 2 ? 1 : 0)) % 3];
      for (const [a, b, c] of [
        [0, 0, 0],
        [-1, -1, 0],
        [1, -1, 0],
        [-2, -2, 1],
        [2, -2, 1],
        [0, -2, 1],
        [0, -3, 1],
        [0, -4, 2],
      ])
        t.px(x + a, y + b, R[c]);
    }
  for (const y0 of [2, h]) {
    hop(t, 0, y0 + 1, w - 1, y0 + 1, GO[4]);
    for (let x = 0; x < w; x += 6) hop(t, x, y0 - 2, x + 1, y0 + 5, (a) => GO[a === x ? 4 : 2]);
  }
  hop(t, 0, 2, 1, h + 5, (x) => GO[x ? 2 : 4]);
  hop(t, w - 2, 2, w - 1, h + 5, (x) => GO[x === w - 1 ? 1 : 3]);
  return t;
}
/** Trận hộ thành khắc trên nền quảng trường: hai hình vuông lồng nhau thành sao tám cánh, nét chìm vào đá để không giống cổng dịch chuyển. */
export function tranHoThanh(r = 62) {
  const t = to(r * 2 + 4, r * 2 + 4);
  const c = r + 2;
  const V = 0xc49a48;
  const N = 0x4e2c28;
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      const a = Math.abs(x + 0.5 - c);
      const b = Math.abs(y + 0.5 - c);
      const v = Math.max(a, b) * Math.SQRT2; // vuông đứng, đỉnh ở r
      const n = a + b; // vuông xoay
      const bat = Math.max(v, n); // bát giác giữa
      if (bam(x >> 1, y >> 1, 3) > 0.94) continue; // nét mòn
      for (const m of [r - 1, r - 9]) {
        if (Math.abs(v - m) < 1.5 || Math.abs(n - m) < 1.3) t.px(x, y, V);
        else if (Math.abs(v - m + 2.6) < 1.2 || Math.abs(n - m + 2.4) < 1.1) t.px(x, y, N);
      }
      if (Math.abs(bat - r * 0.42) < 1.3) t.px(x, y, V);
      else if (bat < r * 0.42 && (Math.min(a, b) < 0.8 || Math.abs(a - b) < 0.9) && bat > r * 0.14)
        t.px(x, y, V);
    }
  return t;
}
/** Tượng linh thú gác điện. */
export function linhThu(lat = false) {
  const t = to(26, 38);
  hop(t, 3, 28, 22, 35, (x, y) => DA[y === 28 ? 4 : x < 12 ? 3 : 1]);
  const da = (x, y, s) => DA[Math.min(4, Math.floor(s * 5.2))];
  t.khoi(
    [
      [14, 22, 6.4, 13, 17, 5.6],
      [8, 20, 2.2, 7, 27, 2],
      [17, 26, 3.4],
      [20, 20, 1.8, 22, 14, 1.8],
    ],
    da,
    { day: 4, dinh: 0.7 },
  );
  // bờm xoăn từng lọn, mặt vuông mõm rộng
  for (let i = 0; i < 9; i++)
    t.khoi([[12 + Math.cos(i * 0.7) * 6, 10 + Math.sin(i * 0.7) * 6, 2.3]], da, { day: 2 });
  t.khoi(
    [
      [10, 10, 4.6],
      [7, 12.5, 2.8],
    ],
    da,
    { day: 3, dinh: 0.7 },
  );
  hop(t, 4, 14, 8, 14, DA[0]);
  hop(t, 7, 9, 8, 9, LUA[2]);
  hop(t, 11, 9, 11, 9, LUA[1]);
  vien(t, MUC);
  if (lat) t.s = t.s.flipX();
  return t;
}
/** Thuỷ tạ: lầu trên nước nối bờ bằng nhà sàn. */
/** Sàn gỗ `n` x `m` ô trên cọc; `bac` = đầu tây có hai bậc đá nối xuống đất. */
export function sanGo(n, m, { bac = false } = {}) {
  const t = to(n * O, m * O + 8);
  hop(
    t,
    0,
    0,
    t.w - 1,
    m * O,
    (x, y) => GO[y % 6 === 0 ? 1 : bam(x >> 4, Math.floor(y / 6), 3) > 0.6 ? 3 : 2],
  );
  hop(t, 0, m * O, t.w - 1, m * O + 1, GO[0]);
  for (let x = bac ? 16 : 2; x < t.w; x += 14)
    hop(t, x, m * O, x + 2, m * O + 7, (a) => GO[a === x ? 2 : 0]);
  if (bac)
    for (const i of [0, 1])
      hop(t, i * 6, 2 - i * 2, i * 6 + 5, m * O + 3 - i * 2, (x, y) => {
        if (y > m * O + 1 - i * 2) return DA[0];
        return DA[x === i * 6 ? 4 : x === i * 6 + 5 ? 1 : y % 11 === 0 ? 2 : 3];
      });
  return t;
}
