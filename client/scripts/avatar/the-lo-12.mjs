// Thẻ TOC-65..68, MAT-63..66, PK-47..50, VK-52..55 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-12.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-12` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_12,
  KIEM_LO_12_MAU,
  MAT_LO_12,
  PHU_KIEN_12,
  PHU_KIEN_12_MAU,
  TOC_LO_12,
} from "./lo-12.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO12_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    65: "tóc dựng ngược thành một ngọn lửa uốn màu dây, lõi vàng",
    66: "búi tròn nằm giữa vòng vàng dựng đứng, đỉnh vòng nạm ngọc màu dây",
    67: "vòng hoa đội ngang trán, hoa màu dây xen hoa trắng, nhuỵ vàng",
    68: "tóc vấn thành chiếc nơ lớn trên đỉnh, nút thắt màu dây",
  },
  mat: {
    63: "râu quai nón phủ kín hàm, mày rậm",
    64: "mắt cong cười, lưỡi thè ra dưới miệng, hai má ửng",
    65: "miệng ngậm cành hồng, bông đỏ một bên má",
    66: "tia sét vàng đánh dọc qua một mắt, mắt ấy loé sáng",
  },
  pk: {
    47: "chuông vàng lớn sau lưng, hai đai đồng, miệng chuông vòng ra trước chân",
    48: "chín đuôi cáo trắng xoè sau lưng, chót đuôi cam",
    49: "hai cành đào mọc chếch sau lưng, hoa hồng nhuỵ vàng, cánh hoa rơi",
    50: "quả hồ lô lớn đeo chéo lưng, thắt dây đỏ, nút vàng",
  },
  vk: {
    52: "đuốc cán gỗ, chén vàng, ngọn lửa hai lớp",
    53: "xẻng hành giả cán dài, đầu vành trăng khuyết ngửa ra trước",
    54: "cờ trận đỏ viền vàng đuôi nheo, mũi giáo vàng",
    55: "gậy sao năm cánh nạm ngọc hồng, hai dải nơ",
  },
};
export function theLo12() {
  return [
    ...Object.entries(TOC_LO_12).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_12).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_12).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_12_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_12).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_12_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo12TuLam = (dir) => ghiThe(dir, theLo12(), LO12_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo12Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo12().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-12.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-12.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-12.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-12.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo12TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo12Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
