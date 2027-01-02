/**
 * Đường LAO của quái (mục 139, mẫu VQ-09): bụi, gió, vết cào ghép từ bốn mảnh nhỏ nên nhẹ và co theo quãng lao thật. Phần THUẦN; cách xếp phải y hệt `xepLao` của bản vẽ đã duyệt
 * (`scripts/vat-the/don-quai-2.mjs`, test canh). Máy chủ không gửi tin "bắt đầu lao": quái nhảy thẳng tới cuối đường rồi báo `mslash`, nên client lấy chỗ quái ĐANG HIỆN làm điểm xuất phát.
 */
import { PLAYER_RADIUS } from "@tien-gioi/shared";
import type { MeleeArt } from "./mon-fx-art";

export interface ChargePiece {
  w: number;
  h: number;
  ax: number;
  ay: number;
  count: number;
}
export type PieceId =
  | "bui_to"
  | "bui_nho"
  | "gio"
  | "cao"
  | "vet"
  | "dap"
  | "luot"
  | "lua"
  | "ranh"
  | "nuoc"
  | "mui"
  | "nen"
  | "da"
  | "u"
  | "mo"
  | "duoi"
  | "troi"
  | "song"
  | "gai"
  | "bang"
  | "xoay"
  | "cay"
  | "tia"
  | "giao"
  | "vong";
export const CHARGE_PIECES: Readonly<Record<PieceId, ChargePiece>> = {
  bui_to: { w: 32, h: 30, ax: 17, ay: 17, count: 8 },
  bui_nho: { w: 20, h: 22, ax: 11, ay: 13, count: 8 },
  gio: { w: 122, h: 42, ax: 119, ay: 21, count: 1 },
  cao: { w: 26, h: 9, ax: 1, ay: 4, count: 1 },
  // hổ vồ: vệt vuốt, chỗ đáp
  vet: { w: 88, h: 48, ax: 83, ay: 34, count: 1 },
  dap: { w: 43, h: 28, ax: 22, ay: 16, count: 4 },
  // hồ lướt: nét chữ chi, lửa hồn
  luot: { w: 93, h: 15, ax: 86, ay: 8, count: 1 },
  lua: { w: 19, h: 29, ax: 9, ay: 23, count: 6 },
  // mãng trườn: rãnh, nước bắn, mũi nước
  ranh: { w: 40, h: 21, ax: 0, ay: 14, count: 1 },
  nuoc: { w: 46, h: 28, ax: 23, ay: 23, count: 6 },
  mui: { w: 53, h: 40, ax: 47, ay: 20, count: 1 },
  // gấu dậm: hố chân, đá hất, tường đất trước đầu
  nen: { w: 45, h: 28, ax: 25, ay: 14, count: 1 },
  da: { w: 48, h: 38, ax: 23, ay: 31, count: 6 },
  u: { w: 41, h: 47, ax: 39, ay: 24, count: 1 },
  // hạt chui cát: mô cát, ngòi đuôi, cú trồi lên
  mo: { w: 32, h: 34, ax: 16, ay: 29, count: 6 },
  duoi: { w: 29, h: 34, ax: 14, ay: 29, count: 1 },
  troi: { w: 55, h: 44, ax: 28, ay: 35, count: 5 },
  // giao cưỡi sóng: ngọn sóng, gai băng, vạt đất đóng băng
  song: { w: 61, h: 43, ax: 46, ay: 39, count: 1 },
  gai: { w: 35, h: 27, ax: 17, ay: 25, count: 6 },
  bang: { w: 50, h: 22, ax: 25, ay: 11, count: 1 },
  // quy xoay mai: dải nước quấn quanh mai
  xoay: { w: 103, h: 47, ax: 52, ay: 25, count: 3 },
  // binh tướng: rãnh đao cày, tia lửa, mũi giáo
  cay: { w: 54, h: 15, ax: 4, ay: 7, count: 1 },
  tia: { w: 34, h: 30, ax: 26, ay: 25, count: 5 },
  giao: { w: 100, h: 36, ax: 76, ay: 18, count: 1 },
  // vượn: vành chấn động chỗ nện xuống
  vong: { w: 48, h: 21, ax: 24, ay: 10, count: 2 },
};
/** Mảnh nặng hoặc phụ, bậc Thấp bỏ. */
export const HIGH_ONLY: readonly PieceId[] = ["bui_to", "dap", "nuoc", "da", "troi", "gai", "tia"];
/** Mảnh đi CÙNG thân: bám chỗ con quái đang được vẽ (hình trôi theo sau đầu sóng), nằm trước nó bấy nhiêu px. */
export const WITH_BODY: Readonly<Partial<Record<PieceId, number>>> = {
  xoay: 0,
  song: 14,
  giao: 18,
};
/** Quãng lao dài nhất của máy chủ (`CHARGE_LEN`, test canh) và quãng ngắn nhất còn đáng vẽ: dưới mức này là bước đánh gần. */
export const CHARGE_MAX = 280;
export const CHARGE_MIN = 60;
/** Hết hình sau bấy nhiêu ms. */
export const CHARGE_MS = 600;
/** Nhiều nhất bấy nhiêu mảnh một lúc cho một đường lao. */
export const CHARGE_PIECE_MAX = 32;

