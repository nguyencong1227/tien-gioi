/* global console */
/**
 * Sinh ảnh xem trước của nút Nam / Nữ ở màn tạo nhân vật (#3985): `client/public/assets/bieu-tuong/gioi-tinh.png`, hai khung 40x52 (nam | nữ), nhìn thẳng, đứng yên.
 * Ghép bằng CHÍNH bộ ghép của game từ gói nhân vật bản 2, chưa mặc trang bị. Nam là ngoại hình khởi đầu (`defaultLook`); nữ thay tóc + mặt (`TIEU_BIEU`) vì hai giới khởi đầu CHUNG tóc 1 và
 * mặt 1, để nguyên thì hai nút gần như một hình. Mã thay phải là món khởi đầu (chọn được ngay ở bảng ngoại hình bên dưới nút; test canh). Tất định; `--check` chỉ so.
 *   npx tsx client/scripts/gioi-tinh/gen-gioi-tinh.ts [--check]
 */
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { defaultLook, GENDERS, type Gender, type Look } from "@tien-gioi/shared";
import { parseAnchors } from "../../src/gfx/avatar/anchors";
import { composeFrame, type RawImage } from "../../src/gfx/avatar/compose";
import { AVATAR_ART_L0, layerFilesOf, layerPalettesOf } from "../../src/gfx/avatar/look-assets";
import { parseV2Manifest } from "../../src/gfx/avatar/v2-pack";
import { previewSpec } from "../../src/look-preview";
// @ts-expect-error mô-đun .mjs của kịch bản không có tệp khai báo kiểu
import { decodePNG, Surface } from "../avatar/surface.mjs";

const GOI = fileURLToPath(
  new URL(`../../public/assets/avatar-v2/${AVATAR_ART_L0.size}/`, import.meta.url),
);
export const GIOI_TINH_PNG = fileURLToPath(
  new URL("../../public/assets/bieu-tuong/gioi-tinh.png", import.meta.url),
);

/** Ngoại hình tiêu biểu từng giới, đè lên `defaultLook`. */
export const TIEU_BIEU: Readonly<Record<Gender, Partial<Look>>> = {
  nam: {},
  nu: { hair: 11, face: 4 },
};

const json = (ten: string): unknown => JSON.parse(fs.readFileSync(GOI + ten, "utf8"));

export function dungGioiTinh(tieuBieu = TIEU_BIEU): Buffer {
  const goi = parseV2Manifest(json("manifest.json"), AVATAR_ART_L0);
  const doc = parseAnchors(json("anchors.json"));
  if (!goi || !doc.ok) throw new Error("gói nhân vật bản 2 hỏng");
  const neo = doc.anchors;
  const to = new Surface(neo.frame.w * GENDERS.length, neo.frame.h);
  GENDERS.forEach((g, i) => {
    const spec = previewSpec(g, { ...defaultLook(g), ...tieuBieu[g] });
    const lop: Record<string, RawImage> = {};
    for (const [ten, tep] of Object.entries(layerFilesOf(spec, goi.manifest)))
      lop[ten] = decodePNG(fs.readFileSync(GOI + tep)) as RawImage;
    const k = composeFrame(neo, lop, layerPalettesOf(spec, goi.manifest), "down", "idle", 0);
    if (!k) throw new Error(`không ghép được khung của '${g}'`);
    for (let y = 0; y < k.h; y++)
      to.data.set(k.data.subarray(y * k.w * 4, (y + 1) * k.w * 4), (y * to.w + i * k.w) * 4);
  });
  return to.toPNG() as Buffer;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const moi = dungGioiTinh();
  const khop = fs.existsSync(GIOI_TINH_PNG) && fs.readFileSync(GIOI_TINH_PNG).equals(moi);
  if (process.argv.includes("--check")) {
    if (!khop) {
      console.error("gioi-tinh.png LỆCH bản sinh lại (chạy gen-gioi-tinh.ts)");
      process.exit(1);
    }
  } else if (!khop) {
    fs.writeFileSync(GIOI_TINH_PNG, moi);
    console.log(`ghi gioi-tinh.png (${moi.length} byte)`);
  }
}
