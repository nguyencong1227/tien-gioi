// Thẻ TOC-69..72, MAT-67..70, PK-51..54, VK-56..59 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-13.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-13` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import { MAT_LO_13, PHU_KIEN_13, PHU_KIEN_13_MAU, TOC_LO_13 } from "./lo-13.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO13_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    69: "hai nhánh gạc hươu vàng dựng hai bên đỉnh đầu, dây màu buộc ngang chân gạc",
    70: "búi thắt vòng vàng, cài cành trúc lá màu dây xoè lệch",
    71: "chim phượng vàng đậu trên búi tóc: đầu có mào, đuôi lông dài màu dây vểnh cao, tóc dài",
    72: "tóc vấn thành đôi tai thỏ dài, một tai gập, lòng tai màu dây",
  },
  mat: {
    67: "mặt nạ thép nửa dưới viền vàng vạt chéo từ sống mũi, khe thở ngang",
    68: "mắt lim dim, bong bóng ngủ phồng ở cánh mũi",
    69: "nửa mặt đánh phấn trắng có vệt sẫm dưới mắt, nửa kia để trần",
    70: "ấn kiếm son nhỏ giữa trán, chắn vàng, đuôi mắt kẻ son",
  },
  pk: {
    51: "sáu đồng tiền lỗ vuông bay vòng quanh người",
    52: "chó con lông vàng bụng trắng đi bên chân, đuôi cuộn, khăn cổ đỏ",
    53: "diều giấy hình én bay cạnh đầu, dây nối xuống tay",
    54: "đám mây nhỏ trôi cạnh đầu, mưa rơi theo nhịp",
  },
};
export function theLo13() {
  return [
    ...Object.entries(TOC_LO_13).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_13).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_13).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_13_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
  ];
}
export const writeLo13TuLam = (dir) => ghiThe(dir, theLo13(), LO13_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo13Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo13().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-13.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-13.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-13.png", "PK", [0, 5, 10, 16]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo13TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo13Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
