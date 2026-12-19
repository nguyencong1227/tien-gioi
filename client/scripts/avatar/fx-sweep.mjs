// Vệt QUÉT NGANG của nhân vật theo lớp (#1829, mẫu làm rộng thứ tư: sau vệt chém `fx-slash.mjs`, đâm `fx-thrust.mjs`, bổ xuống `fx-slam.mjs`; A chốt thứ tự 19/12).
// Tư thế `cast_sweep` (4 khung, tên + số khung theo `shared/src/avatar-anim.ts`; chiêu dạng `fan` / `chain`) CHƯA là hàng thân của L0 (thuộc L4, #2002):
// chỉ dùng trong bộ sinh để tính neo mũi kiếm + ghép ảnh xem thử; KHÔNG thêm tệp vào `l0/`, không đổi byte nào của L0.
// Vệt: cung quét ngang ƯỚC LỆ, dẹt (nhìn chếch từ trên), nằm phía hướng nhìn ở tầm tay; mép dẫn dày + sáng, đuôi mảnh + tan. Lý do ước lệ như vệt chém
// hướng xuống / lên (A chốt ở #2303): kiếm quét ngang đi qua trước mặt / sau lưng nên quỹ đạo thật bị thân che, vệt là tín hiệu ĐỌC ĐƯỢC hướng đánh.
// Khung lấy đà và khung thu về không có vệt. Cùng dạng tệp B chốt ở #2303; ba sắc dải trắng quy ước; vệt luôn vẽ TRÊN thân.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { FX_SAC, fxLe, fxLeY, paintFx, reach } from "./fx-slash.mjs";
import { FX_ANIMS, SIZES, skeleton } from "./rig.mjs";
import { decodePNG, Surface } from "./surface.mjs";

/** Hướng VẼ (hướng `left` = gương của `right`). */
const DRAWN_DIRS = ["down", "right", "up"];
/** Hoạt ảnh thân mà lớp vệt này đi kèm. */
export const SW_ANIM = "cast_sweep";
/** Khung có vệt. */
export const SW_KHUNG = [1, 2];
/**
 * Cung quét ƯỚC LỆ (số đo cho khung 48x64, co theo bề ngang khung): elip dẹt tâm `(cx + dx, đường chân + cy)`, bán trục `rx` / `ry`;
 * góc màn hình tính bằng độ (0 = sang phải, 90 = xuống, 180 = sang trái, 270 = lên), kiếm quét từ `goc[0]` tới `goc[1]`.
 * Tay phải ở bên TRÁI màn hình khi nhìn xuống, bên PHẢI khi nhìn lên, phía GẦN người xem (dưới) khi nhìn ngang; cung luôn vòng qua phía hướng nhìn.
 */
export const SW_CUNG = {
  down: { dx: 0, cy: -27, rx: 26, ry: 11, goc: [196, -16] },
  up: { dx: 0, cy: -33, rx: 26, ry: 11, goc: [-16, -196] },
  right: { dx: 4, cy: -30, rx: 23, ry: 11, goc: [112, -112] },
};
/** Tiến độ của cung theo khung (0 = đầu cung, 1 = cuối cung): `dau` = mép dẫn (chỗ lưỡi kiếm), `duoi` = chỗ vệt đã tan hết; `tuoi` = độ sáng. */
export const SW_NHIP = {
  1: { dau: 0.62, duoi: 0, tuoi: 1 },
  2: { dau: 1, duoi: 0.3, tuoi: 0.8 },
};
/** Bề dày lớn nhất của cung (ở mép dẫn), điểm ảnh ở cỡ 48x64. */
export const SW_DAY = 7.5;

/** Kiếm ĐÃ VẼ của một khung `cast_sweep`: tay `[x, y]`, góc (rad, 8 hướng) và mũi kiếm `[x, y]` (toạ độ theo khung THÂN). */
export function sweepBlade(S, dir, f) {
  const w = skeleton(S, "nam", dir, SW_ANIM, f).weapon;
  const th = (w.ang * Math.PI) / 4;
  const R = reach(S);
  return { tay: [w.x, w.y], th, mui: [w.x + R * Math.cos(th), w.y + R * Math.sin(th)] };
}

/** Tâm + bán trục (điểm ảnh, toạ độ khung THÂN) của cung quét một hướng. */
export function sweepArc(S, dir) {
  const U = SW_CUNG[dir];
  const k = S.W / 48;
  return { x: S.cx + U.dx * k, y: S.ground + U.cy * k, rx: U.rx * k, ry: U.ry * k, goc: U.goc };
}

