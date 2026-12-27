// Thẻ TOC-49..52, MAT-47..50, PK-31..34, VK-36..39 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-8.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-8` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_8,
  KIEM_LO_8_MAU,
  MAT_LO_8,
  PHU_KIEN_8,
  PHU_KIEN_8_MAU,
  TOC_LO_8,
} from "./lo-8.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO8_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    49: "quan hoa sen ba cánh trắng chót màu nhọn trên đỉnh, đế vàng, tóc xoã",
    50: "một bím tết dài quấn quanh cổ rồi buông trước ngực",
    51: "búi cao tròn, hai trâm vàng chếch hai bên, bông ngọc rủ tua ngang má",
    52: "tóc xoã dài rắc sao trắng vàng thành dải, sao vàng cài thái dương",
  },
  mat: {
    47: "ngậm cọng cỏ vàng chéo khoé miệng, mắt lim dim",
    48: "lá bùa vàng dán giữa trán, vạch chu sa (không có chữ)",
    49: "dây vàng vắt ngang sống mũi, rủ hai giọt vàng ở má",
    50: "nửa mặt nạ cáo trắng úp một bên, nét viền đỏ",
  },
  pk: {
    31: "trận đồ sáng vòng quanh gấu áo, tám nút vàng xoay theo nhịp",
    32: "rùa nhỏ đi bên chân, mai có vân vàng, lưng cõng mầm cây",
    33: "bút lớn đeo chéo sau lưng, ngòi thấm mực, đuôi có tua",
    34: "đôi cánh băng, mỗi bên bốn mảnh tinh thể rời, vỗ theo nhịp",
  },
  vk: {
    36: "chày kim cương, hai gọng vàng cong khép quanh lõi trắng, khe tối",
    37: "ma kiếm bản sẫm, mép gai đỏ, một mạch đỏ gấp khúc dọc lưỡi",
    38: "như ý ngọc bích thân uốn, đầu mây ba thuỳ đính ngọc đỏ",
    39: "lưỡi chia dọc nửa trắng nửa đen uốn chữ S",
  },
};
export function theLo8() {
  return [
    ...Object.entries(TOC_LO_8).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_8).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_8).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_8_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_8).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_8_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo8TuLam = (dir) => ghiThe(dir, theLo8(), LO8_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo8Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo8().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-8.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-8.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-8.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-8.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo8TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo8Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
