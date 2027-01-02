// Kịch bản của khung XEM TRƯỚC CHIÊU (#3875, QUYET_DINH_M3 mục 150.3): hàm THUẦN từ dữ liệu chiêu + tờ hình ra "lúc t thì vẽ khung nào, ở đâu". Không DOM, không Phaser.
// Chỗ đặt, tỉ lệ, nhịp khung lấy từ CHÍNH các hàm của game (`planHuCast`, `planHuBolt`, `planHuPersist`, `planHuChain`), nên hình và tầm ở đây là hình và tầm trong trận.
//
// Cảnh: người dùng đứng ở (0, 0) nhìn sang phải, một con quái đứng yên phía trước. Một vòng = nghỉ, vận (nếu có), ra chiêu, nghỉ.
import type { SkillDef } from "@tien-gioi/shared";
import { huBoltAt, planHuBolt, type HuBoltState } from "./gfx/fx/hu-bolt";
import { planHuChain } from "./gfx/fx/hu-chain";
import { HU_FRAME_MS, planHuCast } from "./gfx/fx/hu-fx";
import {
  huPersistAlpha,
  huPersistFrame,
  huPersistLifeEnd,
  isHuPersist,
  planHuPersist,
} from "./gfx/fx/hu-persist";
import type { HuSheetInfo } from "./gfx/fx/hu-store";

/** Đứng yên trước khi ra chiêu, và sau khi hình tan, để mắt kịp thấy một vòng bắt đầu lại. */
export const NGHI_TRUOC_MS = 350;
export const NGHI_SAU_MS = 550;
/** Vật bền (vùng, hào quang, tượng) trong game sống tới 12 giây: ở đây rút còn chừng này, nhưng luôn đủ hai nhịp tác dụng. */
export const VAT_BEN_MS = 2600;
/** Bẫy chờ tối đa chừng này rồi nổ. */
const BAY_CHO_MS = 1200;
/** Người lao tới nơi trong chừng này. */
const LAO_MS = 160;
/** Số sát thương hiện trễ hơn lúc hình mở ra chừng này (hình cần một, hai khung để lan tới quái). */
const TRE_TRUNG_MS = 120;
/** Chiêu không có tầm (hộ thể, bộ pháp): quái đứng ngoài, cách chừng này. */
const QUAI_XA = 90;

/** Chiêu như `SKILL_BY_ID` trả về, chỉ các trường cảnh này đọc. */
export type ChieuXem = Pick<
  SkillDef,
  | "id"
  | "shape"
  | "element"
  | "range"
  | "reach"
  | "mult"
  | "speed"
  | "windupMs"
  | "durationMs"
  | "tickMs"
  | "armMs"
>;

/** Một hình cần vẽ: khung `k` của tờ, điểm neo đặt ở (x, y). */
export interface HinhVe {
  k: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
  xoay: number;
  sx: number;
  sy: number;
  mo: number;
  /** Nằm trên mặt đất: vẽ dưới người và quái. */
  duoi: boolean;
}

export interface Canh {
  /** Một vòng (ms). */
  vong: number;
  /** Lúc chiêu đáp (sau khi vận). */
  dap: number;
  /** Chỗ quái đứng. */
  quai: { x: number; y: number };
  /** Những lúc quái trúng đòn. */
  trung: readonly number[];
  hinh: (t: number) => HinhVe[];
  /** Chỗ người dùng đứng lúc `t` (chỉ khác 0 với chiêu lao). */
  nguoiX: (t: number) => number;
}

/** Tầm trong tin `fx cast`, như `fxRange` ở `server/src/systems/cast.ts` (test canh). */
export function tamHinh(d: Pick<SkillDef, "shape" | "range" | "reach">): number {
  if (d.shape === "ground") return (d.reach ?? 0) + d.range;
  return d.shape === "dash" ? (d.reach ?? 0) : d.range;
}

/** Khoảng cách đặt quái: chỗ hình thật sự tới được. */
function choQuai(d: ChieuXem): number {
  if (d.mult <= 0 || d.range <= 0) return Math.max(QUAI_XA, (d.reach ?? 0) + 40);
  switch (d.shape) {
    case "ground":
    case "zone":
    case "trap":
      return Math.max(30, d.reach ?? 0);
    case "totem":
      return (d.reach ?? 0) + Math.min(90, d.range * 0.6);
    case "aura":
      return Math.max(44, d.range * 0.9); // ngoài thân người, trong vòng
    case "dash":
      return Math.max(40, (d.reach ?? 0) * 0.6);
    case "bolt":
    case "chain":
      return Math.min(190, d.range * 0.8);
    default:
      return Math.max(30, d.range * 0.65);
  }
}

