/**
 * Kiểu dữ liệu của `assets/khu-dan-cu/<bản đồ>.json` (QUYET_DINH_M3 mục 114): nhà, tường, cổng, đồ và cây của một khu dân cư.
 * `client/scripts/khu-dan-cu/gen-khu-dan-cu.ts` sinh từ bố cục. Chỉ là HÌNH: va chạm nằm ở `shared/`. Mọi bậc máy đều phải vẽ, kể cả bậc Thấp, vì nhà và tường chặn đường.
 */
export interface KhuDanCuVat {
  /** Tên khung trong `khung`. */
  readonly v: string;
  /** Điểm neo, px thế giới. */
  readonly x: number;
  readonly y: number;
  /** Độ sâu vẽ như mọi thực thể (tường dọc lấy đầu bắc nên khác `y`); `dat` = nằm sát đất (cầu, sàn, trận đồ): dưới mọi bóng, vẽ theo thứ tự trong danh sách. */
  readonly z: number | "dat";
  /** Lật ngang (điểm neo lật theo). */
  readonly lat?: true;
  /** Khung mỗi giây khi dùng tờ chuyển động (`dong`); vắng = luôn đứng yên. */
  readonly cap?: number;
  /** Lệch nhịp khung, 0..1 vòng. */
  readonly pha?: number;
  /** Cao từ 3 ô: phải mờ đi khi che người chơi, quái hay mục tiêu (`gfx/scenery/occlusion.ts`). */
  readonly che?: true;
  /** Bóng dưới chân: elip tâm (x, y), bán kính rx, ry, px thế giới. */
  readonly bong?: readonly [x: number, y: number, rx: number, ry: number];
  /** Bóng của chân thứ hai, cho đồ đứng trên hai chân cách xa nhau (dây đèn, giàn phơi). */
  readonly bong2?: readonly [x: number, y: number, rx: number, ry: number];
  /** Hình nhỏ gắn trên vật thứ mấy của `vat` (đèn treo, ống khói): mờ theo vật đó, không tự che người. */
  readonly theo?: number;
}

/** Một tờ hình: cỡ (điểm ảnh), điểm neo của từng hình và [x, y, rộng, cao] từng khung trên tờ. */
export interface KhuDanCuTo {
  readonly w: number;
  readonly h: number;
  readonly khung: Readonly<
    Record<
      string,
      {
        readonly neo: readonly [number, number];
        readonly o: readonly (readonly [number, number, number, number])[];
      }
    >
  >;
}

/** Tờ chính `<bản đồ>.png`: mỗi hình đúng MỘT khung, đủ để vẽ cả khu ở mọi bậc. */
export interface KhuDanCuData extends KhuDanCuTo {
  readonly map: string;
  readonly vat: readonly KhuDanCuVat[];
  /** Tờ `<bản đồ>-dong.png`: đủ khung của các hình có `cap`, cùng tên, cùng neo. Bậc Thấp và khi giảm chuyển động thì không cần tải. */
  readonly dong: KhuDanCuTo;
}

/** Hình vẽ nửa cỡ, như kỳ cảnh. */
export const KHU_DAN_CU_SCALE = 2;
/** Độ đậm của bóng đen dưới chân. */
export const KHU_DAN_CU_BONG = 0.28;
