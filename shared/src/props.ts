// Vật đặt tay cố định trên bản đồ (#2663, docs/THIET_KE_VUNG_AN.md): lư, cửa thất, trận đồ... Toạ độ và vùng va chạm là DỮ LIỆU ở `shared/`
// nên máy chủ và máy khách chặn giống hệt nhau. Không sửa ô (`tiles`): vật chỉ thêm vùng chặn hình chữ nhật.

/** Chữ nhật tính bằng px, `x, y` là góc trên trái. Với `PropKind.blocks` thì tính TƯƠNG ĐỐI điểm neo của vật. */
export interface PropRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface PropKind {
  /** Kích thước hình (px THẾ GIỚI: hình cảnh quan được phóng gấp đôi điểm ảnh gốc). Điểm neo của vật là GIỮA CẠNH ĐÁY (chân) của hình. */
  readonly w: number;
  readonly h: number;
  /** Vùng chặn, gọn trong hình; rỗng là vật nằm trên nền, đi qua được. */
  readonly blocks: readonly PropRect[];
}

export const PROP_KINDS = {
  /** Lư tranh: chặn phần tường và hiên, mái đi ra sau được. */
  lu_tranh: { w: 128, h: 120, blocks: [{ x: -58, y: -56, w: 116, h: 56 }] },
  /** Cửa thạch thất: hai trụ đá chặn, lối giữa rộng 64 px (đúng hai ô hở trên vách; thân người 22 px nên còn 42 px để lách). */
  cua_that: {
    w: 128,
    h: 112,
    blocks: [
      { x: -64, y: -48, w: 32, h: 48 },
      { x: 32, y: -48, w: 32, h: 48 },
    ],
  },
  /** Khe đá ở chỗ ứng viên lối vào vùng ẩn (mọi chỗ giống hệt nhau, `docs/VUNG_AN.md` mục 1): đi qua được. */
  da_khe: { w: 96, h: 88, blocks: [] },
  /** Trận đồ vẽ trên nền. */
  tran_do: { w: 192, h: 144, blocks: [] },
} as const satisfies Record<string, PropKind>;

export type PropKindId = keyof typeof PROP_KINDS;

/** Một vật đặt tay trong `MapDef.props`. */
export interface PropDef {
  /** Duy nhất trong một bản đồ */
  readonly id: string;
  readonly kind: PropKindId;
  /** Điểm neo (px thế giới): giữa cạnh đáy của hình */
  readonly x: number;
  readonly y: number;
}

/** Vùng chặn (px thế giới) của một vật; `kind` lạ thì rỗng. */
export function propBlocks(p: PropDef): PropRect[] {
  if (!Object.prototype.hasOwnProperty.call(PROP_KINDS, p.kind)) return [];
  return PROP_KINDS[p.kind].blocks.map((b) => ({ x: p.x + b.x, y: p.y + b.y, w: b.w, h: b.h }));
}

/**
 * Lỗi của danh sách vật trên bản đồ rộng `worldW` x `worldH` px (rỗng = hợp lệ): id rỗng / trùng, loại lạ, toạ độ không hữu hạn,
 * hình không nằm gọn trong phần bên trong viền một ô (`border` px).
 */
export function propErrors(
  props: readonly PropDef[],
  worldW: number,
  worldH: number,
  border: number,
): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  for (const p of props) {
    const at = `vật ${p.id}`;
    if (typeof p.id !== "string" || !p.id || ids.has(p.id)) errs.push(`${at}: id rỗng hoặc trùng`);
    ids.add(p.id);
    if (!Object.prototype.hasOwnProperty.call(PROP_KINDS, p.kind)) {
      errs.push(`${at}: loại lạ "${String(p.kind)}"`);
      continue;
    }
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      errs.push(`${at}: toạ độ phải là số hữu hạn (${p.x}, ${p.y})`);
      continue;
    }
    const k = PROP_KINDS[p.kind];
    if (
      p.x - k.w / 2 < border ||
      p.x + k.w / 2 > worldW - border ||
      p.y - k.h < border ||
      p.y > worldH - border
    )
      errs.push(`${at}: hình không nằm gọn trong bản đồ`);
  }
  return errs;
}
