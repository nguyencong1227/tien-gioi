// Lô ngoại hình mười (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 57-60, mặt 55-58, phụ kiện 39-42, ngoại hình vũ khí 44-47. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-9.mjs`; món nào người dùng tick thì mới nối vào gói.
import { hai } from "./dau-moi.mjs";
import { RAMP } from "./layers.mjs";
import { cham } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP, SKIN } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_10 = {
  // búi dựng thành trụ, dây màu quấn nhiều vòng, chỏm tóc xoè như chổi trên đỉnh
  57: {
    ten: "trụ phát triền thằng",
    cho: "nam",
    dai: 1,
    rong: 0.75,
    mai: "vuot",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir) {
      if (dir === "up") truPhat(k, 0, 2);
    },
    truoc(k, dir) {
      truPhat(k, dir === "down" ? 0 : -0.35, 3);
    },
  },
  // tóc dài xoã, nửa đuôi nhuộm màu dây, mép chuyển màu lởm chởm như bút thấm mực
  58: {
    ten: "nhiễm sắc trường phát",
    cho: "nam",
    dai: 2.4,
    rong: 1.15,
    mai: "lech",
    mai_ben: 1.7,
    bui: null,
    nhuom: 0.75,
  },
  // hai búi tròn thấp sau tai bọc túi vải màu, dây vàng thắt miệng, tua buông
  59: {
    ten: "song hà bao kế",
    cho: "nu",
    dai: 0.7,
    rong: 0.8,
    mai: "thua",
    mai_ben: 0.8,
    bui: null,
    sau(k, dir, sway) {
      if (dir === "right") haBao(k, -0.95, 0.55, 2, sway);
      else hai((s) => haBao(k, s * (dir === "up" ? 0.92 : 1.12), 0.5, 2, sway * 0.5));
    },
  },
  // búi tóc uốn thành hình trái tim trên đỉnh đầu, đai vàng và hai dải lụa ở chân
  60: {
    ten: "đồng tâm kế",
    cho: "nu",
    dai: 1.9,
    rong: 0.9,
    mai: "ngoi",
    mai_ben: 1.3,
    bui: null,
    sau(k, dir, sway) {
      if (dir !== "up") return;
      dongTam(k, 0, 2, false);
      hai((s) => k.lua(s * 0.3, -0.8, 1.5, s * 0.35 + sway / k.R, 3));
    },
    truoc(k, dir) {
      dongTam(k, dir === "down" ? 0 : -0.25, 3, dir !== "down");
    },
  },
};
/** Trụ tóc ở cột `u`: thân hẹp quấn hai vòng dây và một khoen vàng, miệng xoè thành chổi đặc, mép trên lởm chởm. */
function truPhat(k, u, d) {
  const n = Math.round(k.R * 0.42);
  const chan = Math.round(k.R * 0.25);
  const cao = Math.round(k.R * 1.05);
  for (let j = -1; j <= cao; j++) {
    // thân đứng thẳng tới khoen rồi loe dần
    const w = n + Math.max(0, Math.round(((j - chan - 1) / (cao - chan - 1)) * k.R * 0.45));
    for (let i = -w; i < w; i++) {
      if (j === cao && du(i < 0 ? -1 - i : i, 3) === 2) continue;
      const day = j >= 0 && j <= chan;
      const soi = du(i < 0 ? -1 - i : i, 3) === 1;
      cham(k, u, -1, day ? (j === chan ? GOLD : SUB) : HAIR, day ? (i < -1 ? 0 : i < 1 ? 1 : 2) : i < 0 ? (soi ? 1 : 0) : soi ? 2 : 1, d + 1, i, -j); // prettier-ignore
    }
  }
}
/** Nhuộm đuôi tóc (trường `nhuom` của bảng): từ `v` trở xuống đổi sang màu dây, mép lởm chởm. Gọi trước khi viền mực, ở cả hướng chéo. */
export function nhuomDuoi(L, T, R, v) {
  for (let i = 0; i < L.ramp.length; i++) {
    const [x, y] = [i % T.w, Math.floor(i / T.w)];
    if (L.ramp[i] === HAIR && y >= Math.round(T.oy + v * R) + [0, 2, 1, 3][x % 4] - 1) [L.ramp[i], L.tone[i]] = [SUB, Math.max(0, L.tone[i] - 1)]; // prettier-ignore
  }
}
/** Búi bọc túi vải tâm (u, v): túi màu dây, miệng thắt vàng, tua hai điểm. */
function haBao(k, u, v, d, lay) {
  const r = k.R * 0.56;
  const n = Math.ceil(r);
  for (let j = -n; j <= n; j++)
    for (let i = -n; i < n; i++) {
      const [a, b] = [(i + 0.5) / r, j / r];
      if (a * a + b * b > 1) continue;
      const mieng = j === -n + 1;
      cham(k, u, v, mieng ? GOLD : SUB, mieng ? 0 : a < -0.2 && b < 0.1 ? 0 : a + b > 0.7 ? 2 : 1, d, i, j); // prettier-ignore
    }
  for (let j = 0; j < 5; j++) for (const i of [-1, 0]) cham(k, u, v, j ? SUB : GOLD, j > 2 ? 2 : 1, d, i + Math.round((lay * j) / 5), n + j); // prettier-ignore
}
/** Trái tim tóc trên đỉnh đầu quanh cột `u`; `hep` = bớt một cột mỗi thuỳ (nhìn ngang). */
const TIM = {
  6: [".####..####.", "############", "############", "############", "..########..", "...######...", "....####...."], // prettier-ignore
  7: [".#####..#####.", "##############", "##############", "##############", ".############.", "..##########..", "...########...", ".....####....."], // prettier-ignore
};
function dongTam(k, u, d, hep) {
  const hinh = TIM[k.R >= 7 ? 7 : 6];
  const n = hinh[0].length / 2;
  // cả trái tim sáng hơn mái tóc cho nổi hình, chỉ tối ở mép phải và mép dưới
  const toi = (i, j) => Math.max(0, i) + j;
  hinh.forEach((h, j) =>
    [...h].forEach((c, x) => {
      const i = x - n;
      if (c === "." || (hep && Math.abs(i + 0.5) > n - 1)) return;
      cham(k, u, -2.02, HAIR, toi(i, j) < 6 ? 0 : toi(i, j) < 8 ? 1 : 2, d, i, j);
    }),
  );
  for (const j of [0, 1]) for (let i = -2; i < 2; i++) cham(k, u, -0.88, GOLD, j, d + 1, i, j);
}
export const MA_TOC_LO_10 = Object.keys(TOC_LO_10).map(Number);

