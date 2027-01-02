// Các LỚP của nhân vật (QUYET_DINH_M3 mục 81, #1996 L0): mỗi lớp là một bản đồ "dải màu + sắc độ" vẽ từ bộ khớp của `rig.mjs`.
// Điểm ảnh của lớp KHÔNG mang màu thật mà mang (dải, sắc độ 0..3 = sáng / gốc / tối / mực viền): xuất PNG bằng bảng màu QUY ƯỚC (`MARKER`) để bộ ghép
// của client thay dải "chính" / "phụ" / da / tóc / mắt bằng dải màu nhuộm (thiết kế mục 4.4); ảnh xem thử tô bằng bảng màu thật.
import { Surface } from "./surface.mjs";

/** Dải màu. `MAIN` / `SUB` = vùng nhuộm chính / phụ của lớp; `SKIN` / `HAIR` / `EYE` đổi theo ngoại hình gốc; còn lại cố định. */
export const RAMP = {
  SKIN: 0,
  MAIN: 1,
  SUB: 2,
  HAIR: 3,
  EYE: 4,
  STEEL: 5,
  WHITE: 6,
  GOLD: 7,
  GRIP: 8,
  LIP: 9,
};
export const HOLE = -2;
const EMPTY = -1;

/** Bảng màu QUY ƯỚC dùng trong PNG của lớp: bốn sắc [sáng, gốc, tối, mực] mỗi dải. Bộ ghép thay ĐÚNG các màu này. */
export const MARKER = {
  [RAMP.SKIN]: [0xffe0c0, 0xf0b890, 0xc88860, 0x704030],
  [RAMP.MAIN]: [0xf0a0c8, 0xd0508c, 0x902060, 0x501038],
  [RAMP.SUB]: [0xa0f0e0, 0x40c8b0, 0x208070, 0x104038],
  [RAMP.HAIR]: [0x8088a0, 0x505870, 0x303448, 0x181a28],
  [RAMP.EYE]: [0x90c0ff, 0x4080e0, 0x204890, 0x102040],
  [RAMP.STEEL]: [0xf4f8ff, 0xc2ccdc, 0x8490a8, 0x2c3446],
  [RAMP.WHITE]: [0xffffff, 0xe6e8ee, 0xb8bcc8, 0x5a5e6c],
  [RAMP.GOLD]: [0xffe9a0, 0xe8b84a, 0xa87820, 0x4a3210],
  [RAMP.GRIP]: [0x9a6a48, 0x6e4630, 0x482c1e, 0x24140c],
  [RAMP.LIP]: [0xe08078, 0xc0605a, 0x904040, 0x602828],
};

export class Layer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.ramp = new Int8Array(w * h).fill(EMPTY);
    this.tone = new Uint8Array(w * h);
    this.part = new Int16Array(w * h);
    this.depth = new Float32Array(w * h).fill(-1e9);
  }
  in(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  at(x, y) {
    return this.in(x, y) ? this.ramp[y * this.w + x] : EMPTY;
  }
  /** Đặt điểm có kiểm độ sâu (điểm gần người xem hơn thắng). */
  put(x, y, ramp, tone, part, depth) {
    if (!this.in(x, y)) return;
    const i = y * this.w + x;
    if (depth < this.depth[i]) return;
    this.ramp[i] = ramp;
    this.tone[i] = tone;
    this.part[i] = part;
    this.depth[i] = depth;
  }
  /** Tô lại điểm ĐÃ có của đúng phần `part` (hoạ tiết: cổ áo, đai, gấu...). */
  decal(x, y, ramp, part, tone = -1) {
    if (!this.in(x, y)) return;
    const i = y * this.w + x;
    if (this.ramp[i] < 0 || this.part[i] !== part) return;
    this.ramp[i] = ramp;
    if (tone >= 0) this.tone[i] = tone;
  }
  /** Sắc độ theo pháp tuyến đơn giản: sáng từ TRÊN-TRÁI. */
  static lit(nx, ny) {
    const l = nx * -0.6 + ny * -0.8;
    return l > 0.34 ? 0 : l < -0.3 ? 2 : 1;
  }
  /** Đoạn bo tròn hai đầu, bán kính đổi dần `r0` -> `r1` (tay, chân, ống tay áo). */
  capsule(a, b, r0, r1, ramp, part, bias = 0, toneAdd = 0) {
    const rm = Math.max(r0, r1) + 1;
    // kẹp vào khung: `put` bỏ điểm ngoài khung
    const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - rm));
    const x1 = Math.min(this.w - 1, Math.ceil(Math.max(a.x, b.x) + rm));
    const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - rm));
    const y1 = Math.min(this.h - 1, Math.ceil(Math.max(a.y, b.y) + rm));
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const len2 = vx * vx + vy * vy || 1e-6;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / len2));
        const r = r0 + (r1 - r0) * t;
        const dx = px - (a.x + vx * t);
        const dy = py - (a.y + vy * t);
        // loại sớm điểm chắc chắn ở ngoài; sát mép vẫn so bằng `hypot` để hình giống hệt từng điểm
        if (dx * dx + dy * dy > r * r + 1e-6 || Math.hypot(dx, dy) > r) continue;
        const tone = Math.min(
          2,
          Layer.lit(dx / Math.max(r, 0.01), dy / Math.max(r, 0.01)) + toneAdd,
        );
        this.put(x, y, ramp, tone, part, (a.d ?? 0) + ((b.d ?? 0) - (a.d ?? 0)) * t + bias);
      }
  }
  /** Khối theo hàng: tâm đi từ `top` tới `bot`, nửa bề rộng lấy từ `half(t)` (t = 0 ở trên, 1 ở dưới). */
  column(top, bot, half, ramp, part, bias = 0) {
    const y0 = Math.round(top.y);
    const y1 = Math.round(bot.y);
    for (let y = y0; y < y1; y++) {
      const t = (y + 0.5 - top.y) / Math.max(1e-6, bot.y - top.y);
      const cx = top.x + (bot.x - top.x) * t;
      const hw = half(Math.max(0, Math.min(1, t)));
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x + 0.5 - cx) / hw;
        if (Math.abs(u) > 1) continue;
        const tone = u < -0.42 ? 0 : u > 0.5 ? 2 : 1;
        this.put(x, y, ramp, tone, part, (top.d ?? 0) + ((bot.d ?? 0) - (top.d ?? 0)) * t + bias);
      }
    }
  }
  /**
   * Hoàn thiện lớp: (1) phần ở xa kề sát phần ở gần bị đổ bóng (chênh sâu nhỏ) hoặc thành nét mực (chênh sâu lớn) để tay / chân tách khỏi thân;
   * (2) mép ngoài của lớp thành mực viền. Lỗ (`HOLE`: chỗ phần cơ thể ở gần hơn che lớp này) coi như có hình nên không sinh viền ngoài.
   */
  finish() {
    const { w, h } = this;
    const tone2 = new Uint8Array(this.tone);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (this.ramp[i] < 0) continue;
        let edge = false;
        let gap = 0;
        for (let k = 0; k < 4; k++) {
          const trong = k === 0 ? x + 1 < w : k === 1 ? x > 0 : k === 2 ? y + 1 < h : y > 0;
          const j = k === 0 ? i + 1 : k === 1 ? i - 1 : k === 2 ? i + w : i - w;
          if (!trong || this.ramp[j] === EMPTY) {
            edge = true;
            continue;
          }
          if (this.part[j] !== this.part[i]) gap = Math.max(gap, this.depth[j] - this.depth[i]);
        }
        if (edge || gap > 1.6) tone2[i] = 3;
        else if (gap > 0.25) tone2[i] = Math.max(tone2[i], 2);
      }
    this.tone = tone2;
    for (let i = 0; i < this.ramp.length; i++) if (this.ramp[i] === HOLE) this.ramp[i] = EMPTY;
    return this;
  }
  /** Tô lớp bằng một bảng màu (`MARKER` để xuất lớp, bảng thật để xem thử). */
  paint(pal = MARKER) {
    const s = new Surface(this.w, this.h);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        if (this.ramp[i] >= 0) s.set(x, y, pal[this.ramp[i]][this.tone[i]]);
      }
    return s;
  }
}

