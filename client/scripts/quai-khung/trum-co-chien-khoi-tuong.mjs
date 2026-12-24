// Cổ Chiến Khôi Tướng (T-15), 88x109: TRÙM nhỏ Kiếm Trạch, khôi lỗi đội trưởng thời Đoạn Thiên. Giáp thép bạc cũ to bản, vai gai, mũ trụ cắm chùm LÔNG ĐỎ đã bạc, áo choàng đỏ rách, mắt và lõi ngực đỏ lửa, khiên tháp, đại đao dài gần bằng người.
// Đánh: vung đại đao qua đầu bổ xuống nứt đất (Cổ Chiến Trảm). Động tác riêng: LIÊN QUÂN TRẬN, cắm đao xuống đất, ba bóng lính xưa hiện sau lưng rồi cùng xông lên phía trước.
import { bam, tong, tron } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { giapVai, matLua, soDoNga, veVuKhi } from "./giap.mjs";
import { gai } from "./trum-thu.mjs";
import { theMoi, veDai, veNguoi } from "./xuong-nguoi.mjs";
import { haiChan, haiTay, tuTheVien, xuongVien } from "./xuong-vien.mjs";

const W = 88;
const H = 109;
const DAT = 97;
const THEP = [0x16181e, 0x2c3038, 0x484e58, 0x6c747e, 0x98a0a8, 0xc4ccd0, 0xf0f4f4];
const DO = [0x2c0a10, 0x541418, 0x8c2424, 0xb84038, 0xd86c58, 0xf0a890];
const LUA = [0x8c2408, 0xf06428, 0xffb060, 0xfff4d0];
const SAT = [0x4c545e, 0x8c969e, 0xc8d2d6, 0xffffff];
const NGA = [0, 0, 4, 9, 11, 11]; // dời ra trước khi ngã ngửa

const SO_DO = {
  rong: W,
  dat: DAT,
  hong: [33, 68],
  than: 1.52,
  dai: 21,
  co: [13, 0],
  dui: [13.4, 14.4],
  tay: [12.6, 12.4],
  chanX: [27, 41],
  tayV: [
    [15, 15],
    [23, 11],
  ],
  r: { hong: 10, bung: 10.4, vai: 12.6, so: 8.8, tay: 4.8, chan: 5.8 },
  saiDi: 14,
  saiChay: 20,
  truDi: 0.64,
  truChay: 0.46,
  nhac: 5,
  ngua: true,
  dong: {
    // máy: không phập phồng ngực, chỉ rung đầu và lõi sáng lên
    tho: (k) => ({
      tho: 0,
      y: [0, 0.6, 1, 0.6][k],
      than: 0,
      dau: [0, 0, 0.07, 0.07][k],
      mat: 1,
      vk: -1.32,
    }),
    di: (k, t) => ({
      tay: haiTay([15 + 2 * Math.cos(t * 2 * Math.PI), 15], [23, 11]),
      vk: -1.32 + 0.07 * Math.cos(t * 2 * Math.PI),
      dau: 0,
    }),
    chay: (k, t) => ({
      than: -0.2,
      tay: haiTay([6 + 3 * Math.cos(t * 2 * Math.PI), 15], [24, 7]),
      vk: -2.5,
    }),
    // bảng chết chung; khung chạm đất nhấc gối và người lên cho giáp dày không lún
    chet: (k) => {
      const p = tuTheVien("chet", k, { ...SO_DO, dong: {} });
      if (k === 3) {
        p.y -= 2;
        p.chan = haiChan([34, 22], [8, 5]); // chân duỗi, gối không chúc xuống
      }
      return p;
    },
    // thủ khiên -> vung đao ra sau -> qua đầu -> bổ xuống -> ghì, đất nứt -> thu
    danh: (k) =>
      [
        { x: -1, y: 2, tay: haiTay([12, 12], [24, 9]), vk: -1.25 },
        {
          x: -3,
          y: 4,
          than: 0.12,
          chan: haiChan([-5, 3]),
          tay: haiTay([3, -4], [22, 8]),
          vk: -2.3,
        },
        {
          x: -4,
          y: 1,
          than: 0.04,
          chan: haiChan([-6, 7]),
          tay: haiTay([10, -9], [14, 14]),
          vk: -0.95,
        },
        {
          x: -6,
          y: 6,
          than: -0.34,
          dau: 0.06,
          chan: haiChan([-8, 12]),
          tay: haiTay([15, 8], [-2, 17]),
          vk: 0.72,
          tam: 36,
          no: 1,
        },
        {
          x: -6,
          y: 7,
          than: -0.38,
          dau: 0.02,
          chan: haiChan([-8, 12]),
          tay: haiTay([14, 11], [0, 17]),
          vk: 0.86,
          tam: 36,
          no: 2,
        },
        {
          x: -1.4,
          y: 2,
          than: -0.1,
          chan: haiChan([-2, 4]),
          tay: haiTay([13, 14], [20, 12]),
          vk: -0.8,
          tam: 40,
          no: 3,
        },
      ][k],
    // giơ đao -> cắm xuống -> bóng lính hiện -> hiện rõ -> xông lên -> tan
    rieng: (k) => {
      const cam = [0, 1, 1, 1, 1, 0][k];
      return {
        x: [0, -1, -1, -1, 0, 0][k],
        y: [0, 4, 5, 5, 4, 1][k],
        than: [0.06, -0.08, -0.1, 0, -0.14, 0][k],
        dau: [0, -0.1, -0.12, 0.14, 0, 0][k],
        chan: haiChan(cam ? [-5, 5] : [0, 0]),
        tay: [
          haiTay([14, -1], [18, 12]),
          haiTay([17, 8], [18, 12]),
          haiTay([17, 8], [18, 12]),
          haiTay([17, 8], [14, -12]),
          haiTay([17, 8], [25, -4]),
          haiTay([15, 14], [22, 11]),
        ][k],
        vk: cam ? 1.571 : [-1.22, 0, 0, 0, 0, -1.1][k],
        quan: k,
      };
    },
  },
};

