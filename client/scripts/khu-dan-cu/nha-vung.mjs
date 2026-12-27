// Nhà theo vùng cho khu dân cư (QUYET_DINH_M3 mục 114 điểm 4): nơi không dùng nhà mái ngói. Vẽ ở nửa cỡ như đồ trấn: 1 điểm = 2 px trong game, một ô = 16 điểm.
// Mọi hàm trả `Tranh`, chân hình là GIỮA CẠNH ĐÁY; phần chặn đường là `rong` x 3 ô dưới (rào: `n` x 1). Mỗi vùng một khối nhà khác hẳn nhau, không chỉ đổi màu.
import { bam, tron } from "../canh-quan/net.mjs";
import { DA, DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop, vien } from "../ky-canh/net-chung.mjs";

export const O = 16;
export const DEN = [0xb8641e, 0xf0a83c, 0xffd878, 0xfff2c0];
export const TUYET = [0xa9bfd6, 0xcddcea, 0xe8f1f8, 0xffffff];
export const chon = (R, m) => R[Math.max(0, Math.min(R.length - 1, Math.round(m)))];

/**
 * Mái dốc nhìn từ trước: nóc rộng `noc`, diềm rộng `nua` (nửa bề ngang), dốc cong theo mũ `mu`, góc hất `venh`.
 * `chat(dx, v, con, mep)` trả màu: `v` 0 = nóc .. 1 = diềm, `con` = số điểm tới diềm, `mep` = số điểm tới mép dốc; trả `null` là để trống.
 */
export function mai(t, { cx, nua, noc, yNoc, yMai, mu = 1.5, venh = 3 }, chat) {
  for (let y = yNoc; y <= yMai + 3; y++)
    for (let x = Math.floor(cx - nua) - 2; x <= cx + nua + 2; x++) {
      const dx = x + 0.5 - cx;
      const day = yMai - venh * Math.min(1, Math.abs(dx) / nua) ** 4;
      const v = (y - yNoc) / (day - yNoc);
      const mep = noc + (nua - noc) * Math.min(1, v) ** mu - Math.abs(dx);
      if (mep < 0) continue;
      const c = chat(dx, v, day - y, mep, x, y);
      if (c != null) t.px(x, y, c);
    }
}
/** Rơm rạ: sợi dọc, xếp lớp, diềm xơ xác. */
const rom =
  (R, lop = 9) =>
  (dx, v, con, mep, x, y) => {
    if (con < -2 + bam(x, 3, 1) * 4) return null;
    const l = (y + Math.floor(bam(x >> 1, 5) * 4)) % lop;
    const soi = bam(x, Math.floor(y / lop), 7);
    return chon(
      R,
      1.2 +
        soi * 2 +
        (l < 2 ? -1.6 : l < 4 ? 0.9 : 0) -
        (dx > 0 ? 0.5 : 0) +
        (mep < 2 && dx < 0 ? 1 : 0),
    );
  };
/** Ván lợp xếp vảy so le. */
export const van =
  (R, w = 7, h = 6) =>
  (dx, v, con, mep, x, y) => {
    if (con < 0) return null;
    const hang = Math.floor((y + 60) / h);
    const o = x + (hang % 2) * (w >> 1) + 70;
    const [p, q] = [o % w, (y + 60) % h];
    if (con < 1 || q === h - 1 || p === 0) return R[0];
    return chon(
      R,
      1.7 + (bam(Math.floor(o / w), hang, 3) - 0.5) * 1.5 + (q === 0 ? 1 : 0) - (dx > 0 ? 0.5 : 0),
    );
  };
/** Tuyết phủ mái `chat`: dày ở nóc, mép dưới lượn sóng, vài mảng sót và băng nhũ ở diềm. */
export const phuTuyet =
  (chat, muc = 0.62) =>
  (dx, v, con, mep, x, y) => {
    const song = muc + Math.sin(x * 0.33) * 0.07 + Math.sin(x * 0.13 + 2) * 0.08;
    if (con >= 0 && v < song) return v > song - 0.07 ? TUYET[0] : chon(TUYET, 2.4 - (dx > 0 ? 0.9 : 0) + (mep < 2 ? (dx < 0 ? 1 : -1) : 0) - (bam(x >> 2, y >> 1, 4) > 0.86 ? 1 : 0)); // prettier-ignore
    if (con >= 0 && con < 3) return con < 1 ? TUYET[0] : TUYET[con < 2 ? 2 : 3];
    return chat(dx, v, con, mep, x, y);
  };
