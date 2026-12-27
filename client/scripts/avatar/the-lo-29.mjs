// Thẻ TOC-133..136, MAT-131..134, PK-115..118, VK-120..123 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-29.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-29` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_29,
  KIEM_LO_29_MAU,
  MAT_LO_29,
  PHU_KIEN_29,
  PHU_KIEN_29_MAU,
  TOC_LO_29,
} from "./lo-29.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO29_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    133: "bông uất kim hương khép cánh, lá vàng",
    134: "đầu gấu trúc, nhìn từ sau chỉ thấy tai và gáy",
    135: "bóng đèn tròn sáng, dây tóc sẫm, đui xám",
    136: "bảo tháp ba tầng mái cong, chỏm vàng",
  },
  mat: {
    131: "mặt nạ thép, dải mắt đen có hai đèn vàng, lưới thở",
    132: "mặt nạ người tuyết, mũi cà rốt, miệng chấm than",
    133: "mặt nạ bàn cờ ô đen trắng",
    134: "mặt nạ quạ lông đen, mỏ vàng nhọn",
  },
  pk: {
    115: "cừu con lông xoăn cúi gặm cỏ bên chân",
    116: "người máy tí hon đầu hộp, ăng ten nháy, bên chân",
    117: "cá voi con phun nước, bay cạnh đầu",
    118: "hộp bất ngờ, chú hề lò xo bật lên thụt xuống, bên chân",
  },
  vk: {
    120: "chày cán bột trụ gỗ, hai tay cầm đỏ",
    121: "nhiệt kế ống trắng, cột và bầu đỏ, vạch chia",
    122: "cây lau nhà, chùm sợi trắng xoè",
    123: "chiếc thang gỗ hai thanh dọc, bậc ngang",
  },
};
export function theLo29() {
  return [
    ...Object.entries(TOC_LO_29).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_29).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_29).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_29_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_29).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_29_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo29TuLam = (dir) => ghiThe(dir, theLo29(), LO29_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo29Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo29().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-29.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-29.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-29.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-29.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo29TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo29Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
