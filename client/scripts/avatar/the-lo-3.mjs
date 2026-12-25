// Thẻ TOC-21..26, MAT-19..24, PK-11..14, VK-08..13 ở trang duyệt (QUYET_DINH_M3 mục 100.3, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-3.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-3` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import { KIEM_LO_3, KIEM_LO_3_MAU, MAT_LO_3, TOC_LO_3 } from "./lo-3.mjs";
import { PHU_KIEN_3, PHU_KIEN_3_MAU } from "./phu-kien-3.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO3_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    21: "một bím tết to vắt vai và buông lưng, khoen vàng",
    22: "búi lệch một bên cài trâm chéo, mái dài rủ, đuôi tóc rối",
    23: "tóc vuốt ngược dựng lọn nhọn, gáy chấm vai",
    24: "búi lớn đổ lệch cài hoa đỏ, một lọn dài vắt vai",
    25: "búi hai tầng cao, trâm trăng khuyết bạc, tóc dài và hai dải lụa",
    26: "tóc bồng ngang vai uốn cụp, băng đô cài nơ",
  },
  mat: {
    19: "mày trắng dài rủ qua đuôi mắt, mắt lim dim, ria và râu bạc",
    20: "mày xuôi buồn, giọt lệ lăn trên má, má ửng",
    21: "một mắt vàng kim, mắt kia theo màu người chơi chọn, cười nhẹ",
    22: "mắt to, tàn nhang trên má, miệng cười hé lưỡi",
    23: "sẹo chữ thập trên má, râu lún phún, mày rậm",
    24: "mạng lụa trắng viền vàng che từ sống mũi xuống cằm, ấn đỏ giữa mày",
  },
  pk: {
    11: "bốn phi kiếm nhỏ xoè sau lưng, nhấp nhô theo nhịp",
    12: "vầng sáng vàng tròn sau đầu, tám hạt trắng",
    13: "sừng rồng vàng hai nhánh, đuôi rồng xanh có chùm lông chót",
    14: "cây đàn gỗ đeo chéo sau lưng, dây buộc vắt ngực",
  },
  vk: {
    8: "đốt trúc xanh, lá xếch hai bên",
    9: "xương sống rồng trắng có gai, lõi đỏ",
    10: "quạt giấy xoè, nan gỗ, vầng trăng vàng, viền xanh",
    11: "cành đào thân gỗ, hoa hồng nhuỵ vàng",
    12: "tia sét vàng gãy khúc, lõi trắng",
    13: "tiêu ngọc xanh khoen vàng, lỗ bấm, tua",
  },
};
export function theLo3() {
  return [
    ...Object.entries(TOC_LO_3).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_3).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_3).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 1, phuKien: m, phuKienMau: PHU_KIEN_3_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_3).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_3_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo3TuLam = (dir) => ghiThe(dir, theLo3(), LO3_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo3Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo3().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-3.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-3.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-3.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-3.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo3TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo3Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
