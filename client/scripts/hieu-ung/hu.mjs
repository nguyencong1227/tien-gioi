// HIỆU ỨNG CHIÊU tự làm (lô 3 của 137 mã GIU, mục 89, #2380): THƯ VIỆN theo HÌNH x HỆ, KHÔNG vẽ 93 hiệu ứng rời.
//  - HÌNH: mỗi hình một hàm vẽ một khung (k = 0..so_khung-1) ở CỠ CHUẨN; game phóng theo tầm thật (nearest).
//      cone: dải 5 khung 64x96, NEO người dùng tại (2, 48), hướng PHẢI; vệt lửa hình trăng khuyết quét ±60° ở bán kính chuẩn 44..56.
//      zone: dải 4 khung 96x96 LẶP, tâm (48, 48), bán kính chuẩn 44 (vùng trên đất, nhìn từ trên xuống).
//  - HỆ: bảng màu + motif (Hỏa: lưỡi lửa lông phượng, tàn lửa, khói). Hệ khác thêm dần (Kim, Mộc, Thủy, Thổ, Băng, Phong, Lôi, Âm, Vô sắc).
//  - BẢNG ÁNH XẠ `HU_TU_LAM`: mã trang duyệt -> (hình, hệ, chú thích). CHỜ DUYỆT: chỉ ra trang duyệt, game vẫn dùng hiệu ứng hạt hiện tại.
// Nền trong suốt; phần cháy / khói bán trong suốt. Tất định (không Math.random).
import { mix, Ve } from "../so-sanh-opus/ve.mjs";

/** Bảng màu theo hệ: lõi (trắng nóng) -> sáng -> giữa -> mép -> tối; tàn (đốm), khói. */
export const HE = {
  hoa: {
    loi: 0xfff6d0,
    sang: 0xffc840,
    giua: 0xff7a1e,
    mep: 0xd2321a,
    toi: 0x6a1410,
    tan: 0xffe070,
    khoi: 0x4a2a2a,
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
};

/**
 * CONE: vệt trăng khuyết quét từ -60° (trên) xuống +60° (dưới) quanh neo; khung 0-2 đầu vệt tiến dần (đầu nóng, đuôi nguội dần),
 * khung 3 đủ cung và bắt đầu tàn, khung 4 chỉ còn tàn lửa + khói. Mép NGOÀI có lưỡi lửa nhọn (lông phượng), mép trong mềm.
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
  // tàn lửa bay ra ngoài cung (nhiều dần theo khung), khói mờ ở khung cuối
  const soTan = [3, 6, 10, 14, 12][k];
  for (let i = 0; i < soTan; i++) {
    const g = A0 + bam(i, 7) * (Math.min(dau, A1) - A0);
    const r = R1 + 2 + bam(i, 11) * (6 + k * 3);
    const x = ox + Math.cos(g) * r;
    const y = oy + Math.sin(g) * r - k * bam(i, 3) * 2;
    v.px(x, y, i % 3 ? B.tan : B.loi);
    if (k < 4 && i % 2 === 0) v.px(x - Math.cos(g), y - Math.sin(g), B.giua, 200);
  }
  if (k >= 3)
    for (let i = 0; i < 30; i++) {
      const g = A0 + bam(i, 21) * (A1 - A0);
      const r = R0 + bam(i, 23) * (R1 - R0 + 6);
      const x = ox + Math.cos(g) * r;
      const y = oy + Math.sin(g) * r - (k - 2) * 2;
      for (let d = 0; d < 3; d++) v.hoa(x + d * 0.5, y - d, B.khoi, k === 4 ? 70 : 45);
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

const VE = { cone: veCone, zone: veZone };

/** Vẽ khung `k` của hình `hinh` theo hệ `he`; trả `{ w, h, data }` RGBA. */
export function veHieuUng(hinh, he, k) {
  const B = HE[he];
  const f = VE[hinh];
  if (!B || !f) throw new Error(`veHieuUng: chưa có ${hinh} x ${he}`);
  const v = f(B, k);
  return { w: v.w, h: v.h, data: v.s.data };
}

/** Bảng ánh xạ mã trang duyệt -> (hình, hệ, chú thích). Mẫu hệ Hỏa trước (#2380: duyệt phong cách rồi mới nhân sang hệ khác). */
export const HU_TU_LAM = {
  "HU-22": {
    hinh: "cone",
    he: "hoa",
    chu_thich:
      "Hỏa Vân Kiếm (Hỏa, cone): MẪU thư viện hình x hệ, 5 khung 64x96 neo người dùng (2, 48) hướng phải, vệt trăng khuyết lửa quét ±60°, mép ngoài lưỡi lửa lông phượng, tàn lửa + khói",
  },
  "HU-27": {
    hinh: "zone",
    he: "hoa",
    chu_thich:
      "Liệt Diễm Trận (Hỏa, zone): MẪU thư viện hình x hệ, 4 khung 96x96 lặp, tâm (48, 48), trận lửa trên đất: vòng sáng, sao sáu cánh mờ xoay, mười sáu lưỡi lửa dựng quanh vòng, tàn lửa",
  },
};
export const HU_NGAY = "2026-12-23";
