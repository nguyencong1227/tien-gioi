// Vệt chém BÁM MŨI KIẾM của nhân vật theo lớp (#1829 mẫu M6, theo A 19/12: hiệu ứng xuất phát từ neo tay / mũi kiếm của L0).
// Vệt là phần mặt phẳng lưỡi kiếm QUÉT qua giữa các khung của hàng `slash`: tư thế nội suy từ CÙNG bộ xương (`rig.mjs`),
// hai đầu mỗi nhịp nắn về đúng tay + góc 8 hướng của kiếm ĐÃ VẼ (`anchors.json` `weapon`) nên mép dẫn của vệt trùng lưỡi kiếm từng khung.
// Lớp riêng, cùng lưới khung với lớp thân; chỉ dùng ba sắc đầu của dải TRẮNG quy ước (không viền mực, không bán trong suốt) để client nhuộm theo hệ.
import fs from "node:fs";
import path from "node:path";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { ANIMS, lerpPose, pose, SIZES, skeleton } from "./rig.mjs";
import { Surface } from "./surface.mjs";

/** Hướng VẼ (hướng `left` = gương của `right`). */
const DRAWN_DIRS = ["down", "right", "up"];
/** Vệt sinh ra trong lúc kiếm đi từ khung `TU` (vung lên) tới khung `DEN` (quá đà); sau đó chỉ còn tàn. */
export const FX_TU = 1;
export const FX_DEN = 3;
/** Đuôi vệt dài bằng bấy nhiêu nhịp khung. */
export const FX_DUOI = 1.4;
/** Khung của hàng `slash` có vệt. */
export const FX_KHUNG = [2, 3, 4];
/** Lề của khung vệt quanh khung thân (mỗi phía): cung chém hướng ngang vươn ra ngoài khung thân. */
export const fxLe = (S) => Math.round(S.W / 4);
/** Bề dày vệt theo hướng nhìn: nhìn thẳng / từ sau lưng kiếm quét ngang người nên vệt mảnh hơn (không che mặt). */
const FX_DAY = { down: 0.5, up: 0.6, right: 1 };
/** Ba sắc của vệt (sáng -> tối) trong dải TRẮNG quy ước. */
export const FX_SAC = MARKER[RAMP.WHITE].slice(0, 3);

const TAU = 2 * Math.PI;
/** Chiều dài từ tâm chuôi tới mũi kiếm ĐÃ VẼ (`weaponTile`). */
export const reach = (S) => 3.2 + S.blade;

/** Tay + góc kiếm (rad, liên tục) dọc một nhịp `f - 1 -> f`, lấy mẫu `n + 1` điểm; hai đầu trùng kiếm đã vẽ. */
function beat(S, dir, f, n) {
  const p0 = pose("slash", f - 1);
  const p1 = pose("slash", f);
  const raw = [];
  let prev = null;
  for (let i = 0; i <= n; i++) {
    const J = skeleton(S, "nam", dir, "slash", f, lerpPose(p0, p1, i / n));
    let th = Math.atan2(J.wpTip.y - J.armR.hand.y, J.wpTip.x - J.armR.hand.x);
    if (prev !== null) th += TAU * Math.round((prev - th) / TAU);
    prev = th;
    const len = Math.hypot(J.wpTip.y - J.armR.hand.y, J.wpTip.x - J.armR.hand.x);
    raw.push({ x: J.armR.hand.x, y: J.armR.hand.y, th, len });
  }
  const w0 = skeleton(S, "nam", dir, "slash", f - 1).weapon;
  const w1 = skeleton(S, "nam", dir, "slash", f).weapon;
  // sai số ở hai đầu (tay làm tròn, góc lượng tử 8 hướng) trải đều theo nhịp
  const near = (q, th) => q + TAU * Math.round((th - q) / TAU);
  const e0 = {
    x: w0.x - raw[0].x,
    y: w0.y - raw[0].y,
    th: near((w0.ang * Math.PI) / 4, raw[0].th) - raw[0].th,
  };
  const e1 = {
    x: w1.x - raw[n].x,
    y: w1.y - raw[n].y,
    th: near((w1.ang * Math.PI) / 4, raw[n].th) - raw[n].th,
  };
  return raw.map((p, i) => {
    const t = i / n;
    return {
      x: p.x + e0.x + (e1.x - e0.x) * t,
      y: p.y + e0.y + (e1.y - e0.y) * t,
      th: p.th + e0.th + (e1.th - e0.th) * t,
      // kiếm chĩa về phía người xem thì ngắn lại trên màn hình (hai đầu nhịp = 1: kiếm đã vẽ luôn đủ dài)
      k: Math.min(1, p.len / (raw[0].len + (raw[n].len - raw[0].len) * t)),
    };
  });
}

