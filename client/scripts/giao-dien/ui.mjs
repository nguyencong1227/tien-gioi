// HÌNH GIAO DIỆN TỰ LÀM (lô 4 của 137 mã GIU, mục 89, #2381): phần `?gd=tulam` (CSS) CHƯA phủ. UI-05 con trỏ chuột, UI-09 huy hiệu trạng thái.
// ĐÃ DUYỆT (người dùng tick T 25/12, mục 102.2, #2840): `gen-ui.mjs` vẫn chỉ ghi ra trang duyệt; `gen-assets.mjs` gọi `veDaiHuyHieu` để sinh dải huy hiệu của game.
import { mix, Ve } from "../so-sanh-opus/ve.mjs";

export const UI_NGAY = "2026-12-23";

// ===== UI-05: con trỏ =====
export const CON_TRO = { w: 32, h: 32, diem: [1, 1] };
/** Ba trạng thái; `cursor` là giá trị CSS mà khung đó thay. Điểm nóng (`CON_TRO.diem`) trùng mũi kiếm ở CẢ ba. */
export const KHUNG_CON_TRO = ["default", "pointer", "not-allowed"];

/** Kiếm ngọc chéo, mũi chỉ lên-trái. `kieu`: thường (thép lam) / bấm được (rực vàng, tua dài) / không được (xỉn, vòng cấm đỏ). */
export function veConTro(kieu) {
  const v = new Ve(CON_TRO.w, CON_TRO.h);
  const tat = kieu === "not-allowed";
  const sang = kieu === "pointer";
  const L = tat
    ? [0x5a5a62, 0x8a8a92, 0xb4b4ba]
    : sang
      ? [0xc88a28, 0xffd868, 0xfffbe0]
      : [0x6c94b8, 0xb4d4ea, 0xffffff];
  const V = tat ? [0x4a4640, 0x7a7466] : [0x9a6420, 0xf0c050];
  const N = tat ? 0x6a7a72 : 0x3cc898; // ngọc ở đốc
  // lưỡi: từ mũi (1,1) xuống (18,18), nở dần tới nửa rộng ~2,2; sống giữa sáng, nửa trên-phải sáng, nửa dưới-trái tối
  for (let y = 0; y < 22; y++)
    for (let x = 0; x < 22; x++) {
      const doc = (x + y) / 2 - 1; // dọc lưỡi
      const ngang = (x - y) / 2; // + = phía trên-phải
      if (doc < 0 || doc > 16.5 || Math.abs(ngang) > Math.min(2, 0.1 + doc * 0.34)) continue;
      v.px(x, y, Math.abs(ngang) < 0.4 ? L[1] : ngang > 0 ? L[2] : L[0]);
    }
  // đốc ngang vuông góc với lưỡi, đầu cong về phía lưỡi, viên ngọc giữa
  for (let k = -5; k <= 5; k++) {
    const cong = Math.abs(k) > 3 ? -1 : 0;
    v.px(18 + k + cong, 18 - k + cong, k > 0 ? V[1] : V[0]);
    v.px(19 + k + cong, 18 - k + cong, V[1]);
  }
  v.chunhat(18, 18, 19, 19, N);
  v.px(18, 18, mix(N, 0xffffff, 0.6));
  // chuôi quấn + núm
  for (let t = 0; t < 6; t++) {
    const c = t % 2 ? 0x7a2c24 : 0xb84a38;
    v.px(20 + t, 20 + t, tat ? 0x5a4a48 : c);
    v.px(21 + t, 20 + t, tat ? 0x7a6a66 : mix(c, 0xffffff, 0.25));
  }
  v.chunhat(26, 26, 27, 27, V[1]);
  // tua son buông từ núm (bấm được: tua bay dài hơn)
  if (!tat)
    for (let t = 0; t < (sang ? 5 : 3); t++)
      v.px(27 - (t > 1 ? 1 : 0), 28 + Math.min(t, 2), 0xe04838);
  if (tat) {
    // vòng cấm: vòng đỏ + gạch chéo ở góc dưới-trái, không đè lên mũi kiếm
    for (let y = 16; y < 31; y++)
      for (let x = 1; x < 16; x++) {
        const d = Math.hypot(x - 8, y - 23);
        const gach = Math.abs(x - 8 + (y - 23)) < 1.1 && d < 6;
        if ((d > 4.3 && d < 6.6) || gach) v.px(x, y, y < 21 ? 0xff7060 : 0xd83028);
      }
  }
  if (sang)
    // lấp lánh cạnh mũi: dấu cộng nhỏ
    for (const [x, y] of [
      [10, 3],
      [9, 3],
      [11, 3],
      [10, 2],
      [10, 4],
      [3, 11],
    ])
      v.px(x, y, 0xfff4b0);
  v.vien(0x10101c, { dam: 0.96 });
  return v.s;
}

