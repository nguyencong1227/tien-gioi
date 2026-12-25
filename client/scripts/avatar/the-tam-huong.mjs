// Thẻ NV-23 .. NV-26 ở trang duyệt: MẪU di chuyển TÁM hướng (QUYET_DINH_M3 mục 106 điểm 2, #2985), đạo bào + tóc 1, nam và nữ, khung 40x52.
// `node client/scripts/avatar/the-tam-huong.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { DONG_TAC, lechVet, tuThe } from "./dong-tac.mjs";
import { DON_CHEO, lechCheo, vetCheo } from "./fx-cheo.mjs";
import { LEN_LE, vetLen } from "./fx-len.mjs";
import { fxLe, fxLeY, paintFx } from "./fx-slash.mjs";
import { laCheo, TAM_HUONG } from "./goc-cheo.mjs";
import { gocCua } from "./ra-chieu.mjs";
import { pose, SIZES, skeleton } from "./rig.mjs";
import { Surface } from "./surface.mjs";

const S = SIZES.S;
const NEN = 0x6f8f5a;
const BONG = 0x55703f;
const MAU_VET = rampOf(0x9fdcff);
const NGAY = "2026-12-25";
const TEN = {
  down: "xuống",
  down_right: "chéo xuống phải",
  right: "phải",
  up_right: "chéo lên phải",
  up: "lên",
  up_left: "chéo lên trái",
  left: "trái",
  down_left: "chéo xuống trái",
};
const GIOI = { nam: "Nam", nu: "Nữ" };
const di = (g) => TAM_HUONG.map(([d]) => [g, "walk", d]);
const cheo = (g, a) => ["down_right", "up_right"].map((d) => [g, a, d]);
/** `doan` = các đoạn [giới, động tác, hướng]; `le` = lề [ngang, trên, dưới] của ô quanh khung thân. */
export const THE_8 = {
  "NV-23": {
    doi_tuong: "Di chuyển 8 hướng: nam (mẫu một bộ)",
    chu_thich:
      "đi đủ tám hướng, bốn hướng chéo vẽ riêng góc 3/4 (trái lật từ phải); mẫu đạo bào + tóc 1",
    doan: di("nam"),
    le: [4, 4, 4],
  },
  "NV-24": {
    doi_tuong: "Di chuyển 8 hướng: nữ (mẫu một bộ)",
    chu_thich:
      "đi đủ tám hướng, bốn hướng chéo vẽ riêng góc 3/4 (trái lật từ phải); mẫu đạo bào + tóc 1",
    doan: di("nu"),
    le: [4, 4, 4],
  },
  "NV-25": {
    doi_tuong: "Góc chéo: đứng thở và chạy (mẫu một bộ)",
    chu_thich: "hai góc chéo vẽ riêng: đứng thở rồi chạy, nam và nữ",
    doan: ["nam", "nu"].flatMap((g) => [...cheo(g, "idle"), ...cheo(g, "run")]),
    le: [4, 4, 4],
  },
  "NV-26": {
    doi_tuong: "Góc chéo: đánh và quét (mẫu một bộ)",
    chu_thich:
      "đánh thường và quét ở góc chéo: vệt nằm trước mặt; chéo lên thì vệt vòng ngoài đầu, không khuất sau tóc",
    doan: [...cheo("nam", "slash"), ...cheo("nu", "slash"), ...cheo("nam", "cast_sweep")],
    le: [32, 38, 30],
  },
};