export const PART = {
  HEAD: 1,
  NECK: 2,
  TORSO: 3,
  ARM_R: 4,
  ARM_L: 5,
  LEG_R: 6,
  LEG_L: 7,
  SKIRT: 8,
  HAND_R: 9,
  HAND_L: 10,
  VAI: 11,
  CHOANG: 12,
};
/** Nhìn ngang và nhìn chéo: tay chân trái ở phía xa, tối hơn một bậc. */
const xa = (J, side) => (J.dir !== "down" && J.dir !== "up" && side < 0 ? 1 : 0);
/**
 * Khung xương cho NÉT TRANG TRÍ ở góc chéo (#2985): hoạ tiết của mọi món viết theo ba hướng thẳng, nên góc chéo trước dùng nét nhìn thẳng và chéo sau dùng nét sau lưng,
 * còn tâm ngực / eo / hông dời tới đúng chỗ mặt trước (mặt sau) của thân sau khi xoay 45 độ. Tay, chân, đầu giữ nguyên vị trí thật.
 * Bề ngang vai, hông thu lại theo góc xoay. `sauLung` = lấy tâm ở mặt SAU của thân (món đeo lưng nhìn từ chéo trước vẫn phải nằm phía lưng).
 * `lechVat` = tâm vạt nằm ở bao nhiêu phần bề ngang (0,5 = giữa); `cheo` = hướng thật.
 */
export function khungNet(J, sauLung = false) {
  if (!laGocCheo(J.dir)) return J;
  const truoc = J.dir === "down_right";
  const doi = (c, day) => ({
    ...c,
    x: c.x + (truoc && !sauLung ? 1 : -1) * day * Math.SQRT1_2 * (sauLung ? 1.3 : 0.8),
  });
  return {
    ...J,
    dir: truoc ? "down" : "up",
    cheo: J.dir,
    G: {
      ...J.G,
      shHW: J.G.shHW * 0.62 + J.G.chestD * 0.42,
      hipHW: J.G.hipHW * 0.62 + J.G.hipD * 0.42,
    },
    lechVat: truoc ? 0.62 : 0.38,
    shC: doi(J.shC, J.G.chestD),
    waistC: doi(J.waistC, J.G.waistD),
    hipC: doi(J.hipC, J.G.hipD),
  };
}
export const laGocCheo = (d) => d === "down_right" || d === "up_right";
export const lerp = (a, b, t) => a + (b - a) * t;
const mix = (p, q, t) => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), d: lerp(p.d, q.d, t) });
/** Nội suy từng khúc qua các mốc `[t, giá trị]`. */
function curve(pts, t) {
  for (let i = 1; i < pts.length; i++)
    if (t <= pts[i][0]) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      return lerp(v0, v1, (t - t0) / Math.max(1e-6, t1 - t0));
    }
  return pts[pts.length - 1][1];
}
/** Nửa bề rộng thân theo hàng (t = 0 vai, 1 hông): nhìn thẳng thì theo vai / eo / hông, nhìn ngang thì theo bề dày ngực / eo / hông. */
function torsoHalf(J, grow = 0) {
  const G = J.G;
  const side = J.dir === "right";
  const pts = side
    ? [
        [0, G.chestD - 0.6],
        [0.28, G.chestD + G.bust],
        [0.64, G.waistD],
        [1, G.hipD],
      ]
    : [
        [0, G.shHW - 1],
        [0.12, G.shHW],
        [0.64, G.waistHW],
        [1, G.hipHW],
      ];
  if (laGocCheo(J.dir)) {
    // nhìn chéo: bề ngang giữa vai và ngực
    const ben = [
      [0, G.chestD - 0.6],
      [0.28, G.chestD + G.bust],
      [0.64, G.waistD],
      [1, G.hipD],
    ];
    return (t) => curve(pts, t) * 0.6 + curve(ben, t) * 0.42 + grow;
  }
  return (t) => curve(pts, t) + grow;
}

/** Nửa bề rộng đầu ở hàng lệch `v` so với tâm (cằm thon lại). */
export function headHalf(R, v) {
  if (Math.abs(v) > R) return -1;
  let hw = R * Math.sqrt(1 - (v / R) ** 2);
  hw = Math.max(hw, v < 0 ? R * 0.55 : 0);
  if (v > R * 0.25) hw *= 1 - 0.3 * ((v - R * 0.25) / (R * 0.75)) ** 1.4;
  return hw;
}

/** Đầu trần (thuộc lớp THÂN) hoặc lỗ che của đầu (khi vẽ lớp khác). */
export function drawHead(L, S, J, ramp) {
  const R = S.headR;
  const { x: ax, y: ay } = J.headAnchor;
  const d = J.head.d + 1.2;
  for (let y = ay - R; y < ay + R; y++) {
    const v = y + 0.5 - ay;
    const hw = headHalf(R, v);
    if (hw < 0) continue;
    for (let x = ax - R - 1; x <= ax + R; x++) {
      let u = x + 0.5 - ax;
      // nhìn ngang: mặt (phía +x) phẳng hơn gáy, có chóp mũi
      if (J.dir === "right" && u > 0) u *= 1.12;
      if (Math.abs(u) > hw) continue;
      const tone = u < -hw * 0.5 && v < R * 0.2 ? 0 : u > hw * 0.62 || v > R * 0.72 ? 2 : 1;
      L.put(x, y, ramp, tone, PART.HEAD, d);
    }
  }
  if (J.dir === "right")
    L.put(ax + Math.round(R / 1.12), ay + Math.round(R * 0.3), ramp, 1, PART.HEAD, d);
  if (J.dir === "up_right")
    // chéo sau: vành tai bên phải
    for (let y = ay; y <= ay + 1; y++) L.put(ax + Math.round(R * 0.4), y, ramp, 2, PART.HEAD, d);
  if (J.dir === "down")
    for (const sx of [-1, 1]) {
      // vành tai
      const ex = sx < 0 ? ax - R - 1 + 1 : ax + R - 1;
      for (let y = ay; y <= ay + 1; y++)
        L.put(ex + (sx < 0 ? -1 : 1), y, ramp, sx < 0 ? 1 : 2, PART.HEAD, d);
    }
}

