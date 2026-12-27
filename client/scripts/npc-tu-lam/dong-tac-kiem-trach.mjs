// Động tác của NPC-47..57 (#2902 lô 3), CHỜ DUYỆT, chưa vào game. Tệp này chỉ có DỮ LIỆU tư thế; nét vẽ theo tư thế ở `kiem-trach.mjs`.
// Quy ước `P` như `dong-tac-npc.mjs`. Khung 0 của cả hai động tác là hình một khung nên nối vào nhau không giật.

const TAY = [0, 0, 0, 0, 1, 1, 1, 0];
const LUA = [0, 0.8, -0.6, 0.4, 1, -0.4, 0.6, -0.8];

/** Hơ túi độc ba lượt: hạ kìm bao nhiêu, đã xong mấy lượt, lửa cao thêm, số cụm hơi độc */
const HO_NANG = [
  null,
  [5, 0, 1.6, 0],
  [-1, 1, 0.4, 2],
  [5, 1, 2, 1],
  [-1, 2, 0.4, 2],
  [5, 2, 2.4, 1],
  [-2, 3, 0.6, 1],
  [-1, 3, 0, 0],
];
/** Tôi kiếm: kiếm hạ, màu đầu gãy (0 nung vàng, 1 nung trắng, 2 nguội xanh, 3 còn đỏ), cụm hơi nước [x, y, r] */
const TOI_KIEM = [
  null,
  [-3, 1, []],
  [-6, 1, []],
  [
    3,
    1,
    [
      [27, 29, 2],
      [33, 29, 2],
    ],
  ],
  [
    5,
    2,
    [
      [26, 26, 3],
      [32, 24, 3.4],
      [29, 20, 2.4],
    ],
  ],
  [
    4,
    2,
    [
      [25, 21, 3.4],
      [32, 18, 4],
      [28, 14, 3],
    ],
  ],
  [
    -5,
    2,
    [
      [27, 13, 3],
      [32, 10, 3.4],
    ],
  ],
  [-2, 3, [[31, 5, 2.4]]],
];
/** Nâng kiếm chào: [x, y chắn tay, góc lưỡi], chỗ vệt sáng dọc lưỡi */
const CHAO_KIEM = [
  null,
  [[20, 21, 72]],
  [[23, 24, 0]],
  [[24.6, 24, -56]],
  [[25, 23, -84], 1],
  [[25, 23, -84], 10],
  [[24.6, 24, -40]],
  [[21, 22, 50]],
];
/** Ghép kiếm: khe hở, độ sáng mối ghép, rung dọc */
const GHEP = [
  null,
  [4, 0, 0],
  [1.6, 0, -1],
  [0, 1, -1],
  [0, 3, -2],
  [0, 2, -1],
  [2, 0, -1],
  [5, 0, 0],
];
/** Quét sân: góc cán chổi, hạt cát, số hàng vạch trên bia hiện sáng */
const QUET = [
  null,
  [84, [[33, 33]], 0],
  [
    98,
    [
      [20, 35],
      [18, 33],
    ],
    0,
  ],
  [
    112,
    [
      [13, 35],
      [11, 32],
      [15, 30],
    ],
    1,
  ],
  [
    122,
    [
      [10, 33],
      [8, 30],
      [12, 28],
    ],
    3,
  ],
  [118, [[6, 28]], 4],
  [106, [], 2],
  [92, [], 0],
];
/** Điểm danh: số lệnh đã gọi, lệnh thứ sáu báo thiếu, bàn tay phải, khuỷu, lệnh bài lắc */
const DIEM_DANH = [
  null,
  [1, 0, [6.4, 25], [21, 28], 0],
  [2, 0, [10.4, 25], [22, 28], 0],
  [3, 0, [14.4, 25], [24, 28], 0],
  [4, 0, [6.4, 32], [20, 32], 0],
  [5, 0, [10.4, 32], [22, 32], 0],
  [5, 1, [15.4, 32], [24, 31], 0],
  [5, 1, null, null, 1],
];
/** Phất cờ: [x, y, góc cán, gió], khuỷu, vệt cát tím */
const PHAT_CO = [
  null,
  [[29, 24, -80, 7], [29, 26], [[38, 30]]],
  [
    [30, 20, -66, 9],
    [30, 24],
    [
      [36, 26],
      [40, 33],
    ],
  ],
  [
    [28, 17, -100, 11],
    [30, 21.6],
    [
      [33, 28],
      [38, 22],
      [37, 34],
    ],
  ],
  [
    [27.4, 17, -112, -11],
    [29, 21],
    [
      [30, 30],
      [36, 24],
      [33, 35],
    ],
  ],
  [
    [28.4, 17, -94, -8],
    [30, 21.6],
    [
      [32, 27],
      [38, 31],
    ],
  ],
  [[30, 20, -66, 8], [30, 24], [[37, 28]]],
  [[29, 24, -80, 5], [29, 26], []],
];
/** Hồn Hoàng nhập: cánh xoè, mắt (0 thường, 1 vàng, 2 vàng loé), nhắm */
const NHAP_HON = [
  null,
  [0, 0, true],
  [0.35, 0, true],
  [0.7, 1, false],
  [1, 2, false],
  [0.9, 2, false],
  [0.5, 1, false],
  [0.2, 0, true],
];
/** Đào cát: [x, y, góc xẻng], hai khuỷu, đống cát cao thêm, cát văng */
const DAO = [
  null,
  [
    [25, 21, 66],
    [
      [15, 27],
      [29, 24],
    ],
    0,
    [],
  ],
  [
    [24, 25, 62],
    [
      [15, 29],
      [29, 27],
    ],
    0,
    [[33, 32]],
  ],
  [
    [23, 25, 44],
    [
      [15, 29],
      [29, 27],
    ],
    1,
    [
      [34, 31],
      [35, 28],
    ],
  ],
  [
    [22, 24, 14],
    [
      [15, 28],
      [28, 27],
    ],
    1,
    [
      [35, 22],
      [37, 19],
      [36, 26],
    ],
  ],
  [
    [22, 23, -12],
    [
      [15, 27],
      [28, 26],
    ],
    2,
    [
      [36, 12],
      [39, 14],
      [40, 19],
      [37, 9],
    ],
  ],
  [
    [23, 23, 20],
    [
      [15, 27],
      [29, 26],
    ],
    2,
    [
      [40, 25],
      [38, 21],
      [41, 30],
    ],
  ],
  [
    [25, 23, 60],
    [
      [15, 28],
      [29, 25],
    ],
    1,
    [
      [39, 35],
      [37, 34],
    ],
  ],
];
/** Dốc bầu: [x, y, góc miệng], khuỷu, giọt nước, đầu ngẩng */
const DOC_BAU = [
  null,
  [[30, 25, -100], [29, 27], null, 0],
  [[30, 17, -130], [31, 23], null, 0],
  [[28, 9, 170], [31, 18], null, 1],
  [[28, 8, 156], [31, 17], [21, 11], 1],
  [[27, 8, 148], [31, 17], [20, 14], 1],
  [[29, 12, 180], [31, 20], null, 0],
  [[30, 22, -110], [30, 25], null, 0],
];
/** Đuôi khắc bia: hai điểm uốn, chóp đuôi, hướng gai, số hàng vạch sáng, tia đá */
const KHAC_BIA = [
  null,
  [[32, 12], [36, 2], [30, 6], 120, 0, []],
  [[30, 6], [42, 2], [36, 12], 118, 0, []],
  [
    [30, 4],
    [44, 6],
    [33, 21],
    110,
    1,
    [
      [35, 24],
      [36, 28],
    ],
  ],
  [
    [30, 5],
    [44, 8],
    [33, 24],
    110,
    2,
    [
      [36, 29],
      [34, 34],
    ],
  ],
  [
    [30, 6],
    [44, 10],
    [33, 27],
    110,
    3,
    [
      [36, 32],
      [35, 36],
      [37, 28],
    ],
  ],
  [[30, 6], [42, 4], [36, 13], 120, 3, []],
  [[32, 14], [36, 3], [30, 6.4], 134, 1, []],
];

