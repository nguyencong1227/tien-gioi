// Thẻ TOC-09..14 (kiểu tóc) và MAT-07..12 (khuôn mặt) ở trang duyệt, trên nhân vật lớp khung 40x52 (QUYET_DINH_M3 mục 96.4, #2003).
// `node client/scripts/avatar/the-dau.mjs [thư mục tu-lam] [thư mục ảnh xem]`. Tờ lớp cho bộ ghép do `gen-avatar.mjs --dau` sinh.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MAT_MOI, TOC_MOI } from "./dau-moi.mjs";
import { SIZES } from "./rig.mjs";
import { Surface } from "./surface.mjs";

export const DAU_NGAY = "2026-12-25";
const NEN = 0x6f8f5a;
const S = SIZES.S;
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const khac = (g) => (g === "nam" ? "nu" : "nam");

/** Tóc: đứng xuống 4, đi phải 6, đi lên 6. */
const KHUNG_TOC = [
  ["down", "idle", 4],
  ["right", "walk", 6],
  ["up", "walk", 6],
];
/** Dải tóc: 16 khung của giới mà kiểu tóc nhắm tới. */
export function daiToc(ma) {
  const g = TOC_MOI[ma].cho === "nu" ? "nu" : "nam";
  return KHUNG_TOC.flatMap(([d, a, n]) =>
    Array.from({ length: n }, (_, f) => composeFrame(S, { ...LOOKS[g], toc: Number(ma) }, d, a, f)),
  );
}
/**
 * Dải mặt: phần ĐẦU cắt 24x26 (điểm 1:1, trang duyệt phóng lên) để thấy mắt / miệng: thẳng, ngang, nhắm mắt ở giới chính rồi giới kia
 * (mặt khai riêng một giới thì chỉ giới đó, thêm kiểu tóc xoã).
 */
export const O_MAT = [24, 26];
export function daiMat(ma) {
  const D = MAT_MOI[ma];
  const g = D.cho === "nu" ? "nu" : "nam";
  const nguoi = D.cho === "chung" ? [[g, 1], [khac(g), 2]] : [[g, 1], [g, 2]]; // prettier-ignore
  return nguoi.flatMap(([gt, toc]) =>
    [
      ["down", 0],
      ["right", 0],
      ["down", 1],
    ].map(([d, nham]) => {
      const look = { ...LOOKS[gt], toc, mat: Number(ma) };
      const im = composeFrame(S, look, d, nham ? "meditate" : "idle", 0);
      const o = new Surface(...O_MAT);
      const y0 = dinhDau(im);
      for (let y = 0; y < o.h; y++)
        for (let x = 0; x < o.w; x++)
          if (im.alpha(x + 8, y + y0)) o.set(x, y, im.rgb(x + 8, y + y0));
      return o;
    }),
  );
}
/** Hàng đầu tiên có hình, chừa một hàng trống. */
function dinhDau(im) {
  for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (im.alpha(x, y)) return y - 1;
  return 0;
}
const ghep = (kh) => {
  const dai = new Surface(kh.length * kh[0].w, kh[0].h).fill(NEN);
  kh.forEach((k, i) => dai.blit(k, i * kh[0].w, 0));
  return dai;
};

const CHO = { nam: "nam", nu: "nữ", chung: "nam và nữ" };
const TA = {
  toc: {
    9: "hai búi tròn hai bên đỉnh đầu buộc dải lụa ngắn, mái thưa, tóc chấm vai",
    10: "rẽ ngôi giữa, hai bím tết dày buông trước vai, đuôi bím buộc dây màu áo",
    11: "hai vòng tóc rỗng trên đỉnh đầu, hoa đỏ nhuỵ vàng cài lệch, tóc dài quá lưng",
    12: "tóc ngắn trên gáy, các lọn chĩa quanh đỉnh đầu, mái thưa",
    13: "búi nhỏ buộc dây, phần còn lại xoã quá vai, tóc mai dài, một lọn rơi trước trán",
    14: "dải vải ngang trán đính ngọc vàng, hai đuôi dải bay sau gáy, tóc vuốt ngược",
  },
  mat: {
    7: "mắt cong như trăng khuyết, má ửng, miệng cười hé",
    8: "mày xếch, đuôi mắt sắc, hai vệt văn đỏ sẫm móc dưới mắt chảy xuống má",
    9: "mắt to thêm một hàng có đốm sáng, mày ngắn, má ửng, miệng nhỏ",
    10: "hoa điền đỏ giữa mày, đuôi mi cong, môi son đỏ, nốt ruồi dưới mắt",
    11: "ria mép rủ hai bên và chòm râu cằm, mày rậm vừa",
    12: "mày rậm hai hàng, miệng cười rộng lộ răng",
  },
};
/** Mọi thẻ của lô: mã trang duyệt, tên, dải khung, cỡ một khung. */
export function theDau() {
  const so = (m) => String(m).padStart(2, "0");
  return [
    ...Object.entries(TOC_MOI).map(([m, d]) => ({
      ma: `TOC-${so(m)}`,
      doi_tuong: `Kiểu tóc ${d.ten} (${CHO[d.cho]})`,
      khung: daiToc(m),
      chu_thich: `${TA.toc[m]}. Khung 40x52: đứng 4, đi phải 6, đi lên 6; màu tóc và dây đổi theo người chơi`,
    })),
    ...Object.entries(MAT_MOI).map(([m, d]) => ({
      ma: `MAT-${so(m)}`,
      doi_tuong: `Khuôn mặt ${d.ten} (${CHO[d.cho]})`,
      khung: daiMat(m),
      chu_thich: `${TA.mat[m]}. Cắt phần đầu 24x26: nhìn thẳng, ngang, nhắm mắt, với hai kiểu tóc`,
    })),
  ];
}