/** Quỹ đạo mũi kiếm của nhịp `f - 1 -> f` (`n + 1` điểm `[x, y]`, chưa làm tròn). */
export function tipPath(S, dir, f, n = 24) {
  const R = reach(S);
  return beat(S, dir, f, n).map((p) => [
    p.x + R * p.k * Math.cos(p.th),
    p.y + R * p.k * Math.sin(p.th),
  ]);
}
/** Mũi kiếm ĐÃ VẼ của một khung `slash`. */
export function tipOf(S, dir, f) {
  const w = skeleton(S, "nam", dir, "slash", f).weapon;
  const R = reach(S);
  return [w.x + R * Math.cos((w.ang * Math.PI) / 4), w.y + R * Math.sin((w.ang * Math.PI) / 4)];
}

/**
 * Lớp vệt của khung `f` hàng `slash`: bảng cường độ 0..1 từng điểm ảnh rồi lượng tử ba sắc (đuôi mờ = bàn cờ).
 * Khung vệt rộng hơn khung thân `fxLe(S)` điểm mỗi phía: điểm (x, y) của khung thân nằm ở (x + lề, y + lề).
 * Trả `{ tone: Int8Array (-1 = trống, 0..2 = sắc), w, h, le, cat }` (`cat` = số điểm bị khung vệt cắt mất).
 */
export function slashFx(S, dir, f) {
  const N = 48;
  const R = reach(S);
  const le = fxLe(S);
  const W = S.W + 2 * le;
  const H = S.H + 2 * le;
  const I = new Float32Array(W * H);
  const lost = new Set();
  for (let b = FX_TU + 1; b <= Math.min(f, FX_DEN); b++) {
    const pts = beat(S, dir, b, N);
    for (let i = 0; i <= N; i++) {
      const tau = b - 1 + i / N;
      const age = (f - tau) / FX_DUOI;
      if (age >= 1) continue;
      const fresh = 1 - age;
      // bề dày: mảnh ở đuôi, dày dần về phía lưỡi kiếm
      const wide = (0.2 + 0.5 * fresh) * (S.blade + 1) * FX_DAY[dir];
      const p = pts[i];
      const cx = Math.cos(p.th);
      const cy = Math.sin(p.th);
      const Rk = R * p.k;
      for (let r = Rk - wide; r <= Rk; r += 0.4) {
        const x = Math.round(p.x + cx * r) + le;
        const y = Math.round(p.y + cy * r) + le;
        const edge = (r - (Rk - wide)) / wide; // 0 = mép trong, 1 = mép ngoài (đường mũi kiếm)
        const v = fresh * (0.35 + 0.65 * edge);
        if (x < 0 || y < 0 || x >= W || y >= H) {
          if (v > 0.16) lost.add(`${x},${y}`);
          continue;
        }
        const k = y * W + x;
        if (v > I[k]) I[k] = v;
      }
    }
  }
  const tone = new Int8Array(W * H).fill(-1);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = I[y * W + x];
      if (v > 0.62) tone[y * W + x] = 0;
      else if (v > 0.38) tone[y * W + x] = 1;
      else if (v > 0.16) tone[y * W + x] = 2;
      else if (v > 0.07 && (x + y) % 2 === 0) tone[y * W + x] = 2;
    }
  return { tone, w: W, h: H, le, cat: lost.size };
}

/** Tô lớp vệt bằng một dải màu (mặc định: dải TRẮNG quy ước). */
export function paintFx(fx, ramp = FX_SAC) {
  const out = new Surface(fx.w, fx.h);
  for (let y = 0; y < fx.h; y++)
    for (let x = 0; x < fx.w; x++) {
      const t = fx.tone[y * fx.w + x];
      if (t >= 0) out.set(x, y, ramp[t]);
    }
  return out;
}

