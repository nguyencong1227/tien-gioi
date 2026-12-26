// Thẻ TOC-141..144, MAT-139..142, PK-123..126, VK-128..131 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-31.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-31` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_31,
  KIEM_LO_31_MAU,
  MAT_LO_31,
  PHU_KIEN_31,
  PHU_KIEN_31_MAU,
  TOC_LO_31,
} from "./lo-31.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO31_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    141: "lâu đài nhỏ ba tháp mái nhọn, cổng vòm",
    142: "quả bí ngô vàng chia múi, cuống cong, lá màu dây",
    143: "trái tim màu dây có đôi cánh trắng",
    144: "xửng tre hai tầng, ba bánh bao trắng",
  },
  mat: {
    139: "mặt nạ dâu tây đỏ, hạt vàng rải so le",
    140: "mặt nạ gà trống, mỏ vàng, yếm đỏ",
    141: "vệt sơn trắng ngang sống mũi, răng cưa đỏ dưới mắt",
    142: "mặt nạ mây đan, nan ngang dọc so le",
  },
  pk: {
    123: "hải cẩu con đội bóng bên chân",
    124: "ngỗng con quàng khăn lạch bạch bên chân",
    125: "chuột con chạy trong bánh xe vàng bên chân",
    126: "cá nóc bay cạnh đầu, phồng lên xẹp xuống",
  },
  vk: {
    128: "ngọn đuốc cán gỗ, lửa hai lớp",
    129: "cây mía chia đốt, ba lá xoè ở ngọn",
    130: "bút máy, khoen trắng, ngòi vàng xẻ rãnh",
    131: "ống viễn vọng ba đốt, khoen vàng, mặt kính",
  },
};
export function theLo31() {
  return [
    ...Object.entries(TOC_LO_31).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_31).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_31).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_31_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_31).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_31_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo31TuLam = (dir) => ghiThe(dir, theLo31(), LO31_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo31Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo31().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-31.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-31.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-31.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-31.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo31TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo31Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
