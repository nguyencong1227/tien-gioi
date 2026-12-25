// Bảng neo của lớp nhân vật (mục 81, L2): đọc và KIỂM `anchors.json` do Dev I sinh (`docs/art/NGOAI_HINH_LOP.md` mục 3) thành kiểu có tên tiếng Anh cho bộ ghép.
//
// Tệp JSON đến từ gói hình tải lười (có thể mới hơn / cũ hơn client, hoặc hỏng giữa đường): mọi thứ kiểm KHÁC HẲN tin tưởng. Sai chỗ nào thì
// `parseAnchors` trả `{ ok: false, error }` (KHÔNG ném lỗi) và client giữ bản dựng sẵn của nhân vật, không để người chơi thấy nhân vật trống.
// Khoá lấy từ JSON (tên hoạt ảnh, hướng) đi vào `Map`, không vào đối tượng thường: `"constructor"` / `"__proto__"` không thành lỗ hổng.
import type { AvatarDir } from "@tien-gioi/shared";
import { bakedRowOf8, type BakedRow8, type Dir8 } from "./dir8";

/**
 * Phiên bản `anchors.json` bộ ghép này hiểu. Tệp có `phien_ban` LỚN hơn (bảng màu quy ước / `rampOf` / nghĩa trường neo đã đổi) bị từ chối.
 * 2 (QUYET_DINH_M3 mục 108.3): thêm ba trường TÙY CHỌN mỗi khung (`doi`, `huong`, `lech_vet`) cho động tác ra chiêu cử động cả người; bản 1 (không có ba trường) chạy y như cũ.
 */
export const ANCHORS_VERSION = 2;

/** Tên lớp có thể ghép. `weapon` không nằm trong `thu_tu_lop` của tệp (vị trí theo `weapon.z` của từng khung). `accessory` (phụ kiện, ô ngoại trang `accessory`, #2582; cùng lưới khung với y phục), `hat` (mũ, ô ngoại trang `hat`, #2581; ô ĐẦU như tóc, chung hai giới) và `cloak` (áo choàng, ô ngoại trang `cloak`) là lớp TÙY CHỌN: chỉ vẽ khi `thu_tu_lop` của hướng đó có nó VÀ người chơi có tờ cloak. */
export const LAYER_NAMES = [
  "hairBack",
  "body",
  "boots",
  "outfit",
  "cloak",
  "accessory",
  "face",
  "hairFront",
  "hat",
  "weapon",
] as const;
export type LayerName = (typeof LAYER_NAMES)[number];
type OrderedLayer = Exclude<LayerName, "weapon">;
const ORDERED_LAYERS: ReadonlySet<string> = new Set(LAYER_NAMES.filter((n) => n !== "weapon"));

/**
 * Hàng thật sự có hình: ba hướng thẳng (`left` = lật `right`) và, ở gói tám hướng (`tam_huong`, v2), hai góc chéo `down_right` / `up_right` (`down_left` / `up_left` = lật). Cùng tập với `BakedRow8`
 * của `dir8.ts`.
 */
export type BakedDir = BakedRow8;
const BAKED_DIRS: ReadonlySet<string> = new Set(["down", "up", "right", "down_right", "up_right"]);

type Pt = readonly [number, number];

