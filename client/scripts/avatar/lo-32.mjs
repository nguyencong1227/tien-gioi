// Lô ngoại hình ba mươi hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 145-148, mặt 143-146, phụ kiện 127-130, ngoại hình vũ khí 132-135. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-31.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const AM_TRA = [
  "........g........",
  ".......ggG.......",
  ".....sssssSS.....",
  "....gggggggGG....",
  "ss.sssssssssSSSS.",
  "ssssssswwsssSS.S.",
  ".ssssswgwwssSS.S.",
  "..sssswwgwssSSSS.",
  "...ssssswwsSSS...",
  "....sssssSSSS....",
  "....hhhhhhhhh....",
];
const TO_ONG = [
  ".......ggg.......",
  ".....gggggGG.....",
  "....GGGGGGGGG....",
  "...gggggggggGG...",
  "..GGGGGkkkGGGGG..",
  "..ggggkkkkkgggG..",
  "..ggggkkkkkgggG..",
  "..GGGGGkkkGGGGG..",
  "...ssssssssSSS...",
  "....hhhhhhhhh....",
];
const CAO = [
  "..s...........S..",
  "..sws.......SwS..",
  "..swws.....SwwS..",
  "..swsssssssSSwS..",
  "..sssssssssssSS..",
  ".ssskkssssskkSSS.",
  ".wwssssssssssSww.",
  "..wwwwsskssSwww..",
  "....wwwkkkwww....",
  "....hhhhhhhhh....",
];
// nhìn sau lưng: không thấy mắt, má, vòi
const CAO_SAU = [
  "..s...........S..",
  "..ss.........SS..",
  "..sSs.......SSS..",
  "..sSsssssssSSSS..",
  "..sssssssssssSS..",
  ".ssssssssssssSSS.",
  ".SSssssssssssSSS.",
  "..sssssssssSSSS..",
  "....sssssssSS....",
  "....hhhhhhhhh....",
];
const VOI = [
  "......sssss......",
  ".SSS.sssssss.SSS.",
  "SSSSsssssssssSSSS",
  "SSSSsksssssksSSSS",
  "SSSSsssssssssSSSS",
  ".SSSssSsssSssSSS.",
  "..SS.wwSsSww.SS..",
  "....ww.SsS.ww....",
  ".......SsS.......",
  "....hhhhhhhhh....",
];
const VOI_SAU = [
  "......sssss......",
  ".SSS.sssssss.SSS.",
  "SSSSsssssssssSSSS",
  "SSSSsssssssssSSSS",
  "SSSSsssssssssSSSS",
  ".SSSsssssssssSSS.",
  "..SS.sssssss.SS..",
  "......sssss......",
  "....hhhhhhhhh....",
];
export const TOC_LO_32 = {
  // ấm trà màu dây vẽ hoa mai trắng, nắp và vành vàng, vòi bên trái, quai bên phải
  145: { ten: "trà hồ kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.0, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieu(AM_TRA, -0.72) }, // prettier-ignore
  // tổ ong nhiều tầng, cửa tổ tròn sẫm, đai màu dây quấn chân tổ
  146: { ten: "phong sào kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(TO_ONG, -0.72) }, // prettier-ignore
  // đầu cáo: tai nhọn lòng trắng, má trắng, mũi sẫm
  147: { ten: "linh hồ kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(CAO, -0.72, CAO_SAU) }, // prettier-ignore
  // đầu voi: tai to, vòi thõng, ngà trắng
  148: { ten: "bạch tượng kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.5, rong: 1.0, mai: "thua", mai_ben: 1.0, ...kieu(VOI, -0.74, VOI_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_32 = Object.keys(TOC_LO_32).map(Number);

const du = (a, b) => ((a % b) + b) % b;
/** Ô sát mắt, `d` = số hàng nới thêm trên dưới: mặt nạ nhiều hoa văn tô phẳng ở đây để không lẫn mất mắt. */
export const satMat = (c, x, v, d = 0) =>
  v >= -d && v <= c.day + d && c.trong.some(([t, s]) => (x - t) * s >= -1 && (x - t) * s <= 2);
/** Khuôn mặt 143-146: cùng trường với `MAT_LO_3`. */
export const MAT_LO_32 = {
  143: {
    ten: "đường điều diện",
    ...KIN,
    // mặt nạ kẹo: sọc chéo đỏ trắng, mỗi sọc hai điểm
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) =>
        satMat(c, x, v) || du(x - a + v, 4) < 2 ? c.cham(x, v, LIP, 1) : c.cham(x, v, WHITE, 0),
      );
    },
  },
  144: {
    ten: "chuyên tường diện",
    ...KIN,
    // mặt nạ tường gạch: gạch đỏ hai hàng điểm, mạch vữa trắng, hàng trên hàng dưới so le
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const h = Math.floor((v - c.day - 1) / 3);
        const mach =
          !satMat(c, x, v) &&
          (du(v - c.day - 1, 3) === 0 || du(x - a + (du(h, 2) ? 2 : 0), 5) === 0);
        c.cham(x, v, mach ? WHITE : LIP, mach ? 1 : 1 + du(h, 2));
      });
    },
  },
  145: {
    ten: "miêu ưng diện",
    ...KIN,
    // mặt nạ cú mèo: lông nâu so le, quầng trắng quanh mắt, mỏ vàng giữa hai mắt
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const quang = satMat(c, x, v, 1);
        if (quang) c.cham(x, v, WHITE, 0);
        else c.cham(x, v, GRIP, du(v, 2) === 0 && du(x + v / 2, 2) === 0 ? 0 : 1);
      });
      const y = c.day + (c.ngang ? 1 : 0); // nhìn ngang thì hạ mỏ xuống dưới mắt
      for (let x = a; x <= b; x++) for (const j of [0, 1]) c.cham(x, y + j, GOLD, j);
    },
  },
  146: {
    ten: "sư vương diện",
    ...KIN,
    // mặt nạ sư tử: mặt vàng, bờm nâu viền quanh, mõm trắng, mũi sẫm
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        // nhìn ngang: mép trước là sống mũi nên chỉ có bờm ở phía tóc
        const u = x + 0.5 - c.ox;
        const bom =
          (c.ngang ? -u : Math.abs(u)) > c.nua(v) - 2 || v < -1 || (c.ngang && v > c.my + 1);
        c.cham(x, v, bom ? GRIP : GOLD, bom ? du(x + v, 2) : 0);
      });
      for (let x = a - 1; x <= b + 1; x++) c.cham(x, c.my, WHITE, 0);
      for (let x = a; x <= b; x++) c.cham(x, c.my - 1, GRIP, 3);
    },
  },
};
export const MA_MAT_LO_32 = Object.keys(MAT_LO_32).map(Number);

