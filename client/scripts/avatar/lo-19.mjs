// Lô ngoại hình mười chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 93-96, mặt 91-94, phụ kiện 75-78, ngoại hình vũ khí 80-83. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-18.mjs`; món nào người dùng tick thì mới nối vào gói.
import { lerp, RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { kieuGiu, thayMat } from "./lo-18.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const THUYEN = [
  "........k........",
  ".......wkss......",
  "......wwksss.....",
  ".....wwwkssss....",
  "....wwwwksssss...",
  "...wwwwwksssssS..",
  "........k........",
  ".gggggggggggggg..",
  "..gGGGGGGGGGGg...",
  "...GGGGGGGGGG....",
  "..hhhhhhhhhhhhh..",
];
const THONG = [
  "........g........",
  ".......ggg.......",
  "........s........",
  "......wwsss......",
  ".....wwssssS.....",
  ".......sss.......",
  ".....wwssssS.....",
  "...wwwsssgsSSS...",
  "..wwssgsssssSSS..",
  "........k........",
  ".......kkk.......",
  "..hhhhhhhhhhhhh..",
];
const CA_VANG = [
  ".gg..............",
  ".gggg....ggg.....",
  "..gGgg..ggggg....",
  "...gGggggggggg...",
  "...ggggGgGggkgg..",
  "..gGgggGgGggggw..",
  ".gGgg.gggggggw...",
  ".gg....gGgww.....",
  "..s..s..gg..s..s.",
  ".sssSSsssSSsssSs.",
  "..hhhhhhhhhhhhh..",
];
const HOP = [
  "....ggg...ggg....",
  "...gG.gg.gg.Gg...",
  "...gGgggggggGg...",
  "....ggggggggg....",
  "..sssssgggsssss..",
  "..SSSSSgGgSSSSS..",
  "...ssssgGgsssS...",
  "...ssssgGgsssS...",
  "...ssssgGgsssS...",
  "...sSSSgGgSSSS...",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_19 = {
  // thuyền buồm vàng, hai cánh buồm trắng và màu dây
  93: { ten: "phàm chu kế", cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(THUYEN, -0.62) }, // prettier-ignore
  // cây tùng phủ tuyết, sao vàng trên ngọn
  94: { ten: "tuyết tùng kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(THONG, -0.62) }, // prettier-ignore
  // cá vàng nhảy trên sóng, đầu quay cùng phía mặt
  95: { ten: "kim ngư kế", bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieuGiu(CA_VANG, -0.6) }, // prettier-ignore
  // hộp quà thắt nơ vàng
  96: { ten: "lễ hạp kế", bop_xa: 0.86, cho: "nu", dai: 1.6, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(HOP, -0.6) }, // prettier-ignore
};
export const MA_TOC_LO_19 = Object.keys(TOC_LO_19).map(Number);

/** Khuôn mặt 91-94: cùng trường với `MAT_LO_3`. */
export const MAT_LO_19 = {
  91: {
    ten: "nhăn nhó",
    cho: "chung",
    may: [null, [-3, 3], [-2, 3]],
    duoi: null,
    mo: 1,
    moi: [],
    // hai mắt nhắm tịt > <, miệng há, má đỏ
    them(c) {
      thayMat(c, ["dddd", "ddkk", "dkdd", "ddkk"], c.day - 3, { k: [GRIP, 3] });
      for (const [x, s] of c.trong) for (const i of [1, 2]) c.cham(x + s * i, c.day + 1, LIP, 0);
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let x = a - 1; x <= b + (c.ngang ? 0 : 1); x++) {
        c.cham(x, c.my, GRIP, 3);
        // góc chéo cằm hẹp: môi dưới sẽ rơi xuống cổ
        if (!c.cheo && x >= a && x <= b) c.cham(x, c.my + 1, LIP, 1);
      }
    },
  },
  92: {
    ten: "cấm ngôn",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // khẩu trang vải xám lam che nửa dưới mặt, dấu X đỏ ở chỗ miệng (X trần trên da đọc thành miệng cười, vải đen thành râu)
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let v = c.day + 1; v <= c.my + 5; v++)
        for (let x = a - 9; x <= b + 9; x++)
          if (Math.abs(x + 0.5 - c.ox) <= c.nua(v)) c.cham(x, v, STEEL, v === c.day + 1 ? 1 : 2); // prettier-ignore
      const X = c.ngang ? ["k.k", ".k.", "k.k"] : ["k..k", ".kk.", "k..k"];
      const x0 = c.ngang ? b - 2 : a - 1;
      const v0 = Math.max(c.day + 1, c.my - 2);
      X.forEach((h, j) =>
        [...h].forEach((q, i) => {
          if (q === "k") c.cham(x0 + i, v0 + j, LIP, 2);
        }),
      );
    },
  },
  93: {
    ten: "kính lặn",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 3], [1, -1, 3]], // prettier-ignore
    // một tròng kính lớn liền hai mắt, gọng vàng, mặt kính lam có vệt loá
    them(c) {
      const X = c.trong.flatMap(([x, s]) => [x, x + s * 3]);
      const [a, b] = [Math.min(...X), Math.max(...X) + (c.ngang ? 1 : 0)];
      for (let v = -2; v <= c.day + 1; v++)
        for (let x = a; x <= b; x++) {
          const goc = (v === -2 || v === c.day + 1) && (x === a || x === b);
          if (goc) continue;
          const vien = v === -2 || v === c.day + 1 || x === a || x === b;
          const loa = (x - a + v + 2) % 6 === 3;
          c.cham(x, v, ...(vien ? [GOLD, v > 0 ? 2 : 1] : loa ? [WHITE, 0] : [STEEL, 2]));
        }
    },
  },
  94: {
    ten: "châu liêm che diện",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // chuỗi vàng vắt ngang sống mũi, các dây ngọc trai rủ xuống che nửa dưới mặt
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const v0 = c.day + 1;
      for (let x = a - 9; x <= b + 9; x++) {
        if (Math.abs(x + 0.5 - c.ox) > c.nua(v0)) continue;
        c.cham(x, v0, GOLD, (x - a) % 2 ? 1 : 0);
        if ((x - a) % 3) continue; // dây thưa, dày quá thì giống nhe răng
        const dai = 4 - Math.min(2, Math.floor(Math.max(a - x, x - b, 0) / 3));
        for (let j = 1; j <= dai; j++) c.cham(x, v0 + j, ...(j === dai ? [GOLD, 1] : [WHITE, j % 2 ? 0 : 2])); // prettier-ignore
      }
    },
  },
};
export const MA_MAT_LO_19 = Object.keys(MAT_LO_19).map(Number);

