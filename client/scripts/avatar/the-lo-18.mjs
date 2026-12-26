// Thẻ TOC-89..92, MAT-87..90, PK-71..74, VK-76..79 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-18.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-18` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_18,
  KIEM_LO_18_MAU,
  MAT_LO_18,
  PHU_KIEN_18,
  PHU_KIEN_18_MAU,
  TOC_LO_18,
} from "./lo-18.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO18_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    89: "chong chóng tre hai cánh màu dây cắm trên đỉnh đầu",
    90: "cây nến trắng cháy sáng trên đĩa vàng đặt giữa đỉnh đầu",
    91: "thiên nga trắng cổ cong bơi trên tóc, gợn nước màu dây",
    92: "chuông vàng lớn dưới chiếc nơ màu dây",
  },
  mat: {
    87: "mặt đỏ rực như gấc, mày rậm xếch",
    88: "cặp kính tròn loá trắng che kín hai mắt",
    89: "hai mắt bốc lửa vàng đỏ",
    90: "búp bê vải: mắt khuy áo, miệng khâu chỉ, má hồng",
  },
  pk: {
    71: "cừu con lông trắng xù, mặt nâu, đeo chuông, đi bên chân",
    72: "bốn cánh chuồn chuồn mỏng dài dang sau lưng",
    73: "đảo bay nhỏ có cây, mái đình và thác nước, trôi cạnh đầu",
    74: "đứng trên tấm thảm bay viền vàng, thảm gợn sóng",
  },
  vk: {
    76: "lồng đèn đỏ đai vàng gắn trên cán",
    77: "vợt lưới bắt bướm vành gỗ",
    78: "bộ xương cá trắng có đầu, xương dăm và đuôi",
    79: "que kem hồng phủ sô cô la",
  },
};
export function theLo18() {
  return [
    ...Object.entries(TOC_LO_18).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_18).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_18).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_18_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_18).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_18_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo18TuLam = (dir) => ghiThe(dir, theLo18(), LO18_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo18Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo18().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-18.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-18.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-18.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-18.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo18TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo18Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