/** Đại đao: cán bọc sắt, đốc đỏ, lưỡi to cong một lưỡi, sống dày. */
function daiDao(v, tay, goc, dat, truoc = 45) {
  veVuKhi(v, tay, goc, 15, truoc, 7, dat, (i, j) => {
    const q = truoc - i;
    if (i < 15)
      return Math.abs(j) < 1.4 ? (Math.round(i) % 5 === 0 ? DO[3] : THEP[j < 0 ? 3 : 1]) : null;
    if (i < 18) return Math.abs(j) < 4 ? (Math.abs(j) < 1.6 ? DO[4] : LUA[1]) : null;
    // lưỡi (phía j > 0) phình ở giữa, mũi vát
    const f = (i - 18) / (truoc - 18);
    const duoi = 1.8 + 4.4 * Math.sin(Math.PI * Math.min(1, 0.12 + f * 0.78));
    const tren = -2.2 + Math.max(0, 5 - q) * 0.9;
    if (j < tren || j > Math.min(duoi, q * 1.5)) return null;
    if (j > duoi - 1.1) return SAT[3];
    if (j > duoi - 2.4) return SAT[2];
    if (j < tren + 1) return SAT[0];
    return Math.abs(j - 0.4) < 0.5 && Math.round(i) % 9 < 5 ? DO[2] : SAT[1];
  });
}

/** Khiên tháp chữ nhật vát góc, huy hiệu tròn đỏ. */
function khien(v, [cx, cy], a, b, dat) {
  lop(
    v,
    (t) => {
      for (let y = Math.floor(cy - b); y <= cy + b; y++)
        for (let x = Math.floor(cx - a); x <= cx + a; x++) {
          const [u, w] = [(x - cx) / a, (y - cy) / b];
          if (Math.abs(u) + Math.abs(w) > 1.72 || x < 2 || x > W - 3 || y < 2 || y > dat) continue;
          const mep = Math.abs(u) > 0.78 || Math.abs(w) > 0.88 || Math.abs(u) + Math.abs(w) > 1.52;
          const r = Math.hypot((x - cx) * 1.15, y - cy);
          t.px(
            x,
            y,
            mep
              ? THEP[u + w < 0 ? 6 : 2]
              : r < 2.2
                ? LUA[2]
                : r < 5.4
                  ? DO[u + w < 0 ? 4 : 2]
                  : r < 6.4
                    ? THEP[1]
                    : tong(THEP, 0.62 - u * 0.16 - w * 0.24 - (Math.abs(u) < 0.12 ? 0.2 : 0)),
          );
        }
    },
    { dam: 0.6 },
  );
}

