// Lô ngoại hình chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 53-56, mặt 51-54, phụ kiện 35-38, ngoại hình vũ khí 40-43. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-8.mjs`; món nào người dùng tick thì mới nối vào gói.
import { hai } from "./dau-moi.mjs";
import { RAMP } from "./layers.mjs";
import { cham } from "./lo-3.mjs";

const { LIP, MAIN, SUB, GOLD, WHITE, GRIP, SKIN } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_9 = {
  // búi gọn, một thanh kiếm nhỏ cài ngang qua búi thay trâm: mũi trắng một bên, chắn vàng và chuôi bên kia
  53: {
    ten: "tiểu kiếm trâm",
    cho: "nam",
    dai: 1.7,
    rong: 0.8,
    mai: "lech",
    mai_ben: 1.1,
    bui: null,
    sau(k, dir) {
      if (dir !== "up") return;
      tieuKiem(k, 0, 2, -1);
      k.bau(0, -1.12, 0.5, 0.44, 3);
      k.day(0, -0.78, 0.4, 3.3);
    },
    truoc(k, dir) {
      const u = dir === "down" ? 0 : -0.35;
      tieuKiem(k, u, 2, 1);
      k.bau(u, -1.12, 0.5, 0.44, 3);
      k.day(u, -0.78, 0.4, 3.3);
    },
  },
  // đuôi tóc cao thắt từng đốt tròn như chuỗi châu, mỗi khấc một khoen vàng
  54: {
    ten: "liên châu biện",
    cho: "nam",
    dai: 0.8,
    rong: 0.6,
    mai: "vuot",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") chau(k, [[0, -1, 0.5], [0, 0.05, 0.54], [l * 0.5, 1.1, 0.5], [l * 0.8, 2.05, 0.42], [l, 2.8, 0.28]], 2); // prettier-ignore
      else if (dir === "right") chau(k, [[-0.7, -1.05, 0.44], [-1.15, -0.4, 0.44], [-1.2 - l * 0.6, 0.55, 0.42], [-1.15 - l, 1.45, 0.34]], 2); // prettier-ignore
    },
    truoc(k, dir) {
      if (dir === "down")
        chau(k, [[0.45, -1.15, 0.42], [1.08, -0.65, 0.42], [1.24, 0.3, 0.4], [1.18, 1.2, 0.32]], 3); // prettier-ignore
      else {
        k.bau(-0.7, -1.02, 0.4, 0.38, 3);
        k.day(-0.7, -0.72, 0.34, 3.3);
      }
    },
  },
  // tóc dài, hai nhánh san hô màu phụ mọc chếch hai bên đỉnh đầu, gốc đính hạt vàng
  55: {
    ten: "san hô trâm",
    cho: "nu",
    dai: 2.3,
    rong: 1.05,
    mai: "ngoi",
    mai_ben: 1.6,
    bui: null,
    sau(k, dir) {
      if (dir === "up") hai((s) => sanHo(k, s, 0, 2));
    },
    truoc(k, dir) {
      if (dir === "down") hai((s) => sanHo(k, s, 0, 4));
      else sanHo(k, -1, 0.15, 4);
    },
  },
  // búi nằm ngang hai đầu vểnh như thỏi vàng, đai vàng ở chân, hoa đỏ cài bên
  56: {
    ten: "nguyên bảo kế",
    cho: "nu",
    dai: 1.2,
    rong: 0.7,
    mai: "thua",
    mai_ben: 1,
    bui: null,
    sau(k, dir) {
      if (dir === "up") nguyenBao(k, 0, 2, 1);
    },
    truoc(k, dir) {
      nguyenBao(k, dir === "down" ? 0 : -0.3, 3, dir === "down" ? 1 : 0.75);
    },
  },
};
/** Kiếm nhỏ cài ngang búi ở (u, -1,3), hơi chếch: `s` = phía chuôi; giữa thân khuất sau búi. */
function tieuKiem(k, u, d, s) {
  const n = Math.round(k.R * 1.45);
  const dat = (t, j, r, tone, dd = 0) => cham(k, u, -1.3, r, tone, d + dd, s > 0 ? t : -1 - t, j - Math.round(t / 3)); // prettier-ignore
  const chan = Math.round(k.R * 0.62);
  for (let t = -n; t <= n; t++) {
    const luoi = t < chan;
    // bản dày ba điểm cho viền mực không nuốt màu, vát nhọn ở mũi
    for (const j of t === -n ? [0] : t === 1 - n ? [0, 1] : [-1, 0, 1]) dat(t, j, luoi ? WHITE : t === n ? GOLD : SUB, j < 0 ? 0 : 1); // prettier-ignore
  }
  for (const t of [chan, chan + 1])
    for (let j = -3; j <= 3; j++) dat(t, j, GOLD, j < 0 ? 0 : 1, 0.1);
}
/** Chuỗi đốt tóc `[u, v, bán kính]`, giữa hai đốt là một khoen vàng. */
function chau(k, dot, d) {
  dot.forEach(([u, v, r], i) => {
    k.bau(u, v, r, r * 0.92, d + i * 0.1);
    if (!i) return;
    const [a, b] = dot[i - 1];
    for (const x of [-1, 0, 1]) for (const y of [-1, 0]) cham(k, (u + a) / 2, (v + b) / 2, GOLD, x < 1 ? 0 : 1, d + 2, x, y); // prettier-ignore
  });
}
/** Nhánh san hô phía `s`, gốc lệch `u0`: một thân ba nhánh dày ba điểm. */
function sanHo(k, s, u0, d) {
  const x = (u) => s * (u + u0);
  const nhanh = (p, dd) => k.lon(p.map(([u, v, r]) => [x(u), v, r]), d + dd, { ramp: SUB }); // prettier-ignore
  nhanh([[0.42, -0.75, 0.24], [0.72, -1.25, 0.24], [0.98, -1.95, 0.2]], 0); // prettier-ignore
  nhanh([[0.72, -1.2, 0.22], [1.25, -1.35, 0.22], [1.45, -1.62, 0.18]], 0.1); // prettier-ignore
  nhanh([[0.72, -1.3, 0.2], [0.46, -1.6, 0.2], [0.36, -1.95, 0.18]], 0.2); // prettier-ignore
  for (const [i, j] of [[-1, 0], [0, 0], [-1, 1], [0, 1]]) cham(k, x(0.45), -0.75, GOLD, i < 0 ? 0 : 1, d + 1, i, j); // prettier-ignore
}
/** Búi thỏi vàng quanh (u, -1,1), `r` = hệ số bề ngang: vòm giữa, hai đầu dày vểnh nhẹ. */
function nguyenBao(k, u, d, r) {
  hai((s) => {
    k.lon([[u + s * 1.32 * r, -1.62, 0.2], [u + s * 1.22 * r, -1.35, 0.4], [u + s * 1.02 * r, -1.05, 0.46]], d); // prettier-ignore
    k.bau(u + s * 0.72 * r, -1.06, 0.56, 0.4, d + 0.1);
  });
  k.bau(u, -1.22, 0.62 * r, 0.52, d + 0.2);
  // đai vàng ôm chân búi
  for (const j of [0, 1]) for (let i = -4; i < 4; i++) cham(k, u, -0.98, GOLD, j, d + 1, i, j);
  for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1], [0, 0]]) cham(k, u + 0.62 * r, -1.02, i || j ? LIP : GOLD, j < 0 ? 1 : 2, d + 1.2, i, j); // prettier-ignore
}
export const MA_TOC_LO_9 = Object.keys(TOC_LO_9).map(Number);

