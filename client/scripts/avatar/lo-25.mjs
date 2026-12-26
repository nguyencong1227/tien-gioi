// Lô ngoại hình hai mươi lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 117-120, mặt 115-118, phụ kiện 99-102, ngoại hình vũ khí 104-107. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-24.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { canhDau, dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const TEN_LUA = [
  "........s........",
  ".......sSs.......",
  "......ssSSs......",
  "......wwwwv......",
  "......wkgkv......",
  "......wkkkv......",
  "......wwwwv......",
  ".....swwwwvs.....",
  "....sswwwwvss....",
  "...sssSSSSSsss...",
  "...ss.gGgGg.ss...",
  "...s..gg.gg..s...",
  "....hhhhhhhhh....",
];
const TACH_TRA = [
  ".....w...w.......",
  "....w...w........",
  ".....w...w.......",
  ".................",
  "...wwwwwwwww.....",
  "...wGGGGGGGwww...",
  "...wsswwsswv.w...",
  "...wwsswwssv.w...",
  "...wwwwwwwvww....",
  "....wwwwwwv......",
  "..svvvvvvvvvs....",
  "...hhhhhhhhh.....",
];
const NGUOI_TUYET = [
  ".......kkk.......",
  ".......kkk.......",
  ".....kkkkkkk.....",
  "......wwwwv......",
  ".....wkwwkwv.....",
  ".....wwwggGg.....",
  "......wwwwv......",
  ".....sssssss.....",
  "....wwwwwsswv....",
  "...wwwwkwwsvvv...",
  "...wwwwwwwwvvv...",
  "...wwwwkwwwvvv...",
  "....hhhhhhhhh....",
];
// nhìn từ sau: không mắt, mũi, cúc áo; nút khăn thắt sau gáy
const NGUOI_TUYET_SAU = NGUOI_TUYET.map(
  (h, j) =>
    ({ 4: ".....wwwwwwv.....", 5: ".....wwwwwwv.....", 8: "....wwwwssswv....", 9: "...wwwwwsswvvv...", 11: "...wwwwwwwwvvv..." })[j] ?? h, // prettier-ignore
);
const DIA_BAY = [
  "........g........",
  "........k........",
  "......wwwww......",
  ".....wwwvvvv.....",
  ".....wwvvvvv.....",
  "...sssssssssss...",
  ".sssssssssssssss.",
  ".sgssgssgssgssgs.",
  "..kkkkkkkkkkkkk..",
  ".....GGGGGGG.....",
  "....hhhhhhhhh....",
];
export const TOC_LO_25 = {
  // tên lửa dựng đứng
  117: { ten: "hoả tiễn kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(TEN_LUA, -0.7) }, // prettier-ignore
  // tách trà bốc khói
  118: { ten: "nhiệt trà kế", bop_xa: 0.86, cho: "nu", dai: 2.0, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(TACH_TRA, -0.66) }, // prettier-ignore
  // người tuyết nhỏ
  119: { ten: "tuyết nhân kế", bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(NGUOI_TUYET, -0.72, NGUOI_TUYET_SAU) }, // prettier-ignore
  // đĩa bay có đèn
  120: { ten: "phi điệp kế", bop_xa: 0.86, cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(DIA_BAY, -0.66) }, // prettier-ignore
};
export const MA_TOC_LO_25 = Object.keys(TOC_LO_25).map(Number);

/** Khuôn mặt 115-118: cùng trường với `MAT_LO_3`. */
export const MAT_LO_25 = {
  115: {
    ten: "ứ thanh",
    cho: "nam",
    may: [null, [-3, 3], [-2, 3]],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2]],
    // quầng bầm sẫm quanh một mắt
    them(c) {
      const [x, s] = c.trong[c.trong.length - 1];
      for (const [i, j] of [[-1, 0], [-1, 1], [0, 2], [1, 2], [2, 1], [2, 0], [0, -1], [1, -1]]) c.cham(x + s * i, (j > 1 ? c.day - 1 : 0) + j, LIP, 3); // prettier-ignore
    },
  },
  116: {
    ten: "sa mạc nhãn trang",
    cho: "nu",
    may: [null, [-3, 3], [-3, 3]],
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 0]],
    // kẻ mắt đậm kéo dài ra thái dương, đuôi nhỏ xuống má, phấn vàng trên mí, giọt vàng giữa trán
    them(c) {
      for (const [x, s] of c.trong) {
        for (const i of [2, 3]) c.cham(x + s * i, 0, HAIR, 3);
        // nhìn ngang má hẹp: đuôi nhỏ xuống rời thành chấm như vết bẩn, bỏ
        if (!c.ngang) {
          c.cham(x + s, c.day + 1, HAIR, 3);
          c.cham(x + s * 2, c.day + 2, HAIR, 3);
        }
        for (const i of [0, 1, 2]) c.cham(x + s * i, -1, GOLD, i === 2 ? 1 : 0);
      }
      for (const x of c.giua) for (const v of [-4, -3]) c.cham(x, v, GOLD, v < -3 ? 0 : 2);
    },
  },
  117: {
    ten: "tinh kính",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [
      [0, 0, 1],
      [1, -1, 2],
    ],
    // hai tròng kính sẫm trong gọng vàng hình sao
    them(c) {
      const SAO = c.day > 1 ? ["..g..", "ggkgg", ".kkk.", ".kkk.", "gg.gg"] : ["..g..", "ggkgg", ".kkk.", "g...g"]; // prettier-ignore
      const B = { g: [GOLD, 0], k: [GRIP, 3] };
      for (const [x, s] of c.trong)
        SAO.forEach((h, j) =>
          // góc chéo: kính bên xa kéo về sống mũi để còn thấy tròng
          [...h].forEach(
            (q, i) => B[q] && c.cham(x + (c.cheo && s > 0 ? 0 : s) + i - 2, j - 1, ...B[q]),
          ),
        );
    },
  },
  118: {
    ten: "trảo ngân",
    cho: "chung",
    may: [null, [-3, 3], [-3, 3]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // ba vết cào song song chéo một bên má
    them(c) {
      const [x, s] = c.trong[c.trong.length - 1];
      for (let n = 0; n < 3; n++)
        for (const j of [0, 1]) c.cham(x + s * (n * 2 - (c.day > 1 ? j - 1 : 1)), c.day + 1 + j - (c.day < 2 && n > 1 ? 1 : 0), LIP, j ? 2 : 3); // prettier-ignore
    },
  },
};
export const MA_MAT_LO_25 = Object.keys(MAT_LO_25).map(Number);