function drawArm(L, S, J, side, ramp, grow = 0, bias = 0) {
  const A = side > 0 ? J.armR : J.armL;
  const part = side > 0 ? PART.ARM_R : PART.ARM_L;
  const r = J.G.rArm + grow;
  // nhìn ngang: tay phía xa tối hơn một bậc
  const far = xa(J, side);
  L.capsule(A.sh, A.elbow, r + 0.2, r, ramp, part, 0.5 + bias, far);
  L.capsule(A.elbow, A.hand, r, r - 0.2, ramp, part, 0.5 + bias, far);
}
/**
 * Nhìn từ SAU, tay `A` ở phía trước thân thì lưng che kín: món phủ lưng (áo choàng, dải lụa) không khoét chỗ cho tay, kẻo thủng hai lỗ giữa lưng (#3937).
 * Tay đưa hẳn ra trước (quá 8 điểm) thì luôn khuất; gần thân hơn thì chỉ khuất khi nằm trong bề ngang vai (đứng, đi: tay buông bên hông vẫn lộ).
 * Chỉ áp cho bộ động tác mới (`J.moi`, `frameLayers` đặt); gói bản 1 giữ nguyên hình cũ.
 */
export const taySauLung = (J, A) =>
  J.moi === true &&
  J.dir === "up" &&
  !J.cheo &&
  (A.hand.d < -8 || (A.hand.d < -4 && Math.abs(A.hand.x - J.shC.x) < 1.05 * J.G.shHW));
export function drawHand(L, S, J, side, ramp, bias = 0) {
  const A = side > 0 ? J.armR : J.armL;
  const far = xa(J, side);
  const r = J.G.rArm + 0.15;
  L.capsule(A.hand, A.hand, r, r, ramp, side > 0 ? PART.HAND_R : PART.HAND_L, 0.6 + bias, far);
}
export function drawLeg(L, S, J, side, ramp, grow = 0, from = 0, to = 2, bias = 0) {
  const G = side > 0 ? J.legR : J.legL;
  const part = side > 0 ? PART.LEG_R : PART.LEG_L;
  const r = J.G.rLeg + grow;
  const far = xa(J, side);
  // `from` / `to` tính theo chiều dài: 0..1 = đùi, 1..2 = ống chân
  const seg = (p, q, s0, s1, ra, rb) => {
    const a = Math.max(from, s0);
    const b = Math.min(to, s1);
    if (b <= a) return;
    L.capsule(
      mix(p, q, a - s0),
      mix(p, q, b - s0),
      lerp(ra, rb, a - s0),
      lerp(ra, rb, b - s0),
      ramp,
      part,
      -0.5 + bias,
      far,
    );
  };
  seg(G.hip, G.knee, 0, 1, r + 0.2, r - 0.1);
  seg(G.knee, G.ankle, 1, 2, r - 0.1, r - 0.6);
}
export function drawFoot(L, S, J, side, ramp, grow = 0, bias = 0) {
  const G = side > 0 ? J.legR : J.legL;
  const far = xa(J, side);
  const r = S.footH / 2 + 0.55 + grow;
  // đế bàn chân không bao giờ thấp hơn đường chân (hàng cuối của hình là `ground - 1`)
  const cap = S.ground - 0.3 - r;
  const a = { x: G.ankle.x, y: Math.min(cap, G.ankle.y + S.footH / 2), d: G.ankle.d };
  const b = { x: G.toe.x, y: Math.min(cap, G.toe.y + S.footH / 2), d: G.toe.d };
  L.capsule(a, b, r, r - 0.2, ramp, side > 0 ? PART.LEG_R : PART.LEG_L, -0.4 + bias, far);
}

/**
 * Chỗ đặt BÀN CHÂN GỌN của một bên (mục 106 điểm 6): `(c, r)` = cột tính từ giữa cổ chân, hàng tính từ đế lên (0 = đế) -> điểm ảnh `[x, y]`.
 * Nhìn ngang: cột dương về phía mũi; chân sau nhấc GÓT còn mũi giữ đất, chân trước chạm gót thì mũi hơi chếch lên. Nhìn thẳng / sau lưng: cột dương về phía TRONG.
 */
export function datBanChan(S, J, side) {
  const G = side > 0 ? J.legR : J.legL;
  const dat = S.ground - 1;
  const x0 = Math.floor(G.ankle.x);
  const de = Math.min(dat, Math.round(G.ankle.y + S.footH - 1));
  // hai góc chéo (#2985): mũi cả hai bàn chân cùng chếch về bên phải
  if (J.dir === "down_right" || J.dir === "up_right") return (c, r) => [x0 + c, de - r];
  if (J.dir !== "right") {
    const trong = G.ankle.x > J.hipC.x || (G.ankle.x === J.hipC.x && side < 0) ? -1 : 1;
    return (c, r) => [x0 + c * trong, de - r];
  }
  const nhac = dat - de;
  const sau = G.ankle.x < G.hip.x - 1;
  const nghieng = sau ? Math.min(3, nhac) : G.ankle.x > G.hip.x + 1 && nhac > 0 ? -1 : 0;
  return (c, r) => [x0 + c, de - r + Math.round((nghieng * Math.max(0, Math.min(4, c + 1))) / 4)];
}
/** Cột bàn chân thân trần ở từng hàng (đế, giữa, cổ), nằm lọt trong mọi khuôn hài của `hai.mjs`. */
const O_BAN_CHAN = { right: [[-1, 2], [-1, 3], [-1, 1]], down: [[-1, 2], [-1, 2], [-1, 1]], up: [[-1, 1], [-1, 1], [-1, 1]], down_right: [[-1, 2], [-1, 2], [-1, 1]], up_right: [[-1, 2], [-1, 1], [-1, 1]] }; // prettier-ignore

