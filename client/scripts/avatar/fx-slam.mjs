// Vệt BỔ XUỐNG (dậm / đập) bám mũi kiếm của nhân vật theo lớp (#1829, mẫu làm rộng thứ ba sau vệt chém `fx-slash.mjs` và vệt đâm `fx-thrust.mjs`).
// Tư thế `cast_slam` (4 khung, tên + số khung theo `shared/src/avatar-anim.ts`) CHƯA là hàng thân của L0 (thuộc L4, #2002): chỉ dùng trong bộ sinh
// để tính neo mũi kiếm + ghép ảnh xem thử; KHÔNG thêm tệp vào `l0/`, không đổi byte nào của L0.
// Vệt: ở khung bổ, hai nét gió kẹp dọc lưỡi kiếm (kiếm lao xuống) + vòng sóng chấn dẹt quanh ĐIỂM CHẠM = mũi kiếm đã vẽ của khung bổ;
// khung sau vòng nở rộng, mảnh và đứt quãng. Khung giơ kiếm và khung thu về không có vệt. Cả ba hướng vẽ đều lấy tâm từ mũi kiếm (`cung` = "mui_kiem").
// Cùng dạng tệp B chốt ở #2303: `fx/<cỡ>/<anim>.png` + `.json`, một cỡ ô cho cả lưới, lề `[lx, ly]`, ba sắc dải trắng quy ước, vệt luôn vẽ TRÊN thân.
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
export const SL_ANIM = "cast_slam";
/** Khung BỔ (kiếm chạm đất): tâm sóng chấn + trục nét gió lấy từ kiếm đã vẽ của khung này. */
export const SL_BO = 1;
/** Khung có vệt. */
export const SL_KHUNG = [1, 2];
/**
 * Vòng sóng chấn theo khung (đơn vị = chiều dài lưỡi kiếm `reach`): `rx` = bán trục ngang, `day` = bề dày nét (điểm ảnh ở cỡ 48x64, co theo khung),
 * `tuoi` = độ sáng, `dut` = có đứt quãng không; `gio` = độ sáng của hai nét gió dọc lưỡi (0 = không vẽ); `loi` = bán trục ngang của lõi chớp sáng ở điểm chạm (0 = không vẽ).
 */
export const SL_NHIP = {
  1: { rx: 0.68, day: 4.2, tuoi: 1, dut: false, gio: 0.9, loi: 0.34 },
  2: { rx: 1.12, day: 2.8, tuoi: 0.66, dut: true, gio: 0, loi: 0 },
};
/** Độ dẹt của vòng (bán trục dọc / ngang): nhìn chếch từ trên xuống. */
export const SL_DET = 0.4;

/** Kiếm ĐÃ VẼ của một khung `cast_slam`: tay `[x, y]`, góc (rad, 8 hướng) và mũi kiếm `[x, y]` (toạ độ theo khung THÂN). */
export function slamBlade(S, dir, f) {
  const w = skeleton(S, "nam", dir, SL_ANIM, f).weapon;
  const th = (w.ang * Math.PI) / 4;
  const R = reach(S);
  return { tay: [w.x, w.y], th, mui: [w.x + R * Math.cos(th), w.y + R * Math.sin(th)] };
}

