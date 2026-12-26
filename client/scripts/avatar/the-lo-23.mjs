// Thẻ TOC-109..112, MAT-107..110, PK-91..94, VK-96..99 ở trang duyệt (QUYET_DINH_M3 mục 100.4, #2830), trên nhân vật lớp khung 40x52.
// `node client/scripts/avatar/the-lo-23.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp do `gen-avatar.mjs --lo-23` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { LOOKS } from "./compose.mjs";
import {
  KIEM_LO_23,
  KIEM_LO_23_MAU,
  MAT_LO_23,
  PHU_KIEN_23,
  PHU_KIEN_23_MAU,
  TOC_LO_23,
} from "./lo-23.mjs";
import { Surface } from "./surface.mjs";
import { ghiThe } from "./the-dau.mjs";
import { quay } from "./the-do.mjs";
import { daiMat, vong } from "./the-lo-2.mjs";

export const LO23_NGAY = "2026-12-26";
const NEN = 0x6f8f5a;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    109: "cá voi màu dây phun nước, đầu quay cùng phía mặt",
    110: "viên xúc xắc trắng lớn, chấm sẫm và chấm màu dây",
    111: "cặp quả anh đào màu dây chung cuống, lá vàng",
    112: "bạch tuộc màu dây bám trên đầu, tua buông hai bên",
  },
  mat: {
    107: "mặt thỏ: mũi hồng, hai răng cửa, ria hai bên, má hồng",
    108: "mặt khỉ: lông nâu viền trán và hai má, miệng rộng cười",
    109: "cầu vồng hai dải hồng vàng vắt ngang má và mũi",
    110: "con rối gỗ: hàm rời có hai khe dọc xuống cằm, má tròn đỏ",
  },
  pk: {
    91: "voi con lam xám, tai lót hồng, đi bên chân",
    92: "ong mật sọc vàng đen bay cạnh đầu, vỗ cánh",
    93: "bốn cụm tinh thạch tím mọc quanh chân, nhún theo nhịp",
    94: "sáu chân nhện tím gập khớp sau lưng, vuốt đỏ",
  },
  vk: {
    96: "cờ lê thép, tay cầm bọc đỏ",
    97: "kẹo mút xoáy hồng trắng, thắt nơ xanh",
    98: "mũi khoan thép xoắn ốc, bệ vàng",
    99: "quả cà tím, tai lá xanh, vệt sáng dọc thân",
  },
};
export function theLo23() {
  return [
    ...Object.entries(TOC_LO_23).map(([m, d]) => ({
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
    ...Object.entries(MAT_LO_23).map(([m, d]) => ({
      ma: `MAT-${m}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m, d),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
    ...Object.entries(PHU_KIEN_23).map(([m, d]) => ({
      ma: `PK-${m}`,
      doi_tuong: `Phụ kiện ${d.ten} (nam và nữ)`,
      khung: ["nam", "nu"].flatMap((g) =>
        vong({ ...LOOKS[g], toc: g === "nu" ? 3 : 12, phuKien: m, phuKienMau: PHU_KIEN_23_MAU[m] }),
      ),
      chu_thich: `${TA.pk[m]}. Khung 40x52, nam rồi nữ: đứng 4, đi phải 6, đi lên 6`,
    })),
    ...Object.entries(KIEM_LO_23).map(([m, d]) => ({
      ma: `VK-${m.padStart(2, "0")}`,
      doi_tuong: `Ngoại hình vũ khí: ${d.ten} (nam và nữ)`,
      khung: quay({ kiem: m, kiemMau: KIEM_LO_23_MAU[m] }, [
        ["nam", "down", "idle", 4],
        ["nam", "right", "slash", 5],
        ["nu", "right", "cast_sweep", 4],
        ["nu", "down", "cast_raise", 4],
      ]),
      chu_thich: `${TA.vk[m]}. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4`,
    })),
  ];
}
export const writeLo23TuLam = (dir) => ghiThe(dir, theLo23(), LO23_NGAY);

/** Tờ xem x4: tóc (thẳng, ngang, sau), vũ khí (đứng, chém, quét, giơ tay). */
export function writeLo23Anh(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ghi = (ten, nhom, lay, x = 4) => {
    const ds = theLo23().filter((t) => t.ma.startsWith(nhom));
    const [w, h] = [ds[0].khung[0].w, ds[0].khung[0].h];
    const n = lay.length;
    const to = new Surface(2 * n * w, Math.ceil(ds.length / 2) * h).fill(NEN);
    ds.forEach((t, i) =>
      lay.forEach((k, j) => to.blit(t.khung[k], ((i % 2) * n + j) * w, Math.floor(i / 2) * h)),
    );
    fs.writeFileSync(path.join(dir, ten), to.scale(x).toPNG());
  };
  ghi("TOC-kieu-toc-23.png", "TOC", [0, 5, 10]);
  ghi("MAT-khuon-mat-23.png", "MAT", [0, 1, 2, 3], 6);
  ghi("PK-phu-kien-23.png", "PK", [0, 5, 10, 16]);
  ghi("VK-vu-khi-23.png", "VK", [0, 6, 10, 15]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLo23TuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeLo23Anh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
