// QUẦNG SÁNG Ở TAY của nhân vật theo lớp (#1829, mẫu làm rộng thứ năm + thứ sáu, A chốt gộp MỘT PR 19/12): hai tư thế niệm chiêu KHÔNG vung kiếm.
// - `cast_raise` (giơ tay phóng: chiêu bắn đạn hoả / lôi / thuỷ / băng, nova): quầng khí tụ ở bàn tay TRÁI (tay không cầm kiếm), khung phóng thêm bốn tia loé.
// - `cast_channel` (kết ấn / thủ thế: chiêu tự thân, hào quang, trận kỳ, lướt): quầng khí giữa HAI bàn tay chụm trước ngực, khung vận khí thêm vòng khí dẹt.
// Cả hai tư thế (4 khung, tên + số khung theo `shared/src/avatar-anim.ts`) CHƯA là hàng thân của L0 (thuộc L4, #2002): chỉ dùng trong bộ sinh để tính neo
// bàn tay + ghép ảnh xem thử; KHÔNG thêm tệp vào `l0/`, không đổi byte nào của L0. Quầng NHỎ (A dặn): viên đạn / hào quang thật của chiêu là hiệu ứng khác.
// Cùng dạng tệp B chốt ở #2303 (thêm `tay` = tâm quầng từng khung); ba sắc dải trắng quy ước; quầng luôn vẽ TRÊN thân.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { FX_SAC, fxLe, fxLeY, paintFx, reach } from "./fx-slash.mjs";
import { FX_ANIMS, SIZES, skeleton } from "./rig.mjs";
import { decodePNG, Surface } from "./surface.mjs";

/** Hướng VẼ (hướng `left` = gương của `right`). */
const DRAWN_DIRS = ["down", "right", "up"];
/** Khung có quầng (chung hai tư thế): khung đầu (đưa tay) và khung cuối (thu về) không có. */
export const GL_KHUNG = [1, 2];
/**
 * Hai tư thế của lớp quầng. `neo`: `tay_trai` = bàn tay trái, `hai_tay` = điểm giữa hai bàn tay.
 * `nhip[khung]` (số đo điểm ảnh ở cỡ 48x64, co theo bề ngang khung): `r` = bán kính quầng, `tuoi` = độ sáng,
 * `tia` = độ dài bốn tia loé (0 = không), `vong` = bán kính ngang của vòng khí dẹt quanh tâm (0 = không).
 */
export const GL = {
  cast_raise: {
    ma: "FX-05",
    neo: "tay_trai",
    nhip: { 1: { r: 4.4, tuoi: 0.92, tia: 0, vong: 0 }, 2: { r: 5.2, tuoi: 1, tia: 4.5, vong: 0 } },
    anh: "FX-gio-tay-neo",
    ten: "quầng giơ tay phóng",
    doi_tuong: "Quầng giơ tay phóng (chiêu bắn đạn / nova)",
    ta: "bốn khung giơ tay phóng phải",
    vet: "quầng khí ba sắc tụ ở bàn tay trái khi giơ cao (khung 1), loé bốn tia khi đẩy ra (khung 2)",
    hien_tai: "đang dùng: chibi 32x40 không có tư thế giơ tay riêng, mọi chiêu phát ba khung chém",
  },
  cast_channel: {
    ma: "FX-06",
    neo: "hai_tay",
    nhip: { 1: { r: 3.8, tuoi: 0.9, tia: 0, vong: 0 }, 2: { r: 4.6, tuoi: 1, tia: 0, vong: 10 } },
    anh: "FX-ket-an-neo",
    ten: "quầng kết ấn",
    doi_tuong: "Quầng kết ấn (chiêu tự thân / hào quang / trận kỳ)",
    ta: "bốn khung kết ấn phải",
    vet: "quầng khí ba sắc giữa hai bàn tay chụm trước ngực (khung 1), thêm vòng khí dẹt khi vận khí (khung 2)",
    hien_tai: "đang dùng: chibi 32x40 không có tư thế kết ấn riêng, mọi chiêu phát ba khung chém",
  },
};
/** Tên các tư thế có lớp quầng, theo thứ tự thẻ. */
export const GL_ANIMS = Object.keys(GL);
/** Vòng khí dẹt: tỉ lệ bán trục dọc / ngang (nhìn chếch từ trên). */
export const GL_DET = 0.42;
export const GL_NGAY = "2026-12-19";

