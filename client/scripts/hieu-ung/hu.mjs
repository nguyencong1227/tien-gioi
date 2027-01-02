// HIỆU ỨNG CHIÊU tự làm (lô 3 của 137 mã GIU, #2380). QUYET_DINH_M3 mục 96.2: VẼ RIÊNG TỪNG CHIÊU, không dùng khuôn chung đổi màu.
//  - Bốn mẫu đầu (HU-02, 22, 27, 38) ở tệp này là bản của CHÍNH bốn chiêu đó, KHÔNG nhân ra chiêu khác.
//  - Chiêu còn lại: mỗi chiêu một hàm riêng ở `hu-<hệ>.mjs`, gom vào `HU_RIENG` (cuối tệp); bút vẽ chung ở `but.mjs`.
//  - HÌNH của bốn mẫu: mỗi hình một hàm vẽ một khung (k = 0..so_khung-1) ở CỠ CHUẨN; game phóng theo tầm thật (nearest).
//      cone: dải 5 khung 64x96, NEO người dùng tại (2, 48), hướng PHẢI; vệt lửa hình trăng khuyết quét ±60° ở bán kính chuẩn 44..56.
//      zone: dải 4 khung 96x96 LẶP, tâm (48, 48), bán kính chuẩn 44 (vùng trên đất, nhìn từ trên xuống).
//      line: dải 5 khung 96x32, NEO người dùng tại (2, 16), hướng PHẢI; tia đâm thẳng dài chuẩn 88, dày chuẩn 10.
//      self: dải 5 khung 64x72, NEO chân người dùng tại (32, 62); phủ người 40x52, lòng phải trong để còn thấy nhân vật.
//  - HỆ: bảng màu + motif (Hỏa: lưỡi lửa lông phượng, tàn lửa; Băng: tinh thể, bụi tuyết; Kim: chuông đồng, vân vàng).
//  - `HU_TU_LAM`: mã trang duyệt -> (hình, hệ, chú thích) của bốn mẫu. CHỜ DUYỆT: chỉ ra trang duyệt, game vẫn dùng hiệu ứng hiện tại.
// Nền trong suốt; phần cháy / tàn bán trong suốt. Tất định (không Math.random).
import { mix, Ve } from "../so-sanh-opus/ve.mjs";
import { HU_BANG_PHONG } from "./hu-bang-phong.mjs";
import { HU_BANG_PHONG_2 } from "./hu-bang-phong-2.mjs";
import { HU_THUY_2 } from "./hu-thuy-2.mjs";
import { HU_DO_KIEP } from "./hu-do-kiep.mjs";
import { HU_SAU_CHIEU } from "./hu-sau-chieu.mjs";
import { HU_HOA_2 } from "./hu-hoa-2.mjs";
import { HU_CUOI } from "./hu-cuoi.mjs";
import { HU_LOI_AM } from "./hu-loi-am.mjs";
import { HU_LOI_AM_2 } from "./hu-loi-am-2.mjs";
import { HU_HOA_THAN } from "./hu-hoa-than.mjs";
import { HU_HOP_THE } from "./hu-hop-the.mjs";
import { HU_KIM } from "./hu-kim.mjs";
import { HU_LUYEN_HU } from "./hu-luyen-hu.mjs";
import { HU_LUYEN_HU_2 } from "./hu-luyen-hu-2.mjs";
import { HU_MOC } from "./hu-moc.mjs";
import { HU_NHAP_MON } from "./hu-nhap-mon.mjs";
import { huyenBangChiU, TIA_KHUNG } from "./hu-tia-2.mjs";
import { HU_THO } from "./hu-tho.mjs";
import { HU_THUY_HOA } from "./hu-thuy-hoa.mjs";
import { HU_VO_SAC } from "./hu-vo-sac.mjs";

/** Bảng màu theo hệ: lõi (trắng nóng) -> sáng -> giữa -> mép -> tối; tàn (đốm). */
export const HE = {
  hoa: {
    loi: 0xfff6d0,
    sang: 0xffc840,
    giua: 0xff7a1e,
    mep: 0xd2321a,
    toi: 0x6a1410,
    tan: 0xffe070,
  },
  bang: {
    loi: 0xffffff,
    sang: 0xc4f2ff,
    giua: 0x6cc6f0,
    mep: 0x2c78c0,
    toi: 0x173a78,
    tan: 0xe6fbff,
  },
  kim: {
    loi: 0xfffbe2,
    sang: 0xffe88c,
    giua: 0xe6b63a,
    mep: 0xa6701e,
    toi: 0x583810,
    tan: 0xfff2b0,
  },
};

