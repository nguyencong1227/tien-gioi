// Bộ ghép THAM CHIẾU của mẫu nhân vật theo lớp (mục 81, #1996): ghép các lớp theo `Z_ORDER` + điểm neo, tô bằng bảng màu thật.
// Client (Dev B, L2) ghép theo đúng cách này từ PNG lớp + bảng neo; ở đây chỉ dùng để dựng ảnh mẫu và kiểm thử.
import { bodyLayer, headTileSize, MARKER, outfitLayer, RAMP, Z_CHEO, Z_ORDER } from "./layers.mjs";
import { OUTFITS_TB } from "./ao-trang-bi.mjs";
import { OUTFITS_TB2 } from "./ao-trang-bi-2.mjs";
import { CHOANG, choangLayer } from "./ao-choang.mjs";
import { OUTFITS_KD } from "./do-khoi-dau.mjs";
import { haiLayer } from "./hai.mjs";
import { giauBanChan } from "./hai-mau.mjs";
import { kiemTile } from "./kiem.mjs";
import { matTile } from "./mat.mjs";
import { MU, muTile } from "./mu.mjs";
import { PHU_KIEN, phuKienLayer } from "./phu-kien.mjs";
import { PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { PHU_KIEN_4 } from "./lo-4.mjs";
import { PHU_KIEN_5 } from "./lo-5.mjs";
import { PHU_KIEN_6 } from "./lo-6.mjs";
import { PHU_KIEN_7 } from "./lo-7.mjs";
import { PHU_KIEN_8 } from "./lo-8.mjs";
import { PHU_KIEN_10 } from "./lo-10.mjs";
import { PHU_KIEN_11 } from "./lo-11.mjs";
import { PHU_KIEN_12 } from "./lo-12.mjs";
import { PHU_KIEN_13 } from "./lo-13.mjs";
import { PHU_KIEN_14 } from "./lo-14.mjs";
import { PHU_KIEN_15 } from "./lo-15.mjs";
import { PHU_KIEN_16 } from "./lo-16.mjs";
import { PHU_KIEN_17 } from "./lo-17.mjs";
import { PHU_KIEN_18 } from "./lo-18.mjs";
import { PHU_KIEN_19 } from "./lo-19.mjs";
import { PHU_KIEN_20 } from "./lo-20.mjs";
import { PHU_KIEN_21 } from "./lo-21.mjs";
import { PHU_KIEN_22 } from "./lo-22.mjs";
import { PHU_KIEN_23 } from "./lo-23.mjs";
import { PHU_KIEN_24 } from "./lo-24.mjs";
import { PHU_KIEN_25 } from "./lo-25.mjs";
import { PHU_KIEN_26 } from "./lo-26.mjs";
import { PHU_KIEN_27 } from "./lo-27.mjs";
import { PHU_KIEN_28 } from "./lo-28.mjs";
import { PHU_KIEN_29 } from "./lo-29.mjs";
import { PHU_KIEN_30 } from "./lo-30.mjs";
import { PHU_KIEN_31 } from "./lo-31.mjs";
import { PHU_KIEN_32 } from "./lo-32.mjs";
import { PHU_KIEN_33 } from "./lo-33.mjs";
import { PHU_KIEN_34 } from "./lo-34.mjs";
import { PHU_KIEN_35 } from "./lo-35.mjs";
import { PHU_KIEN_36 } from "./lo-36.mjs";
import { PHU_KIEN_37 } from "./lo-37.mjs";
import { PHU_KIEN_38 } from "./lo-38.mjs";
import { PHU_KIEN_39 } from "./lo-39.mjs";
import { PHU_KIEN_40 } from "./lo-40.mjs";
import { PHU_KIEN_41 } from "./lo-41.mjs";
import { PHU_KIEN_42 } from "./lo-42.mjs";
import { PHU_KIEN_43 } from "./lo-43.mjs";
import { PHU_KIEN_44 } from "./lo-44.mjs";
import { PHU_KIEN_45 } from "./lo-45.mjs";
import { PHU_KIEN_9 } from "./lo-9.mjs";
import { skeleton } from "./rig.mjs";
import { CHOANG_SHOP, OUTFITS_SHOP } from "./shop.mjs";
import { Surface } from "./surface.mjs";
import { tocLay, tocTruoc } from "./toc.mjs";
import { CHOANG_TP2, MU_TP2, OUTFITS_TP2 } from "./trang-phuc-2.mjs";
import { CHOANG_TP3, MU_TP3, OUTFITS_TP3 } from "./trang-phuc-3.mjs";
import { CHOANG_TP4, MU_TP4, OUTFITS_TP4 } from "./trang-phuc-4.mjs";
import { CHOANG_TP5, MU_TP5, MU_TP5_U, OUTFITS_TP5 } from "./trang-phuc-5.mjs";
import { CHOANG_TP6, MU_TP6, OUTFITS_TP6 } from "./trang-phuc-6.mjs";
import { CHOANG_TP7, MU_TP7, OUTFITS_TP7 } from "./trang-phuc-7.mjs";
import { CHOANG_TP8, MU_TP8, OUTFITS_TP8 } from "./trang-phuc-8.mjs";
import { CHOANG_TP10, MU_TP10, OUTFITS_TP10 } from "./trang-phuc-10.mjs";
import { CHOANG_TP11, MU_TP11, OUTFITS_TP11 } from "./trang-phuc-11.mjs";
import { CHOANG_TP12, MU_TP12, OUTFITS_TP12 } from "./trang-phuc-12.mjs";
import { CHOANG_TP13, MU_TP13, OUTFITS_TP13 } from "./trang-phuc-13.mjs";
import { CHOANG_TP14, MU_TP14, OUTFITS_TP14 } from "./trang-phuc-14.mjs";
import { CHOANG_TP15, MU_TP15, OUTFITS_TP15 } from "./trang-phuc-15.mjs";
import { CHOANG_TP16, MU_TP16, OUTFITS_TP16 } from "./trang-phuc-16.mjs";
import { CHOANG_TP17, MU_TP17, OUTFITS_TP17 } from "./trang-phuc-17.mjs";
import { CHOANG_TP18, MU_TP18, OUTFITS_TP18 } from "./trang-phuc-18.mjs";
import { CHOANG_TP19, MU_TP19, OUTFITS_TP19 } from "./trang-phuc-19.mjs";
import { CHOANG_TP20, MU_TP20, OUTFITS_TP20 } from "./trang-phuc-20.mjs";
import { CHOANG_TP21, MU_TP21, OUTFITS_TP21 } from "./trang-phuc-21.mjs";
import { CHOANG_TP22, MU_TP22, OUTFITS_TP22 } from "./trang-phuc-22.mjs";
import { CHOANG_TP23, MU_TP23, OUTFITS_TP23 } from "./trang-phuc-23.mjs";
import { CHOANG_TP24, MU_TP24, OUTFITS_TP24 } from "./trang-phuc-24.mjs";
import { CHOANG_TP25, MU_TP25, OUTFITS_TP25 } from "./trang-phuc-25.mjs";
import { CHOANG_TP26, MU_TP26, OUTFITS_TP26 } from "./trang-phuc-26.mjs";
import { CHOANG_TP27, MU_TP27, OUTFITS_TP27 } from "./trang-phuc-27.mjs";
import { CHOANG_TP28, MU_TP28, OUTFITS_TP28 } from "./trang-phuc-28.mjs";
import { CHOANG_TP29, MU_TP29, OUTFITS_TP29 } from "./trang-phuc-29.mjs";
import { CHOANG_TP30, MU_TP30, OUTFITS_TP30 } from "./trang-phuc-30.mjs";
import { CHOANG_TP31, MU_TP31, OUTFITS_TP31 } from "./trang-phuc-31.mjs";
import { CHOANG_TP32, MU_TP32, OUTFITS_TP32 } from "./trang-phuc-32.mjs";
import { CHOANG_TP33, MU_TP33, OUTFITS_TP33 } from "./trang-phuc-33.mjs";
import { CHOANG_TP34, MU_TP34, OUTFITS_TP34 } from "./trang-phuc-34.mjs";
import { CHOANG_TP35, MU_TP35, OUTFITS_TP35 } from "./trang-phuc-35.mjs";
import { CHOANG_TP36, MU_TP36, OUTFITS_TP36 } from "./trang-phuc-36.mjs";
import { CHOANG_TP37, MU_TP37, OUTFITS_TP37 } from "./trang-phuc-37.mjs";
import { CHOANG_TP38, MU_TP38, OUTFITS_TP38 } from "./trang-phuc-38.mjs";
import { CHOANG_TP39, MU_TP39, OUTFITS_TP39 } from "./trang-phuc-39.mjs";
import { CHOANG_TP40, MU_TP40, OUTFITS_TP40 } from "./trang-phuc-40.mjs";
import { CHOANG_TP41, MU_TP41, OUTFITS_TP41 } from "./trang-phuc-41.mjs";
import { CHOANG_TP42, MU_TP42, OUTFITS_TP42 } from "./trang-phuc-42.mjs";
import { CHOANG_TP43, MU_TP43, OUTFITS_TP43 } from "./trang-phuc-43.mjs";
import { CHOANG_TP44, MU_TP44, OUTFITS_TP44 } from "./trang-phuc-44.mjs";
import { CHOANG_TP45, MU_TP45, OUTFITS_TP45 } from "./trang-phuc-45.mjs";
import { CHOANG_TP9, MU_TP9, OUTFITS_TP9 } from "./trang-phuc-9.mjs";

/** Dải bốn sắc [sáng, gốc, tối, mực] sinh từ MỘT màu gốc (quy ước nhuộm: `docs/art/NGOAI_HINH_LOP.md`). */
export function rampOf(hex) {
  const ch = (h, i) => (h >> (16 - 8 * i)) & 255;
  const to = (h, t, k) =>
    [0, 1, 2].reduce((acc, i) => (acc << 8) | Math.round(ch(h, i) + (ch(t, i) - ch(h, i)) * k), 0);
  // tối ngả lam (bóng lạnh), sáng ngả vàng nhạt
  return [to(hex, 0xfff8e8, 0.42), hex, to(hex, 0x1a1830, 0.34), to(hex, 0x0c0a1c, 0.72)];
}

/** Y phục là dữ liệu thuần (áo mới = thêm một bảng như thế này; áo dài phủ tự nhiên: đứng yên che hài, bước đi mới ló mũi (QUYET_DINH_M3 mục 102.3); vạt càng xoè thì nét gấu càng dày nên `len` ngắn dần: 1,72 - 0,13 x (`flare` - 1,4)): `dao_bao` là mẫu L0, năm bộ sau dựng cho các bậc áo bào còn lại (`OUTFIT_BAC`). */
export const OUTFITS = {
  dao_bao: {
    collar: "cheo",
    belt: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.72, flare: 1.5 }, skirt: { len: 1.72, flare: 1.4 } },
    nu: { sleeve: { len: 0.8, flare: 2 }, skirt: { len: 1.62, flare: 2.2 } },
  },
  // Phàm Nhân: áo vải lửng dưới gối, tay hẹp xắn cao, không viền
  vai_tho: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.45, flare: 0.5 }, skirt: { len: 1.22, flare: 1 } },
    nu: { sleeve: { len: 0.5, flare: 0.6 }, skirt: { len: 1.2, flare: 1.4 } },
  },
  // Trúc Cơ: thêm khoác vai tròn + gấu gợn sóng
  phap_y: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "tron",
    song: true,
    nam: { sleeve: { len: 0.78, flare: 1.9 }, skirt: { len: 1.68, flare: 1.7 } },
    nu: { sleeve: { len: 0.84, flare: 2.2 }, skirt: { len: 1.59, flare: 2.4 } },
  },
  // Kim Đan: dải giữa vạt điểm vàng, khoá đai vàng, gấu chỉ vàng
  kim_van: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    giua: true,
    boi: true,
    kim_gau: true,
    nam: { sleeve: { len: 0.82, flare: 2 }, skirt: { len: 1.67, flare: 1.8 } },
    nu: { sleeve: { len: 0.86, flare: 2.3 }, skirt: { len: 1.58, flare: 2.5 } },
  },
  // Nguyên Anh: vạt xẻ lộ lụa trắng, vân kiên bốn múi viền vàng
  vu_y: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    xe: true,
    vai: "mui",
    kim_vai: true,
    boi: true,
    nam: { sleeve: { len: 0.88, flare: 2.3 }, skirt: { len: 1.63, flare: 2.1 } },
    nu: { sleeve: { len: 0.9, flare: 2.6 }, skirt: { len: 1.55, flare: 2.7 } },
  },
  // Hóa Thần trở lên: vai vểnh viền vàng, dải giữa, gấu vàng + sóng
  tien_bao: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "nhon",
    kim_vai: true,
    giua: true,
    boi: true,
    kim_gau: true,
    song: true,
    nam: { sleeve: { len: 0.9, flare: 2.5 }, skirt: { len: 1.6, flare: 2.3 } },
    nu: { sleeve: { len: 0.92, flare: 2.7 }, skirt: { len: 1.54, flare: 2.8 } },
  },
};
/** Y phục của từng bậc áo bào, chỉ số = `reqRealm` (0 Phàm Nhân ... 5 Hóa Thần); bậc cao hơn dùng bộ cuối. */
export const OUTFIT_BAC = ["vai_tho", "dao_bao", "phap_y", "kim_van", "vu_y", "tien_bao"];