export type ChargeStyle =
  "soi" | "ho" | "cao" | "man" | "gau" | "hat" | "giao" | "quy" | "binh" | "vuon";
export interface ChargeStyleDef {
  kinds: readonly string[];
  /** Hệ có màu riêng, theo thứ tự hàng khung trong các tờ `tinted` (và tờ táp của sói) */
  elements: readonly string[];
  /** Mảnh -> tên tệp tờ hình */
  sheets: Readonly<Partial<Record<PieceId, string>>>;
  tinted: readonly PieceId[];
}
const BUI = { bui_to: "vq-09-bui-to", bui_nho: "vq-09-bui-nho" };
/** Kiểu lao của từng họ quái THƯỜNG (mục 139, #3779). Loài ghi tay vì gói client không có `behavior`; test đối chiếu với máy chủ. */
export const CHARGE_STYLES: Readonly<Record<ChargeStyle, ChargeStyleDef>> = {
  // Sói (và ngạ quỷ, cũng cắn) chạy thẳng: bụi, gió, vết cào
  soi: {
    kinds: ["lang", "da_lang", "han_lang", "huyet_nguyet_lang", "nga_quy"],
    elements: ["none", "thuy", "hoa"],
    sheets: { ...BUI, gio: "vq-09-gio", cao: "vq-09-cao" },
    tinted: ["gio"],
  },
  // Hổ vồ: bật lên rồi bổ xuống
  ho: {
    kinds: ["ho", "ho_au", "ho_van", "ho_liet_vuong", "bach_van_thieu_ho"],
    elements: ["none", "kim"],
    sheets: { ...BUI, vet: "lao-ho-vet", dap: "lao-ho-dap" },
    tinted: ["vet"],
  },
  // Hồ (và nịch hồn) lướt chữ chi, lửa hồn bùng sau lưng
  cao: {
    kinds: ["ngan_ho", "nhi_vi_linh_ho", "nich_hon"],
    elements: ["moc", "hoa", "am"],
    sheets: { luot: "lao-cao-luot", lua: "lao-cao-lua" },
    tinted: ["luot", "lua"],
  },
  // Mãng trườn uốn sóng, nước bắn hai bên
  man: {
    kinds: ["thanh_lan_mang"],
    elements: ["thuy"],
    sheets: { ranh: "lao-man-ranh", nuoc: "lao-man-nuoc", mui: "lao-man-mui" },
    tinted: ["nuoc", "mui"],
  },
  // Gấu (và tượng ấn đá) dậm từng bước nứt đất, ủi đất đá trước đầu
  gau: {
    kinds: ["hung_au", "hung_non", "hung_u_lanh", "co_an_linh"],
    elements: ["tho", "bang", "kim"],
    sheets: { ...BUI, nen: "lao-gau-nen", da: "lao-gau-da", u: "lao-gau-u" },
    tinted: ["da", "u"],
  },
  // Hạt chui xuống cát, chỉ thò ngòi đuôi, trồi lên ở cuối đường; cát và nọc một màu cho mọi loài
  hat: {
    kinds: ["sa_hat", "me_hat_ve", "huyet_vi_hat", "thien_doc_hat", "tan_anh_hat"],
    elements: ["tho", "am"],
    sheets: { mo: "lao-hat-mo", duoi: "lao-hat-duoi", troi: "lao-hat-troi" },
    tinted: [],
  },
  // Giao cưỡi ngọn sóng, đất đóng băng và mọc gai sau lưng
  giao: {
    kinds: ["han_giao_au", "huyen_bang_giao", "tan_anh_giao"],
    elements: ["bang"],
    sheets: { song: "lao-giao-song", gai: "lao-giao-gai", bang: "lao-giao-bang" },
    tinted: ["song", "gai", "bang"],
  },
  // Quy rụt vào mai, xoay tròn mà trượt; nước bắn mượn tờ của mãng (cùng hệ)
  quy: {
    kinds: ["boi_son_quy"],
    elements: ["thuy"],
    sheets: { xoay: "lao-quy-xoay", nuoc: "lao-man-nuoc" },
    tinted: ["xoay", "nuoc"],
  },
  // Binh tướng kéo đao toé lửa, mũi giáo lao trước thân
  binh: {
    kinds: ["luyen_huyet_de_tu", "am_binh", "am_tuong", "tan_anh_am_binh", "co_chien_khoi_binh"],
    elements: ["kim", "hoa", "am"],
    sheets: { cay: "lao-binh-cay", tia: "lao-binh-tia", giao: "lao-binh-giao" },
    tinted: ["cay", "giao", "tia"],
  },
  // Vượn nhảy từng chặng, mỗi lần đáp nứt đất; hố mượn tờ của gấu (bộ nhớ Linh Viên Sơn sát trần)
  vuon: {
    kinds: ["da_vien", "vien_con"],
    elements: ["tho", "moc"],
    sheets: { nen: "lao-gau-nen", vong: "lao-vuon-vong", bui_nho: BUI.bui_nho },
    tinted: [],
  },
};
const STYLE_OF = new Map<string, ChargeStyle>();
for (const [style, d] of Object.entries(CHARGE_STYLES))
  for (const kind of d.kinds) STYLE_OF.set(kind, style as ChargeStyle);
