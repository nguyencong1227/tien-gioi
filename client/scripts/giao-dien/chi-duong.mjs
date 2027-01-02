/* global process */
// Thẻ duyệt UI-20 (#3896): tô bộ đa giác của `client/src/chi-duong.ts` thành dải khung 80x80 (mũi tên phóng 1,4, ghim phóng 2, dấu đích đúng cỡ). Không ghi tài sản của game: trong game hình được vẽ thẳng bằng mã.
// Chạy: `node client/scripts/giao-dien/chi-duong.mjs [thư mục tu-lam]` (Node 22.18+ tự đọc tệp .ts).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { Surface } from "../avatar/surface.mjs";
import { dauDich, ghim, GHIM_LON, GHIM_NHO, muiTen } from "../../src/chi-duong.ts";
import { dai } from "./gen-ui.mjs";

export const O = 80;
const MAU = 4;

/** Tô danh sách đa giác lên khung trong suốt `w` x `h`, gốc hình ở (gx, gy), phóng `k`, mỗi điểm lấy MAU x MAU mẫu. */
export function toNet(ds, w, h, gx, gy, k) {
  const s = new Surface(w, h);
  const tich = new Float64Array(w * h * 4); // màu đã nhân độ đục
  for (const { d, mau, a } of ds) {
    const n = d.length / 2;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let trong = 0;
        for (let m = 0; m < MAU * MAU; m++) {
          const u = (x + ((m % MAU) + 0.5) / MAU - gx) / k;
          const v = (y + (Math.floor(m / MAU) + 0.5) / MAU - gy) / k;
          let quan = 0; // số vòng quấn, như luật tô "nonzero" của canvas
          for (let i = 0, j = n - 1; i < n; j = i++) {
            const [x0, y0, x1, y1] = [d[2 * j], d[2 * j + 1], d[2 * i], d[2 * i + 1]];
            if (y0 > v !== y1 > v && u < x0 + ((v - y0) / (y1 - y0)) * (x1 - x0))
              quan += y1 > y0 ? 1 : -1;
          }
          if (quan) trong++;
        }
        if (!trong) continue;
        const p = (trong / (MAU * MAU)) * a;
        const i = (y * w + x) * 4;
        for (let c = 0; c < 3; c++)
          tich[i + c] = ((mau >> (16 - 8 * c)) & 255) * p + tich[i + c] * (1 - p);
        tich[i + 3] = p + tich[i + 3] * (1 - p);
      }
  }
  for (let i = 0; i < tich.length; i += 4) {
    if (!tich[i + 3]) continue;
    for (let c = 0; c < 3; c++) s.data[i + c] = Math.round(tich[i + c] / tich[i + 3]);
    s.data[i + 3] = Math.round(tich[i + 3] * 255);
  }
  return s;
}

/** Tám khung của thẻ: cặp "tới nơi" / "qua cổng" của mũi tên, dấu đích, ghim bản đồ lớn, ghim bản đồ nhỏ. */
export const khungChiDuong = () =>
  [
    (c) => toNet(muiTen(c), O, O, c ? 42 : 36, 40, 1.4),
    (c) => toNet(dauDich(c), O, O, 40, 40, 1),
    (c) => toNet(ghim(c), O, O, 40, 62, GHIM_LON * 2),
    (c) => toNet(ghim(c), O, O, 40, 54, GHIM_NHO * 2),
  ].flatMap((ve) => [ve(false), ve(true)]);

const MA = "UI-20";
const the = (so_khung) => ({
  doi_tuong: "Hình Dẫn đường: mũi tên, dấu đích, ghim bản đồ",
  nhom: "UI",
  phuong_an: [
    {
      chu: "T",
      ten: "tự làm v1",
      anh: `${MA}/T.png`,
      chu_thich:
        "từng cặp: tới nơi / còn phải qua cổng. Mũi tên quanh người, dấu dưới chân đích, ghim bản đồ lớn, ghim bản đồ nhỏ; khác nhau ở dáng, không chỉ ở màu",
      co_goc: [O, O],
      so_khung,
      ngay: "2027-01-02",
    },
  ],
});

export function ghiChiDuong(dir) {
  const khung = khungChiDuong();
  fs.mkdirSync(path.join(dir, MA), { recursive: true });
  fs.writeFileSync(path.join(dir, MA, "T.png"), dai(khung).toPNG());
  // Chèn đúng một mục sau các thẻ UI, giữ nguyên thứ tự sẵn có (bộ ghi chung xếp lại cả tệp).
  const tep = path.join(dir, "manifest.json");
  const m = fs.existsSync(tep)
    ? JSON.parse(fs.readFileSync(tep, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const muc = Object.entries(m.ma).filter(([k]) => k !== MA);
  const sau = muc.findLastIndex(([k]) => k.startsWith("UI-"));
  muc.splice(sau < 0 ? muc.length : sau + 1, 0, [MA, the(khung.length)]);
  const chu = JSON.stringify({ ...m, ma: Object.fromEntries(muc) }, null, 2);
  fs.writeFileSync(tep, `${chu.replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]))
  ghiChiDuong(
    path.resolve(
      process.argv[2] ?? fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url)),
    ),
  );