/**
 * Y phục NGOẠI TRANG (ô `outfit` của `shared/src/cosmetics.ts`), khoá = mã ô. Cùng dạng bảng với `OUTFITS`; gấu phủ như `OUTFITS`.
 */
export const OUTFITS_NT = {
  // Hắc Phong: tay bó, khoác vai nhọn, gấu áo là dãy núi đen
  3: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    vai: "nhon",
    nui: true,
    nam: { sleeve: { len: 0.7, flare: 0.8 }, skirt: { len: 1.71, flare: 1.5 } },
    nu: { sleeve: { len: 0.74, flare: 1 }, skirt: { len: 1.63, flare: 2.1 } },
  },
  // Âm Sương: tay rộng, vạt tan dần thành sương trắng, không viền gấu
  4: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "tron",
    suong: true,
    nam: { sleeve: { len: 0.88, flare: 2.3 }, skirt: { len: 1.66, flare: 1.9 } },
    nu: { sleeve: { len: 0.9, flare: 2.6 }, skirt: { len: 1.58, flare: 2.5 } },
  },
  // Hàn Vân: cổ + gấu viền lông trắng, vạt điểm mây
  5: {
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    vai: "long",
    long_gau: true,
    may: true,
    boi: true,
    nam: { sleeve: { len: 0.82, flare: 2 }, skirt: { len: 1.67, flare: 1.8 } },
    nu: { sleeve: { len: 0.86, flare: 2.3 }, skirt: { len: 1.59, flare: 2.4 } },
  },
};
/** Màu gốc (chính, phụ) của y phục ngoại trang khi người chơi chưa nhuộm. */
export const Y_PHUC_MAU = {
  3: [0x94a0b4, 0x2a2d3c],
  4: [0xa3c0cc, 0x4a7084],
  5: [0xcfe0f2, 0x4f86c8],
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
  if (layer === "boots" && look.haiMau)
    [p[RAMP.MAIN], p[RAMP.SUB]] = look.haiMau.map((c) => rampOf(c));
  if (layer === "cloak" && look.choangMau)
    [p[RAMP.MAIN], p[RAMP.SUB]] = look.choangMau.map((c) => rampOf(c));
  // kiếm có bảng riêng như hài: chính = màu vũ khí, phụ = màu độ hiếm (không theo màu áo)
  if (layer === "weapon" && look.kiemMau)
    [p[RAMP.MAIN], p[RAMP.SUB]] = look.kiemMau.map((c) => rampOf(c));
  if (layer === "accessory" && look.phuKienMau)
    [p[RAMP.MAIN], p[RAMP.SUB]] = look.phuKienMau.map((c) => rampOf(c));
  if (layer === "hat" && look.muMau) [p[RAMP.MAIN], p[RAMP.SUB]] = look.muMau.map((c) => rampOf(c));
  return p;
}

