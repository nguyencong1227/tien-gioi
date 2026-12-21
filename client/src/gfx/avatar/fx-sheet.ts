// Bộ đọc VỆT CHIÊU BÁM NEO (mục 81 L4 / #2002; hình do Dev I làm ở #1829, hợp đồng chốt ở #2303 / #2316): đọc và KIỂM `docs/art/ngoai-hinh/fx/<cỡ>/<anim>.json`,
// tính ô cắt trong tờ PNG và chỗ đặt vệt so với khung thân, nhuộm ba sắc dải trắng sang màu hệ chiêu.
//
// Vệt là MỘT sprite riêng chồng lên thân (không phải lớp thân): một texture cho mỗi (cỡ, tư thế, hệ), dùng chung mọi người chơi cùng cỡ. Tệp này thuần số học,
// không đụng Phaser / DOM (như `anchors.ts` / `dye.ts`); việc tải tờ PNG, dựng texture và đặt sprite là lát nối sau.
//
// Tệp JSON đến từ gói hình tải lười (có thể mới hơn / cũ hơn client, hoặc hỏng giữa đường): KIỂM khắt khe phần VẼ vệt cần, DUNG THỨ phần chỉ là nhãn / phụ:
//  - bắt buộc: `phien_ban`, `anim`, `so_khung`, `huong_ve`, `khung_than`, `khung`, `le`, `sac`, và `co_vet` của từng ô `[anim][hướng][khung]`;
//  - `cung` (nhãn cách đặt: `mui_kiem` / `uoc_le` / `tay_trai` / `hai_tay`...) là chuỗi TỰ DO: giá trị lạ KHÔNG làm hỏng tệp (không `switch` cứng có `throw`);
//  - `mui_kiem` / `tay` (toạ độ KHUNG THÂN, cho tia lửa / hạt sau này) là TUỲ CHỌN: thiếu hoặc sai dạng thì bỏ RIÊNG điểm đó, vẫn vẽ vệt.
// Sai chỗ bắt buộc thì `parseFxSheet` trả `{ ok: false, error }` (KHÔNG ném lỗi): client bỏ vệt, đòn đánh vẫn ra như hôm nay.
// Khoá lấy từ JSON (tên hoạt ảnh, hướng) đi vào `Map` / `own`, không vào đối tượng thường: `"constructor"` / `"__proto__"` không thành lỗ hổng.
import { avatarAnimOf, bakedDirOf, type AvatarDir } from "@tien-gioi/shared";
import type { BakedDir } from "./anchors";
import type { Ramp, Rgb } from "./dye";

/** Phiên bản `<anim>.json` bộ đọc này hiểu. Tệp có `phien_ban` LỚN hơn (nghĩa trường đã đổi) bị từ chối. */
export const FX_SHEET_VERSION = 1;

type Pt = readonly [number, number];

/** Một ô `[hướng][khung]`. */
export interface FxCell {
  /** Khung này CÓ vệt không (`false`: ô trống, không cần vẽ sprite). */
  trail: boolean;
  /** Mũi kiếm đã vẽ (toạ độ KHUNG THÂN, px, có thể lẻ), nếu tệp ghi đúng. */
  tip?: Pt;
  /** Tâm quầng ở tay (chỉ `cast_raise` / `cast_channel`), nếu tệp ghi đúng. */
  hand?: Pt;
}

export interface FxSheet {
  version: number;
  /** Tên hoạt ảnh của thân (`slash`, `cast_thrust`...): vệt phát cùng nhịp với hoạt ảnh này. */
  anim: string;
  /** Số khung = số CỘT của tờ. */
  frameCount: number;
  /** Thứ tự HÀNG của tờ (`huong_ve`); `left` không có hàng riêng (lật `right`). */
  dirs: readonly BakedDir[];
  /** Cỡ khung thân, px (cùng cỡ ô nhân vật `40x52` / `48x64`). */
  body: { w: number; h: number };
  /** Cỡ MỘT ô của tờ, px: luôn `body + 2 * margin`. */
  cell: { w: number; h: number };
  /** Lề mỗi phía của ô vệt so với khung thân, px: ô vệt đặt lệch `(-margin.x, -margin.y)`. */
  margin: { x: number; y: number };
  /** Ba sắc QUY ƯỚC trong PNG (sáng, giữa, tối; dải trắng), để nhuộm (`fxTintMap`). */
  tints: readonly [Rgb, Rgb, Rgb];
  /** Nhãn cách đặt theo hướng (chuỗi tự do; hướng vắng nhãn thì không có mục). */
  arc: ReadonlyMap<BakedDir, string>;
  cells: ReadonlyMap<BakedDir, readonly FxCell[]>;
  /** Kích thước tờ PNG đúng như tệp mô tả, px (`frameCount * cell.w` x `dirs.length * cell.h`). */
  sheet: { w: number; h: number };
}

export type FxSheetResult = { ok: true; sheet: FxSheet } | { ok: false; error: string };

