/**
 * Xếp mảnh vách băng (Hẻm Băng Vọng và mọi khối đá lớn) và tường gãy (Thuỷ Phủ) lên các ô đá của Hàn Giao Lĩnh (#3426). MỘT nguồn cho ảnh phác và lớp hình trong game.
 * Mỗi mảnh chỉ phủ ô `T.Rock` nên va chạm không đổi; đá rải của cảnh quan là ô nền, nằm dưới và bị mảnh che.
 */
import { T } from "@tien-gioi/shared";
import * as P from "./phac-han-giao-rong";
import { opVach } from "./op-vach";

const { W, H } = P;
/** Mảnh: loại, [x, y, rộng, sâu] ô đá nó phủ, số dáng (vách) hoặc đầu bị đứt (tường: 1 = trái / trên, 2 = phải / dưới, 3 = cả hai). */
export type Manh = readonly [loai: "vach" | "gayNgang" | "gayDoc", o: readonly [number, number, number, number], hat: number]; // prettier-ignore
/** Đoạn tường ngang và dọc dài nhất: giữ tờ hình dưới trần bộ nhớ. Đoạn dọc để dài vì chỗ nối lộ mặt đá. */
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
  /** Ô có tường không, kể cả ô đã xếp: đầu tường không giáp tường nào là chỗ đứt. */
  const coTuong = (x: number, y: number) => g[y * W + x] === T.Rock && P.tuongGay(x, y);
  const dut = (ke: readonly (readonly [number, number])[]) => (ke.some(([x, y]) => coTuong(x, y)) ? 0 : 1); // prettier-ignore
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!gay(x, y)) continue;
      let [n, m] = [1, 1];
      while (n < NGANG_DAI && gay(x + n, y)) n++;
      if (n === 1) while (m < DOC_DAI && gay(x, y + m) && !gay(x + 1, y + m)) m++;
      // ô lẻ: một khúc tường ngang, cột dọc một ô trông như cọc
      if (m > 1)
        them("gayDoc", [x, y, n, m], dut([[x, y - 1], [x - 1, y], [x + 1, y]]) + 2 * dut([[x, y + m], [x - 1, y + m - 1], [x + 1, y + m - 1]])); // prettier-ignore
      else {
        const c = x + n - 1;
        them("gayNgang", [x, y, n, m], dut([[x - 1, y], [x, y - 1], [x, y + 1]]) + 2 * dut([[c + 1, y], [c, y - 1], [c, y + 1]])); // prettier-ignore
      }
    }
  opVach(W, H, trong, P.trongHem, (o, hat) => them("vach", o, hat));
  return ra;
}