/** Lớp vệt của khung `f`: cùng dạng trả về với `slashFx` (`{ tone, w, h, le, ly, cat }`), tô bằng `paintFx`. */
export function sweepFx(S, dir, f) {
  const le = fxLe(S);
  const ly = fxLeY(S);
  const W = S.W + 2 * le;
  const H = S.H + 2 * ly;
  const tone = new Int8Array(W * H).fill(-1);
  const N = SW_NHIP[f];
  if (!N) return { tone, w: W, h: H, le, ly, cat: 0 };
  const A = sweepArc(S, dir);
  const k = S.W / 48;
  const I = new Float32Array(W * H);
  const lost = new Set();
  const M = 96;
  for (let i = 0; i <= M; i++) {
    const p = N.duoi + ((N.dau - N.duoi) * i) / M; // tiến độ dọc cung
    const fresh = (p - N.duoi) / (N.dau - N.duoi); // 0 ở đuôi, 1 ở mép dẫn
    const g = ((A.goc[0] + (A.goc[1] - A.goc[0]) * p) * Math.PI) / 180;
    const wide = Math.max(1.2, (0.18 + 0.82 * fresh) * SW_DAY * k);
    for (let r = 0; r <= wide; r += 0.35) {
      // bề dày đo vào TRONG theo tia từ tâm (mép ngoài = đường mũi kiếm)
      const q = 1 - r / A.rx;
      const x = Math.round(A.x + Math.cos(g) * A.rx * q) + le;
      const y = Math.round(A.y + Math.sin(g) * A.ry * q) + ly;
      const v = N.tuoi * (0.2 + 0.8 * fresh) * (1 - 0.6 * (r / wide));
      if (x < 0 || y < 0 || x >= W || y >= H) {
        if (v > 0.16) lost.add(`${x},${y}`);
        continue;
      }
      const j = y * W + x;
      if (v > I[j]) I[j] = v;
    }
  }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = I[y * W + x];
      if (v > 0.62) tone[y * W + x] = 0;
      else if (v > 0.38) tone[y * W + x] = 1;
      else if (v > 0.16) tone[y * W + x] = 2;
      else if (v > 0.07 && (x + y) % 2 === 0) tone[y * W + x] = 2;
    }
  return { tone, w: W, h: H, le, ly, cat: lost.size };
}

/** Bảng đi kèm tờ vệt (cùng dạng `slash.json`). */
export function sweepInfo(S) {
  const r1 = (v) => Math.round(v * 10) / 10;
  const n = FX_ANIMS[SW_ANIM];
  const frames = {};
  for (const dir of DRAWN_DIRS)
    frames[dir] = Array.from({ length: n }, (_, f) => ({
      mui_kiem: sweepBlade(S, dir, f).mui.map(r1),
      co_vet: SW_KHUNG.includes(f),
    }));
  return {
    phien_ban: 1,
    anim: SW_ANIM,
    so_khung: n,
    huong_ve: DRAWN_DIRS,
    khung_than: [S.W, S.H],
    khung: [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)],
    le: [fxLe(S), fxLeY(S)],
    luoi_chu_thich:
      "cột = khung 0..so_khung-1 của hoạt ảnh, hàng theo huong_ve (left = lật gương cả ô của right); ô vệt đặt lệch (-le[0], -le[1]) so với khung thân, mọi hướng một cỡ ô",
    sac: FX_SAC.map((c) => `#${c.toString(16).padStart(6, "0")}`),
    cung: Object.fromEntries(DRAWN_DIRS.map((d) => [d, "uoc_le"])),
    cung_chu_thich:
      "uoc_le = cung quét ngang ước lệ, dẹt, nằm phía hướng nhìn ở tầm tay (xuống: nửa dưới, lên: nửa trên, phải: nửa phải); mui_kiem từng khung vẫn là mũi kiếm đã vẽ",
    thu_tu_chu_thich: "vệt luôn vẽ TRÊN thân ở mọi hướng, mọi khung",
    [SW_ANIM]: frames,
  };
}

function sweepSheet(S) {
  const w = S.W + 2 * fxLe(S);
  const h = S.H + 2 * fxLeY(S);
  const sheet = new Surface(FX_ANIMS[SW_ANIM] * w, DRAWN_DIRS.length * h);
  DRAWN_DIRS.forEach((dir, r) => {
    for (const f of SW_KHUNG) sheet.blit(paintFx(sweepFx(S, dir, f)), f * w, r * h);
  });
  return sheet;
}

const write = (file, buf) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
};

/** Tờ vệt + bảng đi kèm cho hai cỡ khung: `<dir>/<cỡ>/cast_sweep.png`, `cast_sweep.json`. */
export function writeSweep(dir) {
  for (const S of Object.values(SIZES)) {
    write(path.join(dir, S.id, `${SW_ANIM}.png`), sweepSheet(S).toPNG());
    write(path.join(dir, S.id, `${SW_ANIM}.json`), `${JSON.stringify(sweepInfo(S))}\n`);
  }
}

/** Một khung quét đã ghép CÓ vệt (để xem thử), cỡ khung VỆT: vệt luôn đè lên thân. `ramp` = null thì không vẽ vệt. */
export function composeSweep(S, look, dir, f, ramp) {
  const src = dir === "left" ? "right" : dir;
  const out = new Surface(S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S));
  out.blit(composeFrame(S, look, src, SW_ANIM, f), fxLe(S), fxLeY(S));
  if (ramp && SW_KHUNG.includes(f)) out.blit(paintFx(sweepFx(S, src, f), ramp), 0, 0);
  return dir === "left" ? out.flipX() : out;
}

