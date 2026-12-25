// Kiểu tóc 15-20 và khuôn mặt 13-18 (QUYET_DINH_M3 mục 100.3, #2830): lô tuỳ biến HAI, Đã duyệt 25/12, nằm trong gói game.
// Cùng dạng bảng và cùng bút vẽ với `dau-moi.mjs`; khi món vào `COSMETICS` thì dời dòng sang `TOC` / `MAT`.
import { hai, hoa, tua } from "./dau-moi.mjs";
import { RAMP } from "./layers.mjs";

const { HAIR, SUB, GOLD, LIP, WHITE, GRIP } = RAMP;

/** Một điểm ảnh ở toạ độ theo bán kính đầu. */
const cham = ({ L, T, R }, u, v, ramp, tone, d, i = 0, j = 0) =>
  L.put(Math.round(T.ox + u * R) + i, Math.round(T.oy + v * R) + j, ramp, tone, 26, d);
/** Chuỗi hạt rủ từ trâm: vàng, ngọc, ngọc, hạt đỏ. */
const hat = (k, u, v, d) =>
  [GOLD, SUB, SUB, LIP].forEach((r, j) => cham(k, u, v, r, j === 1 ? 0 : 1, d, u < 0 ? 0 : -1, j));
/** Nơ lụa: hai cánh ba hàng, nút sẫm ở giữa. */
function no(k, u, v, d) {
  for (const [i, j, t] of [
    [-3, -1, 0],
    [-3, 0, 1],
    [-3, 1, 1],
    [-2, -1, 0],
    [-2, 0, 0],
    [-2, 1, 1],
    [-1, 0, 2],
    [0, 0, 2],
    [1, -1, 0],
    [1, 0, 1],
    [1, 1, 2],
    [2, -1, 1],
    [2, 0, 1],
    [2, 1, 2],
  ])
    cham(k, u, v, SUB, t, d, i, j);
}

