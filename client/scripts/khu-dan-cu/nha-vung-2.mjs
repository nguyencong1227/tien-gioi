// Nhà theo vùng, lô hai (QUYET_DINH_M3 mục 114 điểm 4): ải quan Lang Hoang, quỷ thị U Hồn Điện, trại kiếm tu Kiếm Trạch. Cùng quy ước với `nha-vung.mjs`:
// nửa cỡ, trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY, chặn `rong` x 3 ô dưới (tường: `n` x 1).
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";
import { chon, cuaVao, den, DEN, mai, O, van } from "./nha-vung.mjs";

export const TUNG = [0x2a2322, 0x4b3a32, 0x6d5646, 0x937760, 0xbfa386];
export const DA_AI = [0x3a4048, 0x565e68, 0x757e88, 0x98a0a6, 0xc2c8c8];
export const NGOI_AI = [0x22262e, 0x363d48, 0x505a66, 0x727e8a, 0xa2aeb4];
/** Đá hộc xếp so le, mạch tối; `R` bảng năm sắc. */
export const daXay =
  (R, hat = 1, w = 11, h = 6) =>
  (x, y) => {
    const hang = Math.floor((y + 300) / h);
    const o = x + 300 + (hang % 2) * (w >> 1) + Math.floor(bam(hang, hat) * 3);
    if ((y + 300) % h === h - 1 || o % w === 0) return R[0];
    return chon(
      R,
      2 + (bam(Math.floor(o / w), hang, hat) - 0.5) * 1.7 + ((y + 300) % h === 0 ? 0.8 : 0),
    );
  };
/** Cờ tam giác bay trên cán. */
export function co(t, x, y, cao, R, h = 1) {
  hop(t, x, y, x, y + cao, TUNG[3]);
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 9 - i * 0.65; j++) {
      const b = Math.round(Math.sin(i * 0.6) * 1.2);
      t.px(x + h * (i + 1), y + 1 + j + b, R[j === 0 ? 2 : Math.sin(i * 0.6 + 1) > 0 ? 1 : 0]);
    }
}