/** Kiểu lao của loài; `undefined` = chưa có hình lao. */
export const chargeStyle = (kind: string | undefined): ChargeStyle | undefined =>
  kind === undefined ? undefined : STYLE_OF.get(kind);
/** Màu nhuộm bóng mờ theo hệ của loài. */
export const GHOST_TINT: Readonly<Record<string, number>> = { none: 0xffb090, thuy: 0xa0d0ff, hoa: 0xffb060, kim: 0xffe0a0, moc: 0xc8f0a0, tho: 0xf0d0a0, bang: 0xc0ecff, am: 0xd0a0ff }; // prettier-ignore
/** Hàm sói táp vào người TRÚNG cú lao: khuôn của tờ `vq-09`, neo là tâm người; bậc Thấp giữ ba khung. */
export const BITE_ART: MeleeArt = { w: 62, h: 76, ax: 33, ay: 39, count: 7, ms: 55, still: 1 };
export const BITE_ART_LOW: MeleeArt = { ...BITE_ART, pick: [0, 1, 5] };
/** Máy chủ báo sát thương ngay sau cú lao: trễ hơn bấy nhiêu ms thì là đòn khác. */
export const BITE_WAIT_MS = 120;
/** Nửa bề rộng đường lao + bán kính người, như máy chủ xét (test canh). */
export const CHARGE_REACH = 28 + PLAYER_RADIUS;

