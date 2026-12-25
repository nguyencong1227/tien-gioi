// Hài theo ngoại trang ô `boots` (#2001 L3): mỗi mã một dòng số, cùng khung xương và cùng cách đặt với hài mẫu L0 (mã 1).
// Bảng màu RIÊNG như hài mẫu: chính = da hài, phụ = viền cổ + mũi bọc (`HAI_MAU`), không đi theo màu áo.
import { HAI_KD } from "./do-khoi-dau.mjs";
import { Layer, PART, RAMP, bootsLayer, drawFoot, drawLeg } from "./layers.mjs";
import { HAI_SHOP } from "./shop.mjs";
import { HAI_TP2 } from "./trang-phuc-2.mjs";
import { HAI_TP3 } from "./trang-phuc-3.mjs";
import { HAI_TP4 } from "./trang-phuc-4.mjs";
import { HAI_TP5 } from "./trang-phuc-5.mjs";
import { HAI_TP6 } from "./trang-phuc-6.mjs";

/**
 * - `co`: ống hài bắt đầu ở đâu trên chân (1 = gối, 2 = cổ chân; hài mẫu 1,45; hài không cao quá khoảng 1,35 để không thành ủng kéo lên gối: QUYET_DINH_M3 mục 102.3)
 * - `no`: ống nở thêm bao nhiêu px so với chân
 * - `vien`: bề cao viền cổ (px, đo từ miệng ống xuống)
 * - `vay`: phủ vảy so le
 * - `mui`: mũi hài bọc màu phụ; `venh` px vểnh lên ở hướng ngang
 */
export const HAI = {
  // Hài xích mãng: da vảy đỏ ngang cổ chân, cổ viền vàng mảnh, mũi bọc nanh
  3: { co: 1.42, no: 0.4, vien: 1, vay: true, mui: true, venh: 1.4 },
};
/** Màu thật (chính, phụ) của hài ngoại trang; client nhuộm lớp `boots` bằng đúng cặp này. */
export const HAI_MAU = { 3: [0xa83a30, 0xe6bc62] };
export const MA_HAI = ["1", ...Object.keys(HAI)];

/** Vảy so le tính từ CỔ CHÂN của từng khung (không theo toạ độ khung), nên không nhấp nháy khi chân đi. */
function vay(L, S, G, part) {
  const ax = Math.round(G.ankle.x);
  const ay = Math.round(G.ankle.y);
  for (let y = ay - Math.ceil(S.shin) - 2; y <= ay + S.footH; y++)
    for (let x = ax - 12; x <= ax + 12; x++) {
      const hang = y - ay;
      if (hang & 1) continue;
      const le = (hang >> 1) & 1;
      if (((x - ax + le) & 1) === 0 && L.at(x, y) === RAMP.MAIN) L.decal(x, y, RAMP.MAIN, part, 2);
    }
}

/** Vân mây thêu ở cổ chân: MỘT cuộn nhỏ màu phụ, tính từ cổ chân như vảy nên đi theo chân. */
const VAN = [
  [-1, -2],
  [0, -2],
  [1, -1],
];
function vanMay(L, G, part) {
  const ax = Math.round(G.ankle.x);
  const ay = Math.round(G.ankle.y);
  for (const [dx, dy] of VAN) L.decal(ax + dx, ay + dy, RAMP.SUB, part, 0);
}

/** Viền cổ: `vien` px trên cùng của ống, đo DỌC ống chân nên chân co hay duỗi viền vẫn nằm đúng miệng hài. */
function vienCo(L, S, G, part, H) {
  const dx = G.ankle.x - G.knee.x;
  const dy = G.ankle.y - G.knee.y;
  const n = Math.hypot(dx, dy) || 1;
  const doc = [];
  for (let y = 0; y < S.H; y++)
    for (let x = 0; x < S.W; x++)
      if (L.at(x, y) >= 0 && L.part[y * S.W + x] === part)
        doc.push([x, y, ((x + 0.5 - G.knee.x) * dx + (y + 0.5 - G.knee.y) * dy) / n]);
  const dau = Math.min(...doc.map((d) => d[2]));
  for (const [x, y, t] of doc)
    if (t < dau + H.vien) L.decal(x, y, H.long ? RAMP.WHITE : RAMP.SUB, part, H.long ? 0 : -1);
}

/** Lớp hài mã `ma` của một khung. */
export function haiLayer(S, J, ma = "1") {
  if (String(ma) === "1") return bootsLayer(S, J);
  const H =
    HAI[ma] ??
    HAI_SHOP[ma] ??
    HAI_KD[ma] ??
    HAI_TP2[ma] ??
    HAI_TP3[ma] ??
    HAI_TP4[ma] ??
    HAI_TP5[ma] ??
    HAI_TP6[ma];
  const L = new Layer(S.W, S.H);
  for (const side of [1, -1]) {
    const G = side > 0 ? J.legR : J.legL;
    const part = side > 0 ? PART.LEG_R : PART.LEG_L;
    // ống nở, thu lại ở cổ chân (thế đâm: gót chân sau nằm sát mép khung)
    drawLeg(L, S, J, side, RAMP.MAIN, H.no, H.co, 1.7, 0.05);
    drawLeg(L, S, J, side, RAMP.MAIN, 0.35, 1.7, 2, 0.05);
    drawFoot(L, S, J, side, RAMP.MAIN, 0.3, 0.05);
    if (H.mui) {
      // mũi bọc: phần ngoài cùng của bàn chân (hướng lên thì bàn chân tự che); nhìn ngang thì vểnh lên
      const r = S.footH / 2 + 0.55;
      const y = Math.min(S.ground - 0.3 - r, G.toe.y + S.footH / 2);
      const v = J.dir === "right" ? H.venh : 0;
      const p = { x: G.toe.x, y: y + 0.4, d: G.toe.d };
      L.capsule(p, { ...p, x: p.x + v * 0.6, y: p.y - v }, r * 0.8, r * 0.55, RAMP.SUB, part, -0.2);
    }
    vienCo(L, S, G, part, H);
    if (H.vay) vay(L, S, G, part);
    if (H.van) vanMay(L, G, part);
    // nét riêng của hài khởi đầu (`do-khoi-dau.mjs`)
    H.ve?.(L, S, J, { G, part });
  }
  return L.finish();
}