/** Doanh trại đá (Lang Hoang): khối đá vát chân, mái ngói xám thấp, cửa gỗ đóng đai sắt, lỗ châu mai, cờ. `tang` 2 = vọng lâu có chòi gỗ và chậu lửa. */
export function nhaAi({ rong = 5, tang = 1, hat = 1 } = {}) {
  const w = rong * O;
  const than = tang === 2 ? 46 : 30;
  const t = to(w + 18, tang === 2 ? 118 : 82);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const y0 = day - than;
  const da = daXay(DA_AI, hat);
  for (let y = y0; y <= day; y++) {
    const r = nua - ((day - y) / than) * 4;
    for (let x = Math.ceil(cx - r); x < cx + r; x++) {
      const c = da(x, y);
      const u = (x + 0.5 - cx) / r;
      t.px(
        x,
        y,
        y < y0 + 7
          ? tron(c, MUC, 0.5)
          : u > 0.72
            ? tron(c, MUC, 0.22)
            : u < -0.86
              ? tron(c, 0xffffff, 0.14)
              : c,
      );
    }
  }
  // cửa vòm gỗ đai sắt
  const c = Math.round(cx);
  for (let y = day - 22; y <= day; y++)
    for (let x = c - 11; x <= c + 10; x++) {
      const dx = Math.abs(x + 0.5 - c);
      const r = y >= day - 13 ? dx / 8 : Math.hypot(dx / 8, (day - 13 - y) / 8);
      if (r > 1.34) continue;
      t.px(
        x,
        y,
        r > 1
          ? DA_AI[(x + y) % 5 === 0 ? 1 : 4]
          : dx < 0.6
            ? MUC
            : (day - y) % 7 === 3
              ? Math.round(dx) % 3 === 0
                ? DA_AI[4]
                : DA_AI[0]
              : TUNG[Math.floor(dx) % 3 === 2 ? 1 : 2],
      );
    }
  // lỗ châu mai sáng đèn
  for (const s of [-1, 1])
    for (const k of rong > 4 ? [0.5, 0.78] : [0.66]) {
      const x = Math.round(cx + s * nua * k) - 1;
      hop(t, x - 1, day - 21, x + 3, day - 11, DA_AI[0]);
      hop(t, x, day - 20, x + 2, day - 12, (_x, y) => DEN[y > day - 15 ? 2 : 1]);
    }
  if (tang === 1) {
    mai(
      t,
      { cx, nua: nua + 6, noc: nua * 0.66, yNoc: y0 - 24, yMai: y0 + 5, mu: 1.6, venh: 5 },
      van(NGOI_AI, 5, 5),
    );
    hop(
      t,
      cx - nua * 0.66 - 2,
      y0 - 27,
      cx + nua * 0.66 + 1,
      y0 - 24,
      (_x, y) => NGOI_AI[y === y0 - 27 ? 4 : y === y0 - 24 ? 0 : 2],
    );
    for (const h of [-1, 1])
      hop(
        t,
        cx + h * (nua * 0.66 + 1) - 1,
        y0 - 31,
        cx + h * (nua * 0.66 + 1),
        y0 - 26,
        (_x, y) => NGOI_AI[y < y0 - 29 ? 4 : 2],
      );
    co(t, Math.round(cx), y0 - 45, 18, [0x5a1f28, 0x9c3436, 0xd8604c]);
    return vien(t, MUC);
  }
  // sàn canh: gờ đá, lỗ châu mai, chòi gỗ bốn cột
  const r = nua - 1;
  hop(t, cx - r, y0 - 3, cx + r - 1, y0, (_x, y) => DA_AI[y === y0 - 3 ? 4 : y === y0 ? 0 : 2]);
  for (let x = Math.ceil(cx - r); x < cx + r; x++)
    if ((x - c + 400) % 10 < 6)
      hop(t, x, y0 - 9, x, y0 - 4, (_x, y) => DA_AI[y === y0 - 9 ? 4 : 3]);
  const q = nua * 0.62;
  hop(t, cx - q + 2, y0 - 26, cx + q - 3, y0 - 9, (_x, y) => (y > y0 - 13 ? TUNG[1] : 0x241f28));
  for (const x of [cx - q, cx - q / 3 - 1, cx + q / 3 - 1, cx + q - 3])
    hop(t, x, y0 - 27, x + 2, y0 - 4, (p) => TUNG[p < x + 1 ? 4 : p < x + 2 ? 2 : 1]);
  hop(t, cx - q, y0 - 14, cx + q - 1, y0 - 12, (_x, y) => TUNG[y === y0 - 14 ? 4 : 1]);
  mai(
    t,
    { cx, nua: q + 9, noc: q * 0.4, yNoc: y0 - 46, yMai: y0 - 24, mu: 1.6, venh: 5 },
    van(NGOI_AI, 5, 5),
  );
  hop(
    t,
    cx - q * 0.4 - 1,
    y0 - 48,
    cx + q * 0.4,
    y0 - 46,
    (_x, y) => NGOI_AI[y === y0 - 48 ? 4 : 1],
  );
  co(t, Math.round(cx), y0 - 64, 16, [0x5a1f28, 0x9c3436, 0xd8604c]);
  // chậu lửa hai góc
  for (const h of [-1, 1]) {
    const x = Math.round(cx + h * (r - 4)) - (h > 0 ? 1 : 0);
    t.khoi(
      [[x + 0.5, y0 - 15, 2.8, x + 0.5, y0 - 19, 0.8]],
      (_x, _y, _s, f) => (f > 1.6 ? 0xfff0a8 : f > 0.8 ? 0xffb23c : 0xec6a24),
      { day: 2 },
    );
    hop(t, x - 3, y0 - 13, x + 3, y0 - 11, (p, y) => DA_AI[y === y0 - 13 ? 1 : p < x ? 2 : 0]);
  }
  return vien(t, MUC);
}

