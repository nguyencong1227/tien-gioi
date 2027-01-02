// Bộ ghép lớp nhân vật THUẦN (mục 81, L2; `docs/THIET_KE_NGOAI_HINH.md` mục 4, 7): chồng các lớp PNG (đã giải mã thành RGBA) theo `thu_tu_lop` của
// hướng, đặt đầu / kiếm theo điểm neo của từng khung, nhuộm màu quy ước khi chép (`dye.ts`), ghi vào một vùng của bộ đệm đích (một khung của trang atlas).
// Không đụng Phaser / DOM: nhận mảng điểm ảnh, trả mảng điểm ảnh. Việc nạp PNG, trang atlas, hàng đợi, bộ nhớ đệm là của các bước sau.
//
// Quy ước hình (`docs/art/NGOAI_HINH_LOP.md`): lưới KHUNG (thân, hài, y phục) cột = `cot[hoạt ảnh] + số khung`, hàng = vị trí hướng trong `huong_ve`;
// lưới Ô ĐẦU (tóc sau 2 cột theo `hairPose`, tóc trước, mặt 1 cột + các cột nét mặt theo `facePose`, thiếu = 0) hàng theo hướng; lưới Ô VŨ KHÍ 1 hàng `so_goc` ô. Hướng `left` = lật ngang CẢ khung đã ghép
// của `right`. Đối chiếu từng byte với `composeFrame` của I (`client/scripts/avatar/compose.mjs`) ở `compose.test.ts`.
import type { AvatarDir } from "@tien-gioi/shared";
import { bakedRowOf8, type Dir8 } from "./dir8";
import { dyeLookup, type DyePalette } from "./dye";
import {
  isCropped,
  isIndexed,
  solidAt,
  type CroppedImage,
  type IndexedImage,
  type LayerImage,
} from "./indexed";
import type { AvatarAnchors, LayerName } from "./anchors";

/** Ảnh RGBA 8 bit (`ImageData` hoặc tương đương): `data.length >= w * h * 4`. */
export interface RawImage {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8ClampedArray | Uint8Array;
}

/**
 * Ảnh của từng lớp (lưới nguyên tờ): RGBA thô hoặc dạng chỉ số màu (`indexed.ts`, kho giữ dạng này cho tờ đổi được; cùng kết quả ghép từng byte). Lớp vắng thì bỏ qua
 * (gói hình chưa tải: người vẫn hiện, chỉ thiếu lớp đó).
 */
export type LayerImages = Readonly<Partial<Record<LayerName, LayerImage>>>;

/** Bảng nhuộm của từng lớp (lớp vắng bảng = giữ màu quy ước). Hài cần bảng riêng (màu chính là màu hài), nên không dùng chung một bảng cho mọi lớp. */
export type LayerPalettes = Readonly<Partial<Record<LayerName, DyePalette>>>;

/**
 * LỀ quanh khung nguồn khi ghép vào ô lớn hơn (px, ĐỐI XỨNG hai bên): lớp KIẾM vươn khỏi khung 40x52 ở động tác mới của gói v2 (tới trái 11, phải 9, trên 3, dưới 8 px) nên bị cắt thẳng ở mép ô.
 * Đối xứng để lật hướng trái quanh tâm ô vẫn đúng, và tâm ô trùng tâm khung nguồn nên độ lệch sprite (`avatarOffsets`) không đổi. Ô đích rộng `w + 2x`, cao `h + 2y`.
 */
export interface CellPad {
  x: number;
  y: number;
}
export const NO_PAD: CellPad = { x: 0, y: 0 };
/** Cỡ ô đích của khung nguồn `w x h` có lề `pad`. */
export const paddedCell = (frame: { w: number; h: number }, pad: CellPad = NO_PAD) => ({
  w: frame.w + 2 * pad.x,
  h: frame.h + 2 * pad.y,
});

