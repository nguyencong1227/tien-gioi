// Lô ngoại hình ba mươi bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 165-168, mặt 163-166, phụ kiện 147-150, ngoại hình vũ khí 152-155. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-36.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";
import { satMat } from "./lo-32.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const KHI_CAU = [
  "......wsssw......",
  "....swwssswwS....",
  "...sswwssswwSS...",
  "..ssswwssswwSSS..",
  "..ssswwssswwSSS..",
  "...sswwssswwSS...",
  "....swwssswwS....",
  ".....swsssws.....",
  "......k...k......",
  "......ggggg......",
  "...hhhgGgGghhh...",
  "..hhhhGGGGGhhhh..",
  "..hhhhhhhhhhhhh..",
];
const DAU_GAU = [
  "..sss.......sss..",
  ".sswwsssssswwsSS.",
  ".sswsssssssswsSS.",
  "..ssssssssssSSS..",
  "..ssskssssskSSS..",
  "..sssssssssssSS..",
  "..ssswwwwwwwSSS..",
  "..sswwwkkkwwwSS..",
  "...sswwwkwwwSS...",
  "....sswwwwwSS....",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: hai tai và gáy trơn
const DAU_GAU_SAU = [
  "..sss.......sss..",
  ".sssssssssssssSS.",
  ".sssssssssssssSS.",
  "..ssssssssssSSS..",
  "..ssssssssssSSS..",
  "..sssssssssssSS..",
  "..ssssssssssSSS..",
  "..sssssssssssSS..",
  "...sssssssssSS...",
  "....sssssssSS....",
  "..hhhhhhhhhhhhh..",
];
const CHAU_HOA = [
  "......sssss......",
  "...ssssSsSssss...",
  "...sssSgggSsss...",
  "....SSggGGGSS....",
  "...sssSgGGSsss...",
  "...ssssSkSssss...",
  "........k........",
  "....wwwwwwwvv....",
  ".....vvvvvvv.....",
  "....hwwwwwvvh....",
  "..hhhhwwwvvhhhh..",
  "..hhhhhhhhhhhhh..",
];
const DAU_HEO = [
  "..ss.........SS..",
  "..sSs.sssss.sSS..",
  "..sSssssssssssS..",
  "..ssssssssssssS..",
  "...ssskssskssS...",
  "..sssssssssssSS..",
  "..sssswwwwwSSSS..",
  "..ssswwkwkwwSSS..",
  "..sssswwwwwSSSS..",
  "...ssssssssSSS...",
  "..hhsssssssSShh..",
  "..hhhhhhhhhhhhh..",
];
const DAU_HEO_SAU = [
  "..ss.........SS..",
  "..sSs.sssss.sSS..",
  "..sSssssssssssS..",
  "..ssssssssssssS..",
  "...ssssssssssS...",
  "..sssssssssssSS..",
  "..sssssssssSSSS..",
  "..ssssssssssSSS..",
  "..sssssssssSSSS..",
  "...ssssssssSSS...",
  "..hhsssssssSShh..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_37 = {
  // khinh khí cầu sọc màu dây xen trắng, giỏ mây vàng treo dưới
  165: { ten: "khí cầu kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(KHI_CAU, -0.72) }, // prettier-ignore
  // đầu gấu tai tròn màu dây, mõm trắng mũi sẫm
  166: { ten: "đại hùng kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(DAU_GAU, -0.72, DAU_GAU_SAU) }, // prettier-ignore
  // chậu trắng trồng một bông hoa màu dây nhuỵ vàng, cánh ngăn bằng gân sẫm
  167: { ten: "bồn hoa kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.0, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(CHAU_HOA, -0.72) }, // prettier-ignore
  // đầu heo tai cụp màu dây, mõm trắng bầu dục hai lỗ mũi
  168: { ten: "tiểu trư kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.5, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(DAU_HEO, -0.72, DAU_HEO_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_37 = Object.keys(TOC_LO_37).map(Number);

const du = (a, b) => ((a % b) + b) % b;
/** Khuôn mặt 163-166: cùng trường với `MAT_LO_3`. */
export const MAT_LO_37 = {
  163: {
    ten: "thái cực diện",
    ...KIN,
    // mặt nạ âm dương: nửa trắng nửa đỏ chia bằng nét lượn chữ S, mỗi nửa một chấm màu nghịch
    them(c) {
      // góc chéo và nhìn ngang mặt hẹp: dời nét sang trái một điểm, lượn nhẹ hơn để bên trắng không mất hẳn (M góp ý ở #3273)
      const hep = c.ngang || c.cheo;
      const a = Math.min(...c.giua) + (hep ? (c.ngang ? -1 : -0.5) : 0.5);
      const o = c.my / 2;
      phu(c, -4, c.my + 4, (x, v) => {
        const nuaDo = x - a > (hep ? 1.4 : 2.2) * Math.sin(((v - o) * Math.PI) / (c.my + 3));
        const cham = Math.hypot(x - a, Math.abs(v - o) - (c.my + 3) / 2 + 0.5) < 0.9;
        const trang = nuaDo === cham;
        c.cham(x, v, trang ? WHITE : LIP, trang ? 0 : 1);
      });
    },
  },
  164: {
    ten: "triền đái diện",
    ...KIN,
    // mặt nạ băng quấn: dải vải trắng chéo xếp lớp, khe tối quanh mắt
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        if (v >= 0 && v <= c.day) return c.cham(x, v, GRIP, 3);
        const k = du(v * 3 + (v < 0 ? x - a : a - x), 9);
        c.cham(x, v, WHITE, k < 3 ? 3 : k < 6 ? 0 : 1);
      });
    },
  },
  165: {
    ten: "liệt diễm diện",
    ...KIN,
    // mặt nạ lửa: nền đỏ, lưỡi lửa vàng liếm từ cằm lên hai má, chừa miệng đỏ, lõi trắng
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const cao = [1, 3, 5, 3, 4][du(Math.max(a - x, x - b, 0), 5)];
        const g = v - (c.my + 2 - cao);
        if (satMat(c, x, v)) c.cham(x, v, LIP, 0);
        else if (v < 0) c.cham(x, v, du(x - a, 3) === 0 ? GOLD : LIP, du(x - a, 3) === 0 ? 1 : 2);
        else c.cham(x, v, g > 2 ? WHITE : g >= 0 ? GOLD : LIP, g > 2 ? 0 : g >= 0 ? 0 : 1);
      });
    },
  },
  166: {
    ten: "đồng tâm diện",
    ...KIN,
    // mặt nạ trái tim: tim đỏ lớn phủ giữa mặt, nền trắng
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const tim =
          v < 0
            ? v > -3 && i > (v === -2 ? 1.2 : 0.2) && i < 4.4 + v * 0.4
            : i < 5.4 - v * (5.2 / (c.my + 2));
        c.cham(x, v, tim ? LIP : WHITE, tim ? (satMat(c, x, v) ? 0 : 1) : 0);
      });
    },
  },
};
export const MA_MAT_LO_37 = Object.keys(MAT_LO_37).map(Number);