/** Bảng đi kèm tờ vệt: client đọc từ đây, không suy từ thứ tự. */
export function fxInfo(S) {
  const r1 = (v) => Math.round(v * 10) / 10;
  const frames = {};
  for (const dir of DRAWN_DIRS)
    frames[dir] = Array.from({ length: ANIMS.slash }, (_, f) => {
      const J = skeleton(S, "nam", dir, "slash", f);
      return {
        mui_kiem: tipOf(S, dir, f).map(r1),
        z: J.weapon.z,
        co_vet: FX_KHUNG.includes(f),
      };
    });
  return {
    phien_ban: 1,
    khung_than: [S.W, S.H],
    khung: [S.W + 2 * fxLe(S), S.H + 2 * fxLe(S)],
    le: fxLe(S),
    luoi: "cột = khung 0..4 của hàng slash, hàng = down / right / up (left = gương của right); đặt khung vệt lệch (-le, -le) so với khung thân",
    khung_co_vet: FX_KHUNG,
    sac: FX_SAC.map((c) => `#${c.toString(16).padStart(6, "0")}`),
    z: "vẽ vệt cùng phía với kiếm của khung đó: front = trên mọi lớp, back = dưới mọi lớp",
    slash: frames,
  };
}

function fxSheet(S) {
  const le = fxLe(S);
  const w = S.W + 2 * le;
  const h = S.H + 2 * le;
  const sheet = new Surface(ANIMS.slash * w, DRAWN_DIRS.length * h);
  DRAWN_DIRS.forEach((dir, r) => {
    for (const f of FX_KHUNG) sheet.blit(paintFx(slashFx(S, dir, f)), f * w, r * h);
  });
  return sheet;
}

const write = (file, buf) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
};

/** Tờ vệt + bảng đi kèm cho hai cỡ khung: `<dir>/<cỡ>/slash.png`, `slash.json`. */
export function writeFx(dir) {
  for (const S of Object.values(SIZES)) {
    write(path.join(dir, S.id, "slash.png"), fxSheet(S).toPNG());
    write(path.join(dir, S.id, "slash.json"), `${JSON.stringify(fxInfo(S))}\n`);
  }
}

/** Một khung chém đã ghép CÓ vệt (để xem thử), cỡ khung VỆT: vệt nằm cùng phía với kiếm. `ramp` = null thì không vẽ vệt. */
export function composeSlash(S, look, dir, f, ramp) {
  const src = dir === "left" ? "right" : dir;
  const le = fxLe(S);
  const body = composeFrame(S, look, src, "slash", f);
  const out = new Surface(S.W + 2 * le, S.H + 2 * le);
  const fx = ramp && FX_KHUNG.includes(f) ? paintFx(slashFx(S, src, f), ramp) : null;
  const front = skeleton(S, "nam", src, "slash", f).weapon.z === "front";
  if (fx && !front) out.blit(fx, 0, 0);
  out.blit(body, le, le);
  if (fx && front) out.blit(fx, 0, 0);
  return dir === "left" ? out.flipX() : out;
}

/** Tờ xem thử: mỗi cỡ khung, bốn hướng (xuống, phải, lên, trái); mỗi hướng một hàng KHÔNG vệt rồi hai hàng CÓ vệt (hai màu nhuộm), phóng x3. */
export function writeFxShots(dir) {
  const dyes = [null, rampOf(0x9fdcff), rampOf(0xffb060)];
  for (const S of Object.values(SIZES)) {
    const dirs = ["down", "right", "up", "left"];
    const fw = S.W + 2 * fxLe(S);
    const fh = S.H + 2 * fxLe(S);
    const sheet = new Surface(ANIMS.slash * fw, dirs.length * dyes.length * fh).fill(0x6f8f5a);
    dirs.forEach((d, c) => {
      dyes.forEach((dye, r) => {
        for (let f = 0; f < ANIMS.slash; f++) {
          const fr = composeSlash(S, LOOKS[c % 2 ? "nu" : "nam"], d, f, dye);
          sheet.blit(fr, f * fw, (c * dyes.length + r) * fh);
        }
      });
    });
    write(path.join(dir, `FX-M6-vet-chem-neo-${S.id}.png`), sheet.scale(3).toPNG());
  }
}
