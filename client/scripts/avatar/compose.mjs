// Bộ ghép THAM CHIẾU của mẫu nhân vật theo lớp (mục 81, #1996): ghép các lớp theo `Z_ORDER` + điểm neo, tô bằng bảng màu thật.
// Client (Dev B, L2) ghép theo đúng cách này từ PNG lớp + bảng neo; ở đây chỉ dùng để dựng ảnh mẫu và kiểm thử.
import {
  bodyLayer,
  bootsLayer,
  headTileSize,
  MARKER,
  outfitLayer,
  RAMP,
  weaponTile,
  Z_ORDER,
} from "./layers.mjs";
import { matTile } from "./mat.mjs";
import { skeleton } from "./rig.mjs";
import { Surface } from "./surface.mjs";
import { tocSau, tocTruoc } from "./toc.mjs";

/** Dải bốn sắc [sáng, gốc, tối, mực] sinh từ MỘT màu gốc (quy ước nhuộm: `docs/art/NGOAI_HINH_LOP.md`). */
export function rampOf(hex) {
  const ch = (h, i) => (h >> (16 - 8 * i)) & 255;
  const to = (h, t, k) =>
    [0, 1, 2].reduce((acc, i) => (acc << 8) | Math.round(ch(h, i) + (ch(t, i) - ch(h, i)) * k), 0);
  // tối ngả lam (bóng lạnh), sáng ngả vàng nhạt
  return [to(hex, 0xfff8e8, 0.42), hex, to(hex, 0x1a1830, 0.34), to(hex, 0x0c0a1c, 0.72)];
}

/** Y phục 1 "đạo bào": dữ liệu thuần (áo mới = thêm một bảng như thế này). */
export const OUTFITS = {
  dao_bao: {
    collar: "cheo",
    belt: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.72, flare: 1.5 }, skirt: { len: 1.62, flare: 1.4 } },
    nu: { sleeve: { len: 0.8, flare: 2 }, skirt: { len: 1.82, flare: 2.2 } },
  },
};

/** Ngoại hình mẫu của hai giới (màu thật để xem thử). */
export const LOOKS = {
  nam: {
    gender: "nam",
    outfit: "dao_bao",
    skin: rampOf(0xf0c39c),
    hair: rampOf(0x34384e),
    eye: rampOf(0x3a6fb0),
    main: rampOf(0xc9d6e6),
    sub: rampOf(0x2f5fa8),
    boots: rampOf(0x3a3f52),
  },
  nu: {
    gender: "nu",
    outfit: "dao_bao",
    skin: rampOf(0xf6d2b4),
    hair: rampOf(0x3a2a30),
    eye: rampOf(0x7a4a9a),
    main: rampOf(0xf2e4e8),
    sub: rampOf(0xc0405e),
    boots: rampOf(0x6a3040),
  },
};

function palette(look, layer) {
  const p = { ...MARKER, [RAMP.SKIN]: look.skin, [RAMP.HAIR]: look.hair, [RAMP.EYE]: look.eye };
  p[RAMP.MAIN] = layer === "boots" ? look.boots : look.main;
  p[RAMP.SUB] = layer === "boots" ? rampOf(0xd8dce6) : look.sub;
  return p;
}

/** Các lớp của một khung (hướng `down` / `up` / `right`), mỗi lớp `{ layer, x, y }` (toạ độ đặt trong khung). */
export function frameLayers(S, look, dir, anim, f) {
  const J = skeleton(S, look.gender, dir, anim, f);
  const T = headTileSize(S);
  const hx = J.headAnchor.x - T.ox;
  const hy = J.headAnchor.y - T.oy;
  const wt = weaponTile(S, J.weapon.ang);
  const parts = {
    body: { layer: bodyLayer(S, J), x: 0, y: 0 },
    boots: { layer: bootsLayer(S, J), x: 0, y: 0 },
    outfit: { layer: outfitLayer(S, J, OUTFITS[look.outfit]), x: 0, y: 0 },
    hairBack: { layer: tocSau(S, dir, J.pose.hair, look.toc), x: hx, y: hy },
    hairFront: { layer: tocTruoc(S, dir, look.toc), x: hx, y: hy },
    face: { layer: matTile(S, dir, J.pose.mat, look.mat), x: hx, y: hy },
    weapon: { layer: wt, x: J.weapon.x - wt.w / 2, y: J.weapon.y - wt.h / 2 },
  };
  const order = [...Z_ORDER[dir]];
  if (J.weapon.z === "front") order.push("weapon");
  else order.unshift("weapon");
  return { J, parts, order };
}

/** Một khung đã ghép, tô màu thật. Hướng `left` = gương của `right`. */
export function composeFrame(S, look, dir, anim, f) {
  const src = dir === "left" ? "right" : dir;
  const { parts, order } = frameLayers(S, look, src, anim, f);
  const out = new Surface(S.W, S.H);
  for (const name of order) {
    const p = parts[name];
    out.blit(p.layer.paint(palette(look, name)), p.x, p.y);
  }
  return dir === "left" ? out.flipX() : out;
}