/** Khuôn mặt 51-54: cùng trường với `MAT_LO_3`. */
export const MAT_LO_9 = {
  51: {
    ten: "đơn kính học sĩ",
    cho: "chung",
    may: [[-3, 2], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1]],
    // một mắt kính gọng vàng, dây mảnh rủ xuống má
    them(c) {
      const [x, s] = c.trong.at(-1);
      for (const i of [0, 1]) for (const y of [-1, c.day + 1]) c.cham(x + s * i, y, GOLD, y < 0 ? 0 : 1); // prettier-ignore
      for (let y = 0; y <= c.day; y++) for (const i of [-1, 2]) c.cham(x + s * i, y, GOLD, i < 0 ? 0 : 1); // prettier-ignore
      for (const [i, y] of [
        [2, 2],
        [2, 3],
        [1, 4],
      ])
        c.cham(x + s * i, c.day + y - 1, GOLD, 2);
    },
  },
  52: {
    ten: "kim tuyến liệt văn",
    cho: "chung",
    may: [[-2, 2], [-3, 2], [-3, 3]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 0]],
    // vết nứt như đồ sứ hàn vàng: một đường gãy từ trán, chạy cạnh mắt, tách nhánh ở má
    them(c) {
      const [x, s] = c.trong.at(-1);
      for (const [i, y, t] of [[0, -5, 1], [-1, -4, 0], [0, -3, 0], [-1, -2, 0], [-1, -1, 1], [-1, 0, 0]]) c.cham(x + s * i, y, GOLD, t); // prettier-ignore
      const d = c.day;
      if (d > 1) c.cham(x - s, 1, GOLD, 0);
      for (const [i, y, t] of [[-1, d, 1], [0, d + 1, 0], [1, d + 1, 1], [1, d + 2, 0], [0, d + 3, 1]]) c.cham(x + s * i, y, GOLD, t); // prettier-ignore
    },
  },
  53: {
    ten: "lem than lò đan",
    cho: "chung",
    may: [[-3, 3], [-3, 3], [-2, 3]], // prettier-ignore
    duoi: 0,
    mo: 2,
    moi: [[0, 0, 2], [1, -1, 2]], // prettier-ignore
    // vệt than: chóp mũi, một mảng ở má, một quệt trên trán bên kia
    them(c) {
      const [x, s] = c.trong.at(-1);
      const [a, b] = c.giua;
      c.cham(b, c.day, SKIN, 3);
      for (const [i, j, t] of [[0, 1, 3], [1, 1, 3], [0, 2, 3], [1, 2, 2]]) c.cham(x + s * i, c.day + j, SKIN, t); // prettier-ignore
      for (const [i, j, t] of [[-1, -3, 3], [0, -4, 3], [-1, -4, 3], [1, -4, 2], [-2, -3, 2]]) c.cham((c.ngang ? b : a) + i, j, SKIN, t); // prettier-ignore
    },
  },
  54: {
    ten: "lạc anh phiêu",
    cho: "nu",
    may: [null, [-3, 1], [-3, 2]], // prettier-ignore
    duoi: -1,
    mo: 2,
    mi_day: true,
    moi: [[0, 0, 1]],
    // ba cánh hoa rơi chéo mặt: trán, dưới đuôi mắt, cạnh cằm
    them(c) {
      const [x, s] = c.trong.at(-1);
      const [y, v] = c.trong[0];
      const canh = (a, b, h) => { c.cham(a, b, LIP, 1); c.cham(a + h, b, LIP, 0); c.cham(a, b + 1, LIP, 0); }; // prettier-ignore
      canh(c.giua[0], -3, 1);
      canh(x + s, c.day + 1, s);
      if (!c.ngang) canh(y + v, c.day + 2, -v);
    },
  },
};
export const MA_MAT_LO_9 = Object.keys(MAT_LO_9).map(Number);

