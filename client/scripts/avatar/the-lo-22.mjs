// Thẻ TOC-105..108, MAT-103..106, PK-87..90, VK-92..95 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-22.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-22` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_22,
  KIEM_LO_22_MAU,
  MAT_LO_22,
  PHU_KIEN_22,
  PHU_KIEN_22_MAU,
  TOC_LO_22,
} from "./lo-22.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO22_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    105: "chồng ba quyển sách bìa màu dây và vàng, xếp lệch nhau",
    106: "bát mì màu dây cắm đôi đũa gỗ, sợi mì vàng",
    107: "vịt vàng bơi trên sóng màu dây, đầu quay cùng phía mặt",
    108: "quả dứa vàng khía ô, chỏm lá màu dây",
  },
  mat: {
    103: "ngậm ngang con cá bạc, đuôi vàng xoè một bên má",
    104: "mỗi má dán một đoá hoa đào nhuỵ vàng, giữa trán một đoá nhỏ",
    105: "ria mép dày, hai đầu vểnh cong lên má",
    106: "mặt cún: đốm nâu quanh một mắt, mõm trắng, mũi đen, thè lưỡi",
  },
  pk: {
    87: "nhím con lưng gai nâu, mặt kem, đi bên chân",
    88: "bong bóng nước chứa cá vàng, lơ lửng cạnh đầu",
    89: "bốn cây nấm đỏ chấm trắng mọc quanh chân, nhún theo nhịp",
    90: "đôi cánh kết bằng lá xanh, mỗi bên ba phiến, gân sáng",
  },
  vk: {
    92: "quả ớt đỏ cong, cuống xanh",
    93: "kem ốc quế hai viên hồng và trắng",
    94: "bàn chải răng khổng lồ, lông trắng một bên đầu",
    95: "lông công xanh, chót có mắt vàng lam",
  },
};
export function theLo22() {
  return [
    ...Object.entries(TOC_LO_22).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_22).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_22).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_22_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_22).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_22_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo22TuLam = (dir) => ghiThe(dir, theLo22(), LO22_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo22Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo22().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-22.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-22.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-22.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-22.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo22TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo22Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
