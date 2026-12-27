// Thẻ TOC-73..76, MAT-71..74, PK-55..58, VK-60..63 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-14.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-14` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import { PHU_KIEN_14, PHU_KIEN_14_MAU, TOC_LO_14 } from "./lo-14.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { vong } from "./the-lo-2.mjs";

export const LO14_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    73: "búi tóc cài cây bút lông lớn: cán màu dây, cổ vàng, ngòi trắng chấm mực",
    74: "tia sét vàng dựng trên búi tóc, dây màu buộc chân",
    75: "bướm lớn màu dây xoè cánh đậu trên đỉnh đầu, đốm cánh trắng, tóc dài",
  },
  pk: {
    55: "heo con hồng đi bên chân, đuôi xoắn, vòng cổ vàng",
    56: "hai thanh kiếm đeo chéo sau lưng, chuôi nhô trên vai, mũi ló dưới hông",
    57: "cá voi con bay cạnh đầu, phun nước theo nhịp",
    58: "nơ bướm lớn thắt sau lưng, hai dải lụa buông dài",
  },
};
export function theLo14() {
  return [
    ...Object.entries(TOC_LO_14).map(([m, d]) => ({
      ma: `TOC-${m}`,
      doi_tuong: `Kiểu tóc ${d.ten} (${CHO[d.cho]})`,
      // khai `toc` sau cùng nên hướng lên vẫn dùng đúng kiểu này
      khung: quay({ toc: Number(m) }, [
        [d.cho, "down", "idle", 4],
        [d.cho, "right", "walk", 6],
        [d.cho, "up", "walk", 6],
      ]),
      chu_thich: `${TA.toc[m]}. Khung 40x52: đứng 4, đi phải 6, đi lên 6; màu tóc và dây đổi theo người chơi`,
    })),
    ...Object.entries(PHU_KIEN_14).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_14_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
  ];
}
export const writeLo14TuLam = (dir) => ghiThe(dir, theLo14(), LO14_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo14Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo14().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-14.png", "TOC", [0, 5, 10]);
  ghi("PK-phu-kien-14.png", "PK", [0, 5, 10, 16]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo14TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo14Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
