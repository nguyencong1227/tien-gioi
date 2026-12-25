// ẢNH CHỤP THẬT giao diện tự làm cho TRANG DUYỆT (#2381): `client/scripts/giao-dien/chup-ui.mjs` chụp bảy mã `gd-tulam` đã phủ
// (UI-01, 02, 03, 04, 06, 07, 08). Ảnh phụ thuộc phông của máy nên KHÔNG sinh lại để so từng byte: canh cỡ, hợp đồng manifest, nội dung nhận ra được
// và phép cắt (toạ độ tính từ hộp đo trong trang).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { decodePNG as decodeJs, Surface as SurfaceJs } from "../scripts/avatar/surface.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import * as chup from "../scripts/giao-dien/chup-ui.mjs";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
type Hop = Record<string, [number, number, number, number]>;
const decodePNG = decodeJs as (b: Buffer) => Img;
const cat = chup.cat as (img: Img, goc: number[][], co: number[]) => Img;
const docHop = chup.docHop as (t: string) => Hop;
const CHUP = chup.CHUP as Record<
  string,
  { co: [number, number]; goc: (h: Hop) => number[][]; chu_thich: string }
>;
const ART = fileURLToPath(new URL("../../docs/art/", import.meta.url));
const json = (f: string) => JSON.parse(fs.readFileSync(path.join(ART, f), "utf-8")) as unknown;
const anh = (ma: string) => decodePNG(fs.readFileSync(path.join(ART, "tu-lam", ma, "T.png")));
const MA = ["UI-01", "UI-02", "UI-03", "UI-04", "UI-06", "UI-07", "UI-08"];
const SO_KHUNG: Record<string, number> = { "UI-02": 2, "UI-06": 2, "UI-07": 3 };
/** Cỡ khác cột "Hiện tại" có chủ ý: nút menu nay 38 px và có nhãn phím nhô lên. */
const CO_RIENG: Record<string, number[]> = { "UI-02": [80, 46] };

/** Hộp đo thật ở máy tính 1280x720 (rút gọn từ `gd-may-tinh-hop.json`). */
const HOP = `["bar hp 19 39 242 13","bar exp 19 71 242 13","quick-1 984 653 53 51","quick-2 1045 653 53 51","sk-break 1111 550 60 60","sk-slash 1183 623 82 82"]
["btn-char 936 160 38 38"]
CharModal ["char-modal 410 74.1 460 571.8","inv-head 425 89.1 430 55"]
SettingsModal ["set-ctrl 460 200 350 32","set-bgm-vol 460 200 290 32","set-mute 785 280 22 22","set-hide-names 785 600 22 22"]`;

/** Đếm điểm thoả điều kiện màu trong một vùng. */
const dem = (
  p: Img,
  [x0, y0, x1, y1]: number[],
  f: (r: number, g: number, b: number) => boolean,
) => {
  let n = 0;
  for (let y = y0!; y < y1!; y++)
    for (let x = x0!; x < x1!; x++) {
      const i = (y * p.w + x) * 4;
      if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
    }
  return n;
};
const vang = (r: number, g: number, b: number) => r > 140 && g > 100 && b < 110 && r - b > 70;
const son = (r: number, g: number, b: number) => r > 130 && g < 90 && b < 90;
const lam = (r: number, g: number, b: number) => b > 120 && r < 90;

