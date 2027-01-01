/** Dấu điểm dịch chuyển trên Sơn Hà Đồ (TP-06, #3527): lưới điểm ảnh chép từ `dauBanDo` ở `client/scripts/dich-chuyen/tru-tran.mjs` (test canh khớp). */
const MAU: Readonly<Record<string, string>> = {
  a: "#0c0a08",
  b: "#4c9cf0",
  c: "#f0faff",
  d: "#f6efdc",
  e: "#dcdee6",
  f: "#3a3c44",
};
const LUOI = {
  to: {
    mo: ".......a.......|......aba......|.....abcba.....|....abccbba....|...abcccbbba...|....abcbbba....|.....abbba.....|......aba......|......ada......|.....addda.....|.....addda.....|....aadddaa....|...addddddda...|..addddddddda..|...aaaaaaaaa...",
    chua: ".......a.......|......aea......|.....aefea.....|....aefffea....|...aefffffea...|....aefffea....|.....aefea.....|......aea......|......aea......|.....aefea.....|.....aefea.....|....aaefeaa....|...aeefffeea...|..aeeeeeeeeea..|...aaaaaaaaa...",
  },
  nho: {
    mo: ".....a.....|....aba....|...abcba...|..abccbba..|...abbba...|....aba....|...addda...|..aadddaa..|.addddddda.|..aaaaaaa..",
    chua: ".....a.....|....aea....|...aefea...|..aefffea..|...aefea...|....aea....|...aefea...|..aaefeaa..|.aeeeeeeea.|..aaaaaaa..",
  },
} as const;

/** Các hàng của lưới; `.` là trong suốt, còn lại là khoá màu. */
export const dauLuoi = (mo: boolean, to: boolean): readonly string[] =>
  LUOI[to ? "to" : "nho"][mo ? "mo" : "chua"].split("|");
export const dauMau = (o: string): string | undefined => MAU[o];

/** Vẽ dấu, tâm ở (x, y); phóng theo bội số nguyên của `u` và bắt vào điểm ảnh để không nhoè. Trả hộp đã chiếm. */
export function veDauDichChuyen(
  ctx: Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">,
  x: number,
  y: number,
  mo: boolean,
  to: boolean,
  u: number,
): { x: number; y: number; w: number; h: number } {
  const luoi = dauLuoi(mo, to);
  const k = Math.max(1, Math.round(u));
  const [w, h] = [luoi[0]!.length * k, luoi.length * k];
  const [x0, y0] = [Math.round(x - w / 2), Math.round(y - h / 2)];
  luoi.forEach((hang, b) => {
    // gộp các ô liền nhau cùng màu thành một nét
    for (const m of hang.matchAll(/([a-f])\1*/g)) {
      ctx.fillStyle = MAU[m[1]!]!;
      ctx.fillRect(x0 + m.index * k, y0 + b * k, m[0].length * k, k);
    }
  });
  return { x: x0, y: y0, w, h };
}
