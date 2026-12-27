// Thẻ TOC-57..60, MAT-55..58, PK-39..42, VK-44..47 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-10.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-10` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_10,
  KIEM_LO_10_MAU,
  MAT_LO_10,
  PHU_KIEN_10,
  PHU_KIEN_10_MAU,
  TOC_LO_10,
} from "./lo-10.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO10_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    57: "búi dựng thành trụ quấn dây, khoen vàng, chỏm tóc xoè như chổi",
    58: "tóc dài xoã, nửa đuôi nhuộm màu dây, mép lởm chởm như bút thấm mực",
    59: "hai búi thấp sau tai bọc túi vải màu, miệng thắt vàng, tua buông",
    60: "búi tóc hình trái tim trên đỉnh đầu, đai vàng, hai dải lụa sau gáy",
  },
  mat: {
    55: "mắt lim dim, quầng thâm vòng dưới mắt, miệng ngáp",
    56: "mặt nạ dạ hội đỏ viền vàng che quanh hai mắt, ngọc trắng giữa trán",
    57: "một mắt nháy cong, sao vàng cạnh đuôi mắt, má hồng",
    58: "mày đóng sương trắng, mũi và má đỏ vì lạnh, hơi thở trắng",
  },
  pk: {
    39: "đài sen hồng nở quanh chân, cánh trước che mũi giày",
    40: "đuôi công xoè quạt lớn sau lưng, mỗi lông một mắt công, rung nhẹ",
    41: "gấu trúc con ngồi gặm trúc bên chân, gật đầu theo nhịp",
    42: "sứa sáng lơ lửng bên vai, tua uốn theo nhịp",
  },
  vk: {
    44: "xiên kẹo hồ lô, ba quả đỏ bọc đường nối nhau",
    45: "quạt lá chuối, gân giữa vàng, mép lá xẻ",
    46: "bảo tháp đỏ hai tầng, mái vàng, chóp nhọn",
    47: "cuốc hái thuốc, cán gỗ quấn vải, lưỡi thép nằm ngang một bên",
  },
};
export function theLo10() {
  return [
    ...Object.entries(TOC_LO_10).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_10).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_10).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_10_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_10).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_10_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo10TuLam = (dir) => ghiThe(dir, theLo10(), LO10_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo10Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo10().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-10.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-10.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-10.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-10.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo10TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo10Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
