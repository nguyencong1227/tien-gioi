// Lô ngoại hình ba mươi tư (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 153-156, mặt 151-154, phụ kiện 135-138, ngoại hình vũ khí 140-143. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-33.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";
import { satMat } from "./lo-32.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const DAO_TIEN = [
  "........s........",
  ".......sss.......",
  "......ssSss......",
  ".....sssSsSS.....",
  "....swssSssSS....",
  "...swwssSsssSS...",
  "...sswsssSssSS...",
  "...ssssssSssSS...",
  "....ssssssSSS....",
  "..gg.sssSSSS.gg..",
  "..gGGgsssSSgGGg..",
  "....hhhhhhhhh....",
];
// nhìn sau lưng: quả trơn, không có vệt sáng
const DAO_TIEN_SAU = [
  "........s........",
  ".......sss.......",
  "......sssss......",
  ".....ssssssS.....",
  "....ssssssssS....",
  "...ssssssssssS...",
  "...sssssssssSS...",
  "...sssssssssSS...",
  "....ssssssSSS....",
  "..gg.sssSSSS.gg..",
  "..gGGgsssSSgGGg..",
  "....hhhhhhhhh....",
];
const DAU_RONG = [
  "..g...........g..",
  "..gg.........gg..",
  "...gGg.g.g.gGg...",
  "....gGsgsgSGg....",
  ".ss..ssssSSS..SS.",
  "..ssswwssswwSSS..",
  "....swkssskwS....",
  ".g...ssssSSS...g.",
  "..ggGskssSkSGgg..",
  ".....swswswS.....",
  "....hhhhhhhhh....",
];
// nhìn sau lưng: gáy rồng có hàng vây vàng
const DAU_RONG_SAU = [
  "..g...........g..",
  "..gg.........gg..",
  "...gGg.g.g.gGg...",
  "....gGsgsgSGg....",
  ".ss..sssgSSS..SS.",
  "..sssssggGSSSSS..",
  "....ssssgSSSS....",
  ".....sssgSSS.....",
  ".....ssggGSS.....",
  ".....sssgSSS.....",
  "....hhhhhhhhh....",
];
const DEN_LONG = [
  ".......ggg.......",
  "........g........",
  ".....GGGGGGG.....",
  "....ssgsssgSS....",
  "...sssgsssgSSS...",
  "...ssgsssssgSS...",
  "...ssgsssssgSS...",
  "...sssgsssgSSS...",
  "....ssgsssgSS....",
  ".....GGGGGGG.....",
  "......GgGgG......",
  "....hhhhhhhhh....",
];
const DAU_HO = [
  "...gg.......gg...",
  "..gsgg.kkk.ggsg..",
  "..gsggggkggggsG..",
  "...gggkkkkkggG...",
  "..kggggGkGggggk..",
  "...gwkggggGkwG...",
  "..kggggwswgggGk..",
  "...ggwwwkwwwGG...",
  "....gwwkwkwwG....",
  ".....gwwwwwG.....",
  "....hhhhhhhhh....",
];
// nhìn sau lưng: gáy hổ vằn, không có mặt
const DAU_HO_SAU = [
  "...gg.......gg...",
  "..gggg.kkk.gggG..",
  "..ggggggkgggggG..",
  "...gggkkkkkggG...",
  "..kgggggkggggGk..",
  "..kkkgggkgggkkk..",
  "...ggggkkkgggG...",
  "..kkggggkggGGkk..",
  "....gggkkkgGG....",
  ".....gggkgGG.....",
  "....hhhhhhhhh....",
];
export const TOC_LO_34 = {
  // quả đào tiên màu dây, chót nhọn, rãnh giữa, hai lá vàng
  153: { ten: "bàn đào kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieu(DAO_TIEN, -0.72, DAO_TIEN_SAU) }, // prettier-ignore
  // đầu rồng màu dây, sừng và râu vàng, răng trắng
  154: { ten: "long thủ kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(DAU_RONG, -0.72, DAU_RONG_SAU) }, // prettier-ignore
  // đèn lồng màu dây, nan và đai vàng
  155: { ten: "đăng lung kế", lien_khoi: true, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(DEN_LONG, -0.72) }, // prettier-ignore
  // đầu hổ vàng vằn sẫm, tai màu dây, mõm trắng
  156: { ten: "hổ thủ kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.5, rong: 1.0, mai: "thua", mai_ben: 1.0, ...kieu(DAU_HO, -0.72, DAU_HO_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_34 = Object.keys(TOC_LO_34).map(Number);

const du = (a, b) => ((a % b) + b) % b;
/** Khuôn mặt 151-154: cùng trường với `MAT_LO_3`. */
export const MAT_LO_34 = {
  151: {
    ten: "cẩm lý diện",
    ...KIN,
    // mặt nạ cá chép: nền trắng, mảng đỏ lớn trên trán và một bên má, vài chấm mực
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const do_ =
          Math.hypot(x - a + 1, (v + 3) * 1.1) < 3.2 || Math.hypot(x - a - 3, v - c.my) < 2.3;
        const muc = (x === a + 3 && v === -3) || (x === a - 2 && v === c.my + 1);
        if (satMat(c, x, v)) c.cham(x, v, WHITE, 0);
        else c.cham(x, v, muc ? GRIP : do_ ? LIP : WHITE, muc ? 3 : do_ ? 1 : 0);
      });
    },
  },
  152: {
    ten: "hoả hùng diện",
    ...KIN,
    // mặt nạ gấu trúc đỏ: nền đỏ, quầng mắt và mõm trắng, vệt sẫm từ mắt xuống má, mũi sẫm
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const xa = Math.max(a - x, x - b, 0);
        const trang = satMat(c, x, v, 1) || (v >= c.my - 1 && xa < 2);
        const vet = !trang && v > c.day && xa === 2;
        c.cham(x, v, trang ? WHITE : vet ? GRIP : LIP, trang ? 0 : vet ? 3 : 1);
      });
      for (let x = a; x <= b; x++) c.cham(x, c.my - 1, GRIP, 3);
    },
  },
  153: {
    ten: "thái dương diện",
    ...KIN,
    // mặt nạ mặt trời: đĩa vàng giữa mặt, tia đỏ xoè ra mép
    them(c) {
      const g = (Math.min(...c.giua) + Math.max(...c.giua) + 1) / 2;
      phu(c, -4, c.my + 4, (x, v) => {
        const [dx, dy] = [x + 0.5 - g, v - 1];
        const tia =
          Math.hypot(dx, dy) > 2.6 && du(Math.round((Math.atan2(dy, dx) * 8) / Math.PI), 2);
        if (satMat(c, x, v)) c.cham(x, v, GOLD, 0);
        else c.cham(x, v, tia ? LIP : GOLD, tia ? 1 : 0);
      });
    },
  },
  154: {
    ten: "báo văn diện",
    ...KIN,
    // mặt nạ báo: nền vàng đốm sẫm so le, mõm trắng, mũi sẫm
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const xa = Math.max(a - x, x - b, 0);
        const mom = v >= c.my - 1 && xa < 2;
        const dom = !satMat(c, x, v) && !mom && du(v, 2) === 0 && du(x - a + v, 4) === 0;
        c.cham(x, v, mom ? WHITE : dom ? GRIP : GOLD, dom ? 3 : mom ? 0 : 1);
      });
      for (let x = a; x <= b; x++) c.cham(x, c.my - 1, GRIP, 3);
    },
  },
};
export const MA_MAT_LO_34 = Object.keys(MAT_LO_34).map(Number);

