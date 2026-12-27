// Ảnh mẫu tóc bạc theo tuổi (#3351, QUYET_DINH_M3 mục 118 điểm C.6) cho người dùng duyệt TRƯỚC khi nối vào game. Dùng đúng hàm màu của client (`grey-hair.ts`).
// `npx tsx client/scripts/avatar/mau-toc-bac.ts [thư mục ra]` (mặc định `docs/screenshots/tu-lam`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { type Ramp, rampOf } from "../../src/gfx/avatar/dye";
import { greyHairRamp } from "../../src/gfx/avatar/grey-hair";
import { HAIR_COLORS } from "../../src/gfx/avatar/palettes";
import { composeFrame, LOOKS } from "./compose.mjs";
import { SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";

const S = SIZES.S;
const NEN = 0x6f8f5a;
const MUC = [0, 1, 2, 3];
const HUONG = ["down", "right", "up"] as const;
interface Mau {
  g: "nam" | "nu";
  toc?: number;
  mat?: number;
  mau?: number;
}

/** Một người đứng yên, tóc ở mức bạc `muc`, tay không. */
export function nguoiBac({ g, toc = 1, mat = 1, mau = 0 }: Mau, muc: number, huong: string) {
  const hair: Ramp = greyHairRamp(rampOf(HAIR_COLORS[mau]!), muc);
  return composeFrame(S, { ...LOOKS[g], toc, mat, hair, kiem: null }, huong, "idle", 0);
}

/** Bảng ô: mỗi hàng một danh sách khung. */
function bang(hang: InstanceType<typeof Surface>[][], phong: number): Buffer {
  const to = new Surface(Math.max(...hang.map((h) => h.length)) * S.W, hang.length * S.H).fill(NEN);
  hang.forEach((h, y) => h.forEach((o, x) => to.blit(o, x * S.W, y * S.H)));
  return to.scale(phong).toPNG();
}

/** Bốn cột = mức 0, 1, 2, 3 (đen, 60 %, 75 %, 90 % thọ); mỗi mức ba hướng xuống, phải, lên. */
export const mucTheoHuong = () =>
  [{ g: "nam" }, { g: "nam", toc: 3, mat: 11 }, { g: "nu" }, { g: "nu", toc: 4 }].map((m) =>
    MUC.flatMap((s) => HUONG.map((d) => nguoiBac(m as Mau, s, d))),
  );
/** Cột = mười hai màu tóc của người chơi, hàng = bốn mức. */
export const mucTheoMau = () =>
  MUC.map((s) =>
    HAIR_COLORS.map((_, mau) => nguoiBac({ g: mau % 2 ? "nu" : "nam", mau }, s, "down")),
  );
/** Mọi kiểu tóc đang giữ (1..75) ở mức 2 rồi mức 3. */
export const moiKieu = () =>
  [2, 3].flatMap((s) =>
    [0, 1, 2, 3, 4].map((h) =>
      Array.from({ length: 15 }, (_, i) =>
        nguoiBac({ g: i % 2 ? "nu" : "nam", toc: h * 15 + i + 1 }, s, "down"),
      ),
    ),
  );

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ra = path.resolve(
    process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/tu-lam", import.meta.url)),
  );
  fs.mkdirSync(ra, { recursive: true });
  fs.writeFileSync(path.join(ra, "toc-bac-ba-muc.png"), bang(mucTheoHuong(), 3));
  fs.writeFileSync(path.join(ra, "toc-bac-mau-toc.png"), bang(mucTheoMau(), 3));
  fs.writeFileSync(path.join(ra, "toc-bac-moi-kieu.png"), bang(moiKieu(), 2));
}
