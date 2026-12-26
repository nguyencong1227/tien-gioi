// Lô ngoại hình ba mươi mốt (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 141-144, mặt 139-142, phụ kiện 123-126, ngoại hình vũ khí 128-131. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-30.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const LAU_DAI = [
  "........s........",
  ".......sss.......",
  "......sssss......",
  "..s...wwwwv...s..",
  ".sss..wwkwv..sss.",
  "sssss.wwwwv.sssSS",
  ".www..wwwwv..wwv.",
  ".wkwwwwwwwwwwwkv.",
  ".wwwwwwkkkwwwwwv.",
  ".wwwwwwkkkwwwwwv.",
  "....hhhhhhhhh....",
];
const BI_NGO = [
  "........kkk......",
  "....sss.kk.......",
  "...ssssSkk.......",
  "....ggkgggkgG....",
  "..gggkggggGkGGG..",
  ".ggwgkggggGkGGGG.",
  ".gwggkggggGkGGGG.",
  ".ggggkggggGkGGGG.",
  "..gggkggggGkGGG..",
  "....ggkgGGkGG....",
  "....hhhhhhhhh....",
];
const TIM_CANH = [
  "....sss...sss....",
  "ww..swss.sssS..ww",
  "wwwwswsssssSSwwww",
  "wwwwsssssssSSwwwv",
  ".wwwwsssssSSwwwv.",
  "..wwv.sssSS.wvv..",
  ".......sSS.......",
  "........S........",
  "....hhhhhhhhh....",
];
const XUNG_BAO = [
  "......wwwww......",
  ".....wwwswwv.....",
  "..wwwwwssswvwww..",
  ".wwswwwwwwwvwswv.",
  ".wssswwwwwvwssSv.",
  "ggggggggggggggggG",
  ".gGgGgGgGgGgGgGG.",
  ".kGGGGGGGGGGGGGk.",
  ".gGgGgGgGgGgGgGG.",
  "....hhhhhhhhh....",
];
export const TOC_LO_31 = {
  // lâu đài nhỏ: tháp giữa cao, hai tháp bên, mái nhọn màu dây tóc, cổng vòm
  141: { ten: "tiểu thành kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.1, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(LAU_DAI, -0.72) }, // prettier-ignore
  // quả bí ngô vàng chia múi, cuống cong, chiếc lá màu dây
  142: { ten: "nam qua kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(BI_NGO, -0.72) }, // prettier-ignore
  // trái tim màu dây có đôi cánh trắng
  143: { ten: "phi tâm kế", lien_khoi: true, bop_xa: 1, cho: "nu", dai: 2.3, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(TIM_CANH, -0.74) }, // prettier-ignore
  // xửng tre hai tầng, ba chiếc bánh bao trắng điểm nhân màu dây
  144: { ten: "chưng lung kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.5, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(XUNG_BAO, -0.72) }, // prettier-ignore
};
export const MA_TOC_LO_31 = Object.keys(TOC_LO_31).map(Number);

/** Phủ cả mặt từ hàng `v0` tới `v1`, chừa hai mắt. */
const phu = (c, v0, v1, ve) => {
  const a = Math.min(...c.giua);
  const mat = (x, v) => v >= 0 && v <= c.day && c.trong.some(([t, s]) => (x - t) * s >= 0 && (x - t) * s <= 1); // prettier-ignore
  for (let v = v0; v <= v1; v++)
    for (let x = a - 9; x <= a + 10; x++)
      if (Math.abs(x + 0.5 - c.ox) <= c.nua(v) && !mat(x, v)) ve(x, v);
};
const KIN = { cho: "chung", may: [null, null, null], duoi: -1, mo: 1, moi: [] };
/** Khuôn mặt 139-142: cùng trường với `MAT_LO_3`. */
export const MAT_LO_31 = {
  139: {
    ten: "thảo môi diện",
    ...KIN,
    // mặt nạ dâu tây: nền đỏ, hạt vàng rải so le
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const hat = (v + 40) % 2 === 0 && (x - a + v + 41) % 4 === 0;
        c.cham(x, v, hat ? GOLD : LIP, hat ? 0 : x > a + 2 ? 2 : 1);
      });
    },
  },
  140: {
    ten: "hùng kê diện",
    ...KIN,
    // mặt nạ gà trống: nền trắng, mỏ vàng, yếm đỏ dưới mỏ (mào nằm khuất sau mái tóc nên không vẽ)
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => c.cham(x, v, WHITE, 0));
      for (let x = a - 1; x <= b + 1; x++) c.cham(x, c.my - 1, GOLD, 0);
      for (let x = a; x <= b; x++) {
        c.cham(x, c.my, GOLD, 1);
        for (const j of [1, 2]) c.cham(x, c.my + j, LIP, j);
      }
    },
  },
  141: {
    ten: "sơn lâm trang",
    cho: "chung",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // vệt sơn trắng vắt ngang sống mũi từ má này sang má kia, dưới mỗi mắt hai răng cưa đỏ
    them(c) {
      phu(c, c.day + 1, c.day + 1, (x, v) => c.cham(x, v, WHITE, 0));
      for (const [x, s] of c.trong) for (const i of [0, 2]) c.cham(x + s * i, c.day + 2, LIP, 1);
    },
  },
  142: {
    ten: "đằng biên diện",
    ...KIN,
    // mặt nạ mây đan: nan ngang nan dọc đè nhau thành ô so le
    them(c) {
      phu(c, -4, c.my + 4, (x, v) => {
        const o = (Math.floor((x + 40) / 2) + Math.floor((v + 40) / 2)) % 2;
        const khe = o ? (x + 40) % 2 === 1 : (v + 40) % 2 === 1;
        c.cham(x, v, GOLD, khe ? 2 : o ? 0 : 1);
      });
    },
  },
};
export const MA_MAT_LO_31 = Object.keys(MAT_LO_31).map(Number);

