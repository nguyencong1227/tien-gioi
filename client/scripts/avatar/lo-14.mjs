// Lô ngoại hình mười bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 73-76, mặt 71-74, phụ kiện 55-58, ngoại hình vũ khí 60-63. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-13.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, dangNam } from "./ben-mon.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { dong, dungTrenDau } from "./lo-13.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

/** Kiểu tóc có hình dựng trên đỉnh; `lung` = hình riêng khi nhìn sau lưng. */
export const kieu = (hinh, v, lung = hinh) => ({
  bui: null,
  sau(k, dir) {
    if (dir === "up") dungTrenDau(k, dir, lung, v, 2);
  },
  truoc(k, dir) {
    if (dir !== "up") dungTrenDau(k, dir, hinh, v, 3);
  },
});
/** Như `kieu` cho con vật nhìn nghiêng: ở hướng ngang và chéo thì đầu con vật quay theo hướng đi (phải). `mat` = "trai" | "phai": lưới `hinh` và `lung` vẽ con vật nhìn về bên nào (nhìn lưng bút vẽ đã tự lật ngang). */
export const kieuQuay = (hinh, v, lung, mat) => {
  const lat = (h) => h.map((r) => [...r].reverse().join(""));
  const [trai, phai] = mat === "trai" ? [hinh, lat(hinh)] : [hinh, hinh];
  const lungCheo = mat === "phai" ? lat(lung) : lung;
  return {
    bui: null,
    sau(k, dir) {
      if (dir === "up") dungTrenDau(k, dir, k.cheo ? lungCheo : lung, v, 2);
    },
    truoc(k, dir) {
      if (dir !== "up") dungTrenDau(k, dir, k.cheo || dir === "right" ? phai : trai, v, 3);
    },
  };
};
const BUT = [
  "..............kk.",
  "....hhh.....wkkk.",
  "...hhhhh..wwwwk..",
  "...hhhhhsgGwww...",
  "...hhhsssGgw.....",
  "..hssssShh.......",
  ".sssShhhhhh......",
  ".sShhhhhhhhh.....",
];
const SET = [
  ".........gggg....",
  "........gggG.....",
  ".......gggG......",
  "......gggG.......",
  ".....gggggggg....",
  ".....GGGGgggG....",
  "........gggG.....",
  ".......gggG......",
  "....ssggGGsss....",
  "...hhsssssSShh...",
  "..hhhhhhhhhhhhh..",
];
const BUOM = [
  ".sss.........sss.",
  "sssSss.k.k.ssSsss",
  "sswwSss.k.ssSwwss",
  "sSwwSSssksssSwwSs",
  ".sSSSSSskSSSSSSs.",
  "..ssSSSskSSSSss..",
  "...sswSsksSwss...",
  "...sSSsskssSSs...",
  "....sss...sss....",
  "....hhhhhhhhh....",
  "...hhhhhhhhhhh...",
];
const GA = [
  "......ggggg......",
  ".....ggggggg.....",
  "....ggkgggkgg....",
  "....gggsssggg....",
  "....ggggsgggG....",
  "...gggggggggGG...",
  "..hhGgggggggGhh..",
  ".hhhhGGGGGGGhhhh.",
  ".hShhhhhhhhhhShh.",
  "..hhShhhhhhShhh..",
];
const GA_LUNG = GA.map((h, i) => (i > 7 ? h : h.replace(/[sk]/g, "g")));
export const TOC_LO_14 = {
  // búi tóc cài chéo cây bút lông lớn, ngòi trắng chấm mực
  73: { ten: "phán bút trâm", cho: "nam", dai: 1.3, rong: 0.9, mai: "vuot", mai_ben: 0.9, ...kieu(BUT, -0.8) }, // prettier-ignore
  // tia sét vàng dựng trên búi
  74: { ten: "lôi quang kế", cho: "nam", dai: 1.9, rong: 0.95, mai: "lech", mai_ben: 1.1, ...kieu(SET, -0.62) }, // prettier-ignore
  // bướm lớn đậu trên đỉnh đầu, tóc dài
  75: { ten: "đại điệp kế", cho: "nu", dai: 2.6, rong: 1.0, mai: "ngoi", mai_ben: 1.6, ...kieu(BUOM, -0.62) }, // prettier-ignore
  // gà con nằm trong ổ tóc
  76: { ten: "điểu sào kế", cho: "nu", dai: 1.4, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(GA, -0.55, GA_LUNG) }, // prettier-ignore
};
export const MA_TOC_LO_14 = Object.keys(TOC_LO_14).map(Number);

