// Thẻ TOC-77..80, MAT-75..78, PK-59..62, VK-64..67 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-15.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-15` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_15,
  KIEM_LO_15_MAU,
  MAT_LO_15,
  PHU_KIEN_15,
  PHU_KIEN_15_MAU,
  TOC_LO_15,
} from "./lo-15.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO15_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    77: "cặp sừng trâu trắng cong vút chót vàng hai bên búi tóc",
    78: "ba thanh kiếm nhỏ dựng trên đai vàng thành mũ quan",
    79: "vương miện năm mũi băng tinh, nền vàng, tóc dài",
    80: "xiên bánh trôi ba viên cài chéo búi tóc",
  },
  mat: {
    75: "sửng sốt: mày nhướng cao, miệng tròn há to",
    76: "râu bạc phủ kín nửa dưới khuôn mặt, ria bạc vểnh",
    77: "hai dòng lệ chảy như thác từ mắt xuống cằm, miệng mếu",
    78: "đắp mặt nạ dưỡng da trắng kín mặt, chừa hai mắt và miệng",
  },
  pk: {
    59: "rồng con bay cạnh đầu, vỗ cánh theo nhịp",
    60: "vòng lửa cháy quanh chân, ngọn lửa cao thấp theo nhịp",
    61: "rương báu có chân chạy theo, nắp hé lộ vàng",
    62: "chùm ba bong bóng buộc dây sau vai",
  },
  vk: {
    64: "búa gỗ lớn đầu vuông hai đai sắt",
    65: "củ cà rốt lớn, chùm lá ở phía tay cầm",
    66: "trống bỏi mặt tròn, hai hạt gõ hai bên",
    67: "kẹo bông gòn cuộn trên que",
  },
};
export function theLo15() {
  return [
    ...Object.entries(TOC_LO_15).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_15).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_15).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_15_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_15).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_15_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo15TuLam = (dir) => ghiThe(dir, theLo15(), LO15_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo15Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo15().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-15.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-15.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-15.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-15.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo15TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo15Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