/** Điểm (`px`, `py`) có nằm sát đường lao không. */
export function onChargePath(p: ChargePath, px: number, py: number): boolean {
  const [dx, dy, c, s] = [px - p.x, py - p.y, Math.cos(p.angle), Math.sin(p.angle)];
  const t = Math.max(0, Math.min(p.len, dx * c + dy * s));
  return Math.hypot(dx - t * c, dy - t * s) <= CHARGE_REACH + 4; // 4 px: số trên đường truyền đã làm tròn
}

export interface ChargePath {
  x: number;
  y: number;
  angle: number;
  len: number;
}
/**
 * Đường lao từ chỗ quái đang hiện (`fx`, `fy`) tới chỗ máy chủ báo đòn (`x`, `y`, hướng `angle`); `null` khi chỉ là đòn gần, khi quái bị dời đi chỗ khác (không theo hướng đánh), hoặc số hỏng.
 */
export function chargePath(
  fx: number,
  fy: number,
  x: number,
  y: number,
  angle: number,
): ChargePath | null {
  const [dx, dy] = [x - fx, y - fy];
  const d = Math.hypot(dx, dy);
  if (!Number.isFinite(d + angle) || d < CHARGE_MIN || d > CHARGE_MAX * 1.25) return null;
  if ((dx * Math.cos(angle) + dy * Math.sin(angle)) / d < 0.9) return null;
  const len = Math.min(d, CHARGE_MAX);
  return { x: x - Math.cos(angle) * len, y: y - Math.sin(angle) * len, angle, len };
}