/** Khuôn mặt 55-58: cùng trường với `MAT_LO_3`. */
export const MAT_LO_10 = {
  55: {
    ten: "thức đêm luyện đan",
    cho: "chung",
    may: [[-2, 2], [-2, 3], [-3, 2]], // prettier-ignore
    duoi: null,
    mo: 0,
    moi: [[0, 0, 3]],
    // quầng thâm vòng dưới hai mắt, miệng ngáp
    them(c) {
      for (const x of c.giua) c.cham(x, c.my + 1, LIP, 1);
      for (const [x, s] of c.trong) {
        for (const i of [0, 1, 2]) c.cham(x + s * i, c.day + 1, SKIN, 3);
        for (let y = 1; y <= c.day; y++) c.cham(x + s * 2, y, SKIN, 3);
        for (const i of [0, 1]) c.cham(x + s * i, c.day + 2, SKIN, 2);
      }
    },
  },
  56: {
    ten: "vũ hội kim diện",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1], [1, 0, 1]], // prettier-ignore
    // mặt nạ dạ hội che quanh hai mắt: nền đỏ, viền vàng, ngọc trắng giữa; mắt vẫn hở
    them(c) {
      const mat = new Set();
      for (const [x, s] of c.trong)
        for (const i of [0, 1]) for (let y = c.nham ? 1 : 0; y <= (c.nham ? 1 : c.day); y++) mat.add(`${x + s * i},${y}`); // prettier-ignore
      for (let y = -2; y <= c.day + 1; y++)
        for (let x = Math.ceil(c.ox - 9); x <= c.ox + 9; x++) {
          if (mat.has(`${x},${y}`)) continue;
          const giua = c.giua.includes(x);
          // khuyết ở sống mũi
          if (y > c.day && giua) continue;
          const vien = y === -2 || y > c.day;
          c.cham(x, y, vien ? GOLD : LIP, vien ? (y < 0 ? 0 : 1) : y < 0 ? 1 : 2);
        }
      for (const x of c.giua) for (const y of [-2, -1]) c.cham(x, y, WHITE, y + 2);
    },
  },
  57: {
    ten: "nháy mắt tinh nghịch",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]], // prettier-ignore
    duoi: 0,
    mo: 2,
    moi: [[0, 0, 2], [1, -1, 2]], // prettier-ignore
    // một mắt nháy cong như dấu mũ, chấm sao vàng cạnh đuôi mắt, hai má hồng
    them(c) {
      const [x, s] = c.trong.find((q) => q[1] < 0);
      for (let y = -1; y <= c.day; y++) for (const i of [0, 1, 2]) c.cham(x + s * i, y, SKIN, 1);
      for (const [i, y] of [[0, 1], [1, 0], [2, 1]]) c.cham(x + s * i, y, HAIR, 3); // prettier-ignore
      for (const [a, b] of c.trong) for (const i of [1, 2]) c.cham(a + b * i, c.day + 1, LIP, 0);
      for (const [i, y] of [[2, -2], [1, -2], [2, -3]]) c.cham(x + s * i, y, GOLD, y + 3 ? 0 : 1); // prettier-ignore
    },
  },
  58: {
    ten: "hàn sương ngưng mi",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [[0, 0, 0]],
    // mày đóng sương trắng dày, chóp mũi và má đỏ vì lạnh, hơi thở trắng bên khoé miệng
    them(c) {
      for (const [x, s] of c.trong) {
        for (const [i, y] of [[-1, -2], [0, -3], [1, -2], [0, -2], [1, -3], [2, -2]]) c.cham(x + s * i, y, WHITE, y < -2 ? 0 : 1); // prettier-ignore
        for (const i of [1, 2]) c.cham(x + s * i, c.day + 1, LIP, 0);
      }
      for (const x of c.giua) c.cham(x, c.day + (c.ngang ? 1 : 0), LIP, 1); // nhìn ngang mũi sát mắt: hạ một hàng
      // nhìn ngang không còn chỗ trước miệng nên bỏ hơi thở
      if (!c.ngang) for (const [i, y] of [[2, 0], [3, 0], [3, -1]]) c.cham(c.giua.at(-1) + i, c.my + y, WHITE, i > 2 ? 1 : 0); // prettier-ignore
    },
  },
};
export const MA_MAT_LO_10 = Object.keys(MAT_LO_10).map(Number);

