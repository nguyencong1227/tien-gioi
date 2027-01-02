/**
 * Xếp mảnh vách băng (Hẻm Băng Vọng và mọi khối đá lớn) và tường gãy (Thuỷ Phủ) lên các ô đá của Hàn Giao Lĩnh (#3426). MỘT nguồn cho ảnh phác và lớp hình trong game.
 * Mỗi mảnh chỉ phủ ô `T.Rock` nên va chạm không đổi; đá rải của cảnh quan là ô nền, nằm dưới và bị mảnh che.
 */
import { T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import * as P from "./phac-han-giao-rong";
import { SAU } from "./vach-bang.mjs";

const { W, H } = P;
/** Mảnh: loại, [x, y, rộng, sâu] ô đá nó phủ, số dáng (vách) hoặc đầu bị đứt (tường: 1 = trái / trên, 2 = phải / dưới, 3 = cả hai). */
export type Manh = readonly [loai: "vach" | "gayNgang" | "gayDoc", o: readonly [number, number, number, number], hat: number]; // prettier-ignore
/** Số dáng vách mỗi bề rộng, đoạn tường ngang và dọc dài nhất: giữ tờ hình dưới trần bộ nhớ. Đoạn dọc để dài vì chỗ nối lộ mặt đá. */
const SO_DANG = 4;
const NGANG_DAI = 4;
const DOC_DAI = 12;

/** Ô đá thuộc một khối đặc ít nhất `DAY` x `DAY` ô: đá rời xếp kín chỗ này trông như lưới. */
const DAY = 4;
function khoiDay(g: Uint8Array): Uint8Array {
  const ra = new Uint8Array(W * H);
  /** Cạnh ô vuông đá lớn nhất có góc dưới phải ở mỗi ô. */
  const canh = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      if (g[k] !== T.Rock) continue;
      canh[k] = x && y ? 1 + Math.min(canh[k - 1]!, canh[k - W]!, canh[k - W - 1]!) : 1;
      if (canh[k]! < DAY) continue;
      for (let j = 0; j < DAY; j++) ra.fill(1, k - j * W - DAY + 1, k - j * W + 1);
    }
  return ra;
}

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
  /** Dáng vách đã xếp theo ô, để hai mảnh kề nhau không cùng dáng. */
  const dang = new Uint8Array(W * H);
  const chonDang = (x: number, y: number, a: number) => {
    const ke = new Array<number>(SO_DANG + 1).fill(0);
    // trùng với mảnh bên cạnh lộ hơn trùng với mảnh trên, dưới
    const dem = (u: number, v: number, nang = 1) => {
      if (u >= 0 && u < W && v >= 0 && v < H) ke[dang[v * W + u]!]! += nang;
    };
    for (let j = 0; j < SAU; j++) for (const u of [x - 1, x + a]) dem(u, y - j, 9);
    for (let i = 0; i < a; i++) for (const v of [y + 1, y - SAU]) dem(x + i, v);
    const dau = Math.floor(bam(x, y, 72) * SO_DANG);
    let tot = 1 + dau;
    for (let k = 1; k < SO_DANG; k++) {
      const h = 1 + ((dau + k) % SO_DANG);
      if (ke[h]! < ke[tot]!) tot = h;
    }
    for (let j = 0; j < SAU; j++) dang.fill(tot, (y - j) * W + x, (y - j) * W + x + a);
    return tot;
  }; // prettier-ignore
  const day = khoiDay(g);
  // ốp từ mép khối lùi vào trong núi; chỗ hẹp không đủ khối thì để đá rời
  for (let y = H - 1; y >= SAU; y--)
    for (let x = 0; x < W; x++) {
      const hem = P.trongHem(x, y);
      if (!hem && !day[y * W + x]) continue;
      // ngoài hẻm chỉ dùng mảnh rộng: ít hình hơn cho cùng một mặt núi
      const hep = hem ? 2 : 3;
      const muon = hep + Math.floor(bam(x, y, 71) * (5 - hep));
      for (let a = muon; a >= hep; a--) {
        let du = true;
        for (let j = 0; du && j < SAU; j++)
          for (let i = 0; du && i < a; i++) du = trong(x + i, y - j);
        if (!du) continue;
        them("vach", [x, y - SAU + 1, a, SAU], chonDang(x, y, a));
        break;
      }
    }
  return ra;
}
