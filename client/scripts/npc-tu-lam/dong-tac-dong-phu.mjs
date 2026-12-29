// Động tác của NPC-72 (#3496, người giữ sổ động phủ), CHỜ DUYỆT, chưa vào game. Chỉ có DỮ LIỆU tư thế; nét vẽ ở `dong-phu.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

/** Mở cửa đá: lệnh bài [x, y, góc, sáng], khuỷu, cửa [độ mở, độ hiện], đầu [x, y] */
const MO_CUA = [
  null,
  [[29, 24, -90, 0], [29, 25], undefined, [0, 0]],
  [
    [30, 16, -80, 0.4],
    [30, 21],
    [0, 0.45],
    [0, -1],
  ],
  [
    [31, 14, -70, 1],
    [30, 20],
    [0, 1],
    [1, -1],
  ],
  [
    [31, 14, -70, 1],
    [30, 20],
    [0.4, 1],
    [1, 0],
  ],
  [
    [31, 15, -64, 1],
    [30, 21],
    [1, 1],
    [1, 0],
  ],
  [
    [30, 19, -76, 0.4],
    [30, 23],
    [0.55, 1],
    [0, 0],
  ],
  [
    [29, 24, -86, 0],
    [29, 25],
    [0, 0.3],
    [0, 1],
  ],
];

export const NPC_DONG_TAC_DONG_PHU = {
  dong_phu_quan_su: {
    ma: "NPC-72-DT",
    ten: "Người giữ sổ động phủ Thạch Quản Sự",
    // ô rộng bên phải cho cửa đá hiện ra
    co: [62, 48],
    goc: [1, 6],
    nghe: {
      ten: "Giơ lệnh bài mở cửa đá",
      ms: 190,
      khung(f) {
        if (!MO_CUA[f]) return {};
        const [bai, khuyu, cua, dau] = MO_CUA[f];
        return { dau, bo: ["tayP"], nham: f === 7, rieng: { bai, khuyu, cua } };
      },
    },
  },
};