/** Lớp THÂN (z 3): thân trần theo dải da, có đồ lót trắng cố định. Riêng mỗi giới. */
export function bodyLayer(S, J) {
  const L = new Layer(S.W, S.H);
  drawHead(L, S, J, RAMP.SKIN);
  L.capsule(J.neckTop, J.shC, S.headR * 0.3, S.headR * 0.32, RAMP.SKIN, PART.NECK, 0.9, 1);
  L.column({ ...J.shC, y: J.shC.y - 0.5 }, J.hipC, torsoHalf(J), RAMP.SKIN, PART.TORSO);
  for (const side of [1, -1]) {
    drawLeg(L, S, J, side, RAMP.SKIN);
    // bàn chân GỌN: chỉ những điểm lọt trong khuôn hài, và không vượt khối bàn chân cũ (hài mẫu 1, hài 3 vẫn phủ kín)
    const khoi = new Layer(S.W, S.H);
    drawFoot(khoi, S, J, side, RAMP.SKIN);
    const dat = datBanChan(S, J, side);
    O_BAN_CHAN[J.dir].forEach(([c0, c1], r) => {
      for (let c = c0; c <= c1; c++) {
        const [x, y] = dat(c, r);
        const i = y * S.W + x;
        if (khoi.at(x, y) >= 0) L.put(x, y, RAMP.SKIN, khoi.tone[i], khoi.part[i], khoi.depth[i]);
      }
    });
    drawArm(L, S, J, side, RAMP.SKIN);
    drawHand(L, S, J, side, RAMP.SKIN);
    // đồ lót: quần ngắn
    drawLeg(L, S, J, side, RAMP.WHITE, 0.15, 0, 0.45, 0.05);
  }
  // đồ lót: phần hông và (nữ) dải ngực
  const y0 = Math.round(J.shC.y);
  const y1 = Math.round(J.hipC.y);
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0);
    if (t > 0.72 || (J.G.bust > 0 && t > 0.14 && t < 0.46))
      for (let x = 0; x < S.W; x++) L.decal(x, y, RAMP.WHITE, PART.TORSO);
  }
  return L.finish();
}

/** Lỗ che: phần cơ thể ở GẦN người xem hơn lớp đang vẽ (bàn tay trước vạt áo, đầu trước cổ áo) khoét lớp đó để lộ lớp thân bên dưới. */
function occluders(L, S, J, { arms = false } = {}) {
  drawHead(L, S, J, HOLE);
  for (const side of [1, -1]) {
    drawHand(L, S, J, side, HOLE);
    if (arms) drawArm(L, S, J, side, HOLE);
  }
}

/** Gấu áo cách đường chân bao nhiêu điểm ở bộ động tác mới: chừa đúng phần bàn chân, che cổ hài và ống chân (mẫu HM, mục 115). */
export const GAU_MAU = 4;
/** Áo váy ngắn tới đâu thì ở bộ động tác mới cũng kéo vạt xuống che cổ chân. */
export const VAT_MAU = 1.6;
/** Vạt ngắn từ đây trở xuống là áo ngắn mặc với quần dài: giữ nguyên độ dài. */
export const AO_NGAN = 1.1;

/**
 * Y phục sinh từ DỮ LIỆU (áo mới = một bảng số, không vẽ tay từng khung): thân áo ôm khối thân, ống tay theo tay, vạt theo hai chân.
 * `def`: `sleeve` (độ dài ống tay 0..1 của cẳng tay, `flare` loe cổ tay), `skirt` (`len` 0..2 theo chân, `flare`), `collar`, `belt`, `hem`, `cuff`.
 * Hoạ tiết theo bậc (tùy chọn, thiếu = không có): `song` gợn sóng trên gấu; `kim_gau` chỉ vàng trên gấu; `xe` vạt xẻ lộ lớp lụa trắng; `giua` dải dọc giữa vạt có điểm vàng;
 * `vai` áo khoác vai (`"tron"` / `"mui"` = vân kiên bốn múi / `"nhon"` = vai vểnh), `kim_vai` viền vàng; `boi` khoá đai vàng + tua ngọc; `chua_mep` vạt không chạm mép khung.
 */
