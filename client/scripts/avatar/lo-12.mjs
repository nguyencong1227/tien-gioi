// Lô ngoại hình mười hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 65-68, mặt 63-66, phụ kiện 47-50, ngoại hình vũ khí 52-55. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-11.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { cham } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_12 = {
  // tóc dựng ngược thành một ngọn lửa uốn màu dây, lõi vàng
  65: {
    ten: "hoả diễm phát",
    cho: "nam",
    dai: 0.7,
    rong: 0.9,
    mai: "lech",
    mai_ben: 0.9,
    bui: null,
    sau(k, dir) {
      if (dir === "up") luaToc(k, dir, 2);
    },
    truoc(k, dir) {
      if (dir !== "up") luaToc(k, dir, 3);
    },
  },
  // búi tròn nằm giữa vòng vàng dựng đứng, đỉnh vòng nạm ngọc màu dây
  66: {
    ten: "kim luân kế",
    cho: "nam",
    dai: 1.5,
    rong: 0.8,
    mai: "vuot",
    mai_ben: 0.9,
    bui: null,
    sau(k, dir) {
      if (dir === "up") kimLuan(k, 0, 1, 3);
    },
    truoc(k, dir) {
      if (dir !== "up") kimLuan(k, dir === "down" ? 0 : -0.3, dir === "down" ? 1 : 0.7, 3);
    },
  },
  // vòng hoa đội ngang trán: hoa màu dây xen hoa trắng, nhuỵ vàng
  67: {
    ten: "bách hoa hoàn",
    cho: "nu",
    dai: 2.3,
    rong: 1.0,
    mai: "ngoi",
    mai_ben: 1.5,
    bui: null,
    sau(k, dir) {
      if (dir === "up") vongHoa(k, 3);
    },
    truoc(k, dir) {
      if (dir !== "up") vongHoa(k, 4);
    },
  },
  // tóc vấn thành chiếc nơ lớn trên đỉnh, nút thắt màu dây
  68: {
    ten: "kết nơ kế",
    cho: "nu",
    dai: 1.2,
    rong: 1.0,
    mai: "thua",
    mai_ben: 1.2,
    bui: null,
    sau(k, dir) {
      if (dir === "up") noToc(k, 0, 1.12, 2);
    },
    truoc(k, dir) {
      if (dir !== "up") noToc(k, dir === "down" ? 0 : -0.25, dir === "down" ? 1.12 : 0.85, 3);
    },
  },
};
/** Ngọn lửa tóc (h tóc, s màu dây, g lõi vàng): ba lưỡi cao thấp lệch nhau cùng ngả về sau, chân răng cưa liền vào mái tóc. */
const LUA = [
  "...ss............",
  "...sss...........",
  "...ssss.....ss...",
  "....ssss....sss..",
  "ss..ssgss..ssss..",
  "sss.shggss.sshss.",
  ".sssshsgsssshhss.",
  ".sshshssghsshhsss",
  "..shhhhshhshhhhss",
  ".hshhhhhhhhhhhhsh",
  "..hhhhhhhhhhhhhh.",
];
/** Tóc dựng thành lửa; nhìn sau lưng thì lật gương. */
function luaToc(k, dir, d) {
  const cao = LUA.length;
  LUA.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (c === ".") return;
      const x = Math.round(k.T.ox) + (dir === "up" ? 8 - i : i - 9);
      const y = Math.max(1, Math.round(k.T.oy - 0.6 * k.R) - cao + 1) + j; // chừa mép ô
      // cùng mã phần với mái tóc để không có nét mực ngăn đôi (có nét ấy thì thành vành mũ); chỗ đã là tóc thì giữ nguyên
      if (c === "h" && k.L.at(x, y) === HAIR) return;
      k.L.put(x, y, { h: HAIR, s: SUB, g: GOLD }[c], c === "h" ? 1 : i % 6 < 3 ? 0 : 1, dir === "up" ? 23 : 24, d); // prettier-ignore
    }),
  );
  // lửa bén xuống ngọn tóc hai bên
  if (dir === "up") for (const u of [-0.7, -0.3, 0.1, 0.5]) for (const y of [0, 1, 2]) cham(k, u, 0.62, y === 2 ? GOLD : SUB, u < 0 ? 0 : 1, d, 0, y - (u === -0.3 ? 1 : 0)); // prettier-ignore
  else for (const u of dir === "down" ? [-0.98, 0.9] : [-0.9, -0.55]) for (const y of [0, 1, 2]) cham(k, u, 0.42, y === 2 ? GOLD : SUB, u < 0 ? 0 : 1, d, 0, y); // prettier-ignore
}
/** Búi tròn nằm giữa vòng vàng dựng đứng, đỉnh vòng nạm ngọc màu dây; `co` = bề ngang thu lại khi nhìn nghiêng. */
function kimLuan(k, u, co, d) {
  k.bau(u, -1.12, 0.46 * co, 0.4, d);
  const r = k.R * 0.76;
  const n = Math.ceil(r) + 1;
  for (let j = -n; j <= n; j++)
    for (let i = -n; i < n; i++) {
      const e = Math.hypot((i + 0.5) / co, j);
      if (e <= r && e > r - 2.1) cham(k, u, -1.22, GOLD, i + j < 0 ? 0 : 1, d + (j > 0 ? -1 : 1), i, j); // prettier-ignore
    }
  for (const i of [-1, 0]) for (const j of [0, 1]) cham(k, u, -1.22, SUB, i + j < 0 ? 0 : 1, d + 2, i, j - Math.floor(r)); // prettier-ignore
}
/** Vòng hoa cong theo vành đầu, năm bông: chẵn màu dây, lẻ trắng. */
function vongHoa(k, d) {
  for (let g = -1.25; g <= 1.25; g += 0.08) cham(k, Math.sin(g) * 0.98, -0.42 - Math.cos(g) * 0.5, GRIP, 2, d, g < 0 ? 0 : -1, 0); // prettier-ignore
  [-1.2, -0.62, 0, 0.62, 1.2].forEach((g, n) => {
    const [u, v] = [Math.sin(g) * 0.98, -0.42 - Math.cos(g) * 0.5];
    const m = n % 2 ? WHITE : SUB;
    for (const [i, j, t] of [[-1, 0, 0], [1, 0, 1], [0, -1, 0], [0, 1, 1]]) cham(k, u, v, m, t, d + 1, i - (g > 0 ? 1 : 0), j); // prettier-ignore
    cham(k, u, v, GOLD, 0, d + 2, g > 0 ? -1 : 0, 0);
  });
}
/** Nơ bằng tóc: hai cánh tam giác bo mép lòng tối, nút thắt màu dây; `r` = nửa bề ngang theo bán kính đầu. */
function noToc(k, u, r, d) {
  const n = Math.round(k.R * r);
  for (let i = -n; i < n; i++) {
    const a = Math.abs(i + 0.5) / n;
    const h = k.R * (0.16 + 0.4 * Math.sin(Math.min(1, a * 1.12) * 1.9));
    for (let j = -Math.ceil(h); j <= h; j++) {
      const mep = Math.abs(j) > h - 1.2 || a > 0.82;
      const long = !mep && a > 0.4;
      cham(k, u, -1.32, HAIR, long ? 2 : j < 0 ? 0 : 1, d, i, j - Math.round(a * a * 1.5));
    }
  }
  for (const i of [-1, 0]) for (const j of [-1, 0, 1]) cham(k, u, -1.32, SUB, i < 0 && j < 1 ? 0 : 1, d + 1, i, j); // prettier-ignore
}
export const MA_TOC_LO_12 = Object.keys(TOC_LO_12).map(Number);

