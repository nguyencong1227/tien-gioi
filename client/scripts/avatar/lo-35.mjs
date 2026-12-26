// Lô ngoại hình ba mươi lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 157-160, mặt 155-158, phụ kiện 139-142, ngoại hình vũ khí 144-147. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-34.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu, kieuQuay } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";
import { satMat } from "./lo-32.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const SA_LAU = [
  "...ggggggggGGG...",
  "....GGGGGGGGG....",
  "....wwwwwwwwv....",
  "....wsssssssv....",
  "......wssSv......",
  ".......wsv.......",
  "......wwsvv......",
  ".....wwwsvvv.....",
  "....wwsssssvv....",
  "....wsssssSSv....",
  "...ggggggggGGG...",
  "....GGGGGGGGG....",
  "....hhhhhhhhh....",
];
const DAU_NGUA = [
  "......s.s........",
  ".....gsssS.......",
  "....ggsssSS......",
  "...gggsksssS.....",
  "...ggssssssssS...",
  "..gggsssssssswww.",
  "..ggssssssSswwkw.",
  "..ggsssssSSswwww.",
  "..gggssssS..www..",
  "..ggsssssSS......",
  "..ggsssssssShhh..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: không thấy mắt (bút vẽ tự lật ngang)
const DAU_NGUA_SAU = [
  "......s.s........",
  ".....gsssS.......",
  "....ggsssSS......",
  "...gggsssssS.....",
  "...ggssssssssS...",
  "..gggsssssssswww.",
  "..ggssssssSswwww.",
  "..ggsssssSSswwww.",
  "..gggssssS..www..",
  "..ggsssssSS......",
  "..ggsssssssShhh..",
  "..hhhhhhhhhhhhh..",
];
const SOC = [
  "..........sssss..",
  "..s...s..sssssss.",
  "..ss.ss.ssssSSss.",
  "..sssss.sssSssSs.",
  ".sskssks.SSsssSs.",
  ".sssssss..sssSSs.",
  "..swwws..ssssSS..",
  "..ssggs.ssssSS...",
  ".sswggwssssSS....",
  ".ssswwsssssSS....",
  "..ssssssssSShhh..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: chỉ còn gáy, lưng và đuôi cuộn
const SOC_SAU = [
  "..........sssss..",
  "..s...s..sssssss.",
  "..ss.ss.ssssSSss.",
  "..sssss.sssSssSs.",
  ".sssssss.SSsssSs.",
  ".sssssss..sssSSs.",
  "..sssss..ssssSS..",
  "..sssss.ssssSS...",
  ".ssssssssssSS....",
  ".ssssssssssSS....",
  "..ssssssssSShhh..",
  "..hhhhhhhhhhhhh..",
];
const DAU_CUU = [
  "....www.ww.ww....",
  "...wwwwwwwwwwv...",
  "..wwwwwwwwwwwvv..",
  "..wwwwsssswwwvv..",
  ".ssswssssssswSSS.",
  "..ssskssssskSSS..",
  "..wwwssssssSwvv..",
  "..wwwwskskSwwvv..",
  "...wwwwsssSwwv...",
  "....wwwwwwwvv....",
  "....hhhhhhhhh....",
];
// nhìn sau lưng: cả khối lông xoăn, còn hai chót tai
const DAU_CUU_SAU = [
  "....www.ww.ww....",
  "...wwwwwwwwwwv...",
  "..wwwwwwwwwwwvv..",
  "..wwwwwwvwwwwvv..",
  ".sswwvwwwwwvwwSS.",
  "..swwwwwwwwwwvS..",
  "..wwwwwvwwwwwvv..",
  "..wwwwwwwwvwwvv..",
  "...wwvwwwwwwwv...",
  "....wwwwwwwvv....",
  "....hhhhhhhhh....",
];
export const TOC_LO_35 = {
  // đồng hồ cát: hai đế vàng, bầu kính trắng, cát màu dây
  157: { ten: "sa lậu kế", lien_khoi: true, cho: "nu", dai: 2.3, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(SA_LAU, -0.72) }, // prettier-ignore
  // đầu ngựa nhìn nghiêng màu dây, bờm vàng, mõm trắng
  158: { ten: "tuấn mã kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieuQuay(DAU_NGUA, -0.72, DAU_NGUA_SAU, "phai") }, // prettier-ignore
  // sóc ôm hạt dẻ vàng, đuôi dày cuộn đặc màu dây
  159: { ten: "tùng thử kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.1, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieuQuay(SOC, -0.72, SOC_SAU, "trai") }, // prettier-ignore
  // đầu cừu lông trắng xoăn, mặt và tai màu dây
  160: { ten: "miên dương kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.5, rong: 1.0, mai: "thua", mai_ben: 1.0, ...kieu(DAU_CUU, -0.72, DAU_CUU_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_35 = Object.keys(TOC_LO_35).map(Number);

const du = (a, b) => ((a % b) + b) % b;
/** Khuôn mặt 155-158: cùng trường với `MAT_LO_3`. */
export const MAT_LO_35 = {
  155: {
    ten: "xí nga diện",
    ...KIN,
    // mặt nạ cánh cụt: trán và mép sẫm chúi nhọn xuống giữa, hai má trắng, mỏ vàng
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const xa = Math.max(a - x, x - b, 0);
        const trang = satMat(c, x, v) || (v > -2 + (xa < 1 ? 2 : 0) && xa < 4 - (v > c.my ? 1 : 0));
        c.cham(x, v, trang ? WHITE : GRIP, trang ? 0 : 3);
      });
      for (let x = a - (c.ngang ? 0 : 1); x <= b + 1; x++) c.cham(x, c.my - 1, GOLD, 0);
      for (let x = a; x <= b; x++) c.cham(x, c.my, GOLD, 2);
    },
  },
  156: {
    ten: "tây qua diện",
    ...KIN,
    // mặt nạ miếng dưa hấu: ruột đỏ hạt sẫm rải so le, một vành cùi trắng rồi vỏ sẫm ở mép dưới
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const r = Math.hypot((x - a) * 0.6, v + 3) - (c.my + 3.8);
        const hat = !satMat(c, x, v) && du(v, 2) === 0 && du(x - a + v, 4) === 0;
        if (r > 0.9) c.cham(x, v, GRIP, 2);
        else if (r > 0) c.cham(x, v, WHITE, 0);
        else c.cham(x, v, hat ? GRIP : LIP, hat ? 3 : satMat(c, x, v) ? 0 : 1);
      });
    },
  },
  157: {
    ten: "hoàng áp diện",
    ...KIN,
    // mặt nạ vịt vàng: nền vàng, mỏ đỏ bè ngang dưới mắt, khe mỏ sẫm
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const xa = Math.max(a - x, x - b, 0);
        const mo = (v === c.my && xa < 3) || (Math.abs(v - c.my) === 1 && xa < 2);
        c.cham(x, v, mo ? LIP : GOLD, mo ? (v === c.my ? 2 : 0) : satMat(c, x, v) || v < 2 ? 0 : 1);
      });
    },
  },
  158: {
    ten: "ly miêu diện",
    ...KIN,
    // mặt nạ mèo mướp: nền nâu, vằn sẫm trên trán và hai má, mắt vàng, ria trắng, mũi đỏ
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const xa = Math.max(a - x, x - b, 0);
        if (satMat(c, x, v)) return c.cham(x, v, GOLD, 0);
        if (v === c.my && xa > 1) return c.cham(x, v, WHITE, 0);
        const van = (v < 0 && xa % 2 === 0) || (v > 0 && v < c.my && xa > 2 && du(v, 2) === 1);
        c.cham(x, v, GRIP, van ? 3 : v > c.my - 2 && xa < 2 ? 0 : 1);
      });
      for (let x = a; x <= b; x++) c.cham(x, c.my - 1, LIP, 1);
    },
  },
};
export const MA_MAT_LO_35 = Object.keys(MAT_LO_35).map(Number);

