// Lô ngoại hình ba (QUYET_DINH_M3 mục 100.3, #2830): kiểu tóc 21-26 và ngoại hình vũ khí 8-13. Đã duyệt 25/12, nằm trong gói game.
// Tóc cùng dạng bảng và bút vẽ với `dau-moi.mjs`. Vũ khí thêm trường `hinh`: tự định hình lưỡi trong hệ TRỤC KIẾM nên quay đủ tám góc mà không vẽ riêng.
import { hai, hoa, tua } from "./dau-moi.mjs";
import { RAMP } from "./layers.mjs";

const { SKIN, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

/** Một điểm ảnh ở toạ độ theo bán kính đầu, lệch thêm (i, j) điểm. */
export const cham = ({ L, T, R }, u, v, ramp, tone, d, i = 0, j = 0) =>
  L.put(Math.round(T.ox + u * R) + i, Math.round(T.oy + v * R) + j, ramp, tone, 26, d);
/** Khoen buộc bím: `r` hàng dày, rộng 2 x `n` điểm. */
export const khoen = (k, u, v, ramp, d, n = 2, r = 1) => {
  for (let j = 0; j < r; j++)
    for (let i = -n; i < n; i++) cham(k, u, v, ramp, i < 0 ? 0 : j + 1, d, i, j);
};
/** Trâm cài chéo: thân vàng, đầu ngọc màu phụ; `s` = phía đầu ngọc. */
function tram(k, u, v, s, dai, d) {
  for (let i = -dai; i <= dai; i++) cham(k, u, v, GOLD, i * s > 0 ? 0 : 1, d, i, -Math.round((i * s) / 2)); // prettier-ignore
  for (const [i, j, t] of [[1, 0, 0], [2, 0, 1], [1, 1, 1], [2, 1, 2]]) cham(k, u, v, SUB, t, d + 0.1, s * (dai + i), j - Math.round(dai / 2) - 1); // prettier-ignore
}

export const TOC_LO_3 = {
  // một bím tết to dài tới thắt lưng, ba khoen vàng
  21: {
    ten: "đại biện khoen vàng",
    cho: "nam",
    dai: 0.8,
    rong: 0.6,
    mai: "vuot",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        k.lon([[0, 0.4, 0.55], [0, 1.2, 0.5], [l * 0.6, 2.2, 0.42], [l, 3, 0.16]], 2, { tet: true }); // prettier-ignore
        for (const [v, x] of [[0.75, 0], [1.6, 0.3], [2.4, 0.7]]) khoen(k, l * x, v, GOLD, 3, 3); // prettier-ignore
      } else if (dir === "right") {
        k.lon([[-0.75, 0.3, 0.45], [-1.15, 1.1, 0.44], [-1.2 - l * 0.6, 2.1, 0.36], [-1.15 - l, 2.9, 0.14]], 2, { tet: true }); // prettier-ignore
        for (const [v, u] of [[0.9, -1.08], [1.75, -1.18]]) khoen(k, u, v, GOLD, 3, 2); // prettier-ignore
      }
    },
    truoc(k, dir) {
      // bím vắt qua vai trước ngực
      if (dir !== "down") return;
      k.lon([[0.95, 0.55, 0.32], [1.02, 1.2, 0.36], [0.85, 2.15, 0.3], [0.8, 2.6, 0.12]], 3, { tet: true }); // prettier-ignore
      khoen(k, 0.98, 1, GOLD, 4);
      khoen(k, 0.86, 2.05, GOLD, 4);
    },
  },
  // búi lệch một bên cài trâm chéo, lọn mái dài rủ, tóc rối nhẹ
  22: {
    ten: "lãng tử búi lệch",
    cho: "nam",
    dai: 1.6,
    rong: 0.9,
    mai: "lech",
    mai_ben: 1.5,
    bui: null,
    sau(k, dir) {
      if (dir === "up") {
        k.bau(-0.42, -1.18, 0.5, 0.44, 2);
        tram(k, -0.42, -1.12, -1, 3, 3);
        tua(k, [[30, 0.3], [62, 0.32]], 1); // prettier-ignore
      } else hai((s) => k.lon([[s * 0.8, 1.1, 0.3], [s * 1.12, 1.6, 0.2], [s * 1.3, 2.05, 0.07]], 1)); // prettier-ignore
    },
    truoc(k, dir) {
      if (dir === "down") {
        k.bau(0.42, -1.2, 0.5, 0.44, 3);
        tram(k, 0.42, -1.14, 1, 3, 4);
        tua(k, [[-52, 0.3], [-22, 0.3]], 2.5); // prettier-ignore
      } else {
        k.bau(-0.45, -1.2, 0.5, 0.44, 3);
        tram(k, -0.45, -1.14, -1, 3, 4);
        tua(k, [[28, 0.3]], 2.5); // prettier-ignore
      }
    },
  },
  // tóc vuốt ngược dựng cao, hai bên áp sát, gáy dài chấm vai
  23: {
    ten: "nghịch phong",
    cho: "nam",
    dai: 1.45,
    rong: 0.7,
    mai: "vuot",
    mai_ben: 0.4,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "right")
        for (const [v, n, w] of [[-0.7, 1.45, 0.6], [0.05, 1.55, 0.56], [0.85, 1.42, 0.48]]) k.lon([[-0.5, v, w], [-1.1, v + 0.02, w * 0.8], [-n - l * 0.4, v + 0.22, 0.12]], 1); // prettier-ignore
      else tua(k, [[-40, 0.62], [-14, 0.72], [14, 0.72], [40, 0.62]], 1); // prettier-ignore
    },
    truoc(k, dir) {
      if (dir === "down") tua(k, [[-44, 0.5], [-16, 0.66], [12, 0.7], [40, 0.54]], 3); // prettier-ignore
      else tua(k, [[-70, 0.62], [-42, 0.7], [-14, 0.62], [12, 0.4]], 3); // prettier-ignore
    },
  },
  // búi lớn đổ lệch một bên, hoa to và trâm rủ, một lọn dài vắt vai
  24: {
    ten: "đoạ mã kế",
    cho: "nu",
    dai: 1,
    rong: 0.7,
    mai: "ngoi",
    mai_ben: 0.7,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        k.bau(-0.5, -1.02, 0.72, 0.56, 2);
        k.bau(-0.98, -0.5, 0.42, 0.4, 2.2);
        hoa(k, -0.3, -0.72, 3);
        k.lon([[-0.8, 0.3, 0.34], [-0.95, 1.2, 0.32], [-0.8 + l, 2.3, 0.1]], 1.5); // prettier-ignore
      }
    },
    truoc(k, dir) {
      if (dir === "down") {
        k.bau(0.45, -1.08, 0.72, 0.56, 3);
        k.bau(1, -0.6, 0.42, 0.42, 3.2);
        hoa(k, 0.3, -0.82, 4);
        hoa(k, 0.72, -0.62, 4.2);
        k.lon([[0.98, 0.1, 0.24], [1.1, 1, 0.3], [0.88, 1.75, 0.24], [0.95, 2.35, 0.08]], 2.8); // prettier-ignore
      } else {
        k.bau(-0.5, -1.05, 0.7, 0.58, 3);
        k.bau(-1.02, -0.52, 0.4, 0.42, 3.2);
        hoa(k, -0.2, -0.85, 4);
        k.lon([[-0.55, 0.1, 0.28], [-0.62, 1, 0.3], [-0.4, 1.9, 0.08]], 2.8); // prettier-ignore
      }
    },
  },
  // búi hai tầng dựng cao, trâm trăng khuyết bạc cài trước, tóc dài thẳng, hai dải lụa
  25: {
    ten: "vọng tiên cài nguyệt",
    cho: "nu",
    dai: 2.9,
    rong: 0.75,
    mai: "thua",
    mai_ben: 1.4,
    bui: null,
    sau(k, dir, sway) {
      if (dir !== "up") return;
      k.bau(0, -1.62, 0.42, 0.4, 2);
      k.bau(0, -1.12, 0.62, 0.4, 3);
      trangKhuyet(k, 0, -1.02, 4);
      hai((s) => k.lua(s * 0.42, -0.8, 2, s * 0.3 + sway / k.R, 3));
    },
    truoc(k, dir) {
      const u = dir === "down" ? 0 : -0.25;
      k.bau(u * 1.3, -1.64, 0.42, 0.4, 2);
      k.bau(u, -1.14, 0.62, 0.4, 3);
      trangKhuyet(k, u, -1.04, 4);
      if (dir === "right") k.lua(-0.75, -0.8, 1.9, -0.3, 3.1);
    },
  },
  // tóc bồng cắt ngang vai, băng đô cài nơ một bên
  26: {
    ten: "tề kiên băng đô",
    cho: "nu",
    dai: 1.05,
    rong: 1.15,
    mai: "thua",
    mai_ben: 1.05,
    bui: null,
    sau(k, dir) {
      if (dir === "up") bangDo(k, 3);
      // đuôi tóc uốn cụp vào hai bên cổ
      if (dir === "right") k.lon([[-0.75, 0.2, 0.42], [-1.05, 0.8, 0.4], [-0.75, 1.3, 0.3]], 1); // prettier-ignore
      else hai((s) => k.lon([[s * 0.9, 0.1, 0.36], [s * 1.12, 0.75, 0.4], [s * 0.82, 1.3, 0.3]], 1)); // prettier-ignore
    },
    truoc(k, dir) {
      bangDo(k, 3, dir === "right");
      const u = dir === "down" ? 0.62 : -0.15;
      for (const [i, j, t] of [[-3, -2, 0], [-2, -2, 1], [-3, -1, 0], [-2, -1, 0], [-1, -1, 2], [0, -1, 2], [1, -2, 0], [2, -2, 1], [1, -1, 1], [2, -1, 2], [-2, 0, 1], [1, 0, 2]]) cham(k, u, -0.78, SUB, t, 4, i, j); // prettier-ignore
      cham(k, u, -0.78, GOLD, 0, 4.2, -1, -1);
      cham(k, u, -0.78, GOLD, 1, 4.2, 0, -1);
    },
  },
};
/** Trâm trăng khuyết bạc nằm ngửa, ngọc màu phụ ở lòng trăng. */
function trangKhuyet(k, u, v, d) {
  ["w.ss.w", "wwssww", ".wwww."].forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (c !== ".") cham(k, u, v, c === "w" ? WHITE : SUB, i < 3 ? 0 : 1, d, i - 3, j - 1);
    }),
  );
}
/** Băng đô: hai hàng ôm theo vòm đầu, hai đầu võng xuống thái dương. */
function bangDo(k, d, ngang = false) {
  const n = Math.round(k.R * 0.92);
  for (let i = -n; i < n; i++) {
    const cong = Math.round(((i + 0.5) / n) ** 2 * k.R * (ngang ? 0.3 : 0.42));
    for (const j of [0, 1]) cham(k, 0, -0.82, SUB, j ? 2 : i < -n * 0.3 ? 0 : 1, d, i, cong + j);
  }
}
export const MA_TOC_LO_3 = Object.keys(TOC_LO_3).map(Number);