/** Khuôn mặt 63-66: cùng trường với `MAT_LO_3`. */
export const MAT_LO_12 = {
  63: {
    ten: "quai nón hào hiệp",
    cho: "nam",
    may: [[-2, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 2]],
    // râu quai nón sáng hơn tóc một bậc, phủ hàm, chừa miệng; ria hai bên miệng
    them(c) {
      for (let v = c.my - 1; v < c.my + 5; v++) {
        const w = c.nua(v);
        for (let x = Math.floor(c.ox - w); x <= c.ox + w; x++) {
          const a = Math.abs(x + 0.5 - c.ox);
          if (v < c.my ? a < 0.9 || (a > 2.6 && a < w - 1.6) : v === c.my && a < 1.6) continue;
          c.cham(x, v, HAIR, v < c.my ? 2 : du(x + v, 3) === 0 ? 0 : 1);
        }
      }
    },
  },
  64: {
    ten: "lè lưỡi trêu ghẹo",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: null,
    mo: "cuoi",
    moi: [[0, 0, 3], [1, 0, 3]], // prettier-ignore
    // lưỡi thè ra dưới miệng, hai má ửng
    them(c) {
      for (const x of c.giua) for (const j of [1, 2]) c.cham(x, c.my + j, LIP, j - 1);
      for (const [x, s] of c.trong) for (const i of [1, 2]) c.cham(x + s * i, c.day + 1, LIP, 0);
    },
  },
  65: {
    ten: "hàm mai côi",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // miệng ngậm cành hồng: bông bốn cánh nhuỵ vàng ở giữa, cuống chìa một bên
    them(c) {
      // ở khoé miệng thì tóc mai và mép mặt nuốt mất cánh, nên bông nằm ngay GIỮA miệng, xa hẳn hai mắt
      const a = Math.min(...c.giua) - (c.ngang ? 1 : 0);
      const len = c.day === 1 ? 1 : 0; // cỡ nhỏ cằm ngắn: bông nhích lên
      for (const [i, j, m, t] of [[0, -1, LIP, 0], [1, -1, LIP, 1], [-1, 0, LIP, 1], [0, 0, GOLD, 0], [1, 0, LIP, 0], [2, 0, LIP, 2], [0, 1, LIP, 2], [1, 1, LIP, 2]]) c.cham(a + i, c.my + j - len, m, t); // prettier-ignore
      // cuống chìa chếch xuống một bên; vắt ngang cả miệng thì thành ria
      for (const [i, j] of [
        [-2, 0],
        [-3, 1],
      ])
        c.cham(a + i, c.my + j + 1 - len, GRIP, 2);
    },
  },
  66: {
    ten: "lôi ấn",
    cho: "chung",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 1]],
    // tia sét vàng đánh dọc qua một mắt, mắt ấy loé sáng
    them(c) {
      const [x, s] = c.trong.at(-1);
      for (const [i, j, t] of [[2, -5, 0], [1, -4, 0], [0, -3, 0], [1, -2, 1], [1, -1, 1]]) c.cham(x + s * i, j, GOLD, t); // prettier-ignore
      // loé ở cột lòng trắng, chừa con ngươi
      if (!c.nham) c.cham(s > 0 ? x : x + s, 1, GOLD, 0);
      for (const [i, j, t] of [[1, 1, 0], [0, 2, 0], [1, 2, 1], [0, 3, 1]]) c.cham(x + s * i, c.day + j, GOLD, t); // prettier-ignore
    },
  },
};
export const MA_MAT_LO_12 = Object.keys(MAT_LO_12).map(Number);

