// Thẻ TOC-129..132, MAT-127..130, PK-111..114, VK-116..119 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-28.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-28` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_28,
  KIEM_LO_28_MAU,
  MAT_LO_28,
  PHU_KIEN_28,
  PHU_KIEN_28_MAU,
  TOC_LO_28,
} from "./lo-28.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO28_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    129: "xương rồng hai nhánh mập, chậu vàng",
    130: "quả dâu tây chỏm nhọn, hạt trắng, vòng lá vàng",
    131: "cú mèo mắt to đậu trên đầu, nhìn từ sau thấy lưng và cánh",
    132: "cây dừa tán xoè, thân vàng có đốt",
  },
  mat: {
    127: "vệt than đậm dưới mỗi mắt",
    128: "hai mày rậm nối liền một vệt",
    129: "vải sẫm trùm mặt, chừa khe mắt",
    130: "mặt nạ bí ngô vàng cam có cuống nâu, miệng răng cưa",
  },
  pk: {
    111: "ốc sên bò bên chân, mắt cuống thò thụt",
    112: "phong thư dán xi có đôi cánh vỗ, bay cạnh đầu",
    113: "máy bay giấy lượn cạnh đầu, có vệt gió",
    114: "ngựa gỗ bập bênh yên đỏ, bờm nâu, bên chân",
  },
  vk: {
    116: "chổi lông gà cán ngắn, lông nhiều lớp",
    117: "ô khép, múi xen màu, đai và mũi vàng",
    118: "xiên thịt nướng xen rau củ",
    119: "kính viễn vọng ba đốt, khoen vàng, tròng trắng",
  },
};
export function theLo28() {
  return [
    ...Object.entries(TOC_LO_28).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_28).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_28).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_28_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_28).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_28_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo28TuLam = (dir) => ghiThe(dir, theLo28(), LO28_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo28Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo28().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-28.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-28.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-28.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-28.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo28TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo28Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