/** Neo của MỘT khung hoạt ảnh (toạ độ trong khung nhân vật, px). */
export interface AnchorFrame {
  /** Điểm đặt TÂM ô đầu (tóc, mặt). */
  head: Pt;
  /** Cột của `hair-1-back.png` (tư thế lay của tóc sau). */
  hairPose: number;
  /** Cột của `face-1.png` (nét mặt: 0 = mở mắt, các cột sau do I thêm, vd nhắm mắt khi gục / đả tọa). TÙY CHỌN trong `anchors.json`: thiếu = 0 (gói cũ chạy như trước). */
  facePose: number;
  handR: Pt;
  handL: Pt;
  footR: Pt;
  footL: Pt;
  /** Điểm đặt TÂM ô vũ khí, góc (chỉ số ô, 0..`weaponAngles - 1`), vẽ TRÊN (`front`) hay DƯỚI (`back`) mọi lớp. */
  weapon: { x: number; y: number; ang: number; z: "front" | "back" };
  /**
   * `doi: [dx, dy, cao, can]` (TÙY CHỌN, `anchors.json` v2): hình đặt lệch `(dx, dy - cao)` so với chỗ đứng (px, hướng nhìn sang phải; hướng trái đổi dấu `dx` và `can`); `lift` = `cao` là phần rời đất;
   * tâm BÓNG lệch `(dx + can, dy)` (`dx` đã trừ sẵn `can` nên bóng phải cộng lại; bóng không theo `cao`). `can` thiếu = 0 (bản 3 phần tử vẫn nhận). Chỉ là hình: vị trí thật của nhân vật không đổi, và
   * KHÔNG ghi vào ô khung (ô cố định cỡ khung): sprite dời lúc vẽ (`frameShift`).
   */
  shift?: { x: number; y: number; lift: number; can: number };
  /** `huong` (TÙY CHỌN, v2): hướng nhìn của RIÊNG khung này (vd quét bậc cao xoay một vòng). Thứ tự lớp và hàng ô đầu (tóc, mặt, mũ) lấy theo hướng này; hàng của thân / y phục / áo choàng / phụ kiện vẫn theo hướng của động tác. */
  facing?: BakedDir;
  /** `lat: true` (TÙY CHỌN, v2): ghép xong thì LẬT NGANG cả khung (khung đang quay sang trái); lật thêm một lần nữa nếu người chơi nhìn trái. */
  mirror?: boolean;
  /** `vet: [tờ, cột, dx, dy]` (TÙY CHỌN, v2): khung có vệt: đọc cột `col` của tờ FX `sheet` (`slash`, `cast_*`, `slash-len`, `<đòn>-cheo`...), dời ô vệt thêm `(dx, dy)`. */
  trail?: { sheet: string; col: number; dx: number; dy: number };
}

export interface AvatarAnchors {
  version: number;
  /** Cỡ một khung ghép, px. */
  frame: { w: number; h: number };
  /** Điểm chân giữa-đáy (đế bàn chân thấp nhất ở hàng `y - 1`). */
  foot: Pt;
  /**
   * Hoạt ảnh -> số khung + CỘT đầu trong lưới khung (đọc từ `cot`, không suy từ thứ tự). Gói v2 chia NHÓM tờ (`nhom`): `col` đếm lại từ 0 trong MỖI nhóm, `group` là tên nhóm (`null` = gói bản 1,
   * một tờ chứa mọi hoạt ảnh).
   */
  anims: ReadonlyMap<string, { count: number; col: number; group: string | null }>;
  /** Nhóm tờ -> các hoạt ảnh trong nhóm (`nhom`, v2: `co_ban`, `chieu`, `chieu_cao`); rỗng ở gói bản 1. Mỗi tờ lưới khung có một tệp `<tờ>.png` (nhóm đầu) hoặc `<tờ>-<nhóm>.png`. */
  groups: ReadonlyMap<string, readonly string[]>;
  /** Thời lượng một khung (ms) từng hoạt ảnh (`ms`, TÙY CHỌN, v2). */
  ms: ReadonlyMap<string, number>;
  /** Gói có ĐỦ hàng chéo (`tam_huong: true` và `huong_ve` có `down_right`, `up_right`): bật chọn hướng tám phía (`chooseDir`). */
  diagonals: boolean;
  /** Thứ tự HÀNG trong mọi lưới (`huong_ve`). */
  dirs: readonly BakedDir[];
  /** Ô đầu: cỡ, vị trí tâm đầu trong ô, và hàng cắt tóc `hairCut` (đội mũ phủ đỉnh đầu thì các hàng tóc phía trên hàng này không vẽ; TÙY CHỌN trong tệp: thiếu = 0 = không cắt). */
  headTile: { w: number; h: number; cx: number; cy: number; hairCut: number };
  /** Ô vũ khí vuông: cạnh, tâm (chuôi), số góc. */
  weaponTile: { side: number; cx: number; cy: number; angles: number };
  /** Thứ tự vẽ dưới -> trên theo hướng (không gồm `weapon`). */
  order: ReadonlyMap<BakedDir, readonly OrderedLayer[]>;
  /** hướng -> hoạt ảnh -> khung. */
  frames: ReadonlyMap<BakedDir, ReadonlyMap<string, readonly AnchorFrame[]>>;
}

