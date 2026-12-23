// Vệt chém FX-01 của bản thử Opus (#2369, QUYET_DINH_M3 mục 88). Tự vẽ từ ĐẶC TẢ, không gọi mã vẽ vệt của bản Fable:
// - neo + khung lấy từ bảng đang có `docs/art/ngoai-hinh/fx/40x52/slash.json` (ô 60x72, lề 10, 5 khung, hàng down / right / up,
//   `mui_kiem` = mũi kiếm từng khung theo khung THÂN, `co_vet` = khung có vệt);
// - hướng PHẢI bám quỹ đạo mũi kiếm (`cung` = "mui_kiem"): cung quanh vai nối mũi kiếm khung vung (1) tới khung chém (2), rồi đuôi trôi theo;
// - hướng XUỐNG / LÊN là cung trăng khuyết ƯỚC LỆ phía hướng nhìn (`cung` = "uoc_le");
// - chỉ ba sắc `sac` (sáng -> tối), không viền, không bán trong suốt (client nhuộm theo hệ). Đuôi tan bằng điểm thưa, không dùng alpha.
import fs from "node:fs";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";

const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
export const BANG = JSON.parse(
  fs.readFileSync(repo("docs/art/ngoai-hinh/fx/40x52/slash.json"), "utf-8"),
);
const [KW, KH] = BANG.khung;
const [LX, LY] = BANG.le;
const hex = (s) => parseInt(s.slice(1), 16);
export const SAC = BANG.sac.map(hex);

const rad = (d) => (d * Math.PI) / 180;
/** Góc (độ) và bán kính của điểm (x, y) quanh tâm (cx, cy) trong toạ độ ô vệt. */
function cuc(cx, cy, [x, y]) {
  const dx = x - cx;
  const dy = y - cy;
  return [(Math.atan2(dy, dx) * 180) / Math.PI, Math.hypot(dx, dy)];
}

/**
 * Một nét cung vào mảng sắc `tone` (giữ sắc SÁNG hơn khi chồng). Đường dẫn: góc `a0` (đuôi) -> `a1` (đầu, chỗ lưỡi kiếm),
 * bán kính nội suy `r0` -> `r1`, kéo dãn dọc `ky`. Bề dày `day` (điểm ảnh) phồng ở 70 % đường rồi bo tròn ở đầu, thon nhọn ở đuôi;
 * mép NGOÀI (quỹ đạo mũi kiếm) sáng nhất, lòng trong tối dần; `tan` > 0 làm đuôi rã thành điểm thưa.
 */
function cung(tone, { cx, cy, a0, a1, r0, r1, ky = 1, day, tan = 0.18, mo = 1 }) {
  const dai = (Math.abs(a1 - a0) * Math.PI * Math.max(r0, r1)) / 180;
  const n = Math.max(24, Math.ceil(dai * 4));
  for (let i = 0; i <= n; i++) {
    const s = i / n; // 0 = đuôi, 1 = đầu
    const a = rad(a0 + (a1 - a0) * s);
    const r = r0 + (r1 - r0) * s;
    // dáng bề dày: lên nhanh, đỉnh ở ~0,72 rồi tròn lại ở đầu
    const hinh =
      s < 0.72 ? Math.pow(s / 0.72, 0.85) : Math.sqrt(Math.max(0, 1 - ((s - 0.72) / 0.28) ** 2));
    const w = day * hinh * mo;
    if (w < 0.35) continue;
    const ox = cx + Math.cos(a) * r;
    const oy = cy + Math.sin(a) * r * ky;
    // pháp tuyến hướng vào tâm (theo elip)
    let nx = -Math.cos(a);
    let ny = -Math.sin(a) / ky;
    const l = Math.hypot(nx, ny);
    nx /= l;
    ny /= l;
    for (let d = 0; d <= w; d += 0.3) {
      const x = Math.round(ox + nx * d - 0.5);
      const y = Math.round(oy + ny * d - 0.5);
      if (x < 0 || y < 0 || x >= KW || y >= KH) continue;
      const sau = d / Math.max(w, 1); // 0 mép ngoài -> 1 lòng trong
      // đuôi rã: bỏ điểm theo ô bàn cờ thưa dần
      if (s < tan) {
        const k = s / tan; // 0..1
        const h = (x * 7 + y * 13) % 4;
        if (k < 0.35 ? h !== 0 : k < 0.7 ? h > 1 : h === 3) continue;
      }
      let t = sau < 0.38 && s > 0.3 ? 0 : sau > 0.72 || s < 0.24 ? 2 : 1;
      if (mo < 1 && t === 0) t = 1; // vệt tàn không còn sắc sáng nhất
      const o = y * KW + x;
      if (tone[o] < 0 || t < tone[o]) tone[o] = t;
    }
  }
}

