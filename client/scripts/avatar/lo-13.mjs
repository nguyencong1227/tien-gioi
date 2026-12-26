// Lô ngoại hình mười ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 69-72, mặt 67-70, phụ kiện 51-54, ngoại hình vũ khí 56-59. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-12.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

/** Hình ký tự 17 cột dựng trên đỉnh đầu (h tóc, s màu dây, S màu dây tối, g vàng, G vàng tối, w trắng, k mắt sẫm); hàng cuối nằm ở `v` bán kính đầu, nhìn sau lưng thì lật gương. */
export function dungTrenDau(k, dir, hinh, v, d, giu) {
  const cao = hinh.length;
  const B = {
    h: [HAIR, 1],
    s: [SUB, 0],
    S: [SUB, 1],
    g: [GOLD, 0],
    G: [GOLD, 1],
    w: [WHITE, 0],
    v: [WHITE, 2],
    k: [GRIP, 3],
  };
  const y0 = Math.max(1, Math.round(k.T.oy + v * k.R) - cao + 1);
  // `giu`: hình có đầu đuôi (con chim) thì hướng nào cũng quay về bên phải, cùng phía với mặt người ở góc nghiêng
  const lat = dir === "up" && !giu;
  const lui = dir === "right" ? -1 : 0;
  hinh.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (!B[c]) return;
      const x = Math.round(k.T.ox) + (lat ? 8 - i : i - 8) + lui;
      // tóc mọc thêm dùng cùng mã phần với mái tóc để không có nét mực ngăn đôi
      if (c === "h" && k.L.at(x, y0 + j) === HAIR) return;
      k.L.put(x, y0 + j, ...B[c], c === "h" ? (dir === "up" ? 23 : 24) : 26, d + (c === "h" ? 0 : 0.2)); // prettier-ignore
    }),
  );
}
/** Kiểu tóc có hình dựng trên đỉnh: `tua` = chấm buông hai bên má. */
const kieu = (hinh, v, giu) => ({
  bui: null,
  sau(k, dir) {
    if (dir === "up") dungTrenDau(k, dir, hinh, v, 2, giu);
  },
  truoc(k, dir) {
    if (dir !== "up") dungTrenDau(k, dir, hinh, v, 3, giu);
  },
});