/** Một khung `[giới, động tác, hướng]`: bóng, người (kèm `doi`), vệt đánh / quét. `cu` = cách game đang vẽ: đi chéo dùng hình bốn hướng, bộ động tác cũ. */
export function khung8([g, a, d], f, [le, tren, duoi], cu = false) {
  const o = new Surface(S.W + 2 * le, S.H + tren + duoi);
  let [, ve, lat] = TAM_HUONG.find((h) => h[0] === d);
  if (cu) {
    lat = d.endsWith("left");
    ve = d === "up" || d === "down" ? d : "right";
  }
  const P = cu ? pose(a, f) : tuThe(a, f, ve);
  const doi = P.doi ?? { x: 0, y: 0, cao: 0 };
  const tam = le + S.cx + doi.x + (P.can ?? 0);
  for (let y = -2; y <= 2; y++)
    for (let x = -9; x < 9; x++)
      if (((x + 0.5) / 9) ** 2 + (y / 2.6) ** 2 < 1)
        o.set(tam + x, tren + S.ground - 1 + doi.y + y, BONG);
  const [x, y] = [le + doi.x, tren + doi.y - doi.cao];
  o.blit(composeFrame(S, LOOKS[g], P.huong ?? ve, a, f, P), x, y);
  const goc = gocCua(a);
  if (!cu && DON_CHEO.includes(goc) && laCheo(ve)) {
    const v = lechVet(a, f, ve);
    if (v) {
      const [dx, dy] = lechCheo(S, goc, v.cu, ve, skeleton(S, g, ve, a, f, P));
      o.blit(paintFx(vetCheo(S, goc, v.cu, ve), MAU_VET), x + dx - fxLe(S), y + dy - fxLeY(S));
    }
  }
  const v = cu || (goc !== "slash" && goc !== "cast_sweep") ? null : lechVet(a, f, ve);
  if (v) {
    const fx = vetLen(S, goc, v.cu, skeleton(S, g, ve, a, f, P).headAnchor, ve);
    o.blit(paintFx(fx, MAU_VET), x - LEN_LE[0], y - LEN_LE[1]);
  }
  return lat ? o.flipX() : o;
}
const SO_CU = { idle: 4, walk: 6, run: 6, slash: 5, cast_sweep: 4 };
const MS_CU = { idle: 167, walk: 100, run: 83, slash: 50, cast_sweep: 83 };
const soKhung = (a, cu) => (cu ? SO_CU[a] : DONG_TAC[a].khung);
/** Dải của một thẻ và danh sách động tác đi kèm. */
export function dai8(ma, cu = false) {
  const { doan, le } = THE_8[ma];
  const w = S.W + 2 * le[0];
  const n = doan.reduce((t, [, a]) => t + soKhung(a, cu), 0);
  const out = new Surface(n * w, S.H + le[1] + le[2]).fill(NEN);
  let i = 0;
  for (const D of doan)
    for (let f = 0; f < soKhung(D[1], cu); f++) out.blit(khung8(D, f, le, cu), i++ * w, 0);
  const dong_tac = doan.map(([g, a, d]) => ({
    ten: `${GIOI[g]}, ${DONG_TAC[a].ten.toLowerCase()}, ${TEN[d]}`,
    khung: soKhung(a, cu),
    ms: cu ? MS_CU[a] : DONG_TAC[a].ms,
    lap: DONG_TAC[a].lap,
  }));
  return { out, dong_tac, co_goc: [w, out.h], so_khung: n };
}

export function writeTamHuong(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const [ma, t] of Object.entries(THE_8)) {
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    const [moi, cu] = [dai8(ma), dai8(ma, true)];
    const muc = ({ out, ...kem }, ten, chu_thich) => {
      fs.writeFileSync(path.join(dir, ma, ten), out.toPNG());
      return { anh: `${ma}/${ten}`, chu_thich, ...kem };
    };
    manifest.ma[ma] = {
      doi_tuong: t.doi_tuong,
      nhom: "NV",
      hien_tai: muc(cu, "hien-tai.png", "đang có: chỉ bốn hướng, đi chéo thì quay ngang"),
      phuong_an: [{ chu: "T", ten: "tám hướng", ...muc(moi, "T.png", t.chu_thich), ngay: NGAY }],
    };
  }
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}
/** Ảnh xem: mỗi hàng một đoạn, x3. */
export function writeAnh8(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const hang = Object.values(THE_8).map(({ doan, le }) => ({ doan, le }));
  const w = Math.max(
    ...hang.map(
      ({ doan, le }) => (S.W + 2 * le[0]) * Math.max(...doan.map(([, a]) => DONG_TAC[a].khung)),
    ),
  );
  const h = hang.reduce((t, { doan, le }) => t + doan.length * (S.H + le[1] + le[2]), 0);
  const to = new Surface(w, h).fill(NEN);
  let y = 0;
  for (const { doan, le } of hang)
    for (const D of doan) {
      for (let f = 0; f < DONG_TAC[D[1]].khung; f++)
        to.blit(khung8(D, f, le), f * (S.W + 2 * le[0]), y);
      y += S.H + le[1] + le[2];
    }
  fs.writeFileSync(path.join(dir, "NV-23-26-tam-huong.png"), to.scale(3).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
  writeTamHuong(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeAnh8(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
