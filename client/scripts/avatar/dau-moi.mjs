// Kiểu tóc 9-14 và khuôn mặt 7-12 (QUYET_DINH_M3 mục 96.4, #2003): lô tuỳ biến nhân vật, đã duyệt 25/12/2026 và vào gói game (#2845).
// Để RIÊNG khỏi `TOC` / `MAT` vì hai bảng đó phải khớp từng mã với `COSMETICS`; khi món vào `shared/` thì dời dòng sang bảng kia.
// Trường bảng như `TOC` / `MAT`; nét riêng vẽ bằng `sau` / `truoc` (tóc) và `them` (mặt), bút vẽ do bên gọi đưa vào.
// `cho` = giới nên khai ở `for` của `COSMETICS`.
import { lerp, RAMP } from "./layers.mjs";

const { HAIR, SUB, GOLD, LIP, WHITE } = RAMP;

/** Hai bên trái / phải khi nhìn thẳng hoặc sau lưng. */
export const hai = (fn) => [-1, 1].forEach(fn);

/** Vòng tóc rỗng (vân kế): bầu dục khoét lòng, sáng ở trên-trái. */
export function vong(k, u, v, rx, ry, d) {
  const { L, T, R } = k;
  const [cx, cy] = [T.ox + u * R, T.oy + v * R];
  for (let y = Math.floor(cy - ry * R); y <= Math.ceil(cy + ry * R); y++)
    for (let x = Math.floor(cx - rx * R); x <= Math.ceil(cx + rx * R); x++) {
      const p = (x + 0.5 - cx) / (rx * R);
      const q = (y + 0.5 - cy) / (ry * R);
      const e = p * p + q * q;
      if (e > 1 || Math.hypot(p * rx * R, q * ry * R) < Math.min(rx, ry) * R - 2.1) continue;
      L.put(x, y, HAIR, p < 0 && q < 0.2 ? 0 : p + q > 0.7 ? 2 : 1, 20, d);
    }
}
/** Hoa cài tóc năm điểm, nhuỵ vàng. */
export function hoa({ L, T, R }, u, v, d) {
  const [x, y] = [Math.round(T.ox + u * R), Math.round(T.oy + v * R)];
  for (const [i, j] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    L.put(x + i, y + j, LIP, i + j < 0 ? 0 : 1, 25, d);
  L.put(x, y, GOLD, 0, 26, d + 0.1);
}
/** Hai bím tết có dây buộc màu phụ. */
function bim(k, us, d, sway) {
  const { L, T, R } = k;
  for (const s of us) {
    k.lon(
      [
        [s * 0.95, 0.35, 0.36],
        [s * 1.1, 1.3, 0.44],
        [s * 0.9 + (sway * 0.6) / R, 2.5, 0.32],
      ],
      d,
      { tet: true },
    );
    const x = Math.round(T.ox + s * 0.95 * R + sway * 0.6);
    for (let i = -2; i < 2; i++)
      L.put(x + i, Math.round(T.oy + 2.05 * R), SUB, i < 0 ? 0 : 1, 25, d + 0.2);
  }
}
/** Lọn tóc tua lên từ đỉnh đầu: [góc gốc, độ dài] theo độ, 0 = thẳng lên. */
export function tua(k, ds, d) {
  for (const [g, dai] of ds) {
    const a = (g * Math.PI) / 180;
    const p = (r, lech = 0) => [Math.sin(a) * r + lech, -Math.cos(a) * r];
    k.lon(
      [
        [...p(0.7), 0.5],
        [...p(1), 0.36],
        [...p(1 + dai * 0.8, 0.08 * Math.sign(g || 1)), 0.15],
      ],
      d,
    );
  }
}

export const TOC_MOI = {
  9: {
    ten: "song kế",
    cho: "nu",
    dai: 1.5,
    rong: 0.9,
    mai: "thua",
    mai_ben: 1.15,
    bui: null,
    // hai búi tròn hai bên đỉnh đầu, mỗi búi một dải lụa ngắn
    sau(k, dir, sway) {
      if (dir === "up")
        hai((s) => {
          k.bau(s * 0.82, -1, 0.46, 0.46, 2);
          k.lua(s * 0.95, -0.6, 0.9, s * 0.2 + sway / k.R, 2.2);
        });
    },
    truoc(k, dir) {
      if (dir === "down")
        hai((s) => {
          k.bau(s * 0.82, -1, 0.46, 0.46, 3);
          k.lua(s * 1.1, -0.55, 0.9, s * 0.2, 3.1);
        });
      else {
        k.bau(0.45, -1.12, 0.36, 0.38, 2.5);
        k.bau(-0.45, -1.08, 0.48, 0.48, 3);
        k.lua(-0.75, -0.6, 0.9, -0.25, 3.1);
      }
    },
  },
  10: {
    ten: "song biện",
    cho: "nu",
    dai: 0.8,
    rong: 0.6,
    mai: "ngoi",
    mai_ben: 0.5,
    bui: null,
    sau(k, dir, sway) {
      if (dir === "up") bim(k, [-1, 1], 1, sway);
    },
    truoc(k, dir) {
      bim(k, dir === "down" ? [-1, 1] : [-0.38], 3, 0);
    },
  },
  11: {
    ten: "vân kế cài hoa",
    cho: "nu",
    dai: 2.8,
    rong: 0.8,
    mai: "lech",
    mai_ben: 1.3,
    bui: null,
    sau(k, dir) {
      if (dir !== "up") return;
      hai((s) => vong(k, s * 0.46, -1.4, 0.52, 0.52, 2));
      hoa(k, -0.55, -0.8, 3);
    },
    truoc(k, dir) {
      if (dir === "down") {
        hai((s) => vong(k, s * 0.46, -1.4, 0.52, 0.52, 3));
        hoa(k, 0.55, -0.8, 4);
      } else {
        vong(k, -0.3, -1.4, 0.56, 0.52, 3);
        hoa(k, -0.1, -0.75, 4);
      }
    },
  },
  12: {
    ten: "tóc ngắn",
    cho: "nam",
    dai: 0.85,
    rong: 0.75,
    mai: "thua",
    mai_ben: 0.35,
    bui: null,
    sau(k, dir) {
      if (dir === "up") tua(k, [[-62, 0.4], [-25, 0.42], [12, 0.45], [48, 0.42], [82, 0.35]], 1); // prettier-ignore
      if (dir === "right") tua(k, [[-75, 0.4], [-105, 0.45], [-130, 0.35]], 1); // prettier-ignore
    },
    truoc(k, dir) {
      if (dir === "down") tua(k, [[-68, 0.36], [-34, 0.42], [4, 0.45], [38, 0.42], [70, 0.36]], 3); // prettier-ignore
      else tua(k, [[-50, 0.42], [-15, 0.45], [22, 0.4]], 3); // prettier-ignore
    },
  },
  13: {
    ten: "nửa búi",
    cho: "nam",
    dai: 2.35,
    rong: 1,
    mai: "vuot",
    mai_ben: 1.45,
    bui: null,
    // búi nhỏ buộc dây, phần còn lại xoã; một lọn rơi trước trán
    sau(k, dir, sway) {
      if (dir !== "up") return;
      k.bau(0, -1.22, 0.36, 0.34, 2);
      k.day(0, -0.9, 0.36, 2.3);
      hai((s) => k.lua(s * 0.18, -0.75, 1.5, s * 0.2 + sway / k.R, 2.2));
    },
    truoc(k, dir) {
      const x = dir === "down" ? 0 : -0.35;
      k.bau(x, -1.3, 0.36, 0.34, 3);
      k.day(x, -0.97, 0.36, 3.3);
      const s = dir === "down" ? 1 : 1.4;
      k.lon([[0.02 * s, -0.75, 0.14], [0.2 * s, -0.55, 0.13], [0.24 * s, -0.36, 0.09]], 3.2); // prettier-ignore
    },
  },
  14: {
    ten: "dải trán",
    cho: "nam",
    dai: 1.75,
    rong: 1.15,
    mai: "vuot",
    mai_ben: 0.8,
    bui: null,
    // dải vải ngang trán đính ngọc, hai đuôi dải bay sau gáy
    sau(k, dir, sway) {
      if (dir === "up") {
        k.bang(-0.45, 2);
        hai((s) => k.lua(s * 0.12, -0.35, 1.7, s * 0.3 + sway / k.R, 2.2));
      } else if (dir === "right") {
        for (const v of [0, 0.3]) k.lua(-0.95, -0.4 + v, 1.7, -0.75 - sway / k.R, 2 + v);
      } else k.lua(0.95, -0.4, 1.5, 0.55 + sway / k.R, 1);
    },
    truoc(k, dir) {
      if (dir === "down") tua(k, [[-48, 0.3], [-10, 0.34], [30, 0.32]], 2.5); // prettier-ignore
      else tua(k, [[-40, 0.32], [-5, 0.34]], 2.5); // prettier-ignore
      k.bang(-0.45, 3);
      const x = Math.round(k.T.ox + (dir === "down" ? 0 : k.R * 0.72));
      for (let i = -1; i < (dir === "down" ? 1 : 0); i++)
        k.L.put(x + i, Math.round(k.T.oy - k.R * 0.45), GOLD, i ? 0 : 1, 26, 3.5);
    },
  },
};

/** Bút vẽ tóc: mọi số đo theo bán kính đầu, gốc ở tâm đầu. */
export function butToc(L, T, R, { bau, lon, lua }) {
  const X = (u) => T.ox + u * R;
  const Y = (v) => T.oy + v * R;
  return {
    L,
    T,
    R,
    bau: (u, v, rx, ry, d) => bau(L, X(u), Y(v), rx * R, ry * R, d),
    lon: (p, d, o) =>
      lon(
        L,
        p.map(([u, v, r]) => [X(u), Y(v), Math.max(0.5, r * R)]),
        d,
        o,
      ),
    lua: (u, v, n, lech, d) => lua(L, X(u) - (u < 0 ? 0 : 1), Y(v), Math.round(n * R), lech * R, d),
    day: (u, v, r, d) => {
      for (let x = Math.round(X(u - r)); x < Math.round(X(u + r)); x++)
        L.put(x, Math.round(Y(v)), SUB, x < X(u) ? 0 : 1, 22, d);
    },
    /** Dải vải hai hàng quấn quanh đầu, chỉ phủ chỗ có đầu. */
    bang: (v, d) => {
      for (const j of [0, 1])
        for (let x = Math.round(X(-1.02)); x < Math.round(X(1.02)); x++)
          L.put(
            x,
            Math.round(Y(v)) + j,
            SUB,
            j ? 2 : lerp(0, 1, (x - X(-1)) / (2 * R)) < 0.4 ? 0 : 1,
            25,
            d,
          );
    },
  };
}
export const MA_TOC_MOI = Object.keys(TOC_MOI).map(Number);

/** Mắt / mày / miệng như `MAT`; thêm `mo: "cuoi"` (mắt cong cười) và `mo: 2` (mắt to thêm một hàng). `them` nhận bút `c` của `matTile`. */
export const MAT_MOI = {
  7: {
    ten: "tươi cười",
    cho: "chung",
    may: [null, [-3, 2], [-2, 2]],
    duoi: null,
    mo: "cuoi",
    moi: [
      [0, 0, 2],
      [1, -1, 2],
    ],
    ma_hong: true,
    // miệng hé: hàng dưới nhạt
    them(c) {
      for (const x of c.giua) c.cham(x, c.my + 1, LIP, 0);
    },
  },
  8: {
    ten: "huyết văn",
    cho: "chung",
    may: [
      [-2, 3],
      [-3, 3],
      [-3, 3],
    ],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // hai vệt đỏ sẫm chảy từ đuôi mắt xuống má, móc vào dưới con ngươi để cỡ 1x vẫn thấy
    them(c) {
      for (const x of c.ngoai)
        for (let i = 0; i < 3; i++) c.cham(x, c.day + 1 + i, LIP, i === 2 ? 1 : 2);
      for (const [x] of c.trong) c.cham(x, c.day + 1, LIP, 1);
    },
  },
  9: {
    ten: "ngây thơ",
    cho: "chung",
    may: [null, [-3, 1], null],
    duoi: null,
    mo: 2,
    moi: [[0, 0, 0]],
    ma_hong: true,
  },
  10: {
    ten: "kiều diễm",
    cho: "nu",
    may: [null, [-3, 2], [-3, 2]],
    duoi: -1,
    mo: 1,
    mi_day: true,
    moi: [
      [0, 0, 1],
      [0, 1, 0],
      [1, 0, 2],
    ],
    // hoa điền giữa mày + nốt ruồi lệ một bên
    them(c) {
      for (const x of c.giua) c.cham(x, -2, LIP, 1);
      c.cham(c.giua[0], -3, LIP, 0);
      c.cham(c.ngoai.at(-1), c.day + 1, HAIR, 3);
    },
  },
  11: {
    ten: "râu ba chòm",
    cho: "nam",
    may: [null, [-2, 3], [-2, 3]],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2]],
    them(c) {
      c.ria.forEach((x) => c.cham(x[0], c.my + x[1], HAIR, x[1] < 0 ? 1 : 2));
      for (const x of c.giua) for (const j of [1, 2]) c.cham(x, c.my + j, HAIR, j);
    },
  },
  12: {
    ten: "hào sảng",
    cho: "nam",
    may: [
      [-2, 3],
      [-3, 3],
      [-3, 3],
    ],
    duoi: null,
    mo: 1,
    moi: [
      [1, 0, 3],
      [0, 1, 2],
    ],
    // mày hai hàng, cười lộ răng
    them(c) {
      for (const [x, s] of c.trong) for (const i of [0, 1]) c.cham(x + s * i, -2, HAIR, 2);
      for (const x of c.giua) c.cham(x, c.my, WHITE, 0);
    },
  },
};
export const MA_MAT_MOI = Object.keys(MAT_MOI).map(Number);