/** Phụ kiện 75-78: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_19 = {
  // cáo con lông cam, đuôi to chót trắng
  75: {
    ten: "Linh hồ tuỳ thân",
    id: "acc_cao_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], w: [WHITE, 0], v: [WHITE, 1], s: [SUB, 0], k: [GRIP, 3] }; // prettier-ignore
      const NGANG = [".......k..k..", ".......kkkmk.", ".kk....kmmmk.", "kwwk..kmmkmmk", "kwmmk.kmmmmwk", "kmmmkkkmmwwwk", ".kmmmmmssskk.", "..kmmmmmwwk..", "..knmmnnwk...", "..knknk.kk...", "..kk.kk.kk..."]; // prettier-ignore
      const TRUOC = ["k.......k..", "kk.....kk..", "kmk...kmk..", "kmmkkkmmk..", "kmmmmmmmkkk", "kmkmmmkmkwk", "kwwmmmwwkwk", ".kwwkwwkmmk", "..kssskkmmk", "..kmwmmkmk.", "..kmwmmmk..", "..knknkk...", "..kk.kk...."]; // prettier-ignore
      const SAU = ["k.......k..", "kk.....kk..", "kmk...kmk..", "kmmkkkmmk..", "kmmmmmmmk..", "kmmmmmmmk..", ".kmkkkkmk..", "..kkmmmkk..", "..kmmmmmk..", "..kmmmmmk..", "..kwmmmwk..", "...kwwwk...", "....kkk...."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[0].length;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      const Y = S.ground - h.length;
      // nhún theo nhịp, chân đứng yên
      dong(cham, S, h.slice(-2), B, X, S.ground - 2, 300);
      dong(cham, S, h.slice(0, -1), B, X, Y - (phat > 0.5 ? 1 : 0), 301);
      return 0;
    },
  },
  // bốn xúc tu uốn lượn sau lưng, giác hút sáng
  76: {
    ten: "Xúc tu hộ bối",
    id: "acc_xuc_tu",
    ve({ L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 2 * k : 0), lerp(vai.y, hong.y, 0.55)];
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        // sát mép ô thì xúc tu co lại chứ không bị xén phẳng
        const cho = (s < 0 ? x0 : S.W - x0) - 4.6;
        for (const [n, cao, dai] of [
          [0, -12, 15],
          [1, 9, 15],
        ]) {
          const rong = Math.max(7 * k, Math.min(dai * k, cho));
          for (let i = 0; i <= 60; i++) {
            const t = i / 60;
            // vươn ra rồi cuộn chót ngược lên / xuống
            const cuon = t > 0.7 ? ((t - 0.7) / 0.3) * Math.PI : 0;
            const xa = rong * Math.min(1, t / 0.7) - (t > 0.7 ? (1 - Math.cos(cuon)) * 3.2 * k : 0);
            const len = cao * k * Math.sin((Math.min(1, t / 0.7) * Math.PI) / 2);
            const y = y0 + len + (n ? -1 : 1) * Math.sin(cuon) * 4.4 * k + Math.sin(t * 6 + phat * 1.5) * 1.1 * k; // prettier-ignore
            const r = lerp(3.4, 1.1, t) * k;
            for (let v = Math.floor(y - r); v <= y + r; v++)
              for (let u = Math.floor(x0 + s * xa - r); u <= x0 + s * xa + r; u++) {
                const [a, b] = [u + 0.5 - (x0 + s * xa), v + 0.5 - y];
                if (Math.hypot(a, b) > r || u < 2 || u > S.W - 3 || v < 2 || v >= S.ground - 1) continue; // prettier-ignore
                // giác hút chấm sáng dọc bụng xúc tu
                const giac = i % 11 === 6 && Math.hypot(a, b - r * 0.4) < 0.8;
                L.put(u, v, giac ? SUB : MAIN, giac ? 0 : b < -r * 0.2 ? 1 : 2, 71 + s * (1 + n), d + (giac ? 0.3 : n * 0.1)); // prettier-ignore
              }
          }
        }
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // đèn trời giấy cam thắp lửa, trôi lên xuống cạnh đầu
  77: {
    ten: "Khổng minh đăng",
    id: "acc_den_troi",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], g: [GOLD, 0], G: [GOLD, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const DEN = ["...kkkkk...", "..kmmmmnk..", ".kmmmmmmnk.", "kmmmmmmmmnk", "kmmsmmmsmnk", "kmmsgggsmnk", "kmmsgggsmnk", ".kmgwwggnk.", ".kmgwwggnk.", "..kgwwgnk..", "..kkkkkkk..", "...k.g.k...", "....ggg....", "....kkk...."]; // prettier-ignore
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 11);
      const Y = Math.max(2, J.headAnchor.y - 9 * k - phat * 1.4);
      // ngọn lửa phập phồng
      dong(cham, S, phat > 0 ? DEN : DEN.map((r, j) => (j === 11 ? "...k...k..." : r)), B, X, Y, 300); // prettier-ignore
      return 0;
    },
  },
  // hai bánh xe lửa lăn hai bên chân
  78: {
    ten: "Phong hoả luân",
    id: "acc_phong_hoa_luan",
    ve({ S, J, k, hong, ngang, phat, cham }) {
      const r = Math.round(5 * k) + 0.4;
      const cy = S.ground - 1.5 - Math.floor(r);
      for (const s of [-1, 1]) {
        // tâm rơi đúng giữa một điểm để nan hoa thẳng hàng
        const x0 = Math.max(r + 4, Math.min(S.W - r - 4, hong.x + s * (ngang ? 12 : 13) * k));
        const cx = Math.floor(x0) + 0.5;
        for (let y = Math.floor(cy - r - 5); y < S.ground; y++)
          for (let x = Math.floor(cx - r - 4); x <= cx + r + 4; x++) {
            if (x < 2 || x > S.W - 3 || y < 2) continue;
            // nằm gục sát đất thì bánh xe không đè lên mặt
            if (Math.hypot(x + 0.5 - J.headAnchor.x, y + 0.5 - J.headAnchor.y) < S.headR * 0.7) continue; // prettier-ignore
            const [a, b] = [x + 0.5 - cx, y + 0.5 - cy];
            const q = Math.hypot(a, b);
            // vành vàng mỏng, lòng tối, bốn nan xoay một phần tám vòng mỗi nhịp
            const nan = phat > 0 ? a * b === 0 : Math.abs(a) === Math.abs(b);
            if (q <= r && q > r - 1.1) cham(x, y, GOLD, b < 0 ? 0 : 1, 301);
            else if (q <= r) cham(x, y, ...(nan ? [GOLD, 1] : [GRIP, 3]), 300);
            else {
              // lưỡi lửa đỏ bốc lên từ nửa trên vành
              const len = Math.max(0, -b / q); // chỉ bốc thẳng lên, hai bên hông ngắn dần
              const luoi = 0.8 + 3.6 * len * Math.abs(Math.sin(a * 0.9 + s + phat));
              if (q < r + luoi * k) cham(x, y, q < r + 1.2 && b < 0 ? SUB : MAIN, 1, 299); // prettier-ignore
            }
          }
      }
      return 0;
    },
  },
};
export const PHU_KIEN_19_MAU = {
  75: [0xf08838, 0xe04848],
  76: [0x9858b8, 0xf0b0d8],
  77: [0xf89048, 0xe85830],
  78: [0xe84828, 0xf8a030],
};
export const MA_PHU_KIEN_19 = Object.keys(PHU_KIEN_19);

/** Ngoại hình vũ khí 80-83: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_19 = {
  // quả chuối cong, hai đầu nâu
  80: {
    ten: "Hương tiêu đao",
    id: "ws_qua_chuoi",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      // phần giao của vòng ngoài và phần ngoài vòng trong: lưỡi liềm tròn, hai chót nhọn
      const f = Math.min(1, dai / 13.6); // khung nhỏ: quả thu lại để cuống còn chạm tay
      const a = (t - dai) / f + 6.6;
      if (a > 6.6) return null;
      const [q, p] = [Math.hypot(a, s / f + 0.6), Math.hypot(a, s / f - 3.8)];
      if (q <= 7 && p >= 6.7) {
        if (Math.abs(a) > 5.4) return [SUB, 1];
        return [MAIN, q > 6 ? 0 : p > 8 ? 1 : 2];
      }
      return a < -4.6 && Math.abs(s) < 1.3 ? [SUB, 0] : null;
    },
  },
  // càng cua khổng lồ hé mở
  81: {
    ten: "Cự giải kiềm",
    id: "ws_cang_cua",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 11);
      if (a > 11) return null;
      if (a < 0) return Math.abs(s) < 1.6 ? [MAIN, s < 0 ? 1 : 2] : null;
      const w = a < 6 ? 5.4 * Math.sqrt(1 - ((a - 5) / 5.6) ** 2) : 5.4 * Math.sqrt(1 - ((a - 5) / 6.4) ** 2); // prettier-ignore
      if (Math.abs(s) > w) return null;
      // khe mở hình nêm giữa hai ngón, mép khe có răng ngà
      const khe = (a - 4.4) * 0.42;
      const u = Math.abs(s - 0.6);
      if (a > 4.4 && u < khe) return null;
      if (a > 5.4 && u < khe + 1.1) return [SUB, 0];
      return [MAIN, s < -1.6 ? 0 : s < 2 ? 1 : 2];
    },
  },
  // bó hoa gói giấy
  82: {
    ten: "Hoa thúc",
    id: "ws_bo_hoa",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 13);
      if (a < 0) return Math.abs(s) < 1.2 ? [SUB, 1] : null;
      // giấy gói hình nón từ cuống tới miệng, nơ thắt
      if (a < 6.6) {
        if (Math.abs(s) > 0.9 + a * 0.62) return null;
        return a > 1.2 && a < 2.4 ? [MAIN, 1] : [SUB, s < 0 ? 0 : 1];
      }
      for (const [x, y, r] of [
        [10.4, 0, WHITE],
        [8.2, -3.4, MAIN],
        [8.2, 3.4, GOLD],
      ]) {
        const q = Math.hypot(a - x, s - y);
        if (q < 0.9) return r === GOLD ? [MAIN, 1] : [GOLD, 0];
        if (q < 2.6) return [r, s > y + 0.8 ? 1 : 0];
      }
      return null;
    },
  },
  // trượng đầu lâu: hộp sọ trắng, hốc mắt sẫm, hàm răng
  83: {
    ten: "Khô lâu trượng",
    id: "ws_dau_lau",
    chan: "khong",
    mau_chan: SUB,
    tua: MAIN,
    hinh({ t, s, dai }) {
      const a = (t - (dai - 9.4)) * 1.12; // sọ gọn lại, chừa cán dài
      const b = Math.abs(s);
      if (a > 10.5) return null;
      if (a < 0) return b < 1.3 ? [MAIN, s < 0 ? 0 : 1] : null;
      if (a < 3) return b < 2.8 ? (a > 1.8 ? [GRIP, 3] : Math.floor(s + 20) % 2 ? [WHITE, 0] : [WHITE, 2]) : null; // prettier-ignore
      if (Math.hypot((a - 6.4) / 4.2, s / 5) > 1) return null;
      if (Math.hypot(a - 5.6, b - 2.3) < 1.5) return [GRIP, 3];
      return [WHITE, s < 1.6 ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_19_MAU = {
  80: [0xf8d848, 0x805838],
  81: [0xe85038, 0xf8e8d0],
  82: [0xf06888, 0x70b070],
  83: [0x584870, 0x9880b8],
};
export const MA_KIEM_LO_19 = Object.keys(KIEM_LO_19);