export function outfitLayer(S, J, def) {
  const L = new Layer(S.W, S.H);
  const k = S.W / 48;
  const g = J.G.bust > 0 ? def.nu : def.nam;
  // thân áo
  L.column({ ...J.shC, y: J.shC.y - 1 }, J.hipC, torsoHalf(J, 0.8), RAMP.MAIN, PART.TORSO, 0.1);
  // vạt: phủ theo hai chân rồi lấp giữa hai chân từng hàng
  const sk = new Layer(S.W, S.H);
  // bộ động tác mới: áo váy (không phải áo ngắn mặc với quần) dài ít nhất tới che cổ chân
  const hemT = J.pose.phu && g.skirt.len > AO_NGAN ? Math.max(VAT_MAU, g.skirt.len) : g.skirt.len;
  for (const side of [1, -1]) {
    const G = side > 0 ? J.legR : J.legL;
    const r = J.G.rLeg + 1.1 * k;
    const fl = g.skirt.flare * k;
    const end = hemT <= 1 ? mix(G.hip, G.knee, hemT) : mix(G.knee, G.ankle, hemT - 1);
    const knee = hemT <= 1 ? end : G.knee;
    sk.capsule(G.hip, knee, r + 0.4, r + fl * 0.5, RAMP.MAIN, PART.SKIRT);
    sk.capsule(knee, end, r + fl * 0.5, r + fl, RAMP.MAIN, PART.SKIRT);
  }
  const skD = J.hipC.d + 0.2;
  const top = Math.round(J.hipC.y) - 1;
  let bottom = top;
  const rows = [];
  const het = def.chua_mep ? S.H - 1 : S.H;
  for (let y = top; y < het; y++) {
    let lo = 1e9;
    let hi = -1e9;
    for (let x = 0; x < S.W; x++)
      if (sk.at(x, y) >= 0) {
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      }
    if (hi < lo) continue;
    // `chua_mep`: vạt xoè rộng (đâm, chạy) chừa một cột trống ở mép khung, không thì nét viền bị cắt cụt
    const m = def.chua_mep ? 1 : 0;
    rows.push([y, Math.max(m, lo), Math.min(S.W - 1 - m, hi)]);
    bottom = y;
  }
  if (J.pose.phu && hemT > 1.25) {
    ruVat(S, J, rows);
    // gấu không xuống dưới đường chân, và nhấc nhẹ khi bước (`pose.gau`) để ló mũi hài
    const day = Math.min(bottom, S.ground - 1 - Math.max(GAU_MAU, J.pose.gau ?? 0));
    while (rows.at(-1)[0] > day) rows.pop();
    bottom = day;
  }
  bayVat(S, J, rows, top, bottom);
  const nep = J.pose.nep ?? 0;
  for (const [y, lo, hi] of rows) {
    const v = (y - top) / Math.max(1, bottom - top);
    for (let x = lo; x <= hi; x++) {
      const u = (x - lo) / Math.max(1, hi - lo);
      let tone = u < 0.2 ? 0 : u > 0.78 ? 2 : 1;
      // nếp gấp dọc ở nửa dưới vạt
      if (v > 0.3 && (Math.abs(u - 0.38 - nep * v) < 0.045 || Math.abs(u - 0.64 - nep * v) < 0.045))
        tone = 2;
      L.put(x, y, RAMP.MAIN, tone, PART.SKIRT, skD);
    }
  }
  // gấu vạt: hai điểm thấp nhất mỗi cột (điểm cuối sẽ thành mực viền)
  if (def.hem)
    for (let x = 0; x < S.W; x++) {
      let n = 0;
      for (let y = S.H - 1; y >= 0 && n < 2; y--)
        if (L.at(x, y) >= 0 && L.part[y * S.W + x] === PART.SKIRT) {
          L.decal(x, y, RAMP.SUB, PART.SKIRT);
          n++;
        } else if (n) break;
    }
  const N = khungNet(J);
  hoaTietVat(L, S, N, def, rows, top, bottom);
  // ống tay
  for (const side of [1, -1]) {
    const A = side > 0 ? J.armR : J.armL;
    const part = side > 0 ? PART.ARM_R : PART.ARM_L;
    const far = xa(J, side);
    const r = J.G.rArm + 0.9 * k;
    const fl = g.sleeve.flare * k;
    const end = mix(A.elbow, A.hand, g.sleeve.len);
    // tay vươn hết cỡ (góc chéo; bộ động tác mới thì mọi hướng, #4007): miệng tay áo rộng co vào trong khung chứ không bị cắt phẳng
    if (laGocCheo(J.dir) || J.pose.phu) {
      const le = r + fl + (laGocCheo(J.dir) ? 1.6 : 0.6); // 0,6: nét viền nằm đúng cột mép, tay áo chỉ dời vừa đủ nên không rời chuôi kiếm
      end.x = Math.max(le, Math.min(S.W - le, end.x));
      end.y = Math.max(le, end.y);
    }
    L.capsule(A.sh, A.elbow, r + 0.3, r + fl * 0.4, RAMP.MAIN, part, 0.6, far);
    L.capsule(A.elbow, end, r + fl * 0.4, r + fl, RAMP.MAIN, part, 0.6, far);
    if (def.cuff)
      L.capsule(mix(A.elbow, end, 0.86), end, r + fl * 0.9, r + fl, RAMP.SUB, part, 0.62, far);
  }
  // đai lưng
  const yW = Math.round(J.waistC.y);
  const beltH = Math.max(1, Math.round(2 * k));
  if (def.belt)
    for (let y = yW; y < yW + beltH; y++)
      for (let x = 0; x < S.W; x++) L.decal(x, y, RAMP.SUB, PART.TORSO);
  // cổ áo
  const yS = Math.round(J.shC.y) - 1;
  const cx = Math.round(J.shC.x);
  const wx = Math.round(J.waistC.x);
  if (def.collar === "cheo") {
    if (J.dir === "down_right") {
      // giao lĩnh nhìn chéo: chỗ giao dời theo ngực về phía mặt quay, vạt gần thấy dài, vạt xa ngắn
      const n = yW - yS;
      for (let i = 0; i <= n; i++) {
        const t = i / Math.max(1, n);
        const xa = Math.round(lerp(cx + 3.6 * k, wx - 0.5 * k, t));
        L.decal(xa, yS + i, RAMP.SUB, PART.TORSO);
        if (t < 0.45) {
          const xb = Math.round(lerp(cx - 1.4 * k, cx + 1.4 * k, t / 0.45));
          L.decal(xb, yS + i, RAMP.SUB, PART.TORSO);
          for (let x = xb + 1; x < xa; x++) L.decal(x, yS + i, RAMP.WHITE, PART.TORSO, 1);
        }
      }
    } else if (J.dir === "up_right") {
      for (let x = cx - Math.round(2 * k); x < cx + Math.round(3 * k); x++)
        for (let y = yS; y < yS + beltH; y++) L.decal(x, y, RAMP.SUB, PART.TORSO);
    } else if (J.dir === "down") {
      // giao lĩnh: vạt trái đè vạt phải, khe cổ lộ lớp áo trong màu trắng
      const n = yW - yS;
      for (let i = 0; i <= n; i++) {
        const t = i / Math.max(1, n);
        const xa = Math.round(lerp(cx + 2 * k, wx - 3 * k, t));
        for (let w = 0; w < Math.max(1, Math.round(1.6 * k)); w++)
          L.decal(xa + w, yS + i, RAMP.SUB, PART.TORSO);
        if (t < 0.42) {
          const xb = Math.round(lerp(cx - 3 * k, cx - 0.5 * k, t / 0.42));
          for (let w = 0; w < Math.max(1, Math.round(1.6 * k)); w++)
            L.decal(xb - w, yS + i, RAMP.SUB, PART.TORSO);
          for (let x = xb + 1; x < xa; x++) L.decal(x, yS + i, RAMP.WHITE, PART.TORSO, 1);
        }
      }
    } else if (J.dir === "up") {
      for (let x = cx - Math.round(3 * k); x < cx + Math.round(3 * k); x++)
        for (let y = yS; y < yS + beltH; y++) L.decal(x, y, RAMP.SUB, PART.TORSO);
    } else {
      const n = yW - yS;
      for (let i = 0; i <= n; i++) {
        const xa = Math.round(lerp(cx + 0.5 * k, wx + J.G.waistD - 0.5, i / Math.max(1, n)));
        for (let w = 0; w < Math.max(1, Math.round(1.4 * k)); w++)
          L.decal(xa + w, yS + i, RAMP.SUB, PART.TORSO);
      }
    }
  }
  // dây đai buông trước vạt (nhìn thẳng)
  if (def.belt && (J.dir === "down" || J.dir === "down_right"))
    for (let i = 0; i < Math.round(6 * k); i++) {
      const x = wx + Math.round((J.dir === "down" ? -2 : 1) * k);
      L.decal(x, yW + beltH + i, RAMP.SUB, PART.SKIRT);
      L.decal(x, yW + beltH + i, RAMP.SUB, PART.TORSO);
    }
  if (def.boi) khoaDai(L, S, N, yW, beltH);
  if (def.vai) khoacVai(L, S, J, def);
  // nét riêng của áo theo trang bị (`ao-trang-bi.mjs`)
  def.ve?.(L, S, N, { rows, yW, top, bottom });
  occluders(L, S, J);
  return L.finish();
}

/**
 * Áo DÀI rủ tự nhiên (`pose.phu`): chân nhấc lên thì gấu áo không co theo chân, mỗi hàng chỉ được hẹp hơn hàng trên một chút.
 * Nhờ vậy khi bước chỉ lộ mũi hài, không hở cổ chân (QUYET_DINH_M3 mục 102.3). Áo ngắn và lúc quỳ / ngồi thì không áp.
 */
function ruVat(S, J, rows) {
  const thu = J.dir === "right" ? 0.9 : laGocCheo(J.dir) ? 0.3 : 0.35;
  for (let i = 1; i < rows.length; i++) {
    rows[i][1] = Math.min(rows[i][1], rows[i - 1][1] + thu);
    rows[i][2] = Math.max(rows[i][2], rows[i - 1][2] - thu);
  }
  for (const r of rows) {
    r[1] = Math.round(r[1]);
    r[2] = Math.round(r[2]);
  }
}

/**
 * Vạt áo bay TRỄ theo chuyển động (`pose.vat`, không có thì giữ nguyên): `sau` = gấu kéo dài về phía sau khi nhìn ngang (px), `lac` = gấu đưa sang một bên khi nhìn
 * thẳng / sau lưng (px, dương = bên phải nhân vật), `xoe` = gấu phồng đều ra hai bên, mép gợn sóng (px; khí bung lúc đột phá). Chỉ NỚI mép vạt nên không bao giờ hở chân.
 */