/** Băm tất định 0..1 cho (a, b, c). */
const bam = (a, b, c = 0) => {
  let h =
    (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  return (h ^ (h >>> 15)) / 4294967296;
};

/** Màu theo "nhiệt" t (0 nguội .. 1 nóng nhất) của bảng hệ `B`. */
function nhiet(B, t) {
  if (t > 0.85) return B.loi;
  if (t > 0.65) return mix(B.sang, B.loi, (t - 0.65) / 0.2);
  if (t > 0.4) return mix(B.giua, B.sang, (t - 0.4) / 0.25);
  if (t > 0.18) return mix(B.mep, B.giua, (t - 0.18) / 0.22);
  return mix(B.toi, B.mep, t / 0.18);
}

export const HINH = {
  cone: { w: 64, h: 96, so_khung: 5, neo: [2, 48] },
  zone: { w: 96, h: 96, so_khung: 4, neo: [48, 48] },
  line: { w: 96, h: 32, so_khung: 5, neo: [2, 16] },
  self: { w: 64, h: 72, so_khung: 5, neo: [32, 62] },
};

/**
 * CONE: vệt trăng khuyết quét từ -60° (trên) xuống +60° (dưới) quanh neo; khung 0-2 đầu vệt tiến dần (đầu nóng, đuôi nguội dần),
 * khung 3 đủ cung và bắt đầu tàn, khung 4 chỉ còn tàn lửa nguội mờ dần. Mép NGOÀI có lưỡi lửa nhọn (lông phượng), mép trong mềm.
 */
function veCone(B, k) {
  const { w, h, neo } = HINH.cone;
  const v = new Ve(w, h);
  const [ox, oy] = neo;
  const A0 = -Math.PI / 3;
  const A1 = Math.PI / 3;
  const dau = [A0 + 0.5, A0 + 1.25, A1, A1, A1][k]; // góc đầu vệt
  const tan = [0, 0, 0, 0.45, 1][k]; // mức tàn (0 tươi .. 1 tắt)
  const R0 = 40;
  const R1 = 56;
  if (tan < 1)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const dx = x + 0.5 - ox;
        const dy = y + 0.5 - oy;
        const r = Math.hypot(dx, dy);
        const g = Math.atan2(dy, dx);
        if (g < A0 || g > dau) continue;
        const u = (g - A0) / (dau - A0 || 1); // 0 đuôi .. 1 đầu
        // độ dày theo u: đuôi mảnh, đầu dày; lưỡi lửa ở mép ngoài (nhọn, lệch theo góc)
        const day = 3 + u * 9 * (1 - tan * 0.5);
        // lưỡi lửa: chia cung thành ô góc, mỗi ô một lưỡi dài ngắn khác nhau (băm), ngả về phía đuôi theo bán kính, đổi theo khung
        const ga = g + (r - 48) * 0.018;
        const o = Math.floor(((ga - A0) * 30) / Math.PI);
        const pha = ((ga - A0) * 30) / Math.PI - o;
        const dai = 2 + bam(o, 5, k >> 1) * 7;
        const luoi = Math.max(0, Math.sin(pha * Math.PI)) ** 2.5 * dai * (0.4 + u);
        const giua = (R0 + R1) / 2 + u * 2;
        const trong = giua - day * 0.6;
        const ngoai = giua + day * 0.6 + luoi;
        if (r < trong || r > ngoai) continue;
        // nhiệt: nóng nhất ở sát mép trong gần đầu vệt, nguội dần ra ngoài và về đuôi
        const sau = (r - trong) / (ngoai - trong);
        let t = (1 - sau * 0.85) * (0.35 + 0.65 * u) - tan * 0.35;
        t += (bam(x, y, k) - 0.5) * 0.12;
        const a = Math.round(255 * Math.min(1, 0.35 + u * 1.2) * (1 - tan * 0.55));
        v.px(x, y, nhiet(B, Math.max(0, Math.min(1, t))), a >= 250 ? 255 : a);
      }
  // tàn lửa bay ra ngoài, rải đều theo cung; khung tàn (3, 4) nguội dần và mờ dần theo CHÍNH màu lửa, không dùng khói xám
  // (góp ý B #2464: đốm tối ở khung cuối trông bẩn)
  const soTan = [3, 6, 10, 16, 20][k];
  for (let i = 0; i < soTan; i++) {
    const g = A0 + ((i + 0.2 + bam(i, 7) * 0.6) / soTan) * (Math.min(dau, A1) - A0);
    const r = (k === 4 ? R0 + 6 : R1 + 2) + bam(i, 11) * (k === 4 ? 18 : 6 + k * 3);
    const x = ox + Math.cos(g) * r;
    const y = oy + Math.sin(g) * r - k * bam(i, 3) * 2;
    const nong = (k < 3 ? 0.8 : k === 3 ? 0.62 : 0.4) + bam(i, 5) * 0.2;
    const a = k < 3 ? 255 : k === 3 ? 230 : 110 + Math.round(bam(i, 13) * 90);
    v.px(x, y, nhiet(B, nong), a);
    if (i % 2 === 0)
      v.px(x - Math.cos(g), y - Math.sin(g), nhiet(B, nong - 0.25), Math.round(a * 0.6));
  }
  return v;
}