/** Khuôn mặt 19-24: trường bảng như `MAT_MOI_2`; `them` có thêm `nham`, `ngang`, `ox`, `nua(hàng)`. */
export const MAT_LO_3 = {
  19: {
    ten: "bạch mi chân nhân",
    cho: "nam",
    may: [null, null, null],
    duoi: null,
    mo: 0,
    moi: [[0, 0, 2]],
    // mày trắng dài rủ qua đuôi mắt, râu bạc nhọn dưới cằm
    them(c) {
      for (const [x, s] of c.trong)
        for (const [i, y, t] of [[-1, -2, 0], [0, -2, 0], [1, -2, 0], [2, -1, 0], [2, 0, 1], [2, 1, 1]]) c.cham(x + s * i, y, WHITE, t); // prettier-ignore
      for (const [i, y, t] of [
        [1, -1, 0],
        [2, 0, 1],
      ]) {
        c.cham(c.giua[0] - i, c.my + y, WHITE, t);
        if (!c.ngang) c.cham(c.giua.at(-1) + i, c.my + y, WHITE, t);
      }
      for (const x of c.giua) for (const j of [1, 2]) c.cham(x, c.my + j, WHITE, j - 1);
    },
  },
  20: {
    ten: "lệ châu",
    cho: "nu",
    may: [[-3, 2], [-2, 1], null],
    duoi: 0,
    mo: 1,
    mi_day: true,
    moi: [[0, 0, 1]],
    ma_hong: true,
    // mày buồn xuôi, giọt lệ long lanh lăn trên má
    them(c) {
      for (const [x] of c.trong) {
        c.cham(x, c.day + 1, WHITE, 0);
        c.cham(x, c.day + 2, WHITE, 1);
      }
    },
  },
  21: {
    ten: "dị đồng",
    cho: "chung",
    may: [
      [-2, 3],
      [-3, 3],
      [-3, 2],
    ],
    duoi: -1,
    mo: 1,
    moi: [
      [0, 0, 1],
      [1, -1, 2],
    ],
    // một mắt vàng kim (mắt kia theo màu người chơi chọn), chấm vàng dưới mắt đó
    them(c) {
      const [x, s] = c.trong.at(-1);
      c.cham(x + s, c.day + 1, GOLD, 1);
      if (c.nham) return;
      if (c.ngang) return c.cham(x, 1, GOLD, 0);
      for (let y = 1; y <= c.day; y++) for (const i of [0, 1]) c.cham(x + s * i, y, GOLD, y > 1 ? 2 : i ? 1 : 0); // prettier-ignore
    },
  },
  22: {
    ten: "tàn nhang tinh nghịch",
    cho: "nu",
    may: [null, [-3, 2], [-3, 1]],
    duoi: null,
    mo: 2,
    moi: [
      [0, 0, 1],
      [1, -1, 2],
    ],
    // tàn nhang trên má và sống mũi, lưỡi hồng thè một bên
    them(c) {
      for (const [x, s] of c.trong)
        for (const [i, y] of [[0, 1], [2, 1], [1, 2]]) c.cham(x + s * i, c.day + y, SKIN, 2); // prettier-ignore
      c.cham(c.giua.at(-1), c.my + 1, LIP, 0);
    },
  },
  23: {
    ten: "đao ngân phong trần",
    cho: "nam",
    may: [
      [-1, 3],
      [-2, 3],
      [-2, 3],
    ],
    duoi: null,
    mo: 1,
    moi: [
      [0, 0, 3],
      [1, 0, 2],
    ],
    // vệt sẹo trên má phải, râu lún phún quanh cằm
    them(c) {
      const [x, s] = c.trong.at(-1);
      const y = c.day + 2;
      for (const [i, j] of [[0, 0], [-1, -1], [1, 1], [1, -1], [-1, 1]]) c.cham(x + s * i, y + j, LIP, i || j ? 2 : 3); // prettier-ignore
      const g = c.giua[0];
      for (const [i, j] of [[-3, 0], [-2, 1], [0, 1], [-1, 2], [1, 2]]) c.cham(g + i, c.my + j, SKIN, 2); // prettier-ignore
    },
  },
  24: {
    ten: "khinh sa che diện",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    mi_day: true,
    moi: [],
    // mạng lụa trắng che từ sống mũi xuống cằm, viền vàng, nếp gấp; ấn đỏ giữa mày
    them(c) {
      for (const x of c.giua) c.cham(x, -2, LIP, 1);
      const y0 = c.day + 1;
      for (let y = y0; c.nua(y) > 1.5; y++) {
        const n = c.nua(y) - 0.6;
        const [a, b] = c.ngang ? [0, n / 1.12] : [-n, n];
        for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++)
          c.cham(c.ox + i, y, y === y0 ? GOLD : WHITE, y === y0 ? (i < 0 ? 0 : 1) : du(i + y, 3) === 0 ? 1 : 0); // prettier-ignore
      }
    },
  },
};
export const MA_MAT_LO_3 = Object.keys(MAT_LO_3).map(Number);

