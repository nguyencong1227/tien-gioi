// Động tác của NPC-58..67 (#2902 lô 4), CHỜ DUYỆT, chưa vào game. Tệp này chỉ có DỮ LIỆU tư thế; nét vẽ theo tư thế ở `yeu-toc.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

/** Soi đèn trăng: đèn dời [dx, dy], độ sáng, đuôi cáo hiện (0..1) */
const SOI = [
  null,
  [[0, 1], 0, 0],
  [[0, -2], 0.5, 0],
  [[1, -4], 1, 0.3],
  [[2, -5], 1.6, 0.7],
  [[2, -5], 1.8, 1],
  [[1, -3], 0.8, 0.4],
  [[0, -1], 0.2, 0],
];
/** Rót trà: ấm [x, y, góc vòi], có dòng trà, chén có trà, số cụm hơi */
const ROT = [
  null,
  [[26, 25, 180], 0, 0, 0],
  [[21, 23, 174], 0, 0, 0],
  [[20, 20.6, 158], 1, 0, 0],
  [[20.4, 19.4, 150], 1, 1, 1],
  [[20.6, 18.6, 150], 1, 1, 2],
  [[21, 23, 176], 0, 1, 3],
  [[26, 26, 180], 0, 1, 2],
];
/** Đè rắn: chạc [x, y, góc], khuỷu, rắn [x, y, kiểu] */
const DE_RAN = [
  null,
  [
    [30, 22, -84],
    [30, 25],
    [44, 35, 0],
  ],
  [
    [29, 18, -48],
    [31, 22],
    [43, 35, 1],
  ],
  [
    [28, 20, 4],
    [29, 24],
    [42, 35, 1],
  ],
  [
    [28.4, 22.4, 36],
    [28, 26],
    [43, 34.6, 2],
  ],
  [
    [28.4, 22.4, 36],
    [28.4, 26],
    [43, 34.6, 2],
  ],
  [
    [28, 22, 10],
    [28.6, 25.6],
    [45, 26, 3],
  ],
  [[29.4, 22, -60], [30, 25], null],
];
/** Dâng hương: bàn tay, đầu cúi, hương đã cắm vào lư, tay không */
const HUONG = [
  null,
  [[24.6, 23], 0, 0, 0],
  [[24, 27], 2, 0, 0],
  [[24.6, 23], 0, 0, 0],
  [[24, 28], 2, 0, 0],
  [[7.4, 25], 1, 0, 0],
  [[12, 27], 1, 1, 1],
  [[19, 26], 2, 1, 1],
];
/** Đỡ đá: khiên [x, y, nửa rộng, nửa cao], đá [x, y], tia va */
const DO_DA = [
  null,
  [[28.8, 27, 5, 7], [47, 4], 0],
  [[29.4, 22.6, 6, 7.2], [44, 8], 0],
  [[30.4, 19, 6.8, 7.2], [42, 12], 0],
  [[29, 19.4, 6, 7], [38, 15.4], 1],
  [[29.6, 19, 6.6, 7.2], [43, 11], 2],
  [[30, 21, 6.4, 7.2], [46, 18], 0],
  [[29.2, 26, 5.2, 7], [47, 30], 0],
];
/** Chép kinh: bút [x, y, góc ngòi], khuỷu, số hàng nét, vượn ló (0..1), gạch son */
const CHEP = [
  null,
  [[19, 25, 160], [25, 28], 2, 0, 0],
  [[14, 25, 170], [22, 29], 3, 0, 0],
  [[16, 27, 170], [23, 30], 4, 0.5, 0],
  [[14.6, 29, 170], [22, 31], 5, 1, 0],
  [[20, 27, 170], [25, 29], 5, 0.94, 0],
  [[12, 30, 176], [21, 31], 5, 1, 4],
  [[16, 29, 170], [23, 30], 5, 0.6, 7],
];
/** Thề trên đá: bàn tay, khuỷu, dấu sáng, tuyết nảy */
const THE = [
  null,
  [[22, 21], [28, 25], 0, 0],
  [[28, 13], [30.4, 19], 0, 0],
  [[29, 10], [31, 17], 0, 0],
  [[28.6, 25], [30, 21], 2, 1],
  [[28.6, 25.4], [30, 21.4], 3, 2],
  [[28.4, 25.4], [30, 21.4], 2, 0],
  [[23, 23], [28.4, 26], 1, 0],
];
/** Lật sổ rồi gạch: tờ lật (0 phải .. 1 trái), nét gạch, bút [x, y, góc], khuỷu */
const LAT = [
  null,
  [0.18, 0],
  [0.46, 0],
  [0.8, 0],
  [undefined, 1, [25, 24, 130], [29.4, 26]],
  [undefined, 4, [28, 23.4, 130], [30.4, 26]],
  [undefined, 6, [28.6, 23, 130], [30.4, 26.4]],
  [undefined, 6],
];
/** Múa đại đao: [x, y, góc], khuỷu hai tay, cung quét, bụi */
const MUA = [
  null,
  [
    [29, 23, -104],
    [
      [17, 27],
      [30, 26],
    ],
  ],
  [
    [25, 17, -150],
    [
      [20, 20],
      [30, 20],
    ],
  ],
  [
    [29, 17, -96],
    [
      [20, 22],
      [31, 20],
    ],
  ],
  [
    [31, 21, -22],
    [
      [18, 27],
      [30, 25],
    ],
    [31, 21, -92, -26],
  ],
  [
    [32, 25, 24],
    [
      [18, 26],
      [30, 27],
    ],
    [32, 25, -30, 18],
    [
      [50, 31],
      [54, 34],
      [47, 32],
      [55, 30],
      [52, 28],
    ],
  ],
  [
    [32, 24, -6],
    [
      [18, 27],
      [31, 27],
    ],
    null,
    [
      [49, 35],
      [54, 36],
    ],
  ],
  [
    [30, 23, -64],
    [
      [17, 28],
      [30, 26],
    ],
  ],
];
/** Cạo da: dao, khuỷu, cạo tới hàng, vụn */
const CAO = [
  null,
  [[25, 19], [22, 23], 18, []],
  [[25, 23], [21.6, 26], 23, [[31, 25]]],
  [
    [25, 28],
    [21.4, 28],
    28,
    [
      [31, 30],
      [33, 33],
    ],
  ],
  [[24, 21], [21, 24.6], 28, [[32, 36]]],
  [[25, 27], [21.4, 27.6], 28, []],
  [
    [25, 32],
    [21, 30],
    34,
    [
      [30, 34],
      [32, 36],
    ],
  ],
  [[23, 29], [20.6, 27.6], 34, []],
];

