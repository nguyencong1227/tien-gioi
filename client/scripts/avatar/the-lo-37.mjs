// Thẻ TOC-165..168, MAT-163..166, PK-147..150, VK-152..155 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-37.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-37` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_37,
  KIEM_LO_37_MAU,
  MAT_LO_37,
  PHU_KIEN_37,
  PHU_KIEN_37_MAU,
  TOC_LO_37,
} from "./lo-37.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO37_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    165: "khinh khí cầu sọc màu dây xen trắng, giỏ mây vàng",
    166: "đầu gấu tai tròn màu dây, mõm trắng",
    167: "chậu trắng trồng bông hoa màu dây nhuỵ vàng",
    168: "đầu heo tai cụp màu dây, mõm trắng bầu dục",
  },
  mat: {
    163: "mặt nạ âm dương nửa trắng nửa đỏ",
    164: "mặt nạ băng vải trắng quấn chéo, khe mắt tối",
    165: "mặt nạ lửa đỏ, lưỡi lửa vàng lõi trắng",
    166: "mặt nạ trái tim đỏ trên nền trắng",
  },
  pk: {
    147: "hồng hạc cổ cong đứng bên chân",
    148: "gấu trắng con quàng khăn đi bên chân",
    149: "lợn rừng con lưng sọc đi bên chân",
    150: "cú con vỗ cánh cạnh đầu",
  },
  vk: {
    152: "kim thêu khổng lồ, chỉ đỏ xỏ lỗ buông dọc thân",
    153: "lưỡi câu khổng lồ có ngạnh, khoen vàng",
    154: "cành trúc chia đốt, lá nhọn so le",
    155: "củ cải trắng còn chùm lá xanh",
  },
};
export function theLo37() {
  return [
    ...Object.entries(TOC_LO_37).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_37).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_37).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_37_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_37).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_37_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo37TuLam = (dir) => ghiThe(dir, theLo37(), LO37_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo37Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo37().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-37.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-37.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-37.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-37.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo37TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo37Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