function bayVat(S, J, rows, top, bottom) {
  const vat = J.pose.vat;
  if (!vat) return;
  for (const r of rows) {
    const v = ((r[0] - top) / Math.max(1, bottom - top)) ** 1.15;
    if (vat.xoe) {
      const gon = vat.xoe * v + Math.sin(v * 7 + (vat.lac ?? 0)) * Math.min(1, vat.xoe * 0.25);
      r[1] = Math.max(1, Math.round(r[1] - Math.max(0, gon)));
      r[2] = Math.min(S.W - 2, Math.round(r[2] + Math.max(0, gon * (J.dir === "right" ? 0.5 : 1))));
    }
    if (J.dir === "right" || laGocCheo(J.dir))
      r[1] = Math.max(1, r[1] - Math.round((vat.sau ?? 0) * v));
    else {
      const d = Math.round((vat.lac ?? 0) * v * (J.dir === "down" ? -1 : 1));
      if (d < 0) r[1] = Math.max(1, r[1] + d);
      else r[2] = Math.min(S.W - 2, r[2] + d);
    }
  }
}

/** Hoạ tiết trên VẠT áo: `rows` = các hàng `[y, trái, phải]` của vạt từ hông (`top`) tới gấu (`bottom`). */
function hoaTietVat(L, S, J, def, rows, top, bottom) {
  const ngang = J.dir === "right";
  const vat = (x, y, ramp, tone) => L.decal(x, y, ramp, PART.SKIRT, tone);
  for (const [y, lo, hi] of rows) {
    const v = (y - top) / Math.max(1, bottom - top);
    // nhìn ngang thì đường giữa áo nằm ở mép trước
    const giua = ngang ? hi - 2 : Math.round(lerp(lo, hi, J.lechVat ?? 0.5));
    if (def.xe && J.dir !== "up" && v > 0.22) {
      const nua = Math.min((hi - lo) * 0.24, 0.6 + v * 2.6);
      for (let x = Math.ceil(giua - nua); x <= giua + nua; x++)
        vat(x, y, RAMP.WHITE, x < giua ? 1 : 2);
    }
    if (def.giua && J.dir !== "up") {
      for (let x = giua - 1; x <= giua + (ngang ? 0 : 1); x++)
        vat(x, y, RAMP.SUB, x < giua ? 0 : 1);
      if ((y - top) % 4 === 2) vat(giua, y, RAMP.GOLD, 1);
    }
  }
  if (def.nui || def.suong || def.long_gau || def.may || def.bang)
    hoaTietNgoaiTrang(L, S, J, def, rows, top, bottom);
  // gợn sóng / chỉ vàng: đi theo mép gấu của TỪNG cột nên không đứt khi vạt lệch
  if (def.song || def.kim_gau)
    for (let x = 0; x < S.W; x++) {
      let y = S.H - 1;
      while (y >= top && !(L.at(x, y) >= 0 && L.part[y * S.W + x] === PART.SKIRT)) y--;
      if (y < top + 4) continue;
      const buoc = (((x - S.cx) % 4) + 4) % 4;
      if (def.kim_gau) vat(x, y - 2, RAMP.GOLD, buoc < 2 ? 0 : 1);
      if (def.song) {
        const g = y - (def.kim_gau ? 3 : 2);
        vat(x, g, RAMP.SUB, 1);
        if (buoc === 1 || buoc === 2) vat(x, g - 1, RAMP.SUB, 0);
      }
    }
}

/** Mây cuộn 6x3 của y phục Hàn Vân. */
const MAY = [".##...", "#..##.", "######"];
/** Ma trận rải điểm 4x4 (0..15): điểm trắng thưa dần theo chiều cao mà không cần nửa trong suốt. */
const RAI = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Hoạ tiết vạt của y phục NGOẠI TRANG: dãy núi, sương, mây, gấu lông. Mọi vị trí tính từ HÔNG nên hoạ tiết đi theo người. */
function hoaTietNgoaiTrang(L, S, J, def, rows, top, bottom) {
  const cx = Math.round(J.hipC.x);
  const vat = (x, y, ramp, tone) => L.decal(x, y, ramp, PART.SKIRT, tone);
  const du = (n, m) => ((n % m) + m) % m;
  if (def.may)
    for (const [y, lo, hi] of rows) {
      const r = y - top - Math.round((bottom - top) * 0.3);
      const o = Math.floor(r / 4);
      if (r < 0 || r % 4 > 2 || y > bottom - 4) continue;
      for (let x = lo; x <= hi; x++)
        if (MAY[r % 4][du(x - cx + (o & 1 ? 9 : 3), 12)] === "#") vat(x, y, RAMP.SUB, 1);
    }
  if (def.suong)
    for (const [y, lo, hi] of rows) {
      const v = (y - top) / Math.max(1, bottom - top);
      const day = (v - 0.4) * 1.7 * 16;
      for (let x = lo; x <= hi; x++)
        if (RAI[du(y, 4) * 4 + du(x - cx, 4)] < day) vat(x, y, RAMP.WHITE, x > cx + 2 ? 1 : 0);
    }
  if (def.nui || def.long_gau || def.bang)
    for (let x = 0; x < S.W; x++) {
      let y = S.H - 1;
      while (y >= top && !(L.at(x, y) >= 0 && L.part[y * S.W + x] === PART.SKIRT)) y--;
      if (y < top + 4) continue;
      if (def.long_gau)
        for (let i = 0; i < 3 + (du(x - cx, 3) === 0); i++)
          vat(x, y - i, RAMP.WHITE, i > 1 ? 0 : 1);
      if (def.bang) {
        // tinh thể băng: mũi nhọn chĩa lên từ gấu, cao thấp xen nhau, sườn trái sáng
        const p = du(x - cx + 1, 6);
        const cao = [1, 3, 6, 3, 2, 3][p];
        for (let i = 0; i <= cao; i++) vat(x, y - i, RAMP.SUB, p === 1 || p === 5 ? 0 : 1);
      }
      if (def.nui) {
        // hai đỉnh cao thấp xen nhau, sườn phải tối
        const p = du(x - cx + 3, 10);
        const cao = Math.max(6 - Math.abs(p - 3) * 1.6, 3 - Math.abs(p - 8));
        for (let i = 0; i <= Math.round(cao) + 1; i++)
          vat(x, y - i, RAMP.SUB, p <= 3 || p >= 7 ? 1 : 2);
      }
    }
}

/** Khoá đai vàng + tua ngọc buông bên hông (hướng lên chỉ thấy đai). */
function khoaDai(L, S, J, yW, beltH) {
  if (J.dir === "up") return;
  const x = Math.round(J.waistC.x) + (J.dir === "right" ? Math.round(J.G.waistD) - 1 : 0);
  for (let i = 0; i < beltH; i++)
    for (const dx of [-1, 0]) L.decal(x + dx, yW + i, RAMP.GOLD, PART.TORSO, dx ? 0 : 1);
  const tx = J.dir === "right" ? x - 3 : x + 2;
  for (let i = 0; i < Math.round(S.W / 9); i++)
    for (const p of [PART.TORSO, PART.SKIRT])
      L.decal(tx, yW + beltH + i, i === 0 ? RAMP.GOLD : RAMP.WHITE, p, i === 0 ? 1 : 0);
}