/** Băng nhũ rủ dưới diềm. */
export function bangNhu(t, cx, nua, y, hat) {
  for (let x = Math.ceil(cx - nua + 3); x < cx + nua - 3; x += 3 + Math.floor(bam(x, hat) * 4)) {
    const d = 2 + Math.floor(bam(x, hat, 2) * 4);
    for (let i = 0; i < d; i++) t.px(x, y + i, i < d - 1 ? 0xc4e0f2 : 0xf4fbff);
  }
}

export const VACH = {
  /** Phên tre đan nong mốt. */
  phen: (R) => (x, y) => chon(R, (((x >> 1) + (y >> 1)) % 2 ? 2.2 : 1.2) + ((x + y) % 2 ? 0.6 : 0)),
  /** Ván ghép dọc. */
  dung: (R) => (x, y) =>
    x % 5 === 0
      ? R[0]
      : chon(
          R,
          1.6 +
            (bam(Math.floor(x / 5), 2) - 0.5) * 1.2 +
            (x % 5 === 1 ? 0.8 : 0) -
            (bam(x, y >> 2, 6) > 0.9 ? 1 : 0),
        ),
  /** Gỗ tròn xếp ngang. */
  tron: (R) => (x, y) =>
    chon(R, [2.9, 2.4, 1.6, 0.8, 0][y % 5] + (bam(x >> 3, Math.floor(y / 5), 6) > 0.8 ? -0.6 : 0)),
};
export function cuaSo(t, x0, y0, w, h, R, sang = true) {
  hop(t, x0 - 1, y0 - 1, x0 + w, y0 + h, (x, y) => (y < y0 || x < x0 ? R[3] : R[0]));
  hop(t, x0, y0, x0 + w - 1, y0 + h - 1, (x, y) =>
    x === x0 + (w >> 1) || y === y0 + (h >> 1)
      ? R[1]
      : sang
        ? DEN[y < y0 + 2 ? 1 : x < x0 + w / 2 ? 3 : 2]
        : 0x2b3440,
  );
}
export function cuaVao(t, cx, y1, R, { rong = 6, cao = 19, sang = true } = {}) {
  const c = Math.round(cx);
  hop(t, c - rong - 1, y1 - cao - 1, c + rong, y1, (x, y) =>
    y === y1 - cao - 1 || x === c - rong - 1 ? R[4] : R[0],
  );
  hop(t, c - rong, y1 - cao, c + rong - 1, y1, (x, y) => {
    if (sang && Math.abs(x + 0.5 - c) < rong - 3)
      return DEN[y > y1 - 4 ? 3 : y < y1 - cao + 5 ? 1 : 2];
    return R[(x - c + 40) % 3 === 0 ? 1 : 2];
  });
}
/** Đèn treo: `V` là [vỏ tối, vỏ sáng, lòng sáng]. */
export function den(t, x, y, V = [0xb0302c, 0xf0705a, 0xfff0a8]) {
  t.px(x, y, MUC);
  t.px(x, y + 1, DONG[3]);
  hop(t, x - 2, y + 2, x + 2, y + 6, (a, b) =>
    Math.abs(a - x) === 2 && (b === y + 2 || b === y + 6)
      ? null
      : a === x || a === x - 1
        ? V[2]
        : a < x
          ? V[1]
          : V[0],
  );
  t.px(x, y + 7, DONG[2]);
}

