/**
 * Ốp mảnh vách lên các khối đá lớn của một bản đồ (Hàn Giao Lĩnh, Mê Hạt Hoang): đá rời một, hai ô xếp kín một khối trông như lưới.
 * Mỗi mảnh phủ 2 tới 4 x `SAU` ô đá nên va chạm không đổi; đá rải của cảnh quan là ô nền, nằm dưới và bị mảnh che.
 */
import { bam } from "../canh-quan/net.mjs";
import { SAU } from "./vach-bang.mjs";

/** Số dáng vách mỗi bề rộng: giữ tờ hình dưới trần bộ nhớ. */
const SO_DANG = 4;
/** Khối đặc ít nhất `DAY` x `DAY` ô thì ốp vách. */
const DAY = 4;

type O4 = readonly [number, number, number, number];
type HoiO = (x: number, y: number) => boolean;

/** Ô thuộc một khối đặc `DAY` x `DAY` ô đá. */
function khoiDay(W: number, H: number, da: HoiO): Uint8Array {
  const ra = new Uint8Array(W * H);
  /** Cạnh ô vuông đá lớn nhất có góc dưới phải ở mỗi ô. */
  const canh = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!da(x, y)) continue;
      const k = y * W + x;
      canh[k] = x && y ? 1 + Math.min(canh[k - 1]!, canh[k - W]!, canh[k - W - 1]!) : 1;
      if (canh[k]! < DAY) continue;
      for (let j = 0; j < DAY; j++) ra.fill(1, k - j * W - DAY + 1, k - j * W + 1);
    }
  return ra;
}

/** `trong`: ô đá chưa có mảnh nào phủ (sai khi ra ngoài bản đồ). `hep`: chỗ ốp cả mảnh hai ô dù khối nhỏ. `them` nhận từng mảnh và phải làm `trong` của các ô đó thành sai. */
export function opVach(
  W: number,
  H: number,
  trong: HoiO,
  hep: HoiO,
  them: (o: O4, hat: number) => void,
) {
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
  };
  const day = khoiDay(W, H, trong);
  /** Ô là mép trái của một mảnh. */
  const mep = new Uint8Array(W * H);
  const vua = (x: number, y: number, a: number) => {
    for (let j = 0; j < SAU; j++)
      for (let i = 0; i < a; i++) if (!trong(x + i, y - j)) return false;
    return true;
  };
  const dat = (x: number, y: number, a: number) => {
    them([x, y - SAU + 1, a, SAU], chonDang(x, y, a));
    for (let j = 0; j < SAU; j++) mep[(y - j) * W + x] = 1;
  };
  // ốp từ mép khối lùi vào trong núi; chỗ hẹp không đủ khối thì để đá rời
  for (let y = H - 1; y >= SAU; y--)
    for (let x = 0; x < W; x++) {
      const h = hep(x, y);
      if (!h && !day[y * W + x]) continue;
      // ngoài chỗ hẹp chỉ dùng mảnh rộng: ít hình hơn cho cùng một mặt núi
      const it = h ? 2 : 3;
      // mép trái thẳng hàng với tầng dưới thì thỉnh thoảng thụt vào một ô, kẻo núi giống chồng gạch
      if (!h && mep[(y + 1) * W + x] && vua(x, y, it + 1) && bam(x, y, 73) < 0.6) continue;
      const muon = it + Math.floor(bam(x, y, 71) * (5 - it));
      for (let a = muon; a >= it; a--) {
        if (!vua(x, y, a)) continue;
        dat(x, y, a);
        break;
      }
    }
  // hốc hai ô lọt giữa các mảnh: lấp nốt, kẻo hở nền đất thành ô chữ nhật
  const coMang = (x: number, y: number) => x >= 0 && x < W && dang[y * W + x]! > 0;
  for (let y = H - 1; y >= SAU; y--)
    for (let x = 0; x < W; x++)
      if (day[y * W + x] && vua(x, y, 2) && (coMang(x - 1, y) || coMang(x + 2, y))) dat(x, y, 2);
}
