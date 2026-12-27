/**
 * THANG HÀO NHOÁNG của chiêu (mục 102.6, #2842, `docs/THANG_HAO_NHOANG.md`): chiêu học ở cảnh giới càng cao hoặc luyện tới tầng càng cao thì phát càng lớn,
 * nhiều lớp. Hàm THUẦN (không Phaser, không đọc trạng thái toàn cục): nhận chiêu + tầng + hồ sơ chất lượng, trả thông số để lớp vẽ làm theo. Lát này CHỈ có số
 * liệu và luật (chưa nối vào `WorldScene`: người chơi chưa thấy đổi); các lớp hình (quầng, vành, dư ảnh, trận, chớp, đáp đòn) do lát sau vẽ.
 *
 * Bảng số khớp mục 2-3 của tài liệu và khớp mã hình của I (`client/scripts/hieu-ung/thang-bac.mjs`, test `spectacle.test.ts` canh hai bên).
 * Ràng buộc mục 4 nằm trong hàm này: bậc cao hơn / tầng cao hơn KHÔNG BAO GIỜ cho cỡ, hạt, số lớp nhỏ hơn; máy yếu bớt lớp nhưng cỡ vẫn tăng theo bậc và
 * bậc 2 trở lên còn quầng; chiêu của người khác không rung, không chớp, hạt nhân 0,7; giảm chuyển động / tắt rung / tắt chớp thì bỏ phần đó.
 */
import { SKILL_TIER_MAX } from "@tien-gioi/shared";
import type { SkillDef } from "@tien-gioi/shared";
import type { Tier } from "../quality";

/** Bậc hào nhoáng 1..5 (suy từ `reqRealm`, không thêm trường dữ liệu). */
export type SpectacleBac = 1 | 2 | 3 | 4 | 5;

/** Một dòng của bảng mục 2: cỡ, hạt tối đa theo [Thấp, Vừa, Cao trở lên], số dư ảnh, rung màn (chỉ chiêu của mình, bậc 4 trở lên). */
interface BacRow {
  co: number;
  hat: readonly [number, number, number];
  duAnh: 0 | 1 | 2 | 3;
  rung: { ms: number; bien: number } | null;
}

/** Bảng mục 2 (`docs/THANG_HAO_NHOANG.md`). Đổi số thì đổi cả tài liệu và `thang-bac.mjs`: test đỏ nếu lệch. */
export const SPECTACLE_BAC: Record<SpectacleBac, BacRow> = {
  1: { co: 1.0, hat: [6, 10, 12], duAnh: 0, rung: null },
  2: { co: 1.1, hat: [8, 14, 18], duAnh: 0, rung: null },
  3: { co: 1.25, hat: [10, 20, 26], duAnh: 1, rung: null },
  4: { co: 1.4, hat: [14, 28, 36], duAnh: 2, rung: { ms: 120, bien: 0.002 } },
  5: { co: 1.6, hat: [18, 38, 48], duAnh: 3, rung: { ms: 200, bien: 0.004 } },
};

/** Cộng thêm theo tầng (mục 3): cỡ x (1 + 0,04 x (tầng - 1)), hạt x (1 + 0,08 x (tầng - 1)). Từ `SPECTACLE_VANH_TANG` thêm một vành quanh người dùng. */
export const SPECTACLE_CO_MOI_TANG = 0.04;
export const SPECTACLE_HAT_MOI_TANG = 0.08;
export const SPECTACLE_VANH_TANG = 4;
/** Chiêu của người khác: hạt nhân hệ số này (mục 4, "đông người"). */
export const SPECTACLE_HAT_NGUOI_KHAC = 0.7;

/** Bậc từ cảnh giới học: 1 Luyện Khí, 2 Trúc Cơ, 3 Kim Đan + Nguyên Anh, 4 Hóa Thần + Luyện Hư, 5 Hợp Thể trở lên. Giá trị hỏng / dưới 1 rơi về bậc 1. */
export function spectacleBacOf(reqRealm: number): SpectacleBac {
  if (!Number.isFinite(reqRealm) || reqRealm < 2) return 1;
  if (reqRealm < 3) return 2;
  if (reqRealm < 5) return 3;
  if (reqRealm < 7) return 4;
  return 5;
}

/**
 * Tầng chiêu từ tin `fx` `cast` (`lv?`): THIẾU hoặc HỎNG (không phải số nguyên hữu hạn) coi là 1; số nguyên ngoài khoảng kẹp vào 1..`SKILL_TIER_MAX`.
 * Nhận `unknown` vì giá trị đến từ mạng.
 */
export function spectacleLevelOf(lv: unknown): number {
  if (typeof lv !== "number" || !Number.isInteger(lv)) return 1;
  return Math.min(SKILL_TIER_MAX, Math.max(1, lv));
}