export const SAN = {
  /** Xóm chài sương: gỗ bạc màu, mái rạ xám rêu, phên tre. */
  am_suong: {
    MAI: [0x3a4440, 0x59655c, 0x7b8674, 0xa0a78e, 0xc6c8ac],
    GO: [0x2e2c2e, 0x4e4a48, 0x746c64, 0x9c9284, 0xc4baa6],
    VACH: [0x6e6852, 0x948b6c, 0xb8ad88, 0xd6cca4],
    DEN: [0x2c7c8a, 0x5cc0c8, 0xe0fff4],
    vach: "phen",
    lop: "rom",
  },
  /** Bến Vong Xuyên: gỗ tàu đen tím, mái ván xanh rỉ đồng. */
  trieu_khu: {
    MAI: [0x16282e, 0x254850, 0x3a6c70, 0x5c9490, 0x92c0b0],
    GO: [0x201a28, 0x3a3044, 0x5a4a60, 0x80697c, 0xaa909c],
    VACH: [0x2c2434, 0x483a4e, 0x685468, 0x8a7084],
    DEN: [0x3c6c30, 0x84c850, 0xf0ffb8],
    vach: "dung",
    lop: "van",
  },
};
/** Nhà sàn trên cọc: gầm thoáng thấy nước tối, sàn hiên có lan can, thang giữa. `do`: "luoi" lưới phơi | "ca" dây cá khô. */
export function nhaSan(vung, { rong = 4, do: treo = "ca", hat = 1 } = {}) {
  const K = SAN[vung];
  const w = rong * O;
  const caoMai = 24 + rong * 2;
  const t = to(w + 14, caoMai + 52);
  const cx = t.w / 2;
  const day = t.h - 2;
  const san = day - 13;
  const nua = w / 2 - 1;
  // gầm: bóng tối, cọc xiên chéo
  hop(t, cx - nua + 2, san + 3, cx + nua - 3, day - 3, (x, y) =>
    y > day - 5 && bam(x >> 2, y) > 0.55 ? 0x35586a : 0x18222c,
  );
  const coc = Math.max(3, Math.round(w / 15));
  for (let i = 0; i <= coc; i++) {
    const x = Math.round(cx - nua + (i * (2 * nua - 3)) / coc);
    hop(t, x, san + 2, x + 2, day, (a, y) =>
      y > day - 3 ? tron(K.GO[1], 0x3c6c50, 0.5) : K.GO[a === x ? 3 : a === x + 1 ? 2 : 0],
    );
  }
  // vách lùi vào sau hiên
  const [a, b] = [Math.round(cx - nua + 5), Math.round(cx + nua - 6)];
  const y0 = san - 25;
  const chat = VACH[K.vach](K.VACH);
  hop(t, a, y0, b, san - 1, (x, y) => (y < y0 + 5 ? tron(chat(x, y), MUC, 0.55) : chat(x, y)));
  for (const x of [a, b - 1, Math.round(cx) - 10, Math.round(cx) + 8])
    hop(t, x, y0, x + 1, san - 1, (p) => K.GO[p === x ? 3 : 1]);
  cuaVao(t, cx, san - 1, K.GO, { cao: 18 });
  const ws = Math.min(11, Math.round(nua - 20));
  if (ws >= 6) for (const x of [Math.round((a + cx - 10) / 2 - ws / 2) + 1, Math.round((b + cx + 9) / 2 - ws / 2) + 1]) cuaSo(t, x, y0 + 8, ws, 8, K.GO, bam(x, hat) > 0.25); // prettier-ignore
  // sàn + lan can hai bên thang
  hop(t, cx - nua - 2, san, cx + nua + 1, san + 2, (x, y) =>
    y === san ? K.GO[4] : x % 9 === 0 ? K.GO[0] : K.GO[y === san + 1 ? 2 : 1],
  );
  for (const [p, q] of [
    [Math.round(cx - nua - 1), Math.round(cx) - 10],
    [Math.round(cx) + 9, Math.round(cx + nua)],
  ]) {
    // prettier-ignore
    for (let x = p; x <= q; x += 5) hop(t, x, san - 7, x, san - 1, K.GO[2]);
    hop(t, p, san - 8, q, san - 7, (_x, y) => K.GO[y === san - 8 ? 4 : 1]);
    hop(t, p, san - 4, q, san - 4, K.GO[2]);
  }
  // thang
  hop(t, cx - 7, san, cx + 6, day, (x, y) =>
    x < cx - 5 || x > cx + 4
      ? K.GO[x < cx ? 3 : 1]
      : (y - san) % 4 === 0
        ? K.GO[4]
        : (y - san) % 4 === 1
          ? K.GO[2]
          : MUC,
  );
  // mái: đua rộng, hai đòn bắt chéo trên nóc
  const yMai = y0 + 4;
  const hinh = { cx, nua: nua + 5, noc: nua * 0.6, yNoc: yMai - caoMai, yMai, mu: 1.15, venh: 2 };
  for (const h of [-1, 1]) {
    const x = cx + h * hinh.noc;
    t.net([[x - h * 5, hinh.yNoc + 6], [x + h * 4, hinh.yNoc - 6]], K.GO[3]); // prettier-ignore
    t.net([[x - h * 4, hinh.yNoc + 6], [x + h * 5, hinh.yNoc - 6]], K.GO[1]); // prettier-ignore
    t.net([[x + h * 4, hinh.yNoc + 4], [x - h * 4, hinh.yNoc - 6]], K.GO[2]); // prettier-ignore
  }
  mai(t, hinh, K.lop === "rom" ? rom(K.MAI) : van(K.MAI));
  hop(
    t,
    cx - hinh.noc - 2,
    hinh.yNoc - 2,
    cx + hinh.noc + 1,
    hinh.yNoc + 1,
    (x, y) => K.GO[(x + 90) % 8 < 2 ? 0 : hinh.yNoc + 1 - y + 1],
  );
  // rêu bám
  for (let i = 0; i < rong * 5; i++) {
    const x = Math.round(cx + (bam(i, hat, 1) - 0.5) * nua * 1.7);
    const y = Math.round(yMai - 3 - bam(i, hat, 2) * caoMai * 0.7);
    if (t.dac(x, y) && t.dac(x + 2, y)) hop(t, x, y, x + 2, y, tron(K.MAI[2], 0x6f9a54, 0.55));
  }
  // cá treo dưới diềm, hoặc lưới vắt qua lan can (không che cửa sổ)
  const tr = Math.round(cx + nua + 2);
  if (treo === "ca")
    for (let i = 0; i < 2; i++) {
      const x = tr - i * 5;
      hop(t, x, yMai - 1, x, yMai + 1, K.GO[1]);
      hop(t, x - 1, yMai + 2, x, yMai + 7, (p, y) =>
        y === yMai + 7 ? 0x6c8490 : p < x ? 0xd4e0e0 : 0x9cb0b8,
      );
      t.px(x + 1, yMai + 8, 0x9cb0b8);
      t.px(x - 2, yMai + 8, 0x9cb0b8);
    }
  else
    for (let y = 0; y < 17; y++)
      for (let x = 0; x < 15; x++) {
        const v = 15 - Math.abs(x - 7) * 0.7;
        if (y < v && ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0))
          t.px(tr - 17 + x, san - 8 + y, y % 8 === 0 ? 0xf0d890 : 0xc8bc98);
      }
  den(t, Math.round(cx - nua + 1), yMai, K.DEN);
  return vien(t, MUC);
}