/**
 * ZONE: trận lửa trên đất nhìn từ trên: vòng ngoài sáng, vòng trong mảnh, sao sáu cánh mờ (trận đồ), lòng trận đỏ bán trong suốt;
 * lưỡi lửa dựng lên quanh vòng (cao thấp đổi theo khung, lặp 4 khung), tàn lửa bay lên.
 */
function veZone(B, k) {
  const { w, h, neo } = HINH.zone;
  const v = new Ve(w, h);
  const [cx, cy] = neo;
  const R = 44;
  // lòng trận: đỏ bán trong suốt, đậm dần ra vòng
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / R;
      // lòng trong gần trong suốt, đậm dần thành dải đỏ sát vòng ngoài
      if (d < 0.97 && d > 0.3)
        v.hoa(x, y, d > 0.72 ? B.mep : B.toi, Math.round(((d - 0.3) / 0.67) ** 1.6 * 120));
    }
  // sao sáu cánh (hai tam giác) mờ, xoay chậm theo khung
  const xoay = (k * Math.PI) / 12; // 15° mỗi khung: 4 khung = 60° = một chu kỳ đối xứng của sao sáu cánh (vòng lặp khép kín)
  for (const lech of [0, Math.PI / 3]) {
    const dinh = [0, 1, 2].map((i) => {
      const g = xoay + lech + (i * 2 * Math.PI) / 3 - Math.PI / 2;
      return [cx + Math.cos(g) * R * 0.78, cy + Math.sin(g) * R * 0.78];
    });
    for (let i = 0; i < 3; i++) {
      const [ax, ay] = dinh[i];
      const [bx, by] = dinh[(i + 1) % 3];
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5);
      for (let j = 0; j <= n; j++)
        v.hoa(ax + ((bx - ax) * j) / n, ay + ((by - ay) * j) / n, B.sang, 170);
    }
  }
  // vòng ngoài (2 px, sáng) + vòng trong mảnh
  for (let a = 0; a < Math.PI * 2; a += 0.01) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    v.px(cx + c * R, cy + s * R, B.sang);
    v.px(cx + c * (R - 1), cy + s * (R - 1), B.giua);
    v.px(cx + c * R * 0.62, cy + s * R * 0.62, B.giua, 210);
  }
  // lưỡi lửa dựng quanh vòng: 16 lưỡi, chiều cao dao động theo khung (lặp), lưỡi phía sau (trên) thấp hơn để có chiều sâu
  for (let i = 0; i < 16; i++) {
    const g = (i / 16) * Math.PI * 2;
    const bx = cx + Math.cos(g) * R;
    const by = cy + Math.sin(g) * R;
    const pha = (k + i * 1.7) % 4;
    const cao = (5 + Math.sin((pha / 4) * Math.PI * 2) * 3) * (Math.sin(g) > 0 ? 1.2 : 0.8);
    for (let t = 0; t <= 1; t += 0.08) {
      const rong = 2.2 * (1 - t);
      const y = by - t * cao;
      const lac = Math.sin(t * 3 + i) * t * 1.2;
      for (let q = -rong; q <= rong; q += 0.5)
        v.px(bx + q + lac, y, nhiet(B, 0.95 - t * 0.7 - Math.abs(q) * 0.08));
    }
  }
  // tàn lửa bay lên trong lòng trận
  for (let i = 0; i < 12; i++) {
    const x = cx + (bam(i, 31) - 0.5) * R * 1.4;
    const y = cy + (bam(i, 37) - 0.5) * R * 1.2 - ((k * 4 + i * 3) % 16);
    if (Math.hypot(x - cx, y - cy) < R) v.px(x, y, i % 2 ? B.tan : B.loi);
  }
  return v;
}

