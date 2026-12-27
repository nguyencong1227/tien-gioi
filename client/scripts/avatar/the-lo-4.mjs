// Thẻ TOC-27..32, MAT-25..30, PK-15..18, VK-14..19 ở trang duyệt (QUYET_DINH_M3 mục 100.3, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-4.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-4` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_4,
  KIEM_LO_4_MAU,
  MAT_LO_4,
  PHU_KIEN_4,
  PHU_KIEN_4_MAU,
  TOC_LO_4,
} from "./lo-4.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO4_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    27: "hai bên cạo sát, sống tóc dựng cao giữa đầu, đuôi tết nhỏ sau gáy",
    28: "tóc dài xoã, hai bím nhỏ trước tai đeo khoen đồng",
    29: "tóc ngắn xoăn từng lọn tròn",
    30: "ba vòng tóc dựng xoè trên đỉnh, chân cài hoa và trâm vàng",
    31: "hai vòng tóc bên tai buộc nơ, tua lụa buông",
    32: "bím tết quấn đỉnh đầu cài hoa trắng, tóc gợn dài",
  },
  mat: {
    25: "ấn sen vàng giữa mày, nhũ vàng dưới mắt, má ửng",
    26: "mặt vẽ tuồng: má trắng, vệt đỏ xếch qua đuôi mắt",
    27: "kính tròn gọng vàng",
    28: "khăn đỏ xếp nếp che từ sống mũi xuống cằm",
    29: "má và mũi đỏ vì rượu, mắt lim dim, cười ngà ngà",
    30: "mắt to, ria mèo hai bên, chóp mũi hồng, miệng mèo",
  },
  pk: {
    15: "dù giấy xoè sau vai, nan trắng, hai vòng hoa văn",
    16: "ba cánh bướm sáng bay quanh người, cánh khép mở",
    17: "hộp kiếm gỗ sơn sau lưng, ba chuôi nhô trên vai, đai chéo ngực",
    18: "chim nhỏ lam ức trắng đậu trên vai, đuôi dài",
  },
  vk: {
    14: "bút lớn cán đỏ, khoen vàng, ngòi lông chấm mực",
    15: "vòng lưỡi răng cưa vàng, tay nắm giữa lòng",
    16: "ô gập vải đỏ xếp nếp, đầu nhọn vàng",
    17: "roi hình rắn lục uốn khúc, mắt vàng",
    18: "chuỳ sắt đầu tròn, gai trắng",
    19: "liềm lớn lưỡi cong một bên, cán sẫm",
  },
};
export function theLo4() {
  return [
    ...Object.entries(TOC_LO_4).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_4).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_4).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 1, phuKien: m, phuKienMau: PHU_KIEN_4_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_4).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_4_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo4TuLam = (dir) => ghiThe(dir, theLo4(), LO4_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo4Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo4().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-4.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-4.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-4.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-4.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo4TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo4Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