export type AnchorsResult = { ok: true; anchors: AvatarAnchors } | { ok: false; error: string };

const MAX_SIDE = 512;
const MAX_FRAMES = 64;
const ANIM_RE = /^[a-z][a-z0-9_]{0,23}$/;
/** Tên nhóm tờ (`co_ban`, `chieu`, `chieu_cao`): dùng làm đuôi tên tệp `<tờ>-<nhóm>.png`. */
const GROUP_RE = /^[a-z][a-z0-9_]{0,23}$/;
/** Tên tờ FX trong `vet` (`slash`, `cast_sweep-len`, `slash-cheo`). */
const FX_RE = /^[a-z][a-z0-9_-]{0,39}$/;
const MAX_GROUPS = 8;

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
const pt = (v: unknown, what: string): Pt => {
  if (!Array.isArray(v) || v.length !== 2) return fail(`${what}: cần [x, y]`);
  const [x, y] = v as unknown[];
  return [int(x, `${what}.x`, -MAX_SIDE), int(y, `${what}.y`, -MAX_SIDE)];
};
/** `doi`: [dx, dy, cao] hoặc [dx, dy, cao, can]; dx, dy, can trong ±MAX_SHIFT, cao 0..MAX_SHIFT (phần rời đất không âm). */
const MAX_SHIFT = 128;
const shiftOf = (v: unknown, what: string): { x: number; y: number; lift: number; can: number } => {
  if (!Array.isArray(v) || (v.length !== 3 && v.length !== 4))
    return fail(`${what}: cần [dx, dy, cao] hoặc [dx, dy, cao, can]`);
  const [x, y, l, c] = v as unknown[];
  return {
    x: int(x, `${what}.dx`, -MAX_SHIFT, MAX_SHIFT),
    y: int(y, `${what}.dy`, -MAX_SHIFT, MAX_SHIFT),
    lift: int(l, `${what}.cao`, 0, MAX_SHIFT),
    can: c === undefined ? 0 : int(c, `${what}.can`, -MAX_SHIFT, MAX_SHIFT),
  };
};
/** `vet`: [tờ, cột, dx, dy]. */
const trailOf = (
  v: unknown,
  what: string,
): { sheet: string; col: number; dx: number; dy: number } => {
  if (!Array.isArray(v) || v.length !== 4) return fail(`${what}: cần [tờ, cột, dx, dy]`);
  const [sheet, col, dx, dy] = v as unknown[];
  if (typeof sheet !== "string" || !FX_RE.test(sheet)) return fail(`${what}.tờ: tên tờ FX lạ`);
  return {
    sheet,
    col: int(col, `${what}.cột`, 0, 4096),
    dx: int(dx, `${what}.dx`, -64, 64),
    dy: int(dy, `${what}.dy`, -64, 64),
  };
};
const obj = (v: unknown, what: string): Record<string, unknown> =>
  isObj(v) ? v : (fail(`${what}: cần đối tượng`) as never);