// ===== UI-09: huy hiệu trạng thái =====
export const HUY_HIEU = { w: 20, h: 20 };
/**
 * Hình 12x12 của từng trạng thái (id theo `STATUSES` ở `shared/src/skills.ts`). Chữ số = bậc màu trong `m` (1 tối .. 4 sáng nhất).
 * Có hại / có lợi phân biệt bằng HÌNH đế (vát góc, mấu chỉ xuống / tròn, mấu chỉ lên) chứ không chỉ bằng màu.
 */
export const TRANG_THAI = [
  {
    id: "burn",
    hai: true,
    m: [0xa82818, 0xf06020, 0xffb030, 0xfff0a0],
    v: [
      ".....1......",
      ".....12.....",
      "....122..1..",
      ".1..1221.1..",
      ".11.122211..",
      ".121223221..",
      ".122233222..",
      "1223233322.1",
      "122334433221",
      "122344443221",
      ".1223443221.",
      "..11222211..",
    ],
  },
  {
    id: "poison",
    hai: true,
    m: [0x2c5a1c, 0x5a9c2c, 0x9cdc48, 0xe8ffb0],
    v: [
      "....3.......",
      "..3....2....",
      "......232...",
      "...2...2....",
      "..222222222.",
      "...1....1...",
      "...1.33.1...",
      "..13333331..",
      ".1223333221.",
      ".1242222221.",
      ".1222222221.",
      "..11111111..",
    ],
  },
  {
    id: "bleed",
    hai: true,
    m: [0x7a1018, 0xc82028, 0xf05048, 0xffc0b0],
    v: [
      ".....2......",
      ".....2......",
      "....232.....",
      "....232.....",
      "...22322....",
      "..2243222...",
      "..2432222.1.",
      ".224322221..",
      ".222222221.2",
      ".122222211.2",
      "..1222211.22",
      "...11111..12",
    ],
  },
  {
    id: "chill",
    hai: true,
    m: [0x3a6aa8, 0x70b0e8, 0xb8e4ff, 0xffffff],
    v: [
      ".....33.....",
      "...3.33.3...",
      "....3333....",
      ".33..33..33.",
      "..33.44.33..",
      "3..344443..3",
      "3..344443..3",
      "..33.44.33..",
      ".33..33..33.",
      "....3333....",
      "...3.33.3...",
      ".....33.....",
    ],
  },
  {
    id: "sunder",
    hai: true,
    m: [0x4a4a56, 0x8a8a9a, 0xc8c8d4, 0xffffff],
    v: [
      "33333..33333",
      "322233.32221",
      "32222..22221",
      "322223.32221",
      "32222.322221",
      "322223.22221",
      ".3222.32221.",
      ".32223.2221.",
      "..322.3221..",
      "...323.21...",
      "....3.21....",
      "......1.....",
    ],
  },
  {
    id: "stun",
    hai: true,
    m: [0x9a6a10, 0xe8b020, 0xffe060, 0xffffd8],
    v: [
      "......3.....",
      ".....343....",
      "...3344433..",
      "....34443...",
      "....34443...",
      "....33.33...",
      ".2.......2..",
      "232.....232.",
      "23432..23432",
      ".232....232.",
      ".2.2....2.2.",
      "............",
    ],
  },
  {
    id: "weaken",
    hai: true,
    m: [0x5a3a78, 0x9068b8, 0xc8a0e8, 0xf4e0ff],
    v: [
      "............",
      ".33......33.",
      ".332....332.",
      "..332..332..",
      "...332332...",
      "....3322....",
      ".33..32..33.",
      ".332....332.",
      "..332..332..",
      "...332332...",
      "....3322....",
      ".....32.....",
    ],
  },
  {
    id: "shield",
    hai: false,
    m: [0x2a5a9a, 0x4c94d8, 0x98d4ff, 0xffffff],
    v: [
      ".....33.....",
      "..33322333..",
      ".3332222221.",
      ".3222332221.",
      ".3223443221.",
      ".3234444321.",
      ".3234444321.",
      ".3223443221.",
      "..32233221..",
      "..32222221..",
      "...322221...",
      ".....11.....",
    ],
  },
  {
    id: "haste",
    hai: false,
    m: [0x1c7a6a, 0x30b898, 0x80f0d0, 0xf0fffa],
    v: [
      "............",
      "33...33.....",
      ".332..332...",
      "..332..332..",
      "...332..332.",
      "....342..342",
      "....342..342",
      "...332..332.",
      "..332..332..",
      ".332..332...",
      "33...33.....",
      "............",
    ],
  },
  {
    id: "regen",
    hai: false,
    m: [0x2a7a30, 0x4cb850, 0xa0f090, 0xffffff],
    v: [
      "....3333....",
      "....3442....",
      "....3442....",
      "....3442....",
      "333334423333",
      "344444444442",
      "344444444442",
      "322223442221",
      "....3442....",
      "....3442....",
      "....3442....",
      "....2221....",
    ],
  },
  {
    id: "dao_ho",
    hai: false,
    m: [0x8a4a70, 0xe080a8, 0xffc0d8, 0xffe890],
    v: [
      "............",
      ".....33.....",
      "....3223....",
      ".3..3223..3.",
      ".33.3223.33.",
      ".323.22.323.",
      "3.32.44.23.3",
      "33.324423.33",
      "3223.44.3223",
      ".3223223223.",
      "..11222211..",
      "............",
    ],
  },
  {
    id: "empower",
    hai: false,
    m: [0x8a4a10, 0xe89028, 0xffd060, 0xfff8d0],
    v: [
      ".....33.....",
      "....3443....",
      "...344442...",
      "..33344222..",
      ".33.3442.22.",
      ".3..3442..2.",
      "....3442....",
      "..2.3442.2..",
      "..2.3442.2..",
      "..2.3442.2..",
      "..2.2222.2..",
      "..1..11..1..",
    ],
  },
  {
    id: "cdr_phu",
    hai: false,
    m: [0x7a5a20, 0xd0a040, 0xffe8a0, 0x60d0ff],
    v: [
      ".3333333333.",
      "..2......2..",
      "..23444432..",
      "...234432...",
      "....2342....",
      ".....24.....",
      "....2.42....",
      "...2..4.2...",
      "..2..444.2..",
      "..2.444442..",
      ".3333333333.",
      ".2222222222.",
    ],
  },
  {
    id: "windup",
    hai: false,
    m: [0x7a6a48, 0xc8b484, 0xf4e6c0, 0xffffff], // trắng ngà: tách khỏi khiên xanh lam ở cỡ 20 px (góp ý B ở #2498)
    v: [
      "....2222....",
      "..22....33..",
      ".2........3.",
      ".2..222....3",
      "2..2...3...3",
      "2..2.44.3..3",
      "2..2.44.3..3",
      "2...2...3..3",
      ".2...333...3",
      ".2........3.",
      "..22....33..",
      "....2233....",
    ],
  },
  {
    // mẫu cho 9 phù hệ (`amp_*`): lá phù + hình hệ; các hệ khác đổi hình / màu trong lá sau khi được duyệt
    id: "amp_hoa",
    hai: false,
    m: [0xb03020, 0xe8c878, 0xfff0c0, 0xf06020],
    v: [
      "..22222222..",
      "..23333332..",
      "..23311332..",
      "..23333332..",
      "..23343332..",
      "..23344332..",
      "..23444332..",
      "..24414432..",
      "..24111442..",
      "..23444332..",
      "..23333332..",
      "..22222222..",
    ],
  },
  {
    // mẫu cho 9 dấu hệ (`mark_*`): vòng ấn bốn mấu + hình hệ ở giữa
    id: "mark_hoa",
    hai: true,
    m: [0x8a2818, 0xf06020, 0xffb030, 0xfff0a0],
    v: [
      ".....33.....",
      "...222222...",
      "..2......2..",
      ".2...3....2.",
      ".2...33...2.",
      "32..343.3.23",
      "32.33433..23",
      ".2.344443.2.",
      ".2..3443..2.",
      "..2......2..",
      "...222222...",
      ".....33.....",
    ],
  },
];

