// Lối đi và sân theo vùng cho khu dân cư (QUYET_DINH_M3 mục 114): cầu ván, bậc thềm, sân đài. Tất cả NẰM SÁT ĐẤT, người đi lên được, vẽ dưới mọi hình đứng.
// Nửa cỡ: 1 điểm = 2 px, một ô = 16 điểm. Phần đi được là `n` x `m` ô tính từ mép TRÊN của khung (`LE` điểm chừa cho cọc, viền), phần thừa ở dưới là mặt đứng.
import { bam } from "../canh-quan/net.mjs";
import { DONG, MUC, to } from "../ky-canh/do-tran.mjs";
import { hop } from "../ky-canh/net-chung.mjs";

const O = 16;
/** Lề trái, phải và trên của khung (điểm). */
export const LE = 4;
/** Mặt đứng dưới mép nam của cầu, sân (điểm). */
export const DAY = 8;
const TUYET = [0xa9bfd6, 0xcddcea, 0xe8f1f8, 0xffffff];

/** Gỗ của cầu ván. */
export const CAU = {
  am_suong: [0x2e2c2e, 0x4e4a48, 0x746c64, 0x9c9284, 0xc4baa6],
  trieu_khu: [0x201a28, 0x3a3044, 0x5a4a60, 0x80697c, 0xaa909c],
  u_hon_dien: [0x241c28, 0x40323e, 0x5e4a54, 0x826a6c, 0xb0988c],
  lac_ha: [0x3a2018, 0x5c3524, 0x855034, 0xad7446, 0xd3a068],
};
/** Đá của bậc thềm và sân. */
export const THEM = {
  han_van: [0x424850, 0x666e78, 0x8a939c, 0xaeb8be, 0xd4dce0],
  lang_hoang: [0x3a4048, 0x565e68, 0x757e88, 0x98a0a6, 0xc2c8c8],
  thien_mon_ha: [0x4c6c90, 0x7ca0c0, 0xaccce0, 0xd4e8f2, 0xffffff],
  kiem_trach: [0x34404a, 0x50606c, 0x70828c, 0x94a4aa, 0xc0ccce],
};

/**
 * Cầu ván `n` x `m` ô. `doc` = đi theo hướng bắc nam (ván nằm ngang), ngược lại ván dựng dọc. Ván lệch màu, vài tấm nứt hoặc hụt một đầu;
 * cọc đóng hai bên mép theo hướng đi.
 */
export function cauVan(vung, n, m, { doc = false } = {}) {
  const R = CAU[vung];
  const w = n * O;
  const h = m * O;
  const t = to(w + LE * 2, h + LE + DAY);
  hop(t, LE, LE, LE + w - 1, LE + h - 1, (X, Y) => {
    const [x, y] = [X - LE, Y - LE];
    const [doi, ngang, dai] = doc ? [y, x, w] : [x, y, h];
    const i = Math.floor(doi / 5);
    if (doi % 5 === 4) return R[0];
    // tấm hụt một đầu, chỉ lấn 2 điểm nên vẫn bước được
    const hut = bam(i, 7, n) > 0.82 ? 2 : 0;
    if (ngang < hut) return null;
    if (ngang === hut + 3 || ngang === dai - 4) return doi % 5 === 2 ? R[0] : R[2]; // đầu đinh
    if (bam(i, 3, m) > 0.86 && Math.abs(ngang - dai / 2 - (doi % 5)) < 1) return R[0]; // vết nứt
    const sang = bam(i, 1, 5);
    return R[(doi % 5 === 0 ? 1 : 0) + (sang > 0.75 ? 3 : sang < 0.2 ? 1 : 2)];
  });
  // mặt đứng mép nam và cọc
  hop(t, LE, LE + h, LE + w - 1, LE + h + 2, (_x, y) => R[y === LE + h ? 1 : 0]);
  const coc = (x, y, cao) => {
    hop(t, x - 2, y - cao, x + 1, y, (a, b) =>
      b === y - cao ? R[4] : R[a === x - 2 ? 3 : a === x + 1 ? 0 : 2],
    );
  };
  if (doc)
    for (let y = LE + 10; y <= LE + h; y += 2 * O) {
      coc(2, y, 9);
      coc(LE + w + 2, y, 9);
    }
  else
    for (let x = LE + 6; x < LE + w; x += 2 * O) {
      coc(x, LE + 3, 6);
      coc(x, t.h - 1, 7);
    }
  return t;
}

