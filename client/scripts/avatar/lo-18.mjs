// Lô ngoại hình mười tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 89-92, mặt 87-90, phụ kiện 71-74, ngoại hình vũ khí 76-79. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-17.mjs`; món nào người dùng tick thì mới nối vào gói.
import { lerp, RAMP } from "./layers.mjs";
import { canhDau, dong, dungTrenDau } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP, SKIN } = RAMP;

const CHONG_CHONG = [
  ".sss.............",
  "sssssss..........",
  ".SssssssgGg......",
  "....SSSsgggsss...",
  "......SSgGgssssss",
  "........g.Sssssss",
  "........g...SSSS.",
  "........G........",
  ".......ggG.......",
  ".....ggggggG.....",
  "...hhhhhhhhhhh...",
  "..hhhhhhhhhhhhh..",
];
const NEN = [
  "........g........",
  ".......ggg.......",
  ".......ggg.......",
  "........k........",
  ".....wwwwwww.....",
  ".....wwwwwvv.....",
  ".....wvwwwvv.....",
  ".....wvwwwvv.....",
  ".....wwwwwvv.....",
  "....ggggggggG....",
  ".....SsssssS.....",
  "..hhhhhhhhhhhhh..",
];
const THIEN_NGA = [
  "............www..",
  "...........wwwww.",
  "...........wwwkgg",
  "..ww.......www..g",
  ".wwwwww....www...",
  ".wwwwwwww...www..",
  ".vwwwwwwwww..www.",
  "..wwwvvwwwwwwwww.",
  "..vwwwwvvwwwwwww.",
  "...vwwwwwwwwwww..",
  "..SsssSSsssSSsss.",
  "..hhhhhhhhhhhhh..",
];
const CHUONG = [
  "...sss.....sss...",
  "..sssSs...sSsss..",
  "..ssSSsssssSSss..",
  "..sssSssSssSsss..",
  "...sss.ggg.sss...",
  "......ggggG......",
  ".....gwgggGG.....",
  ".....gwgggGG.....",
  "....ggwggggGG....",
  "....GGGGGGGGG....",
  ".......kkk.......",
  "..hhhhhhhhhhhhh..",
];
/** Như `kieu` nhưng con vật luôn quay đầu sang phải, cùng phía mặt người khi đi ngang (N: đầu quay trái thì trông như bơi lùi). */
export const kieuGiu = (hinh, v) => ({
  bui: null,
  sau(k, dir) {
    if (dir === "up") dungTrenDau(k, dir, hinh, v, 2, true);
  },
  truoc(k, dir) {
    if (dir !== "up") dungTrenDau(k, dir, hinh, v, 3, true);
  },
});
export const TOC_LO_18 = {
  // chong chóng tre hai cánh
  89: { ten: "trúc tinh đình kế", cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(CHONG_CHONG, -0.62) }, // prettier-ignore
  // nến cháy trên đĩa vàng
  90: { ten: "chúc quang kế", bop_xa: 0.86, cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(NEN, -0.62) }, // prettier-ignore
  // thiên nga cổ cong
  91: { ten: "thiên nga kế", bop_xa: 0.86, cho: "nu", dai: 2.6, rong: 1.0, mai: "ngoi", mai_ben: 1.6, ...kieuGiu(THIEN_NGA, -0.6) }, // prettier-ignore
  // chuông vàng dưới nơ
  92: { ten: "linh đang kế", cho: "nu", dai: 1.6, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(CHUONG, -0.6) }, // prettier-ignore
};
export const MA_TOC_LO_18 = Object.keys(TOC_LO_18).map(Number);

