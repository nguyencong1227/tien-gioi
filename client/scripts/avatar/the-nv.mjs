// Thẻ NV-03 (áo theo trang bị) và NV-04 (hoạt ảnh chém) ở trang duyệt, trên nhân vật lớp khung 40x52 (cỡ người dùng chốt ở NV-05 = U).
// Hai mã đã có trong `duyet.json` nên thẻ chỉ khai phương án. `node client/scripts/avatar/the-nv.mjs [thư mục tu-lam] [thư mục ảnh xem]`.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { AO_TB_MAU, hieuUngAo, MA_AO_TB } from "./ao-trang-bi.mjs";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { composeSlash, fxLe, fxLeY } from "./fx-slash.mjs";
import { ANIMS, SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";

export const NV_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const S = SIZES.S;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

/** Ngoại hình mẫu mặc áo `id`. */
export const matAo = (gioi, id) => {
  const [main, sub] = AO_TB_MAU[id].map(rampOf);
  return { ...LOOKS[gioi], outfit: id, main, sub };
};
/** Một khung người mặc áo trang bị, có lớp hiệu ứng nhẹ đè lên (`fx` = nhịp 0..3, bỏ trống thì không vẽ). */
export function khungAo(id, gioi, dir, anim, f, fx) {
  const out = composeFrame(S, matAo(gioi, id), dir, anim, f);
  return fx === undefined ? out : out.blit(hieuUngAo(S, id, fx), 0, 0);
}

/** Dải NV-03: mỗi áo 12 khung = nam đứng 4 (đủ một vòng hiệu ứng) + đi phải 6 + lưng 1 + nữ đứng 1. */
export const NV03_MOI_AO = 12;
export function daiAo() {
  const kh = [];
  for (const id of MA_AO_TB) {
    for (let f = 0; f < 4; f++) kh.push(khungAo(id, "nam", "down", "idle", f, f));
    for (let f = 0; f < 6; f++) kh.push(khungAo(id, "nam", "right", "walk", f, f % 4));
    kh.push(khungAo(id, "nam", "up", "idle", 0, 0), khungAo(id, "nu", "down", "idle", 0, 0));
  }
  const dai = new Surface(kh.length * S.W, S.H).fill(NEN);
  kh.forEach((k, i) => dai.blit(k, i * S.W, 0));
  return dai;
}

/** Dải NV-04: nam rồi nữ, mỗi giới chém xuống / phải / lên, mỗi hướng năm khung có vệt bám mũi kiếm. */
export const CHEM_HUONG = ["down", "right", "up"];
export function daiChem() {
  const w = S.W + 2 * fxLe(S);
  const n = 2 * CHEM_HUONG.length * ANIMS.slash;
  const dai = new Surface(n * w, S.H + 2 * fxLeY(S)).fill(NEN);
  let i = 0;
  for (const g of ["nam", "nu"])
    for (const d of CHEM_HUONG)
      for (let f = 0; f < ANIMS.slash; f++)
        dai.blit(composeSlash(S, LOOKS[g], d, f, rampOf(0x9fdcff)), i++ * w, 0);
  return dai;
}

export function writeNvTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const the = [
    [
      "NV-03",
      "áo theo tên trang bị",
      daiAo(),
      NV03_MOI_AO * MA_AO_TB.length,
      "khung 40x52: Thố Nhung (viền lông trắng, bông, nhung bay), Hắc Hổ (vằn vàng, nanh vai, vuốt loé), Xích Lân (vảy ngói, tàn lửa); mỗi áo: đứng 4, đi phải 6, lưng 1, nữ 1",
    ],
    [
      "NV-04",
      "chém năm khung, nhân vật lớp",
      daiChem(),
      2 * CHEM_HUONG.length * ANIMS.slash,
      "nhân vật lớp 40x52: nam rồi nữ, mỗi giới chém xuống, phải, lên; mỗi hướng 5 khung (thủ, giơ, bổ, đà, thu) kèm vệt kiếm bám mũi kiếm",
    ],
  ];
  for (const [ma, ten, dai, n, chu_thich] of the) {
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), dai.toPNG());
    manifest.ma[ma] = {
      phuong_an: [
        {
          chu: "T",
          ten,
          anh: `${ma}/T.png`,
          chu_thich,
          co_goc: [dai.w / n, dai.h],
          so_khung: n,
          ngay: NV_NGAY,
        },
      ],
    };
  }
  // `co_goc` viết trên một dòng như Prettier (cùng cách với `gen-avatar.mjs --tu-lam`)
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}

/** Tờ xem cho người review (x4 áo, x3 chém). */
export function writeNvAnh(dir) {
  const cat = (dai, n, hang) => {
    const w = dai.w / n;
    const cot = n / hang;
    const to = new Surface(cot * w, hang * dai.h);
    for (let i = 0; i < n; i++)
      for (let y = 0; y < dai.h; y++)
        for (let x = 0; x < w; x++)
          to.set((i % cot) * w + x, Math.floor(i / cot) * dai.h + y, dai.rgb(i * w + x, y));
    return to;
  };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "NV-03-ao-trang-bi.png"), cat(daiAo(), 36, 3).scale(4).toPNG());
  fs.writeFileSync(path.join(dir, "NV-04-chem.png"), cat(daiChem(), 30, 6).scale(3).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeNvTuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeNvAnh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
