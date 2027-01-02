// Động tác của NPC-37..46 (#2902 lô 2), CHỜ DUYỆT, chưa vào game. Tệp này chỉ có DỮ LIỆU tư thế; nét vẽ theo tư thế ở `ben-do.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

const TAY = [0, 0, 0, 0, 1, 1, 1, 0];
const LUA = [0, 0.8, -0.6, 0.4, 1, -0.4, 0.6, -0.8];

/** Khua chèo: lưỡi chèo ngả ra (độ), chèo nhấc, vòng sóng [x, bán kính, độ đục], giọt nước */
const KHUA = [
  null,
  [6, -1, [], []],
  [14, -2, [], []],
  [
    22,
    -1,
    [[37, 3, 200]],
    [
      [36, 33],
      [40, 32],
    ],
  ],
  [
    20,
    0,
    [
      [36, 5, 190],
      [36, 2, 220],
    ],
    [
      [33, 31],
      [41, 30],
    ],
  ],
  [
    12,
    0,
    [
      [35, 7, 150],
      [35, 4, 200],
    ],
    [],
  ],
  [
    4,
    0,
    [
      [35, 9, 100],
      [35, 6, 150],
    ],
    [],
  ],
  [-2, 0, [[35, 8, 60]], []],
];
/** Giật câu: cần cong, chỗ mồi, có cá, đuôi lắc, sóng, nước bắn */
const GIAT_CAU = [
  null,
  [1, 35, 0, 0, [[32, 2, 180]], []],
  [5, 36, 0, 0, [[31, 3, 200]], [[30, 35]]],
  [
    9,
    35,
    0,
    0,
    [[31, 4, 200]],
    [
      [29, 33],
      [33, 31],
    ],
  ],
  [
    6,
    30,
    1,
    -1,
    [[31, 4, 160]],
    [
      [28, 32],
      [29, 36],
      [33, 37],
    ],
  ],
  [
    3,
    24,
    1,
    1,
    [[31, 3, 120]],
    [
      [30, 33],
      [33, 35],
    ],
  ],
  [3, 25, 1, -1, [], [[31, 34]]],
  [2, 30, 1, 1, [[31, 2, 120]], []],
];
/** Rót dầu: bàn tay trái, khuỷu, góc bình, dòng dầu, độ cao lửa, lửa nghiêng */
const ROT_DAU = [
  null,
  [[12, 27], [8.4, 27], -10, 0, 0.8, 0.6],
  [[16, 21], [10, 25], 0, 0, 0.55, -0.6],
  [[19.4, 17], [12.4, 23], 24, 5, 0.4, 0.4],
  [[19.4, 17], [12.4, 23], 30, 8, 0.7, -0.4],
  [[19.4, 17.4], [12.4, 23.2], 20, 0, 1.5, 0.8],
  [[16, 22], [10, 25.4], 0, 0, 1.9, -0.8],
  [[12, 27.4], [8.4, 27.2], -10, 0, 1.45, 0.4],
];
/** Rèn băng: bàn tay phải, khuỷu, góc búa, mảnh băng văng */
const REN_BANG = [
  null,
  [[29, 23], [30, 26], -96, 0],
  [[28, 17], [31, 22], -112, 0],
  [[29.4, 19], [31, 23], -70, 0],
  [[30.6, 24.4], [28.6, 25.4], 8, 1],
  [[30, 22.6], [29, 25], -16, 2],
  [[30.6, 24.4], [28.6, 25.4], 8, 3],
  [[30, 25], [29.4, 26], -56, 0],
];
/** Hất nón nhìn cửa trời: bàn tay trái, khuỷu, vành nón hất, hàng của tảng tuyết trượt (0 = không), tuyết rơi */
const NHIN_CUA = [
  null,
  [[10, 24], [7, 26], 0, 0, [[31, 5]]],
  [
    [7, 15],
    [5.6, 21.6],
    0,
    0,
    [
      [32, 8],
      [5, 4],
    ],
  ],
  [
    [6.4, 11],
    [4.8, 19],
    2,
    0,
    [
      [32, 11],
      [4, 6],
    ],
  ],
  [
    [6.4, 10],
    [4.8, 18.6],
    3,
    13,
    [
      [3, 9],
      [27, 3],
    ],
  ],
  [
    [6.4, 10],
    [4.8, 18.6],
    3,
    21,
    [
      [3, 13],
      [29, 5],
    ],
  ],
  [
    [6.4, 11],
    [4.8, 19],
    2,
    30,
    [
      [31, 7],
      [4, 16],
    ],
  ],
  [[7.6, 20], [5.6, 23.6], 0, 0, [[32, 12]]],
];
/** Thắp đèn: lửa, khói vạt áo, cánh hoè rơi */
const THAP_DEN = [
  null,
  [0, 1, [[27, 18]]],
  [
    0.3,
    1,
    [
      [26, 21],
      [31, 26],
    ],
  ],
  [
    0.6,
    2,
    [
      [27, 24],
      [32, 29],
    ],
  ],
  [
    0.9,
    2,
    [
      [25, 27],
      [31, 32],
      [30, 11],
    ],
  ],
  [
    1.1,
    2,
    [
      [26, 30],
      [32, 35],
    ],
  ],
  [0.8, 1, [[25, 33]]],
  [0.35, 0, [[26, 36]]],
];
/** Xoay thiên bàn: cỡ cầu, độ cao, góc quay, quầng, số sao đã nối, tia sao */
const THIEN_BAN = [
  null,
  [5, 0, 50, 0, 1, []],
  [5.2, -1, 85, 1, 2, [[3, 14]]],
  [
    5.2,
    -2,
    120,
    1,
    3,
    [
      [2, 12],
      [12, 12],
    ],
  ],
  [
    5.4,
    -3,
    155,
    2,
    4,
    [
      [4, 9],
      [13, 14],
      [8, 10],
    ],
  ],
  [
    5.4,
    -3,
    190,
    2,
    4,
    [
      [2, 13],
      [11, 10],
    ],
  ],
  [5.4, -2, 225, 1, 4, [[5, 12]]],
  [5, -1, 260, 0, 2, []],
];
/** Đếm thẻ: số thẻ đang xoè, bàn tay trái cầm dao khắc, khuỷu, vụn tre */
const DEM_THE = [
  null,
  [6, null, null, []],
  [3, null, null, []],
  [1, [13, 27], [8.6, 27], []],
  [4, [15.4, 26], [9.4, 27.4], []],
  [7, [16, 25], [10, 27.4], [[23, 24]]],
  [
    9,
    [16.6, 24.4],
    [10.4, 27.4],
    [
      [22, 23],
      [24, 26],
    ],
  ],
  [9, [13, 27.4], [8.8, 27.4], [[23, 28]]],
];