export const TOC_MOI_2 = {
  15: {
    ten: "phi tiên kế",
    cho: "nu",
    dai: 2.6,
    rong: 0.85,
    mai: "ngoi",
    mai_ben: 1.2,
    bui: null,
    // búi giữa, hai quai tóc uốn hai bên như cánh bướm, lược vàng, chuỗi hạt rủ
    sau(k, dir) {
      if (dir !== "up") return;
      hai((s) => quai(k, s, 2));
      k.bau(0, -1.3, 0.44, 0.44, 3);
      for (let i = -3; i < 3; i++) cham(k, 0, -0.88, GOLD, i < 0 ? 0 : 1, 4, i);
    },
    truoc(k, dir) {
      if (dir === "down") {
        hai((s) => quai(k, s, 2));
        k.bau(0, -1.34, 0.44, 0.44, 3);
        for (let i = -3; i < 3; i++) cham(k, 0, -0.94, GOLD, i < 0 ? 0 : 1, 4, i);
        cham(k, 0, -1.1, LIP, 0, 4, -1);
        cham(k, 0, -1.1, LIP, 1, 4);
        hai((s) => hat(k, s * 0.98, -0.6, 5));
      } else {
        k.lon([[-0.5, -1.05, 0.2], [-1.15, -1.75, 0.22], [-1.48, -1.2, 0.2], [-1.2, -0.7, 0.18]], 2); // prettier-ignore
        k.bau(-0.2, -1.38, 0.42, 0.44, 3);
        for (let i = -3; i < 2; i++) cham(k, -0.15, -0.98, GOLD, i < 0 ? 0 : 1, 4, i);
        hat(k, -0.2, -0.75, 5);
      }
    },
  },
  16: {
    ten: "song đuôi nơ lụa",
    cho: "nu",
    dai: 0.8,
    rong: 0.6,
    mai: "thua",
    mai_ben: 0.8,
    bui: null,
    // hai đuôi buộc cao hai bên, nơ lụa to, đuôi cong ra ngoài
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "right") {
        k.lon([[-0.6, -0.8, 0.3], [-1.2, -0.5, 0.38], [-1.24 - l * 0.4, 0.7, 0.35], [-1.15 - l, 1.9, 0.12]], 1); // prettier-ignore
        return;
      }
      hai((s) =>
        k.lon(
          [
            [s * 0.85, -0.75, 0.28],
            [s * 1.3, -0.3, 0.36],
            [s * 1.34 + l * 0.3, 0.8, 0.34],
            [s * 1.24 + l * 0.8, 1.95, 0.1],
          ],
          dir === "up" ? 2 : 1,
        ),
      );
      if (dir === "up") hai((s) => no(k, s * 1.02, -0.78, 3));
    },
    truoc(k, dir) {
      if (dir === "down") hai((s) => no(k, s * 1.02, -0.8, 4));
      else no(k, -0.62, -0.85, 4);
    },
  },
  17: {
    ten: "gợn sóng vòng hoa",
    cho: "nu",
    dai: 2.7,
    rong: 0.8,
    mai: "ngoi",
    mai_ben: 0.9,
    bui: null,
    // tóc xoã uốn sóng rộng dần, vòng hoa lá quanh đầu
    sau(k, dir, sway) {
      const l = sway / k.R;
      const song = (s, d) =>
        k.lon(
          [
            [s * 0.95, 0.2, 0.34],
            [s * 1.25, 0.8, 0.36],
            [s * 0.95 + l * 0.5, 1.45, 0.38],
            [s * 1.28 + l, 2.1, 0.34],
            [s * 1 + l, 2.85, 0.12],
          ],
          d,
        );
      if (dir === "right") {
        k.lon([[-0.8, 0.1, 0.4], [-1.25, 0.8, 0.42], [-0.95 - l, 1.5, 0.42], [-1.22 - l * 0.6, 2.15, 0.35], [-1.05 - l, 2.9, 0.12]], 1); // prettier-ignore
        return;
      }
      hai((s) => song(s, 1));
      if (dir === "up") vongHoa(k, 3, -0.3);
    },
    truoc(k, dir) {
      vongHoa(k, 3, dir === "down" ? -0.72 : -0.66, dir === "right");
    },
  },
  18: {
    ten: "cuồng phát",
    cho: "nam",
    dai: 2.1,
    rong: 1.05,
    mai: "lech",
    mai_ben: 1.3,
    bui: null,
    // bờm dài rối: lọn chĩa ngược trên đỉnh, lọn nhọn đâm ra hai bên
    sau(k, dir) {
      if (dir === "right") {
        tua(k, [[-60, 0.45], [-95, 0.5]], 1); // prettier-ignore
        for (const [v, n] of [[0.1, 1.55], [0.8, 1.7], [1.5, 1.5]]) k.lon([[-0.8, v, 0.4], [-1.2, v + 0.25, 0.28], [-n, v + 0.75, 0.08]], 1); // prettier-ignore
        return;
      }
      if (dir === "up") tua(k, [[-50, 0.42], [-14, 0.5], [22, 0.42], [56, 0.4]], 1); // prettier-ignore
      hai((s) => {
        for (const [v, n] of [[0, 1.6], [0.75, 1.7], [1.45, 1.4]]) k.lon([[s * 0.75, v, 0.4], [s * 1.15, v + 0.2, 0.28], [s * n, v + 0.7, 0.08]], 1); // prettier-ignore
      });
    },
    truoc(k, dir) {
      if (dir === "down") tua(k, [[-58, 0.4], [-20, 0.5], [16, 0.44], [54, 0.42]], 3); // prettier-ignore
      else tua(k, [[-52, 0.46], [-14, 0.5], [24, 0.4]], 3); // prettier-ignore
    },
  },
  19: {
    ten: "kim quan ngọc",
    cho: "nam",
    dai: 2.9,
    rong: 0.9,
    mai: "vuot",
    mai_ben: 1.6,
    bui: null,
    // kim quan bo tròn ôm búi tóc, trâm ngang, ngọc đỏ, hai dải tua dài hai bên
    sau(k, dir, sway) {
      if (dir === "up") {
        kimQuan(k, 0, 3);
        hai((s) => k.lua(s * 0.3, -0.7, 2.1, s * 0.25 + sway / k.R, 2.4));
      } else if (dir === "right") k.lua(-0.95, -0.7, 2.2, -0.6 - sway / k.R, 2);
    },
    truoc(k, dir) {
      kimQuan(k, dir === "down" ? 0 : -0.2, 3);
      if (dir === "down")
        hai((s) => {
          k.lua(s * 1.05, -0.75, 1.9, s * 0.15, 3.2);
          cham(k, s * 1.05, -0.78, GOLD, 0, 3.4, s < 0 ? 0 : -1);
        });
    },
  },
  20: {
    ten: "đuôi ngựa phiêu dật",
    cho: "nam",
    dai: 0.8,
    rong: 0.6,
    mai: "lech",
    mai_ben: 0.95,
    bui: null,
    // đuôi ngựa buộc cao thẳng mượt, hai dây lụa dài bay theo
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        k.lon([[0, -1.45, 0.32], [0, -0.5, 0.5], [l * 0.5, 1, 0.5], [l, 2.75, 0.12]], 2); // prettier-ignore
        k.day(0, -1.05, 0.42, 3);
        hai((s) => k.lua(s * 0.5, -0.95, 1.9, s * 0.35 + l, 3));
      } else if (dir === "right") {
        k.lon([[-0.45, -1.4, 0.3], [-1.08, -1.3, 0.38], [-1.22, -0.1, 0.37], [-1.24 - l * 0.5, 1.4, 0.32], [-1.1 - l, 2.6, 0.1]], 1); // prettier-ignore
        for (const v of [0, 0.35]) k.lua(-0.75, -1 + v, 1.5, -0.85 - l, 2 + v);
      } else
        k.lon([[0.2, -1.4, 0.3], [0.95, -1.4, 0.36], [1.28, -0.4, 0.33], [1.28 + l * 0.5, 0.9, 0.29], [1.2 + l, 2, 0.1]], 1); // prettier-ignore
    },
    truoc(k, dir) {
      const x = dir === "down" ? 0.1 : -0.4;
      k.bau(x, -1.3, 0.42, 0.34, 3);
      k.day(x, -1.02, 0.4, 3.3);
    },
  },
};
/** Quai tóc: vòng hở uốn từ búi ra ngoài rồi quặp về đầu. */
function quai(k, s, d) {
  k.lon(
    [
      [s * 0.35, -1.25, 0.2],
      [s * 0.85, -1.85, 0.22],
      [s * 1.35, -1.45, 0.22],
      [s * 1.05, -0.95, 0.2],
    ],
    d,
  );
}
/** Vòng hoa: nền lá màu phụ, ba bông đỏ nhuỵ vàng và bông trắng xen kẽ. */
function vongHoa(k, d, v, ngang = false) {
  const n = Math.round(k.R * 0.95);
  for (let i = -n; i < n; i++) {
    const cong = Math.round((i / n) ** 2 * 1.4);
    cham(k, 0, v, SUB, i % 2 ? 2 : 1, d, i, cong);
    if (i % 3 === 0) cham(k, 0, v, WHITE, 0, d, i, cong - 1);
  }
  for (const u of ngang ? [-0.45, 0.4] : [-0.62, 0.62]) hoa(k, u, v + 0.12, d + 0.5);
}
/** Kim quan: chụp vàng bo tròn ôm búi tóc, đỉnh búi nhô lên, trâm ngọc xuyên ngang, viên ngọc đỏ giữa (răng nhọn thì ra vương miện). */
function kimQuan(k, u, d) {
  k.bau(u, -1.5, 0.36, 0.44, d);
  [3, 4, 4, 4, 3].forEach((hw, j) => {
    for (let i = -hw; i < hw; i++)
      cham(k, u, -1.02, GOLD, j === 0 ? 2 : i < -hw / 3 ? 0 : i > hw / 2 ? 2 : 1, d + 1, i, -j);
  });
  for (let i = 4; i < 7; i++)
    for (const x of [-i, i - 1]) cham(k, u, -1.02, SUB, x < 0 ? 0 : 1, d + 0.5, x, -2);
  for (const [i, t] of [[-1, 0], [0, 1]]) for (const h of [2, 1]) cham(k, u, -1.02, LIP, h > 1 ? t : 1, d + 2, i, -h); // prettier-ignore
}
export const MA_TOC_MOI_2 = Object.keys(TOC_MOI_2).map(Number);

