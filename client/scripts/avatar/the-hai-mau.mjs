// Thẻ HM-01 (nam), HM-02 (nữ): MẪU hài làm lại ở trang duyệt (QUYET_DINH_M3 mục 108 điểm 5, #2986). Không ghi vào gói game.
// `node client/scripts/avatar/the-hai-mau.mjs [thư mục tu-lam] [thư mục ảnh xem]`
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, OUTFITS } from "./compose.mjs";
import { aoMau, DONG_TAC_MAU, HAI_MAU, khungMau, tuTheMau } from "./hai-mau.mjs";
import { tuThe } from "./dong-tac.mjs";
import { Surface } from "./surface.mjs";

const NEN = 0x6f8f5a;
const NGAY = "2026-12-25";
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const TEN = { nam: "nam, da nâu cổ vải ngà", nu: "nữ, lụa đỏ mận mũi thêu" };

/** Một khung: `cu` = hài 4 và áo như đang có, không thì theo mẫu mới; cùng động tác, cùng màu hài. */
export function veKhung(S, g, ao, d, a, f, cu) {
  const chung = { ...LOOKS[g], kiem: null, haiMau: HAI_MAU[g] };
  return cu
    ? composeFrame(S, { ...chung, outfit: ao, hai: 4 }, d, a, f, tuThe(a, f, d))
    : composeFrame(S, { ...chung, ao: aoMau(OUTFITS[ao]), hai: "mau" }, d, a, f, tuTheMau(a, f, d));
}
export const theHaiMau = () =>
  ["nam", "nu"].map((g, i) => ({
    ma: `HM-0${i + 1}`,
    doi_tuong: `MẪU hài làm lại (${TEN[g]})`,
    khung: khungMau(g, veKhung),
    truoc: khungMau(g, veKhung, true),
    chu_thich:
      "MẪU xem trước: hai bàn chân cạnh nhau, gấu áo che cổ chân (cả áo ngắn), bước thì chân trước rõ, chân sau khuất một phần. Ưng mẫu mới nhân ra 16 đôi HAI-04..19",
  }));

const ghep = (ks) => {
  const s = new Surface(ks.length * ks[0].w, ks[0].h);
  ks.forEach((k, i) => s.blit(k, i * k.w, 0));
  return s;
};
export function writeHaiMau(dir) {
  const file = path.join(dir, "manifest.json");
  const m = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const t of theHaiMau()) {
    fs.mkdirSync(path.join(dir, t.ma), { recursive: true });
    fs.writeFileSync(path.join(dir, t.ma, "T.png"), ghep(t.khung).toPNG());
    fs.writeFileSync(path.join(dir, t.ma, "hien-tai.png"), ghep(t.truoc).toPNG());
    m.ma[t.ma] = {
      doi_tuong: t.doi_tuong,
      nhom: "NV",
      hien_tai: {
        anh: `${t.ma}/hien-tai.png`,
        chu_thich: "bản HAI-04 bị trả về, cùng áo, cùng động tác, cùng màu",
      },
      phuong_an: [
        {
          chu: "T",
          ten: "mẫu mới",
          anh: `${t.ma}/T.png`,
          chu_thich: t.chu_thich,
          co_goc: [t.khung[0].w, t.khung[0].h],
          so_khung: t.khung.length,
          dong_tac: DONG_TAC_MAU,
          ngay: NGAY,
        },
      ],
    };
  }
  const text = JSON.stringify(m, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]");
  fs.writeFileSync(file, `${text}\n`);
}
/** Ảnh so x5: mỗi giới hai hàng (trước, sau), cắt phần chân. */
export function writeAnhHaiMau(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const cot = [0, 1, 3, 5, 9, 11, 17, 19, 25, 27, 33, 34, 36, 42, 44];
  const [w, h, x0, y0] = [32, 25, 4, 27];
  const to = new Surface(cot.length * w, 4 * h).fill(NEN);
  theHaiMau().forEach((t, i) =>
    [t.truoc, t.khung].forEach((ks, j) =>
      cot.forEach((k, c) => {
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            if (ks[k].alpha(x + x0, y + y0))
              to.set(c * w + x, (i * 2 + j) * h + y, ks[k].rgb(x + x0, y + y0));
      }),
    ),
  );
  fs.writeFileSync(path.join(dir, "HM-hai-mau.png"), to.scale(4).toPNG());
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeHaiMau(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
  writeAnhHaiMau(path.resolve(process.argv[3] ?? repo("docs/screenshots/tu-lam")));
}