export const NPC_DONG_TAC_BEN_DO = {
  lao_do: {
    ma: "NPC-37-DT",
    ten: "Lão Đò Bến Vong Xuyên",
    // ô rộng thêm mười cột bên phải cho mái chèo và vòng sóng
    co: [46, 42],
    goc: [0, 0],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Khua chèo",
      ms: 160,
      khung(f) {
        if (!KHUA[f]) return {};
        const [nga, dy, song, giot] = KHUA[f];
        return {
          dau: [f >= 3 && f <= 5 ? 1 : 0, f === 4 ? 1 : 0],
          nham: f === 7,
          rieng: { nga, dy, song, giot },
        };
      },
    },
  },
  minh_do: {
    ma: "NPC-38-DT",
    ten: "Tăng nhân Minh Độ",
    // ô cao thêm bốn hàng trên cho tích trượng nhấc lên, rộng thêm hai cột phải cho vòng rung ở chân trượng
    co: [38, 46],
    goc: [0, 4],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Lần chuỗi đếm triều",
      ms: 200,
      khung: (f) => ({
        dau: [0, f >= 2 && f <= 6 ? 1 : 0],
        tayT: [0, f % 2 ? -1 : 0],
        nham: f >= 2 && f <= 6,
        // cứ bốn hạt thì gõ trượng một lần
        rieng: {
          hat: f,
          nhac: [0, -1, -3, -4, 0, 0, 0, 0][f],
          rung: [0, 0, 1, 1, -2, 1, -1, 0][f],
          ngan: [[], [], [], [], [[3, 230]], [[5, 180]], [[7, 110]], []][f],
        },
      }),
    },
  },
  ong_chai_trieu_khu: {
    ma: "NPC-39-DT",
    ten: "Ông chài Lý Triều Sinh",
    tho: (f) => ({ tayP: [0, 0], rieng: { moi: 34 + TAY[f] } }),
    nghe: {
      ten: "Giật câu",
      ms: 150,
      khung(f) {
        if (!GIAT_CAU[f]) return {};
        const [cong, moi, ca, lac, song, nuoc] = GIAT_CAU[f];
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, 0],
          tayP: [0, f >= 4 && f <= 6 ? -1 : 0],
          nham: f === 7,
          rieng: { cong, moi, ca, lac, song, nuoc },
        };
      },
    },
  },
  quy_tram: {
    ma: "NPC-40-DT",
    ten: "Lão Quy tộc Quy Trầm",
    tho: (f) => ({ tayP: [0, 0], rieng: { may: TAY[f] } }),
    nghe: {
      ten: "Đọc mảnh bia",
      ms: 220,
      khung: (f) => ({
        dau: [f >= 2 && f <= 6 ? -1 : 0, f >= 2 && f <= 6 ? 1 : 0],
        nham: f === 7,
        rieng: {
          bia: [0, -1, -2, -2, -2, -2, -2, -1][f],
          sang: [0, 0, 1, 2, 3, 4, 4, 0][f],
          may: [0, 0, 0, 1, 1, 0, 1, 0][f],
        },
      }),
    },
  },
  nguoi_giu_den_ben: {
    ma: "NPC-41-DT",
    ten: "Người giữ đèn Tào Đăng",
    // rộng thêm bốn cột phải: quầng đèn lúc lửa bùng (#3924)
    co: [40, 42],
    tho: (f) => ({ rieng: { lua: 1 + 0.08 * Math.abs(LUA[f]), lay: LUA[f] } }),
    nghe: {
      ten: "Rót dầu đèn",
      ms: 170,
      khung(f) {
        if (!ROT_DAU[f]) return {};
        const [tay, khuyu, goc, dong, lua, lay] = ROT_DAU[f];
        return {
          dau: [f >= 3 && f <= 5 ? 1 : 0, 0],
          bo: ["tayT"],
          nham: f === 7,
          rieng: { tay, khuyu, goc, dau: dong, lua, lay },
        };
      },
    },
  },
  tho_ren_ben_cuoi: {
    ma: "NPC-42-DT",
    ten: "Thợ rèn Bến Cuối Băng Lão Thiết",
    // như thợ rèn khác: ô thêm bên phải cho đe, thêm sáu hàng trên cho búa giơ cao
    co: [54, 48],
    goc: [1, 6],
    tho: (f) => ({ sau: (s) => deBang(s, 1 + 0.12 * LUA[f], 0) }),
    nghe: {
      ten: "Rèn trên đe băng",
      ms: 130,
      khung(f) {
        const [tay, khuyu, goc, vang] = REN_BANG[f] ?? [];
        const sau = (s) => deBang(s, f === 4 || f === 6 ? 1.5 : 1, vang ?? 0);
        if (!tay) return { sau };
        return {
          dau: [f === 4 || f === 6 ? 1 : 0, f === 4 || f === 6 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 7,
          sau,
          rieng: { tay, khuyu, goc },
        };
      },
    },
  },
  lao_do_ben_cuoi: {
    ma: "NPC-43-DT",
    ten: "Lão Đò Bến Cuối",
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Hất nón nhìn cửa trời",
      ms: 190,
      khung(f) {
        if (!NHIN_CUA[f]) return {};
        const [tay, khuyu, hat, cuc, tuyet] = NHIN_CUA[f];
        return {
          bo: ["tayT"],
          nham: f === 7,
          rieng: { tay, khuyu, hat, cuc, tuyet },
        };
      },
    },
  },
  ninh_tam_sinh: {
    ma: "NPC-44-DT",
    ten: "Nữ tu hồn chưa tan Ninh Tam Sinh",
    tho: (f) => ({ rieng: { khoi: [0, 0, 1, 1, 2, 2, 1, 1][f] } }),
    nghe: {
      ten: "Thắp đèn đợi người",
      ms: 190,
      khung(f) {
        if (!THAP_DEN[f]) return {};
        const [lua, khoi, canh] = THAP_DEN[f];
        const nhin = f >= 2 && f <= 6;
        return {
          dau: [nhin ? -1 : 0, f >= 3 && f <= 5 ? 1 : 0],
          tayT: [0, nhin ? -1 : 0],
          nham: f === 5,
          rieng: { lua, khoi, canh },
        };
      },
    },
  },
  phong_chu_tam_thien: {
    ma: "NPC-45-DT",
    ten: "Phong chủ Tầm Thiên Hội",
    tho: (f) => ({ rieng: { noi: -TAY[f], pha: 20 } }),
    nghe: {
      ten: "Xoay thiên bàn",
      ms: 160,
      khung(f) {
        if (!THIEN_BAN[f]) return {};
        const [r, noi, pha, quang, sao, tia] = THIEN_BAN[f];
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, 0],
          tayT: [0, f >= 3 && f <= 5 ? -1 : 0],
          nham: f === 7,
          rieng: { r, noi, pha, quang, sao, tia },
        };
      },
    },
  },
  nguoi_dem_nam: {
    ma: "NPC-46-DT",
    ten: "Người đếm năm",
    nghe: {
      ten: "Đếm thẻ khắc vạch",
      ms: 170,
      khung(f) {
        if (!DEM_THE[f]) return {};
        const [mo, tay, khuyu, vun] = DEM_THE[f];
        return {
          dau: [f >= 3 && f <= 6 ? 1 : 0, f >= 4 && f <= 6 ? 1 : 0],
          bo: tay ? ["tayT"] : [],
          nham: f === 2,
          rieng: { mo, tay, khuyu, vun },
        };
      },
    },
  },
};

