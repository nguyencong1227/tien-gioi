// Thẻ TOC-53..56, MAT-51..54, PK-35..38, VK-40..43 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-9.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-9` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_9,
  KIEM_LO_9_MAU,
  MAT_LO_9,
  PHU_KIEN_9,
  PHU_KIEN_9_MAU,
  TOC_LO_9,
} from "./lo-9.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO9_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    53: "búi gọn, thanh kiếm nhỏ cài chếch qua búi, chắn vàng, tóc xoã",
    54: "đuôi tóc cao thắt từng đốt tròn như chuỗi châu, khoen vàng ở mỗi khấc",
    55: "tóc dài, hai nhánh san hô mọc hai bên đỉnh đầu, gốc đính vàng",
    56: "búi ngang như thỏi vàng, hai đầu vểnh nhẹ, đai vàng, hoa đỏ cài bên",
  },
  mat: {
    51: "một mắt kính gọng vàng, dây mảnh rủ xuống má",
    52: "vết nứt hàn vàng như đồ sứ chạy từ trán xuống má",
    53: "mắt to, vệt than ở chóp mũi, má và trán sau một mẻ đan nổ",
    54: "ba cánh hoa hồng đậu ở trán và hai má",
  },
  pk: {
    35: "thỏ trắng tai dài đi bên chân, cổ đeo chuông vàng, nhún theo nhịp",
    36: "thái cực đồ lớn dựng sau lưng, vành vàng, xoay nhẹ theo nhịp",
    37: "dải lụa vòng cung quanh đầu, hai đuôi uốn sóng buông hai bên",
    38: "lò luyện đan nhỏ lơ lửng bên vai, lửa trong lò, khói cuộn",
  },
  vk: {
    40: "bàn tính khung sắt, hạt châu xếp hàng, thanh ngang giữa",
    41: "thương cán gỗ, chùm tua đỏ dưới mũi thép",
    42: "cá chép trắng đốm cam, đầu ở tay cầm, đuôi chẻ ở mũi",
    43: "khoan nón nhọn, rãnh xoắn chạy quanh, đế vàng",
  },
};
export function theLo9() {
  return [
    ...Object.entries(TOC_LO_9).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_9).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_9).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_9_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_9).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_9_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo9TuLam = (dir) => ghiThe(dir, theLo9(), LO9_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo9Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo9().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-9.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-9.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-9.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-9.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo9TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo9Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
