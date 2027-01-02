// Động tác của NPC-74..76 (#3853, ba sứ giả tông môn), trải vào `NPC_DONG_TAC_CHO_DUYET`. Chỉ có DỮ LIỆU tư thế; nét vẽ ở `su-gia.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

/** Dộng thiền trượng: [trượng nhấc, khoen lệch], sóng đất, hào quang, đầu hạ */
const DONG_TRUONG = [
  null,
  [[-2, 0], 0, 0, 0],
  [[-6, 1], 0, 1, -1],
  [[-7, 0], 0, 1, -1],
  [[0, -1], 1, 2, 1],
  [[0, 1], 2, 2, 1],
  [[0, -1], 3, 1, 1],
  [[0, 0], 0, 0, 0],
];
/** Rạch mây: kiếm [x, y, góc, sáng], khuỷu, mây [tách, độ đục], vết kiếm, đầu lệch */
const RACH_MAY = [
  null,
  [[29, 26, -66, 0], [28.6, 26], [0, 110], 0, 0],
  [[30, 21, -84, 1], [29.6, 24], [0, 255], 0, 0],
  [[28, 15, -112, 1], [30.6, 19], [0, 255], 0, -1],
  [[32, 20, -40, 2], [29.6, 23], [4.2, 255], 1, 1],
  [[32, 24, 14, 1], [29, 25], [5.6, 255], 2, 1],
  [[31, 26, -16, 0], [29, 26], [7, 150], 0, 0],
  [[29, 27, -60, 0], [28.6, 26], undefined, 0, 0],
];
/** Phẩy quạt: quạt [x, y, trục, nửa góc xoè], khuỷu, hạc lửa [x, y, cánh, cỡ], đầu */
const PHAY_QUAT = [
  null,
  [[26, 27, -80, 24], [28, 26], undefined, [0, 0]],
  [[26, 23, -96, 5], [29, 26], undefined, [0, 1]],
  [[24, 21, -120, 30], [28.6, 25.6], undefined, [-1, 0]],
  [
    [30, 22, -40, 62],
    [29, 25],
    [43, 17, 4, 0.7],
    [1, 0],
  ],
  [
    [31, 24, -24, 62],
    [29, 26],
    [46, 12, -2, 1],
    [1, 0],
  ],
  [
    [30, 26, -40, 60],
    [29, 26.4],
    [49, 7, 4, 1],
    [1, -1],
  ],
  [[26.6, 27.6, -62, 56], [28, 26.4], undefined, [0, 0]],
];

export const NPC_DONG_TAC_SU_GIA = {
  hue_nghiem: {
    ma: "NPC-74-DT",
    ten: "Sứ giả Kim Cương Huệ Nghiêm",
    // thêm hai bên cho sóng đất, thêm phía trên cho đầu trượng nhấc lên
    co: [56, 52],
    goc: [10, 10],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Dộng thiền trượng",
      ms: 170,
      khung(f) {
        if (!DONG_TRUONG[f]) return {};
        const [truong, song, quang, dau] = DONG_TRUONG[f];
        return {
          dau: [0, dau],
          bo: ["tayP"],
          nham: f >= 4 && f <= 6,
          rieng: { truong, song, quang },
        };
      },
    },
  },
  to_kiem_thanh: {
    ma: "NPC-75-DT",
    ten: "Sứ giả Thanh Vân Tô Kiếm Thanh",
    // ô rộng bên phải và phía trên cho cụm mây bị rạch đôi
    co: [64, 50],
    goc: [1, 8],
    nghe: {
      ten: "Kiếm khí rạch mây",
      ms: 150,
      khung(f) {
        if (!RACH_MAY[f]) return {};
        const [kiem, khuyu, khoi, vet, dau] = RACH_MAY[f];
        return { dau: [dau, 0], bo: ["tayP"], nham: f === 7, rieng: { kiem, khuyu, khoi, vet } };
      },
    },
  },
  yen_bac_quy: {
    ma: "NPC-76-DT",
    ten: "Kiếm khách Ngân Hạc Yến Bắc Quy",
    // ô rộng bên phải và phía trên cho hạc lửa bay
    co: [60, 48],
    goc: [1, 6],
    nghe: {
      ten: "Phẩy quạt thả hạc lửa",
      ms: 170,
      khung(f) {
        if (!PHAY_QUAT[f]) return {};
        const [quat, khuyu, hac, dau] = PHAY_QUAT[f];
        return { dau, bo: ["tayP"], nham: f === 7, rieng: { quat, khuyu, hac } };
      },
    },
  },
};