describe("ảnh chụp giao diện tự làm trên trang duyệt", () => {
  it("đủ bảy mã, cỡ khung BẰNG cột 'Hiện tại' của danh mục duyệt, manifest đúng hợp đồng", () => {
    expect(Object.keys(CHUP)).toEqual(MA);
    const hienTai = new Map<string, unknown>();
    const di = (o: unknown): void => {
      if (!o || typeof o !== "object") return;
      const m = o as { ma?: unknown; hien_tai?: { co_goc?: unknown } };
      if (typeof m.ma === "string" && m.hien_tai) hienTai.set(m.ma, m.hien_tai.co_goc);
      Object.values(o).forEach(di);
    };
    di(json("huong-moi/duyet.json"));
    const man = json("tu-lam/manifest.json") as {
      ma: Record<string, { phuong_an: Record<string, unknown>[] }>;
    };
    for (const ma of MA) {
      const [w, h] = CHUP[ma]!.co;
      const so = SO_KHUNG[ma] ?? 1;
      const t = anh(ma);
      expect([ma, w, h]).toEqual([ma, ...(CO_RIENG[ma] ?? (hienTai.get(ma) as number[]))]);
      expect([ma, t.w, t.h]).toEqual([ma, w * so, h]);
      expect(man.ma[ma]!.phuong_an).toHaveLength(1);
      expect(man.ma[ma]!.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [w, h],
        so_khung: so,
        chu_thich: CHUP[ma]!.chu_thich,
      });
      expect(CHUP[ma]!.chu_thich.length).toBeLessThanOrEqual(200);
    }
  });

  it("ảnh cắt ĐÚNG chỗ: viền và góc ke, ba thanh son / lam / vàng, ô sáng khác ô mờ, nút Chém son ở góc dưới phải", () => {
    const khung = anh("UI-01");
    expect(dem(khung, [0, 0, 24, 24], vang)).toBeGreaterThanOrEqual(30);
    const menu = anh("UI-02");
    // nút 'Nhân vật' (38 px đầu mỗi khung, dưới nhãn phím): khung 2 sáng vàng vì bảng đang mở, khung 1 thì không; nút bên cạnh không đổi
    const oliu = (r: number, g: number, b: number) => r > 110 && g > 90 && b < 100;
    expect(dem(menu, [84, 20, 114, 42], oliu)).toBeGreaterThanOrEqual(
      dem(menu, [4, 20, 34, 42], oliu) + 300,
    );
    expect(dem(menu, [126, 20, 156, 42], oliu)).toBe(dem(menu, [46, 20, 76, 42], oliu));
    const cai = anh("UI-07");
    const o = (k: number) => [k * 287 + 262, 0, k * 287 + 287, 22];
    expect(dem(cai, [0, 6, 200, 16], vang)).toBeGreaterThanOrEqual(700); // rãnh đã kéo
    expect(dem(cai, o(1), vang)).toBeGreaterThanOrEqual(250); // ô đã tích: ấn vàng
    expect(dem(cai, o(2), vang)).toBeLessThan(130); // ô chưa tích: chỉ có viền
    expect(dem(cai, o(2), vang)).toBeGreaterThanOrEqual(50);
    const thanh = anh("UI-03");
    expect(dem(thanh, [0, 0, 244, 18], son)).toBeGreaterThanOrEqual(1500);
    expect(dem(thanh, [0, 18, 244, 35], lam)).toBeGreaterThanOrEqual(1500);
    expect(dem(thanh, [0, 35, 244, 52], vang)).toBeGreaterThanOrEqual(1000);
    const dan = anh("UI-04");
    const toi = (r: number, g: number, b: number) => r + g + b < 180;
    expect(dem(dan, [0, 0, 54, 54], toi)).toBeGreaterThanOrEqual(
      dem(dan, [62, 0, 116, 54], toi) + 500,
    );
    const ke = anh("UI-06");
    expect(dem(ke, [15, 6, 215, 14], vang)).toBeGreaterThanOrEqual(100); // khung 1: vạch dưới tiêu đề
    expect(dem(ke, [215, 8, 240, 32], vang)).toBeGreaterThanOrEqual(30); // khung 2: góc ke
    const nut = anh("UI-08");
    expect(dem(nut, [74, 74, 156, 156], son)).toBeGreaterThanOrEqual(2500);
    expect(dem(nut, [0, 0, 70, 70], son)).toBeLessThan(50);
  });

  it("toạ độ cắt tính từ hộp đo: hộp dời đi thì vùng cắt dời theo; ra ngoài ảnh thì báo lỗi", () => {
    const h = docHop(HOP);
    expect(h["bar hp"]).toEqual([19, 39, 242, 13]);
    const doi = Object.fromEntries(
      Object.entries(h).map(([k, [x, y, w, c]]) => [k, [x + 7, y + 11, w, c]]),
    ) as Hop;
    for (const ma of MA) {
      const goc = CHUP[ma]!.goc(h);
      expect(goc).toHaveLength(SO_KHUNG[ma] ?? 1);
      expect(CHUP[ma]!.goc(doi).map(([x, y]) => [Math.round(x! - 7), Math.round(y! - 11)])).toEqual(
        goc.map(([x, y]) => [Math.round(x!), Math.round(y!)]),
      );
    }
    const img = new SurfaceJs(20, 10) as Img & { set(x: number, y: number, hex: number): void };
    img.set(5, 4, 0x112233);
    img.set(12, 6, 0x445566);
    const c = cat(
      img,
      [
        [4, 3],
        [11, 5],
      ],
      [3, 2],
    );
    expect([c.w, c.h]).toEqual([6, 2]);
    expect([...c.data.subarray((6 + 1) * 4, (6 + 1) * 4 + 4)]).toEqual([0x11, 0x22, 0x33, 255]);
    expect([...c.data.subarray((6 + 4) * 4, (6 + 4) * 4 + 4)]).toEqual([0x44, 0x55, 0x66, 255]);
    // mỗi khung một ảnh nguồn (UI-02)
    const kia = new SurfaceJs(20, 10) as typeof img;
    kia.set(5, 4, 0x778899);
    const hai = cat(
      [img, kia] as unknown as Img,
      [
        [4, 3],
        [4, 3],
      ],
      [3, 2],
    );
    expect([hai.data[(6 + 1) * 4], hai.data[(6 + 4) * 4]]).toEqual([0x11, 0x77]);
    expect(() => cat(img, [[18, 0]], [3, 2])).toThrow(/ra ngoài/);
    expect(() => cat(img, [[0, -1]], [3, 2])).toThrow(/ra ngoài/);
  });

  it("decodePNG đọc được PNG RGB của Chrome (đủ năm bộ lọc), alpha 255; kiểu màu khác vẫn từ chối", () => {
    const [w, h] = [4, 5];
    const goc = Uint8Array.from({ length: w * h * 3 }, (_, i) => (i * 37 + (i >> 2) * 11) & 255);
    const bpl = w * 3;
    const raw = Buffer.alloc(h * (bpl + 1));
    for (let y = 0; y < h; y++) {
      raw[y * (bpl + 1)] = y; // dòng y dùng bộ lọc y
      for (let i = 0; i < bpl; i++) {
        const a = i >= 3 ? goc[y * bpl + i - 3]! : 0;
        const b = y ? goc[(y - 1) * bpl + i]! : 0;
        const c = y && i >= 3 ? goc[(y - 1) * bpl + i - 3]! : 0;
        const p = a + b - c;
        const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
        const doan = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][y]!;
        raw[y * (bpl + 1) + 1 + i] = (goc[y * bpl + i]! - doan) & 255;
      }
    }
    const chunk = (t: string, d: Buffer) => {
      const o = Buffer.alloc(12 + d.length); // CRC để 0: decodePNG không kiểm
      o.writeUInt32BE(d.length, 0);
      o.write(t, 4, "ascii");
      d.copy(o, 8);
      return o;
    };
    const png = (kieu: number) => {
      const ihdr = Buffer.alloc(13);
      ihdr.writeUInt32BE(w, 0);
      ihdr.writeUInt32BE(h, 4);
      ihdr[8] = 8;
      ihdr[9] = kieu;
      return Buffer.concat([
        Buffer.alloc(8),
        chunk("IHDR", ihdr),
        chunk("IDAT", zlib.deflateSync(raw)),
        chunk("IEND", Buffer.alloc(0)),
      ]);
    };
    const r = decodePNG(png(2));
    for (let i = 0; i < w * h; i++)
      expect([...r.data.subarray(i * 4, i * 4 + 4)]).toEqual([
        ...goc.subarray(i * 3, i * 3 + 3),
        255,
      ]);
    expect(() => decodePNG(png(0))).toThrow(/RGBA/); // xám: chưa hỗ trợ
    expect(() => decodePNG(png(3))).toThrow(/PLTE/); // bảng màu mà thiếu bảng
    // bảng màu 2 x 1: mục 0 trong suốt (tRNS), mục 1 không có trong tRNS nên đặc
    const ihdr = Buffer.from([0, 0, 0, 2, 0, 0, 0, 1, 8, 3, 0, 0, 0]);
    const bang = decodePNG(
      Buffer.concat([
        Buffer.alloc(8),
        chunk("IHDR", ihdr),
        chunk("PLTE", Buffer.from([0, 0, 0, 17, 34, 51])),
        chunk("tRNS", Buffer.from([0])),
        chunk("IDAT", zlib.deflateSync(Buffer.from([0, 1, 0]))),
        chunk("IEND", Buffer.alloc(0)),
      ]),
    );
    expect([...bang.data]).toEqual([17, 34, 51, 255, 0, 0, 0, 0]);
  });
});