/** Chỗ đứng của món bên chân (như gấu bông PK-107). */
const benChan = ({ S, J, k, hong, ngang, sau }, w) => {
  const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
  const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
  return Math.max(2, Math.min(S.W - w - 3, x));
};
/** Món vẽ quay phải: đứng bên trái người thì lật ra ngoài để vạt áo không che đầu; nhìn ngang giữ chiều đi. */
const quayRa = ({ hong, ngang }, x, h) =>
  !ngang && x < hong.x ? h.map((r) => [...r].reverse().join("")) : h;
/** Bên bay cạnh đầu: chéo sau thì sang trái, vì tay phải giơ lên khi bổ. */
const benDau = (J) => ((J.cheo ?? J.dir) === "up_right" ? -1 : 1);
const MAU_PK = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3] }; // prettier-ignore
/** Con vật đứng sát đất bên chân, hai khung đổi theo nhịp. */
const conBenChan = (A, B) => (c) => {
  const h = c.phat > 0 ? B : A;
  const w = h[0].length;
  const x = benChan(c, w);
  dong(c.cham, c.S, quayRa(c, x, h), MAU_PK, x, c.S.ground - h.length + 1, 300);
  return 0;
};
/** Phụ kiện 123-126: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_31 = {
  // hải cẩu con đội bóng, bóng nảy trên mũi
  123: {
    ten: "Tiểu hải báo",
    id: "acc_hai_cau",
    ve: conBenChan(
      [
        "........sss..",
        "........sgs..",
        "........sSS..",
        "......kkkk...",
        ".....kmmmkk..",
        ".....kmkmmkk.",
        ".....kmmmmk..",
        "kk...kmmmk...",
        "kmk.kmmmwk...",
        ".kmkmmmmwk...",
        ".knmmmmmwkk..",
        "..knnnnnkkmk.",
        "...kkkkkk.kk.",
      ],
      [
        "........sss..",
        "........sgs..",
        "........sSS..",
        ".............",
        ".............",
        "......kkkk...",
        ".....kmmmkk..",
        ".....kmkmmkk.",
        "kk...kmmmmk..",
        "kmk.kmmmmk...",
        ".kmkmmmmwk...",
        ".knmmmmmwkk..",
        "..knnnnnkkmk.",
        "...kkkkkk.kk.",
      ],
    ),
  },
  // ngỗng con quàng khăn, đi lạch bạch
  124: {
    ten: "Tiểu bạch nga",
    id: "acc_ngong_con",
    ve: conBenChan(
      [
        "......kkk...",
        ".....kmmmk..",
        ".....kmkmggg",
        ".....kmmmgg.",
        ".....ksssk..",
        ".....kSmk...",
        "k....kmmk...",
        "kkkkkkmmmk..",
        "kmmmmmmmmk..",
        ".kmnnnnmmk..",
        "..kkmmmmk...",
        "....kkkk....",
        "....g..g....",
        "....gg.gg...",
      ],
      [
        "............",
        "......kkk...",
        ".....kmmmk..",
        ".....kmkmggg",
        ".....kmmmgg.",
        ".....ksssk..",
        "k....kSmk...",
        "kkkkkkmmmk..",
        "kmmmmmmmmk..",
        ".kmnnnnmmk..",
        "..kkmmmmk...",
        "....kkkk....",
        "...g....g...",
        "...gg...gg..",
      ],
    ),
  },
  // chuột con chạy trong bánh xe vàng, nan xoay
  125: {
    ten: "Thử luân",
    id: "acc_chuot_banh_xe",
    ve: conBenChan(
      [
        "....gGGGg....",
        "..GG.....GG..",
        ".G..g...g..G.",
        ".G...g.g...G.",
        "G...kk.....kG",
        "G..kmmkkk...G",
        "G.kmmmmkmk..G",
        "Gkkmmmmmmsk.G",
        "G.knmmmwk...G",
        ".G.kkkkkk..G.",
        ".G.kk..kk..G.",
        "..GG.....GG..",
        "...kGGGGGk...",
        "..kkk...kkk..",
      ],
      [
        "....GGgGG....",
        "..GG..g..GG..",
        ".G....g....G.",
        ".G....g....G.",
        "G...kk......G",
        "G..kmmkkk...G",
        "G.kmmmmkmk..G",
        "G.kmmmmmmsk.G",
        "Gkknmmmwk...G",
        ".G.kkkkkk..G.",
        ".G...kk....G.",
        "..GG.....GG..",
        "...kGGGGGk...",
        "..kkk...kkk..",
      ],
    ),
  },
  // cá nóc bay cạnh đầu, phồng lên xẹp xuống
  126: {
    ten: "Tiểu hà đồn",
    id: "acc_ca_noc",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "....k.k.k....",
              "...kkkkkkk...",
              "..kmmmmmmmk..",
              "k.kmnmmmwkk..",
              "nkmmmnmmkkmk.",
              "nnmnmmmmmmssk",
              "nkwwwwwwwwwk.",
              "k.kwwwwwwwk..",
              "...kkkkkkk...",
              "....k.k.k....",
            ]
          : [
              ".............",
              ".............",
              "....kkkkk....",
              "k.kkmmmmmkk..",
              "nkmmnmmmwkmk.",
              "nnmmmnmmkkssk",
              "nkkwwwwwwwk..",
              "k..kkkkkkk...",
              ".............",
              ".............",
            ];
      // chéo sau luôn ở bên trái: đổi bên giữa đòn bổ thì che bàn tay đang giơ
      const x = benDau(J) < 0 ? Math.max(1, J.headAnchor.x - 14.5 * k - 6.5) : canhDau(S, J, k, 1, 13); // prettier-ignore
      dong(cham, S, h, MAU_PK, x, Math.max(2, J.headAnchor.y - 6 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_31_MAU = {
  123: [0x8ca4bc, 0xe04c50],
  124: [0xf6f6f2, 0x3c8cd0],
  125: [0xd8a878, 0xf08890],
  126: [0xf0b848, 0xf07880],
};
export const MA_PHU_KIEN_31 = Object.keys(PHU_KIEN_31);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 128-131: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_31 = {
  // ngọn đuốc: cán gỗ, chụp sắt, lửa hai lớp màu phụ và vàng
  128: {
    ten: "Hoả cự",
    id: "ws_ngon_duoc",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.3) return a < 1.4 ? [MAIN, s < 0 ? 0 : 2] : null;
      if (u < 0.42) return a < 2.6 ? [STEEL, s < 0 ? 1 : 2] : null;
      const p = (u - 0.42) / 0.58;
      const w = p < 0.3 ? 3.4 + p * 5 : 4.9 * Math.sqrt((1 - p) / 0.7);
      if (a > Math.max(0.8, w)) return null;
      return a < w * 0.42 && p < 0.6 ? [GOLD, 0] : [SUB, s < 0 ? 0 : 1];
    },
  },
  // cây mía: thân chia đốt, ba lá màu phụ xoè ở ngọn
  129: {
    ten: "Cam giá trượng",
    id: "ws_cay_mia",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (t < dai - 5) {
        const la = t - (dai - 9.5) - a * 0.8;
        if (a > 2 && a < 6.4 && Math.abs(la) < 1.5 - a * 0.1) return [SUB, s < 0 ? 0 : 1];
        if (a > 2) return null;
        return t % 4.5 < 1.1 ? [MAIN, 3] : [MAIN, s < -0.6 ? 0 : s > 0.9 ? 2 : 1];
      }
      const la = t - (dai - 9.5) - a * 0.8;
      if (a > 2 && a < 6.4 && Math.abs(la) < 1.5 - a * 0.1) return [SUB, s < 0 ? 0 : 1];
      return a < 1.9 - (t - dai + 5) * 0.2 ? [SUB, 0] : null;
    },
  },
  // bút máy: thân tròn, khoen trắng, ngòi vàng xẻ rãnh
  130: {
    ten: "Kim tiêm bút",
    id: "ws_but_may",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.36) return a < 3.2 ? [MAIN, s < -1 ? 0 : s > 1 ? 2 : 1] : null;
      if (u < 0.47) return a < 3.4 ? [WHITE, s < 0 ? 0 : 1] : null;
      const p = (u - 0.47) / 0.53;
      if (a > (p < 0.35 ? 2.4 + p * 5.5 : Math.max(0.8, 4.3 * (1 - (p - 0.35) / 0.65))))
        return null;
      return a < 0.6 && p > 0.2 && p < 0.8 ? [GRIP, 3] : [GOLD, s < 0 ? 0 : 1];
    },
  },
  // ống viễn vọng: ba đốt to dần, khoen vàng, mặt kính màu phụ ở đầu
  131: {
    ten: "Thiên lý kính",
    id: "ws_vien_vong",
    ...DO,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      const dot = u < 0.3 ? 0 : u < 0.62 ? 1 : 2;
      if (a > 2 + dot * 1.1) return null;
      if (t > dai - 2.4) return t > dai - 1.2 || a > 2.4 ? [GOLD, 1] : [SUB, s < 0 ? 0 : 1];
      if (Math.abs(u - 0.3) < 0.05 || Math.abs(u - 0.62) < 0.05) return [GOLD, s < 0 ? 0 : 1];
      return [MAIN, s < -0.8 ? 0 : s > 1 ? 2 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_31_MAU = {
  128: [0x8c5a34, 0xf05830],
  129: [0x9c4c74, 0x5cb84c],
  130: [0x2c5cb0, 0xe04848],
  131: [0xa06038, 0x80d0f0],
};
export const MA_KIEM_LO_31 = Object.keys(KIEM_LO_31);