const MAX_SIDE = 512;
const MAX_FRAMES = 64;
const MAX_SHEET = 4096;
const ANIM_RE = /^[a-z][a-z0-9_]{0,23}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const BAKED: ReadonlySet<string> = new Set(["down", "up", "right"]);

class Bad extends Error {}
const fail = (msg: string): never => {
  throw new Bad(msg);
};

const isObj = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);
const own = (o: Record<string, unknown>, k: string): unknown =>
  Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
const int = (v: unknown, what: string, lo = 0, hi = MAX_SIDE): number => {
  if (typeof v !== "number" || !Number.isInteger(v) || v < lo || v > hi)
    fail(`${what}: cần số nguyên ${lo}..${hi}`);
  return v as number;
};
const intPair = (v: unknown, what: string, lo: number): Pt => {
  if (!Array.isArray(v) || v.length !== 2) return fail(`${what}: cần [x, y]`);
  return [int(v[0], `${what}.x`, lo), int(v[1], `${what}.y`, lo)];
};
const obj = (v: unknown, what: string): Record<string, unknown> =>
  isObj(v) ? v : (fail(`${what}: cần đối tượng`) as never);

/** Điểm TUỲ CHỌN (toạ độ khung thân, số thực hữu hạn): sai dạng -> `undefined`, KHÔNG làm hỏng tệp. */
function softPoint(v: unknown): Pt | undefined {
  if (!Array.isArray(v) || v.length !== 2) return undefined;
  const [x, y] = v as unknown[];
  if (typeof x !== "number" || typeof y !== "number") return undefined;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  if (Math.abs(x) > MAX_SIDE || Math.abs(y) > MAX_SIDE) return undefined;
  return [x, y];
}

function parse(raw: unknown): FxSheet {
  const a = obj(raw, "fx");
  const version = int(own(a, "phien_ban"), "phien_ban", 1, 1_000_000);
  if (version > FX_SHEET_VERSION)
    fail(`phien_ban ${version} mới hơn bản hiểu được (${FX_SHEET_VERSION})`);

  const anim = own(a, "anim");
  if (typeof anim !== "string" || !ANIM_RE.test(anim)) fail("anim: tên lạ");
  const animName = anim as string;
  const frameCount = int(own(a, "so_khung"), "so_khung", 1, MAX_FRAMES);
  // Hoạt ảnh của thân đã biết thì số khung PHẢI khớp (vệt phát cùng nhịp với thân: lệch là vẽ sai khung).
  const def = avatarAnimOf(animName);
  if (def !== undefined && (!def.directional || def.frames !== frameCount))
    fail(`so_khung: lệch bảng hoạt ảnh của thân (${def.frames})`);

  const dirsRaw = own(a, "huong_ve");
  if (!Array.isArray(dirsRaw) || dirsRaw.length === 0 || dirsRaw.length > BAKED.size)
    fail("huong_ve: cần danh sách hướng");
  const dirs: BakedDir[] = [];
  for (const d of dirsRaw as unknown[]) {
    if (typeof d !== "string" || !BAKED.has(d) || dirs.includes(d as BakedDir))
      fail("huong_ve: hướng lạ hoặc trùng");
    dirs.push(d as BakedDir);
  }

  const [bw, bh] = intPair(own(a, "khung_than"), "khung_than", 1);
  const [cw, ch] = intPair(own(a, "khung"), "khung", 1);
  const [mx, my] = intPair(own(a, "le"), "le", 0);
  // Lề đối xứng quanh khung thân là điều kiện CỨNG: hướng `left` lật cả ô quanh tâm, trùng lật khung thân chỉ khi lề hai phía bằng nhau.
  if (cw !== bw + 2 * mx || ch !== bh + 2 * my) fail("khung: không bằng khung_than + 2 * le");
  const sheetW = frameCount * cw;
  const sheetH = dirs.length * ch;
  if (sheetW > MAX_SHEET || sheetH > MAX_SHEET) fail("khung: tờ vượt cỡ cho phép");

  const sacRaw = own(a, "sac");
  if (!Array.isArray(sacRaw) || sacRaw.length !== 3) fail("sac: cần đúng ba sắc");
  const tints = (sacRaw as unknown[]).map((c): Rgb => {
    if (typeof c !== "string" || !HEX_RE.test(c)) return fail("sac: cần '#rrggbb'");
    return parseInt(c.slice(1), 16);
  });
  if (new Set(tints).size !== 3) fail("sac: ba sắc phải khác nhau");

  const arc = new Map<BakedDir, string>();
  const arcRaw = own(a, "cung");
  if (isObj(arcRaw))
    for (const d of dirs) {
      const label = own(arcRaw, d);
      if (typeof label === "string" && label.length > 0 && label.length <= 32) arc.set(d, label);
    }

  const perAnim = obj(own(a, animName), `ô của ${animName}`);
  const cells = new Map<BakedDir, FxCell[]>();
  for (const d of dirs) {
    const list = own(perAnim, d);
    if (!Array.isArray(list) || list.length !== frameCount)
      fail(`${animName}.${d}: cần đúng ${frameCount} ô`);
    cells.set(
      d,
      (list as unknown[]).map((c, i): FxCell => {
        const w = `${animName}.${d}[${i}]`;
        const o = obj(c, w);
        const trail = own(o, "co_vet");
        if (typeof trail !== "boolean") return fail(`${w}.co_vet: cần true / false`);
        const cell: FxCell = { trail };
        const tip = softPoint(own(o, "mui_kiem"));
        const hand = softPoint(own(o, "tay"));
        if (tip) cell.tip = tip;
        if (hand) cell.hand = hand;
        return cell;
      }),
    );
  }

  return {
    version,
    anim: animName,
    frameCount,
    dirs,
    body: { w: bw, h: bh },
    cell: { w: cw, h: ch },
    margin: { x: mx, y: my },
    tints: [tints[0]!, tints[1]!, tints[2]!],
    arc,
    cells,
    sheet: { w: sheetW, h: sheetH },
  };
}

