// Lô ngoại hình ba mươi ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 149-152, mặt 147-150, phụ kiện 131-134, ngoại hình vũ khí 136-139. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-31.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";
import { satMat } from "./lo-32.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const DIA_CAU = [
  "......sssss......",
  "....ssggssSSg....",
  "...sggggssSSSg...",
  "..ssgggsssgSSSg..",
  "..sssggssgggSSg..",
  "..ssssgssggSSSg..",
  "..sssssssgSSSSg..",
  "...sssssssSSSg...",
  "....ssssSSSgg....",
  "......ggggg......",
  ".....GGGGGGG.....",
  "....hhhhhhhhh....",
];
const HUONG_DUONG = [
  "....g..ggg..g....",
  "....gggGgGggg....",
  "...ggGkkkkkGgg...",
  "..ggGkkGkGkkGgg..",
  "...gGkGkGkGkGg...",
  "..ggGkkGkGkkGgg..",
  "...ggGkkkkkGgg...",
  ".ss.gggGgGggg.SS.",
  ".ssssg.ggg.gSSSS.",
  "...ssshhhhhSSS...",
  "....hhhhhhhhh....",
];
// nhìn sau lưng: đài hoa vàng, không thấy nhuỵ
const HUONG_DUONG_SAU = [
  "....g..ggg..g....",
  "....gggGgGggg....",
  "...ggGGGGGGGgg...",
  "..ggGGGGGGGGGgg..",
  "...gGGGGGGGGGg...",
  "..ggGGGGGGGGGgg..",
  "...ggGGGGGGGgg...",
  ".ss.gggGgGggg.SS.",
  ".ssssg.ggg.gSSSS.",
  "...ssshhhhhSSS...",
  "....hhhhhhhhh....",
];
const LEU = [
  ".......ggggg.....",
  ".......gggggg....",
  ".......gggggg....",
  ".......ggggG.....",
  ".......sws.......",
  "......sswSS......",
  ".....sswkwSS.....",
  "....sswkkkwSS....",
  "...ssswkkkwSSS...",
  "..ssswkkkkkwSSS..",
  ".sssswkkkkkwSSSS.",
  "....hhhhhhhhh....",
];
// nhìn sau lưng: vách lều kín, không có cửa
const LEU_SAU = [
  ".......ggggg.....",
  ".......gggggg....",
  ".......gggggg....",
  ".......ggggG.....",
  ".......sws.......",
  "......sswSS......",
  ".....ssswSSS.....",
  "....swsswSSwS....",
  "...sswsswSSwSS...",
  "..sswssswSSSwSS..",
  ".ssswssswSSSwSSS.",
  "....hhhhhhhhh....",
];
const BANH_KEP = [
  ".......www.......",
  "....sswwwwwSS....",
  "...sssssssssSS...",
  "..gssgsssgssSGG..",
  "..GGsGGsGGGsGGG..",
  "...ggsggsgggGG...",
  "..GGGGGGsGGGGGG..",
  "...gggggggggGG...",
  "...GGGGGGGGGGG...",
  "..wwwwwwwwwwwww..",
  "....hhhhhhhhh....",
];
export const TOC_LO_33 = {
  // quả địa cầu biển màu dây, đất liền vàng, đế vàng
  149: { ten: "địa cầu kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(DIA_CAU, -0.72) }, // prettier-ignore
  // hoa hướng dương lớn, nhuỵ sẫm, hai lá màu dây
  150: { ten: "hướng dương kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieu(HUONG_DUONG, -0.72, HUONG_DUONG_SAU) }, // prettier-ignore
  // lều vải sọc màu dây, cửa sẫm, cờ vàng trên nóc
  151: { ten: "trướng bồng kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.5, rong: 1.0, mai: "thua", mai_ben: 1.0, ...kieu(LEU, -0.72, LEU_SAU) }, // prettier-ignore
  // chồng bánh kếp vàng, sốt màu dây chảy xuống, miếng bơ trắng
  152: { ten: "mật bính kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(BANH_KEP, -0.72) }, // prettier-ignore
};
export const MA_TOC_LO_33 = Object.keys(TOC_LO_33).map(Number);

const du = (a, b) => ((a % b) + b) % b;
/** Khuôn mặt 147-150: cùng trường với `MAT_LO_3`. */
export const MAT_LO_33 = {
  147: {
    ten: "hồng tâm diện",
    ...KIN,
    // mặt nạ bia bắn: vòng đỏ vòng trắng đồng tâm quanh chóp mũi
    them(c) {
      const g = (Math.min(...c.giua) + Math.max(...c.giua) + 1) / 2;
      phu(c, -4, c.my + 4, (x, v) => {
        const r = Math.hypot(x + 0.5 - g, v - c.my + 1);
        const do_ = !satMat(c, x, v) && (r < 1 || (r > 2.8 && r < 4.4));
        c.cham(x, v, do_ ? LIP : WHITE, do_ ? 1 : 0);
      });
    },
  },
  148: {
    ten: "liệt diễm diện",
    ...KIN,
    // mặt nạ lửa: nền đỏ trán sẫm, lưỡi lửa vàng nhọn bốc từ cằm lên hai má
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        // chân lửa ở cằm, lưỡi giữa thấp, hai lưỡi bên nhọn cao tới dưới mắt
        const xa = Math.max(a - x, x - b, 0);
        const cao = c.my + 1 - ([1, 0, 1, 3, 2][xa] ?? 0);
        if (satMat(c, x, v)) c.cham(x, v, WHITE, 0);
        else if (v < cao) c.cham(x, v, LIP, v < -1 ? 2 : 1);
        else c.cham(x, v, GOLD, v > c.my ? 0 : 1);
      });
    },
  },
  149: {
    ten: "biều trùng diện",
    ...KIN,
    // mặt nạ bọ rùa: trán đen, cánh đỏ có đường giữa và bốn chấm đen
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const xa = Math.max(a - x, x - b);
        const cham =
          v < -1 || (xa <= 0 && x === a) || (v > c.day && xa > 1 && xa < 4 && v < c.day + 3);
        c.cham(x, v, cham ? GRIP : LIP, cham ? 3 : x > b ? 2 : 1);
      });
    },
  },
  150: {
    ten: "bạch cốt diện",
    ...KIN,
    // mặt nạ đầu lâu: xương trắng, hốc mắt sẫm, hốc mũi, hàm răng kẻ dọc
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const hoc = satMat(c, x, v, 1);
        const rang = v >= c.my && v <= c.my + 1 && du(x - a, 2) === 1;
        c.cham(x, v, hoc || rang ? GRIP : WHITE, hoc || rang ? 3 : 0);
      });
      for (let x = a; x <= b; x++) c.cham(x, c.my - 2, GRIP, 3);
    },
  },
};
export const MA_MAT_LO_33 = Object.keys(MAT_LO_33).map(Number);