/** Thuyền neo làm quán (Bến Vong Xuyên): mui cong, quầy nhỏ, đèn xanh. Dài `rong` ô, nằm trên nước, chặn hết thân. */
export function thuyenQuan({ rong = 5 } = {}) {
  const K = SAN.trieu_khu;
  const w = rong * O;
  const t = to(w + 6, 58);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2;
  // thân thuyền cong, mạn sáng
  for (let x = Math.ceil(cx - nua); x < cx + nua; x++) {
    const u = Math.abs(x + 0.5 - cx) / nua;
    const tren = day - 13 - u ** 3 * 9;
    const duoi = day + 0.5 - u ** 4 * 14;
    for (let y = Math.round(tren); y <= duoi; y++) {
      const d = y - Math.round(tren);
      t.px(
        x,
        y,
        d === 0
          ? K.GO[4]
          : d === 1
            ? K.GO[3]
            : d === 5 || d === 9
              ? K.GO[0]
              : y > duoi - 2
                ? 0x2c4a54
                : K.GO[d < 5 ? 2 : 1],
      );
    }
  }
  // khoang quán: vách sau, quầy, hũ
  const [a, b] = [Math.round(cx - nua * 0.55), Math.round(cx + nua * 0.55)];
  hop(t, a, day - 34, b, day - 14, (x, y) =>
    tron(VACH.dung(K.VACH)(x, y), DEN[1], y > day - 28 ? 0.35 : 0.1),
  );
  for (let x = a + 5, i = 0; x < b - 4; x += 7, i++) {
    hop(
      t,
      x,
      day - 24,
      x + 3,
      day - 19,
      (p) =>
        [
          [0x8a4a30, 0xc87848],
          [0x3c7488, 0x7cb8c0],
          [0x8a7a3c, 0xd8c070],
        ][i % 3][p < x + 2 ? 1 : 0],
    );
    hop(t, x + 1, day - 25, x + 2, day - 25, 0xe8d8b0);
  }
  hop(t, a - 2, day - 19, b + 2, day - 13, (x, y) =>
    y === day - 19 ? K.GO[4] : (x - a + 60) % 6 === 0 ? K.GO[0] : K.GO[2],
  );
  for (const x of [a - 1, b]) hop(t, x, day - 38, x + 1, day - 13, (p) => K.GO[p === x ? 3 : 1]);
  // mui vòm bằng cót
  mai(
    t,
    { cx, nua: nua * 0.68, noc: nua * 0.12, yNoc: day - 52, yMai: day - 33, mu: 0.45, venh: 0 },
    (dx, v, con, mep, x, y) =>
      con < 0
        ? null
        : con < 1
          ? K.GO[0]
          : (x + 90) % 11 === 0
            ? K.GO[3]
            : chon(
                K.MAI,
                ((x + (y >> 1)) % 2 ? 2.6 : 1.8) - (dx > 0 ? 0.6 : 0) + (v < 0.2 ? 0.8 : 0),
              ),
  );
  den(t, a + 1, day - 32, K.DEN);
  den(t, b - 1, day - 32, K.DEN);
  return vien(t, MUC);
}