/** Đế 20x20: có hại = tấm vát góc viền son, mấu nhọn chỉ XUỐNG; có lợi = tấm tròn viền ngọc, mấu nhọn chỉ LÊN. */
function de(v, hai) {
  const vien = hai ? [0xf08068, 0xa83828] : [0x90e8b8, 0x2c8058];
  const nen = hai ? [0x3a161a, 0x260c12] : [0x143428, 0x0a2019];
  const trong = (x, y, co) => {
    const dx = Math.abs(x - 9.5);
    const dy = Math.abs(y - 9.5);
    return hai ? dx <= co && dy <= co && dx + dy <= co * 1.72 : Math.hypot(dx, dy) <= co + 0.75;
  };
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < 20; x++) {
      if (!trong(x, y, 8.5)) continue;
      v.px(x, y, trong(x, y, 7.5) ? nen[y < 10 ? 0 : 1] : vien[x + y < 19 ? 0 : 1]);
    }
  const y0 = hai ? 19 : 0;
  v.px(9, y0, vien[0]);
  v.px(10, y0, vien[1]);
}

// ----- Tám hệ còn lại của phù (`amp_*`) và dấu (`mark_*`): cùng khuôn với mẫu Hỏa ở trên, chỉ đổi hình + màu hệ -----
/** Chín hệ của phù / dấu, ĐÚNG thứ tự `AMP_ELEMENTS` ở `shared/src/skills.ts` (test `huy-hieu-vao-game.test.ts` canh). */
export const HE_PHU_DAU = ["kim", "moc", "thuy", "hoa", "tho", "bang", "phong", "loi", "am"];

