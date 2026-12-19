// Vệt chém BÁM MŨI KIẾM của nhân vật theo lớp (#1829 mẫu M6, theo A 19/12: hiệu ứng xuất phát từ neo tay / mũi kiếm của L0).
// Vệt là phần mặt phẳng lưỡi kiếm QUÉT qua giữa các khung của hàng `slash`: tư thế nội suy từ CÙNG bộ xương (`rig.mjs`),
// hai đầu mỗi nhịp nắn về đúng tay + góc 8 hướng của kiếm ĐÃ VẼ (`anchors.json` `weapon`) nên mép dẫn của vệt trùng lưỡi kiếm từng khung.
// B chốt dạng tệp (#2303): `fx/<cỡ>/<anim>.png` + `.json` riêng (KHÔNG vào `anchors.json`), một cỡ ô cho cả lưới, lề ngang đối xứng, vệt luôn vẽ TRÊN thân.
// A chốt 19/12 (#2303): hướng PHẢI / TRÁI bám mũi kiếm như trên (`cung` = "mui_kiem"); hướng XUỐNG / LÊN vẽ cung ƯỚC LỆ phía hướng nhìn (`cung` = "uoc_le"),
// vì vệt là tín hiệu ĐỌC ĐƯỢC (đánh về phía nào) chứ không phải mô phỏng: quỹ đạo thật ở hai hướng đó quét ngang mặt / bị thân che. Vệt ước lệ vẽ ĐÈ lên thân.
// Lớp riêng, cùng lưới khung với lớp thân; chỉ dùng ba sắc đầu của dải TRẮNG quy ước (không viền mực, không bán trong suốt) để client nhuộm theo hệ.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { ANIMS, lerpPose, pose, SIZES, skeleton } from "./rig.mjs";
import { decodePNG, Surface } from "./surface.mjs";

/** Hướng VẼ (hướng `left` = gương của `right`). */
const DRAWN_DIRS = ["down", "right", "up"];
/** Vệt sinh ra trong lúc kiếm đi từ khung `TU` (vung lên) tới khung `DEN` (quá đà); sau đó chỉ còn tàn. */
export const FX_TU = 1;
export const FX_DEN = 3;
/** Đuôi vệt dài bằng bấy nhiêu nhịp khung. */
export const FX_DUOI = 1.4;
/** Khung của hàng `slash` có vệt. */
export const FX_KHUNG = [2, 3, 4];
/** Lề NGANG của khung vệt quanh khung thân (mỗi phía, ĐỐI XỨNG: hướng trái = lật gương cả ô quanh tâm): cung chém hướng ngang vươn ra ngoài khung thân. */
export const fxLe = (S) => Math.round(S.W / 4);
/** Lề DỌC (đối xứng trên / dưới): chỗ cho cung ước lệ của hướng xuống (phía dưới) và hướng lên (phía trên đầu). Một cỡ ô chung cho cả lưới. */
export const fxLeY = (S) => Math.round(S.W / 4);
/** Loại cung theo hướng VẼ: bám mũi kiếm (quỹ đạo thật) hay ước lệ (cung trăng khuyết phía hướng nhìn). */
export const FX_CUNG = { down: "uoc_le", right: "mui_kiem", up: "uoc_le" };
/**
 * Cung ước lệ (số đo cho khung 48x64, co theo bề ngang khung): elip tâm lệch `cy` so với đường chân (âm = lên trên), bán trục `rx` / `ry`,
 * góc màn hình tính bằng độ (0 = sang phải, 90 = xuống, 180 = sang trái, 270 = lên): nhịp 1 -> 2 quét `goc[0] -> goc[1]`, nhịp 2 -> 3 quét tiếp tới `goc[2]`.
 * Xuống: tay phải ở bên TRÁI màn hình, cung vòng qua phía DƯỚI (phía người xem) sang phải. Lên: tay phải ở bên PHẢI màn hình, cung vòng qua phía TRÊN đầu sang trái.
 */
export const FX_UOC_LE = {
  down: { cy: -22, rx: 20, ry: 17, goc: [205, 62, 22] },
  up: { cy: -34, rx: 20, ry: 22, goc: [-25, -118, -158] },
};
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

