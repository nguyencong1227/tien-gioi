// Nhuộm lớp nhân vật (mục 81, L2; `docs/THIET_KE_NGOAI_HINH.md` mục 4.4, quy ước màu `docs/art/NGOAI_HINH_LOP.md` mục 2).
//
// PNG của mỗi lớp chỉ mang màu QUY ƯỚC: mỗi điểm ảnh hoặc trong suốt hẳn hoặc đặc hẳn (alpha 255) và là ĐÚNG một màu của bảng `MARKER_RAMPS`
// (hoặc một dải cố định: thép, trắng, vàng, chuôi, môi). Nhuộm = thay màu quy ước bằng màu thật theo SO KHỚP CHÍNH XÁC (không theo khoảng cách
// màu: màu lạ giữ nguyên), một lượt qua các điểm ảnh. Mỗi dải của một màu thật sinh từ MỘT màu gốc (`rampOf`), nên bảng màu của người chơi
// (`palettes.ts`) chỉ lưu màu gốc.
//
// Tệp này thuần số học, không đụng Phaser / DOM; `Uint8ClampedArray` là `ImageData.data` của canvas nháp.
// Đối chiếu từng byte với bộ ghép tham chiếu của I (`client/scripts/avatar/compose.mjs`) ở `dye.test.ts`.

/** Màu 0xRRGGBB. */
export type Rgb = number;

/** Dải bốn sắc: [sáng, gốc, tối, mực viền]. */
export type Ramp = readonly [Rgb, Rgb, Rgb, Rgb];

/** Sắc ngả vàng nhạt cho sắc sáng, sắc ngả lam cho bóng tối (bóng lạnh): hằng của quy ước nhuộm, KHÔNG tự đổi (lệch với `compose.mjs` là test đỏ). */
const LIGHT_TINT: Rgb = 0xfff8e8;
const SHADE_TINT: Rgb = 0x1a1830;
const INK_TINT: Rgb = 0x0c0a1c;
const LIGHT_K = 0.42;
const SHADE_K = 0.34;
const INK_K = 0.72;

const chan = (c: Rgb, i: number): number => (c >> (16 - 8 * i)) & 255;

/** Trộn `a` về phía `b` một phần `k` (0..1), làm tròn từng kênh. */
export function mixRgb(a: Rgb, b: Rgb, k: number): Rgb {
  let out = 0;
  for (let i = 0; i < 3; i++)
    out = (out << 8) | Math.round(chan(a, i) + (chan(b, i) - chan(a, i)) * k);
  return out;
}

/** Dải bốn sắc sinh từ MỘT màu gốc (`base` được cắt về 24 bit: số lạ không ném lỗi). */
export function rampOf(base: Rgb): Ramp {
  const c = base & 0xffffff;
  return [
    mixRgb(c, LIGHT_TINT, LIGHT_K),
    c,
    mixRgb(c, SHADE_TINT, SHADE_K),
    mixRgb(c, INK_TINT, INK_K),
  ];
}

/** Các dải ĐỔI ĐƯỢC của lớp: `main` / `sub` = vùng nhuộm chính / phụ (`dyeA` / `dyeB`), còn lại theo ngoại hình gốc. */
export const DYE_SLOTS = ["main", "sub", "skin", "hair", "eye"] as const;
export type DyeSlot = (typeof DYE_SLOTS)[number];

/** Bảng màu QUY ƯỚC trong PNG của lớp (khớp `docs/art/NGOAI_HINH_LOP.md` mục 2 và `MARKER` của `layers.mjs`). */
export const MARKER_RAMPS: Readonly<Record<DyeSlot, Ramp>> = {
  main: [0xf0a0c8, 0xd0508c, 0x902060, 0x501038],
  sub: [0xa0f0e0, 0x40c8b0, 0x208070, 0x104038],
  skin: [0xffe0c0, 0xf0b890, 0xc88860, 0x704030],
  hair: [0x8088a0, 0x505870, 0x303448, 0x181a28],
  eye: [0x90c0ff, 0x4080e0, 0x204890, 0x102040],
};

/** Dải CỐ ĐỊNH (giữ nguyên khi ghép): thép, trắng, vàng, chuôi, môi. Chỉ để test canh lớp không dùng màu lạ. */
export const FIXED_RAMPS: readonly Ramp[] = [
  [0xf4f8ff, 0xc2ccdc, 0x8490a8, 0x2c3446],
  [0xffffff, 0xe6e8ee, 0xb8bcc8, 0x5a5e6c],
  [0xffe9a0, 0xe8b84a, 0xa87820, 0x4a3210],
  [0x9a6a48, 0x6e4630, 0x482c1e, 0x24140c],
  [0xe08078, 0xc0605a, 0x904040, 0x602828],
];

/** Màu thật cho từng dải đổi được. Dải vắng thì giữ màu quy ước (vd lớp thân chỉ cần `skin`). */
export type DyePalette = Readonly<Partial<Record<DyeSlot, Ramp>>>;

/** Bảng tra màu quy ước -> màu thật (tối đa 20 mục). Dải vắng không có mục. Bộ ghép (`compose.ts`) dựng một lần cho mỗi lớp rồi tra từng điểm ảnh. */
export function dyeLookup(pal: DyePalette): ReadonlyMap<Rgb, Rgb> {
  const map = new Map<Rgb, Rgb>();
  for (const slot of DYE_SLOTS) {
    const to = pal[slot];
    if (!to) continue;
    const from = MARKER_RAMPS[slot];
    for (let i = 0; i < 4; i++) map.set(from[i]!, to[i]! & 0xffffff);
  }
  return map;
}

/**
 * Nhuộm TẠI CHỖ `data` (RGBA, `ImageData.data` hoặc bộ đệm tương đương): điểm ảnh đặc mang đúng một màu quy ước của dải có trong `pal` thì đổi sang
 * màu thật tương ứng; điểm trong suốt, bán trong suốt hay màu lạ giữ nguyên (alpha KHÔNG bao giờ bị đổi). Trả số điểm ảnh đã đổi.
 */
export function recolor(data: Uint8ClampedArray | Uint8Array, pal: DyePalette): number {
  const map = dyeLookup(pal);
  if (map.size === 0) return 0;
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
