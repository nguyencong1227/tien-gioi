// Vệt ĐÂM bám mũi kiếm của nhân vật theo lớp (#1829, mẫu làm rộng thứ hai sau vệt chém `fx-slash.mjs`; A giao 19/12: đâm trước, rồi bổ xuống).
// Tư thế `cast_thrust` (4 khung, tên + số khung theo `shared/src/avatar-anim.ts`) CHƯA là hàng thân của L0 (thuộc L4, #2002): bộ sinh chỉ dùng tư thế này
// để tính neo mũi kiếm + ghép ảnh xem thử; KHÔNG thêm tệp vào `l0/`, không đổi byte nào của L0.
// Vệt là mũi giáo khí nằm trên ĐÚNG trục kiếm đã vẽ của khung đâm: hai nét gió kẹp dọc lưỡi (không che lưỡi kiếm) + mũi nhọn phóng ra trước mũi kiếm.
// Cả ba hướng vẽ đều bám mũi kiếm (`cung` = "mui_kiem"): khác vệt chém, đường đâm thẳng theo kiếm đọc được ở cả hướng xuống / lên nên không cần cung ước lệ.
// Cùng dạng tệp B chốt ở #2303: `fx/<cỡ>/<anim>.png` + `.json`, một cỡ ô cho cả lưới, lề `[lx, ly]`, ba sắc dải trắng quy ước, vệt luôn vẽ TRÊN thân.
import fs from "node:fs";
import path from "node:path";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { FX_SAC, fxLe, fxLeY, paintFx, reach } from "./fx-slash.mjs";
import { FX_ANIMS, SIZES, skeleton } from "./rig.mjs";
import { Surface } from "./surface.mjs";

/** Hướng VẼ (hướng `left` = gương của `right`). */
const DRAWN_DIRS = ["down", "right", "up"];
/** Hoạt ảnh thân mà lớp vệt này đi kèm. */
export const TH_ANIM = "cast_thrust";
/** Khung ĐÂM (tay duỗi hết): trục + gốc của vệt lấy từ kiếm đã vẽ của khung này. */
export const TH_DAM = 1;
/** Khung có vệt. */
export const TH_KHUNG = [1, 2, 3];
/**
 * Hình vệt theo khung (đơn vị = chiều dài lưỡi kiếm `reach`; `s` đo dọc trục kiếm, 0 = mũi kiếm của khung đâm, dương = ra trước):
 * `dau` = mũi nhọn của khí, `duoi` = đầu sau của hai nét gió, `tuoi` = độ sáng (1 = mới).
 */
export const TH_NHIP = {
  1: { dau: 0.66, duoi: -0.95, tuoi: 1 },
  2: { dau: 0.74, duoi: -0.5, tuoi: 0.76 },
  3: { dau: 0.74, duoi: 0.2, tuoi: 0.46 },
};
/** Nửa bề dày lớn nhất của vệt (ở ngang mũi kiếm), theo chiều dài lưỡi. */
export const TH_DAY = 0.32;

/** Kiếm ĐÃ VẼ của một khung `cast_thrust`: tay `[x, y]`, góc (rad, 8 hướng) và mũi kiếm `[x, y]` (toạ độ theo khung THÂN). */
export function thrustBlade(S, dir, f) {
  const w = skeleton(S, "nam", dir, TH_ANIM, f).weapon;
  const th = (w.ang * Math.PI) / 4;
  const R = reach(S);
  return { tay: [w.x, w.y], th, mui: [w.x + R * Math.cos(th), w.y + R * Math.sin(th)] };
}

/**
 * Lớp vệt của khung `f`: cùng dạng trả về với `slashFx` (`{ tone, w, h, le, ly, cat }`), tô bằng `paintFx`.
 * Mọi khung dùng CHUNG trục của khung đâm (khí đã rời kiếm thì bay thẳng, không lệch theo tay đang thu về).
 */
export function thrustFx(S, dir, f) {
  const le = fxLe(S);
  const ly = fxLeY(S);
  const W = S.W + 2 * le;
  const H = S.H + 2 * ly;
  const tone = new Int8Array(W * H).fill(-1);
  const N = TH_NHIP[f];
  if (!N) return { tone, w: W, h: H, le, ly, cat: 0 };
  const B = thrustBlade(S, dir, TH_DAM);
  const R = reach(S);
  const ux = Math.cos(B.th);
  const uy = Math.sin(B.th);
  const hw0 = Math.max(2, TH_DAY * R);
  let cat = 0;
  // quét rộng hơn khung một vòng để đếm phần bị cắt
  for (let y = -4; y < H + 4; y++)
    for (let x = -4; x < W + 4; x++) {
      const dx = x - le - B.mui[0];
      const dy = y - ly - B.mui[1];
      const s = (dx * ux + dy * uy) / R;
      const d = Math.abs(-dx * uy + dy * ux);
      if (s < N.duoi || s > N.dau) continue;
      let v;
      if (s >= 0) {
        // mũi khí: thu nhọn dần về `dau`, lõi sáng
        const k = 1 - s / N.dau;
        const hw = hw0 * k;
        if (d > hw + 0.25) continue;
        v = N.tuoi * (0.5 + 0.5 * k) * (1 - 0.55 * (d / (hw + 0.25)));
      } else {
        // hai nét gió kẹp dọc lưỡi kiếm: chừa lõi (lưỡi kiếm vẫn thấy), mảnh và mờ dần về phía tay
        const k = 1 - s / N.duoi;
        const hw = 2.4 + (hw0 - 2.4) * k;
        if (d < 1.2 || d > hw + 0.25) continue;
        v = N.tuoi * (0.25 + 0.6 * k) * (0.55 + 0.45 * ((d - 1.2) / (hw - 0.95)));
      }
      if (v <= 0.07) continue;
      if (x < 0 || y < 0 || x >= W || y >= H) {
        if (v > 0.16) cat++;
        continue;
      }
      let t = -1;
      if (v > 0.62) t = 0;
      else if (v > 0.38) t = 1;
      else if (v > 0.16) t = 2;
      else if ((x + y) % 2 === 0) t = 2;
      tone[y * W + x] = t;
    }
  return { tone, w: W, h: H, le, ly, cat };
}

