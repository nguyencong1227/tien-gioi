// Lô ngoại hình ba mươi (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 137-140, mặt 135-138, phụ kiện 119-122, ngoại hình vũ khí 124-127. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-29.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const BANH_VONG = [
  "......sssss......",
  "....sswssssss....",
  "...sswssssgssS...",
  "...ssssssssssS...",
  "...ssgs...swsS...",
  "...swss...sgsS...",
  "...sssssssssSS...",
  "...ggssgsswSGG...",
  "....gGggGgGGG....",
  "......GGGGG......",
  "....hhhhhhhhh....",
];
const BON_CANH = [
  "......ss.........",
  "....sswsss.......",
  "...sSsSkSs...s...",
  ".......kk..sws...",
  "...ss...kksssssS.",
  "..swsss.kksSsSsS.",
  ".sSsSsSkkk.......",
  ".......kkk.......",
  "...ggggggggggg...",
  "....ggggggGGG....",
  "....GgggGGGGG....",
  "....hhhhhhhhh....",
];
const COI_XAY = [
  "..ss.........ss..",
  "..ssS.......Sss..",
  "...ssS.kkk.Sss...",
  "....ssSkkkSss....",
  ".....sskgkss.....",
  "......sgGgs......",
  ".....sskgkss.....",
  "....ssSwwvSss....",
  "...ssSwwwvvSss...",
  "..ssS.wkkkv.Sss..",
  "..ss.wwkkkvv.ss..",
  "....hhhhhhhhh....",
];
const DOC_GIAC = [
  "........g........",
  "........g........",
  ".......gwg.......",
  ".......wgG.......",
  ".......gGw.......",
  "..w...ggwgG...w..",
  "..ww..gwgGG..ww..",
  "..wsw.wgGwG.wsw..",
  "..wssw.....wssw..",
  "...wssw...wssw...",
  "....hhhhhhhhh....",
];
const DOC_GIAC_SAU = [
  "........g........",
  "........g........",
  ".......gwg.......",
  ".......wgG.......",
  ".......gGw.......",
  "..w...ggwgG...w..",
  "..ww..gwgGG..ww..",
  "..wvw.wgGwG.wvw..",
  "..wvvw.....wvvw..",
  "...wvvw...wvvw...",
  "....hhhhhhhhh....",
];
export const TOC_LO_30 = {
  // bánh vòng phủ kem màu dây tóc, rắc cốm trắng và vàng, lỗ giữa nhìn xuyên qua
  137: { ten: "điềm quyển kế", bop_xa: 0.86, cho: "nu", dai: 2.0, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(BANH_VONG, -0.74) }, // prettier-ignore
  // chậu tùng ba tầng tán, thân cong, chậu vàng
  138: { ten: "bồn cảnh kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(BON_CANH, -0.72) }, // prettier-ignore
  // cối xay gió: tháp trắng, bốn cánh chéo chữ thập, trục vàng
  139: { ten: "phong ma kế", lien_khoi: true, bop_xa: 1, cho: "nam", dai: 1.5, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(COI_XAY, -0.72) }, // prettier-ignore
  // sừng xoắn vàng trắng, hai tai nhọn; nhìn từ sau tai không thấy lòng trong
  140: { ten: "độc giác kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.3, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(DOC_GIAC, -0.72, DOC_GIAC_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_30 = Object.keys(TOC_LO_30).map(Number);

/** Phủ cả mặt từ hàng `v0` tới `v1`, chừa hai mắt. */
const phu = (c, v0, v1, ve) => {
  const a = Math.min(...c.giua);
  const mat = (x, v) => v >= 0 && v <= c.day && c.trong.some(([t, s]) => (x - t) * s >= 0 && (x - t) * s <= 1); // prettier-ignore
  for (let v = v0; v <= v1; v++)
    for (let x = a - 9; x <= a + 10; x++)
      if (Math.abs(x + 0.5 - c.ox) <= c.nua(v) && !mat(x, v)) ve(x, v);
};
/** Khuôn mặt 135-138: cùng trường với `MAT_LO_3`. */
export const MAT_LO_30 = {
  135: {
    ten: "nãi ngưu diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ bò sữa: nền trắng, đốm đen ở trán bên này và má bên kia, mõm hồng có hai lỗ mũi
    them(c) {
      const a = Math.min(...c.giua);
      const b = c.ngang ? a : a + 1;
      phu(c, -4, c.my + 4, (x, v) => {
        const u = x + 0.5 - c.ox;
        const dom = (u < -1 && v < 1) || (u > 3 && v > c.day);
        c.cham(x, v, dom ? GRIP : WHITE, dom ? 3 : 0);
      });
      const w = c.ngang ? 1 : 2;
      for (let v = c.my - 1; v <= c.my + 1; v++)
        for (let x = a - w; x <= b + w; x++) c.cham(x, v, LIP, v > c.my ? 1 : 0);
      for (const x of new Set([a - 1, b + (c.ngang ? 0 : 1)])) c.cham(x, c.my, GRIP, 3);
    },
  },
  136: {
    ten: "ban mã diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ ngựa vằn: vằn đen ngang hai bên, sống mũi trắng, mõm sẫm
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const u = c.ngang ? a + 1 - x : Math.abs(x + 0.5 - c.ox) - 1;
        // giữa trán: một vằn lệch hàng với hai bên thành hình chữ V; góc chéo ở 40x52 chỉ còn thấy phần giữa mặt
        const van = u > 0.6 ? v % (c.ngang ? 3 : 2) === 0 : !c.ngang && (v === 1 || v === -1);
        c.cham(x, v, van || v > c.my ? GRIP : WHITE, van || v > c.my ? 3 : 0);
      });
      if (!c.ngang) for (const x of [a - 1, a + 2]) c.cham(x, c.my + 1, WHITE, 1);
    },
  },
  137: {
    ten: "mật phong diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ ong: nền vàng, vằn nâu đen ngang mặt
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const van = v === -4 || v === -2 || v === c.day + 1 || v === c.my + 1;
        c.cham(x, v, van ? GRIP : GOLD, van ? 3 : x > a + 1 ? 1 : 0);
      });
    },
  },
  138: {
    ten: "kim ngân diện",
    cho: "chung",
    may: [null, null, null],
    duoi: -1,
    mo: 1,
    moi: [],
    // mặt nạ kim ngân: nửa vàng, nửa bạc, đường ghép gấp khúc ở giữa
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const noi = a + (Math.floor((v + 40) / 2) % 2);
        if (x === noi) c.cham(x, v, GRIP, 3);
        else c.cham(x, v, x < noi ? GOLD : STEEL, (x + v + 40) % 5 === 0 ? 0 : 1);
      });
    },
  },
};
export const MA_MAT_LO_30 = Object.keys(MAT_LO_30).map(Number);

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
/** Phụ kiện 119-122: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_30 = {
  // gấu trúc con ngồi bên chân, đưa cành trúc lên miệng gặm
  119: {
    ten: "Tiểu hùng miêu",
    id: "acc_gau_truc",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 1], S: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const h =
        phat > 0
          ? [
              ".kkk...kkk...",
              ".kkkkkkkkk...",
              "..kmmmmmk....",
              ".kmkkmkkmk.ss",
              ".kmkmmmkmkss.",
              ".kmmmksssSs..",
              "..knmmmkkkk..",
              ".kkkkkkkkkk..",
              "kkkmmmmmkk...",
              "kkkmmmmnkk...",
              ".kkkkkkkkk...",
              ".kkkk.kkkk...",
            ]
          : [
              ".kkk...kkk...",
              ".kkkkkkkkk.s.",
              "..kmmmmmk..s.",
              ".kmkkmkkmkss.",
              ".kmkmmmkmk.s.",
              ".kmmmkmmnk.S.",
              "..knmmmnkkkk.",
              ".kkkkkkkkkks.",
              "kkkmmmmmkk.s.",
              "kkkmmmmnkk.S.",
              ".kkkkkkkkk...",
              ".kkkk.kkkk...",
            ];
      const x = benChan(c, 13);
      dong(cham, S, quayRa(c, x, h), B, x, S.ground - h.length + 1, 300);
      return 0;
    },
  },
  // lạc đà con hai bướu, yên màu phụ viền vàng, đi thì đầu gật
  120: {
    ten: "Tiểu lạc đà",
    id: "acc_lac_da",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 1], S: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const h =
        phat > 0
          ? [
              "...............",
              "..........kkkk.",
              "...kk..kk.kmmmk",
              "..kmmkkmmkkmkmm",
              ".kmmmmmmmmkmmmk",
              ".ksssssssmmmkk.",
              "kmsgsgsgsmmmk..",
              "kmsssssssmmk...",
              ".kmmmmmmnnk....",
              "..kmkkkmk......",
              "..kmk.kmk......",
              "..kk...kk......",
            ]
          : [
              "..........kkkk.",
              "..........kmmmk",
              "...kk..kk.kmkmm",
              "..kmmkkmmkkmmmk",
              ".kmmmmmmmmkmkk.",
              ".ksssssssmmmk..",
              "kmsgsgsgsmmmk..",
              "kmsssssssmmk...",
              ".kmmmmmmnnk....",
              ".kmkkkkkkmk....",
              ".kmk....kmk....",
              ".kkk....kkk....",
            ];
      const x = benChan(c, 15);
      dong(cham, S, quayRa(c, x, h), B, x, S.ground - h.length + 1, 300);
      return 0;
    },
  },
  // nấm lùn má hồng, đi thì nhún nhảy khỏi mặt đất
  121: {
    ten: "Tiểu ma cô",
    id: "acc_nam_lun",
    ve(c) {
      const { S, phat, cham } = c;
      const B = { m: [MAIN, 1], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const h =
        phat > 0
          ? [
              "...kkkkk...",
              ".kkmmwmmkk.",
              "kmwmmmmmwnk",
              "kmmmmwmmmnk",
              "kkkkkkkkkkk",
              "..kwwwwwk..",
              "..kwkwkwk..",
              "..kswwwsk..",
              "...kkkkk...",
              "..kk...kk..",
              "...........",
              "...........",
              "...........",
            ]
          : [
              "...kkkkk...",
              ".kkmmwmmkk.",
              "kmwmmmmmwnk",
              "kmmmmwmmmnk",
              "kkkkkkkkkkk",
              "..kwwwwwk..",
              "..kwkwkwk..",
              "..kswwwsk..",
              "...kkkkk...",
              "...kk.kk...",
            ];
      dong(cham, S, h, B, benChan(c, 11), S.ground - h.length + 1, 300);
      return 0;
    },
  },
  // dơi con bay cạnh đầu, vỗ cánh lên xuống
  122: {
    ten: "Tiểu biên bức",
    id: "acc_doi_con",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const h =
        phat > 0
          ? [
              "k...........k",
              "kk..k...k..kk",
              "knk.kkkkk.knk",
              "knmkmmmmmkmnk",
              "knmmmsmsmmmnk",
              ".knmmmmmmmnk.",
              "..kkkmwmkkk..",
              "....kmmmk....",
              ".....k.k.....",
            ]
          : [
              ".............",
              "....k...k....",
              "....kkkkk....",
              ".kkkmmmmmkkk.",
              "kmmmmsmsmmmmk",
              "knmmmmmmmmmnk",
              "knkkkmwmkkknk",
              "kk..kmmmk..kk",
              "k....k.k....k",
            ];
      // chéo sau luôn ở bên trái: đổi bên giữa đòn bổ thì che bàn tay đang giơ
      const x = benDau(J) < 0 ? Math.max(1, J.headAnchor.x - 14.5 * k - 6.5) : canhDau(S, J, k, 1, 13); // prettier-ignore
      dong(cham, S, h, B, x, Math.max(2, J.headAnchor.y - 6 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_30_MAU = {
  119: [0xf6f6f2, 0x5cb84c],
  120: [0xdcac6c, 0xd04848],
  121: [0xe04c48, 0xf8a0a8],
  122: [0x8060b0, 0xf8e058],
};
export const MA_PHU_KIEN_30 = Object.keys(PHU_KIEN_30);

/** Ngoại hình vũ khí 124-127: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_30 = {
  // cái cào: cán gỗ mảnh, xà ngang màu phụ, năm răng sắt
  124: {
    ten: "Ngũ xỉ bá",
    id: "ws_cai_cao",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (t < dai - 6.5) return Math.abs(s) < 1.2 ? [MAIN, s < 0 ? 0 : 2] : null;
      if (Math.abs(s) > 5) return null;
      if (t < dai - 4) return [SUB, t < dai - 5.2 ? 0 : 1];
      return Math.floor(s + 5) % 2 === 0 || s > 4.6 ? [STEEL, 1] : null;
    },
  },
  // tua vít: chuôi to có khía, khâu màu phụ, thân thép mảnh, đầu dẹt
  125: {
    ten: "Toàn loa chuỷ",
    id: "ws_tua_vit",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      if (u < 0.36) return a < (u < 0.05 || u > 0.3 ? 2.2 : 3.2) ? [MAIN, a < 0.7 ? 0 : a < 1.8 ? 2 : 1] : null; // prettier-ignore
      if (u < 0.42) return a < 2 ? [SUB, 0] : null;
      if (t < dai - 4) return a < 1.2 ? [STEEL, s < 0 ? 0 : 2] : null;
      return a < 2.4 ? [STEEL, s < 0 ? 0 : 1] : null;
    },
  },
  // quẩy xoắn: hai dải bột vặn vào nhau, rắc vừng
  126: {
    ten: "Ma hoa trượng",
    id: "ws_banh_quay",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (Math.abs(s) > 2.3 + 1.1 * Math.abs(Math.sin((Math.PI * t) / 4.2))) return null;
      // rãnh giữa hai dải chạy chéo, lặp đều dọc thân
      const r = (((t + s * 0.9) % 4.2) + 4.2) % 4.2;
      if (r < 1.1) return [MAIN, 2];
      return r > 2.4 && r < 3.2 && Math.floor(t) % 3 === 0 && s > 0
        ? [SUB, 0]
        : [MAIN, r < 2.6 ? 0 : 1];
    },
  },
  // cuốc chim: cán gỗ, lưỡi thép cong nhọn hai đầu, đai màu phụ
  127: {
    ten: "Khai sơn cảo",
    id: "ws_cuoc_chim",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const a = Math.abs(s);
      const g = dai - 3 - a * a * 0.09;
      if (a < 6.8 && Math.abs(t - g) < 2.3 - a * 0.16)
        return a < 1.6 ? [SUB, 0] : [STEEL, t > g ? 0 : 1];
      return a < 1.3 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_30_MAU = {
  124: [0xa87040, 0x3c80c0],
  125: [0xe84c3c, 0xf0c040],
  126: [0xe0a040, 0xf8f0d0],
  127: [0xa87040, 0xd84c40],
};
export const MA_KIEM_LO_30 = Object.keys(KIEM_LO_30);
