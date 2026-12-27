// Lô ngoại hình bốn mươi lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 197-200, mặt 195-198, phụ kiện 179-182, ngoại hình vũ khí 184-187. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-44.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, WHITE, GRIP, GOLD, STEEL } = RAMP;

const TE_GIAC = [
  "........w........",
  "..ss....w....SS..",
  "..sss..www..SSS..",
  "...sssswwwssSS...",
  "...skkswwwskkS...",
  "...skkwwwwwkkS...",
  "..sssswwwwwssSS..",
  "..SSSSSSSSSSSSS..",
  ".ssssssssssssSSS.",
  ".sssskkssskkSSSS.",
  ".ssskkkkkkkkkSSS.",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: nếp da giáp, chót sừng ló trên đầu
const TE_GIAC_SAU = [
  "........w........",
  "..ss....w....SS..",
  "..sss..sss..SSS..",
  "...sssssssssSS...",
  "...sssssssssSS...",
  "..sssssssssssSS..",
  "..SSSSSSSSSSSSS..",
  ".ssssssSssssssSS.",
  ".ssssssSssssssSS.",
  ".SSSSSSSSSSSSSSS.",
  ".ssssssssssssSSS.",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const MAY_GIAT = [
  "..wwwwwwwwwwwww..",
  "..wggwwwwwlwsww..",
  "..SSSSSSSSSSSSS..",
  "..wwwwSSSSSwwww..",
  "..wwwSkkkkkSwww..",
  "..wwSkkkkkkkSww..",
  "..wwSkkkkkssSww..",
  "..wwSssksswsSww..",
  "..wwwSswsssSwww..",
  "..wwwwSSSSSwwww..",
  "..wwwwwwwwwwwww..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: hai khe thoát hơi, đầu ống nước
const MAY_GIAT_SAU = [
  "..wwwwwwwwwwwww..",
  "..wwwwwwwwwwwww..",
  "..SSSSSSSSSSSSS..",
  "..wwwwwwwwwwwww..",
  "..wwSSSSSSSSSww..",
  "..wwwwwwwwwwwww..",
  "..wwSSSSSSSSSww..",
  "..wwwwwwwwwwwww..",
  "..wwwwwwwwggwww..",
  "..wwwwwwwwkkwww..",
  "..wwwwwwwwwwwww..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const MAY_HAT = [
  "....ggggggggg....",
  "...gggGGGGGggg...",
  "..ggGGkkkkkGGgg..",
  "..ggGkkkkkkkGgg..",
  "..ggGGkkkkkGGgg..",
  "...gggGGGGGggg...",
  "....ggggggggg....",
  "......GGGGG......",
  "..kkkkklllkkkkk..",
  "..sssssssssssSS..",
  "..ssgggggggggSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: loa xoè nan, không thấy lòng loa
const MAY_HAT_SAU = [
  "....ggggggggg....",
  "...ggGgGgGgGgg...",
  "..ggGggGgGggGgg..",
  "..gGgggGgGgggGg..",
  "..ggGggGgGggGgg..",
  "...ggGgGgGgGgg...",
  "....ggGGGGGgg....",
  "......GGGGG......",
  "..kkkkkkkkkkkkk..",
  "..sssssssssssSS..",
  "..sSSSSSSSSSSSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const DIEN_THOAI = [
  "..sssssssssssSS..",
  ".sssssssssssssSS.",
  ".sss...sss...SSS.",
  ".sss.sssssSS.SSS.",
  "...sssssssssSS...",
  "...sswwwwwwwSS...",
  "..sswwkwkwkwwSS..",
  "..swwkwgggwkwwS..",
  "..swwwwgggwwwwS..",
  "..swwkwgggwkwwS..",
  "..sswwkwkwkwwSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: lưng máy trơn, ổ cắm dây
const DIEN_THOAI_SAU = [
  "..sssssssssssSS..",
  ".sssssssssssssSS.",
  ".sss...sss...SSS.",
  ".sss.sssssSS.SSS.",
  "...sssssssssSS...",
  "...sssssssssSS...",
  "..sssssssssssSS..",
  "..sSSSSSSSSSSSS..",
  "..sssssssssssSS..",
  "..ssssskkksssSS..",
  "..ssssskgksssSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_45 = {
  // đầu tê giác màu dây nhìn thẳng: sừng trắng lớn dựng giữa mặt, hai tai, mõm bè
  197: { ten: "tê ngưu kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(TE_GIAC, -0.72, TE_GIAC_SAU) }, // prettier-ignore
  // máy giặt trắng: bảng nút, cửa kính tròn viền màu dây, nước màu dây sóng sánh bên trong
  198: { ten: "tẩy y kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieu(MAY_GIAT, -0.72, MAY_GIAT_SAU) }, // prettier-ignore
  // máy hát: loa vàng loe tròn lòng sẫm, đĩa than nhãn đỏ, hộp gỗ màu dây
  199: { ten: "lưu thanh kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(MAY_HAT, -0.72, MAY_HAT_SAU) }, // prettier-ignore
  // điện thoại quay số màu dây: ống nghe gác ngang, mặt số trắng tám lỗ, tâm vàng
  200: { ten: "điện thoại kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(DIEN_THOAI, -0.72, DIEN_THOAI_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_45 = Object.keys(TOC_LO_45).map(Number);

const giua = (c) => Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
/** Khuôn mặt 195-198: cùng trường với `MAT_LO_3`. */
export const MAT_LO_45 = {
  195: {
    ten: "viên điểm diện",
    ...KIN,
    // mặt nạ chấm bi: nền đỏ, chấm trắng hai điểm xếp so le từng hàng
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const [i, u] = [Math.abs(x - a), (v + 40) % 6];
        const bi = u < 2 ? i < 1 || (i >= 4 && i < 6) : u > 2 && u < 5 && i >= 2 && i < 4;
        c.cham(x, v, bi ? WHITE : LIP, bi ? 0 : 1);
      });
    },
  },
  196: {
    ten: "lạp liên diện",
    ...KIN,
    // mặt nạ khoá kéo: hai vạt đỏ, răng thép so le chạy dọc giữa mặt, tay kéo vàng ở cằm
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        if (v >= c.my && v <= c.my + 2 && i < 2)
          return c.cham(x, v, GOLD, v === c.my + 1 && i < 1 ? 3 : 0);
        if (i < 1) return c.cham(x, v, (v + 40) % 2 ? STEEL : GRIP, (v + 40) % 2 ? 0 : 3);
        c.cham(x, v, LIP, i < 2 ? 2 : i > 4 ? 1 : 0);
      });
    },
  },
  197: {
    ten: "mãng ngưu diện",
    ...KIN,
    // mặt nạ bò tót: lông nâu, đốm trắng giữa trán, mõm xám hai lỗ mũi, khoen vàng ở mũi
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const mom = v >= c.my - 2 && i < 4.6;
        const khoen = v >= c.my && v <= c.my + 1 && i < 2 && !(v === c.my && i < 1);
        const lo = v === c.my - 1 && i > 2 && i < 3;
        const dom = v <= -2 && i < 3 - (v + 4) * 0.9;
        const [r, m] = khoen
          ? [GOLD, 0]
          : lo
            ? [GRIP, 3]
            : dom
              ? [WHITE, 0]
              : mom
                ? [WHITE, 2]
                : [GRIP, i > 3 ? 2 : 1];
        c.cham(x, v, r, m);
      });
    },
  },
  198: {
    ten: "hổ kình diện",
    ...KIN,
    // mặt nạ cá voi sát thủ: lưng sẫm, đốm trắng bầu dục phía trên mỗi mắt, cằm trắng
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const dom = v >= -3 && v <= c.day && i > 2 && i < 6;
        const cam = v > c.my - 2 + i * 0.4;
        c.cham(x, v, dom || cam ? WHITE : STEEL, dom || cam ? 0 : 3);
      });
    },
  },
};
export const MA_MAT_LO_45 = Object.keys(MAT_LO_45).map(Number);