/** Vẽ hình thay cho mỗi con mắt: hàng đầu ở `v0`, cột đầu lệch vào trong một cột; ký tự `.` bỏ qua, `d` là da. */
export const thayMat = (c, hinh, v0, B) => {
  for (const [x, s] of c.trong)
    hinh.forEach((h, j) =>
      [...h].forEach((q, i) => {
        if (q !== ".") c.cham(x + s * (i - 1), v0 + j, ...(q === "d" ? [SKIN, 1] : B[q]));
      }),
    );
};
/** Khuôn mặt 87-90: cùng trường với `MAT_LO_3`. */
export const MAT_LO_18 = {
  87: {
    ten: "xích diện",
    cho: "nam",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [],
    // cả mặt đỏ như gấc, trán sáng, hàm sẫm; chừa mắt và mày
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let v = -7; v <= c.my + 5; v++)
        for (let x = a - 9; x <= b + 9; x++) {
          const mep = c.nua(v) - Math.abs(x + 0.5 - c.ox);
          if (mep < 0) continue;
          const net = c.trong.some(([q, s]) => {
            const i = (x - q) * s;
            // hai mắt rộng hai cột, mày rậm hai hàng xếch lên
            return (i >= 0 && i < 2 && v >= 0 && v <= c.day) || (i >= -1 && i < 2 && v === -2 - i);
          });
          if (net) continue;
          c.cham(x, v, LIP, mep < 1.2 || v > c.my + 1 ? 1 : 0);
        }
      for (const [x, s] of c.trong)
        for (const i of [0, 1, 2]) c.cham(x + s * i, -2 - i + 1, HAIR, 3);
      for (const x of c.giua) c.cham(x, c.my, LIP, 3);
    },
  },
  88: {
    ten: "loá kính",
    cho: "chung",
    may: [null, [-3, 3], [-3, 3]],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 3]],
    // hai tròng kính loá trắng trong gọng sẫm, cầu kính nối qua mũi
    them(c) {
      const h = c.day > 1 ? ["kkkk", "kwwk", "kwvk", "kvwk", "kkkk"] : ["kkkk", "kwwk", "kwvk", "kkkk"]; // prettier-ignore
      const X = c.trong.map((q) => q[0]);
      if (!c.ngang) for (let x = Math.min(...X); x <= Math.max(...X); x++) c.cham(x, 0, GRIP, 3);
      thayMat(c, h, -1, { k: [GRIP, 3], w: [WHITE, 0], v: [WHITE, 1] });
    },
  },
  89: {
    ten: "hoả nhãn",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 3], [1, 0, 2]], // prettier-ignore
    // hai mắt rực sáng, ngọn lửa liếm lên chếch ra ngoài
    them(c) {
      const h = ["...r.", "..r.r", "..rrr", ".rGr.", ".kkk", ".gwg"];
      if (c.day > 1) h.push(".GgG");
      thayMat(c, h, -4, { r: [LIP, 1], g: [GOLD, 0], G: [GOLD, 1], w: [WHITE, 0], k: [GRIP, 3] });
    },
  },
  90: {
    ten: "búp bê vải",
    cho: "nu",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // mắt khuy áo đen, miệng cười khâu chỉ, má hồng tròn
    them(c) {
      thayMat(c, [".wk", ".kk", ".kk"], c.day - 2, { k: [GRIP, 3], w: [WHITE, 0] });
      for (const [x, s] of c.trong) for (const i of [2, 3]) c.cham(x + s * i, c.day + 1, LIP, 0);
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      // đường khâu dài, chỉ hai mũi chỉ dọc để không thành hàm răng
      for (let x = a - 2; x <= b + (c.ngang ? 1 : 2); x++) c.cham(x, c.my, LIP, 3);
      for (const x of c.ngang || c.cheo ? [a - 1] : [a - 1, b + 1])
        for (const j of [-1, 1]) c.cham(x, c.my + j, LIP, 3);
    },
  },
};
export const MA_MAT_LO_18 = Object.keys(MAT_LO_18).map(Number);

