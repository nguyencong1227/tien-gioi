// Lô ngoại hình hai mươi sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 121-124, mặt 119-122, phụ kiện 103-106, ngoại hình vũ khí 108-111. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-25.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, dangNam } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { HAIR, LIP, SKIN, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const CANH_CUT = [
  "......kkkkk......",
  ".....kkkkkkk.....",
  ".....kwwkwwk.....",
  ".....kwkgkwk.....",
  ".....kwgGgwk.....",
  "....sssssssss....",
  "...kkkwwwsskkk...",
  "...k.kwwwwwk.k...",
  ".....kwwwwwk.....",
  ".....gg...gg.....",
];
// nhìn từ sau: lưng sẫm liền hai cánh, một đuôi khăn; không vẽ chân (hai chấm vàng dễ nhìn ra cặp kính)
const CANH_CUT_SAU = [
  "......kkkkk......",
  ".....kkkkkkk.....",
  ".....kkkkkkk.....",
  ".....kkkkkkk.....",
  ".....kkkkkkk.....",
  "....sssssssss....",
  "...kkkkkssskkk...",
  "...kkkkkkskkkk...",
  ".....kkkkkkk.....",
  ".....kkkkkkk.....",
];
const GIO_HOA = [
  "......kkkkk......",
  "....kk.....kk....",
  "...k.ww.ss...k...",
  "..kswgwssgsww.k..",
  "..ksswwwssswgwk..",
  "..kgsswgwsswwwk..",
  "..kGGkGGkGGkGGk..",
  "..GkkGkkGkkGkkG..",
  "...GGkGGkGGkGG...",
  "...kkGkkGkkGkk...",
  "....hhhhhhhhh....",
];
const TRONG = [
  "..ww.........ww..",
  "..wwv.......vww..",
  "....vv.....vv....",
  "...wwwvwwwvwww...",
  "..wwwwwwwwwwwww..",
  "..ggggggggggggg..",
  "..ssgsssgsssgss..",
  "..sgsgsgsgsgsgs..",
  "..ssssgsssgssss..",
  "..GGGGGGGGGGGGG..",
  "...SSSSSSSSSSS...",
  "....hhhhhhhhh....",
];
const NHO = [
  "........kk.......",
  "........k.ggg....",
  "........kgGgGg...",
  "....ss.sskgGgg...",
  "...swsssssswg....",
  "...sssSssSsssS...",
  "...SSwsSwsSwsS...",
  "....SsssSsssS....",
  "....wsSSwsSSs....",
  ".....ssSsssS.....",
  "......SSSSS......",
  "....hhhhhhhhh....",
];
export const TOC_LO_26 = {
  // chim cánh cụt con quàng khăn
  121: { ten: "xí nga kế", bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(CANH_CUT, -0.84, CANH_CUT_SAU) }, // prettier-ignore
  // giỏ mây đầy hoa
  122: { ten: "hoa lam kế", bop_xa: 0.86, cho: "nu", dai: 2.5, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieu(GIO_HOA, -0.62) }, // prettier-ignore
  // trống trận, hai dùi gác chéo
  123: { ten: "chiến cổ kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(TRONG, -0.66) }, // prettier-ignore
  // chùm nho
  124: { ten: "bồ đào kế", bop_xa: 0.86, cho: "nu", dai: 2.1, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(NHO, -0.64) }, // prettier-ignore
};
export const MA_TOC_LO_26 = Object.keys(TOC_LO_26).map(Number);

/** Khuôn mặt 119-122: cùng trường với `MAT_LO_3`. */
export const MAT_LO_26 = {
  119: {
    ten: "hàm đường cầu",
    cho: "chung",
    may: [null, [-3, 3], [-3, 3]],
    duoi: null,
    mo: 1,
    moi: [],
    // viên kẹo vàng xoáy trắng ngậm trước miệng (vàng để không lẫn với môi), que gỗ chéo xuống cằm
    them(c) {
      const s = c.ngang || c.cheo ? -1 : 1;
      const a = Math.min(...c.giua) - (c.ngang ? 1 : 0);
      const KEO = c.day > 1 ? [".rr.", "rwrR", "rrwR", ".RR."] : [".r.", "rwR", ".R."];
      const B = { r: [GOLD, 1], R: [GOLD, 3], w: [WHITE, 0] };
      const w = KEO.length;
      const x0 = s > 0 ? a - 1 : a + 3 - w;
      KEO.forEach((h, j) =>
        [...h].forEach((q, i) => B[q] && c.cham(x0 + i, c.my - 1 + j, ...B[q])),
      );
      // que gỗ sẫm (que trắng dễ nhìn ra răng); lớp mặt cắt theo cằm nên que bắt đầu ngang giữa viên kẹo
      for (const i of [0, 1, 2]) c.cham(s > 0 ? x0 + w + i : x0 - 1 - i, c.my + i, GRIP, i ? 2 : 1);
    },
  },
  120: {
    ten: "sơn dương tu",
    cho: "nam",
    may: [null, [-3, 2], [-3, 2]],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1]],
    // ria mảnh hai bên miệng, chòm râu nhọn dưới cằm
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      c.cham(a - 1, c.my - 1, HAIR, 3);
      c.cham(a - 2, c.my, HAIR, 3);
      if (!c.ngang) {
        c.cham(b + 1, c.my - 1, HAIR, 3);
        c.cham(b + 2, c.my, HAIR, 3);
      }
      for (let j = 1; j < 4; j++) for (const x of [a, b]) c.cham(x, c.my + j, HAIR, j < 2 ? 2 : 3);
    },
  },
  121: {
    ten: "tâm kính",
    cho: "nu",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1]],
    // tròng kính đỏ hình trái tim che kín mắt, ánh trắng ở góc
    them(c) {
      const TIM = c.day > 1 ? ["rr_rr", "rw_rr", "rrrrr", ".rrr.", "..R.."] : ["rr_rr", "rwrrr", ".rrr.", "..R.."]; // prettier-ignore
      const B = { r: [LIP, 1], R: [LIP, 3], w: [WHITE, 0], _: [SKIN, 1] };
      for (const [x, s] of c.trong)
        TIM.forEach(
          (h, j) =>
          [...h].forEach((q, i) => B[q] && c.cham(x + (c.cheo && s > 0 ? 0 : s) + i - 2, j, ...B[q])), // prettier-ignore
        );
    },
  },
  122: {
    ten: "cốt hàm diện",
    cho: "chung",
    may: [null, [-3, 3], [-2, 3]],
    duoi: -1,
    mo: 1,
    moi: [],
    // hàm xương trắng che từ dưới mũi tới cằm, kẽ răng sẫm
    them(c) {
      const a = Math.min(...c.giua);
      for (let v = c.my - 1; v <= c.my + 3; v++)
        for (let x = a - 9; x <= a + 9; x++) {
          if (Math.abs(x + 0.5 - c.ox) > c.nua(v) - 0.5) continue;
          const kem = v === c.my || (v === c.my + 1 && c.day > 1);
          if (kem && (x - a) % 2 === 0) c.cham(x, v, GRIP, 3);
          else c.cham(x, v, WHITE, v > c.my + 1 ? 2 : v < c.my ? 0 : 1);
        }
    },
  },
};
export const MA_MAT_LO_26 = Object.keys(MAT_LO_26).map(Number);

