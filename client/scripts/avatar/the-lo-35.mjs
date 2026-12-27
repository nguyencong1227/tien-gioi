// Thẻ TOC-157..160, MAT-155..158, PK-139..142, VK-144..147 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-35.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-35` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_35,
  KIEM_LO_35_MAU,
  MAT_LO_35,
  PHU_KIEN_35,
  PHU_KIEN_35_MAU,
  TOC_LO_35,
} from "./lo-35.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO35_NGAY = "2026-12-27";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    157: "đồng hồ cát đế vàng, kính trắng, cát màu dây",
    158: "đầu ngựa nhìn nghiêng màu dây, bờm vàng, mõm trắng",
    159: "sóc ôm hạt dẻ vàng, đuôi dày cuộn đặc màu dây",
    160: "đầu cừu lông trắng xoăn, mặt và tai màu dây",
  },
  mat: {
    155: "mặt nạ cánh cụt, trán sẫm, má trắng, mỏ vàng",
    156: "mặt nạ dưa hấu, ruột đỏ hạt sẫm, cùi trắng",
    157: "mặt nạ vịt vàng, mỏ đỏ bè ngang",
    158: "mặt nạ mèo mướp nâu, mắt vàng, ria trắng",
  },
  pk: {
    139: "hươu cao cổ con đốm nâu đi bên chân",
    140: "hà mã con mõm to đi bên chân",
    141: "bọ ngựa con gập càng đi bên chân",
    142: "chuồn chuồn bốn cánh trắng bay cạnh đầu",
  },
  vk: {
    144: "bông lúa mạch vàng, hạt so le, thon về chót",
    145: "muôi gỗ lòng tròn, cán có khoen đỏ",
    146: "quả ớt đỏ cong, cuống xanh, chót nhọn",
    147: "bồ công anh, chùm bông trắng tròn trên cọng xanh",
  },
};
export function theLo35() {
  return [
    ...Object.entries(TOC_LO_35).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_35).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_35).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_35_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_35).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_35_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo35TuLam = (dir) => ghiThe(dir, theLo35(), LO35_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo35Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo35().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-35.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-35.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-35.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-35.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo35TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo35Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