const VAI = {
  tim: [0x241838, 0x3c2a5a, 0x5a4280, 0x8264a8, 0xb494d0],
  cham: [0x12242e, 0x1e4048, 0x30605f, 0x508a7c, 0x8cc0a0],
  huyet: [0x2e121e, 0x521e2c, 0x7c303c, 0xa84c4e, 0xd88470],
};
const HON = [0x1f6a58, 0x4cd0a0, 0xe4fff0];
/** Lều quỷ thị (U Hồn Điện): vải vá căng trên cọc xương, mặt trước mở thành quầy, đèn hồn lơ lửng. `mau` "tim" | "cham" | "huyet"; `hang` "lo" | "mat_na" | "sach". */
export function leuQuy({ rong = 4, mau = "tim", hang = "lo", hat = 1 } = {}) {
  const R = VAI[mau];
  const w = rong * O;
  const t = to(w + 14, 70 + rong * 3);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const y0 = day - 28;
  // lòng lều tối, ánh xanh hắt từ dưới
  hop(t, cx - nua + 2, y0, cx + nua - 3, day, (x, y) =>
    tron(0x17131f, HON[0], Math.max(0, (y - y0 - 6) / 34) * (1 - Math.abs(x - cx) / nua)),
  );
  // vách vải hai bên, rủ nếp
  for (const h of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const x = Math.round(cx + h * (nua - 1 - i)) - (h > 0 ? 1 : 0);
      const hoi = i > 6 ? (i - 6) * 4 : 0;
      hop(t, x, y0, x, day - hoi, chon(R, 1.6 + Math.sin(i * 1.5) * 1.2 - (h > 0 ? 0.6 : 0)));
    }
  // hàng bày trên kệ trong
  hop(t, cx - nua + 13, y0 + 13, cx + nua - 14, y0 + 14, (_x, y) => TUNG[y === y0 + 13 ? 3 : 1]);
  for (let x = Math.round(cx - nua + 14), i = 0; x < cx + nua - 18; x += 7, i++) {
    if (hang === "lo") {
      const m = [[0x2c8c6c, 0x90f0c0], [0x7a3c9c, 0xd8a0f0], [0xa8383c, 0xf8987c]][(i + hat) % 3]; // prettier-ignore
      hop(t, x, y0 + 8, x + 3, y0 + 12, (p) => m[p < x + 2 ? 1 : 0]);
      hop(t, x + 1, y0 + 6, x + 2, y0 + 7, 0xd8ccb0);
    } else if (hang === "mat_na") {
      hop(t, x, y0 + 6, x + 4, y0 + 11, (p, y) =>
        (p === x || p === x + 4) && y === y0 + 11
          ? null
          : [0xf0e8d8, 0xe07058, 0x8cb4c0][(i + hat) % 3],
      );
      t.px(x + 1, y0 + 8, MUC);
      t.px(x + 3, y0 + 8, MUC);
      hop(t, x + 1, y0 + 10, x + 3, y0 + 10, 0x8c2c2c);
    } else
      hop(t, x, y0 + 6 + (i % 2), x + 4, y0 + 12, (p, y) =>
        p === x ? 0xe8dcc0 : y === y0 + 9 ? DONG[3] : [0x7c303c, 0x30605f, 0x5a4280][(i + hat) % 3],
      );
  }
  // quầy phủ vải, viền tua
  hop(t, cx - nua + 9, day - 11, cx + nua - 10, day, (x, y) => {
    if (y === day - 11) return TUNG[4];
    if (y === day - 10) return TUNG[2];
    if (y === day - 3) return DONG[3];
    if (y > day - 3) return x % 3 === 0 ? null : R[1];
    return chon(R, 2.4 + Math.sin(x * 0.55 + hat) * 1.1);
  });
  // cọc xương cong ló khỏi mái
  const X = [0x8c8474, 0xc4bca4, 0xece4cc];
  for (const h of [-1, 1]) {
    const x = Math.round(cx + h * (nua - 1));
    hop(t, x - 1, y0 - 2, x, day, (p) => X[p === x ? 0 : 1]);
    t.net([[cx + h * nua * 0.2, y0 - 27 - rong * 3], [cx + h * nua * 0.36, y0 - 32 - rong * 3], [cx + h * nua * 0.44, y0 - 36 - rong * 3]], X[2]); // prettier-ignore
    t.net([[cx + h * nua * 0.2 + 1, y0 - 27 - rong * 3], [cx + h * nua * 0.36 + 1, y0 - 32 - rong * 3]], X[0]); // prettier-ignore
  }
  // mái vải võng, chỏm lệch, mép răng cưa, miếng vá
  mai(
    t,
    { cx, nua: nua + 4, noc: nua * 0.16, yNoc: y0 - 28 - rong * 3, yMai: y0 + 4, mu: 2.1, venh: 6 },
    (dx, v, con, mep, x, y) => {
      const rc = 4 - Math.abs(((x + 100) % 9) - 4);
      if (con < 2 - rc) return null;
      if (con < 3 - rc) return DONG[2];
      const g = (dx / (Math.abs(dx) + mep)) * 5 + 0.4;
      const nep = Math.cos(g * Math.PI);
      let m = 2.2 + nep * 1.1 - (dx > 0 ? 0.7 : 0) + (mep < 2 && dx < 0 ? 0.8 : 0);
      if (con > 6 && con < 9) m = 3.8;
      const [vx, vy] = [nua * (0.38 - bam(hat, 4) * 0.9), y0 - 13];
      if (Math.abs(dx - vx) < 5 && Math.abs(y - vy) < 4)
        return Math.abs(dx - vx) > 4 || Math.abs(y - vy) > 3
          ? (x + y) % 3
            ? R[0]
            : 0xe8dcc0
          : VAI[mau === "huyet" ? "cham" : "huyet"][2];
      return chon(R, m);
    },
  );
  for (const [x, y] of [[cx - nua + 3, y0 + 4], [cx + nua - 4, y0 + 4]]) den(t, Math.round(x), y, HON); // prettier-ignore
  return vien(t, 0x120e1a);
}

