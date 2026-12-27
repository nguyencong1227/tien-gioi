/**
 * Xếp cảnh cho vùng ẩn (#2663): bản đồ nhỏ, bố cục cố định nên không dùng bộ rải danh mục của `scenery/`. Hàm thuần, tất định, đọc thẳng lưới ô.
 * Chạy lúc DỰNG HÌNH (`dung-vat.mjs` ghi kết quả vào `props.json`), không nằm trong gói máy khách. Đổi ô của bản đồ thì chạy lại `npm run vat-dat-tay -w client` (test đỏ nếu quên).
 * Luật giữ như mọi cảnh quan: hình không đổi va chạm. MỌI ô đá / cây chặn đều có một hình đứng phủ lên, và hình trông như vật chặn chỉ đặt trên ô chặn.
 */
import { T, TILE, propBlocks, type GameMap } from "@tien-gioi/shared";
import { HAN_MAI_LU_ID } from "@tien-gioi/shared/src/han-mai-lu";
import { hash01 } from "../../src/gfx/map-decor";

export interface DressPiece {
  /** Tên hình trong tờ vật và số khung. */
  slug: string;
  frame: number;
  /** Màu nhuộm: khối núi tối dần khi xa chỗ đi được, để mắt nhìn vào lối đi. */
  tint?: number;
  /** Giữa cạnh đáy (px thế giới). */
  x: number;
  y: number;
  /** Ô che (góc trên trái, rộng, sâu); vật không chặn thì không có. */
  cells?: readonly [x: number, y: number, w: number, d: number];
}

/** Số khung của từng hình đang dùng (`HINH` ở client/scripts/canh-quan/vung/han-mai-lu.mjs; test đối chiếu). Màu trước, dáng sau. */
export const DRESS_FRAMES = {
  san_bang: 1,
  vach_bang: 3,
  tuyet_don: 6,
  tung_ganh_tuyet: 3,
  mai_co: 6,
  da_doi_tuyet: 3,
  cum_bang: 4,
  co_suong: 6,
  den_da: 2,
  ban_dan: 1,
} as const;

/** Bề dày rừng tùng ở mép bản đồ (ô). */
const EDGE = 3;
/** Độ tối theo khoảng cách (ô) tới chỗ đi được gần nhất. */
const SHADE = [undefined, undefined, 0xc4d0e4, 0x98a8c8, 0x7484ac, 0x586894] as const;
/** Tùng ở mép xê dịch tối đa (px, bội của 2 để giữ lưới điểm ảnh). */
export const EDGE_JITTER = 10;

/** Tuyết dồn lấn ra khỏi chân vách (px), nhỏ hơn `PLAYER_RADIUS`. */
export const CHAN_VACH = 8;

