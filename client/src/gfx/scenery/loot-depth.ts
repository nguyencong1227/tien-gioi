/**
 * Độ sâu của ĐỒ RƠI (#2777). Đồ rơi xếp lớp theo `y` nên rơi ngay sau gốc cây / đá là khuất cả hình lẫn tên: 5-13 % số ô đi được ở 15 bản đồ. Bộ mờ (`occlusion.ts`) không lo ca này
 * (chỉ vật cao >= 3 ô, và không theo dõi đồ rơi), nên món bị che được nâng lên NGAY TRÊN vật che nó; món ở chỗ trống giữ độ sâu cũ.
 * Thuần, không Phaser: cây đứng yên nên cảnh chỉ tính một lần cho mỗi món (tính lại khi đồ dời chỗ hoặc bộ cây đổi).
 *
 * QUÁI (#2938, #3919): trùm, quái đang gồng đòn và con đang bị nhắm cũng không được khuất sau cây, nhà (`unit`); quái di chuyển nên tính mỗi khung, nhưng chỉ cho các con đó.
 */
import { OccluderGrid, type Occluder } from "./occlusion";

/** Hình một món đồ (vòng sáng + icon) quanh điểm rơi (px): nửa rộng, phần trên và phần dưới điểm rơi. */
const NUA_RONG = 11;
const TREN = 14;
const DUOI = 13;
/** Phần dưới chân quái (px) còn coi là hình của nó. */
const DUOI_QUAI = 4;
/** Nhãn NPC chiếm khoảng này (px) phía trên chân: từ đáy chức danh tới đỉnh dấu nhiệm vụ. */
const NHAN_DUOI = 22;
const NHAN_TREN = 78;
/** `warn` không mang id quái: con đứng cách gốc vùng báo trong chừng này (px, mỗi trục) là con đang gồng (nó đứng yên lúc gồng, chỉ lệch tối đa một nhịp đồng bộ). */
export const GOC_BAO_DON = 16;

/** Quái ở (`qx`, `qy`) có phải nguồn của vùng báo gốc (`x`, `y`) không. */
export function laNguonBaoDon(qx: number, qy: number, x: number, y: number): boolean {
  return Math.abs(qx - x) <= GOC_BAO_DON && Math.abs(qy - y) <= GOC_BAO_DON;
}

/** Hình nhân vật quanh gốc (px): nửa rộng và phần trên gốc. */
const NGUOI_NUA_RONG = 16;
const NGUOI_TREN = 32;

/**
 * Độ sâu cho nhân vật của mình khi đứng cạnh con quái đã được nâng lên trên vật che (#3919): người ở TRƯỚC quái (`y` lớn hơn) và hai hình chồng nhau thì nằm ngay trên quái; còn lại giữ `z`.
 */
export function nguoiTruocQuai(
  z: number,
  x: number,
  y: number,
  quai: { x: number; y: number; z: number },
  quaiNuaRong: number,
  quaiNuaCao: number,
): number {
  if (quai.z <= z || y < quai.y) return z;
  if (Math.abs(x - quai.x) >= quaiNuaRong + NGUOI_NUA_RONG) return z;
  return y - NGUOI_TREN < quai.y + quaiNuaCao ? quai.z + 0.01 : z;
}

/** Một món đồ rơi, phần cần để chọn tên hiện. */
interface MonCoTen {
  root: { x: number; y: number };
  label: { width: number; setVisible(v: boolean): unknown };
  bac: number;
}

/** Hai tên cách nhau ít hơn chừng này (px) theo chiều dọc là đè nhau. */
export const TEN_CAO = 14;

/** Nhiều món rơi chồng một chỗ: tên nào đè lên tên được ưu tiên hơn thì ẩn (#3969). Ưu tiên món sắp nhặt (`gan`), rồi món hiếm hơn. Chỉ gọi khi bộ đồ hoặc món sắp nhặt đổi. */
export function chonNhan<T extends MonCoTen>(ds: Iterable<T>, gan?: T): void {
  const giu: T[] = [];
  const uu = (m: T) => (m === gan ? 9 : m.bac);
  for (const m of [...ds].sort((a, b) => uu(b) - uu(a))) {
    const hien = !giu.some(
      (g) =>
        Math.abs(g.root.y - m.root.y) < TEN_CAO &&
        Math.abs(g.root.x - m.root.x) < (g.label.width + m.label.width) / 2,
    );
    m.label.setVisible(hien);
    if (hien) giu.push(m);
  }
}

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
    return this.tren(y - 2, x - NUA_RONG, y - TREN, x + NUA_RONG, y + DUOI);
  }

  /** Độ sâu cho quái cần thấy, chân ở (`x`, `y`), hình rộng `2 * nuaRong`, cao `cao` phía trên chân: `y` như thường, hoặc trên vật che nó (#2938). */
  unit(x: number, y: number, nuaRong: number, cao: number): number {
    return this.tren(y, x - nuaRong, y - cao, x + nuaRong, y + DUOI_QUAI);
  }

  /** Độ sâu cho nhãn (tên, chức danh, dấu nhiệm vụ) của NPC, hoặc tên của nhân vật mình, đứng ở (`x`, `y`), rộng `2 * nuaRong`: `y` như thường, hoặc trên vật che chạm vào nhãn (#3363). */
  nhan(x: number, y: number, nuaRong: number): number {
    return this.tren(y, x - nuaRong, y - NHAN_TREN, x + nuaRong, y - NHAN_DUOI);
  }

  /** `z`, hoặc ngay trên vật che đứng trước nhất trong số các vật che chạm hộp (`x0`, `y0`)-(`x1`, `y1`). Không cấp phát. */
  private tren(z: number, x0: number, y0: number, x1: number, y1: number): number {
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