export const THEP = [0x3c4654, 0x66788a, 0x94a8b6, 0xc4d4da, 0xf4fbfc];
/** Kiếm cắm đứng, mũi xuống đất: `h` chiều cao, `gay` = gãy mất đầu chuôi. Chân kiếm ở (x, y). */
function kiem(t, x, y, h, gay, nghieng = 0) {
  const X = (k) => x + nghieng * (k / h);
  const luoi = gay ? h : h - 11;
  for (let k = 0; k < luoi; k++) {
    const mep = gay && k > luoi - 4 ? luoi - k : 4;
    for (let d = -1; d <= 1; d++)
      if (d + 2 <= mep) t.px(X(k) + d, y - k, THEP[d < 0 ? 4 : d === 0 ? 2 : 1]);
  }
  if (gay) return;
  hop(t, X(luoi) - 4, y - luoi - 1, X(luoi) + 4, y - luoi, (_x, b) => DONG[b === y - luoi ? 1 : 3]);
  hop(t, X(h) - 1, y - h + 2, X(h) + 1, y - luoi - 2, (_x, b) => (b % 3 ? 0x4a2c30 : 0x8c5048));
  hop(t, X(h) - 1, y - h, X(h) + 1, y - h + 1, DONG[3]);
}
/** Tường kiếm gãy (Kiếm Trạch), dài `n` ô: bệ đá thấp cắm dày kiếm cũ; vân lặp mỗi hai ô nên ghép liền nhau. */
export function tuongKiem(n = 2) {
  const t = to(n * O, 42);
  const day = t.h - 1;
  for (let k = -1; k < n / 2 + 1; k++)
    for (const [dx, h, gay, ng] of [
      [5, 32, false, 0],
      [11, 24, true, -1],
      [16, 36, false, 0],
      [22, 27, true, 1],
      [26, 33, false, 0],
    ])
      // prettier-ignore
      kiem(t, k * 2 * O + dx, day - 6, h, gay, ng);
  const da = (x, y) => daXay(DA_AI, 5, 8, 5)(x % (2 * O), y);
  hop(t, 0, day - 9, t.w - 1, day, (x, y) =>
    y === day - 9 ? DA_AI[4] : y === day ? MUC : x % (2 * O) === 0 ? DA_AI[0] : da(x, y),
  );
  return vien(t, MUC);
}
/** Lư xá kiếm tu (Kiếm Trạch): nhà gỗ sẫm mái ngói lam lạnh, hiên trống, giá kiếm hai bên cửa, một thanh kiếm lớn dựng trên nóc. */
export function nhaKiem({ rong = 5, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 18, 104);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const G = [0x1e2430, 0x343c4c, 0x505a6c, 0x74808e, 0xa8b2b8];
  hop(t, cx - nua, day - 5, cx + nua - 1, day, (x, y) =>
    y === day - 5 ? DA[4] : x % 13 === 0 ? DA[0] : DA[y === day ? 1 : 2],
  );
  const san = day - 6;
  const y0 = san - 25;
  const [a, b] = [Math.round(cx - nua + 3), Math.round(cx + nua - 4)];
  hop(t, a, y0, b, san, (x, y) =>
    y < y0 + 7
      ? tron(G[1], MUC, 0.5)
      : x % 6 === 0
        ? G[0]
        : y > san - 6
          ? G[1]
          : (y - y0) % 9 === 8
            ? G[1]
            : 0xc8d2d0,
  );
  for (const x of [a, Math.round(cx) - 11, Math.round(cx) + 9, b - 1])
    hop(t, x - 1, y0, x + 1, san, (p) => G[p < x ? 4 : p === x ? 2 : 0]);
  cuaVao(t, cx, san, [G[0], G[1], G[2], G[3], G[4]], { cao: 18 });
  // giá kiếm trước vách
  for (const h of [-1, 1]) {
    const m = cx + h * ((nua + 8) / 2 + 1);
    const r = Math.min(10, Math.floor(nua / 2 - 6));
    for (let i = -1; i <= 1; i++)
      kiem(t, Math.round(m + i * r * 0.62), san - 1, 19 - Math.abs(i) * 2, false);
    hop(t, m - r - 1, san - 12, m + r, san - 11, (_x, y) => TUNG[y === san - 12 ? 4 : 1]);
    hop(t, m - r - 1, san - 3, m + r, san - 1, (_x, y) => TUNG[y === san - 3 ? 4 : 2]);
  }
  for (let i = 0; i < 2; i++)
    hop(
      t,
      cx - 9 - i,
      day - 3 + i * 2,
      cx + 8 + i,
      day - 2 + i * 2,
      (_x, y) => DA[y === day - 3 + i * 2 ? 4 : 1],
    );
  const yMai = y0 + 5;
  const noc = nua * 0.62;
  // kiếm lớn đứng sau nóc, chuôi lên trời
  const c = Math.round(cx);
  hop(t, c - 3, yMai - 44, c + 3, yMai - 28, (x) => THEP[x < c - 1 ? 4 : x < c + 1 ? 2 : 1]);
  hop(t, c - 9, yMai - 48, c + 9, yMai - 45, (x, y) =>
    Math.abs(x - c) > 7 && y > yMai - 46 ? null : DONG[y === yMai - 48 ? 4 : y < yMai - 45 ? 2 : 1],
  );
  hop(t, c - 1, yMai - 57, c + 1, yMai - 49, (x, y) => (y % 3 ? 0x3c5c84 : 0x8cb4d0));
  t.khoi([[c + 0.5, yMai - 59, 2.6]], (_x, _y, s) => chon(DONG, 1 + s * 3.4), { day: 2 });
  mai(
    t,
    { cx, nua: nua + 7, noc, yNoc: yMai - 30, yMai, mu: 1.7, venh: 7 },
    van([0x1c2c40, 0x2e4660, 0x456682, 0x6c90a6, 0xa4c2cc], 4, 5),
  );
  hop(
    t,
    cx - noc - 2,
    yMai - 33,
    cx + noc + 1,
    yMai - 30,
    (_x, y) => G[y === yMai - 33 ? 4 : y === yMai - 30 ? 0 : 3],
  );
  for (const h of [-1, 1]) t.net([[cx + h * (noc + 1), yMai - 32], [cx + h * (noc + 4), yMai - 35], [cx + h * (noc + 5), yMai - 39]], G[4]); // prettier-ignore
  if (hat % 2) den(t, Math.round(cx - nua + 1), yMai - 1, [0x2c5c94, 0x7cc0e8, 0xf0fcff]);
  return vien(t, MUC);
}
