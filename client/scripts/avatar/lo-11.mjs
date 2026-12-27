// Lô ngoại hình mười một (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 61-64, mặt 59-62, phụ kiện 43-46, ngoại hình vũ khí 48-51. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-10.mjs`; món nào người dùng tick thì mới nối vào gói.
import { dangNam } from "./ben-mon.mjs";
import { hai } from "./dau-moi.mjs";
import { RAMP } from "./layers.mjs";
import { cham } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP, SKIN } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_11 = {
  // búi nhỏ đội quan vàng, hai lông trĩ dài khoang màu dây vút lên rồi rủ cong hai bên
  61: {
    ten: "trĩ linh quan",
    cho: "nam",
    dai: 1.6,
    rong: 0.85,
    mai: "vuot",
    mai_ben: 0.9,
    bui: null,
    sau(k, dir) {
      // nhìn thẳng lông nằm SAU đầu, nếu không góc chéo lông bên xa che mắt
      if (dir !== "right") hai((s) => triLinh(k, s, 0, 2));
      if (dir === "up") quanNho(k, 0, 3);
    },
    truoc(k, dir) {
      if (dir !== "down") {
        triLinh(k, -1, 0, 2);
        triLinh(k, -0.62, 0.1, 1.8);
      }
      quanNho(k, dir === "down" ? 0 : -0.25, 3);
    },
  },
  // búi hai bầu chồng nhau như quả hồ lô, dây màu thắt eo, cuống vàng
  62: {
    ten: "hồ lô kế",
    cho: "nam",
    dai: 0.9,
    rong: 0.7,
    mai: "lech",
    mai_ben: 0.9,
    bui: null,
    sau(k, dir) {
      if (dir === "up") hoLo(k, 0, 2);
    },
    truoc(k, dir) {
      hoLo(k, dir === "down" ? 0 : -0.3, 3);
    },
  },
  // tóc vấn thành hai tai mèo nhọn, lòng tai màu dây, chuông vàng ở chân tai
  63: {
    ten: "miêu nhĩ kế",
    cho: "nu",
    dai: 1.3,
    rong: 1.05,
    mai: "thua",
    mai_ben: 1.2,
    bui: null,
    sau(k, dir) {
      if (dir === "up") hai((s) => taiMeo(k, s * 0.66, s, 2, false));
    },
    truoc(k, dir) {
      if (dir === "down") hai((s) => taiMeo(k, s * 0.66, s, 3, true));
      else taiMeo(k, -0.15, 1, 3, true);
    },
  },
  // quạt xếp xoè cài sau đầu, nan vàng, viền sáng; tóc dài thả lưng
  64: {
    ten: "chiết phiến trâm",
    cho: "nu",
    dai: 2.2,
    rong: 0.95,
    mai: "ngoi",
    mai_ben: 1.5,
    bui: null,
    sau(k, dir) {
      quatXep(k, dir === "right" ? -0.55 : 0, dir === "right" ? 0.62 : 1, dir === "up" ? 2 : 1);
    },
  },
};
/** Lông trĩ phía `s` (|s| < 1 = lông bên xa, thu ngắn), gốc lệch `u0`: khoang sáng tối xen kẽ, chót vàng. */
function triLinh(k, s, u0, d) {
  const p = [[0.2, -1.25, 0.24], [0.62, -1.7, 0.3], [1.1, -1.66, 0.34], [1.3, -1.1, 0.34], [1.36, -0.35, 0.32], [1.3, 0.35, 0.24]]; // prettier-ignore
  const m = p.map(([u, v, r]) => [s * u - u0, v, r]);
  k.lon(m, d, { ramp: SUB, tet: true });
  k.lon(m.slice(-2).map(([u, v, r]) => [u, v + 0.35, r]), d + 0.1, { ramp: GOLD }); // prettier-ignore
}
/** Búi con đội quan vàng ba chấu, ngọc màu dây giữa quan. */
function quanNho(k, u, d) {
  k.bau(u, -1.12, 0.44, 0.4, d);
  const n = Math.round(k.R * 0.46);
  for (let i = -n; i < n; i++) {
    const chau = i === -n || i === n - 1 || i === -1 || i === 0;
    for (let j = chau ? -2 : 0; j < 2; j++) cham(k, u, -1.08, GOLD, i < 0 ? 0 : 1, d + 1, i, j);
  }
  for (const i of [-1, 0]) cham(k, u, -1.08, SUB, i + 1, d + 2, i, 0);
}
/** Búi hồ lô ở cột `u`: bầu dưới to, bầu trên nhỏ, dây thắt eo, cuống vàng. */
function hoLo(k, u, d) {
  k.bau(u, -1.02, 0.76, 0.46, d);
  k.bau(u, -1.62, 0.52, 0.34, d + 0.1);
  const n = Math.round(k.R * 0.4);
  for (let i = -n; i < n; i++) cham(k, u, -1.36, SUB, i < 0 ? 0 : 1, d + 1, i, 0);
  // hai đầu dây buông một bên
  for (const [i, j] of [[0, 1], [0, 2], [1, 1], [1, 2], [1, 3]]) cham(k, u, -1.36, SUB, i, d + 1, n - 1 + i, j); // prettier-ignore
  for (const [i, j] of [[-1, 0], [0, 0], [0, -1], [1, -1]]) cham(k, u, -1.9, GOLD, i < 0 ? 0 : 1, d + 1, i, j); // prettier-ignore
}
/** Tai mèo tâm cột `u`, chóp ngả về phía `s`; `long` = thấy lòng tai (nhìn từ trước). */
function taiMeo(k, u, s, d, long) {
  const h = Math.round(k.R * 1.15);
  const n = Math.round(k.R * 0.56);
  for (let j = 0; j < h; j++) {
    const w = n * (1 - j / h) + 0.4;
    if (w < 1.1) break; // chóp một điểm bị viền mực kéo thành sợi râu
    const lech = (s * j * n * 0.45) / h;
    for (let i = -n - 2; i <= n + 2; i++) {
      const e = i + 0.5 - lech;
      if (Math.abs(e) > w) continue;
      const trong = long && Math.abs(e) < w - 1.5 && j > 0;
      cham(k, u, -0.7, trong ? SUB : HAIR, trong ? (e < 0 ? 0 : 1) : e < 0 ? 0 : e > w * 0.5 ? 2 : 1, d, i, -j); // prettier-ignore
    }
  }
  for (const [i, j, t] of [[-1, 0, 0], [0, 0, 1], [-1, 1, 1], [0, 1, 2]]) cham(k, u, -0.66, GOLD, t, d + 1, i + s, j); // prettier-ignore
}
/** Quạt xếp xoè nửa vòng quanh (u, -0.7); `co` = bề ngang thu lại (nhìn nghiêng). */
function quatXep(k, u, co, d) {
  const r = k.R * 1.24;
  const n = Math.ceil(r);
  for (let j = 0; j <= n; j++)
    for (let i = -n; i < n; i++) {
      const [a, b] = [(i + 0.5) / co, j + 0.5];
      const e = Math.hypot(a, b);
      const g = Math.atan2(a, b);
      if (e > r || Math.abs(g) > 1.35) continue;
      const nan = du(g + 3.3, 0.6) < 0.16 && e > 2;
      const vien = e > r - 1.3;
      cham(k, u, -0.7, nan || vien ? GOLD : SUB, vien ? 0 : nan ? 1 : g < 0 ? 0 : 1, d, i, -j);
    }
}
export const MA_TOC_LO_11 = Object.keys(TOC_LO_11).map(Number);

