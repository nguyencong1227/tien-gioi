// Hài, ngọc bội, pháp bảo (#3861): 26 món của ba ô đồ riêng (`shared/src/owner-gear.ts`). Bản vẽ mới, phương án U ở thẻ cũ của từng món; game giữ bản T đã duyệt tới khi NGƯỜI DÙNG TICK U.
// Mười đôi hài khác nhau ở DÁNG (cổ, mũi, đế), ngọc bội cùng một họ: dây đỏ trên đỉnh, tua dưới đáy, mặt ngọc mỗi món một hình.

import { bac, cau, diem, luoi, ong, to, vien } from "./khoi.mjs";

const { abs, atan2, cos, floor, hypot, max, min, PI, sin, sqrt } = Math;

const DAY = [0x5c1418, 0x8c2420, 0xb83428, 0xdc5038, 0xf88860]; // dây đỏ
const VANG = [0x6c4410, 0xa06c18, 0xd09c30, 0xf0cc58, 0xfff4a8];
const TRANG = [0x8c9cb4, 0xb4c4d4, 0xd8e4f0, 0xf4faff, 0xffffff];
const THEP = [0x3c4450, 0x5c6674, 0x8490a0, 0xb0bcc8, 0xe8f0f8];

/** Chiếc hài nhìn nghiêng, mũi sang phải: `hang` là [trái, phải] từng hàng từ `y0`, `ong0` là mép phải của ống; ống tròn, mu bàn chân hứng sáng từ trên. */
function giay(s, y0, hang, ong0, S) {
  const dinh = [];
  hang.forEach(([a, b], j) => {
    for (let x = a; x <= b; x++) dinh[x] ??= y0 + j;
  });
  hang.forEach(([a, b], j) => {
    const y = y0 + j;
    for (let x = a; x <= b; x++) {
      const u = ((x - a) / max(1, min(b, ong0) - a)) * 2 - 1;
      let l = x <= ong0 ? 0.12 - 0.5 * u + 0.52 * sqrt(max(0, 1 - u * u)) : 0.9 - 0.34 * (y - dinh[x]); // prettier-ignore
      if (x === b && x > ong0) l -= 0.35;
      if (j > hang.length - 3) l -= 0.3;
      s.set(x, y, (typeof S === "function" ? S(x, y, l) : S)[bac(l)]);
    }
  });
}
/** Mảnh phẳng vát cạnh: mép trên-trái sáng, mép dưới-phải tối, lòng giữ bậc 2 (hoặc theo `long(x, y)`). */
function manh(s, trong, S, long = () => 0.3) {
  to(s, (x, y) => {
    if (!trong(x, y)) return null;
    const sang = !trong(x - 1, y) || !trong(x, y - 1);
    const toi = !trong(x + 1, y) || !trong(x, y + 1);
    return [S, sang && !toi ? 0.9 : toi && !sang ? -0.7 : long(x, y)];
  });
}
/** Dây đỏ xỏ trên đỉnh ngọc ở (x, y). */
const day = (s, x, y) => {
  diem(s, DAY[2], [[x - 1, 1], [x + 1, 1], [x - 1, 2], [x + 1, 2], [x, 3]]); // prettier-ignore
  diem(s, DAY[3], [[x, 1]]);
  for (let j = 4; j <= y; j++) s.set(x, j, DAY[3]);
};
/** Tua dưới đáy ngọc: nút vàng rồi ba sợi. */
const tua = (s, x, y, C = DAY) => {
  diem(s, VANG[3], [[x, y]]);
  for (let j = y + 1; j <= 22; j++) {
    s.set(x - 1, j, C[3]);
    s.set(x, j, C[2]);
    s.set(x + 1, j, C[1]);
  }
};
const trongDaGiac = (ds) => (x, y) => {
  let c = false;
  for (let i = 0, j = ds.length - 1; i < ds.length; j = i++) {
    const [[a, b], [p, q]] = [ds[i], ds[j]];
    if (b > y !== q > y && x < ((p - a) * (y - b)) / (q - b) + a) c = !c;
  }
  return c;
};

