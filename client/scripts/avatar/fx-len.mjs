// Vệt chém và quét khi QUAY LƯNG (hướng lên), QUYET_DINH_M3 mục 106 điểm 4: vệt nằm TRƯỚC mặt nhân vật, tức trọn phía trên và hai bên đầu; mép trong không chạm tóc, trâm.
// Cung cũ của FX-01 / FX-04 đi ngang giữa đầu nên bị đọc thành ở sau đầu. Cung ở đây tính từ TÂM ĐẦU của đúng khung đó (người bước tới, nhún, thì cung theo).
// Cùng dạng trả về với `slashFx` (`{ tone, w, h, le, ly, cat }`), tô bằng `paintFx`; lề riêng rộng hơn, đối xứng.

/** Lề [ngang, dọc] của ô vệt quanh khung thân 40x52. */
export const LEN_LE = [20, 26];
/** Khoảng trống giữa tâm đầu và mép trong của cung (px): ngang / lên trên. Nửa đầu kèm tóc rộng 8, búi và trâm cao 11 trên tâm đầu. */
const TRONG = { slash: [12.5, 15.5], cast_sweep: [16, 15] };
/** Bề dày ở mép dẫn; góc màn hình đầu -> cuối (0 = phải, -90 = lên, -180 = trái): tay kiếm ở bên phải. */
const CUNG = {
  slash: { day: 9, goc: [-2, -178] },
  cast_sweep: { day: 8, goc: [4, -184] },
};
/** Từng khung vệt cũ: chỗ mép dẫn, chỗ đuôi tan hết (phần cung), độ sáng. */
const NHIP = {
  slash: {
    2: { dau: 0.66, duoi: 0, tuoi: 1 },
    3: { dau: 1, duoi: 0.16, tuoi: 0.95 },
    4: { dau: 1, duoi: 0.55, tuoi: 0.45 },
  },
  cast_sweep: { 1: { dau: 0.62, duoi: 0, tuoi: 1 }, 2: { dau: 1, duoi: 0.14, tuoi: 0.92 } },
};

/**
 * Góc chéo (mục 106 điểm 2): chéo lên thì cung lên xoay về phía mặt quay, vẫn vòng quanh ĐẦU; chéo xuống thì cung vòng trước ngực (tâm hạ `ha` px dưới tâm đầu, bán kính trong riêng).
 */
const HUONG = {
  up: {},
  up_right: { goc: [22, -132] },
  down_right: { goc: [128, -30], trong: [14, 10], ha: 15 },
};
/** `dau` = tâm đầu {x, y} trong khung thân. `cu` = cột vệt của bộ cũ (`VET_CHEM` / `VET_NIEM`). */
export function vetLen(S, anim, cu, dau, dir = "up") {
  const [le, ly] = LEN_LE;
  const [w, h] = [S.W + 2 * le, S.H + 2 * ly];
  const tone = new Int8Array(w * h).fill(-1);
  const N = NHIP[anim]?.[cu];
  let cat = 0;
  if (!N) return { tone, w, h, le, ly, cat };
  const H = HUONG[dir];
  const [rx, ry] = H.trong ?? TRONG[anim];
  const { day } = CUNG[anim];
  const goc = H.goc ?? CUNG[anim].goc;
  for (let y = -4; y < h + 4; y++)
    for (let x = -4; x < w + 4; x++) {
      const dx = x + 0.5 - le - dau.x;
      const dy = y + 0.5 - ly - dau.y - (H.ha ?? 0);
      // góc tính trên hình tròn (bỏ dẹt), đo từ đầu cung ngược chiều kim đồng hồ
      const a = (Math.atan2(dy / ry, dx / rx) * 180) / Math.PI;
      const g = goc[0] - ((((goc[0] - a) % 360) + 360) % 360);
      const p = (g - goc[0]) / (goc[1] - goc[0]);
      if (p < N.duoi || p > N.dau) continue;
      const moi = (p - N.duoi) / (N.dau - N.duoi); // 0 ở đuôi, 1 ở mép dẫn
      const q = Math.hypot(dx / rx, dy / ry);
      const r = (q - 1) * (Math.hypot(dx, dy) / q); // khoảng cách ra ngoài mép trong
      // trăng khuyết: đuôi mảnh và áp mép ngoài, dày dần về mép dẫn rồi vuốt nhọn
      const nhon = Math.min(1, (1 - moi) / 0.12);
      const hien = day * (0.16 + 0.84 * moi ** 0.8) * (0.35 + 0.65 * nhon);
      const ngoai = day - r;
      if (r < 0 || ngoai < 0 || ngoai > hien) continue;
      const v = N.tuoi * (0.3 + 0.7 * moi) * (1 - 0.5 * (ngoai / hien));
      if (x < 0 || y < 0 || x >= w || y >= h) {
        cat++;
        continue;
      }
      tone[y * w + x] = v > 0.56 ? 0 : v > 0.32 ? 1 : v > 0.14 || (x + y) % 2 === 0 ? 2 : -1;
    }
  return { tone, w, h, le, ly, cat };
}
