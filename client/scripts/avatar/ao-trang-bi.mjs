// Áo THEO TRANG BỊ (NV-03, #2378): ba áo bào có hoạ tiết lấy từ TÊN món đồ (ghi chú của người dùng ở thẻ NV-03: "vẽ lại cho đẹp hơn, nhiều hiệu ứng hơn,
// hoạ tiết theo tên gọi của trang bị"). Cùng dạng bảng với `OUTFITS`, thêm `ve(L, S, J, V)`: nét riêng vẽ trên lớp y phục (vẫn là dải màu, nhuộm được),
// và một lớp HIỆU ỨNG nhẹ lặp bốn nhịp (`hieuUngAo`) vẽ đè sau khi ghép. CHƯA vào gói game: chỉ ở trang duyệt.
import { PART, RAMP } from "./layers.mjs";
import { Surface } from "./surface.mjs";

const du = (n, m) => ((n % m) + m) % m;
const { MAIN, SUB, WHITE, GOLD } = RAMP;
const TAY = [PART.ARM_R, PART.ARM_L];
const THAN = [PART.TORSO, PART.SKIRT];

/** Duyệt mọi điểm đang mang dải CHÍNH của các phần `parts`. */
const quaMain = (L, parts, fn) => {
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) {
      const i = y * L.w + x;
      if (L.ramp[i] === MAIN && parts.includes(L.part[i])) fn(x, y, L.part[i], L.tone[i]);
    }
};
/** Lông xù ở cổ tay: hai hàng trắng quanh bàn tay. */
const longTay = (L, S, J) => {
  for (const [A, part] of [
    [J.armR, PART.ARM_R],
    [J.armL, PART.ARM_L],
  ])
    for (let y = 0; y < L.h; y++)
      for (let x = 0; x < L.w; x++) {
        const d = Math.hypot(x + 0.5 - A.hand.x, y + 0.5 - A.hand.y);
        if (d < 5.4 && L.ramp[y * L.w + x] === SUB) L.decal(x, y, WHITE, part, d > 4.2 ? 0 : 1);
      }
};