/** Mũi kiếm khung `f` của hướng `dir` trong toạ độ Ô VỆT. */
const mui = (dir, f) => {
  const [x, y] = BANG.slash[dir][f].mui_kiem;
  return [x + LX, y + LY];
};

/** Hướng PHẢI: tâm quay ở vai phải (ô vệt), mọi cung đi theo chiều kim đồng hồ từ mũi kiếm vung lên xuống mũi kiếm chém. */
const VAI_PHAI = [28, 30];

function vetPhai(tone, f) {
  const [cx, cy] = VAI_PHAI;
  const [g1, b1] = cuc(cx, cy, mui("right", 1));
  const [g2, b2] = cuc(cx, cy, mui("right", 2));
  const [g3, b3] = cuc(cx, cy, mui("right", 3));
  const [g4, b4] = cuc(cx, cy, mui("right", 4));
  const ra = 1.5; // cung trăng phình ra ngoài thân một chút cho dễ đọc
  if (f === 2) {
    // đầu ở ngay mũi kiếm vừa chém, đuôi lùi gần hết đường vung (bỏ 20° đầu: lúc đó kiếm mới rời vai)
    cung(tone, { cx, cy, a0: g1 + 22, a1: g2, r0: b1 + ra, r1: b2 + ra, day: 9 });
  } else if (f === 3) {
    // kiếm quá đà xuống thấp: đầu bám mũi khung 3, đuôi rút ngắn và mảnh lại
    const g = g2 - 34;
    cung(tone, { cx, cy, a0: g, a1: g3, r0: b2 + ra, r1: b3 + ra, day: 6.5, tan: 0.32 });
  } else if (f === 4) {
    // tàn: một vệt mảnh rã ở giữa đường cũ, không còn đầu sáng
    cung(tone, {
      cx,
      cy,
      a0: g3 - 30,
      a1: g4 - 3,
      r0: b3 + ra,
      r1: b4 + ra,
      day: 2.8,
      tan: 0.6,
      mo: 0.9,
    });
  }
}

/**
 * Hướng XUỐNG / LÊN: cung ước lệ quanh thân. Xuống = tay phải ở bên TRÁI màn hình, cung vòng qua phía DƯỚI (phía người xem)
 * sang phải; Lên = tay phải bên PHẢI màn hình, cung vòng qua phía TRÊN đầu sang trái. Số đo theo ô vệt 60x72 (thân ở 10..50, 10..62).
 */
const UOC_LE = {
  down: { cx: 30, cy: 42, r: 18, ky: 0.82, goc: [200, 70, 28], chieu: -1 },
  up: { cx: 30, cy: 30, r: 18, ky: 0.95, goc: [-20, -120, -160], chieu: 1 },
};

function vetUocLe(tone, dir, f) {
  const { cx, cy, r, ky, goc } = UOC_LE[dir];
  const [ga, gb, gc] = goc;
  if (f === 2) cung(tone, { cx, cy, a0: ga, a1: gb, r0: r - 1, r1: r + 1, ky, day: 8 });
  else if (f === 3) {
    const g = gb + (ga - gb) * 0.45;
    cung(tone, { cx, cy, a0: g, a1: gc, r0: r, r1: r + 1, ky, day: 6, tan: 0.32 });
  } else if (f === 4) {
    const g = gb + (gc - gb) * 0.2;
    cung(tone, {
      cx,
      cy,
      a0: gb + (ga - gb) * 0.25,
      a1: g + (gc - g) * 0.7,
      r0: r,
      r1: r,
      ky,
      day: 3,
      tan: 0.6,
      mo: 0.9,
    });
  }
}

/** Mảng sắc (-1 = trống, 0..2 = chỉ số `sac`) của một ô vệt. */
export function toneVet(dir, f) {
  const tone = new Int8Array(KW * KH).fill(-1);
  if (!BANG.slash[dir][f].co_vet) return tone;
  if (BANG.cung[dir] === "mui_kiem") vetPhai(tone, f);
  else vetUocLe(tone, dir, f);
  return tone;
}

/** Tô một ô vệt bằng dải màu `ramp` (mặc định: ba sắc TRẮNG quy ước). */
export function oVet(dir, f, ramp = SAC) {
  const tone = toneVet(dir, f);
  const out = new Surface(KW, KH);
  for (let i = 0; i < tone.length; i++)
    if (tone[i] >= 0) out.set(i % KW, (i / KW) | 0, ramp[tone[i]]);
  return out;
}

/** Tờ vệt cùng dạng bản Fable (300x216: cột = khung, hàng = down / right / up). */
export function toVet(ramp = SAC) {
  const sheet = new Surface(BANG.so_khung * KW, BANG.huong_ve.length * KH);
  BANG.huong_ve.forEach((dir, r) => {
    for (let f = 0; f < BANG.so_khung; f++) sheet.blit(oVet(dir, f, ramp), f * KW, r * KH);
  });
  return sheet;
}
