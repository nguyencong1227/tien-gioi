// Thẻ TOC-181..184, MAT-179..182, PK-163..166, VK-168..171 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-41.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-41` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_41,
  KIEM_LO_41_MAU,
  MAT_LO_41,
  PHU_KIEN_41,
  PHU_KIEN_41_MAU,
  TOC_LO_41,
} from "./lo-41.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO41_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    181: "đầu tàu hoả màu dây nhả khói trắng",
    182: "bể kính tròn nước màu dây, cá vàng bơi trong",
    183: "đầu sư tử bờm vàng, vòng mặt màu dây",
    184: "ong mật sọc vàng, cánh trắng, má màu dây",
  },
  mat: {
    179: "mặt nạ cây nấm, mũ đỏ đốm trắng",
    180: "mặt nạ ổ khoá vàng, lỗ khoá sẫm",
    181: "mặt nạ hoa cúc trắng nhuỵ vàng",
    182: "mặt nạ cá mập, miệng đỏ răng trắng",
  },
  pk: {
    163: "sói con đuôi xù đi bên chân",
    164: "dê con sừng vàng có râu đi bên chân",
    165: "moóc con ngà trắng trườn bên chân",
    166: "cá chuồn vỗ vây cánh cạnh đầu",
  },
  vk: {
    168: "que múc mật khía rãnh",
    169: "đàn sáu dây thùng gỗ",
    170: "bóng đèn đui ren, dây tóc sẫm",
    171: "ván lướt sóng sọc trắng, vạch cam",
  },
};
export function theLo41() {
  return [
    ...Object.entries(TOC_LO_41).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_41).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_41).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_41_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_41).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_41_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo41TuLam = (dir) => ghiThe(dir, theLo41(), LO41_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo41Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo41().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-41.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-41.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-41.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-41.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo41TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo41Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