/** Khuôn mặt 59-62: cùng trường với `MAT_LO_3`. */
export const MAT_LO_11 = {
  59: {
    ten: "hổ văn",
    cho: "chung",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 1]],
    // hai vệt phấn vàng kẹp một vằn sẫm ở mỗi má (vằn sẫm không thôi thì chìm vào tóc), vằn trán, chóp mũi hồng
    them(c) {
      for (const x of c.giua) {
        for (const y of [-4, -3, -2]) c.cham(x, y, y === -3 ? GOLD : HAIR, y === -3 ? 1 : 3);
        c.cham(x, c.my - 2, LIP, 1);
      }
      for (const [x, s] of c.trong)
        for (const [i, j, r, t] of [[0, 1, GOLD, 1], [1, 1, GOLD, 1], [2, 1, GOLD, 1], [0, 2, HAIR, 3], [1, 2, HAIR, 3], [2, 2, HAIR, 3], [1, 3, GOLD, 1], [2, 3, GOLD, 1]]) c.cham(x + s * i, c.day + j, r, t); // prettier-ignore
    },
  },
  60: {
    ten: "tinh mâu",
    cho: "nu",
    may: [null, [-3, 1], [-3, 2]], // prettier-ignore
    duoi: -1,
    mo: 2,
    mi_day: true,
    moi: [[0, 0, 1]],
    // con ngươi có sao vàng, một ngôi sao nhỏ dưới đuôi mắt
    them(c) {
      // góc chéo: mắt xa chỉ có một cột, sao một điểm để còn thấy con ngươi
      if (!c.nham)
        for (const [x, s] of c.trong)
          for (const y of c.cheo && s > 0 ? [1] : [0, 1]) c.cham(x, y, GOLD, y ? 0 : 1);
      const [x, s] = c.trong.at(-1);
      for (const [i, j, t] of [[1, 1, 1], [0, 2, 1], [1, 2, 0], [2, 2, 1], [1, 3, 2]]) c.cham(x + s * i, c.day + j, GOLD, t); // prettier-ignore
    },
  },
  61: {
    ten: "phồng má hờn dỗi",
    cho: "nu",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 3]],
    // hai má phồng đỏ, dấu giận đỏ bên trán
    them(c) {
      for (const [x, s] of c.trong) for (const i of [0, 1, 2]) for (const j of [1, 2]) c.cham(x + s * i, c.day + j, LIP, i === 1 && j === 1 ? 1 : 0); // prettier-ignore
      const [x, s] = c.trong.at(-1);
      for (const [i, j] of [[0, -4], [2, -4], [1, -3], [1, -5]]) c.cham(x + s * i, j, LIP, 2); // prettier-ignore
    },
  },
  62: {
    ten: "băng mũi nghịch ngợm",
    cho: "chung",
    may: [[-2, 3], [-3, 3], [-3, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2], [1, -1, 2]], // prettier-ignore
    // miếng băng dán ngang mũi, giữa có miếng gạc vàng, hai vết xước một bên má
    them(c) {
      const [a, b] = [Math.min(...c.giua), Math.max(...c.giua)];
      for (let x = a - 1; x <= b + 1; x++) {
        const gac = x === a || x === b;
        c.cham(x, c.day + 1, gac ? GOLD : WHITE, 0);
      }
      const [x, s] = c.trong.at(-1);
      for (const [i, j] of [[1, 1], [2, 2], [2, 1], [3, 2]]) c.cham(x + s * i, c.day + j, SKIN, 3); // prettier-ignore
    },
  },
};
export const MA_MAT_LO_11 = Object.keys(MAT_LO_11).map(Number);

