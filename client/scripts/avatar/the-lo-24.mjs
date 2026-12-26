// Thẻ TOC-113..116, MAT-111..114, PK-95..98, VK-100..103 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-24.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-24` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_24,
  KIEM_LO_24_MAU,
  MAT_LO_24,
  PHU_KIEN_24,
  PHU_KIEN_24_MAU,
  TOC_LO_24,
} from "./lo-24.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO24_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    113: "quả bom tròn đen, đai màu dây, ngòi đang cháy",
    114: "máy bay giấy trắng, nếp gấp màu dây",
    115: "miếng dưa hấu ruột màu dây, hạt đen, vỏ vàng",
    116: "ngôi nhà nhỏ mái màu dây, cửa sổ sáng đèn, ống khói",
  },
  mat: {
    111: "dấu môi son in trên một bên má",
    112: "hai ngôi sao vàng dán trên má",
    113: "mỏ vịt vàng dẹt, hai lỗ mũi",
    114: "ria bọt sữa trắng trên môi",
  },
  pk: {
    95: "heo con hồng lon ton bên chân",
    96: "đám mây nhỏ đổ mưa cạnh đầu",
    97: "vòng sao vàng và lam bay quanh hông",
    98: "ống tên da đeo chéo lưng, lông vũ đỏ trắng",
  },
  vk: {
    100: "miếng pizza chót nhọn, vành nướng nâu, lát xúc xích đỏ",
    101: "con ky gỗ trắng, hai vạch đỏ ở cổ",
    102: "đùi gà nướng, xương trắng phía tay",
    103: "cái xẻng thép, cán gỗ",
  },
};
export function theLo24() {
  return [
    ...Object.entries(TOC_LO_24).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_24).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_24).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_24_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_24).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_24_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo24TuLam = (dir) => ghiThe(dir, theLo24(), LO24_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo24Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo24().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-24.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-24.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-24.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-24.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo24TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo24Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