const HINH = {
  // ---- Hài ----
  ho_bo_ngoa: {
    muc: 0x3c2010,
    // hài thấp cổ da hổ vằn đen, cổ lông trắng xù, mũi hài là bàn chân cọp ba vuốt
    ve(s) {
      const C = [0x984c10, 0xc87018, 0xec9830, 0xfcbc58, 0xffe498];
      const K = [0x281810, 0x342018, 0x443020, 0x543c28, 0x6c5038];
      const van = (x, y) => (x <= 11 ? (y + floor(x / 3)) % 3 === 0 && x !== 8 : (x + floor(y / 2)) % 4 === 0 && y < 17); // prettier-ignore
      giay(s, 7, [[5, 11], [5, 11], [5, 11], [5, 11], [5, 12], [5, 13], [5, 16], [4, 18], [4, 19], [4, 20], [4, 20], [4, 20]], 11, (x, y) => (van(x, y) ? K : C)); // prettier-ignore
      for (const [x, y] of [[4, 6], [7, 5], [10, 5], [12, 7]]) cau(s, x + 0.4, y + 0.6, 2.2, 2.2, [0xb8a890, 0xd8ccb8, 0xf0e8d8, 0xffffff, 0xffffff]); // prettier-ignore
      for (const x of [15, 18, 21]) cau(s, x - 0.4, 18, 1.9, 1.9, C);
      diem(s, 0xfffcec, [[15, 19], [15, 20], [18, 19], [18, 20], [21, 19], [21, 20]]); // prettier-ignore
      for (let x = 4; x < 14; x++) s.set(x, 19, 0x6c3c18);
    },
  },
  mang_hanh_ngoa: {
    muc: 0x14281c,
    // hài ống cao vảy mãng, mũi hài là đầu mãng mắt vàng thè lưỡi, miệng viền vàng
    ve(s) {
      const C = [0x1c4824, 0x347034, 0x58984c, 0x88c468, 0xc8f0a0];
      const D = [0x103018, 0x1c4c24, 0x347034, 0x58984c, 0x88c468];
      giay(s, 4, [[6, 12], [6, 12], [6, 12], [6, 12], [6, 12], [6, 12], [6, 12], [5, 12], [5, 13], [4, 15], [4, 18], [4, 19], [4, 20], [4, 20], [4, 19]], 12, (x, y) => ((x + (y % 2 ? 0 : 2)) % 4 === 0 && x < 15 ? D : C)); // prettier-ignore
      ong(
        s,
        [
          [5.6, 3.6, 1.3],
          [12.4, 3.6, 1.3],
        ],
        VANG,
      );
      for (let x = 4; x < 14; x++) s.set(x, 19, 0xd8c880);
      diem(s, 0xfff080, [
        [16, 14],
        [17, 14],
      ]);
      diem(s, 0x14281c, [[17, 15], [20, 15], [14, 17], [15, 17], [16, 18], [17, 18], [18, 18], [19, 18]]); // prettier-ignore
      diem(s, 0xf04838, [[21, 17], [22, 16], [22, 18]]); // prettier-ignore
    },
  },
  suong_van_ngoa: {
    muc: 0x34486c,
    // hài vải mềm cổ chéo, đứng trên một cụm mây
    ve(s) {
      const C = [0x5c84ac, 0x84acd0, 0xacd0e8, 0xd4ecf8, 0xffffff];
      giay(s, 4, [[7, 9], [6, 11], [6, 12], [6, 12], [6, 12], [6, 12], [6, 13], [6, 15], [6, 17], [5, 18], [5, 19]], 12, C); // prettier-ignore
      diem(s, 0x4878b0, [[7, 7], [8, 8], [9, 9], [10, 10], [11, 11], [12, 11]]); // prettier-ignore
      diem(s, 0x4878b0, [[12, 7], [11, 8], [14, 13], [15, 13], [16, 14]]); // prettier-ignore
      for (const [x, y, r] of [[4.4, 17.4, 2.8], [19.6, 17.4, 2.8], [8.6, 16.6, 3], [15, 16.8, 3], [12, 18.4, 3.2]]) cau(s, x, y, r, r * 0.9, TRANG); // prettier-ignore
      diem(s, 0x8c9cb4, [
        [8, 18],
        [9, 19],
        [15, 19],
        [16, 18],
      ]);
    },
  },
  giao_anh_ngoa: {
    muc: 0x101c34,
    // hài vảy giao, gót có ba vây dựng như sống lưng giao long, mũi cong vểnh
    ve(s) {
      const C = [0x142c4c, 0x1c4870, 0x2c6c9c, 0x4c9cc8, 0xa0e4f8];
      const V = [0x2878a0, 0x40a8d0, 0x74d8f0, 0xa8f4ff, 0xffffff];
      for (const [x, y, p, q] of [[7, 7, 2, 3.4], [6, 11.4, 1.4, 8.4], [5.4, 16, 1.4, 13.6]]) ong(s, [[x, y, 1.9], [p, q, 0.6]], V); // prettier-ignore
      giay(s, 3, [[7, 12], [7, 12], [7, 12], [7, 12], [7, 12], [7, 12], [6, 12], [6, 12], [6, 13], [5, 14], [5, 16], [5, 18], [5, 20], [5, 20], [5, 19], [5, 17]], 12, C); // prettier-ignore
      ong(
        s,
        [
          [18, 16.4, 1.6],
          [20.4, 14.6, 1.1],
          [20.6, 12, 0.6],
        ],
        C,
      );
      for (let y = 6; y < 17; y += 2) for (let x = 8 + (y % 4 ? 2 : 0); x < 14 + (y > 13 ? 3 : 0); x += 4) diem(s, 0x8ce0f8, [[x, y], [x + 1, y + 1]]); // prettier-ignore
      for (let x = 7; x < 13; x++) s.set(x, 3, x % 2 ? 0xb8f0ff : 0x64bce0);
    },
  },
  tuyet_hanh_ngoa: {
    muc: 0x283c5c,
    // ủng tuyết to bản, cổ lông dày, dây quấn chéo, đế móc băng
    ve(s) {
      const C = [0x3c64a0, 0x5888c0, 0x80b0dc, 0xb0d4f0, 0xe4f8ff];
      giay(s, 6, [[5, 13], [5, 13], [5, 13], [5, 13], [5, 13], [5, 14], [5, 16], [5, 18], [4, 19], [4, 20], [4, 20]], 13, C); // prettier-ignore
      for (const [x, y, r] of [[4.8, 5.4, 2.7], [13.4, 5.4, 2.7], [7.6, 4.4, 2.8], [10.8, 4.6, 2.8]]) cau(s, x, y, r, r, TRANG); // prettier-ignore
      diem(s, 0x8c5028, [[6, 10], [7, 11], [8, 11], [9, 10], [10, 9], [11, 9], [6, 13], [7, 13], [8, 12], [10, 11], [11, 12], [12, 13], [13, 13]]); // prettier-ignore
      for (let x = 4; x <= 20; x++) s.set(x, 17, x < 19 ? 0xf4faff : 0xb4c4d4);
      for (let x = 4; x <= 20; x++) s.set(x, 18, 0x284878);
      for (const x of [5, 9, 13, 17])
        diem(s, 0xc8f0ff, [
          [x, 19],
          [x + 1, 19],
          [x, 20],
        ]);
    },
  },
  huyet_anh_ngoa: {
    muc: 0x280c18,
    // hài thon đỏ sẫm bước tới, sau gót kéo hai tàn ảnh mờ dần
    ve(s) {
      const C = [0x6c1428, 0xa02038, 0xd03848, 0xf06868, 0xffb8a8];
      // tàn ảnh: hai dáng hài mảnh, cách nhau bằng khe tối
      for (const [d, c] of [[7.4, 0x6c2034], [4, 0x983048]]) ong(s, [[9.4 - d, 5.4, 0.8], [8.6 - d, 11, 0.9], [8.8 - d, 15.4, 0.9], [11 - d, 17.4, 0.7]], [c, c, c, c, c]); // prettier-ignore
      giay(s, 3, [[9, 14], [9, 14], [9, 14], [9, 13], [9, 13], [8, 13], [8, 13], [8, 13], [8, 13], [8, 14], [8, 15], [8, 17], [9, 19], [9, 21], [10, 22]], 13, C); // prettier-ignore
      diem(s, 0xffc850, [
        [9, 3],
        [10, 3],
        [11, 3],
        [12, 3],
        [13, 3],
        [14, 3],
      ]);
      diem(s, 0xffc850, [[10, 7], [11, 8], [12, 9], [11, 10], [10, 11], [11, 12], [12, 13], [14, 14], [16, 15]]); // prettier-ignore
    },
  },
  trieu_hanh_ngoa: {
    muc: 0x102c3c,
    // hài bện gân giao, mũi cuộn như ngọn sóng, dưới đế nước toé
    ve(s) {
      const C = [0x1c5468, 0x30809c, 0x50a8c0, 0x88d4e0, 0xd0f8f8];
      const B = [0x70a0a8, 0x98c4c8, 0xc0e4e0, 0xe4fcf4, 0xffffff];
      giay(s, 4, [[6, 12], [6, 12], [6, 12], [6, 12], [6, 12], [6, 12], [6, 13], [6, 14], [6, 16], [5, 18], [5, 19], [5, 19]], 12, (x, y) => ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? B : C)); // prettier-ignore
      ong(s, [[17, 14.6, 1.6], [20.4, 13.4, 1.4], [20.6, 10.4, 1.2], [18.4, 9.4, 1], [17.6, 11, 0.6]], C); // prettier-ignore
      ong(
        s,
        [
          [5.6, 4, 1.2],
          [12.4, 4, 1.2],
        ],
        B,
      );
      for (const [x, y, p, q] of [[5, 18, 1.8, 15], [19, 18, 22, 15.4], [7, 18.4, 3, 18.6], [17, 18.4, 21, 18.8]]) ong(s, [[x, y, 1.4], [p, q, 0.6]], TRANG); // prettier-ignore
      ong(s, [[5, 18, 1.5], [12, 19, 1.8], [19, 18, 1.5]], [0x30809c, 0x50a8c0, 0x88d4e0, 0xd0f8f8, 0xffffff]); // prettier-ignore
    },
  },
  sa_hanh_ngoa: {
    muc: 0x34200c,
    // hài da cát hun lửa, mũi vểnh thành đuôi bọ cạp có ngòi tím, gót mọc gai
    ve(s) {
      const C = [0x7c4c1c, 0xa87030, 0xd09c50, 0xecc47c, 0xfff0b8];
      const T = [0x4c1c70, 0x7434a0, 0xa458d0, 0xd090f0, 0xf4d0ff];
      for (const [x, y, p, q] of [[7, 9, 3, 7], [6.6, 13, 2.2, 12], [6, 17, 1.8, 17]]) ong(s, [[x, y, 1.5], [p, q, 0.6]], T); // prettier-ignore
      giay(s, 5, [[7, 12], [7, 12], [7, 12], [7, 12], [7, 12], [7, 12], [6, 13], [6, 14], [5, 16], [5, 17], [5, 18], [5, 18], [5, 18], [5, 17]], 12, C); // prettier-ignore
      for (const [x, y, r] of [[18.4, 16.4, 2], [20.4, 13.6, 1.8], [20.6, 10.4, 1.7], [18.8, 7.8, 1.6]]) cau(s, x, y, r, r, C); // prettier-ignore
      ong(
        s,
        [
          [17, 7.4, 1.2],
          [15, 9.6, 0.6],
        ],
        T,
      );
      ong(
        s,
        [
          [6.4, 4.4, 1.3],
          [12.6, 4.4, 1.3],
        ],
        T,
      );
      diem(s, 0x7c4c1c, [[8, 8], [9, 9], [10, 9], [11, 8], [8, 11], [9, 12], [10, 12], [11, 11]]); // prettier-ignore
      for (let x = 5; x < 18; x++) s.set(x, 19, 0x5c3414);
    },
  },
  hanh_quan_ngoa: {
    muc: 0x181c28,
    // giày trận bằng thép xếp lớp, ốp ống chân nhọn, lệnh bài treo bên, đế đinh
    ve(s) {
      const toi = [0x242c38, 0x3c4450, 0x5c6674, 0x8490a0, 0xb0bcc8];
      giay(s, 5, [[6, 12], [6, 12], [6, 12], [6, 12], [6, 12], [6, 12], [5, 13], [5, 14], [5, 16], [4, 18], [4, 20], [4, 21], [4, 21]], 12, (x, y) => ((x <= 12 ? y % 4 === 1 : (x + floor((y - 12) / 2)) % 3 === 0) ? toi : THEP)); // prettier-ignore
      manh(s, trongDaGiac([[4.5, 4.5], [9.5, 0.5], [14.5, 4.5], [13, 9], [9.5, 11.5], [6, 9]]), THEP, (x) => (x < 9.5 ? 0.6 : 0)); // prettier-ignore
      diem(s, 0xf0cc58, [
        [9, 5],
        [10, 5],
        [9, 6],
        [10, 6],
      ]);
      for (let x = 4; x <= 21; x++) s.set(x, 18, 0x5c6674);
      for (const x of [5, 8, 11, 14, 17, 20]) diem(s, 0xb0bcc8, [[x, 19]]);
      diem(s, DAY[3], [
        [14, 7],
        [15, 6],
        [16, 7],
        [16, 8],
      ]);
      luoi(s, 15, 9, ["abb", "acb", "acb", "bbd"], { a: 0xf0cc58, b: 0xd09c30, c: 0x6c4410, d: 0xa06c18 }); // prettier-ignore
    },
  },
  thien_giai_ngoa: {
    muc: 0x40381c,
    // hài ngà quấn xích vàng, gót mọc cánh sáng, vòng hào quang sau cổ hài, đứng trên bậc đá
    ve(s) {
      const C = [0x98907c, 0xc0b8a0, 0xe0dac4, 0xf8f4e4, 0xffffff];
      to(s, (x, y) => (abs(hypot(x - 10, y - 7.4) - 6) < 0.8 ? [VANG, 0.9 - (x + y) * 0.04] : null)); // prettier-ignore
      giay(s, 4, [[8, 12], [7, 12], [7, 12], [7, 12], [7, 12], [7, 12], [7, 13], [7, 14], [6, 16], [6, 18], [6, 19], [6, 19]], 12, C); // prettier-ignore
      for (const [p, q] of [[1.6, 8.4], [1.4, 11.6], [2.6, 14.6]]) ong(s, [[7, 13.4, 1.4], [p, q, 0.7]], TRANG); // prettier-ignore
      diem(s, 0xd09c30, [[7, 6], [9, 7], [11, 8], [8, 11], [10, 10], [12, 9], [12, 12], [14, 13]]); // prettier-ignore
      diem(s, 0xfff4a8, [[8, 6], [10, 7], [12, 8], [9, 10], [11, 9], [13, 12], [15, 13]]); // prettier-ignore
      for (let x = 5; x <= 20; x++) {
        s.set(x, 16, 0xf0e8c8);
        s.set(x, 17, 0xc8b888);
      }
      for (let x = 3; x <= 20; x++) {
        s.set(x, 18, 0xd8ccb0);
        s.set(x, 19, x % 6 === 2 ? 0x685c40 : 0x988c6c);
      }
    },
  },
  // ---- Ngọc bội ----
  tho_nguyet_boi: {
    muc: 0x3c3848,
    // trăng khuyết ngọc trắng, một con thỏ nhỏ ngồi trong lòng trăng
    ve(s) {
      const C = [0xa09880, 0xc8c0a8, 0xe8e0c8, 0xfcf8e8, 0xffffff];
      day(s, 8, 5);
      to(s, (x, y) => {
        const d = hypot(x - 11, y - 12);
        if (d > 7.6 || hypot(x - 14.6, y - 9.4) < 6.2) return null;
        return [C, 0.5 - (x - 11) * 0.05 - (y - 12) * 0.08 + (d > 6.6 ? (y < 11 ? 0.3 : -0.4) : 0)]; // prettier-ignore
      });
      luoi(s, 10, 7, ["..a.b..", "..a.b..", "..ap.b.", "..aaab.", ".aaaeb.", "aaaaab.", "aaabbb.", "baaabb.", ".bbbb.."], { a: 0xffffff, b: 0xd0d0e4, p: 0xf0a0b0, e: 0xd03848 }); // prettier-ignore
      tua(s, 11, 19);
    },
  },
  mang_tinh_boi: {
    muc: 0x14301c,
    // bài ngọc xanh, một con mãng đắp nổi bò ngoằn ngoèo ra khỏi mép
    ve(s) {
      const C = [0x2c6838, 0x489050, 0x70b468, 0x9cd48c, 0xdcf8c0];
      const R = [0x6c7420, 0xa0a430, 0xd0d050, 0xf0f088, 0xffffd0];
      day(s, 11, 4);
      manh(s, (x, y) => x >= 7 && x <= 15 && y >= 5 && y <= 18 && abs(x - 11) + abs(y - 11.5) < 10, C, (x, y) => 0.5 - (x + y - 23) * 0.06); // prettier-ignore
      ong(s, [[18.4, 18, 0.5], [15, 16.6, 0.9], [9, 16.4, 1.1], [8.6, 13.6, 1.2], [14, 12.4, 1.3], [14, 9.6, 1.3], [9, 8.6, 1.4], [4.6, 7.4, 1.8]], R); // prettier-ignore
      diem(s, 0xd02828, [[4, 7]]);
      diem(s, 0x6c7420, [
        [11, 16],
        [10, 13],
        [13, 12],
        [12, 9],
        [9, 9],
      ]);
      tua(s, 11, 19);
    },
  },
  suong_linh_boi: {
    muc: 0x2c4468,
    // bông tuyết sáu nhánh bằng ngọc trong, lõi sương
    ve(s) {
      const C = [0x6c9cc8, 0x94c0e0, 0xbce0f4, 0xe4f8ff, 0xffffff];
      day(s, 11, 4);
      for (let i = 0; i < 6; i++) {
        const g = (i * PI) / 3 - PI / 2;
        const q = (r, a) => [11 + cos(g + a) * r, 11.6 + sin(g + a) * r];
        ong(
          s,
          [
            [11, 11.6, 1.2],
            [...q(8.4, 0), 0.8],
          ],
          C,
        );
        for (const a of [-0.5, 0.5]) ong(s, [[...q(4.4, 0), 0.7], [...q(7, a * 0.8), 0.5]], C); // prettier-ignore
      }
      cau(s, 11, 11.6, 2.2, 2.2, [0x5c9cd8, 0x84c0f0, 0xb0e0ff, 0xe4f8ff, 0xffffff]);
      tua(s, 11, 20, [0x2c5488, 0x3c70ac, 0x5c94cc, 0x84b8e8, 0xffffff]);
    },
  },
  giao_chau_boi: {
    muc: 0x101c38,
    // châu xanh sẫm trong vuốt giao bằng vàng, trong lòng nước cuộn
    ve(s) {
      const C = [0x1c3c74, 0x2c60a0, 0x4488c8, 0x70b8e8, 0xc8f0ff];
      day(s, 11, 4);
      cau(s, 11, 12.4, 6, 6, (a, b) => (sin(atan2(b, a) * 2 + hypot(a, b) * 6.5) > 0.45 && hypot(a, b) < 0.9 ? [0x3c8cb8, 0x64c0dc, 0x94e4f0, 0xd0fcff, 0xffffff] : C)); // prettier-ignore
      for (const k of [-1, 1]) ong(s, [[11, 5.4, 1.5], [11 + k * 5.4, 7, 1.3], [11 + k * 7, 11.4, 1], [11 + k * 5.4, 14.2, 0.6]], VANG); // prettier-ignore
      ong(
        s,
        [
          [11, 5.4, 1.6],
          [11, 9.6, 0.6],
        ],
        VANG,
      );
      diem(s, 0xffffff, [
        [8, 9],
        [8, 10],
        [7, 11],
      ]);
      tua(s, 11, 19, [0x1c3c74, 0x2c60a0, 0x4488c8, 0x70b8e8, 0xffffff]);
    },
  },
  han_tinh_boi: {
    muc: 0x1c3464,
    // ngôi sao băng tám cánh mài giác, bốn cánh dài bốn cánh ngắn
    ve(s) {
      const C = [0x3c78c0, 0x64a4e0, 0x98ccf4, 0xd0f0ff, 0xffffff];
      day(s, 11, 3);
      to(s, (x, y) => {
        const [dx, dy] = [x - 11, y - 11.6];
        const [a, b] = [abs(dx), abs(dy)];
        const dai = min(a, b) * 2.7 + max(a, b) < 8.4;
        const ngan = abs(a - b) * 1.5 + max(a, b) < 5.9;
        if (!dai && !ngan) return null;
        // mỗi cánh hai mặt giác: một sáng một tối
        const mat = dai && (!ngan || min(a, b) < 1.4) ? (a > b ? dy < 0 : dx < 0) : dy < dx * (dx * dy > 0 ? 1 : -1); // prettier-ignore
        return [C, hypot(dx, dy) < 1.5 ? 0.9 : mat ? 0.6 : -0.2];
      });
      diem(s, 0xffffff, [
        [11, 11],
        [11, 12],
        [10, 11],
        [12, 11],
        [3, 5],
        [19, 17],
        [4, 18],
      ]);
      tua(s, 11, 20, [0x2c5488, 0x3c70ac, 0x5c94cc, 0x84b8e8, 0xffffff]);
    },
  },
  huyet_tinh_boi: {
    muc: 0x340818,
    // tinh thể máu hình giọt dài mài giác, bọc đai vàng, sợi tơ cuộn bên trong, một giọt đang rơi
    ve(s) {
      const C = [0x7c1028, 0xb02038, 0xe04050, 0xf88088, 0xffd0c8];
      day(s, 11, 4);
      const g = trongDaGiac([[11.5, 4], [16.6, 9], [16.8, 13], [11.5, 20], [6.2, 13], [6.4, 9]]); // prettier-ignore
      to(s, (x, y) => (g(x + 0.5, y + 0.5) ? [C, y < 9 ? (x < 11 ? 0.9 : 0.5) : x < 9 ? 0.55 : x < 14 ? 0.2 : -0.3 - (y > 15 ? 0.3 : 0)] : null)); // prettier-ignore
      diem(s, 0xffd0c8, [[10, 10], [12, 10], [13, 11], [13, 12], [12, 13], [11, 13], [10, 12], [11, 15], [12, 16], [11, 17], [9, 11]]); // prettier-ignore
      ong(
        s,
        [
          [6, 8.6, 0.9],
          [11, 6.4, 1],
          [17, 8.6, 0.9],
        ],
        VANG,
      );
      ong(
        s,
        [
          [6, 9, 0.8],
          [5.4, 12.6, 0.7],
        ],
        VANG,
      );
      ong(
        s,
        [
          [17, 9, 0.8],
          [17.4, 12.6, 0.7],
        ],
        VANG,
      );
      diem(s, 0xe04050, [
        [11, 21],
        [11, 22],
        [12, 22],
        [12, 21],
      ]);
    },
  },
  vong_xuyen_boi: {
    muc: 0x082438,
    // vảy giao lục giác viền bạc, trong lòng sông đêm ba lớp sóng và một vầng trăng
    ve(s) {
      const C = [0x1c4c6c, 0x2c7094, 0x4498b8, 0x78c8dc, 0xd0f8ff];
      const lg = (r) => (x, y) => max(abs(x - 11), abs(x - 11) * 0.5 + abs(y - 11.6) * 0.87) < r;
      day(s, 11, 4);
      manh(s, lg(8), THEP, () => 0.5);
      to(s, (x, y) => (lg(6.5)(x, y) ? [[0x103048, 0x103048, 0x183c5c, 0x183c5c, 0x183c5c], 0.2] : null)); // prettier-ignore
      cau(s, 13, 8.4, 1.9, 1.9, [0xc8d8c0, 0xe8f0d0, 0xfcfce8, 0xffffff, 0xffffff]);
      to(s, (x, y) => {
        if (!lg(6.5)(x, y)) return null;
        for (let k = 2; k >= 0; k--) {
          const m = 10.6 + k * 2.6 + sin(x * 1.1 + k * 2) * 1.1;
          if (y >= m) return [C, y - m < 1 ? 0.95 : 0.3 - k * 0.35];
        }
        return null;
      });
      tua(s, 11, 20, C);
    },
  },
  tu_sa_boi: {
    muc: 0x281438,
    // đồng hồ cát hai nắp vàng, cát tím chảy giữa, kính ánh xanh
    ve(s) {
      const T = [0x5c2484, 0x8c44b8, 0xb870e0, 0xdca0f8, 0xf8d8ff];
      const K = [0x6c8ca8, 0x94b4cc, 0xbcd8e8, 0xe4f4fc, 0xffffff];
      day(s, 11, 3);
      to(s, (x, y) => {
        const dy = y - 12;
        const r = 1 + 5.4 * min(1, (abs(dy) / 6.2) ** 0.75);
        if (abs(dy) > 7 || abs(x - 11) > r) return null;
        const l = 0.35 - ((x - 11) / r) * 0.6;
        const cat = dy < 0 ? dy > -3.6 + abs(x - 11) * 0.1 : dy > 1.6 + abs(x - 11) * 0.75;
        if (abs(x - 11) < 0.6 && dy >= 0) return [T, 0.9];
        return [cat ? T : K, abs(x - 11) > r - 1 ? l - 0.3 : l];
      });
      for (const y of [4.6, 19.4])
        ong(
          s,
          [
            [5, y, 1.4],
            [17, y, 1.4],
          ],
          VANG,
        );
      for (const x of [4, 18]) for (let y = 6; y < 19; y++) s.set(x, y, VANG[x < 9 ? 3 : 1]);
      diem(s, 0xffffff, [
        [7, 7],
        [7, 8],
        [8, 15],
      ]);
      diem(s, DAY[3], [
        [10, 21],
        [11, 21],
        [12, 21],
        [11, 22],
      ]);
    },
  },
  tuong_lenh_boi: {
    muc: 0x142840,
    // lệnh bài ngọc trong hình khiên viền thép, giữa khảm lõi khôi lỗi hình thoi phát sáng, hai cánh vai
    ve(s) {
      const C = [0x4888b0, 0x6cb0d4, 0x98d4ec, 0xc8f0fc, 0xffffff];
      day(s, 11, 4);
      const k = (r) => (x, y) => abs(x - 11) <= r && y >= 11.6 - r && y <= 20 - (7 - r) * 1.3 - max(0, abs(x - 11) - 1) * 0.9; // prettier-ignore
      for (const d of [-1, 1])
        ong(
          s,
          [
            [11 + d * 6, 7, 1.7],
            [11 + d * 8.4, 4.8, 0.7],
          ],
          THEP,
        );
      manh(s, k(7), THEP, () => 0.4);
      manh(s, k(5), C, (x, y) => 0.5 - (x + y - 22) * 0.05);
      to(s, (x, y) => (abs(x - 11) * 1.5 + abs(y - 11.4) < 4.4 ? [[0x1c4c78, 0x2c74a8, 0x48a4dc, 0xa0e4ff, 0xffffff], x < 11 ? 0.6 : x > 11 ? -0.1 : 0.9] : null)); // prettier-ignore
      diem(s, 0x3c4450, [
        [5, 8],
        [17, 8],
      ]);
      tua(s, 11, 20, THEP);
    },
  },
  thien_mon_boi: {
    muc: 0x1c2c54,
    // cổng trời hai tầng mái bằng ngọc băng, cửa hé một khe sáng trắng toả xuống bậc
    ve(s) {
      const C = [0x6488c0, 0x8cb0dc, 0xb8d8f4, 0xe0f4ff, 0xffffff];
      day(s, 11, 3);
      ong(
        s,
        [
          [2.6, 7, 0.7],
          [5, 7.6, 1.1],
          [11, 5.4, 1.5],
          [17, 7.6, 1.1],
          [19.4, 7, 0.7],
        ],
        VANG,
      );
      manh(
        s,
        (x, y) => x >= 5 && x <= 17 && y >= 8 && y <= 18,
        C,
        () => 0.35,
      );
      to(s, (x, y) => (abs(x - 11) <= 4 && y <= 18 && hypot(max(0, abs(x - 11)), min(0, y - 13)) < 4.4 ? [[0x1c3868, 0x1c3868, 0x284c84, 0x284c84, 0x284c84], 0.1] : null)); // prettier-ignore
      for (let y = 9; y <= 18; y++) {
        s.set(10, y, y < 11 ? 0x6ca8e0 : 0xb8e4ff);
        s.set(11, y, 0xffffff);
        s.set(12, y, y < 11 ? 0x6ca8e0 : 0xb8e4ff);
      }
      for (const x of [6, 16]) for (let y = 10; y < 18; y += 3) s.set(x, y, 0x8cb0dc);
      for (let x = 4; x <= 18; x++) s.set(x, 19, abs(x - 11) < 3 ? 0xffffff : 0xb8d8f4);
      for (let x = 3; x <= 19; x++) s.set(x, 20, abs(x - 11) < 4 ? 0xe0f4ff : 0x6488c0);
    },
  },
  // ---- Pháp bảo ----
  ho_than_an: {
    muc: 0x1c2840,
    // ấn hình khiên mai rùa: sáu mảnh mai quanh một mảnh giữa, viền đồng
    ve(s) {
      const C = [0x345878, 0x4c7ca0, 0x70a4c4, 0xa0cce0, 0xe0f8ff];
      const k = (r) => (x, y) => {
        const [a, b] = [abs(x - 11.5), y - 10];
        return b > -r && a < r && (b < 0 || a < r * sqrt(max(0, 1 - (b / (r * 1.26)) ** 2)));
      };
      manh(s, k(9), VANG, () => 0.3);
      to(s, (x, y) => {
        if (!k(7.2)(x, y)) return null;
        const a = abs(x - 11.5);
        const luc = max(a, a * 0.5 + abs(y - 10.5) * 0.87);
        const ranh = abs(luc - 4.2) < 0.55 || (luc > 4.2 && (a < 0.6 || abs(abs(y - 10.5) - a * 0.58) < 0.55)); // prettier-ignore
        if (ranh) return [[0x1c3450, 0x1c3450, 0x284868, 0x284868, 0x284868], 0];
        return [C, luc < 4.2 ? 0.75 - (x + y - 22) * 0.09 : 0.3 - (x + y - 22) * 0.06];
      });
    },
  },
  hap_linh_chau: {
    muc: 0x1c1440,
    // châu tím sẫm có xoáy sáng, ba dòng linh khí từ ngoài bị hút vào, đế vuốt đồng
    ve(s) {
      const C = [0x341c7c, 0x5434ac, 0x7c58d8, 0xac8cf8, 0xe8dcff];
      const K = [0x50b8d8, 0x74d8ec, 0xa4f0fc, 0xd8ffff, 0xffffff];
      for (const [x, y] of [[8, 19.4], [15, 19.4], [11.5, 20]]) ong(s, [[11.5, 17, 2], [x, y, 1]], VANG); // prettier-ignore
      cau(s, 11.5, 10.6, 7.2, 7.2, (a, b) => (sin(atan2(b, a) * 3 - hypot(a, b) * 7) > 0.55 && hypot(a, b) > 0.22 && hypot(a, b) < 0.86 ? [0x7c58d8, 0xac8cf8, 0xd0b8ff, 0xf0e4ff, 0xffffff] : C)); // prettier-ignore
      cau(s, 11.5, 10.6, 1.9, 1.9, [0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffffff]);
      ong(
        s,
        [
          [1.8, 7, 0.5],
          [3.4, 3.6, 0.9],
          [7.4, 2.4, 1.1],
          [10, 5, 0.5],
        ],
        K,
      );
      ong(
        s,
        [
          [21.6, 12, 0.5],
          [20.6, 16.4, 0.9],
          [16.6, 17, 1],
          [15, 14, 0.5],
        ],
        K,
      );
      diem(s, 0xa4f0fc, [
        [18, 2],
        [19, 3],
        [3, 15],
        [2, 17],
      ]);
    },
  },
  xich_diem_an: {
    muc: 0x380c0c,
    // ấn vuông đá đỏ thấy hai mặt, núm là một ngọn lửa đang cháy, mặt trước khắc lửa
    ve(s) {
      const C = [0x80201c, 0xb0342c, 0xdc5840, 0xf88860, 0xffc8a0];
      const L = [0xd04818, 0xf07820, 0xfca830, 0xffdc68, 0xffffd0];
      anVuong(s, C);
      ong(
        s,
        [
          [11, 10, 3],
          [9.8, 6.4, 2.5],
          [12, 2.6, 0.7],
        ],
        L,
      );
      ong(
        s,
        [
          [13.4, 9.6, 2],
          [15.4, 6, 0.6],
        ],
        L,
      );
      ong(
        s,
        [
          [8.4, 9.4, 1.8],
          [6.8, 6.6, 0.6],
        ],
        L,
      );
      ong(s, [[11, 10, 1.5], [10.6, 6.8, 0.6]], [0xffdc68, 0xffec90, 0xfff8b8, 0xffffe0, 0xffffff]); // prettier-ignore
      luoi(s, 7, 14, ["..a...", ".aa.a.", ".abaa.", "aabbaa", ".abba."], { a: 0xffdc68, b: 0xffffd0 }); // prettier-ignore
    },
  },
  han_bang_an: {
    muc: 0x14305c,
    // ấn vuông băng xanh thấy hai mặt, núm là cụm tinh thể băng, mặt trước khắc hoa tuyết
    ve(s) {
      const C = [0x3468a8, 0x5090cc, 0x7cb8e8, 0xb0dcfc, 0xf0fcff];
      const B = [0x68acd8, 0x94d0f0, 0xc4ecfc, 0xf0fcff, 0xffffff];
      anVuong(s, C);
      const gai = (x, y, p, q, r) => {
        const [dx, dy] = [p - x, q - y];
        const L = hypot(dx, dy);
        to(s, (a, b) => {
          const t = ((a - x) * dx + (b - y) * dy) / L;
          const n = ((a - x) * -dy + (b - y) * dx) / L;
          const w = t < L * 0.6 ? r : (r * (L - t)) / (L * 0.4);
          return t < 0 || t > L || abs(n) > w ? null : [B, n > 0.4 ? 0.9 : n > -0.5 ? 0.3 : -0.6];
        });
      };
      gai(8.6, 10.6, 5.6, 4.6, 1.5);
      gai(14, 10.6, 17.4, 5, 1.5);
      gai(11.2, 11, 11.2, 1, 2.2);
      luoi(s, 7, 14, ["a.a.a", ".aaa.", "aaaaa", ".aaa.", "a.a.a"], { a: 0xffffff });
    },
  },
  dinh_tam_chung: {
    muc: 0x38240c,
    // chuông đồng có quai, hai hàng núm, đai hoa văn, hai bên vọng ra làn âm
    ve(s) {
      to(s, (x, y) => {
        const t = (y - 5) / 14;
        if (t < 0 || t > 1) return null;
        const r = 3.4 + 2.8 * sqrt(t) + (t > 0.84 ? (t - 0.84) * 9 : 0);
        const u = (x - 11.5) / r;
        if (abs(u) > 1) return null;
        const dai = y === 9 || y === 15;
        return [VANG, 0.1 - 0.55 * u + 0.5 * sqrt(1 - u * u) - (dai ? 0.75 : 0)];
      });
      to(s, (x, y) => (abs(hypot(x - 11.5, (y - 3.4) * 1.1) - 2) < 0.8 ? [VANG, 0.5 - (x - 11) * 0.2] : null)); // prettier-ignore
      for (const y of [11, 13]) for (const x of [8, 11, 14]) diem(s, 0xfff4a8, [[x, y]]);
      for (const y of [12, 14]) for (const x of [8, 11, 14]) diem(s, 0x6c4410, [[x + 1, y]]);
      for (let x = 6; x < 18; x++) s.set(x, 19, 0x4c300c);
      cau(s, 11.5, 20, 1.7, 1.5, VANG);
      for (const d of [-1, 1]) for (const [x, y] of [[8, 5], [9, 6], [9, 7], [9, 8], [8, 9]]) s.set(d > 0 ? 12 + x : 11 - x, y, 0xfff4a8); // prettier-ignore
    },
  },
  phong_hanh_boi: {
    muc: 0x14382c,
    // ba luồng gió ngọc bích cuộn quanh một tâm, mỗi luồng xoè thành lông vũ
    ve(s) {
      const C = [0x2c7c60, 0x48a880, 0x78d0a8, 0xb0f0cc, 0xf0fff4];
      for (let i = 0; i < 3; i++) {
        const g = (i * 2 * PI) / 3 - 1.9;
        const q = (r, a) => [11.5 + cos(g + a) * r, 11.5 + sin(g + a) * r];
        ong(s, [[...q(2.4, 0), 1.6], [...q(5.4, 0.5), 2.1], [...q(7.6, 1.15), 1.9], [...q(8.8, 1.9), 0.7]], C); // prettier-ignore
        ong(
          s,
          [
            [...q(5.4, 0.6), 1.2],
            [...q(8.9, 0.75), 0.6],
          ],
          C,
        );
      }
      cau(s, 11.5, 11.5, 2.5, 2.5, VANG);
      cau(s, 11.5, 11.5, 1.3, 1.3, C);
    },
  },
};