/** Phần của hồ sơ chất lượng mà thang hào nhoáng đọc (trích từ `QualityProfile`, thêm `mine`). */
export interface SpectacleProfile {
  tier: Tier;
  /** `getQuality().shake` (đã tính giảm chuyển động). */
  shake: boolean;
  /** `getQuality().flashes`. */
  flashes: boolean;
  reducedMotion: boolean;
  /** Chiêu của CHÍNH người chơi (người khác: không rung, không chớp, hạt x 0,7). */
  mine: boolean;
}

/** Thông số hào nhoáng của MỘT lần dùng chiêu. */
export interface Spectacle {
  bac: SpectacleBac;
  /** Tầng đã làm sạch (1..`SKILL_TIER_MAX`). */
  tang: number;
  /** Hệ số cỡ cho hạt, quầng, trang trí. KHÔNG áp lên vùng tô / vành đánh dấu đòn (hình không nói dối về tầm). */
  co: number;
  /** Số hạt tối đa của lần dùng chiêu (đã nhân tầng, bậc chất lượng, người khác). */
  hat: number;
  /** Quầng chân: từ bậc 2, ở MỌI hồ sơ. */
  quang: boolean;
  /** Vành nở: từ bậc 3, không có ở bậc Thấp. */
  vanh: boolean;
  /** Số hình dư ảnh (0..3): không có ở bậc Thấp và khi giảm chuyển động. */
  duAnh: number;
  /** Hoa văn trận dưới chân: từ bậc 4, không có ở bậc Thấp. */
  tran: boolean;
  /** Chớp sáng tại chỗ: từ bậc 4, chỉ chiêu của mình, cần `flashes` và không giảm chuyển động, không có ở bậc Thấp. */
  chop: boolean;
  /** Lớp đáp đòn thứ hai: từ bậc 5, không có ở bậc Thấp. */
  dap: boolean;
  /** Vành thêm quanh người dùng của tầng cao (từ tầng `SPECTACLE_VANH_TANG`), ở mọi hồ sơ. */
  vanhTang: boolean;
  /** Rung màn: chỉ chiêu của mình, bậc 4 trở lên, cần `shake` và không giảm chuyển động. */
  rung: { ms: number; bien: number } | null;
}

/** Chỉ số cột `hat` theo bậc chất lượng: Thấp, Vừa, Cao trở lên. */
const HAT_COT: Record<Tier, 0 | 1 | 2> = { low: 0, mid: 1, high: 2, ultra: 2 };

/**
 * Thông số hào nhoáng của một lần dùng chiêu. `def` chỉ cần `reqRealm`; `level` là `lv` của tin (thiếu / hỏng = 1, kẹp 1..`SKILL_TIER_MAX`).
 * Bất biến (test canh trên MỌI chiêu và cả bốn bậc chất lượng): tăng bậc hoặc tăng tầng không bao giờ giảm cỡ, hạt, số lớp.
 */
export function spectacleOf(
  def: Pick<SkillDef, "reqRealm">,
  level: unknown,
  profile: SpectacleProfile,
): Spectacle {
  const bac = spectacleBacOf(def.reqRealm);
  const tang = spectacleLevelOf(level);
  const row = SPECTACLE_BAC[bac];
  const yeu = profile.tier === "low";
  const nhe = profile.reducedMotion;
  const hatGoc = Math.floor(
    row.hat[HAT_COT[profile.tier]] * (1 + SPECTACLE_HAT_MOI_TANG * (tang - 1)),
  );
  return {
    bac,
    tang,
    co: row.co * (1 + SPECTACLE_CO_MOI_TANG * (tang - 1)),
    hat: profile.mine ? hatGoc : Math.floor(hatGoc * SPECTACLE_HAT_NGUOI_KHAC),
    quang: bac >= 2,
    vanh: !yeu && bac >= 3,
    duAnh: yeu || nhe ? 0 : row.duAnh,
    tran: !yeu && bac >= 4,
    chop: !yeu && bac >= 4 && profile.mine && profile.flashes && !nhe,
    dap: !yeu && bac >= 5,
    vanhTang: tang >= SPECTACLE_VANH_TANG,
    rung: profile.mine && profile.shake && !nhe ? row.rung : null,
  };
}

/** Số lớp hình đang bật (để so "nhiều lớp hơn" trong test và để bỏ lớp phụ khi thiếu ngân sách). */
export function spectacleLayerCount(s: Spectacle): number {
  return (
    (s.quang ? 1 : 0) +
    (s.vanh ? 1 : 0) +
    s.duAnh +
    (s.tran ? 1 : 0) +
    (s.chop ? 1 : 0) +
    (s.dap ? 1 : 0) +
    (s.vanhTang ? 1 : 0)
  );
}