export interface PiecePlace {
  id: PieceId;
  frame: number;
  /** So với điểm xuất phát, trục x dọc đường lao, trục y vuông góc */
  x: number;
  y: number;
  alpha: number;
  /** Số cột bên trái phải che: gió không thò ra sau vạch xuất phát */
  crop: number;
  /** Góc so với đường lao */
  rot: number;
  /** Luôn đứng thẳng trên màn hình dù lao hướng nào (bụi, lửa, nước, hố trên mặt đất) */
  up: boolean;
  /** Co theo chiều dài */
  sx: number;
  /** Lật dọc; mảnh `up` thì soi gương khi lao sang trái */
  flip: boolean;
}
/** Băm tất định 0..1, cùng công thức với `bam` của bút vẽ. */
function bam(a: number, b: number): number {
  let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
const kep = (t: number): number => Math.min(1, Math.max(0, t));
/** Trơn bậc ba từ `a` tới `b`. */
const em = (a: number, b: number, t: number): number => {
  const u = kep((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
/** Nghịch đảo của `em(0, 1, t)`: mảnh tại `x` sinh ra đúng lúc đầu sóng đi qua. */
const nguoc = (v: number): number => 0.5 - Math.sin(Math.asin(1 - 2 * kep(v)) / 3);
/** Đầu sóng tới cuối đường sau bấy nhiêu nhịp 50 ms. */
const TOI = 3.2;
const GIO_MO = [0.7, 1, 1, 1, 0.6, 0.35];
/** Hồ: số đoạn chữ chi và độ lệch ngang. */
const DOAN = 4;
const LECH = 15;
function chi(q: number): number {
  const t = kep(q) * DOAN;
  const i = Math.min(DOAN - 1, Math.floor(t));
  const dinh = (j: number) => (j === 0 || j === DOAN ? 0 : j % 2 ? -LECH : LECH);
  return dinh(i) + (dinh(i + 1) - dinh(i)) * (t - i);
}
/** Mãng: bề dài một khúc uốn, quanh 40 px, chia vừa khít quãng lao. */
const nhipTruon = (len: number): number => len / Math.max(1, Math.round(len / 40));

/** Gấu: số bước dậm, mỗi bước quanh 70 px, bước cuối rơi đúng chỗ dừng. */
const soBuoc = (len: number): number => Math.max(1, Math.round(len / 70));
/** Vượn: số chặng nhảy, mỗi chặng quanh 95 px. */
const soNhay = (len: number): number => Math.max(1, Math.round(len / 95));

/** Độ lệch của THÂN quái khỏi đường thẳng ở chỗ `q` (0..1): `lift` lên trên màn hình, `side` vuông góc đường lao, `show` độ rõ (hạt chìm dưới cát). Bóng mờ đi theo đây. */
export function chargeBody(
  style: ChargeStyle,
  q: number,
  len: number,
): { lift: number; side: number; show?: number } {
  if (style === "ho") return { lift: 0.17 * len * Math.sin(Math.PI * kep(q)) ** 0.9, side: 0 };
  if (style === "cao") return { lift: 0, side: chi(q) };
  if (style === "man")
    return { lift: 0, side: -9 * Math.sin((q * len * Math.PI) / nhipTruon(len)) };
  if (style === "gau") return { lift: 12 * Math.abs(Math.sin(Math.PI * soBuoc(len) * q)), side: 0 };
  if (style === "vuon")
    return { lift: 28 * Math.abs(Math.sin(Math.PI * soNhay(len) * q)), side: 0 };
  if (style === "giao") return { lift: 0.09 * len * Math.abs(Math.sin(2 * Math.PI * q)), side: 0 };
  if (style === "hat") {
    const chim = Math.sin(Math.PI * kep(q));
    return { lift: -5 * chim, side: 0, show: 1 - 0.85 * kep(chim * 2) };
  }
  return { lift: 0, side: 0 };
}

/** Các mảnh cần vẽ sau `ms`, từ dưới lên; `[]` khi đã hết. Khớp từng số với `xepLao` / `xepLaoHo` của bản vẽ (test canh). */
export function chargePieces(ms: number, len: number, style: ChargeStyle = "soi"): PiecePlace[] {
  const k = ms / 50;
  const out: PiecePlace[] = [];
  if (k >= CHARGE_MS / 50) return out;
  const add = (id: PieceId, frame: number, x: number, y: number, o: Partial<PiecePlace> = {}) =>
    out.push({ id, frame, x, y, alpha: 1, crop: 0, rot: 0, up: false, sx: 1, flip: false, ...o });
  const head = em(0, TOI, k + 0.6) * len;
  /** Số nhịp từ lúc đầu sóng đi qua `x` */
  const age = (x: number) => k + 0.6 - TOI * nguoc(x / len);
  const up = { up: true };
  if (style === "ho") {
    if (k < 8)
      for (let i = 0; i < 5; i++)
        add(i % 2 ? "bui_to" : "bui_nho", Math.floor(k), -6 + i * 7, 6 + bam(i, 3) * 8 - 4, up);
    const t = k - TOI + 0.9;
    if (t >= 0) {
      if (t < 8)
        for (let i = 0; i < 6; i++)
          add(i % 2 ? "bui_nho" : "bui_to", Math.floor(t), len - 26 + i * 7, 7 + bam(i, 4) * 10 - 5, up); // prettier-ignore
      if (t < 6)
        add("dap", Math.min(3, Math.floor(t / 1.5)), len - 8, 4, { alpha: t < 5 ? 1 : 0.5 });
    }
    if (k >= 2 && k < 7) {
      const con = 1 - em(2, 3.8, k);
      const alpha = [0.75, 1, 0.9, 0.6, 0.3][Math.floor(k) - 2]!;
      add("vet", 0, len - 4 - 26 * con, -4 - 10 * con, { alpha });
    }
  } else if (style === "cao") {
    for (let i = 0; i < DOAN; i++) {
      const q = (i + 1) / DOAN;
      const t = age(q * len);
      if (t < 0 || t >= 4) continue;
      const [dx, dy] = [len / DOAN, chi(q) - chi(i / DOAN)];
      const alpha = [1, 0.85, 0.55, 0.3][Math.floor(t)]!;
      add("luot", 0, q * len, chi(q), { alpha, rot: Math.atan2(dy, dx), sx: Math.hypot(dx, dy) / 84 }); // prettier-ignore
    }
    const n = Math.max(3, Math.floor(len / 25));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * len;
      const t = (age(x) - 0.3) * 0.75;
      if (t >= 0 && t < 6) add("lua", Math.floor(t), x, chi(x / len) + (bam(i, 8) - 0.5) * 6, up);
    }
  } else if (style === "man") {
    const nhip = nhipTruon(len);
    for (let i = 0; i * nhip < len - 1; i++) {
      if (age((i + 1) * nhip) >= 0)
        add("ranh", 0, i * nhip, 0, { alpha: kep((12 - k) / 5), sx: nhip / 40, flip: i % 2 === 1 });
      const t = (age((i + 0.5) * nhip) - 0.2) * 0.8;
      if (t >= 0 && t < 6) add("nuoc", Math.floor(t), (i + 0.5) * nhip, i % 2 ? 9 : -9, up);
    }
    if (k < 5)
      add("mui", 0, Math.min(len, Math.max(44, head)), 0, { alpha: [0.8, 1, 1, 0.7, 0.35][Math.floor(k)]! }); // prettier-ignore
  } else if (style === "gau") {
    const n = soBuoc(len);
    for (let i = 1; i <= n; i++) {
      const x = (i / n) * len;
      const y = i === n ? 0 : i % 2 ? 7 : -7; // chân trái, chân phải
      const t = age(x);
      if (t < 0) continue;
      add("nen", 0, x - 4, y, { ...up, alpha: kep((12 - k) / 5) });
      if (t < 8) {
        add("bui_to", Math.floor(t), x - 15, y + 5, up);
        add("bui_nho", Math.floor(t), x + 3, y + 5, up);
      }
      if (t < 6) add("da", Math.floor(t), x - 4, y, up);
    }
    if (k < 5)
      add("u", 0, Math.min(len, Math.max(42, head)), 0, { alpha: [0.8, 1, 1, 0.7, 0.35][Math.floor(k)]! }); // prettier-ignore
  } else if (style === "giao") {
    const n = Math.max(2, Math.round(len / 36));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * len;
      if (age(x) >= 0)
        add("bang", 0, x + (bam(i, 134) - 0.5) * 12, 1, { ...up, alpha: kep((12 - k) / 5), sx: 0.75 + bam(i, 135) * 0.45, flip: i % 2 === 1 }); // prettier-ignore
    }
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * len;
      const t = (age(x) - 0.4) * 0.8;
      if (t >= 0 && t < 6) add("gai", Math.floor(t), x, i % 2 ? 12 : -10, { ...up, flip: true });
    }
    if (k < 5)
      add("song", 0, Math.max(30, Math.min(len, head)), 6, { ...up, alpha: [0.85, 1, 1, 0.7, 0.35][Math.floor(k)]!, flip: true }); // prettier-ignore
  } else if (style === "quy") {
    const n = Math.max(2, Math.round(len / 40));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * len;
      const t = (age(x) - 0.2) * 0.8;
      if (t >= 0 && t < 6) add("nuoc", Math.floor(t), x, i % 2 ? 13 : -9, up);
    }
    if (k < 8)
      add("xoay", Math.floor(k * 1.6) % 3, head, 3, {
        ...up,
        alpha: kep((8 - k) / 3),
      });
  } else if (style === "binh") {
    const n = Math.max(2, Math.round(len / 45));
    const nhip = len / n;
    for (let i = 0; i < n; i++) {
      const alpha = kep((8 + (4 * i) / n - k) / 4); // tan dần từ đầu đường
      if (alpha && age((i + 1) * nhip) >= 0)
        add("cay", 0, i * nhip, i % 2 ? 1 : -1, { alpha, sx: nhip / 45 });
      const x = (i + 0.6) * nhip;
      const t = age(x);
      if (t >= 0 && t < 5) add("tia", Math.floor(t), x, 1, { ...up, flip: true });
    }
    if (k < 5)
      add("giao", 0, Math.min(len, Math.max(50, head)), 0, { alpha: [0.85, 1, 1, 0.7, 0.35][Math.floor(k)]! }); // prettier-ignore
  } else if (style === "vuon") {
    const n = soNhay(len);
    for (let i = 1; i <= n; i++) {
      const x = (i / n) * len;
      const t = age(x) - 1; // thân tới sau đầu sóng chừng một nhịp: đáp rồi đất mới nứt
      if (t < 0) continue;
      add("nen", 0, x, 0, { ...up, alpha: kep((12 - k) / 5) });
      if (t < 4) add("vong", Math.floor(t / 2), x, 1, { ...up, alpha: t < 3 ? 1 : 0.5 });
      if (t < 8)
        for (const s of [-1, 1]) add("bui_nho", Math.floor(t), x - 3 + s * (7 + t * 0.85), 5, up);
    }
  } else if (style === "hat") {
    const n = Math.max(3, Math.round(len / 17));
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * (len - 6);
      if (bam(i, 95) < 0.2 && i < n - 2) continue; // vài quãng trống
      // phụt nhanh, xẹp chậm; càng xa con quái càng xẹp sớm nên ụn to dần về phía nó
      const t = age(x) * (2 - (1.2 * x) / len);
      const frame = t < 2 ? Math.floor(t) : Math.min(5, 2 + Math.floor((t - 2) / 2));
      if (t >= 0)
        add("mo", frame, x, (i % 2 ? 2.5 : -2.5) + 2, { ...up, alpha: kep((12 - k) / 3) });
    }
    const t = k - TOI + 0.9;
    if (t < 0.4) add("duoi", 0, Math.max(8, head), 2, { ...up, flip: true });
    if (t >= 0 && t < 7.5) add("troi", Math.floor(t / 1.5), len - 4, 3, up);
  } else {
    for (let j = 0; j < 7; j++) {
      const x = 10 + j * 38 + bam(j, 2) * 12;
      if (x + 24 <= head) add("cao", 0, x, j % 2 ? 15 : 5, { alpha: kep((12 - k) / 6) });
    }
    for (let i = 0; i < 24; i++) {
      const x = 12 + (i / 23) * (CHARGE_MAX - 30) + bam(i, 5) * 9;
      const t = k - (x / len) * 3.2;
      if (x > len - 6 || t < 0 || t >= 8) continue;
      const id = bam(i, 6) > 0.45 ? "bui_to" : "bui_nho";
      add(id, Math.floor(t), x - t, 9 + (bam(i, 7) - 0.45) * 18 - t * 0.7, up);
    }
    if (k < 6 && head > 20) {
      const x = Math.min(len - 8, head);
      add("gio", 0, x, -2, {
        alpha: GIO_MO[Math.floor(k)]!,
        crop: Math.max(0, CHARGE_PIECES.gio.ax - x),
      });
    }
  }
  return out;
}

/** Bóng mờ của chính con quái: `q` 0..1 là chỗ trên đường lao; `[]` khi đã tan. */
export function chargeGhosts(ms: number): { q: number; alpha: number }[] {
  const u = Math.min(1, ms / 190);
  const tan = 1 - Math.max(0, ms - 120) / 260;
  if (tan <= 0) return [];
  return [0, 1, 2, 3].map((i) => ({
    q: Math.max(0, u - (i + 1) * 0.17),
    alpha: (0.62 - i * 0.12) * tan,
  }));
}