export const OUTFITS_TB = {
  // Thố Nhung Bào: áo lông thỏ. Cổ, cổ tay, gấu viền lông trắng dày; vạt lấm tấm sợi nhung; sau lưng đính đuôi thỏ tròn; đai xanh cỏ có hai quả bông
  tho_nhung_bao: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "long",
    long_gau: true,
    nam: { sleeve: { len: 0.78, flare: 1.9 }, skirt: { len: 1.67, flare: 1.8 } },
    nu: { sleeve: { len: 0.82, flare: 2.2 }, skirt: { len: 1.59, flare: 2.4 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      // sợi nhung: vạch ngắn so le, sáng một bên tối một bên
      quaMain(L, THAN, (x, y) => {
        const p = du(x - cx + (Math.floor((y - yW) / 3) & 1 ? 2 : 0), 5);
        if (du(y - yW, 3) === 0 && p === 0) L.decal(x, y, MAIN, L.part[y * L.w + x], 2);
        if (du(y - yW, 3) === 1 && p === 1) L.decal(x, y, WHITE, L.part[y * L.w + x], 0);
      });
      longTay(L, S, J);
      if (J.dir === "up") {
        // đuôi thỏ
        const ty = yW + 5;
        for (let y = -2; y <= 2; y++)
          for (let x = -2; x <= 2; x++)
            if (x * x + y * y < 7)
              L.decal(cx + x, ty + y, WHITE, PART.SKIRT, x + y > 1 ? 2 : x + y < -1 ? 0 : 1);
      } else {
        // hai quả bông buông từ đai
        const bx = J.dir === "right" ? cx + 1 : cx + 2;
        for (const [dx, dai] of [
          [0, 5],
          [3, 7],
        ]) {
          for (let i = 1; i < dai; i++) L.decal(bx + dx, yW + i, SUB, PART.SKIRT, 1);
          for (let y = 0; y < 2; y++)
            for (let x = 0; x < 2; x++)
              if (yW + dai + y < bottom - 3)
                L.decal(bx + dx + x, yW + dai + y, WHITE, PART.SKIRT, x + y > 1 ? 2 : 0);
        }
      }
    },
  },
  // Hắc Hổ Bào: áo da hổ đen. Vằn vàng nhọn mọc từ hai sườn vạt và ống tay; vai vểnh đính NANH trắng; giữa đai là đầu hổ vàng
  hac_ho_bao: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "nhon",
    nam: { sleeve: { len: 0.74, flare: 1.3 }, skirt: { len: 1.68, flare: 1.7 } },
    nu: { sleeve: { len: 0.78, flare: 1.6 }, skirt: { len: 1.62, flare: 2.2 } },
    ve(L, S, J, { rows, yW, top, bottom }) {
      // mỗi vằn là một nét liềm: gốc dày ở mép vạt, đầu nhọn chúc xuống giữa thân (bảy hàng một vằn, hai hàng nền chen giữa)
      for (const [y, lo, hi] of rows) {
        const r = y - top - 2;
        if (r < 0 || y > bottom - 2) continue;
        const rong = (hi - lo) / 2 - 1;
        const vet = (nhip, dat) => {
          const [tu, den] = [
            [0, 3],
            [0, 4],
            [2, 6],
            [4, 7],
            [6, 7],
            [0, 0],
            [0, 0],
          ][nhip];
          for (let i = tu; i < Math.min(rong, den); i++) dat(i);
        };
        vet(du(r, 7), (i) => L.decal(lo + 1 + i, y, SUB, PART.SKIRT, i < 3 ? 0 : 1));
        // sườn phải lệch nửa nhịp
        vet(du(r + 4, 7), (i) => L.decal(hi - 1 - i, y, SUB, PART.SKIRT, i < 3 ? 2 : 1));
      }
      quaMain(L, TAY, (x, y) => {
        if (du(y * 2 + x, 7) < 2) L.decal(x, y, SUB, L.part[y * L.w + x], 1);
      });
      // nanh dưới khoác vai
      const yV = Math.round(J.shC.y);
      const nua = Math.round(J.dir === "right" ? J.G.chestD : J.G.shHW);
      for (const dx of [-nua, -nua + 3, nua - 3, nua])
        for (let i = 0; i < 3; i++)
          L.decal(Math.round(J.shC.x) + dx, yV + 2 + i, WHITE, PART.VAI, i < 2 ? 0 : 1);
      if (J.dir === "up") return;
      // đầu hổ ở khoá đai: tai, mắt, mõm
      const bx = Math.round(J.waistC.x) + (J.dir === "right" ? 1 : -2);
      const HO = ["#..#", "####", "o##o", ".##."];
      HO.forEach((h, j) =>
        [...h].forEach((c, i) => {
          for (const p of [PART.TORSO, PART.SKIRT])
            if (c !== ".") L.decal(bx + i, yW - 1 + j, GOLD, p, c === "o" ? 3 : j < 2 ? 0 : 1);
        }),
      );
    },
  },
  // Xích Lân Bào: áo kết vảy mãng. Vảy xếp ngói phủ khắp thân + tay, mỗi vảy có sống sáng và mép tối; gấu + vai viền vàng
  xich_lan_bao: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "mui",
    kim_vai: true,
    kim_gau: true,
    boi: true,
    nam: { sleeve: { len: 0.82, flare: 1.9 }, skirt: { len: 1.66, flare: 1.9 } },
    nu: { sleeve: { len: 0.86, flare: 2.2 }, skirt: { len: 1.58, flare: 2.5 } },
    ve(L, S, J, { yW }) {
      const cx = Math.round(J.hipC.x);
      // vảy ngói 4x3 so le: hai vách + đáy cong tối, đốm sáng ở giữa mặt vảy
      const VAY = ["2101", "2111", "1222"];
      quaMain(L, [...THAN, ...TAY], (x, y, part, tone) => {
        const h = du(y - yW, 3);
        const c = du(x - cx + (Math.floor((y - yW) / 3) & 1 ? 2 : 0), 4);
        const t = Number(VAY[h][c]);
        // giữ khối: bên tối của áo tối thêm một bậc, không sáng ngược
        L.decal(x, y, MAIN, part, tone === 2 ? Math.max(1, t) : t);
      });
    },
  },
};