export const NPC_DONG_TAC_YEU_TOC = {
  tram_truong_mi_anh: {
    ma: "NPC-58-DT",
    ten: "Trạm trưởng Mị Ảnh Cung Vọng Nguyệt",
    // ô rộng thêm bên phải cho đuôi cáo, cao thêm cho đèn giơ
    co: [54, 48],
    goc: [1, 6],
    nghe: {
      ten: "Soi đèn thấy đuôi cáo",
      ms: 190,
      khung(f) {
        if (!SOI[f]) return {};
        const [den, sang, duoi] = SOI[f];
        return {
          dau: [f >= 4 && f <= 6 ? 1 : 0, f === 7 ? 1 : 0],
          bo: ["tayP"],
          rieng: { tay: true, den, sang, duoi },
        };
      },
    },
  },
  ba_tra_mi_anh: {
    ma: "NPC-59-DT",
    ten: "Chủ quán trà Mị Ảnh Bà Diệp",
    nghe: {
      ten: "Rót trà",
      ms: 190,
      khung(f) {
        if (!ROT[f]) return {};
        const [am, trao, muc, hoi] = ROT[f];
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, f >= 3 && f <= 5 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 6,
          rieng: { am, trao, muc, hoi },
        };
      },
    },
  },
  huong_hoa_tram_truong: {
    ma: "NPC-60-DT",
    ten: "Trạm trưởng Hương Hỏa Trầm Thạch",
    co: [52, 46],
    goc: [1, 3],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Đè rắn bằng chạc",
      ms: 150,
      khung(f) {
        if (!DE_RAN[f]) return {};
        const [chac, khuyu, ran] = DE_RAN[f];
        return {
          dau: [f >= 2 && f <= 6 ? 1 : 0, f === 4 || f === 5 ? 1 : 0],
          bo: ["tayP"],
          rieng: { chac, khuyu, ran, f },
        };
      },
    },
  },
  huong_hoa_mi_dien: {
    ma: "NPC-61-DT",
    ten: "Người giữ miếu Hương Hỏa Chu Bảo",
    tho: (f) => ({ rieng: { khoi: f } }),
    nghe: {
      ten: "Vái rồi cắm hương",
      ms: 220,
      khung(f) {
        if (!HUONG[f]) return {};
        const [h, cui, cam, tayKhong] = HUONG[f];
        return { dau: [0, cui], nham: cui === 2, rieng: { h, cam, tayKhong, khoi: f } };
      },
    },
  },
  thinh_kinh_tram_truong: {
    ma: "NPC-62-DT",
    ten: "Trạm trưởng Thính Kinh Tạ Thanh Lam",
    co: [52, 46],
    goc: [1, 3],
    nghe: {
      ten: "Đỡ đá vượn ném",
      ms: 130,
      khung(f) {
        if (!DO_DA[f]) return {};
        const [khien, da, loe] = DO_DA[f];
        return {
          dau: [f === 4 ? -1 : 0, f >= 3 && f <= 5 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 4,
          rieng: { khien, da, loe },
        };
      },
    },
  },
  thinh_kinh_chep_kinh: {
    ma: "NPC-63-DT",
    ten: "Người chép kinh Tô Mặc",
    // ô rộng thêm bên phải cho vượn con ló sau vai
    co: [42, 42],
    goc: [0, 0],
    nghe: {
      ten: "Chép kinh, vượn nhắc chỗ sai",
      ms: 220,
      khung(f) {
        if (!CHEP[f]) return {};
        const [but, khuyu, net, vuon, gach] = CHEP[f];
        return {
          dau: [f === 5 ? 1 : f >= 2 ? -1 : 0, f >= 2 && f !== 5 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 7,
          rieng: { but, khuyu, net, vuon, gach },
        };
      },
    },
  },
  the_an_tram_truong: {
    ma: "NPC-64-DT",
    ten: "Trạm trưởng Thệ Ấn Phùng Trọng Thạch",
    // rộng thêm hai cột phải: vòng sáng toả từ đá thề (#3924)
    co: [38, 42],
    nghe: {
      ten: "Đóng tay lên đá thề",
      ms: 180,
      khung(f) {
        if (!THE[f]) return {};
        const [tay, khuyu, sang, song] = THE[f];
        return {
          dau: [f >= 4 && f <= 6 ? 1 : 0, f >= 4 && f <= 6 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 6,
          rieng: { tay, khuyu, sang, song },
        };
      },
    },
  },
  the_an_giu_so: {
    ma: "NPC-65-DT",
    ten: "Người giữ sổ thề Sầm Tam Cô",
    // ô cao thêm cho tờ giấy lật
    nghe: {
      ten: "Lật sổ gạch lời thất hứa",
      ms: 200,
      khung(f) {
        if (!LAT[f]) return {};
        const [lat, gach, but, khuyu] = LAT[f];
        return {
          dau: [0, f >= 4 && f <= 6 ? 1 : 0],
          bo: but ? ["tayP"] : [],
          nham: f === 7,
          rieng: { lat, gach, but, khuyu },
        };
      },
    },
  },
  tram_truong_tranh_cuong: {
    ma: "NPC-66-DT",
    ten: "Trạm trưởng Tranh Cường Hoắc Thiết Sơn",
    // ô rộng hai bên và cao thêm cho đại đao vung
    co: [64, 50],
    goc: [5, 7],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Bổ đại đao",
      ms: 140,
      khung(f) {
        if (!MUA[f]) return {};
        const [dao, khuyu, quet, bui] = MUA[f];
        return {
          dau: [f === 2 ? -1 : f >= 4 && f <= 6 ? 1 : 0, f === 5 ? 1 : 0],
          bo: ["tayT", "tayP"],
          rieng: { dao, khuyu, quet, bui },
        };
      },
    },
  },
  tho_san_tranh_cuong: {
    ma: "NPC-67-DT",
    ten: "Thợ săn già Vệ Lão Què",
    nghe: {
      ten: "Cạo da hổ",
      ms: 170,
      khung(f) {
        if (!CAO[f]) return {};
        const [dao, khuyu, cao, vun] = CAO[f];
        return {
          dau: [f >= 2 && f !== 4 ? 1 : 0, f === 3 || f === 6 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 7,
          rieng: { dao, khuyu, cao, vun },
        };
      },
    },
  },
};