/** Bậc thềm đi lên phía bắc, rộng `n` ô, sâu `m` ô: mỗi ô hai bậc, hai bên có má thềm. */
export function bacThem(vung, n, m) {
  const R = THEM[vung];
  const w = n * O;
  const h = m * O;
  const t = to(w + LE * 2, h + LE + 2);
  const tuyet = vung === "han_van";
  hop(t, LE, LE, LE + w - 1, LE + h - 1, (X, Y) => {
    const [x, y] = [X - LE, Y - LE];
    const bac = y >> 3;
    const p = y % 8;
    if (p > 4) return R[p === 5 ? 1 : 0]; // cổ bậc: mặt đứng tối hẳn
    if (p === 4) return R[4]; // mép bậc bắt sáng
    if (p === 0) return R[2]; // bóng của bậc trên
    if ((x + (bac % 2) * 12) % 24 === 0) return R[1];
    // tuyết đọng hai đầu bậc, giữa bị giẫm sạch
    if (tuyet) {
      const d = Math.min(x, w - 1 - x) - bam(x >> 2, bac, 2) * 5;
      if (d < w * 0.16) return TUYET[p === 0 ? 0 : p < 3 ? 2 : 3];
    }
    return R[bam((x + (bac % 2) * 12) >> 3, bac, 6) > 0.7 ? 2 : 3];
  });
  for (const x of [0, LE + w])
    hop(t, x, 0, x + LE - 1, t.h - 1, (a, y) => {
      if (y > t.h - 6) return R[y === t.h - 5 ? 0 : 1];
      if (tuyet && a > x && a < x + LE - 1) return TUYET[bam(a, y >> 2, 4) > 0.7 ? 1 : 3];
      return R[a === x ? 4 : a === x + LE - 1 ? 1 : 3];
    });
  if (vung === "thien_mon_ha")
    // vân mây vàng trên má thềm
    for (const x of [1, LE + w + 1])
      for (let y = 4; y < t.h - 8; y += 8) {
        hop(t, x, y, x + 1, y, DONG[3]);
        t.px(x + 1, y + 1, DONG[2]);
      }
  return t;
}

/** Nét khắc thẳng dày 2 điểm. */
const net = (ve, x0, y0, x1, y1) => {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let i = 0; i <= n; i++) ve(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
};

