// Lô ngoại hình hai mươi mốt (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 101-104, mặt 99-102, phụ kiện 83-86, ngoại hình vũ khí 88-91. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-20.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { thayMat } from "./lo-18.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const ECH = [
  "...sss.....sss...",
  "..swwws...swwws..",
  "..swkws...swkws..",
  "..sssssssssssss..",
  ".sssssssssssssss.",
  "sssssssssssssssSS",
  "ssskssssssssskssS",
  ".ssskkkkkkkkkssS.",
  "..sswwwwwwwwwSS..",
  ".ssSSSSSSSSSSSss.",
  "sss.hhhhhhhhh.sss",
];
const NUI = [
  "........w........",
  ".......wwv.......",
  "......wwwvv......",
  ".....wwwwvvv..w..",
  "....wwswwvSvvwwv.",
  "...wssswvSSSSwvvv",
  "...ssssssSSSSsSSS",
  "..sssssssSSSSSSSS",
  ".ssssssssSSSSSSSS",
  "..hhhhhhhhhhhhh..",
];
const BANH = [
  "........g........",
  "...g....g....g...",
  "...w....w....w...",
  "...wwwwwwwwwww...",
  "...wsswsswsswv...",
  "...ssssssssssS...",
  ".wwwwwwwwwwwwwww.",
  ".wwswwswwswwswwv.",
  ".ssssssssssssssS.",
  ".sgssgssgssgssgS.",
  "GGGGGGGGGGGGGGGGG",
  "..hhhhhhhhhhhhh..",
];
const TAO = [
  ".........k.......",
  "........kk.ggg...",
  "........k.gggG...",
  "...sssssksggGss..",
  "..sssssskssssssS.",
  ".sswwssssssssssSS",
  ".swwsssssssssssSS",
  ".swsssssssssssSSS",
  ".ssssssssssssSSSS",
  "..sssssssssssSSS.",
  "...ssssssssSSSS..",
  "....sSSSsSSSSS...",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_21 = {
  // ếch mắt lồi, miệng rộng
  101: { ten: "thanh oa kế", cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(ECH, -0.62) }, // prettier-ignore
  // ngọn núi phủ tuyết, một đỉnh phụ
  102: { ten: "tuyết sơn kế", bop_xa: 0.86, cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(NUI, -0.62) }, // prettier-ignore
  // bánh kem hai tầng cắm ba nến
  103: { ten: "sinh thần kế", bop_xa: 0.86, cho: "nu", dai: 1.8, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(BANH, -0.6) }, // prettier-ignore
  // quả táo lớn có lá vàng
  104: { ten: "bình quả kế", bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieu(TAO, -0.6) }, // prettier-ignore
};
export const MA_TOC_LO_21 = Object.keys(TOC_LO_21).map(Number);

/** Khuôn mặt 99-102: cùng trường với `MAT_LO_3`. */
export const MAT_LO_21 = {
  99: {
    ten: "mũi heo",
    cho: "chung",
    may: [null, [-3, 3], [-3, 3]],
    duoi: null,
    mo: 1,
    moi: [],
    // mõm heo hồng to giữa mặt, hai lỗ mũi sẫm, má ửng
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const [x0, x1] = [a - (c.ngang ? 1 : 2), b + (c.ngang ? 1 : 2)];
      const y = c.my - 1;
      // bầu dục: hàng giữa rộng nhất
      for (let v = y - 1; v <= y + 1; v++)
        for (let x = x0; x <= x1; x++)
          if (v === y || (x > x0 && x < x1)) c.cham(x, v, LIP, v > y ? 1 : 0);
      c.cham(x0 + 1, y, LIP, 3);
      c.cham(x1 - 1, y, LIP, 3);
      for (const [x, s] of c.trong) c.cham(x + s * 3, c.day + 1, LIP, 0);
    },
  },
  100: {
    ten: "gấu trúc",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // mặt trắng, hai quầng đen xếch ôm mắt, mũi đen; con mắt vẫn theo màu người chơi
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let v = -7; v <= c.my + 5; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const mep = c.nua(v) - Math.abs(x + 0.5 - c.ox);
          if (mep < 0) continue;
          let mat = false;
          let quang = false;
          for (const [q, s] of c.trong) {
            const i = (x - q) * s;
            if (c.nham ? (v === 1 && i >= 0 && i < 2) || (v === 0 && i === 2) : i >= 0 && i < 2 && v >= 0 && v <= c.day) mat = true; // prettier-ignore
            // quầng rộng hơn mắt một điểm, đuôi ngoài trễ xuống
            if (v >= -1 && v <= c.day + 1 && i >= (v > c.day ? 1 : v < 0 ? 0 : -1) && i <= (v < 0 ? 1 : 2)) quang = true; // prettier-ignore
          }
          if (mat && !c.nham) continue;
          if (mat) c.cham(x, v, WHITE, 2);
          else if (quang) c.cham(x, v, GRIP, 3);
          else c.cham(x, v, WHITE, mep < 1.2 || v > c.my + 1 ? 2 : 0);
        }
      for (let x = a; x <= b; x++) c.cham(x, c.my - 1, GRIP, 3);
      for (let x = a; x <= b; x++) c.cham(x, c.my + 1, LIP, 3);
    },
  },
  101: {
    ten: "huyết tộc",
    cho: "nam",
    may: [null, [-2, 3], [-2, 3]],
    duoi: null,
    mo: 1,
    moi: [],
    // mặt nhợt nhạt, miệng há đỏ sẫm chìa hai răng nanh, vệt máu bên khoé
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let v = -7; v <= c.my + 5; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const mep = c.nua(v) - Math.abs(x + 0.5 - c.ox);
          if (mep < 0) continue;
          const net = c.trong.some(([q, s]) => {
            const i = (x - q) * s;
            if (v === -2) return i >= 0 && i < 2;
            if (c.nham) return v === 1 ? i >= 0 && i < 2 : v === 0 && i === 2;
            return i >= 0 && i < 2 && v >= 0 && v <= c.day;
          });
          if (!net) c.cham(x, v, WHITE, mep < 1.2 || v > c.my + 1 ? 2 : 1);
        }
      // miệng há là một khối sẫm, hai răng trắng nằm gọn trong khối nên không lẫn vào da nhợt
      const [x0, x1] = [a - 2, b + (c.ngang ? 0 : 2)];
      for (let x = x0; x <= x1; x++) {
        c.cham(x, c.my - 1, LIP, 3);
        c.cham(x, c.my, ...(x === x0 + 1 || x === x1 - 1 ? [WHITE, 0] : [LIP, 3]));
      }
      for (const j of [1, 2]) c.cham(x1 - 1, c.my + j, LIP, 1);
    },
  },
  102: {
    ten: "mặt nạ sứ",
    cho: "nu",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // mặt nạ sứ trắng phủ kín, mắt cười cong, hai chấm má và môi son
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const day = c.my + 2;
      for (let v = -6; v <= day; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const mep = c.nua(v) - Math.abs(x + 0.5 - c.ox);
          if (mep >= 0) c.cham(x, v, WHITE, mep < 1.2 || v === day ? 2 : 0);
        }
      thayMat(c, [".kk.", "k..k"], 0, { k: [GRIP, 3] });
      for (const [x, s] of c.trong) for (const i of [1, 2]) c.cham(x + s * i, c.day + 1, LIP, 0);
      for (let x = a; x <= b; x++) c.cham(x, c.my, LIP, 2);
      // hoa son ở giữa trán
      for (const x of c.giua) c.cham(x, -3, LIP, 2);
      c.cham(a - 1, -4, LIP, 1);
      c.cham(b + 1, -4, LIP, 1);
    },
  },
};
export const MA_MAT_LO_21 = Object.keys(MAT_LO_21).map(Number);

