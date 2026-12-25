// Y phục 9-12 và hài 7-9 cho màn tạo nhân vật (QUYET_DINH_M3 mục 96.4, #2003 lát 2): bộ KHỞI ĐẦU để người mới có cái chọn, y phục đã duyệt 25/12/2026 và vào gói game (#2845), hài CHỜ DUYỆT.
// Để RIÊNG khỏi `OUTFITS_NT` / `HAI` vì hai bảng đó phải khớp từng mã với `COSMETICS`; khi món vào `shared/` thì dời dòng sang bảng kia.
// Cùng dạng bảng với `OUTFITS` / `HAI`; nét riêng vẽ bằng `ve` trên chính lớp đó (dải màu quy ước, nhuộm được). `cho` = giới nên khai ở `for`.
import { drawLeg, Layer, lerp, PART, RAMP } from "./layers.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];
const du = (n, m) => ((n % m) + m) % m;

/** Duyệt mọi điểm đã có của các phần `parts`: `fn(x, y, phần, dải, sắc)`. */
export function qua(L, parts, fn) {
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x;
      if (L.ramp[i] >= 0 && parts.includes(L.part[i])) fn(x, y, L.part[i], L.ramp[i], L.tone[i]);
    }
}
/** Quần dài dưới vạt ngắn: ống quần màu phụ, cẳng chân quấn xà cạp trắng. Chỉ lấp chỗ vạt áo để trống, dừng ở miệng hài. */
export function quan(L, S, J) {
  const nen = J.hipC.d - 0.6;
  for (const [side, part, G, K] of [
    [1, PART.LEG_R, J.legR, J.legL],
    [-1, PART.LEG_L, J.legL, J.legR],
  ]) {
    const P = new Layer(S.W, S.H);
    drawLeg(P, S, J, side, SUB, 0.8, 0, 1.2);
    drawLeg(P, S, J, side, WHITE, 0.45, 1.05, 1.5, 0.1);
    const xa = G.knee.d < K.knee.d ? 0.4 : 0;
    qua(P, [part], (x, y, p, r, t) => {
      if (L.at(x, y) >= 0 && THAN.concat(TAY).includes(L.part[y * L.w + x])) return;
      if (x > 0 && x < S.W - 1) L.put(x, y, r, t, p, nen - xa);
    });
  }
}
/** Quấn cổ tay: băng trắng có một nấc tối, tính từ bàn tay ngược lên cẳng tay. */
function quanTay(L, J, dai) {
  for (const [A, part] of [
    [J.armR, PART.ARM_R],
    [J.armL, PART.ARM_L],
  ])
    qua(L, [part], (x, y) => {
      const d = Math.hypot(x + 0.5 - A.hand.x, y + 0.5 - A.hand.y);
      if (d < dai) L.decal(x, y, WHITE, part, Math.floor(d) % 3 === 2 ? 2 : 0);
    });
}
/** Dải lụa vắt khuỷu tay buông xuống hai bên. */
function khanVat(L, S, J, dai) {
  for (const [A, side] of [
    [J.armR, 1],
    [J.armL, -1],
  ]) {
    if (J.dir === "right" && side < 0) continue;
    const ra = J.dir === "right" ? -1 : Math.sign(A.elbow.x - J.waistC.x) || side;
    const y0 = Math.round(A.elbow.y);
    for (let i = 0; i < dai; i++) {
      const x = Math.round(A.elbow.x + ra * (0.6 + Math.sin((i / dai) * 4.5) * 1.4));
      for (let w = 0; w < 2; w++) {
        const cx = x + (ra < 0 ? -w : w);
        if (cx > 0 && cx < S.W - 1 && y0 + i < S.ground - 2)
          L.put(cx, y0 + i, WHITE, w ? 1 : 0, PART.CHOANG, A.elbow.d + 1.2);
      }
    }
  }
}