/** Phụ kiện 71-74: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_18 = {
  // cừu con lông xù, mặt nâu, chuông cổ
  71: {
    ten: "Linh dương tuỳ thân",
    id: "acc_cuu_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], w: [WHITE, 0], v: [WHITE, 1], s: [SUB, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const NGANG = [".......kkkk..", ".......kwwwk.", ".kkkkkkwwwwkk", "kwwwwwwwmmmmk", "kwwvwwwkmmkmk", "kwwwwwwkmmmmk", "kwvwwwwsskkk.", "kwwwwvwwgk...", "kvwvwwvwvk...", ".kvkvvkvk....", ".kmk..kmk....", ".kkk..kkk...."]; // prettier-ignore
      const TRUOC = ["...kkkkk...", "..kwwwwwk..", ".kwwwwwwwk.", "kmkkkkkkkmk", ".kkmmmmmkk.", ".kmkmmmkmk.", ".kwmmmmmwk.", "kwwwmmmwwwk", "kwwssgsswwk", "kwvwwwwwvwk", ".kvwvwvwvk.", "..kmk.kmk..", "..kkk.kkk.."]; // prettier-ignore
      const SAU = ["...kkkkk...", "..kwwwwwk..", ".kwwwwwwwk.", "kmkwwwwwkmk", "kmkwwwwwkmk", ".kwwwwwwwk.", ".kwvwwwvwk.", "kwwwkkkwwwk", "kwvkwwwkvwk", "kwwkwwwkwwk", ".kvwkkkwvk.", "..kmk.kmk..", "..kkk.kkk.."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[0].length;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      const Y = S.ground - h.length;
      // nhún theo nhịp, bốn chân đứng yên
      dong(cham, S, h.slice(-3), B, X, S.ground - 3, 300);
      dong(cham, S, h.slice(0, -2), B, X, Y - (phat > 0.5 ? 1 : 0), 301);
      return 0;
    },
  },
  // cánh chuồn chuồn: mỗi bên hai cánh mỏng dài, gân dọc, chót có đốm
  72: {
    ten: "Tinh đình dực",
    id: "acc_canh_chuon",
    ve({ L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 2 * k : 0), lerp(vai.y, hong.y, 0.35)];
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        // sát mép ô thì cánh ngắn lại chứ không bị xén phẳng
        const cho = (s < 0 ? x0 : S.W - x0) - 2.4;
        for (const [n, goc, dai0] of [
          [0, 0.5 + phat * 0.1, 19],
          [1, -0.16 - phat * 0.1, 17],
        ]) {
          const [co, si] = [Math.cos(goc), Math.sin(goc)];
          const dai = Math.max(8 * k, Math.min(dai0 * k, cho / co));
          for (let y = 2; y < S.ground - 1; y++)
            for (let x = 2; x < S.W - 2; x++) {
              const [a, b] = [(x + 0.5 - x0) * s, y0 - (y + 0.5)];
              const t = (a * co + b * si) / dai;
              const u = -a * si + b * co;
              if (t < 0 || t > 1) continue;
              // gốc thon, phình dần ra gần chót rồi bo tròn
              const w = 3.4 * k * Math.min(1, 0.3 + t * 1.3) * Math.sqrt(1 - Math.max(0, (t - 0.72) / 0.28) ** 2); // prettier-ignore
              if (Math.abs(u) > w) continue;
              const dom = t > 0.74 && t < 0.88 && u > 0;
              const gan = Math.abs(u) < 0.6 || u > w - 1;
              L.put(x, y, dom || gan ? SUB : t > 0.5 && u < 0 ? WHITE : MAIN, dom ? 1 : gan ? 0 : t > 0.5 ? 0 : 1, 71 + s * (1 + n), d + (n ? 0 : 0.2)); // prettier-ignore
            }
        }
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // đảo bay nhỏ: cây, mái đình, thác nước đổ khỏi mép đảo
  73: {
    ten: "Tiểu phù đảo",
    id: "acc_dao_bay",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], v: [WHITE, 1], r: [GOLD, 1], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const DAO = ["..kkkk........", ".kmmmmk....k..", "kmmnmmmk..krk.", "kmmmmnnk.krrrk", ".knnnnkkkrrrrr", "..kksk...kggk.", ".kkkskkkkkgkkk", "kmmmmmmmmmmmmk", "knmmmmmmmwwmnk", ".kSssSsssvwSk.", "..kSsssSkwvk..", "...kSssk.vw...", "....kSk..wv...", ".....k........"]; // prettier-ignore
      // thác chảy: đảo hai sắc trắng theo nhịp
      const h = phat > 0 ? DAO.map((r) => r.replace(/[wv]/g, (c) => (c === "w" ? "v" : "w"))) : DAO;
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 14);
      const Y = Math.max(2, J.headAnchor.y - 9 * k - phat);
      // thác luôn ở phía ngoài, xa đầu
      dong(cham, S, X < J.headAnchor.x ? h.map((r) => [...r].reverse().join("")) : h, B, X, Y, 300); // prettier-ignore
      return 0;
    },
  },
  // đứng trên thảm bay gợn sóng
  74: {
    ten: "Phi thiên thảm",
    id: "acc_tham_bay",
    ve({ S, J, k, hong, ngang, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], g: [GOLD, 0], G: [GOLD, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const w = Math.round(32 * k);
      const X = Math.max(2, Math.min(S.W - w - 2, Math.round(hong.x - w / 2)));
      const than = (ngang ? 5 : 6.5) * k;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const HOA = ["nnngnnnn", "nngGgnnn", "nnngnnnn"];
      for (let i = 0; i < w; i++) {
        const e = Math.min(i, w - 1 - i);
        // hai đầu thảm vểnh lên, thân thảm gợn theo nhịp; tua vàng ở hai mép
        const y =
          S.ground -
          7 -
          (e < 3 ? 1 : 0) +
          Math.round(Math.sin(i / 3.6 + (phat > 0 ? 1.6 : 0)) * 0.6);
        const cot = e < 2 ? (i % 2 ? ".ggGg." : ".GgGG.") : e === 2 ? "kggggk" : `kg${HOA.map((r) => r[(i + 3) % 8]).join("")}`; // prettier-ignore
        // áo và giày đứng TRÊN thảm: trong bề ngang của thân chỉ vẽ mép gần
        const giua = !nam && Math.abs(X + i + 0.5 - hong.x) < than;
        const c2 = e > 2 ? `${cot}k` : cot;
        [...c2].forEach((c, j) => {
          if (c === "." || (giua && j < 4)) return;
          const q = e > 2 && j === 5 ? "G" : c;
          dong(cham, S, [q], B, X + i, Math.min(S.ground - 1, y + j), 40);
        });
      }
      return 0;
    },
  },
};
export const PHU_KIEN_18_MAU = {
  71: [0x8a6048, 0xe04848],
  72: [0xa0e8e8, 0x3890a8],
  73: [0x70c060, 0xa07850],
  74: [0xc83850, 0x4070c0],
};
export const MA_PHU_KIEN_18 = Object.keys(PHU_KIEN_18);

/** Ngoại hình vũ khí 76-79: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_18 = {
  // lồng đèn đỏ hai đai vàng trên cán
  76: {
    ten: "Hồng đăng trượng",
    id: "ws_long_den",
    chan: "khong",
    mau_chan: GOLD,
    tua: MAIN,
    hinh({ t, s, dai }) {
      const a = t - (dai - 6);
      const b = Math.abs(s);
      if (a > 6) return null;
      if (a < -6) return b < 1.3 ? [SUB, s < 0 ? 0 : 1] : null;
      if (Math.abs(a) > 4.6) return b < 2.6 ? [GOLD, s < 0 ? 0 : 1] : null;
      const w = 6 * Math.sqrt(1 - (a / 6.2) ** 2);
      if (b > w) return null;
      // nan đèn dọc, lòng đèn sáng
      if (b < 1.6 && Math.abs(a) < 2.6) return [GOLD, 0];
      return [MAIN, Math.abs(b - w * 0.62) < 0.6 ? 2 : s < 0 ? 0 : 1];
    },
  },
  // vợt lưới bắt bướm
  77: {
    ten: "Bổ điệp võng",
    id: "ws_vot_buom",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = t - (dai - 6.4);
      const r = Math.hypot(a, s);
      if (r > 6.4) return a < 0 && Math.abs(s) < 1.3 ? [SUB, s < 0 ? 0 : 1] : null;
      if (r > 4.9) return [SUB, s < 0 ? 0 : 1];
      return (Math.floor(t) + Math.floor(s + 20)) % 2 ? [WHITE, 0] : [MAIN, 0];
    },
  },
  // bộ xương cá: đuôi chẻ gần tay, xương dăm ngắn dần, đầu có mắt ở mũi
  78: {
    ten: "Ngư cốt kiếm",
    id: "ws_xuong_ca",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const b = Math.abs(s);
      const q = dai - 5;
      if (t > dai) return null;
      if (t > q) {
        // đầu cá: nắp mang rộng, mõm nhọn
        if (b > 4.4 - (t - q) * 0.75) return null;
        return Math.hypot(t - q - 1.6, s + 1) < 1 ? [GRIP, 3] : [WHITE, 0];
      }
      if (b < 1) return [WHITE, 0];
      const u = q - t;
      return u % 3.4 > 1.5 && u < 11 && b < 5.6 - u * 0.25 ? [WHITE, 0] : null;
    },
  },
  // que kem hồng phủ sô cô la
  79: {
    ten: "Băng cao côn",
    id: "ws_que_kem",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const q = Math.max(1, dai - 11);
      const b = Math.abs(s);
      if (t > dai) return null;
      if (t < q) return b < 1.4 ? [GOLD, s < 0 ? 0 : 1] : null;
      const w = 4 * (t > dai - 3 ? Math.sqrt(Math.max(0, 1 - ((t - dai + 3) / 3.4) ** 2)) : 1);
      if (b > w) return null;
      const phu = lerp(q, dai, 0.42) + (Math.floor(s + 10) % 3 ? 0 : 1.4);
      if (s > -2.6 && s < -1.4 && t > q + 1.5 && t < dai - 5) return [WHITE, 0];
      return [t > phu ? SUB : MAIN, s < 1.4 ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_18_MAU = {
  76: [0xe04038, 0x80502c],
  77: [0xb8e0c0, 0xb07840],
  78: [0xe8e0d0, 0x4878a8],
  79: [0xf890b0, 0x70402c],
};
export const MA_KIEM_LO_18 = Object.keys(KIEM_LO_18);