/** Phụ kiện 139-142: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_35 = {
  // hươu cao cổ con vàng đốm màu phụ
  139: {
    ten: "Tiểu trường cảnh lộc",
    id: "acc_huou_cao_co_con",
    ve: conBenChan(
      [
        "........k.k..",
        "........kkk..",
        ".......kmmmk.",
        ".......kmkmmk",
        ".......ksmmmk",
        "......kmskkk.",
        "......ksmk...",
        "......kmsk...",
        "..kkkkksmk...",
        ".kmssmmmsk...",
        "kkmssmssmk...",
        "k.kmmmssmk...",
        "s.kmkkkmmk...",
        "..kmk.kkmk...",
        "..kmk..kmk...",
        "..kkk..kkk...",
      ],
      [
        ".............",
        "........k.k..",
        "........kkk..",
        ".......kmmmk.",
        ".......kmkmmk",
        ".......ksmmmk",
        "......kmskkk.",
        "......ksmk...",
        "..kkkkkmsk...",
        ".kmssmmsmk...",
        "kkmssmssmk...",
        "k.kmmmssmk...",
        "s.kmmkkmmk...",
        "...kmkkmk....",
        "...kmkkmk....",
        "...kkk.kk....",
      ],
    ),
  },
  // hà mã con mõm to màu phụ
  140: {
    ten: "Tiểu hà mã",
    id: "acc_ha_ma_con",
    ve: conBenChan(
      [
        "........kk.kk..",
        ".......kskksk..",
        "..kkkkkkmmmmk..",
        ".kmmmmmkmmkmkk.",
        "kmmmmmmkmmmsssk",
        "kmmmmmmkmmskssk",
        "kmmmmmmmkmssssk",
        "kmmmmmmmmkkkwk.",
        ".kmnnnnnmk.....",
        ".kmmkkkmmk.....",
        ".kkk..kkkk.....",
      ],
      [
        "...............",
        "........kk.kk..",
        ".......kskksk..",
        "..kkkkkkmmmmk..",
        ".kmmmmmkmmkmkk.",
        "kmmmmmmkmmmsssk",
        "kmmmmmmkmmskssk",
        "kmmmmmmmkmssssk",
        ".kmnnnnnmkkkwk.",
        ".kkmmkkmmk.....",
        "..kkk.kkk......",
      ],
    ),
  },
  // bọ ngựa đứng, hai càng gập trước ngực, cánh màu phụ
  141: {
    ten: "Tiểu đường lang",
    id: "acc_bo_ngua_con",
    ve: conBenChan(
      [
        ".........k..k..",
        "..........kk...",
        "........kmmmmk.",
        "........kmkmkmk",
        ".........kmmmk.",
        "........kmkkkk.",
        ".......kmkkmmmk",
        "......kmmkmkkmk",
        ".....kmmmmk.kmk",
        "...kksmmmk..kk.",
        ".kkssSmmk......",
        "kssSSkmkmk.....",
        ".kkkkmk.kmk....",
        "...kmk...kmk...",
        "...kk.....kk...",
      ],
      [
        "........k..k...",
        ".........kk....",
        "........kmmmmk.",
        "........kmkmkmk",
        ".........kmmmk.",
        "........kmkkk..",
        ".......kmkmmmk.",
        "......kmmkmkkmk",
        ".....kmmmmkkkmk",
        "...kksmmmk..kk.",
        ".kkssSmmk......",
        "kssSSkmmk......",
        ".kkkkmkmk......",
        "....kmkkmk.....",
        "....kk..kk.....",
      ],
    ),
  },
  // chuồn chuồn bay cạnh đầu, bốn cánh trắng vỗ, thân dài khoanh màu phụ
  142: {
    ten: "Tiểu tinh đình",
    id: "acc_chuon_chuon_con",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "...www..www...",
              "...wwww.www...",
              "....wwwwwww...",
              ".....wwwww.kk.",
              "......wwwwkssk",
              "smsmsmmmmmmsSk",
              ".kkkkkkmmmkkk.",
              ".......k.k....",
            ]
          : [
              "...........kk.",
              "..........kssk",
              "smsmsmmmmmmsSk",
              ".kkkkkwwwwkkk.",
              ".....wwwwww...",
              "....wwww.www..",
              "...wwww..www..",
              "...www...www..",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 14);
      dong(cham, S, h, MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_35_MAU = {
  139: [0xf0c050, 0xa8602c],
  140: [0x8c88b0, 0xe8a8b8],
  141: [0x7cc048, 0xb8d870],
  142: [0x38a8c0, 0xe85848],
};
export const MA_PHU_KIEN_35 = Object.keys(PHU_KIEN_35);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 144-147: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_35 = {
  // bông lúa mạch: cọng màu phụ, hạt vàng so le hai bên một sống sẫm, thon về chót
  144: {
    ten: "Kim mạch tuệ",
    id: "ws_lua_mach",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s),
        goc = dai * 0.14;
      if (t < goc) return a < 1.1 ? [SUB, s < 0 ? 0 : 1] : null;
      // hạt so le hai bên sống, thon về chót
      const w = Math.min(2.6, (dai - t) * 0.6 + 0.4);
      const p = (((t - goc + (s < 0 ? 0 : 1.5)) % 3) + 3) % 3;
      return a < (p < 1 ? w - 1 : w) || a < 0.6
        ? [MAIN, a < 0.6 || p < 1 ? 2 : s < 0 ? 0 : 1]
        : null;
    },
  },
  // muôi gỗ: cán dài có khoen màu phụ, lòng muôi tròn khoét sẫm
  145: {
    ten: "Trường bính thược",
    id: "ws_muoi_go",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - (dai - 4.4);
      const r = Math.hypot(g, s * 0.95);
      if (r < 4.4)
        return Math.hypot(g + 0.3, s) < 2.7 ? [GRIP, s < 0 ? 2 : 1] : [MAIN, s < 0 ? 0 : 1];
      if (t > dai * 0.1 && t < dai * 0.26) return a < 1.8 ? [SUB, s < 0 ? 0 : 1] : null;
      return a < 1.2 ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
  // ớt đỏ: cuống và đài màu phụ, thân mập cong, chót nhọn, một vệt sáng
  146: {
    ten: "Hồng lạt tiêu",
    id: "ws_ot_do",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (u < 0.16) return Math.abs(s) < 1.1 ? [SUB, s < 0 ? 0 : 1] : null;
      const p = (u - 0.16) / 0.84;
      const q = s - 2.2 * Math.sin(Math.PI * p) + p * 1.2;
      const r = Math.min(2.4 + p * 14, 3.5 * (1 - p) ** 0.6 + 0.4);
      if (Math.abs(q) > r) return null;
      if (p < 0.12) return [SUB, q < 0 ? 0 : 1];
      if (p > 0.2 && p < 0.55 && Math.abs(q + r * 0.45) < 0.6) return [WHITE, 0];
      return [MAIN, q < -r * 0.2 ? 0 : q > r * 0.5 ? 2 : 1];
    },
  },
  // bồ công anh: cọng xanh, đài sẫm, chùm bông trắng tròn thưa dần ra mép
  147: {
    ten: "Bồ công anh",
    id: "ws_bo_cong_anh",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - (dai - 4.8);
      const r = Math.hypot(g, s);
      if (r < 5.2) {
        // tơ bông: ô đặc ô thưa ở vành ngoài, nhân nhỏ lệch về phía cọng
        if (r > 3.9 && (Math.round(t) + Math.round(s)) & 1) return null;
        if (g < -0.6 && g > -2.4 && a < 1) return [SUB, 1];
        return [WHITE, r > 3.9 ? 0 : (Math.round(t) + Math.round(s)) & 1 ? 1 : 0];
      }
      if (t > dai * 0.2 && t < dai * 0.36 && s > 0 && s < 3.2 - Math.abs(t - dai * 0.28)) return [MAIN, 0]; // prettier-ignore
      return a < 1.1 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_35_MAU = {
  144: [0xf0c048, 0x88a848],
  145: [0xb87c48, 0xd04838],
  146: [0xe03828, 0x58a040],
  147: [0x68a848, 0x8c6838],
};
export const MA_KIEM_LO_35 = Object.keys(KIEM_LO_35);
