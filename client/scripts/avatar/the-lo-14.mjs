// Thẻ TOC-73..76, MAT-71..74, PK-55..58, VK-60..63 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-14.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-14` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_14,
  KIEM_LO_14_MAU,
  MAT_LO_14,
  PHU_KIEN_14,
  PHU_KIEN_14_MAU,
  TOC_LO_14,
} from "./lo-14.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO14_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    73: "búi tóc cài cây bút lông lớn: cán màu dây, cổ vàng, ngòi trắng chấm mực",
    74: "tia sét vàng dựng trên búi tóc, dây màu buộc chân",
    75: "bướm lớn màu dây xoè cánh đậu trên đỉnh đầu, đốm cánh trắng, tóc dài",
    76: "gà con vàng nằm trong ổ tóc trên đỉnh đầu",
  },
  mat: {
    71: "kính tròng đen cầu liền qua mũi, càng bạc, khoé môi nhếch",
    72: "má đỏ bừng có vạch chéo, giọt mồ hôi bên trán",
    73: "mặt hề: mũi đỏ tròn, miệng vẽ viền trắng, vệt son dọc mắt",
    74: "bong bóng kẹo hồng thổi phồng trước miệng",
  },
  pk: {
    55: "heo con hồng đi bên chân, đuôi xoắn, vòng cổ vàng",
    56: "hai thanh kiếm đeo chéo sau lưng, chuôi nhô trên vai, mũi ló dưới hông",
    57: "cá voi con bay cạnh đầu, phun nước theo nhịp",
    58: "nơ bướm lớn thắt sau lưng, hai dải lụa buông dài",
  },
  vk: {
    60: "mỏ neo sắt hai ngạnh, thanh ngang gần tay cầm",
    61: "cây xương rồng gai trắng, hai nhánh cong, bông hoa hồng ở ngọn",
    62: "đùi gà nướng cầm bằng khúc xương",
    63: "cây kéo lớn hai lưỡi xoè, chốt vàng",
  },
};
export function theLo14() {
  return [
    ...Object.entries(TOC_LO_14).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_14).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_14).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_14_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_14).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_14_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo14TuLam = (dir) => ghiThe(dir, theLo14(), LO14_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo14Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo14().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-14.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-14.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-14.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-14.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo14TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo14Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
