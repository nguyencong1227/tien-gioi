// Thẻ TOC-169..172, MAT-167..170, PK-151..154, VK-156..159 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-38.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-38` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_38,
  KIEM_LO_38_MAU,
  MAT_LO_38,
  PHU_KIEN_38,
  PHU_KIEN_38_MAU,
  TOC_LO_38,
} from "./lo-38.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO38_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    169: "ly trà sữa nắp vòm trắng, ống hút màu dây, trân châu sẫm",
    170: "đầu khỉ tai tròn màu dây, mặt trắng",
    171: "con sứa màu dây, tua trắng xen màu",
    172: "hộp sọ trắng hốc mắt sẫm, dây màu buộc dưới",
  },
  mat: {
    167: "mặt nạ chong chóng đỏ trắng, trục vàng",
    168: "mặt nạ thợ rèn bằng sắt, ô kính vàng",
    169: "mặt nạ khỉ lông sẫm, quầng mắt và mõm vàng nhạt",
    170: "mặt nạ cầu vồng, dải đỏ vàng xanh trắng cong vồng",
  },
  pk: {
    151: "sư tử con bờm nâu đi bên chân",
    152: "hải ly con đuôi dẹt đi bên chân",
    153: "tắc kè hoa đuôi cuộn đi bên chân",
    154: "chim ruồi vỗ cánh cạnh đầu",
  },
  vk: {
    156: "đôi đũa lớn, đầu cầm đỏ",
    157: "cây hành lá gốc trắng, lá xoè",
    158: "ấn ngọc núm vàng, mặt ấn đỏ",
    159: "súp lơ xanh cuống nhạt",
  },
};
export function theLo38() {
  return [
    ...Object.entries(TOC_LO_38).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_38).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_38).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_38_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_38).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_38_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo38TuLam = (dir) => ghiThe(dir, theLo38(), LO38_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo38Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo38().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-38.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-38.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-38.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-38.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo38TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo38Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