/** Đóng hình ký tự ở (x, y). */
const dong = (cham, S, hang, B, x, y, d) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      const [X, Y] = [Math.round(x) + i, Math.round(y) + j];
      if (B[c] && X > 0 && X < S.W - 1 && Y > 0 && Y < S.H - 1) cham(X, Y, ...B[c], d);
    }),
  );
const lat = (hang) => hang.map((h) => [...h].reverse().join(""));

/** Phụ kiện 43-46: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_11 = {
  // sáu trống sấm nối vòng vàng sau lưng, mặt trống sáng lần lượt
  43: {
    ten: "Lôi cổ hoàn",
    id: "acc_loi_co",
    ve({ be, L, k, vai, ngang, sau, phat, kep, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 5 * k : 0), vai.y + 1 * k];
      const d = sau ? 80 : 40;
      const co = ngang ? 0.55 : 1;
      const cho = (g) => kep({ x: x0 + Math.sin(g) * 17 * k * co * (g > 0 ? be(1) : 1), y: y0 - Math.cos(g) * 15 * k }, 3.6 * k); // prettier-ignore
      const goc = [-2.15, -1.45, -0.78, 0.78, 1.45, 2.15];
      for (let i = 0; i + 1 < goc.length; i++)
        if (i !== 2) {
          const [a, b] = [cho(goc[i]), cho(goc[i + 1])];
          L.capsule({ ...a, d }, { ...b, d }, 1 * k, 1 * k, GOLD, 70);
        }
      const sang = Math.round(Math.abs(phat) / k + 1) % 3;
      goc.forEach((g, i) => {
        const { x, y } = cho(g);
        const r = 4 * k;
        for (let Y = Math.floor(y - r); Y <= y + r; Y++)
          for (let X = Math.floor(x - r); X <= x + r; X++) {
            const [a, b] = [X + 0.5 - x, Y + 0.5 - y];
            const e = Math.hypot(a, b);
            if (e > r) continue;
            const [m, t] = e > r - 1.4 ? [MAIN, a + b < 0 ? 0 : 1] : e < 1.3 * k ? [SUB, 0] : [WHITE, i % 3 === sang ? 0 : 1]; // prettier-ignore
            L.put(X, Y, m, t, 71 + i, d + 1);
          }
      });
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // hai cá chép bơi vòng quanh người trên dải nước, một con trước một con sau
  44: {
    ten: "Song ngư hộ thể",
    id: "acc_song_ngu",
    ve({ L, S, J, k, hong, ngang, phat, cham, khoetThan }) {
      const CA = ["....kkkkk....", "kk.kommoookk.", "kokoommooeook", ".koooomoooook", "kokooommooook", "kk.kowwowwkk.", "....kkkkk...."]; // prettier-ignore
      const B = { m: [WHITE, 0], w: [WHITE, 1], o: [MAIN, 1], e: [GRIP, 3], k: [MAIN, 3] }; // prettier-ignore
      const nam = dangNam(J, hong, k);
      const rx = Math.min(17 * k, S.W / 2 - 3);
      const cx = Math.max(rx + 2, Math.min(S.W - rx - 2, hong.x));
      const cy = Math.min(hong.y + 5 * k, S.ground - 9 * k);
      // dải nước: nửa sau khuất thân, nửa trước chỉ còn hai đầu cho khỏi che áo
      for (let g = 0; g < 6.283; g += 0.05) {
        const [a, b] = [Math.cos(g), Math.sin(g)];
        if (b > 0 && Math.abs(a) < 0.5) continue;
        for (const j of [0, 1]) L.put(Math.floor(cx + a * rx), Math.floor(cy + b * 6 * k) + j, SUB, j, 71, b > 0 ? 300 : 40); // prettier-ignore
      }
      khoetThan(0.4 * k);
      // ngã nằm xuống thì cá né khuôn mặt
      const ve = (x, y, ...m) => Math.hypot(x + 0.5 - J.headAnchor.x, y + 0.5 - J.headAnchor.y) > S.headR + 1 && cham(x, y, ...m); // prettier-ignore
      const troi = phat * 0.8;
      const x1 = cx - rx + 1 + troi;
      dong(ve, S, CA, B, x1, cy + 1 * k, 310);
      // con sau lưng quay ngược lại, bơi cao hơn
      const y2 = cy - (nam ? 4 : 11) * k;
      dong(ve, S, lat(CA), B, cx + rx - 13 - troi, y2, ngang ? 60 : 305);
      return 0;
    },
  },
  // cuộn thiên thư mở ngang sau lưng, hai trục cuốn chìa hai bên, dòng mực đứt quãng
  45: {
    ten: "Thiên thư triển quyển",
    id: "acc_thien_thu",
    ve({ be, L, S, k, vai, ngang, sau, phat, khoetThan }) {
      const d = sau ? 80 : 40;
      const nua = ngang ? 11 * k : 18 * k;
      const x0 = vai.x - (ngang ? 6 * k : 0);
      const [xa, xb] = [Math.max(4, x0 - nua), Math.min(S.W - 5, x0 + nua * be(1))];
      const cao = 13 * k;
      const giua = (xa + xb) / 2;
      // tờ giấy võng nhẹ giữa hai trục, phập phồng theo nhịp
      const dinh = (x) => Math.min(S.ground - cao - 4, vai.y + 2 * k + (1 - Math.abs((x - giua) / (xb - xa)) * 2) * (2 * k + phat * 0.5)); // prettier-ignore
      for (let x = Math.ceil(xa); x <= xb; x++)
        for (let j = 0; j <= cao; j++) {
          const mep = j < 1.5 || j > cao - 1.5;
          const cot = Math.abs(Math.round(x - giua));
          // cột mực: nét đứt quãng, không phải chữ
          const muc = !mep && cot % 3 === 1 && j > 2.5 && j < cao - 2.5 && du(j * 2 + cot, 5) > 1;
          L.put(x, Math.round(dinh(x)) + j, mep ? SUB : muc ? GRIP : MAIN, mep ? 1 : muc ? 3 : x < giua ? 0 : 1, 71, d); // prettier-ignore
        }
      for (const x of [xa, xb]) {
        const y = dinh(x);
        L.capsule({ x, y: y - 1, d: d + 1 }, { x, y: y + cao + 1, d: d + 1 }, 1.8 * k, 1.8 * k, SUB, 74); // prettier-ignore
        for (const Y of [y - 2.4 * k, y + cao + 2.4 * k]) L.capsule({ x, y: Y, d: d + 2 }, { x, y: Y, d: d + 2 }, 1.4 * k, 1.4 * k, GOLD, 75); // prettier-ignore
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // sáu cánh tay vàng xoè sau lưng, cổ tay đeo vòng, bàn tay mở
  46: {
    ten: "Thiên thủ pháp tướng",
    id: "acc_thien_thu_phap",
    ve({ be, L, k, vai, ngang, sau, phat, kep, khoetThan }) {
      const [x0, y0] = [vai.x - (ngang ? 3 * k : 0), vai.y + 4 * k];
      const d = sau ? 80 : 40;
      const goc = ngang ? [-0.5, -1.15, -1.8] : [-0.72, -1.3, -1.9, 0.72, 1.3, 1.9];
      goc.forEach((g0, i) => {
        const g = g0 + Math.sign(g0) * phat * 0.05;
        const s = Math.sign(g);
        const dai = k * (g > 0 ? be(1) : 1);
        const toi = (r, lech) => ({ x: x0 + Math.sin(g + lech) * r * dai, y: y0 - Math.cos(g + lech) * r * dai, d: d + i * 0.1 }); // prettier-ignore
        // khuỷu gập xuống rồi cẳng tay vểnh lên
        const khuyu = kep(toi(10, s * 0.32), 1.8 * k);
        const tay = kep(toi(18, -s * 0.08), 2.6 * k);
        L.capsule({ x: x0, y: y0, d }, khuyu, 1.7 * k, 1.8 * k, MAIN, 71 + i);
        L.capsule(khuyu, tay, 1.7 * k, 1.4 * k, MAIN, 71 + i);
        L.capsule(tay, tay, 2.5 * k, 2.5 * k, MAIN, 71 + i, 0.2);
        const co = { x: khuyu.x + (tay.x - khuyu.x) * 0.62, y: khuyu.y + (tay.y - khuyu.y) * 0.62, d: tay.d + 0.3 }; // prettier-ignore
        L.capsule(co, co, 1.8 * k, 1.8 * k, SUB, 71 + i);
      });
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_11_MAU = {
  43: [0xc83c30, 0x3c6cd0],
  44: [0xf07030, 0x70c0e8],
  45: [0xf4e8c8, 0xa84838],
  46: [0xf0c458, 0xd05040],
};
export const MA_PHU_KIEN_11 = Object.keys(PHU_KIEN_11);

/** Ngoại hình vũ khí 48-51: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_11 = {
  // chổi tre: cán dài, đai buộc màu phụ, chùm nan xoè mép so le
  48: {
    ten: "Tảo trần trửu",
    id: "ws_tao_tran",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    can: 4,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.42) return a < 1.4 ? [MAIN, s < 0 ? 0 : 2] : null;
      if (v < 0.53) return a < 2.4 ? [SUB, s < 0 ? 0 : 1] : null;
      const p = (v - 0.53) / 0.47;
      if (a > 2.2 + p * 3.4 || (p > 0.78 && a < 3.6 && du(Math.floor(s), 3) === 1)) return null;
      return [GOLD, du(Math.floor(s), 2) ? 2 : s < 0 ? 0 : 1];
    },
  },
  // chong chóng giấy bốn cánh hai màu, trục vàng
  49: {
    ten: "Phong xa luân",
    id: "ws_phong_xa",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const [a, b] = [t - (dai - 5.6), s];
      const e = Math.hypot(a, b);
      if (e < 1.3) return [GOLD, 0];
      const g = du(Math.atan2(b, a) / (Math.PI / 2), 1);
      const n = Math.floor(du(Math.atan2(b, a) / (Math.PI / 2), 4));
      // mỗi cánh một mép thẳng, một mép vát nên trông như đang quay
      if (e < 6.3 * (1 - g * 0.72)) return [n % 2 ? SUB : MAIN, g < 0.3 ? 0 : 1];
      return a < 0 && Math.abs(s) < 1.2 ? [GRIP, s < 0 ? 1 : 2] : null;
    },
  },
  // mái chèo: cán gỗ, bản dẹt bầu dài, chót sơn màu phụ
  50: {
    ten: "Độ giang tương",
    id: "ws_do_giang",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    can: 4,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v < 0.24) return a < 1.4 ? [MAIN, s < 0 ? 0 : 2] : null;
      const p = (v - 0.24) / 0.76;
      const w =
        3 * Math.min(1, 0.45 + p * 1.6) * Math.min(1, Math.sqrt(Math.max(0, (1.02 - p) * 5)));
      if (a > w) return null;
      if (p > 0.6 && p < 0.74) return [WHITE, s < 0 ? 0 : 1];
      return p >= 0.74 ? [SUB, s < 0 ? 0 : 1] : a < 0.6 ? [MAIN, 2] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // chìa khoá lớn: vòng cầm rỗng nạm ngọc, thân vàng, hai răng một bên mũi
  51: {
    ten: "Kim thược khai quan",
    id: "ws_kim_thuoc",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const a = Math.abs(s);
      const e = Math.hypot(t - 4, s);
      if (e < 3.9) return e < 1.5 ? [SUB, s < 0 ? 0 : 1] : e < 2.3 ? null : [MAIN, s < 0 ? 0 : 1];
      if (s > 0 && s < 5.4 && ((t > dai - 2.6 && t < dai) || (t > dai - 7 && t < dai - 4.4))) return [MAIN, t > dai - 2 || s > 4.4 ? 1 : 0]; // prettier-ignore
      return t > 3 && t < dai && a < 1.4 ? [MAIN, s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_11_MAU = {
  48: [0x9c6c3c, 0xc83c34],
  49: [0xe84c50, 0x48a8d8],
  50: [0xa87848, 0x2c8c84],
  51: [0xf0bc48, 0x40b8a0],
};
export const MA_KIEM_LO_11 = Object.keys(KIEM_LO_11);