/** Lớp vệt của khung `f`: cùng dạng trả về với `slashFx` (`{ tone, w, h, le, ly, cat }`), tô bằng `paintFx`. `B` = kiếm mà vệt bám (góc chéo truyền kiếm riêng, `fx-cheo.mjs`). */
export function slamFx(S, dir, f, B = slamBlade(S, dir, SL_BO)) {
  const le = fxLe(S);
  const ly = fxLeY(S);
  const W = S.W + 2 * le;
  const H = S.H + 2 * ly;
  const tone = new Int8Array(W * H).fill(-1);
  const N = SL_NHIP[f];
  if (!N) return { tone, w: W, h: H, le, ly, cat: 0 };
  const R = reach(S);
  const k = S.W / 48;
  const ux = Math.cos(B.th);
  const uy = Math.sin(B.th);
  const rx = N.rx * R;
  const ry = rx * SL_DET;
  const day = Math.max(1.2, N.day * k);
  let cat = 0;
  for (let y = -4; y < H + 4; y++)
    for (let x = -4; x < W + 4; x++) {
      const dx = x - le - B.mui[0];
      const dy = y - ly - B.mui[1];
      let v = 0;
      // vòng sóng chấn: khoảng cách chuẩn hoá tới elip, nửa gần người xem (phía dưới) sáng hơn
      const q = Math.hypot(dx / rx, dy / ry);
      const lech = Math.abs(q - 1) * rx;
      if (lech <= day / 2) {
        const goc = Math.atan2(dy / ry, dx / rx);
        const o = Math.floor(((goc + Math.PI) / (2 * Math.PI)) * 12);
        if (!N.dut || o % 3 !== 2)
          v = N.tuoi * (0.68 + 0.32 * Math.sin(goc)) * (1 - 0.45 * (lech / (day / 2)));
      }
      // lõi chớp ở điểm chạm (elip đặc nhỏ, sáng nhất ở tâm)
      if (N.loi) {
        const ql = Math.hypot(dx / (N.loi * R), dy / (N.loi * R * SL_DET));
        if (ql <= 1) v = Math.max(v, 0.45 + 0.55 * (1 - ql));
      }
      // hai nét gió kẹp dọc lưỡi kiếm (chừa lõi): chỉ ở khung bổ
      if (N.gio) {
        const s = (dx * ux + dy * uy) / R;
        const d = Math.abs(-dx * uy + dy * ux);
        if (s >= -0.95 && s <= -0.1 && d >= 1.2 && d <= 2.6 * k + 0.2) {
          const t = 1 + s / 0.95; // 0 ở phía tay, 1 ở mũi
          v = Math.max(v, N.gio * (0.25 + 0.55 * t));
        }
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
export function slamInfo(S) {
  const r1 = (v) => Math.round(v * 10) / 10;
  const n = FX_ANIMS[SL_ANIM];
  const frames = {};
  for (const dir of DRAWN_DIRS)
    frames[dir] = Array.from({ length: n }, (_, f) => ({
      mui_kiem: slamBlade(S, dir, f).mui.map(r1),
      co_vet: SL_KHUNG.includes(f),
    }));
  return {
    phien_ban: 1,
    anim: SL_ANIM,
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
      "mui_kiem = vòng sóng chấn có tâm ở mũi kiếm đã vẽ của khung bổ (khung 1, điểm chạm đất); cả ba hướng vẽ đều lấy tâm từ mũi kiếm",
    thu_tu_chu_thich: "vệt luôn vẽ TRÊN thân ở mọi hướng, mọi khung",
    [SL_ANIM]: frames,
  };
}

function slamSheet(S) {
  const w = S.W + 2 * fxLe(S);
  const h = S.H + 2 * fxLeY(S);
  const sheet = new Surface(FX_ANIMS[SL_ANIM] * w, DRAWN_DIRS.length * h);
  DRAWN_DIRS.forEach((dir, r) => {
    for (const f of SL_KHUNG) sheet.blit(paintFx(slamFx(S, dir, f)), f * w, r * h);
  });
  return sheet;
}

const write = (file, buf) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
};

/** Tờ vệt + bảng đi kèm cho hai cỡ khung: `<dir>/<cỡ>/cast_slam.png`, `cast_slam.json`. */
export function writeSlam(dir) {
  for (const S of Object.values(SIZES)) {
    write(path.join(dir, S.id, `${SL_ANIM}.png`), slamSheet(S).toPNG());
    write(path.join(dir, S.id, `${SL_ANIM}.json`), `${JSON.stringify(slamInfo(S))}\n`);
  }
}

/** Một khung bổ đã ghép CÓ vệt (để xem thử), cỡ khung VỆT: vệt luôn đè lên thân. `ramp` = null thì không vẽ vệt. */
export function composeSlam(S, look, dir, f, ramp) {
  const src = dir === "left" ? "right" : dir;
  const out = new Surface(S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S));
  out.blit(composeFrame(S, look, src, SL_ANIM, f), fxLe(S), fxLeY(S));
  if (ramp && SL_KHUNG.includes(f)) out.blit(paintFx(slamFx(S, src, f), ramp), 0, 0);
  return dir === "left" ? out.flipX() : out;
}

/** Tờ xem thử (cùng bố cục với tờ vệt chém / đâm): mỗi cỡ khung, bốn hướng; mỗi hướng một hàng KHÔNG vệt rồi hai hàng CÓ vệt (hai màu nhuộm), phóng x3. */
export function writeSlamShots(dir) {
  const dyes = [null, rampOf(0x9fdcff), rampOf(0xffb060)];
  const n = FX_ANIMS[SL_ANIM];
  for (const S of Object.values(SIZES)) {
    const dirs = ["down", "right", "up", "left"];
    const fw = S.W + 2 * fxLe(S);
    const fh = S.H + 2 * fxLeY(S);
    const sheet = new Surface(n * fw, dirs.length * dyes.length * fh).fill(0x6f8f5a);
    dirs.forEach((d, c) => {
      dyes.forEach((dye, r) => {
        for (let f = 0; f < n; f++)
          sheet.blit(
            composeSlam(S, LOOKS[c % 2 ? "nu" : "nam"], d, f, dye),
            f * fw,
            (c * dyes.length + r) * fh,
          );
      });
    });
    write(path.join(dir, `FX-bo-xuong-neo-${S.id}.png`), sheet.scale(3).toPNG());
  }
}

/** Mã thẻ của vệt bổ xuống ở trang duyệt + ngày vẽ. */
export const SL_MA = "FX-03";
export const SL_NGAY = "2026-12-19";
const SL_NEN = 0x6f8f5a;
const SL_NHUOM = 0x9fdcff;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

/** Hình ĐANG dùng: thân chibi 32x40 không có tư thế niệm chiêu riêng, mọi chiêu phát ba khung chém (cắt từ atlas chính), trên cùng nền với bản tự làm. */
function niemHienTai() {
  const atlas = JSON.parse(fs.readFileSync(repo("client/public/assets/atlas.json"), "utf-8"));
  const png = decodePNG(fs.readFileSync(repo("client/public/assets/atlas.png")));
  const out = new Surface(3 * 32, 40).fill(SL_NEN);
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

/** Dải của trang duyệt: bốn khung bổ PHẢI đã ghép có vệt (cỡ ô VỆT), nhuộm một màu mẫu, nền kín. */
export function slamStripOf(S) {
  const n = FX_ANIMS[SL_ANIM];
  const w = S.W + 2 * fxLe(S);
  const strip = new Surface(n * w, S.H + 2 * fxLeY(S)).fill(SL_NEN);
  for (let f = 0; f < n; f++)
    strip.blit(composeSlam(S, LOOKS.nam, "right", f, rampOf(SL_NHUOM)), f * w, 0);
  return strip;
}

/** Thẻ `FX-03` ở trang duyệt (`docs/art/tu-lam`): T = nhân vật lớp 48x64, U = 40x52; giữ mọi mã khác của manifest. CHƯA vào game. */
export function writeSlamTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const n = FX_ANIMS[SL_ANIM];
  const phuong_an = [];
  for (const [chu, S] of [
    ["T", SIZES.L],
    ["U", SIZES.S],
  ]) {
    const strip = slamStripOf(S);
    write(path.join(dir, SL_MA, `${chu}.png`), strip.toPNG());
    phuong_an.push({
      chu,
      ten: `vệt bổ xuống bám mũi kiếm, nhân vật lớp ${S.id}`,
      anh: `${SL_MA}/${chu}.png`,
      chu_thich: `bốn khung bổ phải, nhân vật lớp ${S.id} (cỡ chọn ở NV-05): vòng sóng chấn ba sắc quanh mũi kiếm ở khung 1-2, lớp riêng để game nhuộm theo hệ chiêu (ảnh: lam nhạt); tư thế thân là bản tạm`,
      co_goc: [strip.w / n, strip.h],
      so_khung: n,
      ngay: SL_NGAY,
    });
  }
  write(path.join(dir, SL_MA, "hien-tai.png"), niemHienTai().toPNG());
  manifest.ma[SL_MA] = {
    doi_tuong: "Vệt bổ xuống (chiêu đánh xuống đất / vùng / bẫy)",
    nhom: "HU",
    hien_tai: {
      anh: `${SL_MA}/hien-tai.png`,
      chu_thich: "đang dùng: chibi 32x40 không có tư thế bổ riêng, mọi chiêu phát ba khung chém",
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