/** Đóng hình ký tự ở (x, y). */
const dong = (cham, S, hang, B, x, y, d) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      const [X, Y] = [Math.round(x) + i, Math.round(y) + j];
      if (B[c] && X > 0 && X < S.W - 1 && Y > 0 && Y < S.H - 1) cham(X, Y, ...B[c], d);
    }),
  );

/** Phụ kiện 35-38: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_9 = {
  // thỏ trắng tai dài đi bên chân, cổ đeo chuông vàng
  35: {
    ten: "Ngọc thố tuỳ thân",
    id: "acc_ngoc_tho",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], h: [SUB, 0], k: [GRIP, 3], G: [GOLD, 0], v: [SUB, 2] }; // prettier-ignore
      const NGANG = ["......kk.kk", "......kmkhk", "......kmkhk", "......kmmmk", "..kkkkmmvmk", ".kmmmmmmmhk", "kmmmmnnGkk.", "kmmmnnnnk..", "knnkksnnk..", ".kkk.kkkk.."]; // prettier-ignore
      const TRUOC = ["kkk.kkk", "kmk.kmk", "khk.khk", "khkkkhk", "kmmmmmk", "kmvmvmk", "kmmhmmk", ".knGnk.", "kmnnnmk", "kkkkkkk"]; // prettier-ignore
      const SAU = ["kkk.kkk", "kmk.kmk", "kmk.kmk", "kmkkkmk", "kmmmmmk", "kmmmmmk", ".knnnk.", "kmmmmmk", "knmmmnk", ".kkkkk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[4].length;
      const nam = Math.abs(J.headAnchor.x - hong.x) > 8 * k;
      const x = ngang || nam ? hong.x - 14 * k - w / 2 : hong.x + (sau ? 1 : -1) * 15 * k - w / 2;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      // nhún một điểm theo nhịp
      dong(cham, S, h, B, X, S.ground - 1 - h.length - (phat > 0.5 ? 1 : 0), 300);
      return 0;
    },
  },
  // thái cực đồ lớn dựng sau lưng, vành vàng, hai nửa sáng tối xoay nhẹ
  36: {
    ten: "Thái cực đồ sau lưng",
    id: "acc_thai_cuc",
    ve({ cheo, L, S, k, vai, hong, ngang, sau, phat, khoetThan }) {
      const R = 13.5 * k;
      const cx = (vai.x + hong.x) / 2 - (ngang ? 5 * k : 0);
      const rx = R * (ngang ? 0.6 : cheo ? 0.85 : 1);
      const X0 = Math.max(rx + 2, Math.min(S.W - rx - 2, cx));
      const Y0 = Math.max(R + 2, Math.min(S.ground - R - 3, vai.y + 5 * k));
      const g = 0.5 + phat * 0.3;
      for (let y = 2; y < S.ground - 1; y++)
        for (let x = 2; x < S.W - 2; x++) {
          const [a, b] = [(x + 0.5 - X0) / rx, (y + 0.5 - Y0) / R];
          const r = Math.hypot(a, b);
          if (r > 1) continue;
          const [p, q] = [a * Math.cos(g) + b * Math.sin(g), b * Math.cos(g) - a * Math.sin(g)];
          const [tren, duoi] = [Math.hypot(p, q + 0.42), Math.hypot(p, q - 0.42)];
          const sang = duoi < 0.15 || (tren > 0.15 && (tren < 0.42 || (duoi >= 0.42 && p < 0)));
          const vanh = r > 0.84;
          L.put(x, y, vanh ? GOLD : sang ? MAIN : SUB, vanh ? (a + b < 0 ? 0 : 1) : sang ? 0 : 1, vanh ? 71 : sang ? 72 : 73, sau ? 80 : 40); // prettier-ignore
        }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // dải lụa phi thiên: vòng cung lớn quanh đầu, hai đuôi uốn sóng buông hai bên
  37: {
    ten: "Phi thiên lụa",
    id: "acc_phi_thien_lua",
    ve({ be, khep, S, J, k, vai, hong, ngang, sau, phat, uon, khoetThan }) {
      const d = sau ? 80 : 40;
      const { x: hx, y: hy } = J.headAnchor;
      const dinh = hy - S.headR * 1.75;
      for (const s of ngang ? [-1] : [-1, 1]) {
        // mốc gần mép nhất quyết định độ khép, để dải vẫn uốn chứ không áp thành vạch thẳng
        const goc = s < 0 ? Math.min(hx, hong.x) : Math.max(hx, hong.x);
        const w = k * be(s) * khep(goc, s, 17 * k * be(s), 1.9 * k);
        uon(
          [
            [ngang ? hx + 4 * k : hx, dinh, 1.7 * k, MAIN],
            [hx + s * 9 * w, dinh + 2 * k, 1.8 * k, MAIN],
            [hx + s * 15 * w, hy + 1 * k, 1.9 * k, MAIN],
            [vai.x + s * 12 * w, vai.y + 6 * k, 1.9 * k, SUB],
            [hong.x + s * (15 + phat) * w, hong.y + 2 * k, 1.9 * k, MAIN],
            [hong.x + s * (11 + phat) * w, hong.y + 10 * k, 1.8 * k, MAIN],
            [hong.x + s * (15 + phat * 2) * w, S.ground - 5 * k, 1.5 * k, SUB],
          ],
          d,
          s > 0 ? 72 : 71,
        );
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // lò luyện đan nhỏ lơ lửng bên vai, lửa trong lò, khói cuộn
  38: {
    ten: "Đan lô phù không",
    id: "acc_dan_lo",
    ve({ S, J, k, vai, truoc, phat, cham }) {
      const B = { m: [MAIN, 0], n: [MAIN, 1], s: [MAIN, 2], g: [GOLD, 0], h: [GOLD, 1], f: [SUB, 0], F: [SUB, 1], w: [WHITE, 0], v: [WHITE, 1], k: [GRIP, 3] }; // prettier-ignore
      const LO = ["...kgk...", "..kmnsk..", ".kkkkkkk.", "kghhhhhhk", "kmkkkkksk", "kmkfgFksk", "kmkFfFksk", ".knnnssk.", "..kkkkk..", ".kgk.khk.", ".kk...kk."]; // prettier-ignore
      const KHOI = phat > 0.5 ? ["...ww....", "..wwwv...", "...vv.ww.", ".....vv.."] : ["....ww...", "...wwwv..", ".ww.vv...", "..vv....."]; // prettier-ignore
      const { x: hx, y: hy } = J.headAnchor;
      const s = truoc ? 1 : -1;
      const nam = Math.abs(hx - J.hipC.x) > 8 * k;
      const X = (t) => Math.max(2, Math.min(S.W - 11, vai.x + t * 15 * k - 4.5));
      // chạm mặt (rướn, ngã) thì sang bên kia
      const x = Math.abs(X(s) + 4.5 - hx) < S.headR + 5 && !nam ? X(-s) : X(nam ? -Math.sign(hx - J.hipC.x) : s); // prettier-ignore
      const y = Math.max(6, hy - 3 * k + (phat > 0.5 ? -1 : 0));
      dong(cham, S, KHOI, B, x, y - 4, 299);
      dong(cham, S, LO, B, x, y, 300);
      return 0;
    },
  },
};
export const PHU_KIEN_9_MAU = {
  35: [0xf4f0ec, 0xf0a0a8],
  36: [0xf0ece0, 0x343848],
  37: [0xe87890, 0xf4d078],
  38: [0x6a8c78, 0xe86030],
};
export const MA_PHU_KIEN_9 = Object.keys(PHU_KIEN_9);

/** Ngoại hình vũ khí 40-43: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_9 = {
  // bàn tính sắt: khung chữ nhật, hạt châu xếp hàng, thanh ngang giữa
  40: {
    ten: "Thiết toán bàn",
    id: "ws_toan_ban",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v }) {
      const a = Math.abs(s);
      if (v < 0.16) return a < 1.3 ? [GRIP, s < 0 ? 1 : 2] : null;
      if (a > 4.7) return null;
      if (a > 3.4 || v < 0.24 || v > 0.93) return [MAIN, s < 0 ? 0 : 2];
      if (s > 0.9 && s < 1.9) return [MAIN, 1];
      return du(t, 3) < 2 ? [SUB, s < -1 ? 0 : 1] : [GRIP, 3];
    },
  },
  // thương: cán gỗ, chùm tua đỏ dưới mũi thép hình lá
  41: {
    ten: "Hồng anh thương",
    id: "ws_hong_anh",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    can: 4.5,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v > 0.55) {
        const p = (v - 0.55) / 0.47;
        const w = 2.7 * Math.min(1, 0.5 + p * 2.4) * Math.min(1, (1 - p) * 1.5);
        return a > w ? null : [WHITE, s < 0 ? 0 : 2];
      }
      if (v > 0.49) return a < 1.9 ? [GOLD, s < 0 ? 0 : 1] : null;
      // tua xoè về phía cán, mép so le
      if (v > 0.24 && a < 1.6 + ((0.49 - v) / 0.25) * 2.8 - (Math.round(s) % 2 ? 0.8 : 0)) return [SUB, s < -1 ? 0 : a < 1 ? 1 : 2]; // prettier-ignore
      return a < 1.4 ? [MAIN, s < 0 ? 0 : 2] : null;
    },
  },
  // cá chép: đầu ở phía tay cầm, thân đốm màu, đuôi xoè ở mũi
  42: {
    ten: "Cẩm lý nhận",
    id: "ws_cam_ly",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ s, v }) {
      const a = Math.abs(s);
      if (v > 0.74) {
        // đuôi chẻ đôi
        const p = (v - 0.74) / 0.26;
        if (a > 1 + p * 3.4 || a < (p - 0.3) * 3.6) return null;
        return [SUB, s < 0 ? 0 : 1];
      }
      // thân thoi: đầu tù ở tay cầm, thon về đuôi
      const p = v / 0.74;
      const w = 3.3 * Math.sin(Math.PI * Math.min(0.92, 0.22 + p * 0.7));
      const vay = s < 0 && p > 0.3 && p < 0.66 ? 1.5 : 0;
      if (a > w + vay) return null;
      if (a > w) return [SUB, 1];
      if (p > 0.16 && p < 0.27 && a > 0.8 && a < 2.1) return [GRIP, 3];
      // hai đốm lớn so le trên nền trắng
      const dom = Math.min(
        Math.hypot(p * 11 - 4.6, s + 0.8) - 1.7,
        Math.hypot(p * 11 - 8, s - 0.6) - 1.5,
      );
      return dom < 0 ? [SUB, s < 0 ? 0 : 1] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // khoan xoáy: nón nhọn, rãnh xoắn màu phụ chạy quanh, đế vàng
  43: {
    ten: "Toàn phong toản",
    id: "ws_toan_phong",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v }) {
      const a = Math.abs(s);
      if (v < 0.05) return a < 1.4 ? [GRIP, s < 0 ? 1 : 2] : null;
      if (v < 0.17) return a < 4.2 ? [GOLD, s < -1 ? 0 : s > 2 ? 2 : 1] : null;
      const w = 0.5 + 3.5 * (1 - (v - 0.17) / 0.83);
      if (a > w) return null;
      return du(t + s * 0.5, 4) < 1.6 ? [SUB, s < 0 ? 1 : 2] : [MAIN, s < -1 ? 0 : s > 1.5 ? 2 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_9_MAU = {
  40: [0x6c7078, 0xd8a040],
  41: [0x8a5a3c, 0xd0342c],
  42: [0xf4ece0, 0xe86a34],
  43: [0xb8c8d8, 0x3c78b8],
};
export const MA_KIEM_LO_9 = Object.keys(KIEM_LO_9);
