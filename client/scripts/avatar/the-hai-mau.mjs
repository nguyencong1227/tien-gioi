// Thẻ HM-01 (nam), HM-02 (nữ): MẪU hài làm lại ở trang duyệt (QUYET_DINH_M3 mục 108 điểm 5, #2986). Không ghi vào gói game.
// `node client/scripts/avatar/the-hai-mau.mjs [thư mục tu-lam]`
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS, OUTFITS } from "./compose.mjs";
import { aoMau, DONG_TAC_MAU, HAI_MAU, khungMau, tuTheMau } from "./hai-mau.mjs";
import { Surface } from "./surface.mjs";

const NGAY = "2026-12-25";
const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const TEN = { nam: "nam, da nâu cổ vải ngà", nu: "nữ, lụa đỏ mận mũi thêu" };

/** Một khung theo mẫu mới. */
export function veKhung(S, g, ao, d, a, f) {
  const look = { ...LOOKS[g], kiem: null, haiMau: HAI_MAU[g], ao: aoMau(OUTFITS[ao]), hai: "mau" };
  return composeFrame(S, look, d, a, f, tuTheMau(a, f, d));
}
export const theHaiMau = () =>
  ["nam", "nu"].map((g, i) => ({
    ma: `HM-0${i + 1}`,
    doi_tuong: `MẪU hài làm lại (${TEN[g]})`,
    khung: khungMau(g, veKhung),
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
    // `hien-tai.png` (bản HAI-04 bị trả về) là ảnh TĨNH, không sinh lại: hài 4 nay đã vẽ theo mẫu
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
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeHaiMau(path.resolve(process.argv[2] ?? repo("docs/art/tu-lam")));
}
