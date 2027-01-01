/**
 * Xếp mảnh vách băng (Hẻm Băng Vọng) và tường gãy (Thuỷ Phủ) lên các ô đá của Hàn Giao Lĩnh (#3426). MỘT nguồn cho ảnh phác và lớp hình trong game.
 * Mỗi mảnh chỉ phủ ô `T.Rock` nên va chạm không đổi; đá rải của cảnh quan là ô nền, nằm dưới và bị mảnh che.
 */
import { T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import * as P from "./phac-han-giao-rong";
import { SAU } from "./vach-bang.mjs";

const { W, H } = P;
/** Mảnh: loại, [x, y, rộng, sâu] ô đá nó phủ, số dáng. */
export type Manh = readonly [loai: "vach" | "gayNgang" | "gayDoc", o: readonly [number, number, number, number], hat: number]; // prettier-ignore
/** Số dáng vách mỗi bề rộng, đoạn tường ngang và dọc dài nhất: giữ tờ hình dưới trần bộ nhớ. Đoạn dọc để dài vì chỗ nối lộ mặt đá. */
const SO_DANG = 4;
const NGANG_DAI = 4;
const DOC_DAI = 12;

export function xepDa(g: Uint8Array): Manh[] {
  const ra: Manh[] = [];
  const xong = new Uint8Array(W * H);
  const trong = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < W && y < H && g[y * W + x] === T.Rock && !xong[y * W + x];
  const them = (loai: Manh[0], o: Manh[1], hat = 0) => {
    for (let j = 0; j < o[3]; j++) for (let i = 0; i < o[2]; i++) xong[(o[1] + j) * W + o[0] + i] = 1;
    ra.push([loai, o, hat]);
  }; // prettier-ignore
  const gay = (x: number, y: number) => trong(x, y) && P.tuongGay(x, y);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!gay(x, y)) continue;
      let [n, m] = [1, 1];
      while (n < NGANG_DAI && gay(x + n, y)) n++;
      if (n === 1) while (m < DOC_DAI && gay(x, y + m) && !gay(x + 1, y + m)) m++;
      // ô lẻ: một khúc tường ngang, cột dọc một ô trông như cọc
      them(m > 1 ? "gayDoc" : "gayNgang", [x, y, n, m]);
    }
  // ốp từ mép khe lùi vào trong núi; chỗ hẹp không đủ khối thì để đá rời
  for (let y = H - 1; y >= SAU; y--)
    for (let x = 0; x < W; x++) {
      if (!P.trongHem(x, y)) continue;
      const muon = 2 + Math.floor(bam(x, y, 71) * 3);
      for (let a = muon; a >= 2; a--) {
        let du = true;
        for (let j = 0; du && j < SAU; j++)
          for (let i = 0; du && i < a; i++) du = trong(x + i, y - j);
        if (!du) continue;
        them("vach", [x, y - SAU + 1, a, SAU], 1 + Math.floor(bam(x, y, 72) * SO_DANG));
        break;
      }
    }
  return ra;
}