/** Thân ấn vuông nhìn chếch: mặt trên thoi dẹt, mặt trước sáng vừa, mặt bên tối. */
function anVuong(s, C) {
  for (let j = 0; j < 3; j++) for (let x = 7 - j; x <= 20 - j; x++) s.set(x, 10 + j, C[j ? 3 : 4]);
  for (let y = 13; y <= 20; y++) {
    for (let x = 5; x <= 15; x++) s.set(x, y, C[y === 13 || x === 5 ? 3 : y === 20 || x === 15 ? 1 : 2]); // prettier-ignore
    for (let x = 16; x <= 19; x++) if (y - 13 <= 7 - (x - 16) * 0.7 && y >= 13 - (x - 15) * 0.7) s.set(x, y, C[x === 16 ? 1 : 0]); // prettier-ignore
  }
  for (let x = 17; x <= 19; x++) for (let y = 12 - (x - 17); y < 13; y++) s.set(x, y, C[0]);
}

const TEN = [
  ["ho_bo_ngoa", "VP-084", "Hổ Bộ Ngoa", "hài thấp cổ da hổ vằn, cổ lông trắng, mũi là bàn chân cọp ba vuốt"],
  ["mang_hanh_ngoa", "VP-087", "Mãng Hành Ngoa", "hài ống cao vảy mãng, mũi là đầu mãng mắt vàng thè lưỡi"],
  ["suong_van_ngoa", "VP-101", "Sương Vân Ngoa", "hài vải mềm cổ chéo đứng trên một cụm mây"],
  ["giao_anh_ngoa", "VP-107", "Giao Ảnh Ngoa", "hài vảy giao, gót dựng ba vây, mũi cong vểnh"],
  ["tuyet_hanh_ngoa", "VP-114", "Tuyết Hành Ngoa", "ủng tuyết to bản, cổ lông dày, dây quấn chéo, đế móc băng"],
  ["huyet_anh_ngoa", "VP-202", "Huyết Ảnh Ngoa", "hài thon đỏ thêu chỉ vàng, sau gót kéo hai tàn ảnh"],
  ["trieu_hanh_ngoa", "VP-207", "Triều Hành Ngoa", "hài bện gân giao, mũi cuộn như ngọn sóng, dưới đế nước toé"],
  ["sa_hanh_ngoa", "VP-212", "Sa Hành Ngoa", "hài da cát, mũi vểnh thành đuôi bọ cạp ngòi tím, gót mọc gai"],
  ["hanh_quan_ngoa", "VP-217", "Hành Quân Ngoa", "giày trận thép xếp lớp, ốp ống chân nhọn, treo lệnh bài, đế đinh"],
  ["thien_giai_ngoa", "VP-222", "Thiên Giai Ngoa", "hài ngà quấn xích vàng, gót mọc cánh, vòng hào quang, đứng trên bậc đá"],
  ["tho_nguyet_boi", "VP-086", "Thố Nguyệt Bội", "trăng khuyết ngọc trắng, con thỏ nhỏ ngồi trong lòng trăng"],
  ["mang_tinh_boi", "VP-088", "Mãng Tinh Bội", "bài ngọc xanh, con mãng đắp nổi bò ngoằn ngoèo ra khỏi mép"],
  ["suong_linh_boi", "VP-100", "Sương Linh Bội", "bông tuyết sáu nhánh bằng ngọc trong, lõi sương"],
  ["giao_chau_boi", "VP-104", "Giao Châu Bội", "châu xanh sẫm nước cuộn, giữ trong vuốt giao bằng vàng"],
  ["han_tinh_boi", "VP-109", "Hàn Tinh Bội", "ngôi sao băng tám cánh mài giác, cánh dài xen cánh ngắn"],
  ["huyet_tinh_boi", "VP-203", "Huyết Tinh Bội", "tinh thể máu mài giác đai vàng, sợi tơ cuộn bên trong, một giọt đang rơi"],
  ["vong_xuyen_boi", "VP-208", "Vong Xuyên Bội", "vảy giao lục giác viền bạc, trong lòng sông đêm ba lớp sóng dưới trăng"],
  ["tu_sa_boi", "VP-213", "Tử Sa Bội", "đồng hồ cát khung vàng, cát tím đang chảy"],
  ["tuong_lenh_boi", "VP-218", "Tướng Lệnh Bội", "lệnh bài ngọc hình khiên viền thép, giữa khảm lõi khôi lỗi sáng"],
  ["thien_mon_boi", "VP-223", "Thiên Môn Bội", "cổng trời mái vàng bằng ngọc băng, cửa hé một khe sáng"],
  ["ho_than_an", "VP-096", "Hộ Thân Ấn", "ấn hình khiên mai rùa viền đồng"],
  ["hap_linh_chau", "VP-094", "Hấp Linh Châu", "châu tím có xoáy sáng đang hút linh khí, đế vuốt đồng"],
  ["xich_diem_an", "VP-103", "Xích Diễm Ấn", "ấn vuông đá đỏ, núm là ngọn lửa đang cháy, mặt khắc lửa"],
  ["han_bang_an", "VP-093", "Hàn Băng Ấn", "ấn vuông băng xanh, núm là cụm tinh thể băng, mặt khắc hoa tuyết"],
  ["dinh_tam_chung", "VP-115", "Định Tâm Chung", "chuông đồng có quai và hai hàng núm, hai bên vọng làn âm"],
  ["phong_hanh_boi", "VP-112", "Phong Hành Bội", "ba luồng gió ngọc bích cuộn quanh tâm vàng, xoè thành lông vũ"],
]; // prettier-ignore

export const DO_RIENG_NGAY = "2027-01-02";
/** Id vật phẩm (`shared/src/owner-gear.ts`) -> mã thẻ duyệt đã có (phương án T ở thẻ đó là hình đang dùng trong game, đã duyệt 14/12), tên, màu viền, hàm vẽ. */
export const DO_RIENG = Object.fromEntries(
  TEN.map(([id, ma, ten, tat]) => [id, { ma, ten, chu_thich: `24x24: ${tat}`, ...HINH[id] }]), // prettier-ignore
);

/** Vẽ một icon lên `s` (24x24, đang trống). */
export function veDoRieng(s, id) {
  const v = DO_RIENG[id];
  for (const [y, r] of [[21, 6], [22, 7]]) for (let x = 12 - r; x <= 11 + r; x++) s.set(x, y, 0x000000, 70); // prettier-ignore
  v.ve(s);
  vien(s, v.muc);
  return s;
}