/**
 * LINE: tia đâm thẳng từ neo sang phải. Khung 0 tụ ở đầu ngón, khung 1 đâm được hơn nửa, khung 2 đủ tầm và tinh thể mọc hai bên,
 * khung 3 vỡ thành mảnh, khung 4 chỉ còn bụi mờ. Lõi sáng nhất ở giữa thân, mũi nhọn dài.
 */
function veLine(B, k) {
  const { w, h, neo } = HINH.line;
  const v = new Ve(w, h);
  const [ox, oy] = neo;
  const L = 88;
  const dai = [16, 56, L, L, L][k];
  const dau = ox + 4;
  /** Tinh thể: hình thoi nhọn từ gốc (x, y) theo hướng `g`, dài `d`, nửa rộng `r`; nửa trên sáng, nửa dưới tối, `a` độ đặc. */
  const tinhThe = (x, y, g, d, r, a = 255) => {
    const c = Math.cos(g);
    const s = Math.sin(g);
    for (let yy = Math.floor(y - d - 2); yy <= y + d + 2; yy++)
      for (let xx = Math.floor(x - d - 2); xx <= x + d + 2; xx++) {
        const dx = xx + 0.5 - x;
        const dy = yy + 0.5 - y;
        const t = (dx * c + dy * s) / d; // 0 gốc .. 1 mũi
        const n = -dx * s + dy * c; // lệch ngang
        if (t < 0 || t > 1) continue;
        const rr = r * (t < 0.3 ? 0.45 + (t / 0.3) * 0.55 : (1 - t) / 0.7);
        if (Math.abs(n) > rr) continue;
        const mep = Math.abs(n) > rr - 0.9;
        const tren = n * (c >= 0 ? 1 : -1) < 0;
        v.px(xx, yy, mep ? (tren ? B.giua : B.mep) : tren ? B.loi : B.sang, a);
      }
  };
  if (k < 3) {
    // quầng lạnh quanh thân (bán trong suốt) rồi thân tia
    for (let y = 0; y < h; y++)
      for (let x = dau; x < dau + dai - 4; x++) {
        const t = (x - dau) / dai;
        const rong = 7 * Math.min(1, t * 6 + 0.35) * (1 - Math.max(0, t - 0.55) / 0.5);
        const d = Math.abs(y + 0.5 - oy) / Math.max(0.5, rong);
        if (d < 1) v.hoa(x, y, B.giua, Math.round((1 - d) * 120));
      }
    tinhThe(dau, oy, 0, dai - 4, k === 0 ? 3.4 : 4.4);
  }
  // tinh thể mọc hai bên: khung 1 vài mầm ở nửa đã đâm, khung 2 đủ, khung 3 rời thân trôi ra và mờ
  const so = [0, 5, 11, 11, 0][k];
  for (let i = 0; i < so; i++) {
    const ben = i % 2 ? 1 : -1;
    const x = dau + 8 + i * 6.4 + bam(i, 3) * 3;
    const ngan = i > 8 ? 0.7 : 1;
    const d = (k === 1 ? 7 : 9 + bam(i, 9) * 5) * ngan;
    const g = ben * (0.6 + bam(i, 5) * 0.3);
    const troi = k === 3 ? 2 + bam(i, 17) * 1.5 : 0;
    tinhThe(x + troi, oy + ben * (2 + troi), g, d * (k === 3 ? 0.7 : 1), 2.7, k === 3 ? 200 : 255);
  }
  // khung 3: thân nứt thành mảnh, khe hở rộng dần về mũi
  if (k === 3)
    for (let i = 0; i < 8; i++) {
      const x = dau + 2 + i * 10;
      tinhThe(x, oy + (bam(i, 21) - 0.5) * 3, (bam(i, 23) - 0.5) * 0.5, 8.5 - i * 0.35, 2.6, 225);
    }
  // tụ ở đầu ngón (khung 0-1): chớp bốn cánh
  if (k < 2)
    for (let i = -5 + k * 2; i <= 5 - k * 2; i++) {
      v.px(dau + 1, oy + i, Math.abs(i) < 2 ? B.loi : B.sang, Math.abs(i) > 3 ? 170 : 255);
      if (i > -3) v.px(dau + 1 + i, oy, B.loi);
    }
  // bụi: rải dọc tia, càng về sau càng rời trục và mờ
  const bui = [5, 10, 16, 24, 26][k];
  for (let i = 0; i < bui; i++) {
    const x = dau + ((i + bam(i, 41)) / bui) * (dai - 3);
    const xa = 5 + bam(i, 43) * (k < 3 ? 6 : 8);
    const y = oy + (i % 2 ? 1 : -1) * xa + (k === 4 ? 2 : 0);
    const a = k < 3 ? 255 : k === 3 ? 210 : 90 + Math.round(bam(i, 47) * 100);
    v.px(x, y, i % 3 ? B.sang : B.tan, a);
    // vài bông tuyết chữ thập
    if (k >= 2 && i % 5 === 0)
      for (const [xx, yy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        v.px(x + xx, y + yy, B.giua, Math.round(a * 0.6));
  }
  return v;
}

/**
 * SELF: chuông hộ thể úp từ trên xuống quanh người. Khung 0 vòng ấn sáng dưới chân + đỉnh chuông hiện, khung 1 chuông buông nửa chừng,
 * khung 2 chuông đủ và ngân (vòng sóng ở miệng), khung 3 vệt sáng lướt ngang, khung 4 tan thành đốm. Lòng chuông bán trong suốt.
 */
function veSelf(B, k) {
  const { w, h, neo } = HINH.self;
  const v = new Ve(w, h);
  const [cx, cy] = neo;
  const DINH = 7; // đỉnh thân chuông
  const DAY = cy; // miệng chuông
  const lo = [0.3, 0.66, 1, 1, 1][k]; // phần chuông đã hiện (từ đỉnh xuống)
  const mo = [0.75, 0.9, 1, 1, 0.42][k];
  const A = (a) => Math.round(a * mo);
  /** Nửa bề rộng thân chuông tại độ cao t (0 đỉnh .. 1 miệng): vai tròn, thân gần thẳng, miệng loe. */
  const nua = (t) => {
    if (t < 0.24) return 19 * Math.sqrt(1 - (1 - t / 0.24) ** 2);
    return 19 + (t - 0.24) * 3 + Math.max(0, t - 0.8) ** 2 * 110;
  };
  /** Vòng elip nằm ngang (dẹt 0,28): nửa sau mờ, nửa trước rõ. */
  const vong = (y, r, c, a, { sau = 0.45, day = 1 } = {}) => {
    for (let g = 0; g < Math.PI * 2; g += 0.6 / Math.max(6, r)) {
      const truoc = Math.sin(g) >= 0;
      if (!truoc && sau === 0) continue; // không vẽ gì: điểm alpha 0 sẽ khoét lỗ vào lòng chuông
      for (let d = 0; d < (truoc ? day : 1); d++)
        v.px(
          cx + Math.cos(g) * r,
          y + Math.sin(g) * r * 0.28 + d,
          c,
          Math.round(a * (truoc ? 1 : sau)),
        );
    }
  };
  // vòng ấn dưới chân
  vong(cy, 24 - (k === 0 ? 4 : 0), B.giua, A(k < 2 ? 255 : 150));
  if (k < 2) vong(cy, 15, B.sang, A(200));
  const cuoi = DINH + (DAY - DINH) * lo;
  for (let y = DINH; y <= cuoi; y++) {
    const t = (y - DINH) / (DAY - DINH);
    const r = nua(t);
    for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      const u = (x + 0.5 - cx) / r; // -1 trái .. 1 phải
      const e = Math.abs(u);
      // lòng trong, thành dày dần ra mép như thủy tinh vàng
      let a = 26 + e ** 3 * 120;
      let c = u < -0.2 ? B.sang : B.giua;
      if (e > 1 - 2.2 / r) {
        a = 255;
        c = u < 0 ? B.sang : B.mep;
      }
      // vệt sáng lướt chéo ở khung 3, vệt phản chiếu đứng cố định bên trái
      if (k === 3 && Math.abs(u - (0.55 - t * 0.7)) < 0.12) {
        a = 130;
        c = B.loi;
      } else if (Math.abs(u + 0.62) < 0.07 && t > 0.14 && t < 0.72) {
        a = 210;
        c = B.loi;
      }
      v.px(x, y, c, A(a));
    }
  }
  // lòng miệng chuông (nửa elip trước): nối thân với vành cho khỏi hở
  if (lo === 1)
    for (let y = DAY + 1; y < DAY + nua(1) * 0.28; y++) {
      const r = nua(1) * Math.sqrt(1 - ((y - DAY) / (nua(1) * 0.28)) ** 2);
      for (let x = Math.ceil(cx - r); x <= cx + r; x++) v.px(x, y, B.giua, A(40));
    }
  // đai chuông: đai đôi ở vai (trên mũ, không cắt ngang mặt) và ở thân dưới; hàng núm (nhũ đinh) giữa hai đai
  for (const t of [0.09, 0.14, 0.7, 0.76]) {
    if (t > lo) continue;
    vong(DINH + (DAY - DINH) * t, nua(t), t === 0.09 || t === 0.7 ? B.sang : B.mep, A(235), {
      sau: 0,
    });
  }
  for (const [t, n] of [
    [0.4, 5],
    [0.56, 5],
  ]) {
    if (t > lo) continue;
    for (let i = 0; i < n; i++) {
      const g = Math.PI * ((i + 0.5) / n);
      const x = Math.round(cx + Math.cos(g) * nua(t) * 0.94);
      const y = Math.round(DINH + (DAY - DINH) * t + Math.sin(g) * nua(t) * 0.26);
      // núm giữa thưa và mờ hơn để không che mặt nhân vật
      const am = Math.abs(i - 2) < 1 ? 120 : 230;
      v.px(x, y, B.loi, A(am));
      v.px(x + 1, y, B.giua, A(am));
      v.px(x, y + 1, B.giua, A(am));
      v.px(x + 1, y + 1, B.mep, A(am));
    }
  }
  // quai chuông trên đỉnh
  for (let g = 0; g < Math.PI * 2; g += 0.2) {
    v.px(
      cx + Math.cos(g) * 3.4,
      DINH - 2.6 + Math.sin(g) * 2.8,
      g > Math.PI ? B.sang : B.mep,
      A(255),
    );
  }
  // miệng chuông: vành dày; khung 2-3 vòng ngân lan ra
  if (lo === 1) vong(DAY, nua(1), B.sang, A(255), { sau: 0.6, day: 2 });
  if (k === 2 || k === 3)
    vong(DAY + 1, k === 2 ? 27.5 : 30, B.sang, k === 2 ? 220 : 120, { sau: 0.7 });
  if (k < 2)
    // mép dưới phần đang buông: tia sáng rơi
    for (let i = 0; i < 9; i++) {
      const x = cx - 18 + i * 4.5;
      const d = 3 + bam(i, 61, k) * 7;
      for (let j = 0; j < d; j++)
        v.px(x, cuoi + j, j < 2 ? B.loi : B.sang, Math.round(230 * (1 - j / d)));
    }
  // đốm vàng bay lên quanh chuông
  const so = [4, 6, 8, 12, 22][k];
  for (let i = 0; i < so; i++) {
    const g = (i / so) * Math.PI * 2 + bam(i, 71);
    const r = 23 + bam(i, 73) * 6;
    const y = 14 + bam(i, 79) * 44 - k * 1.5;
    v.px(
      cx + Math.cos(g) * r,
      y,
      i % 2 ? B.tan : B.sang,
      k === 4 ? 110 + Math.round(bam(i, 83) * 110) : 240,
    );
  }
  return v;
}

const VE = { cone: veCone, zone: veZone, line: veLine, self: veSelf };

/** Vẽ khung `k` của hình `hinh` theo hệ `he`; trả `{ w, h, data }` RGBA. */
export function veHieuUng(hinh, he, k) {
  const B = HE[he];
  const f = VE[hinh];
  if (!B || !f) throw new Error(`veHieuUng: chưa có ${hinh} x ${he}`);
  const v = f(B, k);
  return { w: v.w, h: v.h, data: v.s.data };
}

/** Bốn mẫu đầu, mỗi mẫu là hiệu ứng của chính chiêu đó (mục 96.2: không nhân ra chiêu khác). */
export const HU_TU_LAM = {
  "HU-22": {
    hinh: "cone",
    he: "hoa",
    chu_thich:
      "Hỏa Vân Kiếm (Hỏa, cone): 5 khung 64x96 neo người dùng (2, 48) hướng phải, vệt trăng khuyết lửa quét ±60°, mép ngoài lưỡi lửa lông phượng, tàn lửa nguội dần",
  },
  "HU-27": {
    hinh: "zone",
    he: "hoa",
    chu_thich:
      "Liệt Diễm Trận (Hỏa, zone): 4 khung 96x96 lặp, tâm (48, 48), trận lửa trên đất: vòng sáng, sao sáu cánh mờ xoay, mười sáu lưỡi lửa dựng quanh vòng, tàn lửa",
  },
  "HU-38": {
    hinh: "line",
    he: "bang",
    chu_thich:
      "Huyền Băng Chỉ (Băng, line): 5 khung 96x32 neo người dùng (2, 16) hướng phải: tụ ở đầu ngón, mũi băng đâm tới, tinh thể mọc hai bên, vỡ mảnh, bụi tuyết",
    u: {
      ...TIA_KHUNG,
      so_khung: 8,
      ten: "vẽ lại vừa vùng trúng",
      ngay: "2026-12-29",
      ve: huyenBangChiU,
      chu_thich:
        "Vẽ lại cho phủ hết tầm (lõi bản T tới chừng hai phần ba) và vừa bề ngang trúng đòn: hàn khí dồn ra đầu ngón thành ngọn thương băng, tinh thể mọc ngả theo mũi, ba vòng băng trắng khép lại rồi vỡ vụn",
    },
  },
  "HU-02": {
    hinh: "self",
    he: "kim",
    chu_thich:
      "Kim Chung Tráo (Kim, self): 5 khung 64x72 neo chân (32, 62): chuông vàng úp xuống quanh người, lòng trong thấy nhân vật, ngân sóng ở miệng, tan thành đốm",
  },
};
export const HU_NGAY = "2026-12-23";

/** Hiệu ứng VẼ RIÊNG từng chiêu: mã -> `{w, h, so_khung, neo, ve(k) -> Man, chu_thich, pha?}`. Thêm hệ mới thì trải thêm ở đây. */
export const HU_RIENG = {
  ...HU_KIM,
  ...HU_MOC,
  ...HU_THUY_HOA,
  ...HU_THO,
  ...HU_BANG_PHONG,
  ...HU_BANG_PHONG_2,
  ...HU_THUY_2,
  ...HU_HOA_2,
  ...HU_CUOI,
  ...HU_LOI_AM,
  ...HU_LOI_AM_2,
  ...HU_VO_SAC,
  ...HU_NHAP_MON,
  ...HU_HOA_THAN,
  ...HU_LUYEN_HU,
  ...HU_LUYEN_HU_2,
  ...HU_HOP_THE,
  ...HU_DO_KIEP,
  ...HU_SAU_CHIEU,
};
export const HU_RIENG_NGAY = "2026-12-24";

/** Mọi mã (bốn mẫu + vẽ riêng) về một dạng: `{w, h, so_khung, chu_thich, ngay, khung(k) -> {w, h, data}}`. */
export const HU_TAT_CA = Object.fromEntries([
  ...Object.entries(HU_TU_LAM).map(([ma, v]) => [
    ma,
    {
      ...HINH[v.hinh],
      chu_thich: v.chu_thich,
      ...(v.u && { u: v.u }),
      ngay: HU_NGAY,
      khung: (k) => veHieuUng(v.hinh, v.he, k),
    },
  ]),
  ...Object.entries(HU_RIENG).map(([ma, v]) => [ma, { ngay: HU_RIENG_NGAY, ...v, khung: v.ve }]),
]);