/** Đóng hình ký tự ở (x, y). */
const dong = (cham, S, hang, B, x, y, d) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      const [X, Y] = [Math.round(x) + i, Math.round(y) + j];
      if (B[c] && X > 0 && X < S.W - 1 && Y > 0 && Y < S.H - 1) cham(X, Y, ...B[c], d);
    }),
  );

/** Phụ kiện 39-42: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_10 = {
  // đài sen nở quanh chân: cánh sau khuất sau thân, cánh trước che mũi giày, gương sen vàng
  39: {
    ten: "Liên đài hộ túc",
    id: "acc_lien_dai",
    ve({ L, S, J, k, hong, phat, khoetThan }) {
      const rx = 14 * k;
      const cx = Math.max(rx + 5 * k, Math.min(S.W - rx - 5 * k, hong.x));
      const day = S.ground - 2;
      const no = phat * 0.4;
      /** Một cánh: chân (x0, y0), nghiêng `g`, cao `h`, nửa rộng `r`; mép và chót màu phụ cho cánh nào ra cánh nấy. */
      const canh = (x0, y0, g, h, r, d, p) => {
        const [ux, uy] = [Math.sin(g), -Math.cos(g)];
        for (let y = 2; y <= day; y++)
          for (let x = 2; x < S.W - 2; x++) {
            const [a, b] = [x + 0.5 - x0, y + 0.5 - y0];
            const t = (a * ux + b * uy) / h;
            if (t < -0.2 || t > 1) continue;
            const e = a * uy - b * ux;
            const w = r * (t < 0.4 ? 0.8 + t * 0.5 : Math.sqrt((1 - t) / 0.6));
            // ngã nằm xuống thì cánh né khuôn mặt
            if (Math.abs(e) > w || Math.hypot(x + 0.5 - J.headAnchor.x, y + 0.5 - J.headAnchor.y) < S.headR + 1) continue; // prettier-ignore
            const mep = t > 0.72 || Math.abs(e) > w - 1;
            L.put(x, y, mep ? SUB : MAIN, mep ? (e < 0 ? 1 : 0) : t < 0.25 ? 1 : 0, p, d);
          }
      };
      for (const [i, u] of [-0.62, 0.62].entries()) canh(cx + u * rx, day - 4 * k, u, 10 * k, 4 * k, 40, 71 + i); // prettier-ignore
      khoetThan(0.4 * k);
      for (const [i, u] of [-0.9, 0.9, -0.45, 0.45, 0].entries()) canh(cx + u * rx, day, u * (0.9 + no * 0.2), (9.4 - Math.abs(u)) * k, 4.6 * k, 300 + i, 75 + i); // prettier-ignore
      return J.dir === "up" ? 60 : 0;
    },
  },
  // đuôi công xoè quạt lớn sau lưng, chót mỗi lông một mắt công
  40: {
    ten: "Khổng tước khai bình",
    id: "acc_khong_tuoc",
    ve({ be, khep, L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const [x0, y0] = [(vai.x + hong.x) / 2 - (ngang ? 3 * k : 0), hong.y - 3 * k];
      const d = sau ? 80 : 40;
      const long = (g, n) => {
        const h0 = 27 * k * (g > 0 ? be(1) : 1);
        const xa = Math.sin(g) * h0 * khep(x0, g < 0 ? -1 : 1, 19 * k, 0);
        const h = Math.hypot(xa, Math.cos(g) * h0);
        // lông co lại vừa khung chứ không bị cắt phẳng ở mép
        const vua = (goc, dau, mep) => (Math.abs(dau) < 0.05 ? 99 : (mep - goc) / dau);
        const [ux, uy] = [xa / h, (-Math.cos(g) * h0) / h];
        const dai = Math.min(h, vua(x0, ux, ux < 0 ? 3 : S.W - 3), vua(y0, uy, uy < 0 ? 3 : S.ground - 3)); // prettier-ignore
        for (let y = 2; y < S.ground - 1; y++)
          for (let x = 2; x < S.W - 2; x++) {
            const [a, b] = [x + 0.5 - x0, y + 0.5 - y0];
            const t = (a * ux + b * uy) / dai;
            if (t < 0.1 || t > 1) continue;
            const e = Math.abs(a * uy - b * ux);
            const w = t < 0.8 ? (0.8 + t * 3.2) * k : 3.4 * k * Math.sqrt((1 - t) / 0.2);
            if (e > w) continue;
            const m = Math.hypot((1 - t) * dai - 3.2 * k, e);
            const [r, tone] = m < 1.2 * k ? [SUB, 1] : m < 2.4 * k ? [GOLD, 0] : e < 0.5 ? [GOLD, 1] : [MAIN, n % 2 ? 1 : 0]; // prettier-ignore
            L.put(x, y, r, tone, 71 + n, d + (n % 2 ? 0 : 1));
          }
      };
      const rung = phat * 0.03;
      const goc = ngang ? [-1.75, -1.35, -0.95, -0.55, -0.15] : [-1.5, -1.1, -0.72, -0.36, 0, 0.36, 0.72, 1.1, 1.5]; // prettier-ignore
      goc.forEach((g, n) => long(g * (1 + rung), n));
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // gấu trúc con ngồi gặm trúc bên chân
  41: {
    ten: "Trúc hùng tuỳ thân",
    id: "acc_truc_hung",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], k: [GRIP, 3], v: [SUB, 0], w: [SUB, 2] }; // prettier-ignore
      const NGANG = ["...kk..kk...", "...kkkkkkk..", "..kmmmmmmkvw", "..kmmmkkmmvw", "..kmmmkkmmvw", "..knmmmmmkvw", ".kkkkkkkkkkk", "kkmmkkkkkkvw", "kmmmmkkkk.vw", "knmmmmkk..vw", "kknnkkkkk...", ".kkkkkkkkk.."]; // prettier-ignore
      const TRUOC = [".kk...kk...", ".kkkkkkk.vw", "kmmmmmmmkvw", "kmkkmkkmkvw", "kmkkmkkmkvw", ".kmmkmmk.vw", "kkkkkkkkkkk", "kkmmmmmkkkk", "kkmmmmmkkvw", "kkkmmmkkkvw", "kkk.k.kkk.."]; // prettier-ignore
      const SAU = [".kk...kk.", ".kkkkkkk.", "kmmmmmmmk", "kmmmmmmmk", ".knmmmnk.", "kkkkkkkkk", "kkkkkkkkk", ".kmmmmmk.", "kmmmmmmmk", "kmmnsnmmk", "kkkkkkkkk", ".kk...kk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[2].length;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 15 * k - w / 2 : hong.x + (sau ? 1 : -1) * 16 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      const Y = S.ground - 1 - h.length;
      // gật đầu gặm trúc theo nhịp, thân ngồi yên
      const gat = phat > 0.5 ? 1 : 0;
      dong(cham, S, h.slice(6), B, X, Y + 6, 300);
      dong(cham, S, h.slice(0, 6), B, X, Y + gat, 301);
      return 0;
    },
  },
  // sứa linh trong suốt lơ lửng bên vai, vành sáng, tua uốn theo nhịp
  42: {
    ten: "Linh thuỷ mẫu",
    id: "acc_thuy_mau",
    ve({ S, J, k, vai, truoc, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], w: [WHITE, 0], v: [SUB, 0], u: [SUB, 1], k: [GRIP, 3] }; // prettier-ignore
      const CHUP = ["...kkkk...", ".kkmmmnkk.", "kmwwmmmnnk", "kmwmvvmnnk", "kmmvuuvnsk", "kmmmmnnnsk", "kvkvvkvvkk"]; // prettier-ignore
      const TUA = phat > 0.5 ? [".v.mv.vm..", ".vv.m.v.m.", "..v.mv..m.", "..v..v.m..", ".v...m...."] : [".v.vm.vm..", ".v.v.mv.m.", "v..vm..vm.", "v...m..v..", ".v...m...."]; // prettier-ignore
      const { x: hx, y: hy } = J.headAnchor;
      const s = truoc ? 1 : -1;
      const nam = Math.abs(hx - J.hipC.x) > 8 * k;
      const X = (t) => Math.max(2, Math.min(S.W - 12, vai.x + t * 15 * k - 5));
      // chạm mặt (rướn, ngã) thì sang bên kia
      const x = Math.abs(X(s) + 5 - hx) < S.headR + 6 && !nam ? X(-s) : X(nam ? -Math.sign(hx - J.hipC.x) : s); // prettier-ignore
      const y = Math.max(3, hy - 6 * k + (phat > 0.5 ? -1 : 0));
      dong(cham, S, TUA, B, x, y + CHUP.length, 299);
      dong(cham, S, CHUP, B, x, y, 300);
      return 0;
    },
  },
};
export const PHU_KIEN_10_MAU = {
  39: [0xf8dce4, 0xe87898],
  40: [0x2c9c84, 0x2848a8],
  41: [0xf4f0e8, 0x6cb04c],
  42: [0xb8a4f0, 0xf4a8dc],
};
export const MA_PHU_KIEN_10 = Object.keys(PHU_KIEN_10);

