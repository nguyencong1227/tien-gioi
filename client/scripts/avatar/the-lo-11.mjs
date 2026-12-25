// Thẻ TOC-61..64, MAT-59..62, PK-43..46, VK-48..51 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-11.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-11` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_11,
  KIEM_LO_11_MAU,
  MAT_LO_11,
  PHU_KIEN_11,
  PHU_KIEN_11_MAU,
  TOC_LO_11,
} from "./lo-11.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO11_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    61: "búi nhỏ đội quan vàng, hai lông trĩ dài vút lên rồi rủ cong hai bên",
    62: "búi hai bầu chồng nhau như quả hồ lô, dây màu thắt eo, cuống vàng",
    63: "tóc vấn thành hai tai mèo, lòng tai màu dây, chuông vàng ở chân tai",
    64: "quạt xếp xoè cài sau đầu, nan vàng viền sáng, tóc dài thả lưng",
  },
  mat: {
    59: "mặt vẽ vằn hổ: phấn vàng và vằn sẫm ở má, trán, chóp mũi hồng",
    60: "con ngươi có sao vàng, một ngôi sao nhỏ dưới đuôi mắt",
    61: "mày cau, hai má phồng đỏ, dấu giận bên trán",
    62: "miếng băng dán ngang mũi, vết xước trên má, miệng cười",
  },
  pk: {
    43: "sáu trống sấm nối vòng vàng sau lưng, mặt trống sáng lần lượt",
    44: "hai cá chép cam trắng bơi vòng quanh người trên dải nước",
    45: "cuộn thư mở ngang sau lưng, hai trục cuốn chìa hai bên",
    46: "sáu cánh tay vàng xoè sau lưng, cổ tay đeo vòng đỏ",
  },
  vk: {
    48: "chổi tre, đai buộc đỏ, chùm nan xoè",
    49: "chong chóng giấy bốn cánh hai màu, trục vàng",
    50: "mái chèo gỗ, chót bản sơn màu, vạch trắng",
    51: "chìa khoá vàng lớn, vòng cầm nạm ngọc, hai răng ở mũi",
  },
};
export function theLo11() {
  return [
    ...Object.entries(TOC_LO_11).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_11).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_11).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_11_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_11).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_11_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo11TuLam = (dir) => ghiThe(dir, theLo11(), LO11_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo11Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo11().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-11.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-11.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-11.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-11.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo11TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo11Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
