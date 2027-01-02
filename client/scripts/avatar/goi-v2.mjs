// Gói hình nhân vật PHIÊN BẢN 2 (mục 108, hợp đồng ở #2987 và `docs/art/NGOAI_HINH_LOP.md` mục 11): động tác mới (`dong-tac.mjs`) + năm hướng vẽ, tách tờ theo NHÓM động tác.
// Mới sinh gói THỬ một giới, một bộ đồ để nối client: `node client/scripts/avatar/goi-v2.mjs [thư mục ra]`. Gói đang chạy trong game (`gen-avatar.mjs`, phiên bản 1) không đổi.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { frameLayers, hangCatToc, LOOKS } from "./compose.mjs";
import { DONG_TAC, lechVet, tuThe } from "./dong-tac.mjs";
import { DON_CHEO, lechCheo, vetCheo } from "./fx-cheo.mjs";
import { LEN_LE, vetLen } from "./fx-len.mjs";
import { FX_KHUNG, fxLe, fxLeY, paintFx } from "./fx-slash.mjs";
import { CHEO, laCheo } from "./goc-cheo.mjs";
import { kiemTile } from "./kiem.mjs";
import { laHaiTang } from "./phu-kien-2.mjs";
import { headTileSize, weaponTile, Z_CHEO, Z_ORDER } from "./layers.mjs";
import { COT_MAT, matTile } from "./mat.mjs";
import { gocCua, NIEM, NIEM_CAO, VET_NIEM } from "./ra-chieu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { Surface } from "./surface.mjs";
import { muTile } from "./mu.mjs";
import { TOC_LECH, tocLay, tocTruoc } from "./toc.mjs";

const S = SIZES.S;
/** Hướng vẽ = thứ tự HÀNG của mọi tờ; ba hàng đầu trùng gói phiên bản 1. */
export const HUONG_VE = ["down", "right", "up", ...CHEO];
/** Nhóm tờ: `co_ban` ở `<tờ>.png`, nhóm khác ở `<tờ>-<nhóm>.png`, nạp khi cần. */
export const NHOM = {
  co_ban: ["idle", "walk", "run", "hurt", "die", "meditate"],
  chieu: ["slash", ...NIEM],
  chieu_cao: NIEM_CAO,
  dot_pha: ["dot_pha"],
  ngu_kiem: ["ngu_cat_canh", "ngu_bay", "ngu_lo_lung", "ngu_dap"],
};
export const tenTo = (to, nhom) => (nhom === "co_ban" ? `${to}.png` : `${to}-${nhom}.png`);
const soCot = (nhom) => NHOM[nhom].reduce((n, a) => n + DONG_TAC[a].khung, 0);
/** Cột đầu của từng động tác, đếm lại từ 0 trong MỖI nhóm. */
export const COT = Object.fromEntries(
  Object.values(NHOM).flatMap((ds) => {
    let c = 0;
    return ds.map((a) => [a, (c += DONG_TAC[a].khung) - DONG_TAC[a].khung]);
  }),
);

/** Tư thế khung `f` và hướng THẬT của khung (chiêu xoay vòng nhìn hướng khác hàng của nó): `ve` = hướng vẽ, `lat` = lật gương cả khung. */
export function khungCua(anim, f, dir) {
  const P = tuThe(anim, f, dir);
  const huong = P.huong ?? dir;
  const lat = huong.endsWith("left");
  return { P, ve: lat ? huong.replace("left", "right") : huong, lat };
}
const pt = (p) => [Math.round(p.x), Math.round(p.y)];

/** Tâm đầu mà tờ vệt vòng quanh đầu (`<đòn>-len.png`) vẽ sẵn; khung thật chỉ cộng độ lệch tới đó. */
const DAU_VET = { x: S.cx, y: 14 };
export const DON_LEN = ["slash", "cast_sweep"];
/** Vệt của một khung: `[tờ, cột, dx, dy]` (lề ô tính theo tờ), `null` = không vệt. */
function vetCua(anim, f, dir, J) {
  const dau = J.headAnchor;
  const goc = gocCua(anim);
  const v = goc === "slash" || NIEM.includes(goc) ? lechVet(anim, f, dir) : null;
  if (!v) return null;
  // kết ấn quay lưng: hai tay khuất trước ngực, quầng vẽ trên thân thành đốm sáng giữa gáy (#3924)
  if (goc === "cast_channel" && dir === "up") return null;
  if (DON_LEN.includes(goc) && (dir === "up" || laCheo(dir)))
    return [`${goc}-len`, v.cu, dau.x - DAU_VET.x, dau.y - DAU_VET.y];
  if (laCheo(dir)) return [`${goc}-cheo`, v.cu, ...lechCheo(S, goc, v.cu, dir, J)];
  return [goc, v.cu, v.x, v.y];
}