/** Phụ kiện 47-50: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_12 = {
  // chuông vàng úp quanh người: thân chuông sau lưng hai đai đồng có núm, vành miệng loe vòng ra trước
  47: {
    ten: "Kim chung hộ thể",
    id: "acc_kim_chung",
    haiTang: true,
    ve({ L, S, J, k, hong, phat, khoetThan, tang }) {
      const cx = Math.max(S.W / 2 - 1, Math.min(S.W / 2 + 1, hong.x));
      const [y0, y1] = [3, S.ground - 4];
      const W = S.W / 2 - 3.5;
      const mat = (x, y) => !tang && Math.hypot(x + 0.5 - J.headAnchor.x, y + 0.5 - J.headAnchor.y) < S.headR * 0.7; // prettier-ignore
      const nua = (t) => W * (0.26 + 0.54 * Math.sqrt(Math.min(1, t * 3.2)) + 0.2 * Math.max(0, (t - 0.7) / 0.3)); // prettier-ignore
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        const w = nua(t);
        const dai = Math.abs(t - 0.4) < 0.035 || Math.abs(t - 0.78) < 0.035;
        for (let x = Math.ceil(cx - w); x < cx + w; x++) {
          if (mat(x, y)) continue;
          const u = (x + 0.5 - cx) / w;
          // núm chuông hai hàng giữa hai đai
          const num = t > 0.5 && t < 0.7 && du(Math.round((y - y0) / k), 5) < 2 && du(Math.round(x - cx), 6) < 2; // prettier-ignore
          L.put(x, y, dai ? SUB : num ? GOLD : MAIN, dai ? (u < 0 ? 1 : 2) : num ? 0 : u < -0.62 ? 0 : u < 0.3 ? 1 : 2, 71, 40); // prettier-ignore
        }
      }
      if (!tang) khoetThan(0.4 * k);
      // vành miệng chuông vòng ra trước chân, tia sáng chạy theo nhịp
      for (let g = 0; g < 6.283; g += 0.04) {
        const [a, b] = [Math.cos(g), Math.sin(g)];
        const loe = Math.abs(a - phat / 2) < 0.16;
        for (const j of [0, 1]) L.put(Math.floor(cx + a * (W - 0.6)), Math.round(y1 - 1 + b * 2.2 * k) + j, loe ? WHITE : MAIN, j, tang && b > 0 ? 73 : 72, b > 0 ? 300 : 41); // prettier-ignore
      }
      return 0;
    },
  },
  // chín đuôi cáo xoè sau lưng, chót đuôi màu phụ
  48: {
    ten: "Cửu vĩ",
    id: "acc_cuu_vi",
    ve({ be, khep, L, k, hong, ngang, sau, phat, kep, khoetThan }) {
      const [x0, y0] = [hong.x - (ngang ? 2 * k : 0), hong.y - 1 * k];
      const d = sau ? 80 : 40;
      const goc = ngang ? [-0.15, -0.6, -1.05, -1.5, -1.95] : [0, -0.5, 0.5, -0.98, 0.98, -1.46, 1.46, -1.95, 1.95]; // prettier-ignore
      goc.forEach((g0, i) => {
        const g = g0 + phat * 0.03 * (i % 2 ? 1 : -1);
        const s = g > 0 ? 1 : -1;
        const dai = k * be(s) * khep(x0, s, 21 * k * be(s), 1.6 * k);
        const toi = (r, l) => kep({ x: x0 + Math.sin(g + l) * r * dai, y: y0 - Math.cos(g + l) * r * k, d: d + i * 0.3 }, 2.6 * k); // prettier-ignore
        const cong = Math.sign(g0 || 1) * 0.16;
        const [a, b, c] = [toi(9, cong), toi(16, cong * 0.4), toi(21, -cong)];
        L.capsule({ x: x0, y: y0, d: d + i * 0.3 }, a, 1.2 * k, 2.4 * k, MAIN, 71 + i);
        L.capsule(a, b, 2.4 * k, 2.6 * k, MAIN, 71 + i);
        L.capsule(b, c, 2.3 * k, 0.9 * k, SUB, 71 + i, 0.1);
      });
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // hai cành đào mọc chếch sau lưng, bông màu chính nhuỵ vàng, nụ màu phụ
  49: {
    ten: "Đào chi hộ thân",
    id: "acc_dao_chi",
    ve({ be, L, k, vai, ngang, sau, phat, kep, cham, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 3 * k : 0), vai.y + 9 * k];
      const d = sau ? 80 : 40;
      for (const s of ngang ? [-1] : [-1, 1]) {
        const c = (x, y) => kep({ x: x0 + s * x * k * (s > 0 ? be(1) : 1), y: y0 + (y + (x > 12 ? phat * 0.4 : 0)) * k, d }, 3.2 * k); // prettier-ignore
        const than = s < 0 ? [[0, 2], [7, -3], [12, -11], [15, -20]] : [[0, 2], [8, 0], [13, -7], [16, -14]]; // prettier-ignore
        for (let i = 0; i < 3; i++) L.capsule(c(...than[i]), c(...than[i + 1]), (1.7 - i * 0.3) * k, (1.4 - i * 0.3) * k, GRIP, 71); // prettier-ignore
        const nhanh = s < 0 ? [[7, -3], [15, -4]] : [[8, 0], [15, 5]]; // prettier-ignore
        L.capsule(c(...nhanh[0]), c(...nhanh[1]), 1 * k, 0.8 * k, GRIP, 71);
        const hoa = s < 0 ? [[15, -20], [11, -12], [16, -11], [15, -3]] : [[16, -14], [12, -6], [17, -5], [15, 5]]; // prettier-ignore
        hoa.forEach((h, i) => {
          const q = c(...h);
          const [x, y] = [Math.round(q.x), Math.round(q.y)];
          for (let j = -3; j <= 2; j++)
            for (let n = -3; n <= 2; n++) {
              const [e, f] = [Math.abs(j + 0.5), Math.abs(n + 0.5)];
              if (e + f > 3.5) continue;
              const giua = e < 1 && f < 1;
              L.put(x + n, y + j, giua ? (n < 0 ? GOLD : SUB) : MAIN, giua ? 0 : n + j < -1 ? 0 : 1, 72 + i, d + 2); // prettier-ignore
            }
        });
      }
      if (!sau) khoetThan(0.4 * k);
      // cánh hoa rơi bên ngoài thân
      const roi = kep({ x: x0 - 15 * k + phat, y: y0 + (9 + phat) * k }, 1);
      for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) cham(roi.x + i, roi.y + j, SUB, j, d + 3); // prettier-ignore
      return sau ? 60 : 260;
    },
  },
  // quả hồ lô lớn đeo chéo lưng, thắt dây màu phụ, nút vàng
  50: {
    ten: "Đại hồ lô",
    id: "acc_dai_ho_lo",
    ve({ L, S, k, vai, ngang, sau, phat, kep, khoetThan }) {
      const d = sau ? 80 : 40;
      const s = ngang ? 0.35 : 1;
      const lac = phat * 0.4;
      // sát mép phải thì cả quả dịch vào lưng, giữ dáng thắt eo và cái nút
      const [x0, y0] = [Math.min(vai.x - (ngang ? 6 * k : 0), S.W - 3 - (14.5 * s + lac + 1.8) * k), vai.y + 7 * k]; // prettier-ignore
      const c = (x, y, r) => kep({ x: x0 + (x * s + lac) * k, y: y0 + y * k, d }, r * k);
      const [duoi, tren, mieng, nut] = [c(-7, 8, 8.2), c(8, -8, 5.6), c(12.5, -13.5, 2), c(14.5, -16, 1.8)]; // prettier-ignore
      L.capsule(duoi, tren, 3.4 * k, 3 * k, MAIN, 71);
      L.capsule(duoi, duoi, 8.2 * k, 8.2 * k, MAIN, 71);
      L.capsule(tren, tren, 5.6 * k, 5.6 * k, MAIN, 71, 0.1);
      L.capsule(tren, mieng, 2 * k, 1.7 * k, MAIN, 71);
      L.capsule(nut, nut, 1.8 * k, 1.8 * k, GOLD, 73, 1);
      // dây thắt eo hồ lô
      const eo = { x: duoi.x + (tren.x - duoi.x) * 0.62, y: duoi.y + (tren.y - duoi.y) * 0.62, d: d + 9 }; // prettier-ignore
      const [a, b] = [{ ...eo, x: eo.x - 3 * k, y: eo.y - 3 * k }, { ...eo, x: eo.x + 3 * k, y: eo.y + 3 * k }]; // prettier-ignore
      L.capsule(a, b, 1.3 * k, 1.3 * k, SUB, 74);
      // vệt sáng men gốm ở bầu dưới
      for (let g = 2.6; g < 4.1; g += 0.1) L.put(Math.round(duoi.x + Math.cos(g) * 5.4 * k), Math.round(duoi.y + Math.sin(g) * 5.4 * k), WHITE, 0, 71, d + 20); // prettier-ignore
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_12_MAU = {
  47: [0xf0bc48, 0xb87828],
  48: [0xf4ece4, 0xe87848],
  49: [0xf49cb8, 0xf8c8d8],
  50: [0xc87838, 0xc83c34],
};
export const MA_PHU_KIEN_12 = Object.keys(PHU_KIEN_12);

/** Ngoại hình vũ khí 52-55: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_12 = {
  // đuốc: cán gỗ, chén vàng, ngọn lửa hai lớp
  52: {
    ten: "Thánh hoả cự",
    id: "ws_thanh_hoa",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.42) return a < 1.4 ? [GRIP, s < 0 ? 1 : 2] : null;
      if (v < 0.54) return a < 1.6 + (v - 0.42) * 14 ? [GOLD, s < 0 ? 0 : 1] : null;
      const p = (v - 0.54) / 0.46;
      // lửa lượn: chân phồng rồi vuốt nhọn, ngọn lệch một bên
      const e = Math.abs(s - Math.sin(p * 4.6) * 0.9);
      const w = 3.9 * (p < 0.4 ? 0.45 + p * 1.375 : ((1 - p) / 0.6) ** 0.85) + 0.5;
      if (e > w) return null;
      return p < 0.6 && e < w * 0.5 ? [SUB, p < 0.3 ? 0 : 1] : [MAIN, s < 0 ? 0 : 1]; // prettier-ignore
    },
  },
  // xẻng hành giả: cán dài kéo sau tay, đầu là vành trăng khuyết ngửa ra trước
  53: {
    ten: "Nguyệt nha sản",
    id: "ws_nguyet_nha",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    can: 5,
    hinh({ t, s, dai }) {
      const a = Math.abs(s);
      const e = Math.hypot(t - (dai - 1.4), s * 0.94);
      const trong = Math.hypot(t - (dai + 1), s);
      if (t < dai && e < 6.4 && trong > 4.5) return [MAIN, trong < 5.4 ? 0 : s < 0 ? 1 : 2];
      if (t > dai - 10.5 && t < dai - 7 && a < 2.4) return [GOLD, s < 0 ? 0 : 1];
      return t < dai - 6 && a < 1.4 ? [SUB, s < 0 ? 0 : 2] : null;
    },
  },
  // chiến kỳ: cán thẳng mũi giáo vàng, lá cờ đuôi nheo viền màu phụ bay một bên
  54: {
    ten: "Chiến kỳ",
    id: "ws_chien_ky",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    can: 3,
    hinh({ t, s, dai }) {
      const a = Math.abs(s);
      const mui = dai - t;
      if (mui < 4.2 && mui > 0) return a < Math.min(2.2, mui * 0.9) ? [GOLD, s < 0 ? 0 : 1] : null;
      if (mui <= 0) return null;
      if (a < 1.3) return [GRIP, s < 0 ? 1 : 2];
      const [y, x] = [mui - 5, s - 1.3];
      const rong = dai * 0.6;
      if (x < 0 || y < 0 || y > rong) return null;
      const g = Math.abs(y / rong - 0.5) * 2;
      const dai_co = 5.4 + g * 4.4;
      if (x > dai_co) return null;
      return y < 1 || y > rong - 1 || x > dai_co - 1.2 ? [SUB, 0] : Math.hypot(y - rong / 2, x - 2.6) < 1.5 ? [WHITE, 0] : [MAIN, du(x, 4) < 2 ? 0 : 1]; // prettier-ignore
    },
  },
  // gậy tinh tú: sao năm cánh nạm ngọc ở đầu, hai dải nơ
  55: {
    ten: "Tinh thần trượng",
    id: "ws_tinh_than",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const [a, b] = [t - (dai - 6.2), s];
      const e = Math.hypot(a, b);
      if (e < 1.5) return [SUB, 0];
      const g = Math.abs(du(Math.atan2(b, a) / ((2 * Math.PI) / 5) + 0.5, 1) - 0.5) * 2;
      if (e < 6.6 - 3.9 * Math.min(1, g * 1.25)) return [MAIN, b < 0 ? 0 : 1];
      if (a < -3 && a > -7.5 && Math.abs(Math.abs(b) - (-a - 2.4) * 0.8) < 0.9) return [SUB, b < 0 ? 0 : 1]; // prettier-ignore
      return a < 0 && Math.abs(b) < 1.3 ? [WHITE, b < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_12_MAU = {
  52: [0xe85828, 0xf8c040],
  53: [0xb8c8d8, 0x7c4c34],
  54: [0xc83430, 0xf0c050],
  55: [0xf8d458, 0xe870a8],
};
export const MA_KIEM_LO_12 = Object.keys(KIEM_LO_12);