/** Màu gốc (chính, phụ) của từng áo. */
export const AO_TB_MAU = {
  tho_nhung_bao: [0xe9dcc2, 0x4ba368],
  hac_ho_bao: [0x3b3430, 0xe8a838],
  xich_lan_bao: [0xb8302a, 0x5c1420],
};
export const MA_AO_TB = Object.keys(OUTFITS_TB);

/** Hạt của lớp hiệu ứng: [x so với tâm, y so với chân lúc nhịp 0, dạt ngang mỗi nhịp, pha]. */
const HAT = [
  [-14, 22, 1, 0],
  [13, 30, -1, 1],
  [-11, 38, 1, 2],
  [15, 14, -1, 3],
  [-16, 10, 1, 1],
];
/**
 * Hiệu ứng nhẹ quanh áo, lặp bốn nhịp (`f` 0..3), cỡ khung thân: nhung bay rơi | mắt hổ loé + vệt vuốt vàng | tàn lửa bốc lên.
 * Chỉ vẽ ở RÌA (cách tâm >= 10 px) để không che mặt và tay.
 */
export function hieuUngAo(S, id, f) {
  const s = new Surface(S.W, S.H);
  const cx = S.W / 2;
  const chan = S.H - 4;
  const k = S.H / 52;
  HAT.forEach(([dx, dy, troi, pha], i) => {
    const t = du(f + pha, 4);
    const x = Math.round(cx + dx * k + troi * (t - 1.5) * 0.8);
    if (id === "tho_nhung_bao") {
      // túm lông nhỏ rơi chậm
      const y = Math.round(chan - dy * k + t * 2);
      s.set(x, y, 0xffffff, 235);
      s.set(x + 1, y, 0xfff6e4, 200);
      if (i % 2) s.set(x, y - 1, 0xfff6e4, 150);
    } else if (id === "xich_lan_bao") {
      // tàn lửa bốc lên, càng cao càng sẫm và nhỏ
      const y = Math.round(chan - dy * k - t * 3);
      s.set(x, y, [0xffe08a, 0xffb040, 0xff6a24, 0xc82c1c][t], 255 - t * 30);
      if (t < 2) s.set(x, y + 1, 0xff8a30, 200);
    }
  });
  if (id === "hac_ho_bao" && f > 0) {
    // ba vệt vuốt cong LIỀN nét, thuôn hai đầu, loé lần lượt trái rồi phải
    const ben = f === 2 ? 1 : -1;
    const a = f === 3 ? 110 : 245;
    for (let v = 0; v < 3; v++)
      for (let i = 0; i <= 9; i++) {
        const x = Math.round(cx + ben * (11.5 + v * 2.6 + Math.sin((i / 9) * Math.PI) * 1.6) * k);
        const y = Math.round(chan - (25 - i - v) * k);
        s.set(x, y, i > 1 && i < 7 ? 0xfff0b8 : 0xe8a838, a);
      }
  }
  if (id === "xich_lan_bao") {
    // ánh vảy: một đốm sáng chữ thập chạy quanh vạt
    const [gx, gy] = [
      [4, 12],
      [-1, 17],
      [2, 8],
      [5, 20],
    ][f];
    const x = Math.round(cx + gx * k);
    const y = Math.round(chan - gy * k);
    s.set(x, y, 0xffffff);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      s.set(x + dx, y + dy, 0xffd070, 200);
  }
  return s;
}