/** Chỗ đặt ô vũ khí khi TAY KHÔNG (đã phóng kiếm làm phi kiếm): nằm hẳn ngoài khung 40x52 nên client cắt bỏ, không cần mã riêng. */
export const NGOAI_KHUNG = -96;
/** Một khung của bảng neo. Trường tuỳ chọn chỉ ghi khi khác mặc định. */
export function neoKhung(anim, f, dir, gioi = "nam") {
  const { P, ve, lat } = khungCua(anim, f, dir);
  const J = skeleton(S, gioi, ve, anim, f, P);
  const n = {
    head: [J.headAnchor.x, J.headAnchor.y],
    hairPose: P.hair,
    facePose: P.mat ?? 0,
    handR: pt(J.armR.hand),
    handL: pt(J.armL.hand),
    footR: pt(J.legR.ankle),
    footL: pt(J.legL.ankle),
    weapon: P.tayKhong ? { ...J.weapon, x: NGOAI_KHUNG, y: NGOAI_KHUNG } : J.weapon,
  };
  const { x = 0, y = 0, cao = 0 } = P.doi ?? {};
  const can = (lat ? -1 : 1) * (P.can ?? 0);
  if (x || y || cao || can) n.doi = [x, y, cao, can].map((v) => v || 0);
  if (ve !== dir) n.huong = ve;
  if (lat) n.lat = true;
  const vet = vetCua(anim, f, dir, J);
  if (vet) n.vet = vet;
  return n;
}
export function neoV2() {
  const T = headTileSize(S);
  const canh = weaponTile(S, 0).w;
  const ds = Object.values(NHOM).flat();
  return {
    phien_ban: 2,
    khung: [S.W, S.H],
    neo_chan: [S.cx, S.ground],
    hoat_anh: Object.fromEntries(ds.map((a) => [a, DONG_TAC[a].khung])),
    ms: Object.fromEntries(ds.map((a) => [a, DONG_TAC[a].ms])),
    nhom: NHOM,
    cot: COT,
    huong_ve: HUONG_VE,
    tam_huong: true,
    o_dau: { rong: T.w, cao: T.h, tam: [T.ox, T.oy], cat_toc: hangCatToc(S) },
    o_vu_khi: { canh, tam: [canh / 2, canh / 2], so_goc: 8 },
    thu_tu_lop: { ...Z_ORDER, ...Z_CHEO },
    khung_hinh: Object.fromEntries(
      HUONG_VE.map((d) => [
        d,
        Object.fromEntries(
          ds.map((a) => [
            a,
            Array.from({ length: DONG_TAC[a].khung }, (_, f) => neoKhung(a, f, d)),
          ]),
        ),
      ]),
    ),
  };
}

/** Tờ lưới khung của nhiều lớp cùng lúc (một lần dựng khung ra mọi lớp): `{ lớp: Surface }`. */
export function toThan(look, lop, nhom) {
  const ra = Object.fromEntries(
    lop.map((l) => {
      // phụ kiện hai tầng: năm hàng đầu vẽ sau người, năm hàng sau vẽ trước (`composeFrameInto` nhận ra nhờ chiều cao tờ)
      const tang = l === "accessory" && laHaiTang(look.phuKien) ? 2 : 1;
      return [l, new Surface(soCot(nhom) * S.W, tang * HUONG_VE.length * S.H)];
    }),
  );
  HUONG_VE.forEach((dir, r) => {
    for (const a of NHOM[nhom])
      for (let f = 0; f < DONG_TAC[a].khung; f++) {
        const { P, ve } = khungCua(a, f, dir);
        const { parts } = frameLayers(S, look, ve, a, f, P);
        for (const l of lop) {
          const ds = l === "accessory" && parts.accessorySau ? [parts.accessorySau, parts[l]] : [parts[l]]; // prettier-ignore
          ds.forEach((p, t) => ra[l].blit(p.layer.paint(), (COT[a] + f) * S.W, (t * HUONG_VE.length + r) * S.H)); // prettier-ignore
        }
      }
  });
  return ra;
}
/** Tờ ô đầu: `cot` cột x năm hướng. */
function toDau(cot, ve) {
  const T = headTileSize(S);
  const to = new Surface(cot * T.w, HUONG_VE.length * T.h);
  HUONG_VE.forEach((d, r) => {
    for (let c = 0; c < cot; c++) to.blit(ve(d, c).paint(), c * T.w, r * T.h);
  });
  return to;
}
/** Tờ đầu của tóc `ma` / mặt `ma`, đủ năm hướng vẽ: mã nào có trong bảng tóc, bảng mặt cũng sinh được. */
export const toTocSau = (ma) => toDau(TOC_LECH.length, (d, c) => tocLay(S, d, c, ma));
export const toTocTruoc = (ma) => toDau(1, (d) => tocTruoc(S, d, ma));
export const toMat = (ma) => toDau(COT_MAT, (d, c) => matTile(S, d, c, ma));
/** Tờ mũ `ma` (mã đầu 1-4 và mọi lô trang phục), một cột x năm hướng vẽ. */
export const toMu = (ma) => toDau(1, (d) => muTile(S, d, String(ma)));
export const TO_DAU = {
  "hair-1-back": () => toTocSau(1),
  "hair-1-front": () => toTocTruoc(1),
  "face-1": () => toMat(1),
};
export function toKiem(ma) {
  const n = weaponTile(S, 0).w;
  const to = new Surface(8 * n, n);
  for (let a = 0; a < 8; a++) to.blit(kiemTile(S, a, ma).paint(), a * n, 0);
  return to;
}