/** Phụ kiện 179-182: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_45 = {
  // bọ cạp đuôi cong qua lưng, ngòi và càng màu phụ
  179: {
    ten: "Tiểu hạt tử",
    id: "acc_bo_cap",
    ve: conBenChan(
      [
        "...kkkk.........",
        "..kmmmmk........",
        ".kmmkkmmk.......",
        ".kmk..kssk......",
        ".kmk...ks..kkk..",
        ".kmmk.....kmmmk.",
        "..kmmkkkkkkmkks.",
        "..kmmsmmsmmmk...",
        "...kmmsmmswmkkk.",
        "....kmmmmmmmmmmk",
        "....kkkkkkkkkkss",
        "...k..k..k......",
        "................",
      ],
      [
        "....kkkk........",
        "..kkmmmmk.......",
        ".kmmkkkmmk......",
        ".kmk...kssk.....",
        ".kmk....ks.kkk..",
        ".kmmk.....kmmmk.",
        "..kmmkkkkkkmkkss",
        "..kmmsmmsmmmk...",
        "...kmmsmmswmkkk.",
        "....kmmmmmmmmmks",
        "....kkkkkkkkkks.",
        "....k..k..k.....",
        "................",
      ],
    ),
  },
  // vượn cáo đuôi khoang đen trắng dựng cao, mặt trắng, mắt màu phụ
  180: {
    ten: "Tiểu hồ hầu",
    id: "acc_vuon_cao",
    ve: conBenChan(
      [
        "..kkk....k...k..",
        ".kwwwk..kmk.kmk.",
        ".kkkkk..kmmmmmk.",
        "kwwk...kmkkmkkmk",
        "kkkk...kwksmskwk",
        "kwwk...kwwwwwwwk",
        "kwwwkkkkkwwkwwk.",
        ".kkmmmmmmkkkkk..",
        "..kmmmmmmmwk....",
        "..kmmkkkkmmk....",
        "..kwk....kwk....",
        "..kkk....kkk....",
      ],
      [
        "...kkk...k...k..",
        "..kwwwk.kmk.kmk.",
        "..kkkkk.kmmmmmk.",
        ".kwwk..kmkkmkkmk",
        "kkkk...kwksmskwk",
        "kwwk...kwwwwwwwk",
        "kwwwkkkkkwwkwwk.",
        ".kkmmmmmmkkkkk..",
        "..kmmmmmmmwk....",
        "..kkmmkkmmkk....",
        "...kwk..kwk.....",
        "...kkk..kkk.....",
      ],
    ),
  },
  // heo vòi nửa trước sẫm nửa sau trắng, vòi ngắn co duỗi, tai và móng màu phụ
  181: {
    ten: "Tiểu mạc",
    id: "acc_heo_voi",
    ve: conBenChan(
      [
        "..........kk....",
        "..kkkkkkkkssk...",
        ".kwwwwwwkmmmmkk.",
        "kwwwwwwwkmmkmmmk",
        "kwwwwwwwkmmmmmmk",
        "kwwwwwwwkmmmkkmk",
        "kwwwwwwwkmmmk.sk",
        ".kmmkkkkkmmmk...",
        ".kmmk...kmmk....",
        ".kssk...kssk....",
        ".kkkk...kkkk....",
      ],
      [
        "..........kk....",
        "..kkkkkkkkssk...",
        ".kwwwwwwkmmmmkks",
        "kwwwwwwwkmmkmmmk",
        "kwwwwwwwkmmmmmk.",
        "kwwwwwwwkmmmkk..",
        "kwwwwwwwkmmmk...",
        ".kkmmkkkmmmkk...",
        "...kmmkkmmk.....",
        "...kssk.kssk....",
        "...kkkk.kkkk....",
      ],
    ),
  },
  // cá ngựa đứng thẳng cạnh đầu: mõm ống, bụng trắng, đuôi cuộn, vây lưng màu phụ phe phẩy
  182: {
    ten: "Tiểu hải mã",
    id: "acc_ca_ngua",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "....kkk....",
              "...kmmmk...",
              "..kmmwkmkk.",
              "..kmmmmmmsk",
              ".skmmmkkkk.",
              "sskmwmk....",
              "sskmwwmk...",
              ".skmwmk....",
              "...kmmk....",
              "..kmmk.....",
              "..kmkkk....",
              "..kmkmk....",
              "...kkk.....",
            ]
          : [
              "....kkk....",
              "...kmmmk...",
              "..kmmwkmkk.",
              "..kmmmmmmsk",
              "...kmmkkkk.",
              "..skmwmk...",
              "..skmwwmk..",
              "..skmwmk...",
              "...kmmk....",
              "..kmmk.....",
              "..kmkkk....",
              "..kmkmk....",
              "...kkk.....",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 11);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 7 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_45_MAU = {
  179: [0x8c4038, 0xf0b040],
  180: [0xa0a0a8, 0xf0a030],
  181: [0x585868, 0xe08890],
  182: [0xf0a848, 0xe05870],
};
export const MA_PHU_KIEN_45 = Object.keys(PHU_KIEN_45);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 184-187: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_45 = {
  // đinh vít: thân ren xoắn màu chính, chót thép nhọn, mũ màu phụ ở phía tay
  184: {
    ten: "Loa ti đinh",
    id: "ws_dinh_vit",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      if (t < 2.4) return a < 3 ? [SUB, s < 0 ? 0 : 1] : null;
      // chót nhọn dài hơn ở cỡ lớn, không thì nhìn chéo thành đầu vuông
      const chot = dai > 13 ? 4.5 : 3;
      if (g < chot) return a < 0.5 + (g * 1.65) / chot ? [STEEL, s < 0 ? 0 : 1] : null;
      const ren = (g + s * 0.5 + 20) % 3 < 1.5;
      return a < (ren ? 3 : 2) ? [MAIN, ren ? 0 : 2] : null;
    },
  },
  // măng tây: cọng màu chính, tai lá màu phụ so le, búp dài nhọn xếp vảy chữ V
  185: {
    ten: "Lô duẩn",
    id: "ws_mang_tay",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      const n = dai * 0.6;
      if (g < n) {
        const w = Math.min(0.5 + g * 0.5, 3.4, (n - g) * 0.6 + 1.9);
        return a < w ? [(g - a * 1.2 + 20) % 4 < 1.4 ? SUB : MAIN, s < 0 ? 0 : 1] : null;
      }
      if (a >= 2) return null;
      return (g - n) % 4 < 2 && s * (Math.floor((g - n) / 4) % 2 ? 1 : -1) > 0
        ? [SUB, 1]
        : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // vòi sen: tay cầm màu chính, bát sen loe, mặt thép đục lỗ, ba tia nước màu phụ ngả trắng ở chót
  186: {
    ten: "Liên bồng đầu",
    id: "ws_voi_sen",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      // ba tia nước tách rời: phủ kín cả hàng thì đọc ra lông bàn chải
      if (g < 3.6)
        return a < 5 && Math.abs(((s + 5) % 3.4) - 1.6) < 1.2 ? [g < 1.6 ? WHITE : SUB, 0] : null;
      if (g < 4.8) return a < 5 ? [STEEL, Math.floor(s + 20) % 2 ? 1 : 2] : null;
      if (g < 8) return a < 5 - (g - 4.8) * 1.2 ? [MAIN, s < 0 ? 0 : 1] : null;
      return a < 1.4 ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
  // kẹp phơi: cả thân màu chính, hai má dài hở khe ở mũi, lò xo màu phụ siết ngang, đuôi có khe dọc
  187: {
    ten: "Y giáp",
    id: "ws_kep_phoi",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      const n = dai * 0.5;
      if (g > n && g < n + 2) return a < 4.4 ? [SUB, s < 0 ? 0 : 1] : null;
      if (g <= n)
        return a >= 0.9 && a < Math.min(3.6, 2.2 + g * 0.5)
          ? [MAIN, s < 0 ? 0 : 1]
          : g > n - 1 && a < 1
            ? [MAIN, 2]
            : null;
      return a < 3.4 ? [MAIN, a < 0.9 ? 3 : s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_45_MAU = {
  184: [0x7888a8, 0xd05848],
  185: [0x88b858, 0x58407c],
  186: [0xe88098, 0x58a8e0],
  187: [0x58b0d8, 0xe8a058],
};
export const MA_KIEM_LO_45 = Object.keys(KIEM_LO_45);