function parse(raw: unknown): AvatarAnchors {
  const a = obj(raw, "anchors");
  const version = int(own(a, "phien_ban"), "phien_ban", 1, 1_000_000);
  if (version > ANCHORS_VERSION)
    fail(`phien_ban ${version} mới hơn bản hiểu được (${ANCHORS_VERSION})`);

  const [fw, fh] = pt(own(a, "khung"), "khung");
  if (fw < 1 || fh < 1 || fw > MAX_SIDE || fh > MAX_SIDE) fail("khung: cỡ ngoài khoảng");
  const foot = pt(own(a, "neo_chan"), "neo_chan");
  if (foot[0] < 0 || foot[0] >= fw || foot[1] < 1 || foot[1] > fh) fail("neo_chan: ngoài khung");

  const dirsRaw = own(a, "huong_ve");
  if (!Array.isArray(dirsRaw) || dirsRaw.length === 0 || dirsRaw.length > BAKED_DIRS.size)
    fail("huong_ve: cần danh sách hướng");
  const dirs: BakedDir[] = [];
  for (const d of dirsRaw as unknown[]) {
    if (typeof d !== "string" || !BAKED_DIRS.has(d) || dirs.includes(d as BakedDir))
      fail("huong_ve: hướng lạ hoặc trùng");
    dirs.push(d as BakedDir);
  }

  const counts = obj(own(a, "hoat_anh"), "hoat_anh");
  const cols = obj(own(a, "cot"), "cot");
  const names = Object.keys(counts);
  if (names.length === 0 || names.length > MAX_FRAMES) fail("hoat_anh: số hoạt ảnh ngoài khoảng");
  if (Object.keys(cols).length !== names.length) fail("cot: không khớp hoat_anh");
  for (const n of names) if (!ANIM_RE.test(n)) fail(`hoat_anh: tên lạ '${n}'`);

  // `nhom` (v2, TÙY CHỌN): mỗi hoạt ảnh thuộc ĐÚNG một nhóm tờ; thiếu = gói bản 1 (một tờ chứa tất cả)
  const groups = new Map<string, string[]>();
  const groupOfAnim = new Map<string, string>();
  const groupsRaw = own(a, "nhom");
  if (groupsRaw !== undefined) {
    const g = obj(groupsRaw, "nhom");
    const gnames = Object.keys(g);
    if (gnames.length === 0 || gnames.length > MAX_GROUPS) fail("nhom: số nhóm ngoài khoảng");
    for (const gn of gnames) {
      if (!GROUP_RE.test(gn)) fail(`nhom: tên nhóm lạ '${gn}'`);
      const list = own(g, gn);
      if (!Array.isArray(list) || list.length === 0) fail(`nhom.${gn}: cần danh sách hoạt ảnh`);
      const mem: string[] = [];
      for (const n of list as unknown[]) {
        if (typeof n !== "string" || !Object.prototype.hasOwnProperty.call(counts, n))
          fail(`nhom.${gn}: hoạt ảnh lạ`);
        if (groupOfAnim.has(n as string)) fail(`nhom: hoạt ảnh '${n as string}' thuộc hai nhóm`);
        groupOfAnim.set(n as string, gn);
        mem.push(n as string);
      }
      groups.set(gn, mem);
    }
    for (const n of names)
      if (!groupOfAnim.has(n)) fail(`nhom: hoạt ảnh '${n}' không thuộc nhóm nào`);
  }
  const anims = new Map<string, { count: number; col: number; group: string | null }>();
  for (const n of names)
    anims.set(n, {
      count: int(own(counts, n), `hoat_anh.${n}`, 1, MAX_FRAMES),
      col: int(own(cols, n), `cot.${n}`, 0, 4096),
      group: groupOfAnim.get(n) ?? null,
    });
  // Các đoạn cột của hai hoạt ảnh CÙNG NHÓM không được chồng nhau (cột mới chỉ NỐI THÊM ở cuối); `cot` đếm lại từ 0 ở mỗi nhóm nên khác nhóm không so.
  const byGroup = new Map<string | null, { count: number; col: number }[]>();
  for (const v of anims.values()) {
    const l = byGroup.get(v.group) ?? [];
    l.push(v);
    byGroup.set(v.group, l);
  }
  for (const list of byGroup.values()) {
    const spans = list.sort((x, y) => x.col - y.col);
    for (let i = 1; i < spans.length; i++)
      if (spans[i]!.col < spans[i - 1]!.col + spans[i - 1]!.count)
        fail("cot: hai hoạt ảnh chồng cột");
  }

  const msRaw = own(a, "ms");
  const ms = new Map<string, number>();
  if (msRaw !== undefined)
    for (const [n, v] of Object.entries(obj(msRaw, "ms"))) {
      if (!anims.has(n)) fail(`ms: hoạt ảnh lạ '${n}'`);
      ms.set(n, int(v, `ms.${n}`, 10, 2000));
    }

  const tamHuong = own(a, "tam_huong");
  if (tamHuong !== undefined && typeof tamHuong !== "boolean") fail("tam_huong: cần true / false");
  const diagonals = tamHuong === true && dirs.includes("down_right") && dirs.includes("up_right");

  const head = obj(own(a, "o_dau"), "o_dau");
  const headTile = {
    w: int(own(head, "rong"), "o_dau.rong", 1),
    h: int(own(head, "cao"), "o_dau.cao", 1),
    cx: 0,
    cy: 0,
    hairCut: 0,
  };
  [headTile.cx, headTile.cy] = pt(own(head, "tam"), "o_dau.tam");
  if (headTile.cx < 0 || headTile.cx >= headTile.w || headTile.cy < 0 || headTile.cy >= headTile.h)
    fail("o_dau.tam: ngoài ô");
  const cut = own(head, "cat_toc");
  if (cut !== undefined) headTile.hairCut = int(cut, "o_dau.cat_toc", 0, headTile.cy);

  const wp = obj(own(a, "o_vu_khi"), "o_vu_khi");
  const weaponTile = {
    side: int(own(wp, "canh"), "o_vu_khi.canh", 1),
    cx: 0,
    cy: 0,
    angles: int(own(wp, "so_goc"), "o_vu_khi.so_goc", 1, 64),
  };
  [weaponTile.cx, weaponTile.cy] = pt(own(wp, "tam"), "o_vu_khi.tam");
  if (
    weaponTile.cx < 0 ||
    weaponTile.cx >= weaponTile.side ||
    weaponTile.cy < 0 ||
    weaponTile.cy >= weaponTile.side
  )
    fail("o_vu_khi.tam: ngoài ô");

  const orderRaw = obj(own(a, "thu_tu_lop"), "thu_tu_lop");
  const order = new Map<BakedDir, readonly OrderedLayer[]>();
  for (const d of dirs) {
    const list = own(orderRaw, d);
    if (!Array.isArray(list)) fail(`thu_tu_lop.${d}: cần danh sách`);
    const seen: OrderedLayer[] = [];
    for (const n of list as unknown[]) {
      if (typeof n !== "string" || !ORDERED_LAYERS.has(n) || seen.includes(n as OrderedLayer))
        fail(`thu_tu_lop.${d}: lớp lạ hoặc trùng`);
      seen.push(n as OrderedLayer);
    }
    if (!seen.includes("body")) fail(`thu_tu_lop.${d}: thiếu lớp thân`);
    order.set(d, seen);
  }

  const framesRaw = obj(own(a, "khung_hinh"), "khung_hinh");
  const frames = new Map<BakedDir, Map<string, AnchorFrame[]>>();
  for (const d of dirs) {
    const perAnim = obj(own(framesRaw, d), `khung_hinh.${d}`);
    const m = new Map<string, AnchorFrame[]>();
    for (const [name, info] of anims) {
      const list = own(perAnim, name);
      if (!Array.isArray(list) || list.length !== info.count)
        fail(`khung_hinh.${d}.${name}: cần đúng ${info.count} khung`);
      m.set(
        name,
        (list as unknown[]).map((raw, i): AnchorFrame => {
          const w = `khung_hinh.${d}.${name}[${i}]`;
          const f = obj(raw, w);
          const wo = obj(own(f, "weapon"), `${w}.weapon`);
          const z = own(wo, "z");
          if (z !== "front" && z !== "back") fail(`${w}.weapon.z: cần front hoặc back`);
          const doiRaw = own(f, "doi");
          const huongRaw = own(f, "huong");
          const latRaw = own(f, "lat");
          const vetRaw = own(f, "vet");
          const doi = doiRaw === undefined ? undefined : shiftOf(doiRaw, `${w}.doi`);
          if (latRaw !== undefined && typeof latRaw !== "boolean")
            fail(`${w}.lat: cần true / false`);
          if (
            huongRaw !== undefined &&
            (typeof huongRaw !== "string" || !dirs.includes(huongRaw as BakedDir))
          )
            fail(`${w}.huong: cần một hướng của huong_ve`);
          return {
            ...(doi ? { shift: doi } : {}),
            ...(latRaw === true ? { mirror: true } : {}),
            ...(vetRaw !== undefined ? { trail: trailOf(vetRaw, `${w}.vet`) } : {}),
            ...(huongRaw !== undefined ? { facing: huongRaw as BakedDir } : {}),
            head: pt(own(f, "head"), `${w}.head`),
            hairPose: int(own(f, "hairPose"), `${w}.hairPose`, 0, 63),
            facePose:
              own(f, "facePose") === undefined
                ? 0
                : int(own(f, "facePose"), `${w}.facePose`, 0, 63),
            handR: pt(own(f, "handR"), `${w}.handR`),
            handL: pt(own(f, "handL"), `${w}.handL`),
            footR: pt(own(f, "footR"), `${w}.footR`),
            footL: pt(own(f, "footL"), `${w}.footL`),
            weapon: {
              x: int(own(wo, "x"), `${w}.weapon.x`, -MAX_SIDE),
              y: int(own(wo, "y"), `${w}.weapon.y`, -MAX_SIDE),
              ang: int(own(wo, "ang"), `${w}.weapon.ang`, 0, weaponTile.angles - 1),
              z: z as "front" | "back",
            },
          };
        }),
      );
    }
    frames.set(d, m);
  }

  return {
    version,
    frame: { w: fw, h: fh },
    foot,
    anims,
    groups,
    ms,
    diagonals,
    dirs,
    headTile,
    weaponTile,
    order,
    frames,
  };
}

