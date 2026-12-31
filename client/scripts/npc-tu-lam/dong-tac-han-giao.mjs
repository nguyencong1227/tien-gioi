// Động tác của NPC-68..71 và NPC-73 (#3426, #3538, trại Hàn Giao Lĩnh), CHỜ DUYỆT, chưa vào game. Tệp này chỉ có DỮ LIỆU tư thế; nét vẽ theo tư thế ở `han-giao.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

/** Gõ trượng: chân trượng [x, y], vảy sáng 0..1, các vòng băng [bán kính, độ đục] */
const GO_TRUONG = [
  null,
  [[29, 34], 0, []],
  [[29, 31], 0.2, []],
  [[29, 30], 0.4, []],
  [[29, 36], 1, [[4, 220]]],
  [
    [29, 36],
    1,
    [
      [8, 200],
      [4, 120],
    ],
  ],
  [
    [29, 36],
    0.6,
    [
      [12, 130],
      [7, 90],
    ],
  ],
  [[29, 36], 0.2, [[13, 60]]],
];
/** Phóng lao: lao [x, y, góc], khuỷu, tay (khi đã buông), độ võng dây, đầu ngả, nhịp tua đỏ */
const PHONG = [
  null,
  [[29, 21, -72], [29, 25], undefined, undefined, 0, 1],
  [[24, 16, -30], [30, 19], undefined, 3, 0, 2],
  [[21, 14, -8], [28, 17], undefined, 4, -1, 3],
  [[49, 17, 2], [30, 19], [32.6, 18], 2, 1, 4],
  [[53, 19, 5], [30, 20], [32.4, 20], 3, 1, 5],
  [[37, 21, -14], [29, 25], [28, 28], 1, 0, 6],
  [[31, 22, -58], [29.4, 26], undefined, 4, 0, 7],
];
/** Khóc ra ngọc: tay gạt lệ, giọt lệ [x, y], số ngọc trên tay, độ loé, độ võng xích, đầu [x, y], nhắm mắt */
const KHOC = [
  null,
  [[25, 21], undefined, 2, 0, 2, [0, 1], false],
  [[22.6, 16], undefined, 2, 0, 1, [0, 1], true],
  [undefined, [16, 17], 2, 0, 3, [0, 1], true],
  [undefined, [16, 21], 2, 0, 3, [0, 1], true],
  [undefined, undefined, 3, 2, 3, [0, 1], true],
  [undefined, undefined, 3, 1, 3, [0, 1], false],
  [undefined, undefined, 3, 0, 3, [0, 0], false],
];
/** Cân ngọc: cân [x, y, nghiêng, quả cân, số ngọc trên đĩa], viên ngọc đang rơi [x, y] */
const CAN = [
  null,
  [[25.6, 24, -6, 7, 1], undefined],
  [
    [25.6, 23, 0, 7, 1],
    [30, 20],
  ],
  [
    [25.6, 23, 4, 7, 1],
    [30, 24],
  ],
  [[25.6, 23, 26, 7, 2], undefined],
  [[25.6, 23, 12, 9, 2], undefined],
  [[25.6, 23, -10, 10, 2], undefined],
  [[25.6, 24, 0, 9, 2], undefined],
];

/** Dâng châu tạ ơn: tay nâng châu, quầng sáng 0..1, vây đuôi quẫy lên, đầu [x, y], nhắm mắt */
const TA_ON = [
  null,
  [[23, 27], 0.2, 0, [0, 1], true],
  [[25.4, 23], 0.4, 1, [0, 1], false],
  [[27, 19], 0.7, 2, [0, 0], false],
  [[28, 15], 1, 3, [0, 0], false],
  [[28, 16], 0.8, 1, [0, 0], false],
  [[27, 20], 0.5, 2, [0, 0], false],
  [[24.6, 24.6], 0.2, 1, [0, 0], false],
];

export const NPC_DONG_TAC_HAN_GIAO = {
  han_giao_truong_trai: {
    ma: "NPC-68-DT",
    ten: "Trưởng trại Hàn Lão Cô",
    // ô rộng thêm cho vòng băng quanh chân trượng
    co: [50, 48],
    goc: [1, 3],
    nghe: {
      ten: "Gõ trượng đọc luật",
      ms: 170,
      khung(f) {
        if (!GO_TRUONG[f]) return {};
        const [truong, sang, vong] = GO_TRUONG[f];
        return {
          dau: [0, f >= 4 && f <= 6 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 3,
          rieng: { truong, sang, vong },
        };
      },
    },
  },
  han_giao_tho_san: {
    ma: "NPC-69-DT",
    ten: "Thợ săn phường giao Đỗ Tam",
    // ô rộng bên phải cho lao phóng ra
    co: [82, 46],
    goc: [2, 3],
    tho: (f) => ({ tayP: [0, 0], rieng: { co: f } }),
    nghe: {
      ten: "Phóng lao giật dây",
      ms: 140,
      khung(f) {
        if (!PHONG[f]) return {};
        const [lao, khuyu, tay, day, nga, co] = PHONG[f];
        return { dau: [nga, 0], bo: ["tayP"], rieng: { lao, khuyu, tay, day, co } };
      },
    },
  },
  han_giao_giao_nhan: {
    ma: "NPC-70-DT",
    ten: "Giao nhân Liên Châu",
    nghe: {
      ten: "Khóc ra ngọc lam",
      ms: 210,
      khung(f) {
        if (!KHOC[f]) return {};
        const [gat, le, ngoc, loe, xichV, dau, nham] = KHOC[f];
        return { dau, nham, bo: ["tayP"], rieng: { gat, le, ngoc, loe, xichV } };
      },
    },
  },
  han_giao_lai_buon: {
    ma: "NPC-71-DT",
    ten: "Lái buôn thuyền Mạc Hải",
    nghe: {
      ten: "Cân ngọc",
      ms: 180,
      khung(f) {
        if (!CAN[f]) return {};
        const [can, roi] = CAN[f];
        return {
          dau: [f >= 2 && f <= 5 ? 1 : 0, f === 4 || f === 5 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 7,
          rieng: { can, roi },
        };
      },
    },
  },
  han_giao_giao_nhan_tu_do: {
    ma: "NPC-73-DT",
    ten: "Liên Châu đã tháo xích",
    nghe: {
      ten: "Dâng châu tạ ơn",
      ms: 190,
      khung(f) {
        if (!TA_ON[f]) return {};
        const [gat, sang, vay, dau, nham] = TA_ON[f];
        return { dau, nham, bo: ["tayP"], rieng: { gat, sang, vay } };
      },
    },
  },
};
