// Thẻ TOC-45..48, MAT-43..46, PK-27..30, VK-32..35 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-7.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-7` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_7,
  KIEM_LO_7_MAU,
  MAT_LO_7,
  PHU_KIEN_7,
  PHU_KIEN_7_MAU,
  TOC_LO_7,
} from "./lo-7.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO7_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    45: "tóc vuốt ngược, mỗi bên bốn lọn xếp tầng như lông cánh ưng chót vàng, đai trán vàng",
    46: "miện ván phẳng trên quan thấp, chuỗi ngọc rủ trước và sau",
    47: "hai búi ốc hình nón vươn chéo hai bên, quấn vòng vàng",
    48: "khăn sa trắng phủ từ đỉnh đầu xuống lưng, vòng vàng, gấu viền màu",
  },
  mat: {
    43: "bông tuyết trắng giữa trán, hạt sương dưới đuôi mắt",
    44: "bảy chấm sao vàng: cán gáo giữa trán, lòng gáo trên một má",
    45: "bướm đỏ thân vàng đậu giữa trán, má hồng vểnh như đuôi cánh",
    46: "dải lụa trắng quấn kín hai mắt, giữa thêu chấm vàng",
  },
  pk: {
    27: "chùm lông đuôi phượng rủ sau lưng, chót có mắt công",
    28: "bốn lá bùa giấy bay quanh người, vạch chu sa (không có chữ)",
    29: "hạc trắng mào đỏ đứng bên chân, cúi cổ theo nhịp",
    30: "vầng trăng khuyết ngửa dựng sau vai",
  },
  vk: {
    32: "trượng đầu đèn hoa sen, lửa vàng trong lòng hoa",
    33: "trọng kiếm bản rộng mũi vát, một rãnh vàng chạy giữa",
    34: "lưỡi hình lông phượng, sống vàng, chót xanh, một mép xẻ khía",
    35: "kích mũi giáo thẳng, một bên lưỡi trăng lớn mép bạc",
  },
};
export function theLo7() {
  return [
    ...Object.entries(TOC_LO_7).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_7).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_7).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_7_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_7).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_7_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo7TuLam = (dir) => ghiThe(dir, theLo7(), LO7_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo7Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo7().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-7.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-7.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-7.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-7.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo7TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo7Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