/** Phụ kiện 131-134: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_33 = {
  // ngựa con bờm và đuôi màu phụ, gật đầu theo nhịp
  131: {
    ten: "Tiểu mã câu",
    id: "acc_ngua_con",
    ve: conBenChan(
      [
        ".......k.k....",
        "......kmkmk...",
        ".....kSmmmmk..",
        "....kSSmkmmmkk",
        "....kSSmmmmwwk",
        "....kSSmmmkwwk",
        ".kk.kSSmmkkkk.",
        "kSSkkkSmmk....",
        "kSSmmmmmmk....",
        "kSkmmmmmmk....",
        ".k.kmkkkmk....",
        "...kmk.kmk....",
        "...kkk.kkk....",
      ],
      [
        "..............",
        ".......k.k....",
        "......kmkmk...",
        ".....kSmmmmk..",
        "....kSSmkmmmkk",
        ".kk.kSSmmmmwwk",
        "kSSkkSSmmmkwwk",
        "kSSmmmSmmkkkk.",
        "kSkmmmmmmk....",
        ".k.kmmmmmk....",
        "...kmkkmmk....",
        "...kmkkmk.....",
        "...kkkkkk.....",
      ],
    ),
  },
  // cá sấu con há ngậm miệng, răng trắng, gai lưng màu phụ
  132: {
    ten: "Tiểu ngạc",
    id: "acc_ca_sau_con",
    ve: conBenChan(
      [
        "...............",
        "......kkk.kkkkk",
        ".s.s.skwkkmmmmk",
        "s.s.s.mmmmmkwkw",
        "kmmmmmmmkwkwk..",
        "kkmmmmmmssssss.",
        ".kkmmmmmmkwkwk.",
        "..kwwwwwmmmmmmk",
        "..kmkkkkmkkkkk.",
        "..kkk..kkk.....",
      ],
      [
        "...............",
        "...............",
        "......kkk......",
        ".s.s.skwkkkkkkk",
        "s.s.s.mmmmmmmmk",
        "kmmmmmmmkwkwkwk",
        "kkmmmmmmmmmmmmk",
        ".kwwwwwwkkkkkk.",
        "...kmkkkmk.....",
        "...kkk.kkk.....",
      ],
    ),
  },
  // gà trống mào đỏ, đuôi cong
  133: {
    ten: "Kim kê",
    id: "acc_ga_trong",
    ve: conBenChan(
      [
        "..kk....s.s...",
        ".kSSk...sss...",
        "kSSSSk.kmmmk..",
        "kSkkSk.kmkmkgg",
        "kk.kSk.kmmmmg.",
        "...kSkkkmmss..",
        "...kmmmmmmss..",
        "..kmmnnnmmmk..",
        "..kmmmnnmmmk..",
        "...kmmmmmmk...",
        "....kkgkgk....",
        "......g.g.....",
        ".....gg.gg....",
      ],
      [
        "..............",
        ".kk.....s.s...",
        "kSSSk...sss...",
        "knkSSk.kmmmkg.",
        "kk.kSk.kmkmkgg",
        "...kSk.kmmmmg.",
        "...kSkkkmmss..",
        "...kmmmmmmss..",
        "..kmmnnnmmmk..",
        "..kmmmnnmmmk..",
        "...kmmmmmmk...",
        "....kgkkgk....",
        "....gg.gg.....",
      ],
    ),
  },
  // bọ rùa bay cạnh đầu, xoè cánh rồi khép cánh
  134: {
    ten: "Biều trùng",
    id: "acc_bo_rua",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              ".ss....ss....",
              "sssS..sssS...",
              ".sssSsssS....",
              "..ssSkSSkk...",
              ".kmmkmmkkkkk.",
              "kmkmkmkmkkwkk",
              "kmmmkmmmkkkk.",
              ".kmkkkkmkk...",
              "..kkkkkk.k...",
              "...k..k......",
            ]
          : [
              ".............",
              ".............",
              "...kkkkk.....",
              "..kmmkmmk....",
              ".kmkmkmkmkkk.",
              "kmmmmkmmmkwkk",
              "kmkmmkmkmkkkk",
              "kmmmmkmmmkkk.",
              "sskkkkkkk....",
              ".ss.k..k.....",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 13);
      dong(cham, S, h, MAU_PK, x, Math.max(2, J.headAnchor.y - 6 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_33_MAU = {
  131: [0xb87848, 0x5c3c30],
  132: [0x2f7a4a, 0xf08a48],
  133: [0xf0a848, 0xd83c3c],
  134: [0xe03c34, 0xb8dcf0],
};
export const MA_PHU_KIEN_33 = Object.keys(PHU_KIEN_33);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 136-139: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_33 = {
  // mũi tên lớn: cán gỗ, đuôi lông màu phụ xếch, đầu thép
  136: {
    ten: "Cự thỉ",
    id: "ws_mui_ten",
    ...DO,
    hinh({ t, s, dai }) {
      // ngắn hơn mẫu, đầu thép dài hơn nửa thân để đâm / bổ sát mép ô vẫn còn đầu
      const D = dai - 4.2;
      if (t < 0 || t > D) return null;
      const a = Math.abs(s);
      const dau = D * 0.42;
      if (t > dau) return a < 0.8 + ((D - t) / (D - dau)) * 4.6 ? [WHITE, s < 0 ? 0 : 2] : null;
      const q = t + a * 0.9;
      if (a > 1.1 && a < 4 && q > D * 0.1 && q < D * 0.4) return [SUB, s < 0 ? 0 : 1];
      return a < 1.2 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
  // cỏ nến: cuống xanh, bông nâu dài tròn hai đầu, chót vàng
  137: {
    ten: "Bồ hoàng",
    id: "ws_co_nen",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      const m = Math.min(t - dai * 0.28, dai * 0.84 - t);
      if (m > 0 && a < Math.min(2.7, 1.4 + m)) return [MAIN, s < -1 ? 0 : s > 1.2 ? 2 : 1];
      return a < 1 ? [u > 0.8 ? GOLD : SUB, 0] : null;
    },
  },
  // thỏi son: vỏ sẫm, khoen vàng, son vát chéo đầu
  138: {
    ten: "Chu thần",
    id: "ws_thoi_son",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.44) return a < 3.2 ? [MAIN, s < -1 ? 0 : s > 1.4 ? 2 : 1] : null;
      if (u < 0.62) return a < 2.6 ? [GOLD, s < 0 ? 0 : 1] : null;
      return a < 2.3 && t < dai - (s + 2.3) * 0.9 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // chuông lắc tay: cán gỗ, thân chuông loe, vành sáng, quả lắc thò ra
  139: {
    ten: "Thủ linh",
    id: "ws_chuong_lac",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.4) return a < (u < 0.12 ? 2.2 : 1.4) ? [SUB, s < 0 ? 0 : 2] : null;
      const p = (u - 0.4) / 0.5;
      if (p > 1) return a < 1.5 ? [GRIP, 1] : null;
      if (a > 2.4 + 3.4 * p ** 1.6) return null;
      return p > 0.8 ? [WHITE, 0] : [MAIN, s < -1 ? 0 : s > 2 ? 2 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_33_MAU = {
  136: [0xb08050, 0xd84848],
  137: [0xa0602c, 0x6cac4c],
  138: [0x50406c, 0xe03c58],
  139: [0xf0c044, 0x9c5c3c],
};
export const MA_KIEM_LO_33 = Object.keys(KIEM_LO_33);