/** Khuôn mặt 71-74: cùng trường với `MAT_LO_3`. */
export const MAT_LO_14 = {
  71: {
    ten: "mặc kính",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [[0, 0, 3], [1, -1, 3]], // prettier-ignore
    // hai tròng đen đặc nối nhau bằng cầu kính liền qua sống mũi, đuôi mỗi tròng là càng kính bạc tách kính khỏi tóc mai (N: bản đầu giống mắt to đen)
    them(c) {
      for (const [x, s] of c.trong) {
        const xa = c.cheo && s > 0; // tròng bên xa hẹp hơn một điểm
        for (let v = 0; v <= c.day; v++)
          for (let i = 0; i < 3; i++)
            if (v < c.day ? !(v && xa && i === 2) : i < (xa ? 1 : 2)) c.cham(x + s * i, v, GRIP, 3);
        for (const i of [2, 3]) c.cham(x + s * i, 0, WHITE, i === 2 ? 0 : 2);
      }
      const X = [...c.giua, ...c.trong.map((q) => q[0])];
      for (let x = Math.min(...X); x <= Math.max(...X); x++) c.cham(x, 0, GRIP, 3);
    },
  },
  72: {
    ten: "thẹn thùng",
    cho: "chung",
    may: [[-3, 3], [-3, 2], [-2, 2]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 3]],
    // má đỏ bừng hai hàng có vạch chéo sẫm, giọt mồ hôi bên trán
    them(c) {
      for (const [x, s] of c.trong)
        for (let i = 0; i < 4; i++)
          for (const j of [1, 2]) c.cham(x + s * i, c.day + j, LIP, (i + j) % 2 ? 0 : 2);
      const a = Math.max(...c.giua) + (c.ngang ? -1 : 1);
      for (const [j, m] of [[-4, 1], [-3, 0], [-2, 2]]) c.cham(a, j, WHITE, m); // prettier-ignore
    },
  },
  73: {
    ten: "hí sửu",
    cho: "nam",
    may: [[-3, 3], [-4, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // mặt hề: mũi đỏ tròn, miệng cười vẽ viền trắng, vệt son dọc trên dưới mắt
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let x = a - 2; x <= b + 2; x++)
        for (let j = -1; j <= 1; j++) {
          const e = Math.min(x - a + 2, b + 2 - x);
          if (j > 0 && e !== 1) continue; // hàng dưới chỉ còn hai khoé, chừa da ở cằm (B: mảng trắng kín cằm giống râu bạc)
          c.cham(x, c.my + j, ...(j === 0 && e > 0 ? [LIP, 3] : [WHITE, j > 0 ? 1 : 0]));
        }
      // nhìn ngang mũi sát mắt nên chỉ tô chót mũi
      for (const x of c.giua) for (const j of c.ngang ? [1] : [0, 1]) c.cham(x, c.day + j, LIP, j ? 2 : 1); // prettier-ignore
      for (const [x, s] of c.trong) for (const v of [-2, -1, c.day + 1, c.day + 2]) c.cham(x + s, v, LIP, 1); // prettier-ignore
    },
  },
  74: {
    ten: "thổi kẹo bong bóng",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 3]],
    // bong bóng kẹo hồng thổi phồng trước miệng, một đốm sáng, mép dưới sẫm
    them(c) {
      const a = Math.min(...c.giua) - 1;
      [".pp.", "pwpp", "pppr", ".rr."].forEach((h, j) =>
        [...h].forEach((q, i) => {
          if (q !== ".") c.cham(a + i, c.my + j - 1, ...(q === "w" ? [WHITE, 0] : [LIP, q === "p" ? 0 : 1])); // prettier-ignore
        }),
      );
    },
  },
};
export const MA_MAT_LO_14 = Object.keys(MAT_LO_14).map(Number);