/** Dựng cảnh, hoặc `undefined` khi tờ không khớp chiêu (nơi gọi hiện chữ thay hình). */
export function dungCanh(d: ChieuXem, info: HuSheetInfo): Canh | undefined {
  const dap = NGHI_TRUOC_MS + Math.max(0, d.windupMs ?? 0);
  const quai = { x: Math.round(choQuai(d)), y: 0 };
  const coDon = d.mult > 0;
  const canh = (dai: number, trung: number[], hinh: (r: number) => HinhVe[]): Canh => ({
    vong: dap + dai + NGHI_SAU_MS,
    dap,
    quai,
    trung: coDon ? trung.map((t) => dap + t) : [],
    hinh: (t) => (t >= dap && t < dap + dai ? hinh(t - dap) : []),
    nguoiX: (t) =>
      d.shape === "dash" ? (d.reach ?? 0) * Math.min(1, Math.max(0, (t - dap) / LAO_MS)) : 0,
  });

  if (d.shape === "bolt") {
    const speed = Math.max(1, d.speed ?? 300);
    const p = planHuBolt(info, { x: 0, y: 0, angle: 0, speed, ms: (quai.x / speed) * 1000 }, false);
    if (!p) return tiaThay(d, info, canh);
    const st: HuBoltState = { phase: "fly", x: 0, y: 0, frame: 0 };
    return canh(p.totalMs, [p.flyMs], (r) => {
      huBoltAt(p, r, st);
      const s = st.phase === "fly" ? p.scale : p.hitScale;
      return [hinh(st.frame, st.x, st.y, p.originX, p.originY, 0, s, s)];
    });
  }

  if (d.shape === "chain") {
    const p = planHuChain({ info, pts: [{ x: 0, y: 0 }, quai], half: false });
    const g = p?.segs[0];
    if (!p || !g) return undefined;
    return canh(p.totalMs, [TRE_TRUNG_MS * 2], (r) => [
      hinh(khung(r, p.frames), g.x, g.y, p.originX, p.originY, g.rotation, g.scaleX, g.scaleY),
    ]);
  }

  if (isHuPersist(d.shape)) {
    const p = planHuPersist({ info, kind: d.shape, r: d.range, half: false });
    if (!p) return undefined;
    const nhip = Math.max(400, d.tickMs ?? 800);
    const bay = d.shape === "trap";
    const no = Math.min(BAY_CHO_MS, Math.max(400, d.armMs ?? 400));
    const ms = bay
      ? no + 4000
      : Math.min(Math.max(nhip, d.durationMs ?? nhip), Math.max(VAT_BEN_MS, nhip * 2 + 200));
    const end = bay ? { at: no, why: "pop" as const } : null;
    const trung: number[] = bay ? [no + TRE_TRUNG_MS] : [];
    if (!bay) for (let t = nhip; t <= ms; t += nhip) trung.push(t);
    const x = d.shape === "aura" ? 0 : (d.reach ?? 0);
    const duoi = d.shape === "zone" || bay;
    return canh(huPersistLifeEnd(p, ms, end), trung, (r) => [
      {
        ...hinh(huPersistFrame(p, r, ms, end), x, 0, p.originX, p.originY, 0, p.scale, p.scale),
        mo: huPersistAlpha(p, ms, r, end),
        duoi,
      },
    ]);
  }

  return tiaThay(d, info, canh);
}

const khung = (r: number, n: number) => Math.min(n - 1, Math.floor(r / HU_FRAME_MS));

function hinh(
  k: number,
  x: number,
  y: number,
  ox: number,
  oy: number,
  xoay: number,
  sx: number,
  sy: number,
): HinhVe {
  return { k, x, y, ox, oy, xoay, sx, sy, mo: 1, duoi: false };
}