/** Ngoại hình vũ khí 44-47: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_10 = {
  // xiên kẹo hồ lô: que tre, ba quả đỏ bọc đường nối nhau
  44: {
    ten: "Băng đường hồ lô",
    id: "ws_ho_lo_duong",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v, dai }) {
      const buoc = (dai * 0.84) / 3;
      const i = Math.floor((t - dai * 0.16) / buoc);
      const e = t - dai * 0.16 - (i + 0.5) * buoc;
      if (i >= 0) {
        // quả tròn dẹt theo trục, đốm đường trắng ở vai quả, giữa hai quả thắt lại thấy que
        const r = Math.hypot(e / (buoc * 0.47), s / 2.9);
        if (r < 1) return Math.hypot(e + 0.4, s + 1.1) < 0.8 ? [WHITE, 0] : [MAIN, r > 0.75 && s > 0 ? 2 : s < 0 ? 0 : 1]; // prettier-ignore
      }
      return Math.abs(s) < 1.3 && v < 0.98 ? [SUB, s < 0 ? 0 : 2] : null;
    },
  },
  // quạt lá chuối: lá bầu lớn, gân giữa vàng, gân xiên, mép xẻ
  45: {
    ten: "Ba tiêu phiến",
    id: "ws_ba_tieu",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v }) {
      const a = Math.abs(s);
      if (v < 0.2) return a < 1.3 ? [GRIP, s < 0 ? 1 : 2] : null;
      const p = (v - 0.2) / 0.8;
      const xien = du(t - a * 0.8, 3.4);
      const w = 6.2 * Math.sin(Math.PI * Math.min(0.97, 0.12 + p * 0.86)) ** 0.75 - (xien < 1 ? 1.3 : 0); // prettier-ignore
      if (a > w) return null;
      if (a < 0.8) return [GOLD, s < 0 ? 0 : 1];
      if (a > w - 1) return [SUB, s < 0 ? 0 : 1];
      return [MAIN, xien < 1 ? 2 : s < 0 ? 0 : 1];
    },
  },
  // bảo tháp hai tầng: mái cong vàng nhô ra, thân tầng hẹp dần, chóp nhọn
  46: {
    ten: "Linh lung bảo tháp",
    id: "ws_bao_thap",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.14) return a < 1.3 ? [GRIP, s < 0 ? 1 : 2] : null;
      if (v > 0.86) return a < 2.2 * (1 - (v - 0.86) / 0.16) ? [GOLD, s < 0 ? 0 : 1] : null;
      const m = ((v - 0.14) / 0.72) * 2;
      const [tang, p] = [Math.floor(m), m % 1];
      const w = 3.4 - tang * 1.1;
      // mái ở cuối mỗi tầng, thân lùi vào, cửa sáng giữa thân
      if (p > 0.64) return a < w + 1.5 ? [GOLD, s < 0 ? 0 : 1] : null;
      return a > w ? null : a < 0.6 && !tang ? [SUB, 0] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // cuốc hái thuốc: cán gỗ, lưỡi thép nằm ngang một bên, loe ở mép
  47: {
    ten: "Dược vương sừ",
    id: "ws_duoc_su",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const g = dai - 3 - Math.max(0, s) ** 2 * 0.05;
      const e = Math.abs(t - g);
      if (s > 1.6 && s < 7.4) return e < 1.3 + (s - 1.6) * 0.24 ? [WHITE, s > 6 ? 0 : t < g ? 2 : 1] : null; // prettier-ignore
      if (s > -2.6 && s <= 1.6 && t > dai - 5.4) return [GOLD, s < -0.6 ? 0 : 1];
      if (Math.abs(s) > 1.5) return null;
      // cán gỗ quấn một đoạn vải màu phụ
      return t > dai * 0.34 && t < dai * 0.52 ? [SUB, s < 0 ? 0 : 1] : [MAIN, s < 0 ? 0 : 2];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_10_MAU = {
  44: [0xd82c30, 0xe8c890],
  45: [0x4ca048, 0xa8d860],
  46: [0xb83c34, 0xf8e898],
  47: [0x8c5c34, 0x4c9858],
};
export const MA_KIEM_LO_10 = Object.keys(KIEM_LO_10);
