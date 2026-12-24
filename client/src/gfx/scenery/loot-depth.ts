/**
 * Độ sâu của ĐỒ RƠI (#2777). Đồ rơi xếp lớp theo `y` nên rơi ngay sau gốc cây / đá là khuất cả hình lẫn tên: 5-13 % số ô đi được ở 15 bản đồ. Bộ mờ (`occlusion.ts`) không lo ca này
 * (chỉ vật cao >= 3 ô, và không theo dõi đồ rơi), nên món bị che được nâng lên NGAY TRÊN vật che nó; món ở chỗ trống giữ độ sâu cũ.
 * Thuần, không Phaser: cây đứng yên nên cảnh chỉ tính một lần cho mỗi món (tính lại khi đồ dời chỗ hoặc bộ cây đổi).
 */
import { OccluderGrid, type Occluder } from "./occlusion";

/** Hình một món đồ (vòng sáng + icon) quanh điểm rơi (px): nửa rộng, phần trên và phần dưới điểm rơi. */
const NUA_RONG = 11;
const TREN = 14;
const DUOI = 13;

export class LootDepth {
  private readonly grid: OccluderGrid;
  private readonly cand: Int32Array;

  constructor(
    private readonly occluders: readonly Occluder[],
    worldW?: number,
  ) {
    this.grid = new OccluderGrid(occluders, undefined, worldW);
    this.cand = new Int32Array(occluders.length);
  }

  /** Độ sâu cho món đồ ở (`x`, `y`): `y - 2` như thường, hoặc trên vật che đứng TRƯỚC nhất của nó. */
  at(x: number, y: number): number {
    const x0 = x - NUA_RONG;
    const x1 = x + NUA_RONG;
    const y0 = y - TREN;
    const y1 = y + DUOI;
    let z = y - 2;
    const n = this.grid.query(x0, y0, x1, y1, this.cand);
    for (let i = 0; i < n; i++) {
      // Hộp ĐẦY ĐỦ của vật che, không thu hai bên như `occludes`: nâng thừa ở góc trống của tán không hại gì
      const o = this.occluders[this.cand[i]!]!;
      if (o.baseY < z || o.baseY - o.h >= y1) continue;
      if (o.x - o.w / 2 < x1 && o.x + o.w / 2 > x0) z = o.baseY + 0.5;
    }
    return z;
  }

  /** Có vật che nào chạm hình vuông nửa cạnh `r` quanh (`x`, `y`) không (vùng báo đòn nằm dưới tán cây, #2777). */
  phu(x: number, y: number, r: number): boolean {
    const n = this.grid.query(x - r, y - r, x + r, y + r, this.cand);
    for (let i = 0; i < n; i++) {
      const o = this.occluders[this.cand[i]!]!;
      if (Math.abs(o.x - x) < o.w / 2 + r && o.baseY > y - r && o.baseY - o.h < y + r) return true;
    }
    return false;
  }
}
