// Thẻ TOC-153..156, MAT-151..154, PK-135..138, VK-140..143 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-34.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-34` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_34,
  KIEM_LO_34_MAU,
  MAT_LO_34,
  PHU_KIEN_34,
  PHU_KIEN_34_MAU,
  TOC_LO_34,
} from "./lo-34.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO34_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    153: "quả đào tiên màu dây, chót nhọn, hai lá vàng",
    154: "đầu rồng màu dây, sừng và râu vàng, răng trắng",
    155: "đèn lồng màu dây, nan và đai vàng",
    156: "đầu hổ vàng vằn sẫm, mõm trắng, tai màu dây",
  },
  mat: {
    151: "mặt nạ cá chép trắng, mảng đỏ, chấm mực",
    152: "mặt nạ gấu trúc đỏ, quầng mắt và mõm trắng",
    153: "mặt nạ mặt trời vàng, tia đỏ xoè ra mép",
    154: "mặt nạ báo vàng đốm sẫm, mõm trắng",
  },
  pk: {
    135: "tê giác con sừng trắng đi bên chân",
    136: "kỳ lân con sừng vàng, bờm lửa bên chân",
    137: "đà điểu con cổ dài đi bên chân",
    138: "phượng con đuôi vàng vỗ cánh bay cạnh đầu",
  },
  vk: {
    140: "kiếm gỗ đào dán lá bùa vàng chữ đỏ",
    141: "búp măng thuôn nhọn, bẹ xếp chữ V, chót xanh",
    142: "nỏ báng gỗ, cánh cong, mũi tên thép",
    143: "rìu đá cán gỗ, dây quấn chỗ nối",
  },
};
export function theLo34() {
  return [
    ...Object.entries(TOC_LO_34).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_34).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_34).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_34_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_34).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_34_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo34TuLam = (dir) => ghiThe(dir, theLo34(), LO34_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo34Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo34().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-34.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-34.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-34.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-34.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo34TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo34Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