/** Sân đài `n` x `m` ô, thấp một bậc: võ trường (Lang Hoang), đài luận kiếm (Kiếm Trạch), sân băng (Thiên Môn Hạ), sân tuyết (Hàn Vân). */
export function sanDai(vung, n, m) {
  const R = THEM[vung];
  const w = n * O;
  const h = m * O;
  const t = to(w + LE * 2, h + LE + DAY);
  const [cx, cy] = [LE + w / 2, LE + h / 2];
  const vat = 7; // góc vát
  const trongSan = (x, y, lui = 0) => {
    const a = Math.min(x - LE, LE + w - 1 - x) - lui;
    const b = Math.min(y - LE, LE + h - 1 - y) - lui;
    return a >= 0 && b >= 0 && a + b >= vat;
  };
  hop(t, LE, LE, LE + w - 1, LE + h - 1, (x, y) => {
    if (!trongSan(x, y)) return null;
    if (!trongSan(x, y, 1)) return R[y < cy ? 4 : 1];
    if (!trongSan(x, y, 6)) return (x + y) % 16 === 0 ? R[1] : R[3]; // viền đá
    if (!trongSan(x, y, 7)) return R[0];
    if (vung === "lang_hoang") {
      // cát nện, dấu chân xéo
      const s = bam(x >> 1, y >> 1, 11);
      return s > 0.94 ? 0xa68a5e : s < 0.08 ? 0xcab080 : s < 0.5 ? 0xba9f6f : 0xc0a474;
    }
    if (vung === "han_van") {
      // tuyết dồn từ mép vào, giữa sân quét sạch; bờ tuyết lượn theo sóng chậm
      const g = Math.atan2((y - cy) / h, (x - cx) / w);
      const d = Math.max(Math.abs(x - cx) / (w / 2), Math.abs(y - cy) / (h / 2));
      const bo = 0.72 + Math.sin(g * 5 + 1) * 0.07 + Math.sin(g * 11) * 0.04;
      if (d > bo)
        return TUYET[d < bo + 0.03 ? 0 : d < bo + 0.08 ? 1 : bam(x >> 2, y >> 1, 3) > 0.85 ? 1 : 2];
    }
    if (x % 16 === 0 || y % 16 === 0) return R[1];
    const s = bam(x >> 4, y >> 4, 13);
    return R[s > 0.66 ? 3 : 2];
  });
  // mặt đứng theo mép nam đã vát
  for (let x = LE; x < LE + w; x++) {
    let y = LE + h - 1;
    while (y > cy && !t.dac(x, y)) y--;
    hop(t, x, y + 1, x, y + 6, (_a, b) =>
      b === y + 6 ? MUC : R[(x + (b > y + 3 ? 6 : 0)) % 12 === 0 || b === y + 1 ? 0 : 1],
    );
  }
  const r = Math.min(w, h) / 2 - 12;
  const khac = (dam, sang) => (x, y) => {
    const [a, b] = [Math.round(x), Math.round(y)];
    if (!trongSan(a, b, 8)) return;
    t.px(a, b, dam);
    if (trongSan(a, b + 1, 8)) t.px(a, b + 1, sang);
  };
  if (vung === "lang_hoang") {
    // vạch vôi vòng tỉ thí và hai vạch đứng thế
    const v = khac(0xe8dcc0, 0xd0bc94);
    for (let a = 0; a < 360; a += 2)
      if (a % 24 < 18)
        v(cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r);
    for (const d of [-1, 1]) net(v, cx + d * r * 0.4, cy - 5, cx + d * r * 0.4, cy + 5);
  } else if (vung === "kiem_trach") {
    // vòng tròn và thanh kiếm khắc chìm, mũi quay về bắc
    const v = khac(R[0], R[4]);
    for (let a = 0; a < 360; a += 1)
      v(cx + Math.cos((a * Math.PI) / 180) * r, cy + Math.sin((a * Math.PI) / 180) * r);
    // lưỡi cẩn đá sáng có sống giữa, chắn tay và chuôi cẩn đồng
    const [d, g] = [Math.round(r * 0.86), Math.round(r * 0.3)];
    for (let k = -d; k <= g; k++) {
      const b = Math.min(4, Math.floor((k + d) / 2));
      hop(t, cx - b - 1, cy + k, cx + b, cy + k, (x) =>
        x === cx - b - 1 || x === cx + b ? R[0] : x === cx || x === cx - 1 ? R[2] : R[4],
      );
    }
    const c = Math.round(r * 0.34);
    hop(
      t,
      cx - c,
      cy + g,
      cx + c - 1,
      cy + g + 4,
      (_x, y) => DONG[y === cy + g ? 4 : y === cy + g + 4 ? 0 : 2],
    );
    hop(
      t,
      cx - 2,
      cy + g + 5,
      cx + 1,
      cy + d,
      (x, y) => DONG[(y - cy) % 4 === 0 ? 0 : x < cx ? 3 : 1],
    );
  } else if (vung === "thien_mon_ha") {
    // hoa tuyết sáu cánh dát vàng
    const v = khac(DONG[2], DONG[4]);
    for (let i = 0; i < 6; i++) {
      const g = (i * Math.PI) / 3 - Math.PI / 2;
      const [c, s] = [Math.cos(g), Math.sin(g)];
      net(v, cx, cy, cx + c * r, cy + s * r);
      for (const e of [-0.6, 0.6])
        net(
          v,
          cx + c * r * 0.6,
          cy + s * r * 0.6,
          cx + c * r * 0.6 + Math.cos(g + e) * r * 0.3,
          cy + s * r * 0.6 + Math.sin(g + e) * r * 0.3,
        );
    }
  }
  return t;
}