const GAC = [
  ".ggg.........ggg.",
  ".ggg.ggg.ggg.ggg.",
  ".gGg.ggg.ggg.gGg.",
  "..gGggg...gggGg..",
  "...gGg.....gGg...",
  "...gGgsssssgGg...",
  "....hhsssSshh....",
  "...hhhhhhhhhhh...",
  "..hhhhhhhhhhhhh..",
];
const PHUONG = [
  "..sss.......s.s..",
  "sssSSs.....gggs..",
  "sSsSgSs....ggkgg.",
  "sgSSsSSs...ggggGG",
  "..ssSSsSs..ggg...",
  "sss.sSSsgggggg...",
  "gSSssggggsssGg...",
  ".ssSgggSSSSGg....",
  "....gggggggg.....",
];
const TRUC = [
  "............sss..",
  ".sss.......sSss..",
  "..sSss....sSss...",
  "...sSSss.sSss.sss",
  ".....sSSssSssSSs.",
  "......sSssSSSs...",
  "....hhhgsghhs....",
  "...hhhhhshhhhh...",
  "...hhhhhhhhhhh...",
  "...gGGgggggGGg...",
  "...hhhhhhhhhhh...",
];
const THO = [
  "...hhh...........",
  "..hhshh..........",
  "..hsssh...hhhh...",
  "..hsSsh..hhsshhh.",
  "..hsSsh..hsssSshh",
  "..hsSsh..hssSSSsh",
  "..hhSshh.hssShhsh",
  "...hsshhhhsshhhhh",
  "...hhhhhhhhhh....",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_13 = {
  // hai nhánh gạc hươu vàng dựng hai bên búi, dây màu buộc ngang chân gạc
  69: { ten: "lộc giác kế", cho: "nam", dai: 1.9, rong: 0.95, mai: "lech", mai_ben: 1.1, ...kieu(GAC, -0.62) }, // prettier-ignore
  // búi thắt vòng vàng, cài một cành trúc lá màu dây xoè lệch
  70: { ten: "trúc diệp kế", cho: "nam", dai: 1.1, rong: 0.85, mai: "vuot", mai_ben: 0.8, ...kieu(TRUC, -0.6) }, // prettier-ignore
  // mũ phượng vàng dang cánh ngang trán, mào và ngực nạm màu dây; tóc dài
  71: { ten: "phượng quan", cho: "nu", dai: 2.6, rong: 1.0, mai: "ngoi", mai_ben: 1.6, ...kieu(PHUONG, -0.68, true) }, // prettier-ignore
  // tóc vấn thành đôi tai thỏ dài, một tai gập, lòng tai màu dây
  72: { ten: "thỏ nhĩ kế", cho: "nu", dai: 1.4, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(THO, -0.6) }, // prettier-ignore
};
export const MA_TOC_LO_13 = Object.keys(TOC_LO_13).map(Number);

/** Khuôn mặt 67-70: cùng trường với `MAT_LO_3`. */
export const MAT_LO_13 = {
  67: {
    ten: "hàn thiết diện",
    cho: "nam",
    may: [[-2, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [],
    // mặt nạ thép nửa dưới: mép trên viền vàng vạt chéo từ sống mũi xuống má, gờ mũi sáng, hai khe thở ngang, dừng ở cằm
    them(c) {
      const day = c.my + 3;
      for (let v = c.day; v < day; v++) {
        const w = c.nua(v);
        for (let x = Math.floor(c.ox - w); x <= c.ox + w; x++) {
          const a = Math.abs(x + 0.5 - c.ox);
          // chỉ gờ mũi lên tới hàng dưới của mắt; hai má bắt đầu dưới mắt để góc chéo không che mắt xa
          const mep = v - c.day - (a < 1 ? 0 : 1 + Math.floor(a / 3.4));
          if (mep < 0) continue;
          const khe = a > 1 && a < 3.2 && v === c.my + 1;
          if (mep === 0) c.cham(x, v, GOLD, a < 1 ? 0 : 1);
          else c.cham(x, v, WHITE, khe ? 3 : a < 1 && mep < 3 ? 1 : v === day - 1 ? 3 : 2);
        }
      }
    },
  },
  68: {
    ten: "ngủ gật",
    cho: "chung",
    may: [null, [-2, 2], [-2, 2]],
    duoi: null,
    mo: 0,
    moi: [[0, 0, 2]],
    // bong bóng ngủ phồng ở cánh mũi, má hây
    them(c) {
      const x = Math.max(...c.giua) + (c.ngang ? -1 : 1);
      for (const [i, j, t] of [[0, -2, 2], [1, -2, 2], [-1, -1, 2], [0, -1, 0], [1, -1, 1], [2, -1, 3], [-1, 0, 2], [0, 0, 1], [1, 0, 1], [2, 0, 3], [0, 1, 3], [1, 1, 3]]) c.cham(x + i, c.my + j, WHITE, t); // prettier-ignore
      const [y, s] = c.trong[0];
      if (!c.ngang) for (const i of [1, 2]) c.cham(y + s * i, c.day + 1, LIP, 0);
    },
  },
  69: {
    ten: "âm dương diện",
    cho: "chung",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 3]],
    // nửa mặt đánh phấn trắng có vệt sẫm dưới mắt, nửa kia để trần điểm một chấm trắng
    them(c) {
      const mat = new Set(c.trong.flatMap(([x, s]) => [x, x + s, x + 2 * s]));
      for (let v = -5; v < c.my + 5; v++) {
        const w = c.nua(v);
        for (let x = Math.floor(c.ox - w); x < (c.ngang ? c.ox + w * 0.45 : c.ox); x++) {
          if ((v >= -3 && v <= c.day && mat.has(x)) || (v === c.my && c.giua.includes(x))) continue;
          c.cham(x, v, WHITE, x < c.ox - w * 0.7 ? 1 : 0);
        }
      }
      const [x, s] = c.trong.find(([, h]) => h < 0) ?? c.trong[0];
      for (const j of [1, 2]) c.cham(x + s, c.day + j, HAIR, 3);
      const [a, h] = c.trong.find(([, q]) => q > 0) ?? [];
      if (a !== undefined) c.cham(a + h, c.day + 2, WHITE, 0);
    },
  },
  70: {
    ten: "kiếm ấn hồng trần",
    cho: "nu",
    may: [null, [-3, 2], [-4, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // thanh kiếm son nhỏ dựng giữa trán, chắn vàng; đuôi mắt kẻ son
    them(c) {
      for (const x of c.giua) for (const j of [-4, -3, -1, 0]) c.cham(x, j, LIP, j < -2 ? 1 : 2);
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let x = a - 1; x <= b + 1; x++) c.cham(x, -2, GOLD, x < c.ox ? 0 : 1);
      for (const [x, s] of c.trong) c.cham(x + s * 2, c.day, LIP, 1);
    },
  },
};
export const MA_MAT_LO_13 = Object.keys(MAT_LO_13).map(Number);

/** Đóng hình ký tự, bỏ điểm sát mép khung. */
export const dong = (cham, S, hang, B, x, y, d) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      const [X, Y] = [Math.round(x) + i, Math.round(y) + j];
      if (B[c] && X > 0 && X < S.W - 1 && Y > 0 && Y < S.H - 1) cham(X, Y, ...B[c], d);
    }),
  );