/** Mẫu của nhịp `f - 1 -> f` theo loại cung của hướng: `{x, y}` = tâm quay, `th` = góc, `R` = bán kính mép ngoài, `sy` = hệ số dẹt dọc. */
function sweep(S, dir, f, n) {
  if (FX_CUNG[dir] === "mui_kiem") {
    const R = reach(S);
    return beat(S, dir, f, n).map((p) => ({ x: p.x, y: p.y, th: p.th, R: R * p.k, sy: 1 }));
  }
  const U = FX_UOC_LE[dir];
  const k = S.W / 48;
  const a0 = U.goc[f - FX_TU - 1];
  const a1 = U.goc[f - FX_TU];
  return Array.from({ length: n + 1 }, (_, i) => ({
    x: S.cx,
    y: S.ground + U.cy * k,
    th: ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180,
    R: U.rx * k,
    sy: U.ry / U.rx,
  }));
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
 * Khung vệt rộng hơn khung thân `fxLe(S)` điểm mỗi bên và cao hơn `fxLeY(S)` điểm trên / dưới: điểm (x, y) của khung thân nằm ở (x + le, y + ly).
 * Trả `{ tone: Int8Array (-1 = trống, 0..2 = sắc), w, h, le, ly, cat }` (`cat` = số điểm bị khung vệt cắt mất).
 */
export function slashFx(S, dir, f) {
  const N = 48;
  const le = fxLe(S);
  const ly = fxLeY(S);
  const W = S.W + 2 * le;
  const H = S.H + 2 * ly;
  const I = new Float32Array(W * H);
  const lost = new Set();
  for (let b = FX_TU + 1; b <= Math.min(f, FX_DEN); b++) {
    const pts = sweep(S, dir, b, N);
    for (let i = 0; i <= N; i++) {
      const tau = b - 1 + i / N;
      const age = (f - tau) / FX_DUOI;
      if (age >= 1) continue;
      const fresh = 1 - age;
      // bề dày: mảnh ở đuôi, dày dần về phía lưỡi kiếm
      const wide = (0.2 + 0.5 * fresh) * (S.blade + 1);
      const p = pts[i];
      const cx = Math.cos(p.th);
      const cy = Math.sin(p.th);
      const Rk = p.R;
      for (let r = Rk - wide; r <= Rk; r += 0.4) {
        const x = Math.round(p.x + cx * r) + le;
        const y = Math.round(p.y + cy * r * p.sy) + ly;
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
  return { tone, w: W, h: H, le, ly, cat: lost.size };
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
      // `mui_kiem` = mũi kiếm THẬT của khung (toạ độ theo khung THÂN), có ở mọi khung kể cả hướng cung ước lệ: client bắn tia lửa chạm ở đó
      return { mui_kiem: tipOf(S, dir, f).map(r1), co_vet: FX_KHUNG.includes(f) };
    });
  return {
    phien_ban: 1,
    anim: "slash",
    so_khung: ANIMS.slash,
    huong_ve: DRAWN_DIRS,
    khung_than: [S.W, S.H],
    khung: [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)],
    le: [fxLe(S), fxLeY(S)],
    luoi_chu_thich:
      "cột = khung 0..so_khung-1 của hoạt ảnh, hàng theo huong_ve (left = lật gương cả ô của right); ô vệt đặt lệch (-le[0], -le[1]) so với khung thân, mọi hướng một cỡ ô",
    sac: FX_SAC.map((c) => `#${c.toString(16).padStart(6, "0")}`),
    cung: FX_CUNG,
    cung_chu_thich:
      "mui_kiem = vệt bám quỹ đạo mũi kiếm đã vẽ; uoc_le = cung trăng khuyết ước lệ phía hướng nhìn (xuống: phía dưới, lên: phía trên đầu)",
    thu_tu_chu_thich: "vệt luôn vẽ TRÊN thân ở mọi hướng, mọi khung",
    slash: frames,
  };
}

function fxSheet(S) {
  const w = S.W + 2 * fxLe(S);
  const h = S.H + 2 * fxLeY(S);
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

/** Một khung chém đã ghép CÓ vệt (để xem thử), cỡ khung VỆT: vệt luôn đè lên thân. `ramp` = null thì không vẽ vệt. */
export function composeSlash(S, look, dir, f, ramp) {
  const src = dir === "left" ? "right" : dir;
  const out = new Surface(S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S));
  out.blit(composeFrame(S, look, src, "slash", f), fxLe(S), fxLeY(S));
  if (ramp && FX_KHUNG.includes(f)) out.blit(paintFx(slashFx(S, src, f), ramp), 0, 0);
  return dir === "left" ? out.flipX() : out;
}

/** Tờ xem thử: mỗi cỡ khung, bốn hướng (xuống, phải, lên, trái); mỗi hướng một hàng KHÔNG vệt rồi hai hàng CÓ vệt (hai màu nhuộm), phóng x3. */
export function writeFxShots(dir) {
  const dyes = [null, rampOf(0x9fdcff), rampOf(0xffb060)];
  for (const S of Object.values(SIZES)) {
    const dirs = ["down", "right", "up", "left"];
    const fw = S.W + 2 * fxLe(S);
    const fh = S.H + 2 * fxLeY(S);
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

/** Mã thẻ của vệt chém ở trang duyệt (A giao 19/12; đâm / bổ xuống sau này là FX-02 / FX-03) + ngày vẽ. */
export const FX_MA = "FX-01";
export const FX_NGAY = "2026-12-19";
/** Nền của dải ở trang duyệt (màu cỏ như ảnh xem thử: vệt sáng đọc được trên trang nền sáng lẫn tối) và màu nhuộm mẫu của vệt. */
const FX_NEN = 0x6f8f5a;
const FX_NHUOM = 0x9fdcff;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

/** Đòn chém ĐANG dùng trong game (chibi 32x40, ba khung chém phải, vệt vẽ liền trong thân) cắt từ atlas chính, trên cùng nền với bản tự làm. */
function chemHienTai() {
  const atlas = JSON.parse(fs.readFileSync(repo("client/public/assets/atlas.json"), "utf-8"));
  const png = decodePNG(fs.readFileSync(repo("client/public/assets/atlas.png")));
  const out = new Surface(3 * 32, 40).fill(FX_NEN);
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

/** Dải của trang duyệt: năm khung chém PHẢI đã ghép có vệt (cỡ ô VỆT), nhuộm một màu mẫu. */
export function fxStripOf(S) {
  const w = S.W + 2 * fxLe(S);
  const strip = new Surface(ANIMS.slash * w, S.H + 2 * fxLeY(S)).fill(FX_NEN);
  for (let f = 0; f < ANIMS.slash; f++)
    strip.blit(composeSlash(S, LOOKS.nam, "right", f, rampOf(FX_NHUOM)), f * w, 0);
  return strip;
}

/** Thẻ `FX-01` ở trang duyệt (`docs/art/tu-lam`): T = nhân vật lớp 48x64, U = 40x52; giữ mọi mã khác của manifest. CHƯA vào game. */
export function writeFxTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const phuong_an = [];
  for (const [chu, S] of [
    ["T", SIZES.L],
    ["U", SIZES.S],
  ]) {
    const strip = fxStripOf(S);
    write(path.join(dir, FX_MA, `${chu}.png`), strip.toPNG());
    phuong_an.push({
      chu,
      ten: `vệt bám mũi kiếm, nhân vật lớp ${S.id}`,
      anh: `${FX_MA}/${chu}.png`,
      chu_thich: `năm khung chém phải, nhân vật lớp ${S.id} (cỡ chọn ở NV-05): vệt trăng khuyết ba sắc bám mũi kiếm ở khung 2-4, lớp riêng để game nhuộm theo hệ chiêu (ảnh: lam nhạt); xuống / lên là cung ước lệ`,
      co_goc: [strip.w / ANIMS.slash, strip.h],
      so_khung: ANIMS.slash,
      ngay: FX_NGAY,
    });
  }
  write(path.join(dir, FX_MA, "hien-tai.png"), chemHienTai().toPNG());
  manifest.ma[FX_MA] = {
    doi_tuong: "Vệt chém (đòn đánh thường)",
    nhom: "HU",
    hien_tai: {
      anh: `${FX_MA}/hien-tai.png`,
      chu_thich:
        "đang dùng: chibi 32x40, ba khung chém phải, vệt vẽ liền trong thân (không nhuộm theo hệ)",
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