/** Hình tức thời. Đạn không có khung bay riêng (phi kiếm tám liên) cũng đi đường này, như một luồng thẳng. */
function tiaThay(
  d: ChieuXem,
  info: HuSheetInfo,
  canh: (dai: number, trung: number[], hinh: (r: number) => HinhVe[]) => Canh,
): Canh | undefined {
  const p = planHuCast({
    info,
    shape: d.shape === "bolt" ? "line" : d.shape,
    x: 0,
    y: 0,
    angle: 0,
    range: tamHinh(d),
    reach: d.reach,
    half: false,
  });
  if (!p) return undefined;
  return canh(p.durationMs, [TRE_TRUNG_MS], (r) => [
    {
      ...hinh(khung(r, p.frames), p.x, p.y, p.originX, p.originY, p.rotation, p.scale, p.scale * p.dep), // prettier-ignore
      duoi: d.shape === "ground",
    },
  ]);
}

export interface Hop {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Người (đứng ở gốc, khung 40x52) và quái 40x40 chiếm chừng này quanh chỗ đứng. */
const NUA_THAN = 24;
const CAO_THAN = 60;
const DUOI_CHAN = 14;
export const TI_LE_KHUNG = 16 / 9;
/** Cảnh không rộng hơn chừng này: khung trên điện thoại khoảng 360 px, rộng hơn nữa thì người và quái quá nhỏ. */
export const RONG_TOI_DA = 380;

/**
 * Vùng nhìn tỉ lệ 16:9, số nguyên: ôm trọn người, quái và mọi khung hình của chiêu. Chiêu rộng quá `RONG_TOI_DA` thì rìa hình tràn ra ngoài,
 * nhưng người và quái luôn nằm trọn trong khung.
 */
export function vungNhin(c: Canh, info: HuSheetInfo): Hop {
  let [x0, x1, y0, y1] = [-NUA_THAN, c.quai.x + NUA_THAN, -CAO_THAN, DUOI_CHAN];
  let xa = x1; // mép phải xa nhất mà người hoặc quái chạm tới
  for (let t = c.dap; t < c.vong; t += HU_FRAME_MS / 2) {
    xa = Math.max(xa, c.nguoiX(t) + NUA_THAN);
    x1 = Math.max(x1, xa);
    for (const v of c.hinh(t)) {
      // hộp của phần CÓ hình (bảng cắt), không phải cả khung trống
      const [, , w, h, dx, dy] = info.cat?.o[v.k] ?? [0, 0, info.w, info.h, 0, 0];
      const [cos, sin] = [Math.cos(v.xoay), Math.sin(v.xoay)];
      for (const px of [dx, dx + w])
        for (const py of [dy, dy + h]) {
          const a = (px - v.ox * info.w) * v.sx;
          const b = (py - v.oy * info.h) * v.sy;
          x0 = Math.min(x0, v.x + a * cos - b * sin);
          x1 = Math.max(x1, v.x + a * cos - b * sin);
          y0 = Math.min(y0, v.y + a * sin + b * cos);
          y1 = Math.max(y1, v.y + a * sin + b * cos);
        }
    }
  }
  const le = 6;
  const can = Math.max(x1 - x0 + 2 * le, (y1 - y0 + 2 * le) * TI_LE_KHUNG, 200);
  const w = Math.ceil(Math.min(can, Math.max(RONG_TOI_DA, xa + NUA_THAN + 2 * le)));
  const h = Math.ceil(w / TI_LE_KHUNG);
  // giữa hình chiêu, nhưng không đẩy người hay quái ra ngoài khung
  const giu = (giua: number, dau: number, cuoi: number, dai: number) =>
    Math.floor(Math.min(dau - le, Math.max(cuoi + le - dai, giua - dai / 2)));
  return {
    x: giu((x0 + x1) / 2, -NUA_THAN, xa, w),
    y: giu((y0 + y1) / 2, -CAO_THAN, DUOI_CHAN, h),
    w,
    h,
  };
}

/** Lúc đẹp nhất để đứng yên (giảm chuyển động): giữa đoạn có hình, và sau khi đã trúng. */
export function lucDungYen(c: Canh): number {
  const cuoi = c.vong - NGHI_SAU_MS;
  const giua = c.dap + (cuoi - c.dap) * 0.45;
  return Math.min(cuoi - 1, Math.max(giua, (c.trung[0] ?? 0) + 60));
}