/** Bốn bậc màu của từng hệ: tối (nét viền) / gốc / vừa / sáng. Hỏa không dùng bảng này (mẫu đã duyệt giữ nguyên). */
const MAU_HE = {
  kim: [0x4a5058, 0x9aa4b0, 0xd8dee6, 0xffffff],
  moc: [0x1c4a22, 0x3c9a3c, 0x8ad45a, 0xe4ffb4],
  thuy: [0x1c3a78, 0x2c78d0, 0x68b8f4, 0xdcf4ff],
  tho: [0x5a3c1c, 0xa87a38, 0xdcb060, 0xfff0b8],
  bang: [0x2c5878, 0x68b8dc, 0xb4ecf8, 0xffffff],
  phong: [0x2c6a68, 0x58bcae, 0xa8ecd8, 0xf4fff8],
  loi: [0x6a4a00, 0xe0b000, 0xffe040, 0xffffd0],
  am: [0x2c1848, 0x6c42a8, 0xa87ae0, 0xe8d4ff],
};

/**
 * Hình 6x6 của từng hệ: `d` nét tối, `o` thân, `h` điểm sáng, `.` trống. Mỗi hình có SILHOUETTE khác nhau (kiếm, lá, giọt, núi, tuyết, gió, sét, trăng)
 * để người mù màu vẫn tách được, không chỉ dựa vào màu.
 */
const HINH_HE = {
  kim: ["....hd", "...hod", "..hod.", ".dod..", "dddd..", "d.d..."],
  moc: [".....d", "...ddo", "..dhoo", ".dhood", "dood..", "dd...."],
  thuy: ["..dd..", "..hd..", ".dhod.", "dhoood", "dooood", ".dddd."],
  tho: ["..hd..", ".hood.", ".hoood", "hooood", "dooood", "dddddd"],
  bang: [".o..o.", "..oo..", "oohhoo", "oohhoo", "..oo..", ".o..o."],
  phong: [".hhhd.", "h....d", ".hhood", "...d.o", "hhhd.o", ".dd.d."],
  loi: ["...hhd", "..hhd.", ".hhhhd", "..ood.", ".od...", "od...."],
  am: ["..hhd.", ".hood.", "ho....", "ho....", ".hood.", "..ood."],
};

/** Khung 12x12 của phù một hệ: lá phù (viền vàng, giấy ngà) + hình hệ ở giữa. Chữ số: 1 tối, 2 viền lá, 3 giấy, 4 gốc, 5 vừa. */
function phuHe(he) {
  const [toi, goc, vua] = MAU_HE[he];
  const giay = "..23333332..";
  const chuyen = { ".": "3", d: "1", o: "4", h: "5" };
  return {
    id: `amp_${he}`,
    hai: false,
    m: [toi, 0xe8c878, 0xfff0c0, goc, vua],
    v: [
      "..22222222..",
      giay,
      giay,
      ...HINH_HE[he].map((h) => `..2${[...h].map((c) => chuyen[c]).join("")}2..`),
      giay,
      giay,
      "..22222222..",
    ],
  };
}