/** Phụ kiện 55-58: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_14 = {
  // heo con hồng đi bên chân, vòng cổ vàng
  55: {
    ten: "Linh trư tuỳ thân",
    id: "acc_linh_tru",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3] }; // prettier-ignore
      const NGANG = ["........kk.kk.", "........kskmk.", ".kk.kkkkkmmmmk", "k.kkmmmmmmkmsk", ".kkmmmmmmmmssk", "..kmmmmmmgmmsk", "..kmmmmmmgGkk.", "..knmmmmmnnk..", "..knnkkknnnk..", "..kSk...kSk...", "..kkk...kkk..."]; // prettier-ignore
      const TRUOC = [".kkk...kkk.", ".kskkkkksk.", "kmmmmmmmmmk", "kmkmmmmmkmk", "kmmsssssmmk", "kmmskskSmmk", ".kmsssSSmk.", ".kgggggGGk.", ".kmmmmmmnk.", ".kSkmmmkSk.", ".kkkkkkkkk."]; // prettier-ignore
      const SAU = [".kkk...kkk.", ".kmkkkkkmk.", "kmmmmmmmmmk", "kmmmmmmmmnk", "kmmmmmmmmnk", "kmmmkkkmmnk", ".kmmksskmk.", ".kmmmkskmk.", ".knmmmmmnk.", ".kSkmmmkSk.", ".kkkkkkkkk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[2].length;
      const nam = dangNam(J, hong, k);
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      const Y = S.ground - 1 - h.length;
      // cả mình nhún một điểm theo nhịp, chân đứng yên
      dong(cham, S, h.slice(8), B, X, Y + 8, 300);
      dong(cham, S, h.slice(0, 9), B, X, Y - (phat > 0.5 ? 1 : 0), 301);
      return 0;
    },
  },
  // hai thanh kiếm đeo chéo sau lưng: chuôi nhô trên vai, mũi ló dưới hông
  56: {
    ten: "Song kiếm hộ bối",
    id: "acc_song_kiem",
    ve({ L, S, k, vai, hong, ngang, sau, phat, kep, khoetThan }) {
      const d = sau ? 80 : 40;
      const x0 = vai.x - (ngang ? 4 * k : 0);
      for (const s of ngang ? [-1] : [-1, 1]) {
        // nhìn ngang chỉ thấy một kiếm: chuôi nhô sau gáy, mũi khuất sau hông
        const [rt, rd] = ngang ? [-9, -4] : [s * 12, -s * 12];
        const A = kep({ x: x0 + rt * k, y: vai.y - 10 * k }, 3 * k);
        const C = kep({ x: hong.x - (ngang ? 2 * k : 0) + (rd + phat * 0.4) * k, y: hong.y + 9 * k }, 3 * k); // prettier-ignore
        const l = Math.hypot(C.x - A.x, C.y - A.y);
        const [ux, uy] = [(C.x - A.x) / l, (C.y - A.y) / l];
        for (let y = 2; y < S.ground - 2; y++)
          for (let x = 2; x < S.W - 2; x++) {
            const [a, b] = [x + 0.5 - A.x, y + 0.5 - A.y];
            const [t, e] = [a * ux + b * uy, Math.abs(a * -uy + b * ux)];
            if (t < 0 || t > l) continue;
            const z = d + (s > 0 ? 0.5 : 0);
            const sang = a * -uy + b * ux < 0 ? 0 : 1;
            // [nửa bề rộng, dải màu, sắc]: núm vàng, chuôi quấn dây, chắn tay, lưỡi thon về mũi
            const [r, m, sac] =
              t < 2 * k
                ? [2 * k, GOLD, 0]
                : t < 7.5 * k
                  ? [1.7 * k, SUB, Math.floor(t) % 3 ? 0 : 2]
                  : t < 10 * k
                    ? [4.2 * k, GOLD, sang]
                    : [2.2 * k * Math.min(1, (l - t) / (4 * k)) + 0.3, MAIN, sang];
            if (e < r) L.put(x, y, m, sac, 71 + s, m === GOLD ? z + 0.1 : z);
          }
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // cá voi con bay cạnh đầu, phun nước theo nhịp
  57: {
    ten: "Phi kình tuỳ thân",
    id: "acc_phi_kinh",
    ve({ S, J, k, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], w: [WHITE, 0], v: [WHITE, 1], b: [SUB, 0], k: [GRIP, 3] }; // prettier-ignore
      const CA = ["..kkkkk..kk.kk", ".kmmmmmk.kmkmk", "kmmmmmmmk.kmk.", "kmkmmmmmmkkmk.", "kmmmmmmmmmmnk.", "kwwwwsnmmmnk..", ".kwvwwssnnk...", "..kkkkkkkk...."]; // prettier-ignore
      const X = canhDau(S, J, k, benBay(J, sau ? -1 : 1), 14);
      const Y = Math.max(5, J.headAnchor.y - 7 * k + (phat > 0.5 ? -1 : 0));
      // mặt cá luôn quay về phía người
      const lat = X + 7 < J.headAnchor.x;
      const ca = lat ? CA.map((h) => [...h].reverse().join("")) : CA;
      dong(cham, S, ca, B, X, Y, 300);
      const voi = phat > 0.5 ? ["b.b", ".b.", ".b."] : phat < -0.5 ? [".b."] : ["b.b", ".b."];
      dong(cham, S, voi, B, X + (lat ? 8 : 3), Y - voi.length, 300);
      return 0;
    },
  },
  // nơ bướm lớn thắt sau lưng, hai dải lụa buông
  58: {
    ten: "Đại nơ kết",
    id: "acc_dai_no",
    ve({ be, khep, L, k, vai, hong, ngang, sau, phat, kep, khoetThan }) {
      const [x0, y0] = [lerp(vai.x, hong.x, 0.7) - (ngang ? 3 * k : 0), lerp(vai.y, hong.y, 0.7)];
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        const e = k * be(s) * khep(x0, s, 13.5 * k * be(s), 4 * k);
        const p = (x, y, r, z = 0) => kep({ x: x0 + s * x * e, y: y0 + y * k, d: d + z }, r * k);
        // dải buông
        L.capsule(p(1, 1, 2), p(6 + phat * 0.6, 9, 2.2), 1.6 * k, 2.2 * k, SUB, 71);
        L.capsule(p(6 + phat * 0.6, 9, 2.2), p(8.5 + phat, 16, 2.6), 2.2 * k, 2.6 * k, SUB, 71);
        // cánh nơ phình ra ngoài, lòng nơ sẫm
        L.capsule(p(1, 0, 2, 1), p(11.5, -4 - phat * 0.4, 4.6, 1), 1.6 * k, 4.6 * k, MAIN, 72);
        L.capsule(p(11, 0, 3, 1), p(12.5, 3, 2.6, 1), 3 * k, 2.4 * k, MAIN, 72);
        L.capsule(p(8, -2, 1, 2), p(12, -3.4, 1.8, 2), 0.7 * k, 1.7 * k, SUB, 72, 0.5);
      }
      if (sau) {
        L.capsule({ x: x0, y: y0 - 1.4 * k, d: d + 3 }, { x: x0, y: y0 + 1.4 * k, d: d + 3 }, 2.6 * k, 2.6 * k, GOLD, 73); // prettier-ignore
      } else khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_14_MAU = {
  55: [0xf8b4c0, 0xe87890],
  56: [0xb8d4e8, 0x4858a0],
  57: [0x5890d0, 0x90dcf0],
  58: [0xe8607c, 0xb03058],
};
export const MA_PHU_KIEN_14 = Object.keys(PHU_KIEN_14);

/** Ngoại hình vũ khí 60-63: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_14 = {
  // mỏ neo: thân thẳng, thanh ngang gần tay, hai ngạnh cong ngược ở đầu
  60: {
    ten: "Thiết miêu",
    id: "ws_thiet_mieu",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const [a, b] = [t - (dai - 6.4), Math.abs(s)];
      const e = Math.hypot(a, b);
      if (e < 6.4 && e > 3.8 && a > 0) return [MAIN, s < 0 ? 0 : 1];
      // hai ngạnh nhọn chĩa ngược về tay cầm
      if (a > -4 && a <= 0 && Math.abs(b - 5.4) < 1 + (a + 4) * 0.45) return [MAIN, s < 0 ? 0 : 1];
      if (Math.abs(t - dai * 0.36) < 1.4 && b < 3.6) return [SUB, s < 0 ? 0 : 1];
      return b < 1.5 && t < dai - 1 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
  // cây xương rồng: thân gai trắng, hai nhánh cong lệch nhau, bông hoa ở ngọn
  61: {
    ten: "Tiên nhân chưởng",
    id: "ws_xuong_rong",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v, dai }) {
      const b = Math.abs(s);
      if (t > dai - 2.6 && t < dai && b < 2) return [SUB, s < 0 ? 0 : 1];
      const than = v > 0.16 && t < dai - 2 && b < 2.8;
      // nhánh: gốc ngang rồi bẻ dọc theo thân
      const [g, c] = s < 0 ? [0.34, 0.66] : [0.5, 0.86];
      const nhanh = (Math.abs(t - dai * g) < 1.4 && b < 6) || (b > 4 && b < 6.8 && t > dai * g - 1 && t < dai * c); // prettier-ignore
      if (!than && !nhanh) return v < 0.2 && b < 1.4 ? [GRIP, 1] : null;
      if (than && b < 1 && Math.floor(t) % 3 === 0) return [WHITE, 0];
      return [MAIN, s < -1 ? 0 : s < 1.4 ? 1 : 2];
    },
  },
  // đùi gà nướng
  62: {
    ten: "Kê thoái",
    id: "ws_ke_thoai",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const u = (t - dai * 0.3) / (dai * 0.7);
      if (u < 0) return Math.abs(s) < 1.5 ? [WHITE, s < 0 ? 0 : 1] : null;
      // thịt bầu ở đầu xa, thắt dần về khúc xương
      const w = u < 0.62 ? lerp(1.4, 4.8, (u / 0.62) ** 1.2) : 4.8 * Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.38) ** 2)); // prettier-ignore
      if (Math.abs(s) > w) return null;
      if (s < -w * 0.3 && s > -w * 0.62 && u > 0.45 && u < 0.8) return [WHITE, 0];
      return s < w * 0.15 ? [MAIN, 0] : [SUB, s > w * 0.6 ? 1 : 0];
    },
  },
  // kéo lớn: hai lưỡi xoè chữ V, chốt vàng
  63: {
    ten: "Kim tiễn",
    id: "ws_kim_tien",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const p = dai * 0.3;
      if (Math.hypot(t - p, s) < 1.7) return [GOLD, s < 0 ? 0 : 1];
      const b = Math.abs(s);
      if (t < p) return Math.abs(b - 2.6) < 1.4 ? [SUB, s < 0 ? 0 : 1] : null;
      const u = (t - p) / (dai - p);
      const [trong, ngoai] = [u * 3.4 - 0.4, u * 3.4 + 3 * Math.sqrt(1 - u) + 0.8];
      return b > trong && b < ngoai ? [MAIN, b > ngoai - 1.4 ? (s < 0 ? 0 : 1) : 2] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_14_MAU = {
  60: [0x7088a0, 0xb07840],
  61: [0x58b060, 0xf07ca0],
  62: [0xd88840, 0xa85428],
  63: [0xc4d4e4, 0xc83c48],
};
export const MA_KIEM_LO_14 = Object.keys(KIEM_LO_14);