/** Tâm quầng `[x, y]` của một khung (toạ độ theo khung THÂN, chưa làm tròn): bàn tay đã vẽ của bộ xương, hai giới chung neo. */
export function glowHand(S, anim, dir, f) {
  const J = skeleton(S, "nam", dir, anim, f);
  const L = J.armL.hand;
  if (GL[anim].neo === "tay_trai") return [L.x, L.y];
  const R = J.armR.hand;
  return [(L.x + R.x) / 2, (L.y + R.y) / 2];
}

/** Mũi kiếm ĐÃ VẼ của một khung (cùng cách tính với các lớp vệt bám kiếm): kiếm vẫn cầm ở tay phải dù không vung. */
export function glowBlade(S, anim, dir, f) {
  const w = skeleton(S, "nam", dir, anim, f).weapon;
  const th = (w.ang * Math.PI) / 4;
  const R = reach(S);
  return [w.x + R * Math.cos(th), w.y + R * Math.sin(th)];
}

/** Lớp quầng của khung `f`: cùng dạng trả về với `slashFx` (`{ tone, w, h, le, ly, cat }`), tô bằng `paintFx`. */
export function glowFx(S, anim, dir, f) {
  const le = fxLe(S);
  const ly = fxLeY(S);
  const W = S.W + 2 * le;
  const H = S.H + 2 * ly;
  const tone = new Int8Array(W * H).fill(-1);
  const N = GL_KHUNG.includes(f) ? GL[anim].nhip[f] : null;
  if (!N) return { tone, w: W, h: H, le, ly, cat: 0 };
  const k = S.W / 48;
  const [hx, hy] = glowHand(S, anim, dir, f);
  // tâm làm tròn về điểm ảnh: quầng đối xứng, không nhoè nửa điểm
  const cx = Math.round(hx) + le;
  const cy = Math.round(hy) + ly;
  const I = new Float32Array(W * H);
  const lost = new Set();
  const put = (x, y, v) => {
    if (x < 0 || y < 0 || x >= W || y >= H) {
      if (v > 0.16) lost.add(`${x},${y}`);
      return;
    }
    const j = y * W + x;
    if (v > I[j]) I[j] = v;
  };
  // quầng: lõi sáng, mờ dần ra mép
  const r = N.r * k;
  const m = Math.ceil(r) + 1;
  for (let dy = -m; dy <= m; dy++)
    for (let dx = -m; dx <= m; dx++) {
      const v = N.tuoi * (1 - Math.hypot(dx, dy) / (r * 1.12));
      if (v > 0) put(cx + dx, cy + dy, v);
    }
  // bốn tia loé (ngang + dọc), sáng ở gốc, tan ở ngọn
  if (N.tia) {
    const t = Math.round(N.tia * k);
    for (const [ux, uy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      for (let i = 1; i <= t; i++) {
        const d = Math.round(r) + i;
        put(cx + ux * d, cy + uy * d, 0.5 - (0.34 * (i - 1)) / Math.max(1, t - 1));
      }
  }
  // vòng khí dẹt, đứt quãng (sáu đoạn)
  if (N.vong) {
    const rx = N.vong * k;
    const ry = rx * GL_DET;
    const M = 120;
    for (let i = 0; i < M; i++) {
      if (i % 20 >= 14) continue;
      const g = (2 * Math.PI * i) / M;
      // làm tròn đối xứng qua tâm (`Math.round` lệch về dương ở ,5 làm vòng lệch nửa điểm)
      const rd = (v) => Math.sign(v) * Math.round(Math.abs(v));
      put(cx + rd(Math.cos(g) * rx), cy + rd(Math.sin(g) * ry), 0.3);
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

/** Bảng đi kèm tờ quầng (cùng dạng `slash.json`, mỗi khung thêm `tay` = tâm quầng). */
export function glowInfo(S, anim) {
  const r1 = (v) => Math.round(v * 10) / 10;
  const n = FX_ANIMS[anim];
  const frames = {};
  for (const dir of DRAWN_DIRS)
    frames[dir] = Array.from({ length: n }, (_, f) => ({
      mui_kiem: glowBlade(S, anim, dir, f).map(r1),
      tay: glowHand(S, anim, dir, f).map(r1),
      co_vet: GL_KHUNG.includes(f),
    }));
  return {
    phien_ban: 1,
    anim,
    so_khung: n,
    huong_ve: DRAWN_DIRS,
    khung_than: [S.W, S.H],
    khung: [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)],
    le: [fxLe(S), fxLeY(S)],
    luoi_chu_thich:
      "cột = khung 0..so_khung-1 của hoạt ảnh, hàng theo huong_ve (left = lật gương cả ô của right); ô vệt đặt lệch (-le[0], -le[1]) so với khung thân, mọi hướng một cỡ ô",
    sac: FX_SAC.map((c) => `#${c.toString(16).padStart(6, "0")}`),
    cung: Object.fromEntries(DRAWN_DIRS.map((d) => [d, GL[anim].neo])),
    cung_chu_thich:
      "tay_trai = quầng sáng có tâm ở bàn tay trái đã vẽ; hai_tay = tâm ở điểm giữa hai bàn tay đã vẽ; `tay` từng khung là tâm đó (toạ độ khung thân), mui_kiem vẫn là mũi kiếm đã vẽ",
    thu_tu_chu_thich: "vệt luôn vẽ TRÊN thân ở mọi hướng, mọi khung",
    [anim]: frames,
  };
}

function glowSheet(S, anim) {
  const w = S.W + 2 * fxLe(S);
  const h = S.H + 2 * fxLeY(S);
  const sheet = new Surface(FX_ANIMS[anim] * w, DRAWN_DIRS.length * h);
  DRAWN_DIRS.forEach((dir, r) => {
    for (const f of GL_KHUNG) sheet.blit(paintFx(glowFx(S, anim, dir, f)), f * w, r * h);
  });
  return sheet;
}

const write = (file, buf) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
};

/** Tờ quầng + bảng đi kèm của hai tư thế cho hai cỡ khung: `<dir>/<cỡ>/cast_raise.*`, `cast_channel.*`. */
export function writeGlow(dir) {
  for (const anim of GL_ANIMS)
    for (const S of Object.values(SIZES)) {
      write(path.join(dir, S.id, `${anim}.png`), glowSheet(S, anim).toPNG());
      write(path.join(dir, S.id, `${anim}.json`), `${JSON.stringify(glowInfo(S, anim))}\n`);
    }
}

/** Một khung đã ghép CÓ quầng (để xem thử), cỡ khung VỆT: quầng luôn đè lên thân. `ramp` = null thì không vẽ quầng. */
export function composeGlow(S, look, anim, dir, f, ramp) {
  const src = dir === "left" ? "right" : dir;
  const out = new Surface(S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S));
  out.blit(composeFrame(S, look, src, anim, f), fxLe(S), fxLeY(S));
  if (ramp && GL_KHUNG.includes(f)) out.blit(paintFx(glowFx(S, anim, src, f), ramp), 0, 0);
  return dir === "left" ? out.flipX() : out;
}

/** Tờ xem thử của từng tư thế (cùng bố cục với các tờ vệt): mỗi cỡ khung, bốn hướng; mỗi hướng một hàng KHÔNG quầng rồi hai hàng CÓ quầng (hai màu nhuộm), phóng x3. */
export function writeGlowShots(dir) {
  const dyes = [null, rampOf(0x9fdcff), rampOf(0xffb060)];
  for (const anim of GL_ANIMS) {
    const n = FX_ANIMS[anim];
    for (const S of Object.values(SIZES)) {
      const dirs = ["down", "right", "up", "left"];
      const fw = S.W + 2 * fxLe(S);
      const fh = S.H + 2 * fxLeY(S);
      const sheet = new Surface(n * fw, dirs.length * dyes.length * fh).fill(0x6f8f5a);
      dirs.forEach((d, c) => {
        dyes.forEach((dye, r) => {
          for (let f = 0; f < n; f++)
            sheet.blit(
              composeGlow(S, LOOKS[c % 2 ? "nu" : "nam"], anim, d, f, dye),
              f * fw,
              (c * dyes.length + r) * fh,
            );
        });
      });
      write(path.join(dir, `${GL[anim].anh}-${S.id}.png`), sheet.scale(3).toPNG());
    }
  }
}

const GL_NEN = 0x6f8f5a;
const GL_NHUOM = 0x9fdcff;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

/** Hình ĐANG dùng: thân chibi 32x40 không có tư thế niệm chiêu riêng, mọi chiêu phát ba khung chém (cắt từ atlas chính), trên cùng nền với bản tự làm. */
function niemHienTai() {
  const atlas = JSON.parse(fs.readFileSync(repo("client/public/assets/atlas.json"), "utf-8"));
  const png = decodePNG(fs.readFileSync(repo("client/public/assets/atlas.png")));
  const out = new Surface(3 * 32, 40).fill(GL_NEN);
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

/** Dải của trang duyệt: bốn khung hướng PHẢI đã ghép có quầng (cỡ ô VỆT), nhuộm một màu mẫu, nền kín. */
export function glowStripOf(S, anim) {
  const n = FX_ANIMS[anim];
  const w = S.W + 2 * fxLe(S);
  const strip = new Surface(n * w, S.H + 2 * fxLeY(S)).fill(GL_NEN);
  for (let f = 0; f < n; f++)
    strip.blit(composeGlow(S, LOOKS.nam, anim, "right", f, rampOf(GL_NHUOM)), f * w, 0);
  return strip;
}

/** Thẻ `FX-05` + `FX-06` ở trang duyệt (`docs/art/tu-lam`): T = nhân vật lớp 48x64, U = 40x52; giữ mọi mã khác của manifest. CHƯA vào game. */
export function writeGlowTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const anim of GL_ANIMS) {
    const G = GL[anim];
    const n = FX_ANIMS[anim];
    const phuong_an = [];
    for (const [chu, S] of [
      ["T", SIZES.L],
      ["U", SIZES.S],
    ]) {
      const strip = glowStripOf(S, anim);
      write(path.join(dir, G.ma, `${chu}.png`), strip.toPNG());
      phuong_an.push({
        chu,
        ten: `${G.ten}, nhân vật lớp ${S.id}`,
        anh: `${G.ma}/${chu}.png`,
        chu_thich: `${G.ta}, nhân vật lớp ${S.id} (cỡ chọn ở NV-05): ${G.vet}, lớp riêng để game nhuộm theo hệ chiêu (ảnh: lam nhạt); tư thế thân là bản tạm`,
        co_goc: [strip.w / n, strip.h],
        so_khung: n,
        ngay: GL_NGAY,
      });
    }
    write(path.join(dir, G.ma, "hien-tai.png"), niemHienTai().toPNG());
    manifest.ma[G.ma] = {
      doi_tuong: G.doi_tuong,
      nhom: "HU",
      hien_tai: {
        anh: `${G.ma}/hien-tai.png`,
        chu_thich: G.hien_tai,
        co_goc: [32, 40],
        so_khung: 3,
      },
      phuong_an,
    };
  }
  // `co_goc` viết trên một dòng như Prettier (cùng cách với `gen-avatar.mjs --tu-lam`)
  write(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}