/**
 * Ngoại hình vũ khí 8-13. `hinh(p)` nhận một điểm trong hệ trục kiếm: `t` dọc trục (0 = gốc lưỡi), `s` ngang, `v` = t / chiều dài (0..1), `dai` = chiều dài lưỡi;
 * trả `[dải, sắc]` (sắc `null` = theo hướng sáng) hoặc `null` nếu trống. Mũi luôn chạm v = 1 để vệt chiêu vẫn bám mũi.
 */
export const KIEM_LO_3 = {
  // đốt trúc xanh, nhánh lá ở gốc
  8: {
    ten: "Thanh trúc trượng",
    id: "ws_thanh_truc",
    chan: "khong",
    mau_chan: GRIP,
    hinh({ t, s, v }) {
      const dot = du(t, 4);
      if (Math.abs(s) < (dot < 1 ? 2.5 : 1.9)) return dot < 1 ? [SUB, 1] : [MAIN, null];
      // hai lá xếch ở hai bên
      const la = (t0, m) => s * m > 1.5 && s * m < 5 && Math.abs(t - t0 - s * m * 0.7) < 1.5 - Math.abs(s * m - 2.8) * 0.3; // prettier-ignore
      return v < 0.95 && (la(1, 1) || la(5, -1)) ? [SUB, 0] : null;
    },
  },
  // xương sống rồng: đốt trắng có gai hai bên, lõi phát sáng
  9: {
    ten: "Long cốt kiếm",
    id: "ws_long_cot",
    chan: "vuot",
    mau_chan: MAIN,
    tua: SUB,
    hinh({ t, s, v }) {
      const p = du(t, 3.4) / 3.4;
      const w = v > 0.8 ? 2.4 * (1 - v) * 5 * 0.7 + 0.8 : 1.7 + 2.4 * (1 - p);
      if (Math.abs(s) > w) return null;
      if (Math.abs(s) < 0.7 && v < 0.85) return [SUB, p < 0.4 ? 0 : 1];
      return [MAIN, p > 0.75 ? 2 : null];
    },
  },
  // quạt xoè: nan sẫm, giấy hai màu, viền chót
  10: {
    ten: "Phong nguyệt phiến",
    id: "ws_phong_nguyet",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, dai }) {
      const r = Math.hypot(t + 2, s);
      const a = Math.atan2(s, t + 2);
      if (Math.abs(a) > 0.66 || r > dai + 2) return null;
      const nan = du(a / 0.264 + 0.5, 1);
      if (r > dai - 0.2) return [SUB, 1];
      if (r < dai * 0.42) return nan < 0.62 ? [GRIP, 1] : null;
      if (nan < 0.2) return [MAIN, 2];
      // vầng trăng vẽ giữa mặt quạt
      if (Math.hypot(t + 2 - dai * 0.76, s) < 2.1) return [GOLD, s < 0 ? 0 : 1];
      return [MAIN, a < 0 ? 0 : 1];
    },
  },
  // cành đào: thân gỗ khẳng khiu, hoa hồng nhuỵ vàng, chót nụ
  11: {
    ten: "Đào hoa chi",
    id: "ws_dao_hoa",
    chan: "khong",
    mau_chan: GRIP,
    hinh({ t, s, v, dai }) {
      const HOA = [[0.32, 2.4], [0.62, -2.2], [0.93, 0.2]]; // prettier-ignore
      for (const [v0, s0] of HOA) {
        const e = Math.hypot(t - v0 * dai, s - s0);
        if (e < 0.75) return [GOLD, 0];
        if (e < 2.2) return [MAIN, s < s0 ? 0 : 1];
      }
      const cong = Math.sin(v * 7) * 0.8;
      return Math.abs(s - cong) < 1.5 ? [GRIP, null] : null;
    },
  },
  // tia sét: lưỡi gãy khúc, lõi trắng
  12: {
    ten: "Lôi đình nhận",
    id: "ws_loi_dinh",
    chan: "canh",
    mau_chan: SUB,
    hinh({ s, v }) {
      // ba khúc chéo nối nhau bằng đoạn giật ngược
      const p = v * 3;
      const f = p - Math.floor(Math.min(p, 2.999));
      const giua = v > 0.96 ? 0 : (f - 0.5) * 4.4 * (1 - v * 0.45);
      const w = (f > 0.86 || f < 0.1 ? 3.1 : 2.3) * (v > 0.7 ? 1 - (v - 0.7) * 1.6 : 1);
      const e = Math.abs(s - giua);
      if (e > w) return null;
      return e < 0.75 ? [WHITE, 0] : [MAIN, s < giua ? 0 : 1];
    },
  },
  // tiêu ngọc: ống thon, lỗ bấm, khoen vàng, tua dài
  13: {
    ten: "Bích ngọc tiêu",
    id: "ws_ngoc_tieu",
    chan: "khong",
    mau_chan: GOLD,
    tua: SUB,
    hinh({ t, s, v }) {
      if (Math.abs(s) > 2.1) return null;
      if (v > 0.9 || v < 0.1) return [GOLD, null];
      if (Math.abs(s) < 0.65 && du(t, 2.6) < 1.1 && v > 0.22 && v < 0.82) return [SUB, 3];
      return [MAIN, null];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_3_MAU = {
  8: [0x7fb85a, 0x3f7a3c],
  9: [0xece4cc, 0xd0402e],
  10: [0xf1ead6, 0x3c5a96],
  11: [0xf29ab4, 0xb84a6c],
  12: [0xffd24a, 0x5a4ac8],
  13: [0x66c9a4, 0x1f6650],
};
export const MA_KIEM_LO_3 = Object.keys(KIEM_LO_3);