/** Đe băng bên phải thợ rèn: khối băng trên đôn đá, phôi thép cháy lửa xanh cao `lua`; `vang` = kiểu mảnh băng văng (0 = không). */
function deBang(s, lua, vang) {
  s.ellipse(43.5, 38, 7, 2.4, 0x000000, 75);
  s.rect(40, 33, 8, 5, 0x5c6470);
  s.rect(40, 33, 2, 5, 0x8a94a0);
  s.rect(38, 28, 12, 5, 0x6ab4dc);
  s.rect(38, 28, 12, 1, 0xf0fcff);
  s.rect(38, 29, 5, 3, 0xb4e6fa);
  s.tri(37, 28, 37, 31, 35.4, 28.4, 0xb4e6fa);
  s.tri(39, 28, 44, 28, 41.6, 27 - 5 * lua, 0x3a9cf0);
  s.tri(43, 28, 48.4, 28, 46, 27 - 4 * lua, 0x3a9cf0);
  s.tri(40.6, 28, 47, 28, 43.6, 26.6 - 3 * lua, 0xa8f0ff);
  s.rect(40, 27, 8, 1, 0xeafcff);
  const M = [
    [],
    [
      [38, 22],
      [49, 21],
      [43, 17],
    ],
    [
      [36, 19],
      [48, 17],
      [43, 13],
    ],
    [
      [37, 23],
      [50, 23],
      [46, 16],
      [40, 16],
    ],
  ];
  for (const [x, y] of M[vang]) {
    s.rect(x, y, 1, 2, 0xeafcff);
    s.set(x + 1, y, 0x6ab4dc);
  }
}
