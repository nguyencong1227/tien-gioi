// Thẻ TOC-97..100, MAT-95..98, PK-79..82, VK-84..87 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-20.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-20` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_20,
  KIEM_LO_20_MAU,
  MAT_LO_20,
  PHU_KIEN_20,
  PHU_KIEN_20_MAU,
  TOC_LO_20,
} from "./lo-20.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO20_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    97: "con cua màu dây giơ hai càng, mắt lồi",
    98: "rùa vàng cõng mai màu dây, đầu quay cùng phía mặt",
    99: "chiếc ô giấy màu dây xoè tròn, cán vàng",
    100: "vỏ sò màu dây hé mở, viên ngọc trai trắng ở giữa",
  },
  mat: {
    95: "kính một tròng đỏ, một tròng lam, gọng sẫm",
    96: "toát mồ hôi: giọt mồ hôi lớn bên thái dương, miệng méo",
    97: "cả mặt hoá đá xám, vết nứt từ trán xuống má",
    98: "khăn voan đỏ tân nương phủ mặt, viền tua vàng",
  },
  pk: {
    79: "hươu con lông nâu đốm trắng, gạc vàng, đi bên chân",
    80: "hai bánh răng đồng và thép ăn khớp, quay cạnh đầu",
    81: "tinh cầu lam có vành đai vàng, trôi cạnh đầu",
    82: "hoa nở dưới chân theo bước đi",
  },
  vk: {
    84: "bút chì khổng lồ thân vàng, đầu gọt gỗ, ngòi than",
    85: "gậy kẹo sọc đỏ trắng, đầu uốn móc",
    86: "trượng gắn trái tim hồng lớn",
    87: "cành san hô đỏ nhiều nhánh",
  },
};
export function theLo20() {
  return [
    ...Object.entries(TOC_LO_20).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_20).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_20).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_20_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_20).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_20_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo20TuLam = (dir) => ghiThe(dir, theLo20(), LO20_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo20Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo20().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-20.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-20.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-20.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-20.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo20TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo20Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