/** Bảy ô vị trí DÙNG LẠI mỗi khung (ghép chạy đồng bộ, không tái nhập nên an toàn): không cấp phát đối tượng mới trong vòng nóng. */
const mkPlace = (): Placement => ({ sx: 0, sy: 0, w: 0, h: 0, dx: 0, dy: 0 });
const PLACES: Record<LayerName, Placement> = {
  body: mkPlace(),
  boots: mkPlace(),
  outfit: mkPlace(),
  cloak: mkPlace(),
  accessory: mkPlace(),
  hairBack: mkPlace(),
  hairFront: mkPlace(),
  hat: mkPlace(),
  face: mkPlace(),
  weapon: mkPlace(),
};
function setPlace(
  p: Placement,
  sx: number,
  sy: number,
  w: number,
  h: number,
  dx: number,
  dy: number,
) {
  p.sx = sx;
  p.sy = sy;
  p.w = w;
  p.h = h;
  p.dx = dx;
  p.dy = dy;
}

/** Bảng tra màu theo ĐỊNH DANH đối tượng bảng nhuộm: một hàng ghép nhiều khung x nhiều lớp dùng chung vài bảng nên chỉ dựng `Map` một lần (bảng nhuộm coi là BẤT BIẾN sau lần dùng đầu). */
const lookupCache = new WeakMap<object, ReadonlyMap<number, number>>();
const NO_LOOKUP: ReadonlyMap<number, number> = new Map();
function lookupFor(pal: DyePalette | undefined): ReadonlyMap<number, number> {
  if (!pal) return NO_LOOKUP;
  let m = lookupCache.get(pal);
  if (!m) {
    m = dyeLookup(pal);
    lookupCache.set(pal, m);
  }
  return m;
}

interface Placement {
  /** Góc trên-trái của vùng nguồn trong tờ lớp, và cỡ vùng. */
  sx: number;
  sy: number;
  w: number;
  h: number;
  /** Chỗ đặt trong khung (chưa lật). */
  dx: number;
  dy: number;
}

/**
 * Chép một vùng của `img` vào `dst` (tại `(ox, oy)` của đích, khung rộng `fw` x cao `fh`, lật ngang nếu `flip`), nhuộm bằng `lookup`.
 * Điểm đặc (alpha 255) đè hẳn; điểm bán trong suốt hoà theo công thức của bản tham chiếu (lớp của I không có, giữ cho khớp khi lớp sau này có).
 * Điểm ngoài tờ nguồn (bên phải / dưới; toạ độ nguồn không bao giờ âm vì cột, tư thế tóc, góc kiếm đã được `parseAnchors` kiểm >= 0), ngoài khung hoặc ngoài đích
 * coi như trong suốt: KHÔNG ném lỗi.
 */
function blitRaw(
  dst: RawImage,
  ox: number,
  oy: number,
  fw: number,
  fh: number,
  flip: boolean,
  img: RawImage,
  p: Placement,
  lookup: ReadonlyMap<number, number>,
): void {
  const src = img.data;
  const out = dst.data;
  for (let y = 0; y < p.h; y++) {
    const fy = p.dy + y;
    const sy = p.sy + y;
    if (fy < 0 || fy >= fh || sy >= img.h) continue;
    for (let x = 0; x < p.w; x++) {
      const fx = p.dx + x;
      const sx = p.sx + x;
      if (fx < 0 || fx >= fw || sx >= img.w) continue;
      const s = (sy * img.w + sx) * 4;
      const a = src[s + 3]!;
      if (a === 0) continue;
      const tx = ox + (flip ? fw - 1 - fx : fx);
      const ty = oy + fy;
      if (tx < 0 || tx >= dst.w || ty < 0 || ty >= dst.h) continue;
      const d = (ty * dst.w + tx) * 4;
      let r = src[s]!;
      let g = src[s + 1]!;
      let b = src[s + 2]!;
      if (a === 255) {
        const to = lookup.get((r << 16) | (g << 8) | b);
        if (to !== undefined) {
          r = to >> 16;
          g = (to >> 8) & 255;
          b = to & 255;
        }
        out[d] = r;
        out[d + 1] = g;
        out[d + 2] = b;
        out[d + 3] = 255;
      } else {
        const k = a / 255;
        out[d] = Math.round(r * k + out[d]! * (1 - k));
        out[d + 1] = Math.round(g * k + out[d + 1]! * (1 - k));
        out[d + 2] = Math.round(b * k + out[d + 2]! * (1 - k));
        out[d + 3] = Math.max(out[d + 3]!, a);
      }
    }
  }
}

