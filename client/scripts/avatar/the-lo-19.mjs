// Thẻ TOC-93..96, MAT-91..94, PK-75..78, VK-80..83 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-19.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-19` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_19,
  KIEM_LO_19_MAU,
  MAT_LO_19,
  PHU_KIEN_19,
  PHU_KIEN_19_MAU,
  TOC_LO_19,
} from "./lo-19.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO19_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    93: "thuyền buồm vàng, cánh buồm trắng và màu dây, đặt trên đỉnh đầu",
    94: "cây tùng màu dây phủ tuyết, sao vàng trên ngọn",
    95: "cá vàng đuôi xoè nhảy trên sóng màu dây",
    96: "hộp quà màu dây thắt nơ vàng",
  },
  mat: {
    91: "nhăn nhó: hai mắt nhắm tịt, miệng há, má đỏ",
    92: "khẩu trang vải xám lam, dấu X đỏ ở chỗ miệng",
    93: "kính lặn gọng vàng, mặt kính lam liền hai mắt",
    94: "rèm ngọc trai rủ từ chuỗi vàng, che nửa dưới mặt",
  },
  pk: {
    75: "cáo con lông cam, đuôi to chót trắng, đi bên chân",
    76: "bốn xúc tu tím uốn lượn sau lưng, giác hút hồng",
    77: "đèn trời giấy cam thắp lửa, trôi cạnh đầu",
    78: "hai bánh xe lửa lăn hai bên chân",
  },
  vk: {
    80: "quả chuối vàng cong",
    81: "càng cua đỏ khổng lồ hé mở",
    82: "bó hoa trắng, hồng, vàng gói giấy xanh",
    83: "trượng gắn đầu lâu trắng",
  },
};
export function theLo19() {
  return [
    ...Object.entries(TOC_LO_19).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_19).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_19).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_19_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_19).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_19_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo19TuLam = (dir) => ghiThe(dir, theLo19(), LO19_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo19Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo19().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-19.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-19.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-19.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-19.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo19TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo19Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