/** Tờ xem thử (cùng bố cục với tờ vệt chém / đâm / bổ xuống): mỗi cỡ khung, bốn hướng; mỗi hướng một hàng KHÔNG vệt rồi hai hàng CÓ vệt (hai màu nhuộm), phóng x3. */
export function writeSweepShots(dir) {
  const dyes = [null, rampOf(0x9fdcff), rampOf(0xffb060)];
  const n = FX_ANIMS[SW_ANIM];
  for (const S of Object.values(SIZES)) {
    const dirs = ["down", "right", "up", "left"];
    const fw = S.W + 2 * fxLe(S);
    const fh = S.H + 2 * fxLeY(S);
    const sheet = new Surface(n * fw, dirs.length * dyes.length * fh).fill(0x6f8f5a);
    dirs.forEach((d, c) => {
      dyes.forEach((dye, r) => {
        for (let f = 0; f < n; f++)
          sheet.blit(
            composeSweep(S, LOOKS[c % 2 ? "nu" : "nam"], d, f, dye),
            f * fw,
            (c * dyes.length + r) * fh,
          );
      });
    });
    write(path.join(dir, `FX-quet-ngang-neo-${S.id}.png`), sheet.scale(3).toPNG());
  }
}

/** Mã thẻ của vệt quét ngang ở trang duyệt + ngày vẽ. */
export const SW_MA = "FX-04";
export const SW_NGAY = "2026-12-19";
const SW_NEN = 0x6f8f5a;
const SW_NHUOM = 0x9fdcff;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

/** Hình ĐANG dùng: thân chibi 32x40 không có tư thế niệm chiêu riêng, mọi chiêu phát ba khung chém (cắt từ atlas chính), trên cùng nền với bản tự làm. */
function niemHienTai() {
  const atlas = JSON.parse(fs.readFileSync(repo("client/public/assets/atlas.json"), "utf-8"));
  const png = decodePNG(fs.readFileSync(repo("client/public/assets/atlas.png")));
  const out = new Surface(3 * 32, 40).fill(SW_NEN);
  for (let i = 0; i < 3; i++) {
    const f = atlas.frames[`me-slash-right-${i}`].frame;
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++) {
        const a = png.alpha(f.x + x, f.y + y);
        if (a) out.set(i * 32 + x, y, png.rgb(f.x + x, f.y + y), a);
      }
  }
  return out;
}

/** Dải của trang duyệt: bốn khung quét PHẢI đã ghép có vệt (cỡ ô VỆT), nhuộm một màu mẫu, nền kín. */
export function sweepStripOf(S) {
  const n = FX_ANIMS[SW_ANIM];
  const w = S.W + 2 * fxLe(S);
  const strip = new Surface(n * w, S.H + 2 * fxLeY(S)).fill(SW_NEN);
  for (let f = 0; f < n; f++)
    strip.blit(composeSweep(S, LOOKS.nam, "right", f, rampOf(SW_NHUOM)), f * w, 0);
  return strip;
}

/** Thẻ `FX-04` ở trang duyệt (`docs/art/tu-lam`): T = nhân vật lớp 48x64, U = 40x52; giữ mọi mã khác của manifest. CHƯA vào game. */
export function writeSweepTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const n = FX_ANIMS[SW_ANIM];
  const phuong_an = [];
  for (const [chu, S] of [
    ["T", SIZES.L],
    ["U", SIZES.S],
  ]) {
    const strip = sweepStripOf(S);
    write(path.join(dir, SW_MA, `${chu}.png`), strip.toPNG());
    phuong_an.push({
      chu,
      ten: `vệt quét ngang, nhân vật lớp ${S.id}`,
      anh: `${SW_MA}/${chu}.png`,
      chu_thich: `bốn khung quét phải, nhân vật lớp ${S.id} (cỡ chọn ở NV-05): cung quét ngang dẹt ba sắc phía trước người ở khung 1-2, lớp riêng để game nhuộm theo hệ chiêu (ảnh: lam nhạt); tư thế thân là bản tạm`,
      co_goc: [strip.w / n, strip.h],
      so_khung: n,
      ngay: SW_NGAY,
    });
  }
  write(path.join(dir, SW_MA, "hien-tai.png"), niemHienTai().toPNG());
  manifest.ma[SW_MA] = {
    doi_tuong: "Vệt quét ngang (chiêu dạng quạt / dây chuyền)",
    nhom: "HU",
    hien_tai: {
      anh: `${SW_MA}/hien-tai.png`,
      chu_thich: "đang dùng: chibi 32x40 không có tư thế quét riêng, mọi chiêu phát ba khung chém",
      co_goc: [32, 40],
      so_khung: 3,
    },
    phuong_an,
  };
  // `co_goc` viết trên một dòng như Prettier (cùng cách với `gen-avatar.mjs --tu-lam`)
  write(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}