/** Bảng đi kèm tờ vệt (cùng dạng `slash.json`). */
export function thrustInfo(S) {
  const r1 = (v) => Math.round(v * 10) / 10;
  const n = FX_ANIMS[TH_ANIM];
  const frames = {};
  for (const dir of DRAWN_DIRS)
    frames[dir] = Array.from({ length: n }, (_, f) => ({
      mui_kiem: thrustBlade(S, dir, f).mui.map(r1),
      co_vet: TH_KHUNG.includes(f),
    }));
  return {
    phien_ban: 1,
    anim: TH_ANIM,
    so_khung: n,
    huong_ve: DRAWN_DIRS,
    khung_than: [S.W, S.H],
    khung: [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)],
    le: [fxLe(S), fxLeY(S)],
    luoi_chu_thich:
      "cột = khung 0..so_khung-1 của hoạt ảnh, hàng theo huong_ve (left = lật gương cả ô của right); ô vệt đặt lệch (-le[0], -le[1]) so với khung thân, mọi hướng một cỡ ô",
    sac: FX_SAC.map((c) => `#${c.toString(16).padStart(6, "0")}`),
    cung: Object.fromEntries(DRAWN_DIRS.map((d) => [d, "mui_kiem"])),
    cung_chu_thich:
      "mui_kiem = vệt nằm trên trục kiếm đã vẽ của khung đâm (khung 1), mũi khí phóng ra trước mũi kiếm; cả ba hướng vẽ đều bám mũi kiếm",
    thu_tu_chu_thich: "vệt luôn vẽ TRÊN thân ở mọi hướng, mọi khung",
    [TH_ANIM]: frames,
  };
}

function thrustSheet(S) {
  const w = S.W + 2 * fxLe(S);
  const h = S.H + 2 * fxLeY(S);
  const sheet = new Surface(FX_ANIMS[TH_ANIM] * w, DRAWN_DIRS.length * h);
  DRAWN_DIRS.forEach((dir, r) => {
    for (const f of TH_KHUNG) sheet.blit(paintFx(thrustFx(S, dir, f)), f * w, r * h);
  });
  return sheet;
}

const write = (file, buf) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
};

/** Tờ vệt + bảng đi kèm cho hai cỡ khung: `<dir>/<cỡ>/cast_thrust.png`, `cast_thrust.json`. */
export function writeThrust(dir) {
  for (const S of Object.values(SIZES)) {
    write(path.join(dir, S.id, `${TH_ANIM}.png`), thrustSheet(S).toPNG());
    write(path.join(dir, S.id, `${TH_ANIM}.json`), `${JSON.stringify(thrustInfo(S))}\n`);
  }
}

/** Một khung đâm đã ghép CÓ vệt (để xem thử), cỡ khung VỆT: vệt luôn đè lên thân. `ramp` = null thì không vẽ vệt. */
export function composeThrust(S, look, dir, f, ramp) {
  const src = dir === "left" ? "right" : dir;
  const out = new Surface(S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S));
  out.blit(composeFrame(S, look, src, TH_ANIM, f), fxLe(S), fxLeY(S));
  if (ramp && TH_KHUNG.includes(f)) out.blit(paintFx(thrustFx(S, src, f), ramp), 0, 0);
  return dir === "left" ? out.flipX() : out;
}

/** Tờ xem thử (cùng bố cục với tờ vệt chém): mỗi cỡ khung, bốn hướng; mỗi hướng một hàng KHÔNG vệt rồi hai hàng CÓ vệt (hai màu nhuộm), phóng x3. */
export function writeThrustShots(dir) {
  const dyes = [null, rampOf(0x9fdcff), rampOf(0xffb060)];
  const n = FX_ANIMS[TH_ANIM];
  for (const S of Object.values(SIZES)) {
    const dirs = ["down", "right", "up", "left"];
    const fw = S.W + 2 * fxLe(S);
    const fh = S.H + 2 * fxLeY(S);
    const sheet = new Surface(n * fw, dirs.length * dyes.length * fh).fill(0x6f8f5a);
    dirs.forEach((d, c) => {
      dyes.forEach((dye, r) => {
        for (let f = 0; f < n; f++)
          sheet.blit(
            composeThrust(S, LOOKS[c % 2 ? "nu" : "nam"], d, f, dye),
            f * fw,
            (c * dyes.length + r) * fh,
          );
      });
    });
    write(path.join(dir, `FX-dam-neo-${S.id}.png`), sheet.scale(3).toPNG());
  }
}