/** Phụ kiện 83-86: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_21 = {
  // sóc con ôm hạt dẻ, đuôi to cuộn cao hơn đầu
  83: {
    ten: "Tùng thử tuỳ thân",
    id: "acc_soc_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], w: [WHITE, 0], s: [SUB, 0], S: [SUB, 1], k: [GRIP, 3] }; // prettier-ignore
      const NGANG = ["..kkkk.......", ".kmmmmk..k.k.", "kmmnnmmk.kmkk", "kmnkknmkkmmmk", "kmmk.kmkmmkmk", ".kk.kmmkmmmmk", "...kmmnkwwmk.", "..kmmnkmmwkss", "..kmnkmmmmksS", "..kmnkmmmwk..", "...knkmmwwk..", "....kkkkkkk.."]; // prettier-ignore
      const TRUOC = ["........kkkk.", ".k...k.kmmmmk", ".mk.km.kmnnmk", ".kmmmk.kkkkmk", "kmkmkmk..kmmk", "kwmkmwk.kmmnk", ".kwwwk.kmmnk.", ".kmssmkkmnk..", "kmwsSwmkmnk..", "kmwwwwmknk...", ".kmkkmkkk....", "..kk.kk......"]; // prettier-ignore
      const SAU = ["...kkkk......", "..kmmmmk.....", ".kmmnnmmk....", ".kmnkknmk....", ".kmmk.kk.k...", "..kmmkkmkmk..", "..kmmmkmmmk..", ".kmmnmkmmmk..", ".kmmnmkmmk...", ".kmnnmkmmmk..", "..kmmkmmmmk..", "...kkkkkkk..."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[0].length;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? -1 : 1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      dong(cham, S, h, B, X, S.ground - h.length - (phat > 0.5 ? 1 : 0), 300);
      return 0;
    },
  },
  // quyển sách bay cạnh đầu, vỗ hai trang như cánh
  84: {
    ten: "Phi thiên thư",
    id: "acc_sach_bay",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], w: [WHITE, 0], v: [WHITE, 2], s: [SUB, 0], k: [GRIP, 3] }; // prettier-ignore
      const LEN = ["kk.........kk", "kwkk.....kkwk", "kwwwkk.kkwwwk", "kwvvwwkwwvvwk", "mkwwwwkwwwwkm", "mmkkvvkvvkkmm", ".nmmkkkkkmmn.", "...nnmsmnn...", "......s......", "......s......"]; // prettier-ignore
      const XUONG = [".............", "....kk.kk....", "..kkwwkwwkk..", "kkwwvwkwvwwkk", "kwvvwwkwwvvwk", "kwwwvvkvvwwwk", "kkkkwwkwwkkkk", "mmmmkkkkkmmmm", "....nmsmn....", "......s......"]; // prettier-ignore
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 13);
      dong(cham, S, phat > 0 ? LEN : XUONG, B, X, Math.max(2, J.headAnchor.y - 7 * k), 300);
      return 0;
    },
  },
  // lá sen lớn dưới chân, gợn nước và một đoá sen
  85: {
    ten: "Hà diệp thừa phong",
    id: "acc_la_sen",
    ve({ S, k, hong, phat, cham }) {
      const y0 = S.ground - 0.5;
      const [rx, ry] = [17 * k, 4.4 * k];
      for (let y = Math.floor(y0 - ry); y <= Math.min(S.H - 2, y0 + ry); y++)
        for (
          let x = Math.max(1, Math.floor(hong.x - rx));
          x <= Math.min(S.W - 2, hong.x + rx);
          x++
        ) {
          const [a, b] = [(x + 0.5 - hong.x) / rx, (y + 0.5 - y0) / ry];
          const q = Math.hypot(a, b);
          if (q > 1) continue;
          // khe chữ V của lá mở về bên trái
          if (a < -0.25 && Math.abs(b) < (-a - 0.25) * 0.5) continue;
          const gan = Math.abs(Math.sin(Math.atan2(b, a) * 4)) < 0.24 && q > 0.3;
          cham(x, y, MAIN, q > 0.8 ? 2 : gan ? 0 : 1, b < 0 ? 5 : 6);
        }
      const B = { s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], g: [GOLD, 0] };
      const HOA = ["...s...", ".s.s.s.", ".sswss.", "sswgwss", "SsssssS", ".SSSSS."];
      dong(cham, S, HOA, B, Math.min(S.W - 9, hong.x + 9.5 * k), S.ground - 6 - (phat > 0 ? 1 : 0), 301); // prettier-ignore
      return 0;
    },
  },
  // con ma trắng nhỏ lơ lửng, gấu lượn sóng, má hồng
  86: {
    ten: "Tiểu u linh",
    id: "acc_ma_nho",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], s: [SUB, 0], k: [GRIP, 3] };
      const TRUOC = ["...kkkkk...", "..kmmmmmk..", ".kmmmmmmnk.", ".kmkmmkmnk.", "kkmkmmkmnkk", "kmsmmmmsnmk", ".kmmkkmmnk.", ".kmmkkmmnk.", ".kmmmmmnnk."]; // prettier-ignore
      const SAU = TRUOC.map((h, i) => (i > 2 && i < 8 ? h.replace(/k(?=.*k)/g, (q, j) => (j < 2 || j > 8 ? q : "m")).replace(/s/g, "m") : h)); // prettier-ignore
      const DUOI = phat > 0 ? [".kmnkmnkok.", ".kk.kk.kk.."] : [".kmkmnkmnk.", "..k.kk.kk.."];
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 11);
      const Y = Math.max(2, J.headAnchor.y - 6 * k - (phat > 0 ? 1 : 0));
      dong(cham, S, [...(sau ? SAU : TRUOC), ...DUOI], B, X, Y, 300);
      return 0;
    },
  },
};
export const PHU_KIEN_21_MAU = {
  83: [0xc86838, 0x8c5830],
  84: [0x8c4cb8, 0xe84858],
  85: [0x2c9c8c, 0xf080a8],
  86: [0xe8ecf8, 0xf088a0],
};
export const MA_PHU_KIEN_21 = Object.keys(PHU_KIEN_21);

/** Ngoại hình vũ khí 88-91: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_21 = {
  // ổ bánh mì dài, vết rạch chéo sáng màu
  88: {
    ten: "Mạch bính côn",
    id: "ws_banh_mi",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = dai - t;
      if (a < 0 || t < 0) return null;
      const w = 3.7 * Math.sqrt(Math.min(1, (a + 0.4) / 3.4)) * Math.min(1, 0.62 + t / 12);
      if (Math.abs(s) > w) return null;
      const r = (((t + s * 0.9) % 5) + 5) % 5;
      if (Math.abs(s) < w - 1.1 && r < 1.7 && t > 2) return [SUB, 0];
      return [MAIN, s < -0.6 ? 0 : s < w - 1.3 ? 1 : 2];
    },
  },
  // cây hành: thân trắng, lá xanh xoè ba nhánh
  89: {
    ten: "Thông diệp kiếm",
    id: "ws_cay_hanh",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const g = dai * 0.42;
      if (t < 0 || t > dai) return null;
      if (t < g) return Math.abs(s) < 1.9 ? [WHITE, s < 0.7 ? 0 : 2] : null;
      const a = (t - g) / (dai - g);
      for (const [d, cao] of [
        [0, 1],
        [-7.6, 0.86],
        [7.2, 0.8],
      ]) {
        if (a > cao) continue;
        const b = s - d * a;
        const w = 1.75 * Math.min(1, (cao - a) * 5 + 0.3);
        if (Math.abs(b) < w) return a < 0.12 ? [WHITE, 0] : [MAIN, b < -0.2 ? 0 : 1];
      }
      return null;
    },
  },
  // trượng mặt trời: đĩa vàng tươi, tám tia nhọn
  90: {
    ten: "Đại nhật trượng",
    id: "ws_mat_troi",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 7.4);
      const q = Math.hypot(a, s);
      if (q < 3.9) return q < 1.6 ? [WHITE, 0] : [MAIN, s < 0.8 ? 0 : 1];
      if (q < 7.4) {
        const g = ((Math.atan2(s, a) / Math.PI) * 4 + 8) % 1;
        const lech = Math.min(g, 1 - g) * (Math.PI / 4) * q;
        if (lech < (7.8 - q) * 0.42) return [SUB, s < 0 ? 0 : 1];
      }
      return a < 0 && Math.abs(s) < 1.3 ? [GRIP, s < 0 ? 1 : 2] : null;
    },
  },
  // trượng bông tuyết sáu cánh
  91: {
    ten: "Lục xuất trượng",
    id: "ws_bong_tuyet",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 7.4);
      const q = Math.hypot(a, s);
      if (q < 7.6) {
        if (q < 1.6) return [WHITE, 0];
        const g = (((Math.atan2(s, a) / Math.PI) * 3 + 6.5) % 1) - 0.5;
        const [d, n] = [q * Math.cos(g * (Math.PI / 3)), Math.abs(q * Math.sin(g * (Math.PI / 3)))];
        if (n < 1.25) return n < 0.8 || d > 5 ? [WHITE, 0] : [MAIN, 0];
        // nhánh xương cá ở hai phần ba cánh
        if (Math.abs(d - n * 0.7 - 3.6) < 1.05 && n < 3) return [MAIN, 1];
      }
      return a < 0 && Math.abs(s) < 1.3 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_21_MAU = {
  88: [0xd08840, 0xf8dca0],
  89: [0x4cac50, 0xe8f0d8],
  90: [0xf8c030, 0xf07030],
  91: [0x68b8f0, 0x6078a8],
};
export const MA_KIEM_LO_21 = Object.keys(KIEM_LO_21);