/** `them` nhận bút `c` của `matTile`; nhìn ngang chỉ có MỘT mắt (`c.trong.length === 1`). */
export const MAT_MOI_2 = {
  13: {
    ten: "lôi văn",
    cho: "nam",
    may: [
      [-2, 3],
      [-2, 3],
      [-3, 3],
    ],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // tia sét vàng giữa trán, vệt vàng dưới đuôi mắt
    them(c) {
      const [a, b] = [c.giua[0], c.giua.at(-1)];
      for (const [x, y, t] of [[b, -4, 0], [a, -3, 0], [b, -2, 1], [a, -1, 1]]) c.cham(x, y, GOLD, t); // prettier-ignore
      for (const x of c.ngoai) c.cham(x, c.day + 1, GOLD, 1);
    },
  },
  14: {
    ten: "điệp trang",
    cho: "nu",
    may: [null, [-4, 1], [-4, 1]],
    duoi: -1,
    mo: 1,
    mi_day: true,
    moi: [[0, 0, 1]],
    ma_hong: true,
    // phấn mắt hồng toả lên đuôi mày, hạt vàng dưới mắt, ấn hoa vàng
    them(c) {
      for (const [x, s] of c.trong) {
        c.cham(x + s, -1, LIP, 0);
        c.cham(x + s * 2, -1, LIP, 1);
        c.cham(x + s * 2, -2, LIP, 0);
        c.cham(x + s, c.day + 1, GOLD, 0);
      }
      for (const x of c.giua) c.cham(x, -2, GOLD, 0);
    },
  },
  15: {
    ten: "hồ mị",
    cho: "nu",
    may: [null, [-2, 2], [-3, 2]],
    duoi: null,
    mo: 1,
    moi: [
      [0, 0, 1],
      [1, -1, 2],
    ],
    // kẻ mắt đỏ hất lên, ấn lửa ba điểm, răng nanh nhỏ
    them(c) {
      for (const [x, s] of c.trong) {
        c.cham(x + s * 2, 0, LIP, 1);
        c.cham(x + s * 2, c.day, LIP, 1);
        c.cham(x + s * 2, -1, LIP, 2);
      }
      c.cham(c.giua[0], -3, LIP, 1);
      for (const x of c.giua) c.cham(x, -2, LIP, x === c.giua[0] ? 2 : 1);
      if (c.trong.length > 1) c.cham(c.giua.at(-1) + 1, c.my, WHITE, 0);
    },
  },
  16: {
    ten: "độc nhãn",
    cho: "nam",
    may: [
      [-2, 3],
      [-2, 3],
      [-2, 3],
    ],
    duoi: null,
    mo: 1,
    moi: [
      [0, 0, 2],
      [1, 0, 3],
    ],
    // bịt mắt da đen một bên, dây chéo qua trán; nhìn ngang chỉ thấy dây vòng thái dương
    them(c) {
      if (c.trong.length === 1) {
        for (let i = -1; i < 2; i++) c.cham(c.ngoai[0] + i, -2, GRIP, 2);
        return;
      }
      const [x, s] = c.trong[1];
      for (let i = 0; i < 3; i++)
        for (let y = -1; y <= c.day; y++) c.cham(x + s * i, y, GRIP, i === 1 && y === 0 ? 1 : 3);
      c.cham(x + s, c.day + 1, GRIP, 2);
      for (let i = 1; i < 6; i++) c.cham(x - s * i, -1 - Math.ceil(i / 2), GRIP, 2);
    },
  },
  17: {
    ten: "râu quai nón",
    cho: "nam",
    may: [
      [-2, 3],
      [-2, 3],
      [-2, 3],
    ],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 2]],
    // râu ôm kín hàm từ tóc mai xuống cằm, chừa miệng
    them(c) {
      if (c.trong.length === 1) {
        const x = c.giua[0];
        for (const [i, y, t] of [[-4, -1, 1], [-3, -1, 1], [-4, 0, 2], [-3, 0, 1], [-2, 0, 1], [-3, 1, 2], [-2, 1, 2], [-1, -1, 1], [0, -1, 1]]) c.cham(x + i, c.my + y, HAIR, t); // prettier-ignore
        return;
      }
      const [a, b] = [c.giua[0], c.giua.at(-1)];
      for (const [i, y, t] of [
        [3, -1, 1],
        [2, 0, 1],
        [3, 0, 2],
        [1, 1, 1],
        [2, 1, 2],
        [0, 1, 1],
        [1, -1, 1],
        [0, -1, 1],
      ]) {
        c.cham(a - i, c.my + y, HAIR, t);
        c.cham(b + i, c.my + y, HAIR, t);
      }
      for (const x of c.giua) c.cham(x, c.my + 2, HAIR, 2);
    },
  },
  18: {
    ten: "bán diện ma văn",
    cho: "chung",
    may: [
      [-2, 2],
      [-3, 3],
      [-3, 3],
    ],
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2]],
    // hoa văn đỏ sẫm bò khắp MỘT bên mặt: từ trán qua mắt xuống hàm
    them(c) {
      const [x, s] = c.trong.at(-1);
      for (const [i, y, t] of [[0, -4, 1], [1, -3, 2], [0, -2, 1], [2, -1, 1], [1, -1, 2]]) c.cham(x + s * i, y, LIP, t); // prettier-ignore
      for (const [i, j, t] of [[0, 1, 2], [2, 1, 1], [1, 2, 2], [2, 2, 1], [0, 2, 1], [1, 3, 1]]) c.cham(x + s * i, c.day + j, LIP, t); // prettier-ignore
    },
  },
};
export const MA_MAT_MOI_2 = Object.keys(MAT_MOI_2).map(Number);