/** Hài nhân theo mẫu HM đã duyệt (mục 115 điểm 3): thẻ kèm bản trước (`hien-tai.png`, ảnh TĨNH cùng dải khung, không sinh lại) để so trước | sau. */
const HAI_TRUOC = "bản trước bị trả về: ống chân trơ ra, hai bàn chân chập nhau, chưa có góc chéo";
const HAI_CU = /^HAI-(0[4-9]|1\d)$/;
/**
 * Món đã được tick T rồi mới vẽ lại theo góp ý: `T.png` là ảnh TĨNH của bản đã duyệt (không sinh lại), bản mới (mã vẽ `<mã>u` ở bảng `*_U`) vào phương án U; mã trần vẫn vẽ bản đã duyệt nên gói game và gói 8 hướng sinh lại được.
 * Trang duyệt so theo NGÀY nên sửa đè T trong cùng ngày thì vẫn hiện "đã duyệt", người dùng không được hỏi lại. Giá trị: chú thích của bản T.
 */
export const VE_LAI_SAU_DUYET = {
  "MU-18":
    "đầu hổ tai tròn, vằn trán, răng nanh trên trán, vạt vằn che gáy. Khung 40x52: đứng 4, đi phải 6, đi xuống 6, đi lên 6",
  "TOC-42":
    "tóc búi xoè như quạt sau đỉnh đầu, nan vàng, mép ngọc. Khung 40x52: đứng 4, đi phải 6, đi lên 6; màu tóc và dây đổi theo người chơi",
  "VK-30":
    "mâu lưỡi lượn ba khúc như rắn trườn, sống trắng. Khung 40x52: đứng 4, chém phải 5, quét ngang 4, giơ tay niệm 4",
};
/** Mã vẽ mà thẻ `ma` dùng: món đang chờ tick lại thì vẽ bản U (`42u`...), mã trần luôn là bản đã duyệt. */
export const maVe = (the, m) => (the in VE_LAI_SAU_DUYET ? `${m}u` : m);
/** Tên ảnh của thẻ mà mã sinh ra. */
export const anhSinh = (ma) => (ma in VE_LAI_SAU_DUYET ? "U.png" : "T.png");
/** Ghi các thẻ `{ ma, doi_tuong, khung, chu_thich }` vào thư mục trang duyệt, giữ nguyên mọi mã khác của manifest. */
export function ghiThe(dir, ds, ngay) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const t of ds) {
    fs.mkdirSync(path.join(dir, t.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, t.ma, anhSinh(t.ma)), ghep(t.khung).toPNG());
    const chung = {
      co_goc: [t.khung[0].w, t.khung[0].h],
      so_khung: t.khung.length,
      ...(t.dong_tac && { dong_tac: t.dong_tac }),
      ngay: t.ngay ?? ngay,
    };
    const T = {
      chu: "T",
      ten: HAI_CU.test(t.ma) ? "theo mẫu HM" : "tự làm v1",
      anh: `${t.ma}/T.png`,
    };
    const cu = VE_LAI_SAU_DUYET[t.ma];
    const U = { chu: "U", ten: "vẽ lại theo góp ý", anh: `${t.ma}/U.png` };
    manifest.ma[t.ma] = {
      doi_tuong: t.doi_tuong,
      nhom: "NV",
      ...(HAI_CU.test(t.ma) && {
        hien_tai: { anh: `${t.ma}/hien-tai.png`, chu_thich: HAI_TRUOC },
      }),
      phuong_an: cu
        ? [
            { ...T, chu_thich: cu, ...chung },
            { ...U, chu_thich: t.chu_thich, ...chung },
          ]
        : [{ ...T, chu_thich: t.chu_thich, ...chung }],
    };
  }
  // `co_goc` viết trên một dòng như Prettier
  fs.writeFileSync(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}
export const writeDauTuLam = (dir) => ghiThe(dir, theDau(), DAU_NGAY);

/** Tờ xem: tóc x4 (đứng, đi phải, đi lên, quay trái), mặt x8. */
export function writeDauAnh(dir) {
  const toc = Object.entries(TOC_MOI);
  const to = new Surface(8 * S.W, 3 * S.H).fill(NEN);
  toc.forEach(([m, d], i) => {
    const look = { ...LOOKS[d.cho === "nu" ? "nu" : "nam"], toc: Number(m) };
    ["down", "right", "up", "left"].forEach((h, j) =>
      to.blit(
        composeFrame(S, look, h, "walk", j),
        ((i % 2) * 4 + j) * S.W,
        Math.floor(i / 2) * S.H,
      ),
    );
  });
  const mat = Object.keys(MAT_MOI);
  const tm = new Surface(12 * O_MAT[0], 3 * O_MAT[1]).fill(NEN);
  mat.forEach((m, i) =>
    daiMat(m).forEach((k, j) =>
      tm.blit(k, ((i % 2) * 6 + j) * O_MAT[0], Math.floor(i / 2) * O_MAT[1]),
    ),
  );
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "TOC-kieu-toc.png"), to.scale(4).toPNG());
  fs.writeFileSync(path.join(dir, "MAT-khuon-mat.png"), tm.scale(6).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeDauTuLam(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeDauAnh(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