const TUNG = [0x2e2420, 0x54402f, 0x7c5c40, 0xa67f56, 0xcfa878];
/** Nhà gỗ tròn lưng núi (Hàn Vân): bệ đá kè, mái ván dốc phủ tuyết, ống khói, củi xếp bên vách. */
export function nhaTuyet({ rong = 4, hat = 1 } = {}) {
  const w = rong * O;
  const caoMai = 30 + rong * 2;
  const t = to(w + 20, caoMai + 46);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  // bệ đá kè
  hop(t, cx - nua, day - 9, cx + nua - 1, day, (x, y) => {
    const h = Math.floor((day - y) / 5);
    const o = x + h * 5 + Math.floor(bam(h, 3) * 4);
    if ((day - y) % 5 === 4 || o % 9 === 0) return DA[0];
    return DA[bam(Math.floor(o / 9), h, hat) > 0.55 ? 3 : 2];
  });
  const san = day - 10;
  const [a, b] = [Math.round(cx - nua + 3), Math.round(cx + nua - 4)];
  const y0 = san - 23;
  const go = VACH.tron(TUNG);
  hop(t, a, y0, b, san, (x, y) => (y < y0 + 6 ? tron(go(x, y - y0), MUC, 0.45) : go(x, y - y0)));
  // đầu gỗ tròn ló ở hai góc
  for (const x of [a - 2, b])
    for (let y = y0 + 2; y < san; y += 5)
      hop(t, x, y - 2, x + 2, y + 1, (p, q) =>
        p === x + 1 && q > y - 2 && q < y + 1 ? TUNG[4] : TUNG[2],
      );
  cuaVao(t, cx, san, TUNG, { cao: 17 });
  for (const s of [-1, 1]) {
    const x = Math.round(cx + s * (nua * 0.5 + 5)) - 4;
    if (Math.abs(x + 4 - cx) > 13) cuaSo(t, x, y0 + 8, 9, 8, TUNG, true);
    if (Math.abs(x + 4 - cx) > 13) hop(t, x - 2, y0 + 17, x + 10, y0 + 17, TUYET[3]);
  }
  // bậc đá
  for (let i = 0; i < 3; i++)
    hop(t, cx - 8 - i, day - 8 + i * 3, cx + 7 + i, day - 6 + i * 3, (_x, y) =>
      y === day - 8 + i * 3 ? TUYET[2] : DA[1 + (y % 2)],
    );
  // mái cong góc hất như nhà dưới xuôi, nóc có đòn gỗ phủ tuyết hai đầu vểnh
  const yMai = y0 + 5;
  const h0 = { cx, nua: nua + 6, noc: nua * 0.5, yNoc: yMai - caoMai, yMai, mu: 1.7, venh: 7 };
  mai(t, h0, phuTuyet(van([0x352a28, 0x574540, 0x7a6256, 0x9c8270, 0xbca48c])));
  bangNhu(t, cx, nua * 0.8, yMai + 1, hat);
  hop(t, cx - h0.noc - 2, h0.yNoc - 3, cx + h0.noc + 1, h0.yNoc + 1, (_x, y) =>
    y < h0.yNoc - 1 ? TUYET[3] : TUNG[y === h0.yNoc - 1 ? 3 : 1],
  );
  for (const h of [-1, 1]) {
    for (const [r, mau] of [[0, TUNG[3]], [1, TUNG[1]]]) t.net([[cx + h * (h0.noc + 1), h0.yNoc + r - 1], [cx + h * (h0.noc + 5), h0.yNoc + r - 4], [cx + h * (h0.noc + 6), h0.yNoc + r - 7]], mau); // prettier-ignore
    t.net([[cx + h * (h0.nua - 1), yMai - h0.venh], [cx + h * (h0.nua + 1), yMai - h0.venh - 3]], TUYET[3]); // prettier-ignore
    den(t, Math.round(cx + h * 11 - (h < 0 ? 1 : 0)), yMai + 1);
  }
  // củi xếp
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4 - j; i++) {
      const [x, y] = [Math.round(cx - nua) + 1 + i * 4 + j * 2, day - 3 - j * 3];
      hop(t, x, y, x + 3, y + 3, (p, q) =>
        (p === x || p === x + 3) && (q === y || q === y + 3)
          ? null
          : p === x + 1 && q === y + 1
            ? TUNG[4]
            : p === x + 3 || q === y + 3
              ? TUNG[1]
              : TUNG[3],
      );
    }
  return vien(t, 0x1c2430);
}

