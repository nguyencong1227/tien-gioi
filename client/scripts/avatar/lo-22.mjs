// Lô ngoại hình hai mươi hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 105-108, mặt 103-106, phụ kiện 87-90, ngoại hình vũ khí 92-95. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-21.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, dangNam } from "./ben-mon.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { kieuGiu } from "./lo-18.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;

const SACH = [
  "...ssssssssss....",
  "..ssssssssssSS...",
  "..swwwwwwwwwvS...",
  "..SSSSSSSSSSSS...",
  "....gggggggggggg.",
  "...gwwwwwwwwwwvG.",
  "....GGGGGGGGGGGG.",
  ".sssssssssssssS..",
  "sswwwwwwwwwwwwvS.",
  ".SSSSSSSSSSSSSSS.",
  "..hhhhhhhhhhhhh..",
];
const MI = [
  "......gg.gg...k.k",
  "....ggGggGwwwk.k.",
  "...gGggGgwwgk.k..",
  "..ggGggGgwwkgkwg.",
  "..gGggGggGkwkwgG.",
  "SSSSSSSSSSSSSSSSS",
  ".sssssssssssssss.",
  "sswwsswwsswwsswwS",
  ".sssssssssssssSS.",
  "..ssssssssssSSS..",
  "...SSSSSSSSSSS...",
  "..hhhhhhhhhhhhh..",
];
const VIT = [
  ".....gggg........",
  "....gggggg.......",
  "...ggggkggss.....",
  "...gggggggsss....",
  "...ggggggGss.....",
  "g...ggggGG.......",
  "ggg.ggggggg......",
  "ggggggGGgggggg...",
  ".ggggggGGGggggg..",
  "..ggggggggggggG..",
  "...GggggggggGG...",
  ".sswwsssswwsssww.",
  "sssssssssssssssss",
  "......hhhhh......",
];
const DUA = [
  "....s...s...s....",
  "....ss..s..ss....",
  "..s..ss.s.ss..s..",
  "..sss.sssss.sss..",
  "....sssSsSsss....",
  "......sSSSs......",
  "....ggGggGggG....",
  "...gGggGggGggG...",
  "...ggGggGggGgG...",
  "..gGggGggGggGgG..",
  "..ggGggGggGggGG..",
  "...gggGggGggGG...",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_22 = {
  // chồng sách ba quyển lệch nhau
  105: { ten: "thư sinh kế", bop_xa: 0.86, cho: "nam", dai: 1.8, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(SACH, -0.62) }, // prettier-ignore
  // bát mì cắm đôi đũa
  106: { ten: "trường thọ kế", bop_xa: 0.86, cho: "nam", dai: 1.4, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(MI, -0.62) }, // prettier-ignore
  // vịt vàng bơi, đầu quay cùng phía mặt
  107: { ten: "hoàng áp kế", bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "ngoi", mai_ben: 1.5, ...kieuGiu(VIT, -0.72) }, // prettier-ignore
  // quả dứa vàng, chỏm lá màu dây
  108: { ten: "phượng lê kế", bop_xa: 0.86, cho: "nu", dai: 1.8, rong: 1.0, mai: "thua", mai_ben: 1.4, ...kieu(DUA, -0.6) }, // prettier-ignore
};
export const MA_TOC_LO_22 = Object.keys(TOC_LO_22).map(Number);

/** Khuôn mặt 103-106: cùng trường với `MAT_LO_3`. */
export const MAT_LO_22 = {
  103: {
    ten: "ngậm cá",
    cho: "chung",
    may: [null, [-3, 3], [-3, 3]],
    duoi: null,
    mo: 1,
    moi: [],
    // con cá vàng đuôi đỏ ngậm ngang miệng, đầu bên phải, đuôi xoè bên trái
    them(c) {
      // nhìn ngang: đầu cá dừng ngay ở môi, đuôi vắt qua má
      const a = Math.min(...c.giua) - (c.ngang ? (c.day > 1 ? 1 : 2) : 0);
      // cỡ nhỏ mặt hẹp nên cá ngắn hơn một điểm, không thì đuôi lọt ra ngoài má
      const CA =
        c.ngang ? ["d.sss", "ddssk", "d.SSS"] : c.day > 1 ? ["d..sss.", "ddsssks", "d..SSS.", "...ll.."] : ["d.sss.", "ddssks", "d.SSS."]; // prettier-ignore
      const B = { s: [GOLD, 0], S: [GOLD, 1], d: [LIP, 1], k: [GRIP, 3], l: [LIP, 2] };
      CA.forEach((h, j) =>
        [...h].forEach((q, i) => {
          if (q !== ".")
            c.cham(a - (c.day > 1 ? 3 : 2) + i + (c.ngang ? 1 : 0), c.my - 1 + j, ...B[q]);
        }),
      );
    },
  },
  104: {
    ten: "đào hoa điền",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 1]],
    // mỗi má dán một đoá hoa bốn cánh nhuỵ vàng, giữa trán một đoá nhỏ
    them(c) {
      const hoa = (x, y) => {
        for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.cham(x + i, y + j, LIP, j > 0 ? 2 : 1); // prettier-ignore
        c.cham(x, y, GOLD, 0);
      };
      for (const [x, s] of c.trong) hoa(x + s, c.day + 2);
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let x = a; x <= b; x++) {
        c.cham(x, -4, LIP, 1);
        c.cham(x, -3, GOLD, 0);
      }
      c.cham(a - 1, -3, LIP, 1);
      if (!c.ngang) c.cham(b + 1, -3, LIP, 1);
    },
  },
  105: {
    ten: "phiên tiên tu",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1]],
    // ria mép dày, hai đầu vểnh cong lên má
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const y = c.my - 1;
      const n = c.ngang ? 1 : 0;
      for (let x = a - 3 + n; x <= b + (n ? 0 : 3); x++) c.cham(x, y, GRIP, 3);
      for (const [x, s] of [
        [a, -1],
        [b, 1],
      ]) {
        // prettier-ignore
        if (c.ngang && s > 0) continue;
        c.cham(x + s, y + 1, GRIP, 3);
        c.cham(x + s * 2, y + 1, GRIP, 3);
        c.cham(x + s * 4, y - 1, GRIP, 3);
        c.cham(x + s * 4, y - 2, GRIP, 3);
      }
    },
  },
  106: {
    ten: "tiểu khuyển",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [],
    // mặt cún: một bên mắt có đốm nâu, mõm trắng, mũi đen, lưỡi hồng thè
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      const n = c.ngang ? 1 : 0;
      const [q, s] = c.trong.at(-1);
      for (let v = -4; v <= c.day + 1; v++)
        for (let i = -1; i <= 4; i++) {
          const x = q + s * i;
          if (Math.hypot(i - 1, (v - 0.4) * 0.8) > 2.9) continue;
          if (Math.abs(x + 0.5 - c.ox) > c.nua(v)) continue;
          const mat = c.nham ? v === 1 && i >= 0 && i < 2 : i >= 0 && i < 2 && v >= 0 && v <= c.day; // prettier-ignore
          if (!mat) c.cham(x, v, GRIP, 1);
        }
      for (let x = a - 2 + n; x <= b + 2 - n; x++)
        for (const v of [c.my - 1, c.my]) c.cham(x, v, WHITE, v === c.my ? 1 : 0);
      for (let x = a; x <= b; x++) {
        c.cham(x, c.my - 2, GRIP, 3);
        c.cham(x, c.my - 1, GRIP, 3);
        c.cham(x, c.my + 1, LIP, 1);
        if (c.day > 1 && !c.cheo) c.cham(x, c.my + 2, LIP, 0);
      }
    },
  },
};
export const MA_MAT_LO_22 = Object.keys(MAT_LO_22).map(Number);