/** Bảng màu ĐÃ NHUỘM của tờ chỉ số đang chép (dùng lại mỗi lần gọi, không cấp phát; chỉ số tối đa 255). */
const MAPPED = new Uint32Array(256);

/**
 * Như `blitRaw` cho tờ dạng chỉ số: mọi điểm đặc có alpha 255, nên mỗi điểm là một lần tra `MAPPED[chỉ số]` (màu sau nhuộm dựng MỘT lần cho cả vùng chép: tối đa 255 lần tra `lookup`,
 * thay vì một lần tra `Map` cho mỗi điểm). Cùng quy tắc cắt biên và lật như `blitRaw`; màu không có trong `lookup` giữ nguyên.
 */
function blitIndexed(
  dst: RawImage,
  ox: number,
  oy: number,
  fw: number,
  fh: number,
  flip: boolean,
  img: IndexedImage,
  p: Placement,
  lookup: ReadonlyMap<number, number>,
): void {
  const pal = img.pal;
  for (let i = 1; i < pal.length; i++) MAPPED[i] = lookup.get(pal[i]!) ?? pal[i]!;
  const src = img.idx;
  const out = dst.data;
  for (let y = 0; y < p.h; y++) {
    const fy = p.dy + y;
    const sy = p.sy + y;
    if (fy < 0 || fy >= fh || sy >= img.h) continue;
    const ty = oy + fy;
    if (ty < 0 || ty >= dst.h) continue;
    for (let x = 0; x < p.w; x++) {
      const fx = p.dx + x;
      const sx = p.sx + x;
      if (fx < 0 || fx >= fw || sx >= img.w) continue;
      const k = src[sy * img.w + sx]!;
      if (k === 0) continue;
      const tx = ox + (flip ? fw - 1 - fx : fx);
      if (tx < 0 || tx >= dst.w) continue;
      const d = (ty * dst.w + tx) * 4;
      const c = MAPPED[k]!;
      out[d] = c >> 16;
      out[d + 1] = (c >> 8) & 255;
      out[d + 2] = c & 255;
      out[d + 3] = 255;
    }
  }
}

/**
 * Như `blitIndexed` cho tờ CẮT LỀ theo ô (#3007): chỉ duyệt các ô mà vùng nguồn chạm tới (khung thường trùng đúng một ô) và trong mỗi ô chỉ duyệt HỘP BAO phần đặc, nên cả ô trống lẫn lề
 * trống đều khỏi tốn công. Điểm ngoài hộp là trong suốt (chỉ số 0) nên bỏ qua đúng như điểm 0 của dạng nguyên tờ; cùng quy tắc cắt biên và lật, kết quả GIỐNG TỪNG BYTE.
 */
function blitCropped(
  dst: RawImage,
  ox: number,
  oy: number,
  fw: number,
  fh: number,
  flip: boolean,
  img: CroppedImage,
  p: Placement,
  lookup: ReadonlyMap<number, number>,
): void {
  const pal = img.pal;
  for (let i = 1; i < pal.length; i++) MAPPED[i] = lookup.get(pal[i]!) ?? pal[i]!;
  const out = dst.data;
  const px = img.px;
  const { cw, ch, cols, box, off } = img;
  const left = Math.max(p.sx, 0);
  const top = Math.max(p.sy, 0);
  const right = Math.min(p.sx + p.w, img.w);
  const bottom = Math.min(p.sy + p.h, img.h);
  if (right <= left || bottom <= top) return;
  for (let r = Math.floor(top / ch), r1 = Math.floor((bottom - 1) / ch); r <= r1; r++) {
    for (let c = Math.floor(left / cw), c1 = Math.floor((right - 1) / cw); c <= c1; c++) {
      const cell = r * cols + c;
      const bw = box[cell * 4 + 2]!;
      if (bw === 0) continue;
      const bx = c * cw + box[cell * 4]!;
      const by = r * ch + box[cell * 4 + 1]!;
      const xs = Math.max(bx, left);
      const xe = Math.min(bx + bw, right);
      const ye = Math.min(by + box[cell * 4 + 3]!, bottom);
      for (let sy = Math.max(by, top); sy < ye; sy++) {
        const fy = p.dy + (sy - p.sy);
        if (fy < 0 || fy >= fh) continue;
        const ty = oy + fy;
        if (ty < 0 || ty >= dst.h) continue;
        const row = off[cell]! + (sy - by) * bw - bx;
        for (let sx = xs; sx < xe; sx++) {
          const k = px[row + sx]!;
          if (k === 0) continue;
          const fx = p.dx + (sx - p.sx);
          if (fx < 0 || fx >= fw) continue;
          const tx = ox + (flip ? fw - 1 - fx : fx);
          if (tx < 0 || tx >= dst.w) continue;
          const d = (ty * dst.w + tx) * 4;
          const col = MAPPED[k]!;
          out[d] = col >> 16;
          out[d + 1] = (col >> 8) & 255;
          out[d + 2] = col & 255;
          out[d + 3] = 255;
        }
      }
    }
  }
}