const DA_THU = [0x33302e, 0x55504a, 0x7c7468, 0xa59a86, 0xcfc3a8];
const SON = [0x5a1f1c, 0x8c3428, 0xb8543a];
/** Lều da của trại cản gió (Hắc Phong): vòm thấp ghì dây và đá, dải hoa văn quanh chân mái, cửa vén sáng lửa. */
export function leuDa({ rong = 4, hat = 1 } = {}) {
  const w = rong * O;
  const cao = 34 + rong * 4;
  const t = to(w + 12, cao + 14);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 3;
  const vai = day - 21;
  // dây ghì + đá chặn
  for (const h of [-1, 1])
    for (const [p, q] of [
      [0.72, 5],
      [0.4, -1],
    ]) {
      // prettier-ignore
      t.net([[cx + h * nua * p, vai - 6], [cx + h * (nua + q), day - 2]], 0x8a7858); // prettier-ignore
    }
  // thân
  for (let y = vai; y <= day; y++)
    for (let x = Math.ceil(cx - nua); x < cx + nua; x++) {
      const u = (x + 0.5 - cx) / nua;
      const o = Math.floor((u + 1) * rong * 1.6);
      const p = ((u + 1) * rong * 1.6) % 1;
      if (Math.abs(u) > 1 - ((y - vai) / 21) ** 6 * 0.02) continue;
      let m = 2.4 - (u + 0.35) ** 2 * 1.6 + (bam(o, 3, hat) - 0.5) * 0.8;
      if (p < 0.08) m = 0.4;
      if (y > day - 3) m -= 1;
      t.px(x, y, y - vai < 3 ? tron(chon(DA_THU, m), MUC, 0.5) : chon(DA_THU, m));
    }
  // mái vòm
  mai(
    t,
    { cx, nua: nua + 3, noc: 5, yNoc: 9, yMai: vai + 2, mu: 0.62, venh: 0 },
    (dx, v, con, mep, x) => {
      if (con < 0) return null;
      const u = dx / (dx + (dx < 0 ? -mep : mep) || 1); // 0 giữa .. 1 mép
      const g = u * (dx < 0 ? -1 : 1) * 4.2;
      const p = ((g % 1) + 1) % 1;
      if (con < 1) return DA_THU[0];
      if (con < 7)
        return con < 2 || con > 5.4
          ? DONG[1]
          : (x + 100 + Math.floor(con)) % 8 < 4
            ? SON[2]
            : SON[1];
      if (p < 0.05 + 0.6 / (mep + Math.abs(dx))) return DA_THU[1];
      return chon(
        DA_THU,
        3.1 - (g + 1.2) ** 2 * 0.16 - v * 0.4 + (bam(x >> 1, Math.floor(con / 3), hat) - 0.5) * 0.7,
      );
    },
  );
  // vành khói + cột chéo
  hop(t, cx - 5, 7, cx + 4, 9, (_x, y) => TUNG[y === 7 ? 3 : 1]);
  for (const h of [-1, 1]) t.net([[cx + h * 3, 9], [cx - h * 4, 2]], TUNG[h < 0 ? 3 : 2]); // prettier-ignore
  // cửa vén
  t.da([[cx - 7, day + 1], [cx - 5, vai + 3], [cx + 5, vai + 3], [cx + 7, day + 1]], (x, y) => DEN[y > day - 6 ? 3 : y < vai + 7 ? 0 : Math.abs(x + 0.5 - cx) < 3 ? 2 : 1]); // prettier-ignore
  for (const h of [-1, 1]) t.da([[cx + h * 10, day + 1], [cx + h * 6, vai + 3], [cx + h * 3, vai + 3], [cx + h * 6, day - 7], [cx + h * 7, day + 1]], (x) => SON[(x & 1) + (h < 0 ? 1 : 0)]); // prettier-ignore
  for (const h of [-1, 1])
    t.khoi([[cx + h * (nua + 1.5), day - 2, 3]], (_x, _y, s) => chon(DA, s * 4), { day: 2 });
  return vien(t, MUC);
}
/** Nhà ván thấp trại cản gió (Hắc Phong): mái dốc một phía chằng đòn và đá, vách ván dày, cửa sổ nhỏ. */
export function nhaVan({ rong = 5, hat = 1 } = {}) {
  const w = rong * O;
  const t = to(w + 14, 66);
  const cx = t.w / 2;
  const day = t.h - 2;
  const nua = w / 2 - 1;
  const R = [0x2c2522, 0x4c3e36, 0x6e5a4a, 0x927a62, 0xb8a084];
  const [a, b] = [Math.round(cx - nua), Math.round(cx + nua - 1)];
  const y0 = day - 27;
  const g = VACH.dung(R);
  hop(t, a, y0, b, day, (x, y) =>
    y > day - 3 ? DA[x % 7 === 0 ? 0 : 2] : y < y0 + 7 ? tron(g(x, y), MUC, 0.5) : g(x, y),
  );
  for (const y of [y0 + 12, day - 6]) hop(t, a, y, b, y + 1, (_x, q) => R[q === y ? 4 : 1]);
  cuaVao(t, cx - nua * 0.35, day - 2, R, { cao: 18 });
  cuaSo(t, Math.round(cx + nua * 0.3), y0 + 9, 10, 7, R, true);
  // chống vách
  t.net([[b + 1, day - 18], [b + 5, day]], R[3]); // prettier-ignore
  t.net([[b, day - 18], [b + 4, day]], R[1]); // prettier-ignore
  const yMai = y0 + 5;
  mai(t, { cx, nua: nua + 5, noc: nua + 1, yNoc: yMai - 29, yMai, mu: 1, venh: 0 }, van(R, 9, 7));
  hop(t, cx - nua - 2, yMai - 31, cx + nua + 1, yMai - 29, (_x, y) => R[y === yMai - 31 ? 4 : 1]);
  // đòn chằng + đá đè mái
  for (const y of [yMai - 21, yMai - 7]) {
    hop(t, cx - nua - 3, y, cx + nua + 2, y + 1, (_x, q) => TUNG[q === y ? 4 : 1]);
    for (let i = 0; i < rong; i++) {
      const x = cx - nua + 8 + i * ((2 * nua - 12) / (rong - 1)) + (bam(i, y, hat) - 0.5) * 4;
      t.khoi([[x, y - 1.5, 3.1, x + 2, y - 1, 2.6]], (_x, _y, s) => chon(DA, s * 4), { day: 2 });
    }
  }
  return vien(t, MUC);
}
/** Rào cọc nhọn của trại cản gió, dài `n` ô, ghép liền nhau. */
export function raoCoc(n = 1) {
  const t = to(n * O, 34);
  for (let x = 0; x < t.w; x++) {
    const [i, p] = [(x >> 3) % 2, x % 8];
    const dinh = 2 + i * 2 + Math.abs(p - 3.5);
    for (let y = Math.ceil(dinh); y < t.h - 1; y++)
      t.px(
        x,
        y,
        p === 0 || p === 7
          ? MUC
          : chon(
              TUNG,
              [0, 2.6, 3.4, 3, 2.2, 1.6, 0.9][p] + (y < dinh + 3 ? 1 : 0) - (y > t.h - 6 ? 1 : 0),
            ),
      );
  }
  for (const y of [13, 24])
    hop(t, 0, y, t.w - 1, y + 2, (x, q) =>
      (x % 8 === 3 || x % 8 === 4) && q === y + 1
        ? DONG[2]
        : TUNG[q === y ? 4 : q === y + 1 ? 2 : 0],
    );
  hop(t, 0, t.h - 1, t.w - 1, t.h - 1, MUC);
  return t;
}