/** Phụ kiện 87-90: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_22 = {
  // nhím con lưng gai, đi bên chân
  87: {
    ten: "Thích vị tuỳ thân",
    id: "acc_nhim_con",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const NGANG = ["...k.k.k.....", ".k.kmkmkmk...", ".kmkmnmnmkk..", "kmnmnmnmnmkk.", ".kmnmnmnmsssk", "kmnmnmnmnskssk", ".kmnmnmnssssk", "..kSSSSSSSSk.", "...kk.kk.kk.."]; // prettier-ignore
      const TRUOC = ["...k.k.k...", ".k.kmkmk.k.", ".kmkmnmkmk.", "kmnmnmnmnmk", ".kmsssssmk.", "kmnsksksnmk", ".kmsssssmk.", "kmnsskssnmk", ".kmSsssSmk.", "..kk.k.kk.."]; // prettier-ignore
      const SAU = ["...k.k.k...", ".k.kmkmk.k.", ".kmkmnmkmk.", "kmnmnmnmnmk", ".kmnmnmnmk.", "kmnmnmnmnmk", ".kmnmnmnmk.", "kmnmnmnmnmk", ".kmnmnmnmk.", "..kk.k.kk.."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = 13;
      const nam = dangNam(J, hong, k);
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 3, x));
      const Y = S.ground - h.length;
      dong(cham, S, h.slice(-1), B, X + (phat > 0 ? 1 : 0), S.ground - 1, 300);
      dong(cham, S, h.slice(0, -1), B, X, Y - (phat > 0.5 ? 1 : 0), 301);
      return 0;
    },
  },
  // bong bóng nước chứa cá vàng, lơ lửng cạnh đầu
  88: {
    ten: "Thuỷ cầu kim ngư",
    id: "acc_cau_ca",
    ve({ S, J, k, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], o: [MAIN, 2], s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], k: [GRIP, 3] }; // prettier-ignore
      const A = ["...ooooo...", "..owwmmmo..", ".owwmmmmmo.", "omwmmssmmmo", "omSmsssksmo", "omSSsssssmo", "omSmsssSmmo", "onmmmSSmmno", ".onmmmmmno.", "..onnnnno..", "...ooooo..."]; // prettier-ignore
      const C = ["...ooooo...", "..owwmmmo..", ".owwmmmmmo.", "omwmmmmmmmo", "omSmmssmmmo", "omSSsssksmo", "omSmssssSmo", "onmmmSSmmno", ".onmmmmmno.", "..onnnnno..", "...ooooo..."]; // prettier-ignore
      const X = canhDau(S, J, k, benBay(J, sau ? -1 : 1), 11);
      const Y = Math.max(2, J.headAnchor.y - 6 * k - (phat > 0 ? 1 : 0));
      dong(cham, S, phat > 0 ? A : C, B, X, Y, 300);
      return 0;
    },
  },
  // vòng nấm mọc quanh chân, cây nhô cây thụt theo nhịp
  89: {
    ten: "Tiên nấm hoàn túc",
    id: "acc_vong_nam",
    ve({ S, J, k, hong, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], w: [WHITE, 0], s: [SUB, 0], S: [SUB, 1], k: [GRIP, 3] }; // prettier-ignore
      const TO = ["..kkk..", ".kmwmk.", "kwmmmnk", "kmmwmnk", ".kkkkk.", "..ksk..", "..ksk.."];
      const BE = [".kkk.", "kmwnk", "kwmnk", ".ksk.", ".ksk."];
      const nam = dangNam(J, hong, k);
      [-15.5, -8.5, 8.5, 15.5].forEach((x, i) => {
        const h = i === 0 || i === 2 ? TO : BE;
        const w = h[0].length;
        const X = Math.max(2, Math.min(S.W - w - 2, hong.x + x * k - w / 2));
        // nằm gục sát đất thì nấm không mọc đè lên mặt
        if (nam && Math.abs(X + w / 2 - J.headAnchor.x) < S.headR + 4) return;
        const xa = Math.abs(x) > 10;
        const nhun = (i % 2 === 0) === phat > 0 ? 1 : 0;
        dong(cham, S, h, B, X, S.ground - h.length - (xa ? 1 : 0) - nhun, xa ? 299 : 301);
      });
      return 0;
    },
  },
  // đôi cánh lá: mỗi bên ba phiến lá xoè, gân sáng
  90: {
    ten: "Thanh diệp dực",
    id: "acc_canh_la",
    ve({ be, khep, L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 3 * k : 0), lerp(vai.y, hong.y, 0.12)];
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        const R = 17 * k * be(s) * khep(x0, s, 17 * k * be(s), 0);
        for (const [goc, dai, day, lop] of [
          [0.3, 0.72, 2.9, 0],
          [-0.28, 0.96, 3.3, 1],
          [-0.82, 1, 3.6, 2],
        ]) {
          const t = goc + phat * 0.1;
          const [cx, cy] = [Math.cos(t), Math.sin(t)];
          for (let y = 2; y < S.ground - 1; y++)
            for (let x = 2; x < S.W - 2; x++) {
              const [i, j] = [((x + 0.5 - x0) * s) / (R / 17), (y + 0.5 - y0) / k];
              const u = (i * cx + j * cy) / (17 * dai);
              const v = -i * cy + j * cx;
              if (u < 0 || u > 1) continue;
              const w = day * Math.sin(Math.PI * u ** 0.8) ** 0.7;
              if (Math.abs(v) > w) continue;
              const gan = Math.abs(v) < 0.6;
              const vien = w - Math.abs(v) < 0.9;
              L.put(x, y, gan ? SUB : MAIN, gan ? 0 : vien ? 2 : v < 0 ? 0 : 1, 71 + s * (lop + 1), d + lop * 0.3); // prettier-ignore
            }
        }
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_22_MAU = {
  87: [0x7c5840, 0xf0d0a0],
  88: [0x78c8f0, 0xf88030],
  89: [0xe04840, 0xf0e4c8],
  90: [0x48a850, 0xc8e880],
};
export const MA_PHU_KIEN_22 = Object.keys(PHU_KIEN_22);

/** Ngoại hình vũ khí 92-95: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_22 = {
  // quả ớt đỏ cong, cuống xanh ở phía tay cầm
  92: {
    ten: "Xích tiêu nhận",
    id: "ws_qua_ot",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = t / dai;
      // sống ớt cong như lưỡi liềm, chót nhọn vểnh ngược lên
      const b = s - 4.4 * Math.sin(u * Math.PI) + 2.4;
      if (u < 0.2) return Math.abs(b) < (u > 0.1 ? 2.8 : 1) ? [SUB, b < 0 ? 0 : 1] : null;
      const w = 2.9 * Math.sqrt(Math.max(0, 1 - ((u - 0.2) / 0.82) ** 1.8)) + 0.3;
      if (Math.abs(b) > w) return null;
      if (u < 0.6 && u > 0.28 && Math.abs(b + w * 0.4) < 0.6) return [WHITE, 0];
      return [MAIN, b < w * 0.3 ? 0 : 2];
    },
  },
  // kem ốc quế: vỏ vân ô thon về phía tay, hai viên kem
  93: {
    ten: "Tuyết cao trượng",
    id: "ws_oc_que",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      const g = dai * 0.54;
      const b = Math.abs(s);
      if (t < 0) return null;
      // một viên kem tròn, vành kem chảy răng cưa, vệt sáng, viên kẹo vàng trên chóp
      if (Math.hypot(t - dai + 1.2, s) < 1.5) return [GOLD, 0];
      if (t > g - (Math.floor(s + 20) % 3 ? 0 : 1.6) && Math.hypot((t - g - 2.4) * 0.92, s) < 5) return Math.hypot(t - g - 3.4, s + 2.2) < 1.2 ? [WHITE, 0] : [MAIN, s < 1.6 ? 0 : 1]; // prettier-ignore
      if (t > g || b > 0.8 + (t / g) * 3.6) return null;
      const o = Math.floor(t + s + 40) % 4 === 0 || Math.floor(t - s + 40) % 4 === 0;
      return [SUB, o ? 2 : 0];
    },
  },
  // bàn chải răng khổng lồ: cán màu, lông trắng dựng một bên đầu
  94: {
    ten: "Nha loát côn",
    id: "ws_ban_chai",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const q = dai - 9;
      // chùm lông trắng ngắn, chân lông có vạch màu phụ
      if (t > q && t < dai - 0.8 && s < -1 && s > -5) return s > -2 ? [SUB, 1] : [WHITE, Math.floor(t - q) % 3 === 2 ? 2 : 0]; // prettier-ignore
      const w = t > q - 1 ? 1.9 : 1.3;
      if (s < -w + 0.8 || s > w) return null;
      return [MAIN, s < 0.7 ? 0 : 1];
    },
  },
  // lông công: phiến dài tơ xẻ, chót có mắt
  95: {
    ten: "Khổng tước linh",
    id: "ws_long_cong",
    chan: "khong",
    mau_chan: SUB,
    tua: SUB,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = t - (dai - 5.2);
      const q = Math.hypot(a, s * 1.1);
      if (q < 1) return [GRIP, 3];
      if (q < 2.1) return [SUB, 0];
      if (q < 3) return [GOLD, 0];
      // phiến lông hình giọt nước, tơ chếch lên xẻ rãnh hai bên
      const u = t / dai;
      const w = u > 0.66 ? 5.6 * Math.sqrt(Math.max(0, 1 - ((u - 0.66) / 0.36) ** 2)) : 1.6 + u * 6;
      if (t < 1 || Math.abs(s) > w) return null;
      if (a < 0 && Math.abs(s) < 0.7) return [GOLD, 1];
      if (Math.abs(s) > 1.6 && Math.floor(t - Math.abs(s) + 40) % 4 === 0) return a < -3 ? null : [MAIN, 2]; // prettier-ignore
      return [MAIN, s < 0 ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_22_MAU = {
  92: [0xe03828, 0x50a048],
  93: [0xf898b8, 0xe0a860],
  94: [0x38b0c8, 0x90d8f0],
  95: [0x28a878, 0x4868d8],
};
export const MA_KIEM_LO_22 = Object.keys(KIEM_LO_22);
