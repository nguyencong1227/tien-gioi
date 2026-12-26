// Thẻ TOC-161..164, MAT-159..162, PK-143..146, VK-148..151 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-36.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-36` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_36,
  KIEM_LO_36_MAU,
  MAT_LO_36,
  PHU_KIEN_36,
  PHU_KIEN_36_MAU,
  TOC_LO_36,
} from "./lo-36.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO36_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    161: "hộp bắp rang sọc màu dây, bắp nở trắng vàng",
    162: "cúp vàng hai quai, sao và đế màu dây",
    163: "bánh mì kẹp rắc mè, lát cà màu dây",
    164: "đầu chuột tai tròn to màu dây, mõm trắng",
  },
  mat: {
    159: "mặt nạ trăng khuyết vàng trên trời đêm điểm sao",
    160: "mặt nạ đồng hồ, mặt số trắng vành vàng, kim sẫm",
    161: "mặt nạ bánh quy vàng nướng, hạt sô-cô-la sẫm",
    162: "mặt nạ chim đỏ, quanh mỏ sẫm, mỏ vàng",
  },
  pk: {
    143: "chồn hôi con đuôi xù viền trắng đi bên chân",
    144: "chuột túi có con trong túi đi bên chân",
    145: "thú mỏ vịt đuôi dẹt có vân đi bên chân",
    146: "đom đóm bay cạnh đầu, bụng sáng chớp",
  },
  vk: {
    148: "nĩa ăn khổng lồ ba răng, khoen màu phụ",
    149: "đàn nhị cần dài, hai trục vàng, bầu tròn mặt da trắng",
    150: "xiên nướng thịt xen rau, đầu que ló ra",
    151: "nến đỏ lớn, sáp trắng chảy, ngọn lửa vàng",
  },
};
export function theLo36() {
  return [
    ...Object.entries(TOC_LO_36).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_36).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_36).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_36_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_36).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_36_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo36TuLam = (dir) => ghiThe(dir, theLo36(), LO36_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo36Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo36().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-36.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-36.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-36.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-36.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo36TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo36Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