function blit(
  dst: RawImage,
  ox: number,
  oy: number,
  fw: number,
  fh: number,
  flip: boolean,
  img: LayerImage,
  p: Placement,
  lookup: ReadonlyMap<number, number>,
): void {
  if (isCropped(img)) blitCropped(dst, ox, oy, fw, fh, flip, img, p, lookup);
  else if (isIndexed(img)) blitIndexed(dst, ox, oy, fw, fh, flip, img, p, lookup);
  else blitRaw(dst, ox, oy, fw, fh, flip, img, p, lookup);
}

/**
 * Mũ có PHỦ đỉnh đầu không: cột giữa đầu của ô mũ (hàng hướng `row`) có điểm đặc phía trên hàng cắt tóc. Dải buộc trán để hở đỉnh đầu nên trả `false` (tóc giữ nguyên).
 * Đọc từ chính hình mũ (vài điểm ảnh) nên mũ mới không cần khai thêm gì.
 */
function hatCovers(
  hat: LayerImage | undefined,
  T: AvatarAnchors["headTile"],
  row: number,
): boolean {
  if (!hat || T.cx >= hat.w) return false;
  for (let y = 0; y < T.hairCut; y++) {
    const sy = row * T.h + y;
    if (sy >= hat.h) return false;
    if (solidAt(hat, T.cx, sy)) return true;
  }
  return false;
}

/** Mẩu đồ cài tóc còn lại dưới hàng cắt ngắn tới chừng này hàng thì bỏ nốt; đuôi tóc, tóc mai dài hơn nên giữ. */
const STUB_ROWS = 5;
/** Nửa bề ngang đầu (điểm ảnh) quanh `cx`: trong khoảng này là tóc trên đầu, không bao giờ coi là mẩu vụn. */
const HEAD_HALF = 6;
const stubCache = new WeakMap<LayerImage, Map<number, Uint8Array | null>>();

/**
 * Hàng bắt đầu vẽ của từng cột tóc khi mũ phủ đỉnh đầu (#3955). Quạt, lông chim cài tóc xoè rộng hơn mũ bị hàng cắt xén ngang, phần sót lại thành mẩu vụn lơ lửng cạnh mũ:
 * cột ngoài bề ngang đầu, đặc ở cả hai bên hàng cắt mà hết trong `STUB_ROWS` hàng thì bắt đầu SAU mẩu đó, kéo theo cột viền ngắn kề bên. `null` = mọi cột đều bắt đầu ở hàng cắt. Nhớ theo tờ hình.
 */
