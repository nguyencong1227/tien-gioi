// Thẻ TOC-125..128, MAT-123..126, PK-107..110, VK-112..115 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-27.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-27` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_27,
  KIEM_LO_27_MAU,
  MAT_LO_27,
  PHU_KIEN_27,
  PHU_KIEN_27_MAU,
  TOC_LO_27,
} from "./lo-27.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO27_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    125: "ly kem trắng trong vỏ bánh quế vàng, quả anh đào màu dây",
    126: "hải đăng khoang trắng xen màu dây, rọi sáng một bên",
    127: "đồng hồ báo thức hai chuông vàng, vỏ màu dây",
    128: "gà con vàng ngồi trong vỏ trứng trắng",
  },
  mat: {
    123: "khẩu trang trắng vẽ mũi hồng và miệng mèo xám",
    124: "hai má hồng tròn to như búp bê",
    125: "bịt mắt ngủ hồng, vẽ hai mí nhắm trắng",
    126: "mặt nạ phòng độc sẫm, hộp lọc viền vàng",
  },
  pk: {
    107: "gấu bông thắt yếm đỏ ngồi bên chân, vẫy tay",
    108: "quả cầu tuyết có cây thông, tuyết rơi, lơ lửng cạnh đầu",
    109: "chuông gió ba ống vàng, mảnh giấy đung đưa",
    110: "khủng long con xanh lá, gai lưng vàng, bên chân",
  },
  vk: {
    112: "thước kẻ vàng có vạch chia",
    113: "cây kéo hé lưỡi, tay cầm đỏ, chốt vàng",
    114: "kèn đồng loa loe, ba phím bấm",
    115: "cái muỗng bạc",
  },
};
export function theLo27() {
  return [
    ...Object.entries(TOC_LO_27).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_27).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_27).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_27_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_27).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_27_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo27TuLam = (dir) => ghiThe(dir, theLo27(), LO27_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo27Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo27().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-27.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-27.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-27.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-27.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo27TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo27Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