export const OUTFITS_KD = {
  // áo ngắn ngang đùi, quần dài, tay và ống chân quấn băng: người tập võ
  9: {
    ten: "Võ phục luyện công",
    id: "outfit_vo_phuc",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.62, flare: 0.4 }, skirt: { len: 0.62, flare: 1.2 } },
    nu: { sleeve: { len: 0.66, flare: 0.5 }, skirt: { len: 0.7, flare: 1.7 } },
    ve(L, S, J, { yW }) {
      quanTay(L, J, S.headR * 0.75);
      quan(L, S, J);
      // đuôi đai dài bay lệch một bên
      if (J.dir !== "right") {
        const x = Math.round(J.waistC.x) + (J.dir === "down" ? 1 : -2);
        for (let i = 1; i < S.headR; i++) L.decal(x + (i > 3 ? 1 : 0), yW + i, SUB, PART.SKIRT, 0);
      }
    },
  },
  // áo khoác đối khâm mở thẳng trước ngực, lộ áo trong trắng, tay rất rộng: thư sinh
  10: {
    ten: "Nho sam đối khâm",
    id: "outfit_nho_sam",
    cho: "chung",
    collar: null,
    belt: false,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.94, flare: 2.9 }, skirt: { len: 1.71, flare: 1.5 } },
    nu: { sleeve: { len: 0.94, flare: 3 }, skirt: { len: 1.63, flare: 2.1 } },
    ve(L, S, J, { rows, yW, bottom }) {
      const yS = Math.round(J.shC.y) - 1;
      if (J.dir === "up") {
        // cổ sau + sống áo
        for (let y = yW - 2; y < bottom - 1; y++)
          for (const p of THAN) L.decal(Math.round(J.hipC.x), y, MAIN, p, 2);
        return;
      }
      const vat = new Map(rows.map(([y, lo, hi]) => [y, [lo, hi]]));
      for (let y = yS; y < bottom; y++) {
        const t = Math.min(1, (y - yS) / Math.max(1, yW - yS));
        const [lo, hi] = vat.get(y) ?? [0, 0];
        if (J.dir === "down") {
          const c = Math.round(y <= yW || !hi ? lerp(J.shC.x, J.waistC.x, t) : (lo + hi) / 2);
          // khe hở rộng dần về gấu; hai nẹp màu phụ chạy suốt từ cổ
          const n = y <= yW ? 1 : 1 + Math.round(((y - yW) / (bottom - yW)) * 1.4);
          for (const p of THAN) {
            for (let x = c - n; x < c + n; x++) L.decal(x, y, WHITE, p, x < c ? 0 : 1);
            L.decal(c - n - 1, y, SUB, p, 0);
            L.decal(c + n, y, SUB, p, 1);
          }
        } else {
          const c = Math.round(y <= yW || !hi ? J.shC.x + lerp(1, J.G.waistD, t) : hi - 1);
          for (const p of THAN) {
            L.decal(c, y, WHITE, p, 0);
            L.decal(c - 1, y, SUB, p, 1);
          }
        }
      }
      // dây lưng của áo trong
      if (J.dir === "down")
        for (const x of [-1, 0]) L.decal(Math.round(J.waistC.x) + x, yW, SUB, PART.TORSO, 2);
    },
  },
  // váy cạp cao tới ngực, thân trên khác màu, nếp ly dọc, dải lụa vắt tay
  11: {
    ten: "Nhu quần lụa",
    id: "outfit_nhu_quan",
    cho: "nu",
    collar: null,
    belt: false,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.86, flare: 1.8 }, skirt: { len: 1.66, flare: 1.9 } },
    nu: { sleeve: { len: 0.86, flare: 2 }, skirt: { len: 1.6, flare: 2.9 } },
    ve(L, S, J, { rows, yW, top, bottom }) {
      const yS = Math.round(J.shC.y) - 1;
      const cap = Math.round(lerp(yS, yW, 0.52));
      const cx = Math.round(J.shC.x);
      qua(L, [PART.TORSO], (x, y, p) => {
        if (y < cap) L.decal(x, y, SUB, p);
      });
      qua(L, TAY, (x, y, p) => L.decal(x, y, SUB, p));
      // cạp váy trắng, nơ buông trước ngực
      for (let x = 0; x < S.W; x++) L.decal(x, cap, WHITE, PART.TORSO);
      if (J.dir !== "up") {
        const nx = cx + (J.dir === "right" ? 1 : 0);
        for (let i = 1; i < S.headR; i++)
          for (const p of THAN) {
            L.decal(nx - 1, cap + i, WHITE, p, 0);
            if (i < S.headR - 2) L.decal(nx + 1, cap + i, WHITE, p, 1);
          }
        // cổ chữ V lộ da áo lót
        for (let i = 0; i < cap - yS - 1; i++)
          for (let x = -1; x < 1; x++)
            if (J.dir === "down" && i < 2) L.decal(cx + x, yS + i, WHITE, PART.TORSO, 1);
      }
      // nếp ly: ba vạch tối toả từ cạp xuống gấu, mỗi vạch có mép sáng
      for (const [y, lo, hi] of rows) {
        for (const u of [0.2, 0.4, 0.6, 0.8]) {
          const x = Math.round(lerp(lo, hi, u));
          L.decal(x, y, MAIN, PART.SKIRT, 2);
          L.decal(x - 1, y, MAIN, PART.SKIRT, 0);
        }
        // hoa nhỏ rải gần gấu
        if (y === bottom - 3)
          for (const u of [0.3, 0.7]) {
            const x = Math.round(lerp(lo, hi, u));
            for (const [i, j] of [
              [0, 0],
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ])
              L.decal(x + i, y + j, i || j ? SUB : GOLD, PART.SKIRT, 0);
          }
      }
      khanVat(L, S, J, Math.round((bottom - top) * 1.05));
    },
  },
  // nửa sáng nửa tối chia dọc giữa thân, gấu đổi màu chéo nhau, huy hiệu âm dương
  12: {
    ten: "Lưỡng Nghi bào",
    id: "outfit_luong_nghi",
    cho: "chung",
    collar: null,
    belt: false,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.84, flare: 2.1 }, skirt: { len: 1.67, flare: 1.8 } },
    nu: { sleeve: { len: 0.88, flare: 2.4 }, skirt: { len: 1.59, flare: 2.4 } },
    ve(L, S, J, { rows, yW, bottom }) {
      const giua = new Map(rows.map(([y, lo, hi]) => [y, Math.round((lo + hi) / 2)]));
      const c0 = Math.round(J.shC.x);
      const c = (y) => (y > yW ? (giua.get(y) ?? c0) : c0);
      // bên PHẢI của nhân vật là nửa tối: nhìn thẳng ở bên trái hình, sau lưng ở bên phải, nhìn ngang là nửa lưng
      const toi = (x, y) => (J.dir === "up" ? x >= c(y) : x < c(y));
      qua(L, THAN, (x, y, p) => {
        const gau = p === PART.SKIRT && y >= bottom - 3;
        if (toi(x, y) !== gau) L.decal(x, y, SUB, p);
      });
      qua(L, [PART.ARM_R], (x, y, p) => L.decal(x, y, SUB, p));
      // nẹp giữa + đai trắng
      const yS = Math.round(J.shC.y) - 1;
      if (J.dir === "down")
        for (let y = yS; y < yW; y++) L.decal(c(y), y, WHITE, PART.TORSO, y < yS + 2 ? 0 : 1);
      for (let x = 0; x < S.W; x++) L.decal(x, yW, WHITE, PART.TORSO);
      // huy hiệu âm dương 5x5 dưới đai (nhìn thẳng và sau lưng), chấm vàng quanh viền
      if (J.dir === "right") {
        for (const i of [1, 2, 3]) L.decal(c0 + 1, yW + i, GOLD, PART.SKIRT, i & 1);
        return;
      }
      const HH = [".ggg.", "gwwbg", "gwbbg", "gwbbg", ".ggg."];
      const y0 = yW + 3;
      HH.forEach((h, j) =>
        [...h].forEach((k, i) => {
          if (k === ".") return;
          const [r, t] =
            k === "g" ? [GOLD, i + j < 4 ? 0 : 1] : k === "w" ? [WHITE, 0] : [WHITE, 3];
          for (const p of THAN) L.decal(c(y0 + j) - 2 + i, y0 + j, r, p, t);
        }),
      );
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_KD_MAU = {
  9: [0xb8663c, 0x3c4258],
  10: [0x8fb8a4, 0x2f5d56],
  11: [0xf0a8b4, 0x7a4a8c],
  12: [0xe8e6de, 0x3a3f56],
};

/** Hàng đế: điểm áp chót mỗi cột của bàn chân (điểm chót là nét viền). */
function de(L, S, G, part, ramp) {
  const y0 = Math.round(G.ankle.y);
  for (let x = 0; x < S.W; x++)
    for (let y = S.H - 1; y >= y0; y--)
      if (L.at(x, y) >= 0 && L.part[y * S.W + x] === part) {
        L.decal(x, y - 1, ramp, part, 0);
        break;
      }
}
export const HAI_KD = {
  // thân vải, đế trắng dày, cổ thấp
  7: {
    ten: "Hài vải đế bằng",
    id: "boots_vai",
    cho: "chung",
    co: 1.46,
    no: 0.4,
    vien: 1,
    ve: (L, S, J, { G, part }) => de(L, S, G, part, WHITE),
  },
  // bện cỏ: tất trắng, quai bắt chéo, sợi bện ở mũi
  8: {
    ten: "Giày cỏ bện",
    id: "boots_co",
    cho: "chung",
    co: 1.44,
    no: 0.3,
    vien: 1,
    ve(L, S, J, { G, part }) {
      const ay = Math.round(G.ankle.y);
      const ax = Math.round(G.ankle.x);
      qua(L, [part], (x, y, p, r) => {
        if (r !== MAIN) return;
        if (y < ay) L.decal(x, y, du(x - ax + y - ay, 3) === 0 ? MAIN : WHITE, p);
        else if (du(x - ax + y - ay, 2) === 0) L.decal(x, y, SUB, p, 0);
      });
    },
  },
  // ống lửng trên cổ chân, hai đai khoá ngang
  9: {
    ten: "Ủng da hai đai",
    id: "boots_ung_da",
    cho: "chung",
    co: 1.36,
    no: 0.5,
    vien: 1,
    ve(L, S, J, { G, part }) {
      const ay = Math.round(G.ankle.y);
      for (const v of [-2, 0])
        qua(L, [part], (x, y, p) => {
          if (y === ay + v) L.decal(x, y, SUB, p, x < G.ankle.x ? 0 : 1);
        });
    },
  },
};
export const HAI_KD_MAU = {
  7: [0x3d5a80, 0xe8dcc0],
  8: [0xc9a45c, 0x8a6a30],
  9: [0x4a3428, 0xc89048],
};

export const MA_OUTFIT_KD = Object.keys(OUTFITS_KD);
export const MA_HAI_KD = Object.keys(HAI_KD);