function hairStarts(
  img: LayerImage,
  T: AvatarAnchors["headTile"],
  sx: number,
  row: number,
): Uint8Array | null {
  let m = stubCache.get(img);
  if (!m) stubCache.set(img, (m = new Map()));
  const key = sx * 64 + row;
  const old = m.get(key);
  if (old !== undefined) return old;
  const cut = T.hairCut;
  const solid = (x: number, y: number) =>
    y < T.h && sx + x < img.w && row * T.h + y < img.h && solidAt(img, sx + x, row * T.h + y);
  let out: Uint8Array | null = null;
  const trim = (x: number, edge: boolean) => {
    if (x >= T.cx - HEAD_HALF && x < T.cx + HEAD_HALF) return;
    if (solid(x, cut - 1) === edge || (out && out[x]! > cut)) return;
    let y = cut;
    if (edge) while (y - cut < STUB_ROWS && !solid(x, y)) y++;
    if (!solid(x, y)) return;
    while (y - cut <= STUB_ROWS && solid(x, y)) y++;
    if (y - cut <= STUB_ROWS) (out ??= new Uint8Array(T.w).fill(cut))[x] = y;
  };
  for (let x = 0; x < T.w; x++) trim(x, false);
  // cột viền bắt đầu từ hàng cắt trở xuống: bỏ theo cột vừa bỏ ở kề bên, không thì thành nét lơ lửng
  for (let x = 1; x < T.w; x++) if (out && out[x - 1]! > cut) trim(x, true);
  for (let x = T.w - 2; x >= 0; x--) if (out && out[x + 1]! > cut) trim(x, true);
  m.set(key, out);
  return out;
}

const PART = mkPlace();

/** Các lớp vẽ theo ô đầu (`headTile`), đặt theo neo `head`. */
const HEAD_LAYERS = ["hairBack", "hairFront", "face", "hat"] as const;

/**
 * Ghép MỘT khung nhân vật vào `dst` tại `(ox, oy)` (góc trên-trái của khung trong đích; vùng đích nên được xoá trước: ghép là chồng lớp, không xoá).
 * `dir` có thể là `left` (lật `right`). Trả `false` (không ghi gì) nếu hoạt ảnh / số khung / hướng không có trong bảng neo: người gọi giữ bản dựng sẵn.
 * `pad` (mặc định không lề): khung nguồn đặt GIỮA một ô `w + 2x` x `h + 2y`, các lớp vươn ra ngoài khung (kiếm) vẫn được vẽ trong lề thay vì bị cắt; `(ox, oy)` là góc ô LỚN.
 */