export const NPC_DONG_TAC_KIEM_TRACH = {
  tho_ren_vong_quan: {
    ma: "NPC-47-DT",
    ten: "Thợ rèn Vọng Quan Sa Lão Thiết",
    tho: (f) => ({ rieng: { lua: 0.7 * LUA[f] } }),
    nghe: {
      ten: "Hơ túi độc ba lượt lửa",
      ms: 190,
      khung(f) {
        if (!HO_NANG[f]) return {};
        const [ha, luot, lua, khoi] = HO_NANG[f];
        return {
          dau: [f % 2 ? 1 : 0, ha > 3 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 7,
          rieng: { tay: true, ha, luot, lua, khoi },
        };
      },
    },
  },
  tho_ren_tieu_phong_quan: {
    ma: "NPC-48-DT",
    ten: "Thợ rèn Tiểu Phong Quan Đoạn Lão Thiết",
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Tôi kiếm gãy",
      ms: 170,
      khung(f) {
        if (!TOI_KIEM[f]) return {};
        const [ha, mau, hoi] = TOI_KIEM[f];
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, f === 3 || f === 4 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 4,
          rieng: { tay: true, ha, mau, hoi },
        };
      },
    },
  },
  quan_thu_tieu_phong: {
    ma: "NPC-49-DT",
    ten: "Quan thủ ải Tiểu Phong Chu Kiếm",
    // ô rộng thêm mười cột bên phải, thêm hai hàng trên cho lưỡi kiếm giơ
    co: [48, 46],
    goc: [1, 4],
    nghe: {
      ten: "Nâng kiếm chào",
      ms: 150,
      khung(f) {
        if (!CHAO_KIEM[f]) return {};
        const [kiem, vet] = CHAO_KIEM[f];
        return {
          dau: [0, f === 4 || f === 5 ? 1 : 0],
          bo: ["tayT", "tayP"],
          nham: f === 5,
          rieng: { kiem, vet },
        };
      },
    },
  },
  kiem_nhan_gia: {
    ma: "NPC-50-DT",
    ten: "Kiếm nô già Mạc Quy",
    tho: (f) => ({ tayT: [0, 0], tayP: [0, 0], rieng: { ray: TAY[f] } }),
    nghe: {
      ten: "Ghép mảnh kiếm",
      ms: 180,
      khung(f) {
        if (!GHEP[f]) return {};
        const [ho, sang, ray] = GHEP[f];
        return {
          dau: [0, f >= 2 && f <= 5 ? 1 : 0],
          nham: f === 5,
          rieng: { ho, sang, ray },
        };
      },
    },
  },
  sa_di_giu_bia: {
    ma: "NPC-51-DT",
    ten: "Sa di giữ bia Vô Ngôn",
    nghe: {
      ten: "Quét cát trước bia",
      ms: 160,
      khung(f) {
        if (!QUET[f]) return {};
        const [goc, cat, net] = QUET[f];
        // quét lộ nét khắc thì liếc sang bia rồi nhắm mắt lại: quét mà đừng đọc
        return {
          dau: [f >= 3 && f <= 5 ? -1 : 0, f === 4 ? 1 : 0],
          nham: f === 5 || f === 6,
          rieng: { goc, cat, net },
        };
      },
    },
  },
  doi_truong_tuan_tieu_phong: {
    ma: "NPC-52-DT",
    ten: "Đội trưởng tuần ải Hạ Tòng",
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Điểm danh thiếu một",
      ms: 210,
      khung(f) {
        if (!DIEM_DANH[f]) return {};
        const [sang, thieu, tay, khuyu, lac] = DIEM_DANH[f];
        return {
          dau: [tay ? -1 : 0, f >= 4 ? 1 : 0],
          bo: tay ? ["tayP"] : [],
          nham: f === 7,
          rieng: { sang, thieu, tay, khuyu, lac },
        };
      },
    },
  },
  quan_uy_vong_quan: {
    ma: "NPC-53-DT",
    ten: "Quan úy ải Vọng Quan Phương Hộ",
    // ô rộng thêm bên phải, cao thêm tám hàng cho cờ hiệu phất
    co: [50, 50],
    goc: [1, 8],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Phất cờ báo cát độc",
      ms: 150,
      khung(f) {
        if (!PHAT_CO[f]) return {};
        const [co, khuyu, cat] = PHAT_CO[f];
        return {
          dau: [f >= 3 && f <= 5 ? 1 : 0, 0],
          bo: ["tayP"],
          nham: f === 7,
          rieng: { co, khuyu, cat },
        };
      },
    },
  },
  bang_that: {
    ma: "NPC-54-DT",
    ten: "Thiếu chủ Bằng tộc Bằng Thất",
    // ô rộng thêm hai bên và phía trên cho bóng cánh
    co: [64, 48],
    goc: [14, 6],
    // cung chống đất nên tay trái đứng yên
    tho: () => ({ tayT: [0, 0] }),
    nghe: {
      ten: "Hồn Hoàng nhập",
      ms: 200,
      khung(f) {
        if (!NHAP_HON[f]) return {};
        const [canh, mat, nham] = NHAP_HON[f];
        return {
          dau: [0, f <= 2 || f === 7 ? 1 : 0],
          tayP: [0, f >= 3 && f <= 5 ? -1 : 0],
          nham,
          rieng: { canh, mat },
        };
      },
    },
  },
  tho_mo_ho_tam_chi: {
    ma: "NPC-55-DT",
    ten: "Kẻ trộm mộ Hồ Tam Chỉ",
    // ô rộng thêm bên phải cho xẻng hất cát
    co: [46, 42],
    goc: [0, 0],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Đào cát tìm bia",
      ms: 150,
      khung(f) {
        if (!DAO[f]) return {};
        const [xeng, khuyu, dong, cat] = DAO[f];
        return {
          dau: [f >= 2 && f <= 6 ? 1 : 0, f === 2 || f === 3 ? 1 : 0],
          bo: ["tayT", "tayP"],
          nham: f === 3,
          rieng: { xeng, khuyu, dong, cat },
        };
      },
    },
  },
  lai_buon_vong_quan: {
    ma: "NPC-56-DT",
    ten: "Lái buôn cạn nước Mạc Thanh",
    nghe: {
      ten: "Dốc bầu nước cạn",
      ms: 190,
      khung(f) {
        if (!DOC_BAU[f]) return {};
        const [bau, khuyu, giot, ngua] = DOC_BAU[f];
        return {
          dau: [ngua, f === 7 ? 1 : 0],
          bo: ["tayP"],
          nham: f === 5 || f === 6,
          rieng: { bau, khuyu, giot },
        };
      },
    },
  },
  thu_bia_hat: {
    ma: "NPC-57-DT",
    ten: "Lão giữ bia Hạt tộc Thạch Thủ",
    // ô rộng thêm mười hai cột bên phải cho đuôi vươn ra
    co: [48, 44],
    goc: [0, 2],
    tho: () => ({ tayP: [0, 0] }),
    nghe: {
      ten: "Đuôi khắc bia",
      ms: 170,
      khung(f) {
        if (!KHAC_BIA[f]) return {};
        const [b, c, d, gai, net, tia] = KHAC_BIA[f];
        return {
          dau: [f >= 2 && f <= 6 ? 1 : 0, f >= 3 && f <= 5 ? 1 : 0],
          nham: f === 7,
          rieng: { duoi: [[24, 21], b, c, d], gai, net, tia },
        };
      },
    },
  },
};