/** Đá của lối lát cũ trước cổng phụ: viền tối, khuất, mặt, sáng; `phu` = tuyết hoặc rêu bám. */
export const LOI_CU = {
  hac_phong: { da: [0x2c3434, 0x465050, 0x667070, 0x868e8a], phu: [0x3e5a3a, 0x587848] },
  uy_van: { da: [0x38302e, 0x5a504c, 0x80746c, 0xa2968a], phu: [0x4a6a3c, 0x6a8c4c] },
  han_van: { da: [0x4a5460, 0x6c7684, 0x909aa6, 0xb2bcc6], phu: [0xcddcea, 0xf4f9fc] },
  lang_hoang: { da: [0x4a4640, 0x6c665c, 0x928a7c, 0xb4ac9a], phu: [0x8c7c3c, 0xaa9a50] },
};
/** Cạnh của một cụm phiến (ô). */
export const CUM = 2;

/**
 * Một cụm `n` phiến đá (1-5) của lối lát cũ trong khung 2 x 2 ô: phiến méo, chìm gần hết vào đất, hở nền giữa các phiến.
 * `hat` đổi cách xếp và dáng phiến.
 */
export function loiCu(vung, n, hat) {
  const { da, phu: P } = LOI_CU[vung];
  const w = CUM * O;
  const t = to(w, w);
  // tâm phiến: năm chỗ so le, bỏ bớt từ cuối khi lối thưa dần
  const CHO = [
    [9, 8],
    [22, 22],
    [23, 7],
    [8, 22],
    [16, 15],
  ];
  const quay = Math.floor(bam(hat, 1, 3) * 4);
  for (let i = 0; i < n; i++) {
    let [cx, cy] = CHO[i];
    if (quay & 1) cx = w - 1 - cx;
    if (quay & 2) cy = w - 1 - cy;
    cx += Math.round(bam(hat, i, 5) * 4 - 2);
    cy += Math.round(bam(hat, i, 7) * 4 - 2);
    const nho = i === 4 ? 0.5 : 1;
    const rx = (6.2 + bam(hat, i, 11) * 1.8) * nho;
    const ry = (5 + bam(hat, i, 13) * 1.4) * nho;
    const lech = bam(hat, i, 17) * 6.28;
    const trong = (x, y) => {
      const [a, b] = [(x - cx) / rx, (y - cy) / ry];
      const g = Math.atan2(b, a);
      // giữa elip và chữ nhật, mép sứt theo góc
      const d = (Math.abs(a) ** 3 + Math.abs(b) ** 3) ** (1 / 3);
      return d < 1 + Math.sin(g * 3 + lech) * 0.1 + Math.sin(g * 5 + lech * 2) * 0.06;
    };
    for (let y = 1; y < w - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        if (!trong(x, y)) continue;
        if (!trong(x, y + 1)) t.px(x, y, da[0]);
        else if (!trong(x + 1, y) || !trong(x, y + 2)) t.px(x, y, da[1]);
        else if (!trong(x, y - 1) || !trong(x - 1, y)) t.px(x, y, da[3]);
        else t.px(x, y, bam(x >> 1, y, hat + i) > 0.84 ? da[1] : da[2]);
      }
    // tuyết / rêu bám một góc phiến
    const [px, py] = [cx + Math.cos(lech) * rx * 0.8, cy - Math.abs(Math.sin(lech)) * ry * 0.7];
    for (let y = 1; y < w - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const d = Math.hypot((x - px) / 3.4, (y - py) / 2) + bam(x, y, hat) * 0.4;
        if (d < 1.1 && trong(x, y)) t.px(x, y, P[d < 0.7 ? 1 : 0]);
      }
  }
  return t;
}