/** Bóng một người lính xưa cầm giáo, tâm chân `cx`; `ro` độ rõ, `lao` 0 đứng / 1 xông tới. Chỉ vẽ ở chỗ trống. */
function bongLinh(v, cx, ro, lao) {
  const y0 = DAT - 2;
  const cham = (a, b, c, d) => {
    const [m, n] = [Math.floor(a), Math.floor(b)];
    if (m > 1 && m < W - 2 && n > 1 && n <= DAT && !v.dac(m, n)) v.phu(m, n, c, d);
  };
  for (let b = 0; b < 52; b++) {
    const f = b / 52; // 0 chân -> 1 đỉnh mũ
    const nghieng = lao * f * 9;
    const r =
      f > 0.93 ? 1 : f > 0.74 ? 4.4 : f > 0.68 ? 2.6 : f > 0.3 ? 6.4 + (f - 0.3) * 4 : 5.4 - f * 2;
    const chan = f < 0.3;
    for (let a = -r; a <= r; a += 1) {
      if (chan && Math.abs(a) < 1.2 + (0.3 - f) * lao * 8) continue;
      const mat = f > 0.8 && f < 0.85 && a > 0;
      const mep = Math.abs(a) > r - 1.2;
      const mo = Math.min(1, f * 3.4 + 0.25); // chân tan vào khói
      cham(
        cx + a + nghieng,
        y0 - b,
        mat ? LUA[2] : mep ? LUA[1] : tron(DO[2], THEP[3], f),
        ro * mo * (mep ? 1 : 0.84),
      );
    }
  }
  // giáo: đứng thì dựng, xông thì hạ ngang
  const g = lerpGoc(-1.5, -0.12, lao);
  const o = [cx + 6 + lao * 5, y0 - 28];
  for (let l = -14; l < 30; l++) {
    const [a, b] = [o[0] + Math.cos(g) * l, o[1] + Math.sin(g) * l];
    cham(a, b, l > 24 ? LUA[3] : LUA[1], ro);
    cham(a, b + 1, l > 24 ? LUA[2] : DO[2], ro * 0.8);
  }
}
const lerpGoc = (a, b, t) => a + (b - a) * t;

