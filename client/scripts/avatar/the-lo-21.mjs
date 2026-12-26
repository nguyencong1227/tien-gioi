// Thẻ TOC-101..104, MAT-99..102, PK-83..86, VK-88..91 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-21.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-21` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_21,
  KIEM_LO_21_MAU,
  MAT_LO_21,
  PHU_KIEN_21,
  PHU_KIEN_21_MAU,
  TOC_LO_21,
} from "./lo-21.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO21_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    101: "ếch màu dây ngồi trên đầu, mắt lồi, miệng rộng",
    102: "ngọn núi màu dây phủ tuyết trắng, một đỉnh phụ",
    103: "bánh kem hai tầng màu dây cắm ba ngọn nến",
    104: "quả táo lớn màu dây, cuống nâu, lá vàng",
  },
  mat: {
    99: "mũi heo hồng to giữa mặt, má ửng",
    100: "mặt gấu trúc: phấn trắng, hai quầng đen, mũi đen",
    101: "mặt nhợt nhạt, hai răng nanh trắng, vệt máu bên khoé miệng",
    102: "mặt nạ sứ trắng: mắt cười cong, má hồng, môi son",
  },
  pk: {
    83: "sóc con lông nâu ôm hạt dẻ, đuôi to cuộn cao, đi bên chân",
    84: "quyển sách bìa tím bay cạnh đầu, vỗ trang như cánh",
    85: "đứng trên lá sen lớn, có đoá sen hồng",
    86: "con ma trắng nhỏ má hồng lơ lửng cạnh đầu",
  },
  vk: {
    88: "ổ bánh mì dài có vết rạch chéo",
    89: "cây hành thân trắng lá xanh xoè",
    90: "trượng mặt trời tám tia",
    91: "trượng bông tuyết sáu cánh",
  },
};
export function theLo21() {
  return [
    ...Object.entries(TOC_LO_21).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_21).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_21).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_21_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_21).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_21_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo21TuLam = (dir) => ghiThe(dir, theLo21(), LO21_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo21Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo21().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-21.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-21.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-21.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-21.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo21TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo21Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
