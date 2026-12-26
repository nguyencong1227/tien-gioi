// Thẻ TOC-149..152, MAT-147..150, PK-131..134, VK-136..139 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-33.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-33` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_33,
  KIEM_LO_33_MAU,
  MAT_LO_33,
  PHU_KIEN_33,
  PHU_KIEN_33_MAU,
  TOC_LO_33,
} from "./lo-33.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO33_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    149: "quả địa cầu biển màu dây, đất liền vàng",
    150: "hoa hướng dương vàng nhuỵ sẫm, lá màu dây",
    151: "lều vải sọc màu dây, cửa sẫm, cờ vàng",
    152: "chồng bánh kếp vàng chảy sốt màu dây, miếng bơ trắng",
  },
  mat: {
    147: "mặt nạ bia bắn, vòng đỏ trắng đồng tâm",
    148: "mặt nạ trắng, ba lưỡi lửa đỏ lõi vàng bốc từ cằm lên",
    149: "mặt nạ bọ rùa đỏ chấm đen",
    150: "mặt nạ đầu lâu trắng, hốc mắt sẫm, hàm răng",
  },
  pk: {
    131: "ngựa con bờm sẫm đi bên chân",
    132: "cá sấu con há ngậm miệng bên chân",
    133: "gà trống mào đỏ đuôi cong bên chân",
    134: "bọ rùa xoè cánh bay cạnh đầu",
  },
  vk: {
    136: "mũi tên lớn đuôi lông đỏ, đầu thép",
    137: "cỏ nến bông nâu dài, cuống xanh, chót vàng",
    138: "thỏi son đỏ vát đầu, khoen vàng",
    139: "chuông lắc tay vàng cán gỗ, quả lắc thò ra",
  },
};
export function theLo33() {
  return [
    ...Object.entries(TOC_LO_33).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_33).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_33).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_33_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_33).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_33_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo33TuLam = (dir) => ghiThe(dir, theLo33(), LO33_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo33Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo33().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-33.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-33.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-33.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-33.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo33TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo33Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