const VE = {
  w: W,
  h: H,
  soDo: SO_DO,
  R: THEP,
  D: [0x101216, 0x1e2026, 0x363a42, 0x5a606a, 0x848c94],
  quan: [0x1e2026, 0x363a42, 0x585e68, 0x848c94, 0xb0b8bc],
  giay: THEP,
  vay: { toi: 0.16, r: [10.4, 5.4], gau: DO },
  cheMat: true,
  mat: LUA[2],
  vien: 0x08080c,
  mauThan(u, w, s) {
    // giáp ngực liền khối, ba nẹp ngang ở bụng, đai đỏ, một vết chém xéo cũ
    if (u < -9 && u > -13) return tong(DO, s * 0.9);
    if ([-1.4, -5, -8.4].some((q) => Math.abs(u - q) < 0.6)) return THEP[1];
    if (Math.abs(u * 0.6 + w - 1 - 4) < 0.6 && u > 0 && u < 12) return THEP[0];
    return tong(THEP, s * 0.92 + (u > 0 ? 0.06 : -0.04));
  },
  sauLung(v, x, k, id) {
    // áo choàng đỏ rách: bốn dải buông từ vai, phất theo nhịp
    const t = k / { tho: 4, di: 8, chay: 6, danh: 6, trung: 3, chet: 6, rieng: 6 }[id];
    const nam = id === "chet" && k > 2;
    const bay = { tho: 0.16, di: 0.34, chay: 0.95, danh: 0.4, trung: 0.3, chet: 0.2, rieng: 0.4 }[
      id
    ];
    const o = [x.vai[0] - 6, x.vai[1] - 2];
    for (const [i, l] of [15, 14, 16, 13].entries()) {
      const g = Math.PI / 2 + bay + (i - 1) * 0.13 + 0.09 * Math.sin((t + i * 0.2) * 2 * Math.PI);
      const L = nam ? l * 0.85 : l;
      veDai(
        v,
        [o[0] + 3 - i * 2.4, o[1]],
        [L, L, L * 0.8],
        g,
        g - 0.16 + bay * 0.3,
        [5.4, 2.4],
        i % 2 ? DO.slice(0, 4) : DO.slice(0, 5),
        DAT - 1,
        0.4,
      );
    }
  },
  trenThan(v, x, k, id) {
    // lõi lửa giữa ngực
    const tat = id === "chet" ? k : 0;
    const sang = id === "rieng" ? 1 : id === "tho" && k > 1 ? 0.6 : 0;
    const [cx, cy] = x.T(11, 5);
    for (let b = -6; b <= 6; b++)
      for (let a = -6; a <= 6; a++) {
        const l = Math.hypot(a, b);
        const [m, n] = [Math.floor(cx + a), Math.floor(cy + b)];
        if (!v.dac(m, n)) continue;
        if (l < 3.4)
          v.px(m, n, l > 2.6 ? THEP[0] : tat > 2 ? DO[0] : LUA[l < 1.2 ? 3 : l < 2 ? 2 : 1]);
        else if (l < 5 + sang && tat < 2) v.phu(m, n, LUA[1], 0.3 + sang * 0.3);
      }
    if (id !== "chet" || k < 3) {
      const [a, b] = x.chan[2].ban;
      khien(v, [Math.min(a + 2, W - 13), Math.min(b + 5, DAT - 18)], 9.4, 15.6, DAT);
    }
  },
  trenDau(v, x, D, r) {
    // chùm lông đỏ bạc màu hất ra sau, mọc từ chóp mũ
    const g0 = -x.gocDau;
    for (const [e, l, c] of [
      [-2.75, 7, 0],
      [-2.4, 8.4, 1],
      [-2.05, 8, 0],
    ])
      veDai(
        v,
        D(-r * 0.1, -r * 1.3),
        [l, l, l * 0.8],
        g0 + e,
        g0 + e - 0.75,
        [3, 0.7],
        c ? DO.slice(1) : DO.slice(0, 5),
        DAT,
        0.45,
      );
    lop(
      v,
      (t) => {
        // mũ trụ: chỏm tròn nhọn, vành, tấm che má
        t.khoi([[...D(0, -r * 0.34), r * 1.06]], (a, b, s) => tong(THEP, s * 0.95 + 0.04), {
          dinh: 0.6,
          day: 4,
        });
        t.da([D(-r * 0.4, -r * 1.2), D(0, -r * 1.86), D(r * 0.4, -r * 1.2)], THEP[4]);
        t.da(
          [
            D(-r * 1.02, -r * 0.2),
            D(r * 1.06, -r * 0.2),
            D(r * 1.02, r * 0.6),
            D(r * 0.6, r * 1.08),
            D(-r * 0.8, r * 0.98),
          ],
          (a, b) => tong(THEP, 0.62 - (a - x.dau[0]) * 0.02 - (b - x.dau[1]) * 0.03),
        );
      },
      { dam: 0.4 },
    );
    // vành mũ đỏ đồng và khe mắt đen, rãnh thở
    for (const [q, c] of [
      [-0.42, DO[3]],
      [-0.3, DO[2]],
    ])
      v.net([D(-r * 1.04, r * q), D(r * 1.14, r * q)], c);
    v.da(
      [D(-r * 0.24, -r * 0.18), D(r * 1.08, -r * 0.18), D(r * 1.04, r * 0.3), D(-r * 0.1, r * 0.3)],
      0x08080c,
    );
    for (const e of [0.34, 0.6, 0.86]) v.net([D(r * e, r * 0.46), D(r * e, r * 0.86)], THEP[1]);
  },
  cam(v, x, k, id) {
    const g = x.chan[0].ban;
    const dat = x.dat ?? DAT;
    if (id === "chet" && k > 2) {
      daiDao(v, [30, DAT - 1.6], 0.02, DAT);
      khien(v, [71, DAT - 5], 13, 5.4, DAT);
    } else if (x.p.vk === 1.571) daiDao(v, g, 1.571, DAT, Math.min(45, DAT - g[1] + 8));
    else {
      daiDao(
        v,
        g,
        x.p.vk ?? (id === "chet" ? [-2.25, -0.85, -0.6][k] : [-2, -1.8, -1.5][k]),
        DAT,
        x.p.tam,
      );
      v.khoi([[...g, 4]], (a, b, s) => tong(THEP, s * 0.92), { dinh: 0.4, day: 2.4 });
    }
    // vai giáp to hai lớp, ba gai
    giapVai(v, x, THEP, 8.4, DO[3], dat);
    const [a, b] = x.chan[0].goc;
    if (id !== "chet" || k < 3)
      for (const [e, l] of [
        [-2.95, 7],
        [-2.5, 9],
        [-2.05, 7],
      ])
        gai(v, DAT, [a - 0.4 + Math.cos(e) * 7, b + Math.sin(e) * 7], e, l, 2.2, [
          THEP[1],
          THEP[3],
          THEP[6],
          0xffffff,
        ]);
  },
  sau(v, x, D, k, id) {
    const tat = id === "chet" ? k : 0;
    if (tat < 3) {
      matLua(v, D, SO_DO.r.so, [LUA[1], LUA[tat ? 1 : 2], LUA[tat ? 2 : 3]], { chay: tat ? 0 : 2 });
      matLua(v, D, SO_DO.r.so, [LUA[1], LUA[1], LUA[2]], { chay: 0, y: 0.16 });
    }
    const [a, b] = x.chan[0].ban;
    if (id === "danh" && k === 3)
      // vệt đao: lưỡi liềm lửa quét từ trên đầu xuống mũi đao
      for (let i = 0; i <= 320; i++) {
        const q = i / 320;
        const g = -1.35 + q * 2;
        const day = 9 * Math.sin(Math.PI * q ** 1.6);
        for (let d = 0; d < day; d += 0.6) {
          const [m, n] = [a - 12 + Math.cos(g) * (46 - d), b - 4 + Math.sin(g) * (46 - d)];
          if (m > W - 3 || n < 2 || n > DAT || v.dac(Math.floor(m), Math.floor(n))) continue;
          v.phu(m, n, LUA[d < 1.4 ? 3 : d < day * 0.5 ? 2 : 1], 0.55 + 0.4 * q);
        }
      }
    if (x.p.no) {
      // mảnh đất văng, vết nứt rực lửa trước mặt
      const m = [0, 0.7, 1, 0.4][x.p.no];
      for (let i = 60; i < 60 + 26 * m; i++) {
        const y = DAT - (bam(i >> 1, 261) > 0.6 ? 1 : 0);
        v.px(Math.min(W - 3, i), y, LUA[x.p.no === 3 ? 1 : 2]);
        v.px(Math.min(W - 3, i), Math.min(DAT, y + 1), LUA[0]);
      }
      if (x.p.no < 3)
        for (let i = 0; i < 22; i++) {
          const g = -Math.PI * (0.06 + 0.84 * bam(i, 262));
          const l = (8 + bam(i, 263) * 22) * m;
          const [p, q] = [74 + Math.cos(g) * l, DAT - 2 + Math.sin(g) * l];
          if (p < 3 || p > W - 4 || v.dac(Math.floor(p), Math.floor(q))) continue;
          v.px(p, q, i % 3 ? THEP[4] : LUA[2]);
          v.px(p + 1, q, i % 3 ? THEP[2] : LUA[1]);
          v.px(p, q + 1, THEP[1]);
        }
    }
    if (tat > 0 && tat < 5)
      for (let i = 0; i < 12; i++) {
        // tia lửa ở khớp gãy
        const g = i * 1.1 + k;
        const [m, n] = [x.vai[0] + Math.cos(g) * (9 + i * 1.6), x.vai[1] + Math.sin(g) * (7 + i)];
        if (m > 2 && m < W - 3 && n > 2 && n < DAT) v.px(m, n, LUA[1 + (i % 3)]);
      }
    if (x.p.quan !== undefined) {
      const q = x.p.quan;
      const ro = [0, 0.4, 0.8, 1, 1, 0.35][q];
      const lao = [0, 0, 0, 0.1, 1, 1][q];
      const dich = [0, 0, 0, 0, 8, 14][q];
      if (ro) for (const c of [10, 60, 74]) bongLinh(v, Math.min(c + dich, W - 9), ro, lao);
      if (q > 0 && q < 5)
        for (let i = 4; i < W - 4; i++) {
          // vòng trận lửa dưới đất quanh mũi đao
          const c = bam(i >> 1, q, 264);
          if (c < 0.25) continue;
          v.px(i, DAT, LUA[c > 0.7 ? 2 : 1]);
          if (c > 0.86 && !v.dac(i, DAT - 1)) v.px(i, DAT - 1, LUA[1]);
        }
    }
  },
};
const sd = (id, k) => soDoNga(SO_DO, id, k, NGA);

export const CO_CHIEN_KHOI_TUONG = {
  ma: "T-15",
  the: { ...theMoi("T-15", "Cổ Chiến Khôi Tướng", W, H), nhom: "T" },
  w: W,
  h: H,
  rieng: "Liên Quân Trận",
  chu_thich:
    "Cổ Chiến Khôi Tướng 88x109, 39 khung: đứng gác, đi, chạy, bổ đại đao nứt đất, trúng đòn, ngã tắt lõi, cắm đao gọi ba bóng lính xông lên; giáp thép, lông mũ đỏ bạc, áo choàng rách, khiên tháp",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongVien(id, k, sd(id, k)),
  ve: (id, k) => veNguoi({ ...VE, soDo: sd(id, k) }, id, k),
};
