// Động tác của NPC-77..79 (#3871, Sa Ổ Trạm), CHỜ DUYỆT, chưa vào game. Chỉ có DỮ LIỆU tư thế; nét vẽ ở `sa-o.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

/** Lắc chuông: gậy [x, y, góc, chuông văng], khuỷu, tiếng vang, chuột nhô, đầu */
const LAC_CHUONG = [
  null,
  [[29, 25, -88, 0], [28.6, 25.6], 0, 0, [0, 0]],
  [[30, 22, -76, -2], [29, 24.6], 1, 3, [0, -1]],
  [[29, 22, -98, 2], [28.6, 24.6], 2, 6, [0, -1]],
  [[30, 22, -76, -2], [29, 24.6], 1, 7, [-1, 0]],
  [[29, 22, -98, 2], [28.6, 24.6], 2, 7, [-1, 0]],
  [[29, 24, -88, -1], [28.6, 25.6], 3, 4, [0, 0]],
  [[29, 26, -90, 0], [28.4, 26], 0, 1, [0, 0]],
];
/** Rót nước: vò [x, y, góc miệng], khuỷu, dòng nước chạm tới hàng, vũng, mầm, hoa, đầu */
const ROT_NUOC = [
  null,
  [[29, 23, -80], [29, 26], 0, 0, 0, 0, [0, 0]],
  [[32, 19, -40], [30, 23.6], 0, 0, 0, 0, [1, 0]],
  [[33, 18, 14], [30, 23], 30, 0, 0, 0, [1, 0]],
  [[33, 18, 22], [30, 23], 36, 4, 0, 0, [1, 1]],
  [[33, 18, 22], [30, 23], 36, 6, 4, 0, [1, 1]],
  [[32, 20, -50], [30, 24], 0, 5, 8, 0, [1, 0]],
  [[29, 24, -80], [28.6, 26.4], 0, 3, 10, 1, [0, 0]],
];
/** Xúc cát: xẻng [x, y, góc lưỡi, đầy cát], khuỷu, đống cát, cổ vật nhô, cát tung, đầu */
const XUC_CAT = [
  null,
  [[31, 20, 62, 0], [29.6, 23], 0, 0, 0, [0, -1]],
  [[35, 26, 48, 0], [30, 24.6], 2, 0, 0, [1, 1]],
  [[35, 27, 30, 1], [30, 25.6], 4, 0, 0, [1, 1]],
  [[33, 21, -12, 1], [30, 24], 4, 1, 0, [1, 0]],
  [[32, 19, -40, 0], [30, 23.6], 5, 3, 1, [0, -1]],
  [[31, 22, 70, 0], [29.6, 24.6], 5, 5, 0, [1, 1]],
  [[30, 23, 86, 0], [28.8, 25], 3, 0, 0, [0, 1]],
];

export const NPC_DONG_TAC_SA_O = {
  sa_o_lai_buon: {
    ma: "NPC-77-DT",
    ten: "Lái buôn sa mạc",
    // thêm phía trên và hai bên cho gậy giơ lên, tiếng chuông
    co: [54, 50],
    goc: [4, 8],
    // gậy chống đất: tay cầm gậy không nhấp nhô theo nhịp thở
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Lắc chuông lạc đà",
      ms: 150,
      khung(f) {
        if (!LAC_CHUONG[f]) return {};
        const [gay, khuyu, vang, chuot, dau] = LAC_CHUONG[f];
        return { dau, bo: ["tayP"], nham: f === 7, rieng: { gay, khuyu, vang, chuot } };
      },
    },
  },
  sa_o_giu_gieng: {
    ma: "NPC-78-DT",
    ten: "Người giữ giếng",
    // ô rộng bên phải cho vũng nước và mầm cây
    co: [56, 46],
    goc: [1, 4],
    nghe: {
      ten: "Rót nước gọi mầm",
      ms: 180,
      khung(f) {
        if (!ROT_NUOC[f]) return {};
        const [vo, khuyu, dong, vung, mam, hoa, dau] = ROT_NUOC[f];
        return { dau, bo: ["tayP"], nham: f === 7, rieng: { vo, khuyu, dong, vung, mam, hoa } };
      },
    },
  },
  sa_o_dao_mo: {
    ma: "NPC-79-DT",
    ten: "Kẻ đào mộ",
    // ô rộng bên phải cho hố cát và cát hất lên
    co: [62, 46],
    goc: [1, 4],
    nghe: {
      ten: "Xúc cát tìm cổ vật",
      ms: 170,
      khung(f) {
        if (!XUC_CAT[f]) return {};
        const [xeng, khuyu, dong, co, tung, dau] = XUC_CAT[f];
        return { dau, bo: ["tayP"], nham: f === 2, rieng: { xeng, khuyu, dong, co, tung } };
      },
    },
  },
};