/** Phụ kiện 135-138: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_34 = {
  // tê giác con sừng trắng, tai màu phụ
  135: {
    ten: "Tiểu tê ngưu",
    id: "acc_te_giac_con",
    ve: conBenChan(
      [
        "........k.k....",
        ".......kskk..k.",
        "..kkkkkkmmmk.kw",
        ".kmmmmmkmmmmkww",
        "kmmmmmmkmkmmmwk",
        "kkmmmmmkmmmmmmk",
        "kkmmmmmmkmmmmmk",
        "k.kmmmmmmkkkkk.",
        "..kmnnnnmk.....",
        "..kmmkkmmk.....",
        "..kkk..kkk.....",
      ],
      [
        "...............",
        "........k.k....",
        ".......kskk..k.",
        "..kkkkkkmmmk.kw",
        ".kmmmmmkmmmmkww",
        "kmmmmmmkmkmmmwk",
        "kkmmmmmkmmmmmmk",
        "kkmmmmmmkmmmmmk",
        "..kmnnnnmk.....",
        "..kkmmkkmmk....",
        "...kkk..kkk....",
      ],
    ),
  },
  // kỳ lân con sừng vàng, bờm đuôi màu phụ, vảy sẫm
  136: {
    ten: "Tiểu kỳ lân",
    id: "acc_ky_lan_con",
    ve: conBenChan(
      [
        "........g..g..",
        ".......gG.gG..",
        ".....sskkkk...",
        "....sSkmmmmk..",
        "...ssSkmkmmmk.",
        ".s..sSkmmmmmkk",
        "sSs.ssSkmmwwk.",
        "sS..kSSkkkkk..",
        ".skkmmmmmmk...",
        ".kmmnmnmnmk...",
        "..kmmnmnmmk...",
        "..kmmkkkmmk...",
        "..kggk..kggk..",
        "...kk....kk...",
      ],
      [
        "..............",
        "........g..g..",
        ".......gG.gG..",
        ".....sskkkk...",
        "....sSkmmmmk..",
        "...ssSkmkmmmk.",
        ".s..sSkmmmmmkk",
        "sSs.ssSkmmwwk.",
        "sS..kSSkkkkk..",
        ".skkmmmmmmk...",
        "..kmmnmnmmk...",
        "...kmmkkmmk...",
        "...kggkkggk...",
        "....kk..kk....",
      ],
    ),
  },
  // đà điểu con cổ và chân màu phụ, đuôi trắng
  137: {
    ten: "Tiểu đà điểu",
    id: "acc_da_dieu_con",
    ve: conBenChan(
      [
        ".......kkk...",
        "......ksskk..",
        "......kskggg.",
        "......ksskk..",
        ".......ksk...",
        ".......ksk...",
        ".......ksk...",
        ".ww.kkkksk...",
        "wwwkmmmmssk..",
        ".wwkmnnmmmk..",
        "..kmmnnnmmk..",
        "...kkmmmkk...",
        ".....sk.sk...",
        ".....sk.sk...",
        ".....ssksskk.",
      ],
      [
        ".............",
        ".......kkk...",
        "......ksskk..",
        "......kskggg.",
        "......ksskk..",
        ".......ksk...",
        ".......ksk...",
        ".ww.kkkksk...",
        "wwwkmmmmssk..",
        ".wwkmnnmmmk..",
        "..kmmnnnmmk..",
        "...kkmmmkk...",
        ".....sksk....",
        "....sk..sk...",
        "....ss..sskk.",
      ],
    ),
  },
  // phượng con bay cạnh đầu, vỗ cánh màu phụ, đuôi vàng
  138: {
    ten: "Tiểu phượng",
    id: "acc_phuong_con",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "...ss.........",
              "..sSss...g.g..",
              "..sSSss.kgkk..",
              "...sSSskmmmk..",
              "....sSkmmkmgg.",
              "g.kkkmmmmmmk..",
              "Ggmmmmmmnnk...",
              ".Gmmmmnnnk....",
              "gGggkkkkk.....",
              "G..G..........",
            ]
          : [
              ".........g.g..",
              "........kgkk..",
              ".......kmmmk..",
              "g.....kmmkmgg.",
              "Gg.kkkmmmmmk..",
              ".Gmmmmmmmnk...",
              "gGmmsSSmnk....",
              "Gggk.sSSs.....",
              "..G...sSss....",
              ".......ss.....",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 14);
      dong(cham, S, h, MAU_PK, x, Math.max(2, J.headAnchor.y - 6 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_34_MAU = {
  135: [0x9098a8, 0xe8a0a0],
  136: [0x48b0a0, 0xe86038],
  137: [0x4c4458, 0xf0a890],
  138: [0xe84c34, 0xf89840],
};
export const MA_PHU_KIEN_34 = Object.keys(PHU_KIEN_34);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 140-143: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_34 = {
  // kiếm gỗ đào: lưỡi gỗ có sống giữa, lá bùa vàng chữ đỏ dán ngang thân
  140: {
    ten: "Đào mộc kiếm",
    id: "ws_kiem_go_dao",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.12) return a < 3.6 ? [MAIN, 2] : null;
      if (u > 0.3 && u < 0.6 && a < 3.4) return a < 1 && t % 2.2 < 1.3 ? [SUB, 1] : [GOLD, 0];
      return a < Math.min(2.2, (dai - t) * 0.8) ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
  // búp măng: cuống xanh, thân nâu thuôn nhọn, bẹ xếp chữ V, chót xanh
  141: {
    ten: "Linh duẩn",
    id: "ws_bup_mang",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.2) return a < 1.7 ? [SUB, s < 0 ? 0 : 1] : null;
      const p = (u - 0.2) / 0.8;
      if (a > Math.min(2.6 + p * 12, 0.6 + 4.4 * (1 - p) ** 0.75)) return null;
      if (u > 0.82) return [SUB, s < 0 ? 0 : 1];
      const be = (t + a * 0.9) % 3.6;
      return be < 1 ? [SUB, 0] : [MAIN, s < -1 ? 0 : s > 1.2 ? 2 : 1];
    },
  },
  // nỏ: báng gỗ, cánh nỏ màu phụ cong về phía tay, dây trắng, mũi tên thép ló dài phía trước
  142: {
    ten: "Liên châu nỗ",
    id: "ws_no",
    ...DO,
    hinh({ t, s, dai }) {
      const D = dai - 1;
      if (t < 0 || t > D) return null;
      const a = Math.abs(s);
      // cánh ở gần giữa thân để đâm / bổ sát mép ô vẫn còn thấy nỏ
      const c = D * 0.52;
      if (a < 6 && Math.abs(t - c + s * s * 0.1) < 1.1) return [SUB, s < 0 ? 0 : 1];
      if (t > c) return a < Math.min(1.2, (D - t) * 0.6 + 0.4) ? [WHITE, s < 0 ? 0 : 1] : null;
      if (a < 5.4 && Math.abs(t - c + 4) < 0.6) return [WHITE, 1];
      return a < 1.5 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
  // rìu đá: cán gỗ ló qua đầu rìu, phiến đá mài một bên lưỡi, dây màu phụ quấn chỗ nối
  143: {
    ten: "Thạch phủ",
    id: "ws_riu_da",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      // đầu rìu ở giữa thân để đâm / bổ sát mép ô vẫn còn thấy phiến đá
      const g = t - dai * 0.5;
      if (a < 1.8 && Math.abs(g) < 2.6) return [SUB, Math.round(t + s) & 1 ? 0 : 2];
      if (s > -3.4 && s < 5.8 && Math.abs(g) < 1.9 + (s + 3.4) * 0.22)
        return [WHITE, s > 4 ? 0 : g < -0.6 ? 1 : 2];
      return a < 1.2 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_34_MAU = {
  140: [0xa8683c, 0xd03830],
  141: [0xa87848, 0x7cb850],
  142: [0xa8703c, 0x5c7ca8],
  143: [0x8c5c38, 0xc89050],
};
export const MA_KIEM_LO_34 = Object.keys(KIEM_LO_34);