/** Áo khoác VAI phủ trên hai ống tay: mép dưới theo kiểu `def.vai`. */
function khoacVai(L, S, J, def) {
  const R = S.headR;
  const y0 = Math.round(J.shC.y) - 1;
  const cx = J.shC.x;
  const cheo = laGocCheo(J.dir);
  const hw =
    (J.dir === "right" ? J.G.chestD : cheo ? J.G.shHW * 0.6 + J.G.chestD * 0.42 - 0.4 : J.G.shHW) +
    (def.vai === "nhon" ? 2.6 : 1.9);
  const cao = R * (def.vai === "tron" ? 0.62 : 0.86);
  // nhìn ngang: vai tay GẦN nhô trước thân, khoác vai phải phủ lên nó (cẳng tay đưa ra trước vẫn thấy vì nằm ngoài bề ngang khoác)
  const sau = (J.dir === "right" || cheo ? Math.max(J.armR.sh.d, J.shC.d) : J.shC.d) + 1.05;
  const day = (au) => {
    if (def.vai === "mui") return cao * (0.72 + 0.28 * Math.cos(au * Math.PI * 3));
    if (def.vai === "long") return cao * (au > 0.86 ? 0.5 : 0.62);
    if (def.vai === "nhon") return cao * (0.95 - 0.55 * au);
    return cao * Math.sqrt(Math.max(0, 1 - (au * 0.8) ** 2));
  };
  for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
    const u = (x + 0.5 - cx) / hw;
    const au = Math.abs(u);
    if (au > 1) continue;
    // vai xuôi; kiểu "nhon" thì đầu vai vểnh lên
    const tren = y0 + Math.round(def.vai === "nhon" ? (au > 0.8 ? -1 : 0) : au ** 2.4 * R * 0.35);
    const duoi = y0 + Math.max(2, Math.round(day(au)));
    for (let y = tren; y <= duoi; y++)
      L.put(
        x,
        y,
        def.vai === "long" ? RAMP.WHITE : def.kim_vai && y === duoi - 1 ? RAMP.GOLD : RAMP.SUB,
        u < -0.35 ? 0 : u > 0.5 ? 2 : 1,
        PART.VAI,
        sau,
      );
  }
}

/** Lớp HÀI (z 5): bàn chân + cổ chân, dải "chính" của lớp hài. */
export function bootsLayer(S, J) {
  const L = new Layer(S.W, S.H);
  for (const side of [1, -1]) {
    drawLeg(L, S, J, side, RAMP.MAIN, 0.35, 1.45, 2, 0.05);
    drawFoot(L, S, J, side, RAMP.MAIN, 0.3, 0.05);
    drawLeg(L, S, J, side, RAMP.SUB, 0.4, 1.45, 1.6, 0.06);
  }
  return L.finish();
}

// ---------------------------------------------------------------------------------------------------------------------
// Lớp ĐẦU: vẽ THEO TƯ THẾ trong một ô nhỏ rồi đặt theo điểm neo đầu của từng khung (không vẽ lại mỗi khung).

/** Ô của lớp đầu: tâm đầu nằm ở (`ox`, `oy`) trong ô. */
export function headTileSize(S) {
  const R = S.headR;
  return { w: 2 * R + 12, h: 3 * R + 20, ox: R + 6, oy: R + 8 };
}

export function knot(L, T, R, cx, d, ribbon = true) {
  const rx = R * 0.42;
  const ry = R * 0.38;
  const cy = T.oy - R - ry + 0.6;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx;
      const v = (y + 0.5 - cy) / ry;
      if (u * u + v * v > 1) continue;
      L.put(x, y, RAMP.HAIR, u < -0.2 && v < 0.1 ? 0 : u > 0.45 ? 2 : 1, 20, d);
    }
  // trâm cài ngang búi tóc
  const py = Math.round(cy - 0.5);
  for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 1); x++)
    L.put(x, py, RAMP.GOLD, x < cx ? 0 : 1, 21, d + 0.1);
  // dải buộc chân búi
  if (ribbon)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx - 1); x++)
      L.put(x, Math.round(T.oy - R - 0.2), RAMP.SUB, x < cx ? 0 : 1, 22, d + 0.2);
}

/** Kiểu tóc 1 "búi cao, tóc dài buông": phần SAU. `sway` = tư thế lay (0 / 1). Hướng `up` thì phần này vẽ TRÊN y phục (phủ lưng). */
export function hairBackTile(S, dir, sway = 0) {
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  const long = R + Math.round(R * 1.7);
  if (dir === "down") {
    for (let v = -R - 1; v <= long; v++) {
      const y = T.oy + v;
      let hw;
      if (v < 0) hw = (R + 1.3) * Math.sqrt(Math.max(0, 1 - (v / (R + 1.3)) ** 2));
      else hw = lerp(R + 1.3, R - 0.5, Math.min(1, v / long) ** 1.6);
      const sh = v > R + 2 ? sway : 0;
      for (let x = Math.floor(T.ox - hw); x < Math.ceil(T.ox + hw); x++) {
        const u = (x + 0.5 - T.ox) / hw;
        if (Math.abs(u) > 1) continue;
        L.put(x + sh, y, RAMP.HAIR, u < -0.6 ? 1 : 2, 23, 0);
      }
    }
  } else if (dir === "up") {
    for (let v = -R - 1; v <= long + 1; v++) {
      const y = T.oy + v;
      let hw;
      if (v < R * 0.5)
        hw = Math.max(headHalf(R, Math.max(-R + 0.01, Math.min(R - 0.01, v))), 0) + 1.2;
      else hw = lerp(R * 0.95 + 1, R * 0.42, Math.min(1, (v - R * 0.5) / (long - R * 0.5)) ** 1.3);
      if (v < -R) hw = R * 0.6;
      const sh = v > R + 3 ? sway : 0;
      for (let x = Math.floor(T.ox - hw); x < Math.ceil(T.ox + hw); x++) {
        const u = (x + 0.5 - T.ox) / hw;
        if (Math.abs(u) > 1) continue;
        let tone = u < -0.55 ? 0 : u > 0.5 ? 2 : 1;
        // lọn tóc: vệt sáng / tối chạy dọc
        if (v > -R * 0.2 && Math.abs(u + 0.18) < 0.09) tone = 0;
        if (v > 0 && Math.abs(u - 0.22) < 0.09) tone = 2;
        L.put(x + sh, y, RAMP.HAIR, tone, 23, 0);
      }
    }
    knot(L, T, R, T.ox, 1);
    // hai dải lụa buông sau gáy
    for (let i = 0; i < Math.round(R * 0.9); i++)
      for (const sx of [-2, 1])
        L.put(
          T.ox + sx + (i > 2 ? sway * Math.sign(sx) : 0),
          T.oy - R + 1 + i,
          RAMP.SUB,
          sx < 0 ? 0 : 1,
          22,
          1.2,
        );
  } else {
    // nhìn ngang (mặt quay sang +x): đuôi tóc buông sau lưng
    for (let v = -Math.round(R * 0.4); v <= long; v++) {
      const y = T.oy + v;
      const c = T.ox - R * 0.72 - 0.1 * Math.max(0, v) - (v > R + 2 ? sway : 0);
      const hw = lerp(R * 0.45, R * 0.24, Math.max(0, v) / long);
      for (let x = Math.floor(c - hw); x < Math.ceil(c + hw); x++) {
        const u = (x + 0.5 - c) / hw;
        if (Math.abs(u) > 1) continue;
        L.put(x, y, RAMP.HAIR, u < -0.3 ? 1 : 2, 23, 0);
      }
    }
  }
  return L.finish();
}