/** Tờ vệt vòng quanh đầu của một đòn: hàng `up`, `up_right`, `down_right`; cột = cột vệt cũ như tờ FX đang có. */
export const HUONG_LEN = ["up", "up_right", "down_right"];
export const cotVet = (don) => (don === "slash" ? FX_KHUNG : Object.values(VET_NIEM));
export function toVetLen(don) {
  const [w, h] = [S.W + 2 * LEN_LE[0], S.H + 2 * LEN_LE[1]];
  const so = don === "slash" ? 5 : 4;
  const to = new Surface(so * w, HUONG_LEN.length * h);
  HUONG_LEN.forEach((d, r) => {
    for (const c of cotVet(don)) to.blit(paintFx(vetLen(S, don, c, DAU_VET, d)), c * w, r * h);
  });
  return to;
}

/** Tờ vệt góc chéo của đâm, bổ, giơ tay, kết ấn: hàng `down_right`, `up_right`, ô và lề như tờ vệt đang có. */
export function toVetCheo(don) {
  const [w, h] = [S.W + 2 * fxLe(S), S.H + 2 * fxLeY(S)];
  const to = new Surface(4 * w, CHEO.length * h);
  CHEO.forEach((d, r) => {
    for (const c of cotVet(don)) to.blit(paintFx(vetCheo(S, don, c, d)), c * w, r * h);
  });
  return to;
}

export const LOOK_THU = { ...LOOKS.nam };
/** Lớp lưới khung của gói thử: tên tệp -> lớp. */
export const TO_THAN = {
  "body-nam": "body",
  "boots-1-nam": "boots",
  "outfit-dao_bao-nam": "outfit",
};
/** Mọi tệp của gói thử: tên -> nội dung. */
export function goiThu() {
  const ra = { "anchors.json": `${JSON.stringify(neoV2())}\n` };
  for (const nhom of Object.keys(NHOM)) {
    const to = toThan(LOOK_THU, Object.values(TO_THAN), nhom);
    for (const [ten, lop] of Object.entries(TO_THAN)) ra[tenTo(ten, nhom)] = to[lop].toPNG();
  }
  for (const [ten, ve] of Object.entries(TO_DAU)) ra[`${ten}.png`] = ve().toPNG();
  ra["weapon-1.png"] = toKiem("1").toPNG();
  for (const don of DON_LEN) ra[`fx/${don}-len.png`] = toVetLen(don).toPNG();
  for (const don of DON_CHEO) ra[`fx/${don}-cheo.png`] = toVetCheo(don).toPNG();
  return ra;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const goc = fileURLToPath(new URL("../../../docs/art/ngoai-hinh/thu-v2/40x52", import.meta.url));
  const dir = path.resolve(process.argv[2] ?? goc);
  let tong = 0;
  for (const [ten, noi] of Object.entries(goiThu())) {
    const tep = path.join(dir, ten);
    fs.mkdirSync(path.dirname(tep), { recursive: true });
    fs.writeFileSync(tep, noi);
    tong += noi.length;
  }
  process.stdout.write(`Đã sinh gói thử phiên bản 2: ${(tong / 1024).toFixed(0)} KB ở ${dir}\n`);
}
