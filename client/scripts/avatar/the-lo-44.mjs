// Thẻ TOC-193..196, MAT-191..194, PK-175..178, VK-180..183 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-44.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-44` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_44,
  KIEM_LO_44_MAU,
  MAT_LO_44,
  PHU_KIEN_44,
  PHU_KIEN_44_MAU,
  TOC_LO_44,
} from "./lo-44.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO44_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    193: "đầu gà trống trắng, mào đỏ, mỏ vàng",
    194: "đầu hà mã màu dây, mõm bè hai răng trắng",
    195: "hòm thư màu dây nhả phong thư trắng",
    196: "bình sữa sứ trắng gờ màu dây, mặt cười",
  },
  mat: {
    191: "mặt nạ đô vật đỏ viền trắng, dải vàng dọc trán",
    192: "mặt nạ khăn ca rô đỏ trắng",
    193: "mặt nạ sọc ngang thuỷ thủ, neo vàng trên trán",
    194: "mặt nạ cáo lửa má trắng mũi sẫm",
  },
  pk: {
    175: "rái cá ngậm cá đi bên chân",
    176: "gà tây xoè đuôi quạt đi bên chân",
    177: "linh dương con sừng dài đi bên chân",
    178: "cá đuối khép mở vây cạnh đầu",
  },
  vk: {
    180: "vỉ đập ruồi mặt đục lỗ",
    181: "dao rọc giấy lưỡi vát có vạch bẻ",
    182: "búa nhổ đinh đầu thép ngạnh cong",
    183: "cờ đích ca rô",
  },
};
export function theLo44() {
  return [
    ...Object.entries(TOC_LO_44).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_44).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_44).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_44_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_44).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_44_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo44TuLam = (dir) => ghiThe(dir, theLo44(), LO44_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo44Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo44().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-44.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-44.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-44.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-44.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo44TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo44Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