export function composeFrameInto(
  dst: RawImage,
  ox: number,
  oy: number,
  anchors: AvatarAnchors,
  images: LayerImages,
  palettes: LayerPalettes,
  dir: AvatarDir | Dir8,
  anim: string,
  frame: number,
  pad: CellPad = NO_PAD,
): boolean {
  const { row: baked, flip: dirFlip } = bakedRowOf8(dir);
  const info = anchors.anims.get(anim);
  const anchor = anchors.frames.get(baked)?.get(anim)?.[frame];
  // khung `lat` (v2) quay sang trái trong chính bộ vẽ: lật thêm một lần; hướng trái cũng lật, hai lần lật triệt tiêu nhau
  const flip = dirFlip !== (anchor?.mirror === true);
  const row = anchors.dirs.indexOf(baked);
  // hướng nhìn RIÊNG của khung (`huong`, anchors v2: vd quét bậc cao xoay một vòng): thứ tự lớp và hàng ô đầu (tóc, mặt, mũ) theo hướng này; thân / y phục vẫn đọc hàng của động tác (`row`)
  const facing = anchor?.facing ?? baked;
  const headRow = facing === baked ? row : anchors.dirs.indexOf(facing);
  const order = anchors.order.get(facing);
  if (!info || !anchor || row < 0 || headRow < 0 || !order) return false;

  const { w: fw, h: fh } = anchors.frame;
  const T = anchors.headTile;
  const Wp = anchors.weaponTile;
  const places = PLACES;
  const colX = (info.col + frame) * fw;
  const rowY = row * fh;
  setPlace(places.body, colX, rowY, fw, fh, 0, 0);
  setPlace(places.boots, colX, rowY, fw, fh, 0, 0);
  setPlace(places.outfit, colX, rowY, fw, fh, 0, 0);
  setPlace(places.accessory, colX, rowY, fw, fh, 0, 0); // phụ kiện (#2582): lưới khung cùng y phục; chỉ vẽ khi `thu_tu_lop` của hướng có `accessory` và có tờ
  setPlace(places.cloak, colX, rowY, fw, fh, 0, 0); // lưới khung cùng y phục; chỉ vẽ khi `thu_tu_lop` của hướng có `cloak` và có tờ
  const hx = anchor.head[0] - T.cx;
  const hy = anchor.head[1] - T.cy;
  const cut = order.includes("hat") && hatCovers(images.hat, T, headRow) ? T.hairCut : 0; // tóc trên hàng cắt nằm trong mũ: búi, quai, trâm không lòi ra ngoài
  setPlace(
    places.hairBack,
    anchor.hairPose * T.w,
    headRow * T.h + cut,
    T.w,
    T.h - cut,
    hx,
    hy + cut,
  );
  setPlace(places.hairFront, 0, headRow * T.h + cut, T.w, T.h - cut, hx, hy + cut);
  setPlace(places.hat, 0, headRow * T.h, T.w, T.h, hx, hy); // mũ (#2581): ô đầu 1 cột x 3 hàng như tờ tóc trước; chỉ vẽ khi `thu_tu_lop` của hướng có `hat` và có tờ
  setPlace(places.face, anchor.facePose * T.w, headRow * T.h, T.w, T.h, hx, hy);
  setPlace(
    places.weapon,
    anchor.weapon.ang * Wp.side,
    0,
    Wp.side,
    Wp.side,
    anchor.weapon.x - Wp.cx,
    anchor.weapon.y - Wp.cy,
  );

  const layers: LayerName[] = [...order];
  if (anchor.weapon.z === "front") layers.push("weapon");
  else layers.unshift("weapon");
  // Đáy khung là mặt đất: lúc gục, tóc dài và màn mũ thòng quá đáy. Không lề thì cửa sổ khung tự cắt, có lề (#3937) thì phải cắt ở đây, không thì thành mảng đen dưới đất
  for (const name of HEAD_LAYERS) places[name].h = Math.min(places[name].h, fh - places[name].dy);
  // Có lề: dời chỗ đặt của MỌI lớp vào trong ô lớn (nguồn vẫn đọc theo lưới khung `fw x fh`), cửa sổ cắt là cả ô lớn
  const cw = fw + 2 * pad.x;
  const ch = fh + 2 * pad.y;
  // Tờ phụ kiện HAI TẦNG (cao gấp đôi, #4007): nửa trên vẽ sau mọi lớp, nửa dưới vẽ ở chỗ thường của phụ kiện
  const tier = anchors.dirs.length * fh;
  const acc = images.accessory;
  if (acc && acc.h > tier && order.includes("accessory")) {
    setPlace(PART, colX, rowY, fw, fh, pad.x, pad.y);
    blit(dst, ox, oy, cw, ch, flip, acc, PART, lookupFor(palettes.accessory));
    places.accessory.sy += tier;
  }
  for (const name of layers) {
    const img = images[name];
    if (!img) continue;
    const pl = places[name];
    if (pad.x !== 0 || pad.y !== 0) {
      pl.dx += pad.x;
      pl.dy += pad.y;
    }
    const lookup = lookupFor(palettes[name]);
    const starts =
      cut > 0 && (name === "hairBack" || name === "hairFront")
        ? hairStarts(img, T, pl.sx, headRow)
        : null;
    if (!starts) {
      blit(dst, ox, oy, cw, ch, flip, img, pl, lookup);
      continue;
    }
    // mỗi nhóm cột liền nhau có cùng hàng bắt đầu vẽ một lượt
    for (let x = 0; x < T.w;) {
      let e = x + 1;
      while (e < T.w && starts[e] === starts[x]) e++;
      const skip = starts[x]! - cut;
      setPlace(PART, pl.sx + x, pl.sy + skip, e - x, pl.h - skip, pl.dx + x, pl.dy + skip);
      blit(dst, ox, oy, cw, ch, flip, img, PART, lookup);
      x = e;
    }
  }
  return true;
}

/** Như `composeFrameInto` nhưng cấp ảnh mới cỡ một khung (trong suốt, rồi ghép). `null` nếu bảng neo không có khung này. */
export function composeFrame(
  anchors: AvatarAnchors,
  images: LayerImages,
  palettes: LayerPalettes,
  dir: AvatarDir | Dir8,
  anim: string,
  frame: number,
): RawImage | null {
  const out: RawImage = {
    w: anchors.frame.w,
    h: anchors.frame.h,
    data: new Uint8ClampedArray(anchors.frame.w * anchors.frame.h * 4),
  };
  return composeFrameInto(out, 0, 0, anchors, images, palettes, dir, anim, frame) ? out : null;
}