export function dressingOf(map: GameMap): DressPiece[] {
  if (map.def.id !== HAN_MAI_LU_ID) return [];
  const { w, h, seed } = map.def;
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= w || y >= h ? undefined : map.tiles[y * w + x];
  const pick = (slug: keyof typeof DRESS_FRAMES, x: number, y: number, n = DRESS_FRAMES[slug]) =>
    Math.floor(hash01(seed, x, y, 0x5a) * n);
  const solids = map.props.flatMap(propBlocks);
  const out: DressPiece[] = [];
  const done = new Uint8Array(w * h);
  // vách ngăn = hàng cuối có vật chặn gắn liền với khối núi phía bắc: mọi thứ từ đó trở lên là băng
  let wall = 0;
  while (wall < h - EDGE && at(EDGE, wall) === T.Rock) wall++;
  const free = (x: number, y: number, kind: number | undefined) =>
    at(x, y) === kind && !done[y * w + x];
  const blocked = (x: number, y: number) => {
    const t = at(x, y);
    return t === undefined || t === T.Rock || t === T.Tree;
  };
  const tintAt = (x: number, y: number, cw: number, cd: number) => {
    for (let r = 1; r < SHADE.length - 1; r++)
      for (let j = y - r; j < y + cd + r; j++)
        for (let i = x - r; i < x + cw + r; i++) if (!blocked(i, j)) return SHADE[r];
    return SHADE[SHADE.length - 1];
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const kind = at(x, y);
      if ((kind !== T.Rock && kind !== T.Tree) || done[y * w + x]) continue;
      // ô nằm dưới chân cửa thất đã có hình của cửa
      if (solids.some((s) => inside(s, (x + 0.5) * TILE, (y + 0.5) * TILE))) continue;
      const ice = y < wall;
      const edge = !ice && (x < EDGE || x >= w - EDGE || y >= h - EDGE);
      const cw = !edge && free(x + 1, y, kind) ? 2 : 1;
      const same = y + 1 < wall === ice;
      const cd =
        !edge && same && free(x, y + 1, kind) && (cw === 1 || free(x + 1, y + 1, kind)) ? 2 : 1;
      for (let j = 0; j < cd; j++) for (let i = 0; i < cw; i++) done[(y + j) * w + x + i] = 1;
      const slug = ice
        ? "vach_bang"
        : edge
          ? "tung_ganh_tuyet"
          : kind === T.Rock
            ? "da_doi_tuyet"
            : hash01(seed, x, y, 0x21) < 0.6
              ? "mai_co"
              : "tung_ganh_tuyet";
      const jit = (k: number) =>
        edge ? 2 * Math.round((hash01(seed, x, y, k) - 0.5) * EDGE_JITTER) : 0;
      const tint = tintAt(x, y, cw, cd);
      out.push({
        slug,
        frame: pick(slug, x, y),
        ...(tint === undefined ? {} : { tint }),
        x: (x + cw / 2) * TILE + jit(0x61),
        y: (y + cd) * TILE - Math.abs(jit(0x62)),
        cells: [x, y, cw, cd],
      });
    }
  // sàn băng: một tấm phủ trọn phòng, nằm trên đất
  const room: number[] = [];
  for (let i = 0; i < wall * w; i++) if (map.tiles[i] === T.Stone) room.push(i);
  const xs = room.map((i) => i % w);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs) + 1];
  const y1 = Math.floor(Math.max(...room) / w) + 1;
  out.push({ slug: "san_bang", frame: 0, x: ((x0 + x1) / 2) * TILE, y: y1 * TILE });
  // tinh thể băng mọc sát chân vách, ngay trước mặt nên vẽ sau vách
  for (const p of [...out]) {
    if (p.slug !== "vach_bang" || !p.cells) continue;
    const [x, y, cw, cd] = p.cells;
    if (at(x, y + cd) !== T.Stone || at(x + cw - 1, y + cd) !== T.Stone) continue;
    if (hash01(seed, x, y, 0x33) < 0.55)
      out.push({ slug: "cum_bang", frame: pick("cum_bang", x, y), x: p.x, y: p.y + 1 });
  }
  // tuyết / sương băng dồn ở chân vách, gồm cả mặt nhìn ra sân: thấp, lấn ra nền 8 px (chân người đứng sát vách nhất cách 11 px nên luôn vẽ trên nó)
  for (const p of [...out]) {
    if (p.slug !== "vach_bang" || !p.cells) continue;
    const [x, y, cw, cd] = p.cells;
    if (blocked(x, y + cd) || blocked(x + cw - 1, y + cd)) continue;
    const mau = y + cd < wall ? 1 : 0;
    out.push({
      slug: "tuyet_don",
      frame: mau * 3 + pick("tuyet_don", x, y, 3),
      x: p.x,
      y: p.y + CHAN_VACH,
    });
  }
  const { cx, cy, r } = map.def.town;
  for (let y = wall; y < h; y++)
    for (let x = 0; x < w; x++)
      if (at(x, y) === T.Grass && hash01(seed, x, y, 0x44) < 0.07)
        out.push({
          slug: "co_suong",
          frame: pick("co_suong", x, y),
          x: (x + 0.5) * TILE,
          y: (y + 1) * TILE,
        });
  // đèn đá ấm hai bên lối vào sân, đèn băng trước cửa thất; bàn đàn cạnh lư
  const lamp = (x: number, y: number, frame: number) =>
    out.push({ slug: "den_da", frame, x: x * TILE, y: y * TILE });
  for (const s of [-1, 1]) {
    lamp(cx + s * 2, wall + 2, 1);
    lamp(cx + s * 2, wall + 9, 1);
    lamp(cx + s * 4.5, cy - r + 3, 0);
    lamp(cx + s * 4.5, cy + 4, 0);
  }
  out.push({ slug: "ban_dan", frame: 0, x: (cx + 3.5) * TILE, y: (cy - 1.5) * TILE });
  return out;
}

const inside = (r: { x: number; y: number; w: number; h: number }, x: number, y: number) =>
  x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/** Dạng ghi vào `props.json`: xem `Dressing` ở client/src/gfx/map-props.ts. `khung(tên)` trả số thứ tự của `<slug>#<khung>`. */
export const dressRows = (map: GameMap, khung: (ten: string) => number): number[][] =>
  dressingOf(map).map((p) => [
    khung(`${p.slug}#${p.frame}`),
    p.x,
    p.y,
    p.tint ?? 0xffffff,
    ...(p.cells ?? [0, 0, 0, 0]),
  ]);