/** Khung 12x12 của dấu một hệ: vòng ấn bốn mấu + hình hệ ở giữa. Chữ số: 1 tối, 2 vòng, 3 thân, 4 sáng. */
function dauHe(he) {
  const [toi, goc, vua, sang] = MAU_HE[he];
  const chuyen = { ".": ".", d: "2", o: "3", h: "4" };
  const hinh = HINH_HE[he].map((h) => [...h].map((c) => chuyen[c]));
  const ngoai = [
    ".....33.....",
    "...222222...",
    "..2......2..",
    ".2........2.",
    ".2........2.",
    "32........23",
    "32........23",
    ".2........2.",
    ".2........2.",
    "..2......2..",
    "...222222...",
    ".....33.....",
  ].map((h) => [...h]);
  hinh.forEach((hang, y) => hang.forEach((c, x) => (ngoai[y + 3][x + 3] = c)));
  return { id: `mark_${he}`, hai: true, m: [toi, goc, vua, sang], v: ngoai.map((h) => h.join("")) };
}

/** 16 khung của tám hệ ngoài Hỏa (phù + dấu). Hỏa dùng mẫu đã duyệt trong `TRANG_THAI`. */
export const TRANG_THAI_HE = HE_PHU_DAU.filter((he) => he !== "hoa").flatMap((he) => [
  phuHe(he),
  dauHe(he),
]);

/**
 * THỨ TỰ các khung trên dải huy hiệu của game (`assets/status/huy-hieu.png` của game, 20 px một khung, xếp ngang): ĐÚNG thứ tự mảng `STATUSES`
 * ở `shared/src/skills.ts`, nên client tra chỉ số bằng chính `STATUSES` (test `huy-hieu-vao-game.test.ts` canh khớp).
 */
export const HUY_HIEU_THU_TU = [
  "burn",
  "poison",
  "bleed",
  "chill",
  "sunder",
  "stun",
  "shield",
  "haste",
  "regen",
  "dao_ho",
  ...HE_PHU_DAU.map((he) => `amp_${he}`),
  "cdr_phu",
  "empower",
  "weaken",
  ...HE_PHU_DAU.map((he) => `mark_${he}`),
  "windup",
];

/** Dải ngang mọi huy hiệu của game (`HUY_HIEU_THU_TU.length` khung 20x20). */
export function veDaiHuyHieu() {
  const dai = new Ve(HUY_HIEU.w * HUY_HIEU_THU_TU.length, HUY_HIEU.h);
  HUY_HIEU_THU_TU.forEach((id, i) => dai.s.blit(veHuyHieu(id), i * HUY_HIEU.w, 0));
  return dai.s;
}

export function veHuyHieu(id) {
  const t = TRANG_THAI.find((x) => x.id === id) ?? TRANG_THAI_HE.find((x) => x.id === id);
  if (!t) throw new Error(`veHuyHieu: không có trạng thái '${id}'`);
  const v = new Ve(HUY_HIEU.w, HUY_HIEU.h);
  de(v, t.hai);
  t.v.forEach((hang, y) =>
    [...hang].forEach((c, x) => {
      if (c !== ".") v.px(x + 4, y + 4, t.m[Number(c) - 1]);
    }),
  );
  return v.s;
}

/** Mã trang duyệt -> các khung + chú thích. */
export const UI_TU_LAM = {
  "UI-05": {
    khung: () => KHUNG_CON_TRO.map(veConTro),
    chu_thich:
      "con trỏ kiếm ngọc 32x32 (chỉ máy tính có chuột), điểm bấm ở mũi kiếm: thường (thép lam) / bấm được (rực vàng) / không được (xỉn + vòng cấm đỏ)",
  },
  "UI-09": {
    khung: () => TRANG_THAI.map((t) => veHuyHieu(t.id)),
    chu_thich:
      "huy hiệu 20x20 đứng cạnh tên + số giây: đế vát son = có hại, đế tròn ngọc = có lợi; 14 trạng thái + mẫu phù hệ và dấu hệ (Hỏa)",
  },
};
