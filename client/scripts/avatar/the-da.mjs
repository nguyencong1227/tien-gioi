// Thẻ MDA-01..04 ở trang duyệt: bốn tông da mới (`Look.skin` 8..11, #2830; A quyết 8 -> 12), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-da.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Màu phải khớp cuối bảng `SKIN_TONES` của client (`the-da.test.ts` canh).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
import { SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";

export const DA_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const S = SIZES.S;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));

/** Tám tông đang dùng (chỉ để ảnh so sánh). */
export const DA_CU = [
  0xf0c39c, 0xf6d2b4, 0xfbe3cf, 0xe0a880, 0xc68a5e, 0xa06c48, 0x7a4e34, 0x5a3a28,
];
/** Bốn tông mới, chỉ số = 8 + thứ tự. */
export const DA_MOI = [
  { ten: "hồng đào", mau: 0xf4b5a2, ta: "da ửng hồng khoẻ khoắn, ấm hơn tông hồng nhạt" },
  { ten: "ô liu", mau: 0xcfae78, ta: "da ngả vàng xanh, giữa lúa chín và đồng nhạt" },
  { ten: "hàn ngọc", mau: 0xcfdde8, ta: "da trắng xanh lạnh như ngọc, hợp người tu băng" },
  { ten: "tử yên", mau: 0xb49cc6, ta: "da tím khói, hợp ma tu, yêu tu" },
];

const nguoi = (g, mau) => ({ ...LOOKS[g], skin: rampOf(mau), kiem: null });
/** Nam rồi nữ, mỗi giới đứng xuống 4 + đi phải 6. */
const khung = (mau) =>
  ["nam", "nu"].flatMap((g) =>
    [
      ["down", "idle", 4],
      ["right", "walk", 6],
    ].flatMap(([d, a, n]) =>
      Array.from({ length: n }, (_, f) => composeFrame(S, nguoi(g, mau), d, a, f)),
    ),
  );

export const theDa = () =>
  DA_MOI.map((d, i) => ({
    ma: `MDA-0${i + 1}`,
    doi_tuong: `Tông da ${d.ten} (nam và nữ)`,
    khung: khung(d.mau),
    chu_thich: `${d.ta}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6; đổi màu mặt, cổ, tay`,
  }));
export const writeDaTuLam = (dir) => ghiThe(dir, theDa(), DA_NGAY);

/** Ảnh xem x5: mười hai tông cạnh nhau, tám cũ rồi bốn mới; hàng nam, hàng nữ, hàng chém ngang. */
export function writeDaAnh(dir) {
  const ds = [...DA_CU, ...DA_MOI.map((d) => d.mau)];
  const to = new Surface(ds.length * S.W, 3 * S.H).fill(NEN);
  ds.forEach((c, i) =>
    [
      ["nam", "down", "idle", 0],
      ["nu", "down", "idle", 0],
      ["nam", "right", "slash", 2],
    ].forEach(([g, ...x], j) => to.blit(composeFrame(S, nguoi(g, c), ...x), i * S.W, j * S.H)),
  );
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "MDA-tong-da.png"), to.scale(4).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeDaTuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeDaAnh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
