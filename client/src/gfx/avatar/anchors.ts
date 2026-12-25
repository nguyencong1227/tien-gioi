// Bảng neo của lớp nhân vật (mục 81, L2): đọc và KIỂM `anchors.json` do Dev I sinh (`docs/art/NGOAI_HINH_LOP.md` mục 3) thành kiểu có tên tiếng Anh cho bộ ghép.
//
// Tệp JSON đến từ gói hình tải lười (có thể mới hơn / cũ hơn client, hoặc hỏng giữa đường): mọi thứ kiểm KHÁC HẲN tin tưởng. Sai chỗ nào thì
// `parseAnchors` trả `{ ok: false, error }` (KHÔNG ném lỗi) và client giữ bản dựng sẵn của nhân vật, không để người chơi thấy nhân vật trống.
// Khoá lấy từ JSON (tên hoạt ảnh, hướng) đi vào `Map`, không vào đối tượng thường: `"constructor"` / `"__proto__"` không thành lỗ hổng.
import type { AvatarDir } from "@tien-gioi/shared";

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

/** Ba hướng thật sự có hình (`left` = lật `right`). */
export type BakedDir = Exclude<AvatarDir, "left">;
const BAKED_DIRS: ReadonlySet<string> = new Set(["down", "up", "right"]);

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
   * `doi` (TÙY CHỌN, `anchors.json` v2): dời CẢ HÌNH so với chỗ đứng khi vẽ (px, hướng nhìn sang phải; hướng trái lật dấu `x`); `lift` là phần rời đất (bóng chỉ dời theo `x`, `y`, không theo `lift`).
   * Chỉ là hình: vị trí thật của nhân vật không đổi, và KHÔNG ghi vào ô khung (ô cố định cỡ khung): sprite dời lúc vẽ (`frameShift`).
   */
  shift?: { x: number; y: number; lift: number };
  /** `huong` (TÙY CHỌN, v2): hướng nhìn của RIÊNG khung này (vd quét bậc cao xoay một vòng). Thứ tự lớp và hàng ô đầu (tóc, mặt, mũ) lấy theo hướng này; hàng của thân / y phục vẫn theo hướng của động tác. */
  facing?: BakedDir;
  /** `lech_vet` (TÙY CHỌN, v2): độ lệch (px) của vệt hiệu ứng bám mũi kiếm / bàn tay so với cột vệt cũ. */
  trailOffset?: Pt;
}

export interface AvatarAnchors {
  version: number;
  /** Cỡ một khung ghép, px. */
  frame: { w: number; h: number };
  /** Điểm chân giữa-đáy (đế bàn chân thấp nhất ở hàng `y - 1`). */
  foot: Pt;
  /** Hoạt ảnh -> số khung + CỘT đầu trong lưới khung (đọc từ `cot`, không suy từ thứ tự). */
  anims: ReadonlyMap<string, { count: number; col: number }>;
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
/** `doi`: [dx, dy, cao]; dx, dy trong ±MAX_SHIFT, cao 0..MAX_SHIFT (phần rời đất không âm). */
const MAX_SHIFT = 128;
const triple = (v: unknown, what: string): readonly [number, number, number] => {
  if (!Array.isArray(v) || v.length !== 3) return fail(`${what}: cần [dx, dy, cao]`);
  const [x, y, l] = v as unknown[];
  return [
    int(x, `${what}.dx`, -MAX_SHIFT, MAX_SHIFT),
    int(y, `${what}.dy`, -MAX_SHIFT, MAX_SHIFT),
    int(l, `${what}.cao`, 0, MAX_SHIFT),
  ];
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
  const anims = new Map<string, { count: number; col: number }>();
  const names = Object.keys(counts);
  if (names.length === 0 || names.length > MAX_FRAMES) fail("hoat_anh: số hoạt ảnh ngoài khoảng");
  if (Object.keys(cols).length !== names.length) fail("cot: không khớp hoat_anh");
  for (const n of names) {
    if (!ANIM_RE.test(n)) fail(`hoat_anh: tên lạ '${n}'`);
    anims.set(n, {
      count: int(own(counts, n), `hoat_anh.${n}`, 1, MAX_FRAMES),
      col: int(own(cols, n), `cot.${n}`, 0, 4096),
    });
  }
  // Các đoạn cột của hai hoạt ảnh không được chồng nhau (cột mới chỉ NỐI THÊM ở cuối).
  const spans = [...anims.values()].sort((x, y) => x.col - y.col);
  for (let i = 1; i < spans.length; i++)
    if (spans[i]!.col < spans[i - 1]!.col + spans[i - 1]!.count)
      fail("cot: hai hoạt ảnh chồng cột");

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
          const lechRaw = own(f, "lech_vet");
          const doi = doiRaw === undefined ? undefined : triple(doiRaw, `${w}.doi`);
          if (
            huongRaw !== undefined &&
            (typeof huongRaw !== "string" || !dirs.includes(huongRaw as BakedDir))
          )
            fail(`${w}.huong: cần một hướng của huong_ve`);
          return {
            ...(doi ? { shift: { x: doi[0], y: doi[1], lift: doi[2] } } : {}),
            ...(huongRaw !== undefined ? { facing: huongRaw as BakedDir } : {}),
            ...(lechRaw !== undefined ? { trailOffset: pt(lechRaw, `${w}.lech_vet`) } : {}),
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

/**
 * Độ dời vẽ của một khung (`doi` của bảng neo) cho hướng `dir`: `x` lật dấu khi nhìn sang trái; `bongX` / `bongY` là phần dời của BÓNG (theo `x`, `y`, không theo `lift`);
 * thiếu `doi` (gói v1 / khung thường) thì không dời gì. Hoạt ảnh / khung không có trong bảng -> không dời, không ném.
 */
export function frameShift(
  a: AvatarAnchors,
  dir: AvatarDir,
  anim: string,
  frame: number,
): { x: number; y: number; lift: number; bongX: number; bongY: number } {
  const baked: BakedDir = dir === "left" ? "right" : dir;
  const s = a.frames.get(baked)?.get(anim)?.[frame]?.shift;
  if (!s) return { x: 0, y: 0, lift: 0, bongX: 0, bongY: 0 };
  const x = dir === "left" ? -s.x : s.x;
  return { x, y: s.y - s.lift, lift: s.lift, bongX: x, bongY: s.y };
}