/** Phụ kiện 147-150: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_37 = {
  // hồng hạc cổ cong, đứng một chân, mỏ và chân màu phụ
  147: {
    ten: "Tiểu hồng hạc",
    id: "acc_hong_hac",
    ve: conBenChan(
      [
        "......kkk...",
        ".....kmmmk..",
        ".....kmkmsk.",
        ".....kmmksk.",
        ".....kmmkkk.",
        "......kmmk..",
        ".......kmmk.",
        ".kkkkkkkmmk.",
        "kmmmmmmmmmk.",
        "knmmmmmmmk..",
        "knnnmmmmk...",
        ".kknnnkk....",
        "....s.s.....",
        "....s.ss....",
        "....s.......",
        "....ss......",
        "............",
      ],
      [
        "............",
        "......kkk...",
        ".....kmmmk..",
        ".....kmkmsk.",
        ".....kmmksk.",
        ".....kmmkkk.",
        "......kmmk..",
        ".......kmmk.",
        ".kkkkkkkmmk.",
        "kmmmmmmmmmk.",
        "knmmmmmmmk..",
        "knnnmmmmk...",
        ".kknnnkk....",
        "....s.s.....",
        "....s.s.....",
        "....ss.ss...",
        "............",
      ],
    ),
  },
  // gấu trắng con quàng khăn màu phụ
  148: {
    ten: "Tiểu bạch hùng",
    id: "acc_gau_trang_con",
    ve: conBenChan(
      [
        "........kk.kk..",
        "........kmkmmk.",
        "..kkkkkkmmmmmk.",
        ".kmmmmmmmmkmmkk",
        "kmmmmmmmsmmmmkk",
        "kmmmmmmmssmmkk.",
        "kmmmmmmmmskk...",
        "kmmnmmmmnmk....",
        ".kmmkkkkmmk....",
        ".kmmk..kmmk....",
        ".kkkk..kkkk....",
      ],
      [
        "...............",
        "........kk.kk..",
        "........kmkmmk.",
        "..kkkkkkmmmmmk.",
        ".kmmmmmmmmkmmkk",
        "kmmmmmmmsmmmmkk",
        "kmmmmmmmssmmkk.",
        "kmmmmmmmmskk...",
        "kmmnmmmmnmk....",
        "..kmmkkmmk.....",
        "..kkkk.kkkk....",
      ],
    ),
  },
  // lợn rừng con lưng sọc màu phụ, nanh trắng
  149: {
    ten: "Tiểu dã trư",
    id: "acc_lon_rung_con",
    ve: conBenChan(
      [
        "..........kk....",
        "....kkkkkkkmk...",
        "..kkmmmmmmkmmk..",
        "k.kssssssmmmkmk.",
        ".kkmmmmmmmmmmssk",
        "..kssssssmmmwssk",
        "..kmmmmmmmmmwkk.",
        "..knmmmmmmnkk...",
        "..kmk.kmkmk.....",
        "..kkk.kkkkk.....",
      ],
      [
        "................",
        "..........kk....",
        "....kkkkkkkmk...",
        "..kkmmmmmmkmmk..",
        "k.kssssssmmmkmk.",
        ".kkmmmmmmmmmmssk",
        "..kssssssmmmwssk",
        "..kmmmmmmmmmwkk.",
        "..knmmmmmmnkk...",
        "...kkkk.kkkk....",
      ],
    ),
  },
  // cú con vỗ cánh cạnh đầu, mắt trắng to, mỏ vàng
  150: {
    ten: "Tiểu miêu ưng",
    id: "acc_cu_con",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "....k.....k....",
              "....kkkkkkk....",
              "...kmmmmmmmk...",
              "k..kwwwmwwwk..k",
              "kkkkwkwgwkwkkkk",
              "kmmmwwwgwwwmmmk",
              ".kmmmsssssmmmk.",
              "..kkmsssssmkk..",
              "....kmsssmk....",
              ".....kgkgk.....",
            ]
          : [
              "....k.....k....",
              "....kkkkkkk....",
              "...kmmmmmmmk...",
              "...kwwwmwwwk...",
              "..kkwkwgwkwkk..",
              "..kmwwwgwwwmk..",
              "..kmmsssssmmk..",
              "..knmsssssmnk..",
              "...kkmsssmkk...",
              ".....kgkgk.....",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 15);
      dong(cham, S, h, MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_37_MAU = {
  147: [0xf48cb0, 0xe85870],
  148: [0xf4f6fa, 0xd84848],
  149: [0x8c5c3c, 0xe0b880],
  150: [0xa87848, 0xf0dcb0],
};
export const MA_PHU_KIEN_37 = Object.keys(PHU_KIEN_37);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 152-155: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_37 = {
  // kim thêu khổng lồ: lỗ kim phía tay, thân thuôn nhọn, chỉ màu phụ xỏ lỗ buông dọc thân
  152: {
    ten: "Tú hoa thần châm",
    id: "ws_kim_theu",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      // chỉ xỏ qua lỗ rồi lượn dọc một bên thân kim, thân ba điểm: dày hơn hay chỉ cong thành móc thì khi đâm trông như súng ngắn (N góp ý ở #3273)
      const lo = t > dai * 0.12 && t < dai * 0.34;
      if (lo && a < 1) return [SUB, 1];
      const v = 3 + Math.sin((t / dai - 0.2) * 10) * 0.9;
      if (t > dai * 0.2 && t < dai * 0.86 && s >= 1.6 && Math.abs(s - v) < 1) return [SUB, 0];
      if (t < dai * 0.4) return a < 2.4 ? [MAIN, s < 0 ? 0 : 2] : null;
      return s > -1.6 && s < (t > dai * 0.88 ? 0.4 : 1.4) ? [MAIN, 0] : null;
    },
  },
  // lưỡi câu khổng lồ: khoen màu phụ, thân thẳng, móc cong ngược có ngạnh
  153: {
    ten: "Điếu long câu",
    id: "ws_luoi_cau",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = dai - 4.4;
      if (t < dai * 0.16) return Math.abs(s) < 1.9 ? [SUB, s < 0 ? 0 : 1] : null;
      if (t > u)
        return Math.abs(Math.hypot(t - u, s - 3.2) - 3.2) < 1.2 ? [MAIN, s < 3 ? 0 : 1] : null;
      if (Math.abs(s) < 1.2) return [MAIN, s < 0 ? 0 : 2];
      // ngạnh: mũi nhọn chĩa ngược về phía tay, mấu chìa vào trong
      const g = u - t;
      return g < 5 && s < 7.6 && s > 5.2 - (g > 1.6 && g < 3.4 ? 1.4 : 0) + Math.max(0, g - 3)
        ? [MAIN, s < 6.4 ? 0 : 1]
        : null;
    },
  },
  // cành trúc: thân chia đốt, lá nhọn màu phụ mọc so le hai bên
  154: {
    ten: "Thanh trúc chi",
    id: "ws_canh_truc",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      if (a < 1.2 && t < dai - 2) return [MAIN, Math.floor(t) % 4 === 3 ? 2 : 0];
      for (const [g, h] of [
        [0.22, -1],
        [0.42, 1],
        [0.62, -1],
      ]) {
        const d = t - dai * g;
        if (
          s * h > 0 &&
          d > 0 &&
          d < 5.6 &&
          Math.abs(a - 0.6 - d * 0.85) < 1.9 - Math.abs(d - 2.6) * 0.35
        )
          return [SUB, a - d * 0.85 > 0.6 ? 0 : 1];
      }
      return t > dai - 5 && a < (dai - t) * 0.5 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // củ cải trắng: chùm lá màu phụ phía tay, củ mập thuôn dần, vài ngấn mờ
  155: {
    ten: "Bạch la bặc",
    id: "ws_cu_cai_trang",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - dai * 0.3;
      if (g < 0)
        return a < 0.9 || (a > 1.7 - g * 0.25 && a < 4 - g * 0.45) ? [SUB, s < 0 ? 0 : 1] : null;
      const w =
        3.5 * Math.sqrt(Math.max(0, 1 - (g / (dai * 0.7)) ** 1.7)) * Math.min(1, 0.7 + g * 0.3);
      if (a > Math.max(w, 0.6)) return null;
      return [
        MAIN,
        s > w * 0.4 ? 2 : s > -0.6 && Math.floor(g) % 3 === 1 ? 2 : s < -w * 0.3 ? 0 : 1,
      ];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_37_MAU = {
  152: [0xc8d0dc, 0xd83848],
  153: [0x98a8b8, 0xc89038],
  154: [0x78a840, 0x3c8c48],
  155: [0xf4f0e8, 0x58a048],
};
export const MA_KIEM_LO_37 = Object.keys(KIEM_LO_37);
