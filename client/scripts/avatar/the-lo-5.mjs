// Thẻ TOC-27..32, MAT-25..30, PK-15..18, VK-14..19 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-5.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-5` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_5,
  KIEM_LO_5_MAU,
  MAT_LO_5,
  PHU_KIEN_5,
  PHU_KIEN_5_MAU,
  TOC_LO_5,
} from "./lo-5.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO5_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    33: "đầu cạo nhẵn, chấm giới trên trán, chân tóc mờ sau gáy",
    34: "tóc hoang dài, dải buộc trán, ba lông chim giắt bên đầu",
    35: "khăn trùm đỉnh đầu viền trắng, nút thắt và hai đuôi khăn sau gáy",
    36: "lọn tóc cuộn hình rắn vươn cao, trâm vàng xuyên ngang, cài hoa",
    37: "tóc ngắn ngang cằm, nơ bướm lớn sau đầu",
    38: "nhiều bím nhỏ đeo hạt vàng, chuỗi trán có viên đỏ",
  },
  mat: {
    31: "con mắt thứ ba dựng giữa trán, viền vàng",
    32: "hoa trắng nhuỵ vàng dưới đuôi mắt, giọt trắng giữa mày, mắt to",
    33: "mặt nạ kim loại vàng che nửa dưới, có khe thở",
    34: "hai vạch sơn đỏ chéo mỗi má, một vạch ở cằm",
    35: "nốt ruồi dưới đuôi mắt, phấn đỏ khoé mắt, môi đỏ",
    36: "băng vải ngang sống mũi, miếng dán trên trán",
  },
  pk: {
    19: "mây cuộn quanh bàn chân, nhấp nhô theo nhịp",
    20: "hai lồng đèn đỏ lơ lửng, tua vàng",
    21: "mai rùa lớn sau lưng, vân lục giác, hai quai vai",
    22: "gùi tre đan đầy cỏ thuốc và hoa sau lưng",
  },
  vk: {
    20: "đao cán dài, lưỡi bản lớn bụng cong, khoen vàng",
    21: "ba mũi nhọn lam, thanh ngang vàng",
    22: "phất trần cán ngọc, chùm lông trắng buông cong",
    23: "rìu hai lưỡi bán nguyệt, mép sáng",
    24: "đàn tỳ bà bầu quả lê, dây vàng",
    25: "trượng trăng khuyết ôm viên ngọc lam",
  },
};
export function theLo5() {
  return [
    ...Object.entries(TOC_LO_5).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_5).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_5).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_5_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_5).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_5_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo5TuLam = (dir) => ghiThe(dir, theLo5(), LO5_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo5Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo5().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-5.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-5.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-5.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-5.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo5TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo5Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