/** Đọc `anchors.json` (đã `JSON.parse`) thành bảng neo có kiểu; sai ở đâu cũng trả `{ ok: false, error }`, không ném lỗi. */
export function parseAnchors(raw: unknown): AnchorsResult {
  try {
    return { ok: true, anchors: parse(raw) };
  } catch (e) {
    if (e instanceof Bad) return { ok: false, error: e.message };
    throw e; // lỗi lập trình thật, không nuốt
  }
}

/** Độ dời vẽ của một khung (`frameShift` / `frameShiftInto`), px. */
export interface FrameShift {
  x: number;
  y: number;
  lift: number;
  bongX: number;
  bongY: number;
}

/**
 * Độ dời vẽ của một khung (`doi` của bảng neo) cho hướng `dir` (bốn phía hoặc tám phía): lật dấu khi hình bị lật (hướng trái, hoặc khung `lat`, hoặc cả hai thì không lật);
 * `x`, `y = dy - cao` là độ dời của HÌNH; `bongX = dx + can` (đã đổi dấu theo lật), `bongY = dy` là độ dời của BÓNG (không theo `cao`). Thiếu `doi` (gói bản 1 / khung thường), hoạt ảnh /
 * khung không có trong bảng thì không dời gì, không ném.
 */
export function frameShift(
  a: AvatarAnchors,
  dir: AvatarDir | Dir8,
  anim: string,
  frame: number,
): FrameShift {
  const out: FrameShift = { x: 0, y: 0, lift: 0, bongX: 0, bongY: 0 };
  frameShiftInto(out, a, dir, anim, frame);
  return out;
}

/**
 * Như `frameShift` nhưng GHI vào `out` (cảnh gọi mỗi khung cho mọi người chơi: không cấp object mới). Trả `true` khi khung CÓ `doi`; không có thì `out` về 0 hết và trả `false`.
 */
export function frameShiftInto(
  out: FrameShift,
  a: AvatarAnchors,
  dir: AvatarDir | Dir8,
  anim: string,
  frame: number,
): boolean {
  const { row, flip } = bakedRowOf8(dir);
  const fr = a.frames.get(row)?.get(anim)?.[frame];
  const s = fr?.shift;
  if (!s) {
    out.x = out.y = out.lift = out.bongX = out.bongY = 0;
    return false;
  }
  const sign = flip !== (fr?.mirror === true) ? -1 : 1;
  out.x = sign * s.x;
  out.y = s.y - s.lift;
  out.lift = s.lift;
  out.bongX = sign * (s.x + s.can);
  out.bongY = s.y;
  return true;
}