/** Đọc và kiểm một `<anim>.json` (đối tượng đã `JSON.parse`). KHÔNG ném lỗi: sai thì `{ ok: false, error }`. */
export function parseFxSheet(raw: unknown): FxSheetResult {
  try {
    return { ok: true, sheet: parse(raw) };
  } catch (e) {
    if (e instanceof Bad) return { ok: false, error: e.message };
    throw e;
  }
}

/** Một lần vẽ vệt: cắt `(sx, sy, sw, sh)` từ tờ PNG, đặt ô tại `(ox, oy)` so với góc trên-trái khung thân, lật ngang nếu `flipX`. */
export interface FxDraw {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  ox: number;
  oy: number;
  flipX: boolean;
  /** Mũi kiếm / tâm quầng tay trong khung thân SAU khi lật (hướng `left`), nếu tệp ghi. */
  tip?: Pt;
  hand?: Pt;
}

/**
 * Chỗ vẽ vệt của khung `frame` hướng `dir`; `null` nếu KHÔNG có gì để vẽ (khung / hướng ngoài tờ, khung không có vệt, số khung không nguyên).
 * `left` dùng hàng của `right`, lật ngang quanh tâm ô (đúng như thân: `tx = fw - 1 - fx` nên điểm liên tục `x` thành `fw - x`); lề đối xứng nên tâm ô
 * trùng tâm khung thân.
 */
export function fxDrawOf(sheet: FxSheet, dir: AvatarDir, frame: number): FxDraw | null {
  if (!Number.isInteger(frame) || frame < 0 || frame >= sheet.frameCount) return null;
  const baked = bakedDirOf(dir);
  const row = sheet.dirs.indexOf(baked.dir);
  if (row < 0) return null;
  const cell = sheet.cells.get(baked.dir)?.[frame];
  if (!cell || !cell.trail) return null;
  const mirror = (p: Pt | undefined): Pt | undefined =>
    p === undefined ? undefined : baked.flip ? [sheet.body.w - p[0], p[1]] : p;
  const out: FxDraw = {
    sx: frame * sheet.cell.w,
    sy: row * sheet.cell.h,
    sw: sheet.cell.w,
    sh: sheet.cell.h,
    ox: -sheet.margin.x,
    oy: -sheet.margin.y,
    flipX: baked.flip,
  };
  const tip = mirror(cell.tip);
  const hand = mirror(cell.hand);
  if (tip) out.tip = tip;
  if (hand) out.hand = hand;
  return out;
}

/**
 * Bảng đổi ba sắc QUY ƯỚC của vệt -> ba sắc đầu của dải màu hệ (`rampOf` của màu gốc hệ: sáng, gốc, tối; sắc mực viền thứ tư KHÔNG dùng: vệt không viền).
 * Chính xác từng màu như `dyeLookup` của thân, không theo khoảng cách màu.
 */
export function fxTintMap(tints: readonly [Rgb, Rgb, Rgb], ramp: Ramp): ReadonlyMap<Rgb, Rgb> {
  const m = new Map<Rgb, Rgb>();
  for (let i = 0; i < 3; i++) m.set(tints[i]!, ramp[i]! & 0xffffff);
  return m;
}

/**
 * Nhuộm TẠI CHỖ `data` (RGBA): điểm ảnh ĐẶC mang đúng một trong ba sắc quy ước thì đổi sang sắc hệ; điểm trong suốt / bán trong suốt / màu lạ giữ nguyên
 * (alpha KHÔNG bao giờ bị đổi). Trả số điểm ảnh đã đổi.
 */
export function recolorFx(
  data: Uint8ClampedArray | Uint8Array,
  tints: readonly [Rgb, Rgb, Rgb],
  ramp: Ramp,
): number {
  const map = fxTintMap(tints, ramp);
  let changed = 0;
  for (let i = 0; i + 3 < data.length; i += 4) {
    if (data[i + 3] !== 255) continue;
    const to = map.get((data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!);
    if (to === undefined) continue;
    data[i] = to >> 16;
    data[i + 1] = (to >> 8) & 255;
    data[i + 2] = to & 255;
    changed++;
  }
  return changed;
}