/** Điểm (x, y) bán kính `r` có đè lên mặt không. */
export const chamMat = (S, J, x, y, r) => Math.hypot(x - J.headAnchor.x, y - J.headAnchor.y) < S.headR * 0.6 + r; // prettier-ignore
/** Góc trái của món bay cạnh đầu ở phía `s`: sát mép thì dịch vào, chạm mặt thì sang bên kia. Mép chỉ chừa một điểm: chừa hai thì đầu nhún khi đi làm món rộng nhảy qua nhảy lại. */
export const canhDau = (S, J, k, s, w) => {
  const hx = J.headAnchor.x;
  const X = (t) => Math.max(1, Math.min(S.W - w - 1, hx + t * 14.5 * k - w / 2));
  return Math.abs(X(s) + w / 2 - hx) < S.headR * 0.6 + w / 2 ? X(-s) : X(s);
};
/** Phụ kiện 51-54: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_13 = {
  // sáu đồng tiền lỗ vuông bay vòng quanh người
  51: {
    ten: "Kim tiền hộ thân",
    id: "acc_kim_tien",
    ve({ S, J, k, vai, hong, sau, phat, cham, khoetThan }) {
      const B = { k: [GRIP, 3], m: [MAIN, 0], n: [MAIN, 1], s: [SUB, 1] };
      const TIEN = ["..kkk..", ".kmmmk.", "kmkkmnk", "kmkknnk", "kmnnnsk", ".knnsk.", "..kkk.."]; // prettier-ignore
      const rx = Math.min(15 * k, S.W / 2 - 6);
      const cx = Math.max(rx + 5, Math.min(S.W - rx - 5, (vai.x + hong.x) / 2));
      const cy = vai.y * 0.35 + hong.y * 0.65;
      for (let i = 0; i < 6; i++) {
        const g = ((i + 0.5) * Math.PI) / 3 + phat * 0.12;
        const [a, b] = [Math.cos(g), Math.sin(g)];
        const [x, y] = [cx + a * rx, cy + b * 8 * k];
        // cúi, ngã thì đồng nào rơi vào mặt sẽ ẩn đi
        if (sau || !chamMat(S, J, x, y, 4.5)) dong(cham, S, TIEN, B, x - 3.5, y - 3.5, b > 0 ? 300 : 40 + i); // prettier-ignore
      }
      khoetThan(0.4 * k);
      return 0;
    },
  },
  // chó con lông vàng bụng trắng, đuôi cuộn, khăn cổ màu phụ
  52: {
    ten: "Linh khuyển tuỳ thân",
    id: "acc_linh_khuyen",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], w: [WHITE, 0], v: [WHITE, 1], k: [GRIP, 3], r: [SUB, 0], R: [SUB, 1] }; // prettier-ignore
      const NGANG = [".......kk.k..", ".......kmkmk.", ".kkk...kmmmmk", "kmwmk..kmkmmk", "kmkmk.kmmmwwk", ".kmmkkkmmwwkk", "..kmmmmrrrrk.", "..kmmmmnRRk..", "..knmmmnwwk..", "..knwwwwkwk..", "..kwkkkwkwk..", "..kkk.kkkkk.."]; // prettier-ignore
      const TRUOC = [".kk...kk.", "kmmk.kmmk", "kmmkkkmmk", "kmmmmmmmk", "kmkmmmkmk", "kmmwkwmmk", ".kwwwwwk.", ".krrrrRk.", ".kmwwwmk.", ".kmwwwnk.", ".kwkwkwk.", ".kkkkkkk."]; // prettier-ignore
      const SAU = [".kk...kk.", "kmmk.kmmk", "kmmkkkmmk", "kmmmmmmmk", "kmmmmmmmk", "knmmmmmnk", ".krrrrRk.", ".kmkkkmk.", ".kkmmmkk.", ".kkmwmkk.", ".knkkknk.", ".kkkkkkk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[1].length;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      const Y = S.ground - 1 - h.length;
      // đầu ngóc một điểm theo nhịp, chân đứng yên
      // thân vẽ lấn lên một hàng để đầu ngóc lên không hở cổ
      dong(cham, S, h.slice(5), B, X, Y + 5, 300);
      dong(cham, S, h.slice(0, 6), B, X, Y - (phat > 0.5 ? 1 : 0), 301);
      return 0;
    },
  },
  // diều giấy hình én bay cạnh đầu, hai đuôi lụa, dây buông xuống tay
  53: {
    ten: "Diều én",
    id: "acc_dieu_en",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 1], n: [MAIN, 2], s: [SUB, 0], v: [SUB, 1], w: [WHITE, 0], g: [GOLD, 0], k: [GRIP, 3] }; // prettier-ignore
      const DIEU = ["kk...kkk...kk", "kmkkkwkwkkkmk", "kmmsmwwwmsmmk", ".kmsmmgmmsmk.", "..kknmmmnkk..", "....ksmsk....", "...ksskvvk...", "...kskkkvk...", "...kk...kk..."]; // prettier-ignore
      const s = sau ? 1 : -1;
      const X = canhDau(S, J, k, ngang ? -1 : s, 13);
      const Y = Math.max(2, J.headAnchor.y - 8 * k + phat);
      // dây chỉ võng từ bụng diều xuống bàn tay gần hơn
      const gan = (h) => Math.abs(h.x - X - 6);
      const [p, t0] = [J.armR.hand, J.armL.hand];
      const tay = gan(p) < gan(t0) ? p : t0;
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const x = X + 6 + (tay.x - X - 6) * t * t;
        const y = Y + 6 + (tay.y - Y - 6) * t;
        if (sau || !chamMat(S, J, x, y, 1)) cham(x, y, WHITE, 2, 60);
      }
      dong(cham, S, DIEU, B, X, Y, 300);
      return 0;
    },
  },
  // đám mây mưa nhỏ trôi cạnh đầu, giọt mưa rơi so le
  54: {
    ten: "Vũ vân tuỳ thân",
    id: "acc_vu_van",
    ve({ S, J, k, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], w: [WHITE, 0], k: [GRIP, 3], g: [GOLD, 0] }; // prettier-ignore
      const MAY = ["....kkkk.....", "..kkwwmmkkk..", ".kwwwmmmwwmk.", "kwwmmmmmmmmnk", "kmmmmmnnmmnnk", "knnnnnssnnnsk", ".kkkkkkkkkkk."]; // prettier-ignore
      const X = canhDau(S, J, k, ngang || sau ? -1 : 1, 13);
      const Y = Math.max(2, J.headAnchor.y - 9 * k);
      dong(cham, S, MAY, B, X, Y, 300);
      const nhip = phat > 0.5 ? 2 : phat < -0.5 ? 1 : 0;
      [2, 5, 8, 11].forEach((x, i) => {
        for (let c = 0; c < 2; c++) {
          const y = Y + 8 + du(nhip * 2 + i * 3, 5) + c * 6;
          for (const j of [0, 1]) if (X + x > 0 && y + j < S.H - 1) cham(X + x - (j ? 1 : 0), y + j, SUB, j, 300); // prettier-ignore
        }
      });
      return 0;
    },
  },
};
export const PHU_KIEN_13_MAU = {
  51: [0xf4c84c, 0xb87c28],
  52: [0xe0984c, 0xd03c40],
  53: [0x3c4c80, 0xe8504c],
  54: [0xb4c4dc, 0x58a8e8],
};
export const MA_PHU_KIEN_13 = Object.keys(PHU_KIEN_13);

/** Ngoại hình vũ khí 56-59: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_13 = {
  // cần câu: cần trúc thon có đốt, đầu cần treo một con cá
  56: {
    ten: "Ngư can",
    id: "ws_ngu_can",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    can: 4,
    hinh({ t, s, dai }) {
      // cá: thân bầu dục dọc theo dây, đuôi xoè
      const [a, b] = [t - (dai - 3.9), s - 6];
      if (Math.hypot(a / 2.9, b / 2.5) < 1) return b < -1 && Math.abs(a) < 0.8 ? [WHITE, 0] : [MAIN, a < 0 ? 0 : 1]; // prettier-ignore
      if (b > 1.6 && b < 4.6 && Math.abs(a) < (b - 0.8) * 0.85) return [SUB, a < 0 ? 0 : 1];
      if (s > 0 && s < 4 && Math.abs(t - (dai - 1.4)) < 0.7) return [WHITE, 1];
      return Math.abs(s) < 1.5 ? [GRIP, du(Math.floor(t), 4) === 0 ? 0 : s < 0 ? 1 : 2] : null;
    },
  },
  // chảo sắt cán gỗ, trong lòng có quả trứng ốp la
  57: {
    ten: "Thiết oa",
    id: "ws_thiet_oa",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const [a, b] = [t - (dai - 6.2), s];
      const e = Math.hypot(a, b);
      if (e < 6.2) {
        const trung = Math.hypot(a - 0.2, b + 0.3) + Math.sin(Math.atan2(b, a) * 3) * 0.5;
        if (Math.hypot(a, b + 0.3) < 1.5) return [SUB, 0];
        return trung < 3.6 ? [WHITE, 0] : [MAIN, e > 4.8 ? (b < 0 ? 0 : 1) : 2];
      }
      return a < 0 && Math.abs(s) < 1.5 ? [GRIP, s < 0 ? 0 : 1] : null;
    },
  },
  // củ nhân sâm: thân bầu có ngấn, hai rễ tay, hai rễ chân, lá ở gốc
  58: {
    ten: "Thiên niên sâm",
    id: "ws_nhan_sam",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.2) return a < 1.2 + Math.sin(v * 30) ** 2 * 2.6 ? [SUB, s < 0 ? 0 : 1] : null;
      if (v > 0.68) {
        const p = (v - 0.68) / 0.32;
        return Math.abs(a - 1.7 - p * 2.2) < 2.2 * (1 - p * 0.3) ? [MAIN, s < 0 ? 0 : 1] : null;
      }
      const w = 2.5 + Math.sin(((v - 0.2) / 0.48) * Math.PI) * 1.3;
      const tay = Math.abs(v - 0.44 - (a - 3) * 0.05) < 0.13 && a < 6;
      if (a > w && !tay) return null;
      const ngan = a < w * 0.6 && du(Math.floor(v * 14), 3) === 0;
      return [MAIN, ngan ? 2 : s < 0 ? 0 : 1];
    },
  },
  // lưỡi cưa cá mập: bản dẹt đầu bầu, răng trắng nhọn hai mép
  59: {
    ten: "Sa ngư cự",
    id: "ws_sa_ngu",
    chan: "ngan",
    mau_chan: SUB,
    tua: SUB,
    hinh({ s, v }) {
      // sống lưỡi liền, ba răng to vát một chiều ở MỘT mép (răng dưới ba điểm bị viền mực nuốt mất màu)
      const thu = v > 0.86 ? Math.sqrt(Math.max(0, (1 - v) / 0.14)) : 1;
      if (s < 0.6 && s > -3.4 * thu) return s < -1.4 || v > 0.8 ? [MAIN, 0] : [SUB, 1];
      if (s < 0 || v < 0 || v > 0.99) return null;
      const p = (v * 3) % 1;
      return s < 0.6 + 5 * (1 - p) ? [WHITE, 0] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_13_MAU = {
  56: [0x68b0d8, 0xe86450],
  57: [0x586070, 0xf8b830],
  58: [0xecc488, 0x58a048],
  59: [0x6888a0, 0x2c4c68],
};
export const MA_KIEM_LO_13 = Object.keys(KIEM_LO_13);