/** Kiểu tóc 1: phần TRƯỚC (mái, tóc mai, búi + trâm). */
export function hairFrontTile(S, dir) {
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (dir === "up") return L;
  for (let v = -R - 1; v < R; v++) {
    const y = T.oy + v;
    const hwHead = v < -R ? R * 0.55 : headHalf(R, v);
    for (let x = T.ox - R - 2; x <= T.ox + R + 1; x++) {
      const u = x + 0.5 - T.ox;
      const au = Math.abs(u);
      let on;
      if (dir === "down") {
        // đường mái: rẽ ngôi giữa, hai bên mái dài dần, sát thái dương thành tóc mai
        const line =
          au < R * 0.14
            ? -R * 0.62
            : au < R * 0.62
              ? lerp(-R * 0.5, -R * 0.2, (au - R * 0.14) / (R * 0.48))
              : au < R * 0.82
                ? -R * 0.12
                : R * 0.42;
        on = au <= hwHead + (v < -R * 0.2 ? 1 : 0.4) && v < line;
      } else {
        // nhìn ngang: phủ đỉnh + nửa sau đầu, mái trước trán, tóc mai trước tai
        const back = u < -R * 0.12 + Math.max(0, v) * 0.1 && v < R * 0.72;
        const top = v < -R * 0.38 + (u > R * 0.3 ? 1 : 0) && u < R * 0.86;
        const burn = u >= -R * 0.2 && u < R * 0.12 && v < R * 0.32;
        on = au <= hwHead + (v < -R * 0.2 || u < 0 ? 1 : 0.2) && (back || top || burn);
      }
      if (!on) continue;
      let tone = u < -R * 0.15 && v < -R * 0.45 ? 0 : u > R * 0.5 ? 2 : 1;
      // vệt bóng tóc
      if (Math.abs(v + R * 0.62) < 0.6 && u > -R * 0.7 && u < R * 0.25) tone = 0;
      L.put(x, y, RAMP.HAIR, tone, 24, 2);
    }
  }
  knot(L, T, R, dir === "right" ? T.ox - R * 0.2 : T.ox, 3, dir === "down");
  return L.finish();
}

/** Mặt 1: mắt (dải màu mắt), mày (dải tóc), miệng. Hướng `up` không có mặt. */
export function faceTile(S, dir) {
  const R = S.headR;
  const T = headTileSize(S);
  const L = new Layer(T.w, T.h);
  if (dir === "up") return L;
  const tall = R >= 7 ? 3 : 2;
  const eye = (x0) => {
    const y0 = T.oy;
    for (let dx = 0; dx < 2; dx++) {
      L.put(x0 + dx, y0, RAMP.HAIR, 3, 30, 0);
      L.put(x0 + dx, y0 + 1, dx === 0 ? RAMP.WHITE : RAMP.EYE, dx === 0 ? 0 : 1, 30, 0);
      if (tall === 3) L.put(x0 + dx, y0 + 2, RAMP.EYE, dx === 0 ? 1 : 2, 30, 0);
      // mày
      L.put(x0 + dx, y0 - 2, RAMP.HAIR, 2, 30, 0);
    }
  };
  const my = T.oy + Math.round(R * 0.62);
  if (dir === "down") {
    const ex = Math.round(R * 0.46);
    eye(T.ox - ex - 1);
    eye(T.ox + ex - 1);
    L.put(T.ox - ex - 2, T.oy - 2, RAMP.HAIR, 2, 30, 0);
    L.put(T.ox + ex + 1, T.oy - 2, RAMP.HAIR, 2, 30, 0);
    L.put(T.ox - 1, my, RAMP.LIP, 1, 30, 0);
    L.put(T.ox, my, RAMP.LIP, 2, 30, 0);
  } else {
    eye(T.ox + Math.round(R * 0.3));
    L.put(T.ox + Math.round(R * 0.5), my, RAMP.LIP, 1, 30, 0);
  }
  // mặt không lấy viền mực: giữ nguyên sắc độ đã đặt
  return L;
}

/** Kiếm 1 ở một trong 8 góc (0 = chỉ sang phải, bước 45 độ theo chiều kim đồng hồ); chuôi nằm ở tâm ô. */
export function weaponTile(S, ang) {
  const n = 2 * Math.ceil(S.blade + 8);
  const L = new Layer(n, n);
  const o = n / 2;
  const th = (ang * Math.PI) / 4;
  const dx = Math.cos(th);
  const dy = Math.sin(th);
  const at = (t, s = 0) => ({ x: o + dx * t - dy * s, y: o + dy * t + dx * s, d: 0 });
  L.capsule(at(-2.6), at(1.6), 1.3, 1.3, RAMP.GRIP, 40);
  L.capsule(at(-3.4), at(-3), 1.6, 1.6, RAMP.GOLD, 41, 0.1);
  L.capsule(at(3.2), at(3.2 + S.blade - 2), 2.05, 1.9, RAMP.STEEL, 42);
  L.capsule(at(3.2 + S.blade - 2), at(3.2 + S.blade), 1.9, 0.9, RAMP.STEEL, 42);
  L.capsule(at(2.4, -3), at(2.4, 3), 1.3, 1.3, RAMP.GOLD, 41, 0.2);
  return L.finish();
}

/** Thứ tự lớp theo hướng (dưới -> trên). Hướng `up`: tóc sau phủ lên y phục. `cloak` / `accessory` / `hat` chỉ vẽ khi có áo choàng / phụ kiện / mũ; phụ kiện ngay dưới tóc trước, mũ trên mọi lớp đầu ở cả ba hướng. Vũ khí thêm ở đầu / cuối theo `weapon.z` của khung. */
export const Z_ORDER = {
  down: ["hairBack", "body", "boots", "outfit", "cloak", "face", "accessory", "hairFront", "hat"],
  right: ["hairBack", "body", "boots", "outfit", "cloak", "face", "accessory", "hairFront", "hat"],
  up: ["body", "boots", "outfit", "cloak", "accessory", "hairFront", "hairBack", "hat"],
};
/** Thứ tự lớp của hai góc chéo (`goc-cheo.mjs`): chéo trước như nhìn thẳng, chéo sau như nhìn sau lưng. */
export const Z_CHEO = {
  down_right: Z_ORDER.down,
  up_right: Z_ORDER.up,
};