/** Phụ kiện 127-130: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_32 = {
  // hổ con vằn đen, đuôi ve vẩy
  127: {
    ten: "Tiểu hổ",
    id: "acc_ho_con",
    ve: conBenChan(
      [
        ".......kk..kk.",
        ".......kmkkmk.",
        ".kk...kmkmmkmk",
        "kmmk..kmkmmkmk",
        ".kkk..kmmwwmmk",
        ".kmk..kkwsswkk",
        ".kkkkkkkwwwwk.",
        ".kmmkmkmkkkk..",
        "..kmkmkmmmk...",
        "..kmkmkmmwk...",
        "..kmmmmmmwk...",
        "..kmkkkkmkk...",
        "..kkk..kkk....",
      ],
      [
        "..............",
        ".......kk..kk.",
        ".......kmkkmk.",
        "......kmkmmkmk",
        "kk....kmkmmkmk",
        "kmk...kmmwwmmk",
        ".kkk..kkwsswkk",
        ".kmkkkkkwwwwk.",
        "..kmkmkmkkkk..",
        "..kmkmkmmwk...",
        "..kmmmmmmwk...",
        "...kmkkkmk....",
        "...kkk.kkk....",
      ],
    ),
  },
  // khỉ con ngồi, tay giơ quả chuối lên hạ xuống
  128: {
    ten: "Tiểu hầu",
    id: "acc_khi_con",
    ve: conBenChan(
      [
        "...kkkkk.....",
        "..kmmmmmk....",
        "kkkmsssmkkk..",
        "ksksksksksk..",
        "kkkssSsskkk..",
        "...kssskk....",
        "k..kmmmmmkgg.",
        "mk.kmsssmmgg.",
        "km.kmsssmgg..",
        ".mkkmmsmmkk..",
        ".kmkmmmmmk...",
        "..kkmkkkmk...",
        "...kkk.kkk...",
      ],
      [
        "...kkkkk..g..",
        "..kmmmmmk.gg.",
        "kkkmsssmkkkgg",
        "ksksksksksggg",
        "kkkssSsskkmg.",
        "...kssskkmk..",
        ".k.kmmmmmk...",
        "km.kmsssmk...",
        "mk.kmsssmk...",
        "kmkkmmsmmk...",
        ".kmkmmmmmk...",
        "..kkmkkkmk...",
        "...kkk.kkk...",
      ],
    ),
  },
  // bò sữa con đốm đen, mõm hồng, chuông vàng ở cổ
  129: {
    ten: "Tiểu nhũ ngưu",
    id: "acc_bo_sua",
    ve: conBenChan(
      [
        "........k..k..",
        ".......kkkkkk.",
        "......kkkmmmkk",
        ".......kkmkmk.",
        ".......kmmmmk.",
        "k.kkkkkkssssk.",
        "kkmmkkmmksksk.",
        "k.kmkkkmmkkk..",
        "..kmmkmmkgg...",
        "..kmmmmkkgg...",
        "..kmmssmmmk...",
        "..kmkkkkkmk...",
        "..kkk...kkk...",
      ],
      [
        "..............",
        "........k..k..",
        ".......kkkkkk.",
        "......kkkmmmkk",
        ".......kkmkmk.",
        ".......kmmmmk.",
        "..kkkkkkssssk.",
        ".kmmkkmmksksk.",
        "kkmkkkmmmkkk..",
        "k.kmkmmmkgg...",
        "..kmmssmmgg...",
        "...kmkkkmk....",
        "...kkk.kkk....",
      ],
    ),
  },
  // vẹt đuôi dài, cánh màu phụ vỗ lên xuống
  130: {
    ten: "Anh vũ",
    id: "acc_vet",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              ".............",
              ".......kkkk..",
              "......kmmmmk.",
              "..kkkkmmwkmgk",
              ".kmmmmmmmmmgg",
              ".kmsssSmmmk.g",
              ".knsssSmmk...",
              "knmkssSkk....",
              "nnk.sS.......",
              "kk..s........",
            ]
          : [
              ".ss..........",
              ".sssS..kkkk..",
              "..sssSkmmmmk.",
              "..kssSmmwkmgk",
              "...ksSmmmmmgg",
              "..kmmmmmmmk.g",
              ".kmmmmmmmk...",
              "knmmkkkkk....",
              "nnkk.........",
              "kk...........",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 13);
      dong(cham, S, h, MAU_PK, x, Math.max(2, J.headAnchor.y - 6 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_32_MAU = {
  127: [0xf09838, 0xf07c84],
  128: [0x9c6438, 0xf4cc98],
  129: [0xf4f2ec, 0xf49cac],
  130: [0xe0483c, 0x3c84e0],
};
export const MA_PHU_KIEN_32 = Object.keys(PHU_KIEN_32);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 132-135: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_32 = {
  // ná cao su: chạc gỗ hai nhánh, dây màu phụ võng giữa hai đầu nhánh
  132: {
    ten: "Đạn cung",
    id: "ws_na_cao_su",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      const go = [MAIN, s < 0 ? 0 : 1];
      if (u < 0.36) return a < 1.6 ? go : null;
      if (u < 0.56)
        return a < Math.min(5.8, 1.6 + (u - 0.36) * 34) && a > (u - 0.46) * 30 ? go : null;
      if (a > 3.9 && a < 5.8) return t > dai - 2.2 ? [SUB, 1] : go;
      const vong = dai - 1.2 - (1 - (s / 5) ** 2) * 3.4;
      return a <= 3.9 && Math.abs(t - vong) < 1 ? [SUB, 0] : null;
    },
  },
  // phới lồng: cán màu phụ, lồng dây thép hình quả trứng có sợi giữa
  133: {
    ten: "Ngân ti lung",
    id: "ws_phoi_long",
    ...DO,
    hinh({ t, s, dai }) {
      // ngắn hơn mẫu một chút để đầu phới không bị cắt khi đâm ngang
      const D = dai - 1.2;
      const u = t / D;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.3) return a < 1.8 ? [SUB, s < 0 ? 0 : 1] : null;
      const p = (u - 0.3) / 0.7;
      // cỡ nhỏ: nửa ngoài thu nhanh hơn để chót lồng tròn, không phẳng
      const x = Math.max(0, (p - 0.54) / (p < 0.54 ? -0.62 : 0.47));
      const w = 5.6 * Math.sqrt(Math.max(0, 1 - x ** (p > 0.54 && dai < 12 ? 1.15 : 2)));
      if (a > w) return null;
      if (a > w - 1.6 || a < 0.8 || t > D - 1.4) return [MAIN, s < 0 ? 0 : 1];
      return [MAIN, a > w - 2.6 ? 3 : 2];
    },
  },
  // xúc xích xiên que gỗ, vệt sốt vàng ngoằn ngoèo
  134: {
    ten: "Lạp trường",
    id: "ws_xuc_xich",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      const d = dai * 0.1;
      if (t < d) return a < 1.1 ? [GRIP, 0] : null;
      const m = Math.min(t - d, dai - t);
      if (a > (m < 3.3 ? Math.sqrt(3.3 * 3.3 - (3.3 - m) ** 2) : 3.3)) return null;
      const z = Math.abs((((t - d) % 7) / 7) * 2 - 1) * 3.6 - 1.8;
      if (m > 2 && Math.abs(s - z) < 0.9) return [GOLD, 0];
      return [MAIN, s < -1.6 ? 0 : s > 1.6 ? 2 : 1];
    },
  },
  // vợt bóng bàn: cán gỗ, mặt cao su màu phụ tô phẳng, vạch gỗ ngang chỗ nối cán
  135: {
    ten: "Bình bàng phách",
    id: "ws_vot_bong_ban",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      const r = Math.min(dai * 0.36, 7);
      const x = t - (dai - r);
      if (Math.hypot(x, s) <= r) {
        return x < -r * 0.4 ? [MAIN, x < -r * 0.55 ? 0 : 2] : [SUB, 1];
      }
      return t < dai - r ? (a < 1.9 ? [MAIN, s < 0 ? 0 : 2] : null) : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_32_MAU = {
  132: [0xa87040, 0xe04848],
  133: [0xd4dce4, 0x3c8c84],
  134: [0xc0502c, 0xf0c040],
  135: [0xc89458, 0xd83c3c],
};
export const MA_KIEM_LO_32 = Object.keys(KIEM_LO_32);