/** Phụ kiện 103-106: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_26 = {
  // cua con giơ càng bên chân
  103: {
    ten: "Tiểu giải tuỳ thân",
    id: "acc_cua_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 1], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], k: [GRIP, 3] };
      const CANG =
        phat > 0 ? ["kk.........kk", "kmk.w...w.kmk"] : ["k.k.......k.k", "kmk.w...w.kmk"];
      const THAN = ["kmmkk...kkmmk", ".kmkkkkkkkmk.", "..kmmmmmmmk..", ".kmskmmmksmk.", ".kmmmkkkmmmk.", "kkknmmmmmnkkk", "k.k.kkkkk.k.k"]; // prettier-ignore
      const h = [...CANG, ...THAN].map(
        (r, j) =>
        !sau ? r : j === 1 ? r.replaceAll("w", ".") : j > 3 && j < 7 ? r.replace(/^(\.*k+).*?(k+\.*)$/, (r0, a, b) => a + "m".repeat(r0.length - a.length - b.length) + b) : r, // prettier-ignore
      );
      const w = 13;
      const nam = dangNam(J, hong, k);
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 3, x));
      dong(cham, S, h, B, X, S.ground - h.length, 300);
      return 0;
    },
  },
  // ván trượt dưới chân, bánh xe quay
  104: {
    ten: "Hoạt bản đạp vân",
    id: "acc_van_truot",
    ve({ S, J, k, ngang, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], w: [WHITE, 0], k: [GRIP, 3] };
      // ván dài theo hướng, đặt giữa hai bàn chân để bước rộng vẫn đứng trên ván
      const chan = [J.legL, J.legR].flatMap((G) => [G.ankle.x, G.toe.x]);
      const giuaC = (Math.min(...chan) + Math.max(...chan)) / 2;
      // đầu xuống thấp (gục, ngồi thiền): không còn đứng trên ván. Đo theo độ cao: đổ về phía người xem thì đầu không lệch ngang
      if (S.ground - J.headAnchor.y < (33.3 * S.W) / 48) return 0;
      const n = Math.max(16, Math.round((ngang || J.cheo ? 25 : 18) * k));
      const ruot = "m".repeat(n - 2);
      const banh = phat > 0 ? "ksswk" : "kwssk";
      const giua = ".".repeat(n - 14);
      const h = [`m${".".repeat(n - 2)}m`, `m${ruot}m`, `.${"n".repeat(n - 2)}.`, `..${banh}${giua}${banh}..`, `...kkk.${giua}.kkk...`]; // prettier-ignore
      const X = Math.max(2, Math.min(S.W - n - 3, Math.round(giuaC - n / 2)));
      dong(cham, S, h, B, X, S.ground - h.length + 1, 305);
      return 0;
    },
  },
  // ba trái tim bay quanh đầu
  105: {
    ten: "Đồng tâm nhiễu thủ",
    id: "acc_trai_tim",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0] };
      const TO = [".mm.mm.", "mwmmmmn", "mmmmmmn", ".mmmmn.", "..mmn..", "...n..."];
      const VUA = ["ss.ss", "swssS", "sssSS", ".sSS.", "..S.."];
      const NHO = ["m.m", "mmn", ".n."];
      const n = phat > 0 ? 1 : 0;
      const hy = J.headAnchor.y;
      const phai = canhDau(S, J, k, 1, 7);
      const trai = canhDau(S, J, k, -1, 5);
      dong(cham, S, TO, B, phai, Math.max(2, hy - 9 * k - n), 300);
      if (Math.abs(phai - trai) < 8) return 0;
      dong(cham, S, VUA, B, trai, Math.max(2, hy - 6 * k + n), 300);
      if (J.headAnchor.x > 8 * k) dong(cham, S, NHO, B, phai + 2, hy + 1 * k + n, 300);
      return 0;
    },
  },
  // đĩa bay nhỏ lơ lửng cạnh đầu, rọi chùm sáng
  106: {
    ten: "Phi điệp tuỳ thân",
    id: "acc_dia_bay",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], v: [WHITE, 1], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3] }; // prettier-ignore
      const DIA = ["...kkk...", "..kwwvk..", ".kkkkkkk.", "kmmmmmmmk", phat > 0 ? "ksmsmsmsk" : "kmsmsmsmk", ".knnnnnk.", "..kkkkk.."]; // prettier-ignore
      const SANG = ["...ggg...", "..ggggg..", "..G.G.G.."].slice(0, phat > 0 ? 3 : 2);
      const hy = J.headAnchor.y;
      dong(
        cham,
        S,
        [...DIA, ...SANG],
        B,
        canhDau(S, J, k, benBay(J, 1), 9),
        Math.max(2, hy - 10 * k),
        300,
      );
      return 0;
    },
  },
};
export const PHU_KIEN_26_MAU = {
  103: [0xe85840, 0xf8c0a0],
  104: [0x40a8c8, 0xf0a030],
  105: [0xf05880, 0xf8a0c0],
  106: [0x90a0c0, 0x60e0a0],
};
export const MA_PHU_KIEN_26 = Object.keys(PHU_KIEN_26);

/** Ngoại hình vũ khí 108-111: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_26 = {
  // micro: thân thuôn, vành vàng, đầu lưới bạc tròn
  108: {
    ten: "Truyền âm ngọc",
    id: "ws_micro",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai, x, y }) {
      if (t < 0 || t > dai) return null;
      const r = Math.min(2.7, dai * 0.24);
      if (Math.hypot(t - (dai - r), s) <= r) return [WHITE, (x + y) % 2 ? 2 : 0]; // prettier-ignore
      const u = t / dai;
      if (u > 0.48 && u < 0.62) return Math.abs(s) < 2.6 ? [GOLD, s < 0 ? 0 : 1] : null;
      if (u >= 0.62 || Math.abs(s) > 1.3 + u * 1.4) return null;
      return u > 0.26 && u < 0.38 && Math.abs(s) < 0.8 ? [SUB, 0] : [MAIN, s < 0 ? 0 : 2];
    },
  },
  // cọ sơn: cán gỗ, đai bạc, lông cọ đẫm màu
  109: {
    ten: "Đan thanh xoát",
    id: "ws_co_son",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      if (u < 0.36) return Math.abs(s) < 1.2 + u * 1.6 ? [SUB, s < 0 ? 0 : 1] : null;
      if (Math.abs(s) > 3.6) return null;
      if (u < 0.52) return [WHITE, u > 0.42 && u < 0.47 ? 2 : s < 1.5 ? 0 : 1];
      // gốc lông vàng nhạt, nửa ngoài đẫm màu, chót so le một điểm
      if (u < 0.68) return [GOLD, s < 1.5 ? 0 : 1];
      if (dai - t < 1 && Math.floor(s + 20) % 2) return null;
      return [MAIN, s < -1.5 ? 0 : s < 1.5 ? 1 : 2];
    },
  },
  // đèn pin: thân ống, chụp loe, luồng sáng vàng toả rộng
  110: {
    ten: "Minh quang đồng",
    id: "ws_den_pin",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      const b = Math.abs(s);
      if (u < 0.44) return b < 1.7 ? (u > 0.3 && u < 0.38 && s < 0 ? [SUB, 0] : [MAIN, s < 0 ? 0 : 2]) : null; // prettier-ignore
      if (u < 0.6) return b < 3 ? (u > 0.54 ? [GRIP, 3] : [MAIN, s < 0 ? 0 : 1]) : null;
      // luồng sáng: trắng sát kính, ra xa thì vàng dần
      if (b > 2.4 + (u - 0.6) * 4) return null;
      return u < 0.7 ? [WHITE, 0] : [GOLD, u < 0.86 ? 0 : 1];
    },
  },
  // gậy bóng chày: cán quấn đỏ, thân phình dần, đầu tròn
  111: {
    ten: "Toàn lũy côn",
    id: "ws_gay_bong_chay",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = t / dai;
      if (t < 0 || u > 1) return null;
      // phình đều từ sát cán tới gần đầu: phình gấp ở cuối thì cỡ nhỏ nhìn ra cái muỗng
      const r = 2.7;
      const w = 1.1 + Math.max(0, Math.min(1, (u - 0.12) / 0.62)) * (r - 1.1);
      // đầu gậy là nửa hình tròn, góc nào cũng bo
      const dau = Math.max(0, t - (dai - r));
      if (Math.abs(s) > Math.min(w, Math.sqrt(r * r - dau * dau))) return null;
      if (u < 0.28) return [SUB, Math.floor(t) % 2 ? 1 : 0];
      return [MAIN, s < -w * 0.3 ? 0 : s < w * 0.5 ? 1 : 2];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_26_MAU = {
  108: [0x505868, 0xe04848],
  109: [0x3890e0, 0xc08850],
  110: [0x586070, 0xe05040],
  111: [0xd8a868, 0xc83838],
};
export const MA_KIEM_LO_26 = Object.keys(KIEM_LO_26);