/** Hàng của ô đầu mà từ đó trở LÊN tóc bị giấu khi đội mũ phủ đỉnh đầu (`o_dau.cat_toc` của `anchors.json`): ngay trên chân tóc, chỗ mọi mũ đều che. */
export const hangCatToc = (S) => headTileSize(S).oy - Math.round(S.headR * 0.95);

/** Mũ có phủ đỉnh đầu không: cột giữa đầu có điểm đặc phía trên hàng cắt. Dải buộc trán để hở đỉnh đầu nên tóc giữ nguyên. */
export function phuDinh(mu, T, cat) {
  for (let y = 0; y < cat; y++) if (mu.alpha(T.ox, y)) return true;
  return false;
}

/**
 * Các lớp của một khung (hướng `down` / `up` / `right`), mỗi lớp `{ layer, x, y, tu? }` (toạ độ đặt trong khung; `tu` = bỏ các hàng trên hàng này: tóc dưới mũ).
 * `P` (tuỳ chọn): tư thế thay cho `pose(anim, f)` (bộ động tác mới, `dong-tac.mjs`).
 */
export function frameLayers(S, look, dir, anim, f, P) {
  const J = skeleton(S, look.gender, dir, anim, f, P);
  const T = headTileSize(S);
  const hx = J.headAnchor.x - T.ox;
  const hy = J.headAnchor.y - T.oy;
  // `kiem: null` = tay không (thẻ duyệt y phục / hài: kiếm che mất áo)
  const wt = kiemTile(S, J.weapon.ang, look.kiem ?? undefined);
  // `ao` (tuỳ chọn): bảng áo đưa thẳng thay cho mã `outfit` (mẫu hài kéo dài vạt)
  const parts = {
    body: {
      layer: look.hai === "mau" ? giauBanChan(S, bodyLayer(S, J)) : bodyLayer(S, J),
      x: 0,
      y: 0,
    },
    boots: { layer: haiLayer(S, J, look.hai), x: 0, y: 0 },
    outfit: {
      layer: outfitLayer(
        S,
        J,
        look.ao ??
          OUTFITS[look.outfit] ??
          OUTFITS_NT[look.outfit] ??
          OUTFITS_SHOP[look.outfit] ??
          OUTFITS_KD[look.outfit] ??
          OUTFITS_TP2[look.outfit] ??
          OUTFITS_TP3[look.outfit] ??
          OUTFITS_TP4[look.outfit] ??
          OUTFITS_TP5[look.outfit] ??
          OUTFITS_TP6[look.outfit] ??
          OUTFITS_TP7[look.outfit] ??
          OUTFITS_TP8[look.outfit] ??
          OUTFITS_TP9[look.outfit] ??
          OUTFITS_TP10[look.outfit] ??
          OUTFITS_TP11[look.outfit] ??
          OUTFITS_TP12[look.outfit] ??
          OUTFITS_TP13[look.outfit] ??
          OUTFITS_TP14[look.outfit] ??
          OUTFITS_TP15[look.outfit] ??
          OUTFITS_TP16[look.outfit] ??
          OUTFITS_TP17[look.outfit] ??
          OUTFITS_TP18[look.outfit] ??
          OUTFITS_TP19[look.outfit] ??
          OUTFITS_TP20[look.outfit] ??
          OUTFITS_TP21[look.outfit] ??
          OUTFITS_TP22[look.outfit] ??
          OUTFITS_TP23[look.outfit] ??
          OUTFITS_TP24[look.outfit] ??
          OUTFITS_TP25[look.outfit] ??
          OUTFITS_TP26[look.outfit] ??
          OUTFITS_TP27[look.outfit] ??
          OUTFITS_TP28[look.outfit] ??
          OUTFITS_TP29[look.outfit] ??
          OUTFITS_TP30[look.outfit] ??
          OUTFITS_TP31[look.outfit] ??
          OUTFITS_TP32[look.outfit] ??
          OUTFITS_TP33[look.outfit] ??
          OUTFITS_TP34[look.outfit] ??
          OUTFITS_TP35[look.outfit] ??
          OUTFITS_TP36[look.outfit] ??
          OUTFITS_TP37[look.outfit] ??
          OUTFITS_TP38[look.outfit] ??
          OUTFITS_TP39[look.outfit] ??
          OUTFITS_TP40[look.outfit] ??
          OUTFITS_TP41[look.outfit] ??
          OUTFITS_TP42[look.outfit] ??
          OUTFITS_TP43[look.outfit] ??
          OUTFITS_TP44[look.outfit] ??
          OUTFITS_TP45[look.outfit] ??
          OUTFITS_TB[look.outfit] ??
          OUTFITS_TB2[look.outfit],
      ),
      x: 0,
      y: 0,
    },
    hairBack: { layer: tocLay(S, dir, J.pose.hair, look.toc), x: hx, y: hy },
    hairFront: { layer: tocTruoc(S, dir, look.toc), x: hx, y: hy },
    face: { layer: matTile(S, dir, J.pose.mat, look.mat), x: hx, y: hy },
    weapon: { layer: wt, x: J.weapon.x - wt.w / 2, y: J.weapon.y - wt.h / 2 },
  };
  if (
    CHOANG[look.choang] ??
    CHOANG_SHOP[look.choang] ??
    CHOANG_TP2[look.choang] ??
    CHOANG_TP3[look.choang] ??
    CHOANG_TP4[look.choang] ??
    CHOANG_TP5[look.choang] ??
    CHOANG_TP6[look.choang] ??
    CHOANG_TP7[look.choang] ??
    CHOANG_TP8[look.choang] ??
    CHOANG_TP9[look.choang] ??
    CHOANG_TP10[look.choang] ??
    CHOANG_TP11[look.choang] ??
    CHOANG_TP12[look.choang] ??
    CHOANG_TP13[look.choang] ??
    CHOANG_TP14[look.choang] ??
    CHOANG_TP15[look.choang] ??
    CHOANG_TP16[look.choang] ??
    CHOANG_TP17[look.choang] ??
    CHOANG_TP18[look.choang] ??
    CHOANG_TP19[look.choang] ??
    CHOANG_TP20[look.choang] ??
    CHOANG_TP21[look.choang] ??
    CHOANG_TP22[look.choang] ??
    CHOANG_TP23[look.choang] ??
    CHOANG_TP24[look.choang] ??
    CHOANG_TP25[look.choang] ??
    CHOANG_TP26[look.choang] ??
    CHOANG_TP27[look.choang] ??
    CHOANG_TP28[look.choang] ??
    CHOANG_TP29[look.choang] ??
    CHOANG_TP30[look.choang] ??
    CHOANG_TP31[look.choang] ??
    CHOANG_TP32[look.choang] ??
    CHOANG_TP33[look.choang] ??
    CHOANG_TP34[look.choang] ??
    CHOANG_TP35[look.choang] ??
    CHOANG_TP36[look.choang] ??
    CHOANG_TP37[look.choang] ??
    CHOANG_TP38[look.choang] ??
    CHOANG_TP39[look.choang] ??
    CHOANG_TP40[look.choang] ??
    CHOANG_TP41[look.choang] ??
    CHOANG_TP42[look.choang] ??
    CHOANG_TP43[look.choang] ??
    CHOANG_TP44[look.choang] ??
    CHOANG_TP45[look.choang]
  )
    parts.cloak = { layer: choangLayer(S, J, look.choang), x: 0, y: 0 };
  if (
    MU[look.mu] ??
    MU_TP2[look.mu] ??
    MU_TP3[look.mu] ??
    MU_TP4[look.mu] ??
    MU_TP5[look.mu] ??
    MU_TP6[look.mu] ??
    MU_TP7[look.mu] ??
    MU_TP8[look.mu] ??
    MU_TP9[look.mu] ??
    MU_TP10[look.mu] ??
    MU_TP11[look.mu] ??
    MU_TP12[look.mu] ??
    MU_TP13[look.mu] ??
    MU_TP14[look.mu] ??
    MU_TP15[look.mu] ??
    MU_TP16[look.mu] ??
    MU_TP17[look.mu] ??
    MU_TP18[look.mu] ??
    MU_TP19[look.mu] ??
    MU_TP20[look.mu] ??
    MU_TP21[look.mu] ??
    MU_TP22[look.mu] ??
    MU_TP23[look.mu] ??
    MU_TP24[look.mu] ??
    MU_TP25[look.mu] ??
    MU_TP26[look.mu] ??
    MU_TP27[look.mu] ??
    MU_TP28[look.mu] ??
    MU_TP29[look.mu] ??
    MU_TP30[look.mu] ??
    MU_TP31[look.mu] ??
    MU_TP32[look.mu] ??
    MU_TP33[look.mu] ??
    MU_TP34[look.mu] ??
    MU_TP35[look.mu] ??
    MU_TP36[look.mu] ??
    MU_TP37[look.mu] ??
    MU_TP38[look.mu] ??
    MU_TP39[look.mu] ??
    MU_TP40[look.mu] ??
    MU_TP41[look.mu] ??
    MU_TP42[look.mu] ??
    MU_TP43[look.mu] ??
    MU_TP44[look.mu] ??
    MU_TP45[look.mu] ??
    MU_TP5_U[look.mu]
  ) {
    parts.hat = { layer: muTile(S, dir, look.mu), x: hx, y: hy };
    const cat = hangCatToc(S);
    if (phuDinh(parts.hat.layer.paint(), T, cat))
      for (const k of ["hairBack", "hairFront"]) parts[k].tu = cat;
  }
  if (PHU_KIEN[look.phuKien])
    parts.accessory = { layer: phuKienLayer(S, J, look.phuKien), x: 0, y: 0 };
  if (
    PHU_KIEN_2[look.phuKien] ??
    PHU_KIEN_3[look.phuKien] ??
    PHU_KIEN_4[look.phuKien] ??
    PHU_KIEN_5[look.phuKien] ??
    PHU_KIEN_6[look.phuKien] ??
    PHU_KIEN_7[look.phuKien] ??
    PHU_KIEN_8[look.phuKien] ??
    PHU_KIEN_9[look.phuKien] ??
    PHU_KIEN_10[look.phuKien] ??
    PHU_KIEN_11[look.phuKien] ??
    PHU_KIEN_12[look.phuKien] ??
    PHU_KIEN_13[look.phuKien] ??
    PHU_KIEN_14[look.phuKien] ??
    PHU_KIEN_15[look.phuKien] ??
    PHU_KIEN_16[look.phuKien] ??
    PHU_KIEN_17[look.phuKien] ??
    PHU_KIEN_18[look.phuKien] ??
    PHU_KIEN_19[look.phuKien] ??
    PHU_KIEN_20[look.phuKien] ??
    PHU_KIEN_21[look.phuKien] ??
    PHU_KIEN_22[look.phuKien] ??
    PHU_KIEN_23[look.phuKien] ??
    PHU_KIEN_24[look.phuKien] ??
    PHU_KIEN_25[look.phuKien] ??
    PHU_KIEN_26[look.phuKien] ??
    PHU_KIEN_27[look.phuKien] ??
    PHU_KIEN_28[look.phuKien] ??
    PHU_KIEN_29[look.phuKien] ??
    PHU_KIEN_30[look.phuKien] ??
    PHU_KIEN_31[look.phuKien] ??
    PHU_KIEN_32[look.phuKien] ??
    PHU_KIEN_33[look.phuKien] ??
    PHU_KIEN_34[look.phuKien] ??
    PHU_KIEN_35[look.phuKien] ??
    PHU_KIEN_36[look.phuKien] ??
    PHU_KIEN_37[look.phuKien] ??
    PHU_KIEN_38[look.phuKien] ??
    PHU_KIEN_39[look.phuKien] ??
    PHU_KIEN_40[look.phuKien] ??
    PHU_KIEN_41[look.phuKien] ??
    PHU_KIEN_42[look.phuKien] ??
    PHU_KIEN_43[look.phuKien] ??
    PHU_KIEN_44[look.phuKien] ??
    PHU_KIEN_45[look.phuKien]
  )
    parts.accessory = { layer: phuKienLayer2(S, J, look.phuKien), x: 0, y: 0 };
  // không mặc áo choàng / không đeo phụ kiện / không đội mũ thì không có lớp đó (client: thiếu tờ thì bỏ qua)
  const order = (Z_ORDER[dir] ?? Z_CHEO[dir]).filter((n) => parts[n]);
  if (look.kiem === null) return { J, parts, order };
  if (J.weapon.z === "front") order.push("weapon");
  else order.unshift("weapon");
  return { J, parts, order };
}

/** Một khung đã ghép, tô màu thật. Hướng `left` = gương của `right`. */
export function composeFrame(S, look, dir, anim, f, P) {
  const lat = dir.endsWith("left");
  const src = lat ? dir.replace("left", "right") : dir;
  const { parts, order } = frameLayers(S, look, src, anim, f, P);
  const out = new Surface(S.W, S.H);
  for (const name of order) {
    const p = parts[name];
    const im = p.layer.paint(palette(look, name));
    if (p.tu) im.data.fill(0, 0, p.tu * im.w * 4);
    out.blit(im, p.x, p.y);
  }
  return lat ? out.flipX() : out;
}