/** Phụ kiện 99-102: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_25 = {
  // ếch con nhảy bên chân
  99: {
    ten: "Tiểu oa tuỳ thân",
    id: "acc_ech_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 2], s: [SUB, 0], w: [WHITE, 0], k: [GRIP, 3] };
      const NGANG = [".....kkkk..", "....kmwwk..", ".kkkkmwkkk.", "kmmmmmmmmmk", "kmnmmmmkkk.", "kmmnmmsssk.", "kmmmnmssk..", ".kkmmkkmmk.", "..kkkkkkkk."]; // prettier-ignore
      const TRUOC = [".kkk...kkk.", "kwwkkkkkwwk", "kwkmmmmmkwk", "kmmmmmmmmmk", "kmkmmmmmkmk", "kmmkkkkkmmk", ".kmsssssmk.", "kmmksssknmk", ".kkkkkkkkk."]; // prettier-ignore
      const SAU = [".kkk...kkk.", "kmmkkkkkmmk", "kmmmmmmmmmk", "kmnmmmmmnmk", "kmmnmmmnmmk", "kmmmnnnmmmk", ".kmmmmmmmk.", "kmmkmmmkmmk", ".kkkkkkkkk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = 11;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 3, x));
      dong(cham, S, h, B, X, S.ground - h.length - (phat > 0 ? 2 : 0), 300);
      return 0;
    },
  },
  // hai ống phản lực đeo lưng, lửa phụt
  100: {
    ten: "Song đồng phún hoả",
    id: "acc_phan_luc",
    ve({ L, S, k, vai, hong, ngang, sau, cheo, phat, khoetThan }) {
      const d = sau ? 80 : 40;
      const y0 = Math.round(vai.y - 2.5 * k);
      const cao = Math.round(13.5 * k);
      const w = 3 * k;
      // nhìn trước: lửa khuất sau hông, để dài thì ló ra một điểm rời ở góc chéo
      const lua = Math.round((sau || ngang ? (phat > 0 ? 8 : 6) : 2) * k);
      const tam = ngang
        ? [vai.x - 5.5 * k]
        : [-1, 1].map((s) => hong.x + s * (sau ? 5 : cheo && s > 0 ? 7 : 9.5) * k);
      for (const cx of tam)
        for (let j = 0; j < cao + lua; j++)
          for (let x = Math.floor(cx - w - 1); x <= cx + w + 1; x++) {
            const u = x + 0.5 - cx;
            const y = y0 + j;
            if (x < 2 || x > S.W - 3 || y < 2 || y >= S.ground - 1) continue;
            if (j < cao) {
              const r = j < 2.5 * k ? w * Math.sqrt(Math.min(1, 0.3 + (j / (2.5 * k)) * 0.7)) : w;
              if (Math.abs(u) > r) continue;
              if (j < 2.5 * k) L.put(x, y, SUB, u < 0 ? 0 : 1, 71, d + 1);
              else if (j >= cao - 2) L.put(x, y, GRIP, 2, 71, d + 1);
              else L.put(x, y, MAIN, u < -w * 0.3 ? 0 : u < w * 0.4 ? 1 : 2, 71, d + 1);
            } else {
              const t = (j - cao) / lua;
              const r = w * 0.9 * (1 - t * 0.75);
              if (Math.abs(u) <= r + 0.3) L.put(x, y, Math.abs(u) < r * 0.5 && t < 0.5 ? WHITE : t < 0.65 ? GOLD : SUB, 0, 72, d); // prettier-ignore
            }
          }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // ba nốt nhạc bay quanh đầu
  101: {
    ten: "Linh âm nhiễu thủ",
    id: "acc_not_nhac",
    ve({ S, J, k, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1] };
      const DOI = [".mmmmmm", ".mmmmmm", ".m....m", ".m....m", "mm...mm", "nm...nm"];
      const DON = ["..ss.", "..sss", "..s.s", "..s..", "sss..", "SSs.."];
      const NHO = ["..mm", "..m.", "..m.", "mmm.", "nmm."];
      const n = phat > 0 ? 1 : 0;
      const [hx, hy] = [J.headAnchor.x, J.headAnchor.y];
      const phai = canhDau(S, J, k, 1, 7);
      const trai = canhDau(S, J, k, -1, 5);
      dong(cham, S, DOI, B, phai, Math.max(2, hy - 9 * k - n), 300);
      // hai bên đều chật thì chỉ còn nốt đôi
      if (Math.abs(phai - trai) < 8) return 0;
      dong(cham, S, DON, B, trai, Math.max(2, hy - 6 * k + n), 300);
      if (hx > 8 * k) dong(cham, S, NHO, B, phai + 1, hy + 1 * k + n, 300);
      return 0;
    },
  },
  // phao bơi hình vịt quanh hông
  102: {
    ten: "Áp hình phù quyển",
    id: "acc_phao_vit",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 0], S: [SUB, 1], k: [GRIP, 3] };
      const DAU = [".kkkkk.", "kmmmmmk", "kmkmkmk", "kmsssmk", "kmSSSmk", ".kmmmk."];
      const NGANG = [".kkkk..", "kmmmmk.", "kmmkmkk", "kmmmsss", "kmmmSSk", ".kmmmk.", ".kmmmk."];
      const DUOI = ["..k..", ".kmk.", "kmmmk", ".kkk."];
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const [rx, ry] = [(ngang ? 8.5 : 10.5) * k, 3.2 * k];
      const cy = hong.y + 2.5 * k + (phat > 0 ? 0.5 : 0);
      const r = 2.5 * k;
      for (let y = Math.floor(cy - ry - r); y <= cy + ry + r; y++)
        for (let x = Math.floor(hong.x - rx - r); x <= hong.x + rx + r; x++) {
          if (x < 2 || x > S.W - 3 || y < 2 || y >= S.ground) continue;
          const [i, j] = [x + 0.5 - hong.x, y + 0.5 - cy];
          const ngoai = Math.hypot(i / (rx + r * 0.7), j / (ry + r * 0.7));
          const trong = Math.hypot(i / (rx - r * 0.7), j / Math.max(0.6, ry - r * 0.7));
          if (ngoai > 1 || trong < 1) continue;
          // nằm gục: vòng không đè lên mặt; nửa sau vòng bị thân che
          if (Math.hypot(x + 0.5 - J.headAnchor.x, y + 0.5 - J.headAnchor.y) < S.headR + 1)
            continue;
          if (j < 0 && Math.abs(i) < rx - r) continue;
          cham(x, y, ngoai > 0.88 ? GRIP : MAIN, ngoai > 0.88 ? 2 : j < ry * 0.5 ? 0 : 1, j < 0 ? 299 : 301); // prettier-ignore
        }
      if (nam || J.headAnchor.y > hong.y - 8 * k) return 0;
      const h = sau ? DUOI : ngang ? NGANG : DAU;
      const x = ngang ? hong.x + rx - 3 : hong.x - h[0].length / 2;
      dong(cham, S, h, B, Math.min(S.W - h[0].length - 2, x), cy + (ngang ? 1 : ry) - h.length + (sau ? 1 : 0), 302); // prettier-ignore
      return 0;
    },
  },
};
export const PHU_KIEN_25_MAU = {
  99: [0x68c050, 0xe8f0a0],
  100: [0xa8b4c4, 0xe85030],
  101: [0xf070a0, 0x48a8f0],
  102: [0xf8d040, 0xf08030],
};
export const MA_PHU_KIEN_25 = Object.keys(PHU_KIEN_25);

/** Ngoại hình vũ khí 104-107: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_25 = {
  // vợt cầu lông: cán quấn màu, khung tròn, lưới trắng
  104: {
    ten: "Vũ cầu phách",
    id: "ws_vot_cau",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [ct, rt, rs] = [dai * 0.67, dai * 0.33, 4.8];
      const r = Math.hypot((t - ct) / rt, s / rs);
      if (r <= 1) {
        if (r > 0.74) return [MAIN, s < 0 ? 0 : 1];
        return [WHITE, (Math.floor(t) + Math.floor(s + 20)) % 2 ? 2 : 0];
      }
      return t < ct && Math.abs(s) < 1.2 ? [SUB, Math.floor(t) % 2 ? 1 : 0] : null;
    },
  },
  // cái cưa: tay cầm gỗ, bản thép thuôn dần, một mép răng nhọn
  105: {
    ten: "Cự xỉ đao",
    id: "ws_cai_cua",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      if (t < 4) return Math.abs(s) < 3.4 && !(t > 1.2 && t < 2.8 && Math.abs(s) < 1) ? [SUB, s < 0 ? 0 : 1] : null; // prettier-ignore
      const u = (t - 4) / (dai - 4);
      const tren = -3.6 + u * 1.6;
      const duoi = 2 + (Math.floor(t) % 2 ? 1.6 : 0);
      if (s < tren || s > duoi) return null;
      return [MAIN, s < tren + 1 ? 0 : s > 1.2 ? 2 : 1];
    },
  },
  // chai thuỷ tinh: nút gỗ phía tay, thân phình dán nhãn
  106: {
    ten: "Lục ngọc bình",
    id: "ws_cai_chai",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = t / dai;
      if (u < 0.12) return Math.abs(s) < 1.6 ? [SUB, 0] : null;
      const w = u < 0.36 ? 1.5 : u < 0.5 ? 1.5 + ((u - 0.36) / 0.14) * 2.5 : u > 0.94 ? 3.4 : 4;
      if (Math.abs(s) > w) return null;
      if (u > 0.62 && u < 0.82) return [WHITE, s > 2 ? 2 : 0];
      return [MAIN, s < -w * 0.35 ? 0 : s < w * 0.5 ? 1 : 3];
    },
  },
  // que diêm cháy: thân gỗ mảnh, đầu đỏ, ngọn lửa hình giọt
  107: {
    ten: "Hoả sài bổng",
    id: "ws_que_diem",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = t / dai;
      // ngọn lửa hình giọt: gốc hẹp ở đầu diêm, phình rồi vuốt nhọn
      const v = (u - 0.42) / 0.58;
      if (v > 0) {
        const w = dai * 0.235 * (v < 0.36 ? Math.sqrt(v / 0.36) : 1 - (v - 0.36) / 0.64);
        if (Math.abs(s) <= w) return v > 0.18 && v < 0.5 && Math.abs(s) < w * 0.36 ? [WHITE, 0] : [GOLD, Math.abs(s) > w * 0.72 ? 1 : 0]; // prettier-ignore
      }
      if (u > 0.3 && u < 0.5 && Math.abs(s) < 1.8) return [SUB, s < 0 ? 0 : 1];
      return u < 0.32 && Math.abs(s) < 1.2 ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_25_MAU = {
  104: [0x4088d8, 0xe05048],
  105: [0xa0b0c0, 0xa86838],
  106: [0x40a070, 0xb88858],
  107: [0xe0b880, 0xe04030],
};
export const MA_KIEM_LO_25 = Object.keys(KIEM_LO_25);
