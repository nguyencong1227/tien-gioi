// BỐN MẪU ĐẦU của hiệu ứng chiêu tự làm (#2380): HU-22 (cone), HU-27 (zone), HU-38 (line, Băng), HU-02 (self, Kim) ở
// `client/scripts/hieu-ung/hu.mjs`; từ mục 96.2 mỗi mẫu là hiệu ứng của CHÍNH chiêu đó, chiêu khác vẽ riêng (`hu-rieng.test.ts`).
// `gen-hu.mjs --tu-lam` chỉ ghi ra TRANG DUYỆT, `--khung` ghi khung thô cho test. Game vẫn dùng hiệu ứng hạt tới khi người dùng tick T.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import zlib from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá `Surface.toPNG`). */
function decode(b: Buffer): Img {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}

const SCRIPT = fileURLToPath(new URL("../scripts/hieu-ung/gen-hu.mjs", import.meta.url));
const HU = fileURLToPath(new URL("../scripts/hieu-ung/hu.mjs", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

/** Mã -> hình -> hệ (thêm mã ở `HU_TU_LAM` thì thêm ở đây). Cỡ khung + số khung + neo theo `HINH` của hu.mjs. */
const CASES = [
  ["HU-22", "cone", "hoa"],
  ["HU-27", "zone", "hoa"],
  ["HU-38", "line", "bang"],
  ["HU-02", "self", "kim"],
] as const;
const HINH = {
  cone: { w: 64, h: 96, so_khung: 5, neo: [2, 48] },
  zone: { w: 96, h: 96, so_khung: 4, neo: [48, 48] },
  line: { w: 96, h: 32, so_khung: 5, neo: [2, 16] },
  self: { w: 64, h: 72, so_khung: 5, neo: [32, 62] },
} as const;

let outA: string;
let outB: string;
let khungDir: string;
beforeAll(async () => {
  outA = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hu-a-"));
  outB = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hu-b-"));
  khungDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hu-k-"));
  // ba lượt vẽ MỌI mã độc lập nhau: chạy song song (nối tiếp từng quá 60 s khi máy tải cao)
  const chay = promisify(execFile);
  await Promise.all([
    chay(process.execPath, [SCRIPT, "--tu-lam", outA]),
    chay(process.execPath, [SCRIPT, "--tu-lam", outB]),
    chay(process.execPath, [SCRIPT, "--khung", khungDir]),
  ]);
}, 120_000);
afterAll(() => {
  for (const d of [outA, outB, khungDir]) fs.rmSync(d, { recursive: true, force: true });
});
const khung = (ma: string, k: number | "lap") =>
  decode(fs.readFileSync(path.join(khungDir, `${ma}-${k}.png`)));
type Manifest = { ma: Record<string, { phuong_an: Record<string, unknown>[] }> };
const manifest = (dir: string) =>
  JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as Manifest;
const alpha = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3]!;
/** Đếm điểm thoả `f(r, g, b, a, x, y)`. */
function dem(
  p: Img,
  f: (r: number, g: number, b: number, a: number, x: number, y: number) => boolean,
) {
  let n = 0;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const i = (y * p.w + x) * 4;
      if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!, p.data[i + 3]!, x, y)) n++;
    }
  return n;
}
const giong = (a: Img, b: Img) => Buffer.from(a.data).equals(Buffer.from(b.data));

describe("hiệu ứng chiêu tự làm: khung chung (gen-hu.mjs)", () => {
  it("bảng CASES khớp HU_TU_LAM trong hu.mjs (mã + hình + hệ)", () => {
    const text = fs.readFileSync(HU, "utf-8");
    const block = /export const HU_TU_LAM = \{([\s\S]*?)\n\};/.exec(text)![1]!;
    const rows = [...block.matchAll(/"(HU-\d+)": \{\s*hinh: "([a-z]+)",\s*he: "([a-z_]+)"/g)].map(
      (m) => [m[1], m[2], m[3]],
    );
    expect(rows).toEqual(CASES.map((c) => [...c]));
  });

  it.each(CASES)(
    "%s (%s): T.png = dải so_khung khung đúng cỡ, nền trong suốt, có phần bán trong suốt, tất định, tệp trong repo khớp bản sinh, manifest đúng hợp đồng",
    (ma, hinh) => {
      const { w, h, so_khung } = HINH[hinh];
      const a = fs.readFileSync(path.join(outA, ma, "T.png"));
      expect(a.equals(fs.readFileSync(path.join(outB, ma, "T.png")))).toBe(true);
      expect(a.equals(fs.readFileSync(path.join(REPO_TU_LAM, ma, "T.png")))).toBe(true);
      const t = decode(a);
      expect([t.w, t.h]).toEqual([w * so_khung, h]);
      for (const [x, y] of [
        [0, 0],
        [t.w - 1, 0],
        [0, t.h - 1],
        [t.w - 1, t.h - 1],
      ])
        expect(alpha(t, x!, y!)).toBe(0);
      expect(dem(t, (_r, _g, _b, al) => al > 0 && al < 255)).toBeGreaterThan(100);
      // từng khung của dải = khung thô `--khung` (chép thẳng, không trộn alpha)
      for (let k = 0; k < so_khung; k++) {
        const f = khung(ma, k);
        expect([f.w, f.h]).toEqual([w, h]);
        for (let y = 0; y < h; y++)
          expect(
            Buffer.from(t.data.subarray((y * t.w + k * w) * 4, (y * t.w + (k + 1) * w) * 4)).equals(
              Buffer.from(f.data.subarray(y * w * 4, (y + 1) * w * 4)),
            ),
          ).toBe(true);
        if (k > 0) expect(giong(f, khung(ma, k - 1))).toBe(false);
      }
      const e = manifest(outA).ma[ma]!;
      for (const { chu } of e.phuong_an) {
        const tep = (d: string) => fs.readFileSync(path.join(d, ma, `${chu}.png`));
        expect(tep(outA).equals(tep(REPO_TU_LAM)), `${ma}/${chu}`).toBe(true);
      }
      // HU-38 có thêm bản vẽ lại U (mục 128, `hu-tia-2.test.ts`)
      expect(e.phuong_an.map((p: any) => p.chu)).toEqual(ma === "HU-38" ? ["T", "U"] : ["T"]);
      expect(e.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [w, h],
        so_khung,
      });
      expect(String(e.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
      expect(manifest(REPO_TU_LAM).ma[ma]).toEqual(e);
    },
  );

  it.each(CASES.filter(([, , he]) => he === "hoa"))(
    "%s: bảng màu hệ HỎA (điểm đặc ấm: đỏ > lam + 60 chiếm >= 90 %%)",
    (ma, hinh) => {
      let am = 0;
      let dac = 0;
      for (let k = 0; k < HINH[hinh].so_khung; k++) {
        const f = khung(ma, k);
        dac += dem(f, (_r, _g, _b, a) => a === 255);
        am += dem(f, (r, _g, b, a) => a === 255 && r > b + 60);
      }
      expect(am / dac).toBeGreaterThanOrEqual(0.9);
    },
  );

  it("chỉ ghi vào thư mục trang duyệt: giữ nguyên mã khác của manifest, không đụng client/public", async () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hu-c-"));
    try {
      fs.writeFileSync(
        path.join(d, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "X-99": { phuong_an: [] } } }),
      );
      // bất đồng bộ: hơn 60 s đồng bộ thì vitest ném `Timeout calling "onTaskUpdate"` (#3104)
      await promisify(execFile)(process.execPath, [SCRIPT, "--tu-lam", d], {
        maxBuffer: 64 * 1024 * 1024,
      });
      const m = manifest(d);
      expect(m.ma["X-99"]).toEqual({ phuong_an: [] });
      // xếp theo SỐ mã: HU-99 rồi mới HU-100
      const so = new Intl.Collator("en", { numeric: true }).compare;
      expect(Object.keys(m.ma)).toEqual([...Object.keys(m.ma)].sort(so));
    } finally {
      fs.rmSync(d, { recursive: true, force: true });
    }
    for (const f of [SCRIPT, HU])
      expect(fs.readFileSync(f, "utf-8")).not.toMatch(/client\/public|public\/assets/);
  }, 180_000); // vẽ lại MỌI mã trong một tiến trình con: vài giây lúc máy rảnh, lâu hơn khi chạy cả bộ
});

describe("hình CONE (HU-22 Hỏa Vân Kiếm): vệt trăng khuyết quét quanh NEO người dùng", () => {
  const [nx, ny] = HINH.cone.neo;
  const r = (x: number, y: number) => Math.hypot(x + 0.5 - nx, y + 0.5 - ny);
  it("điểm ĐẶC nằm trong vành 38..70 px quanh neo, khói bán trong suốt trong 30..70 (không vẽ đè lên người dùng, không tràn tầm)", () => {
    for (let k = 0; k < HINH.cone.so_khung; k++) {
      const f = khung("HU-22", k);
      expect(dem(f, (_r, _g, _b, a, x, y) => a === 255 && (r(x, y) < 38 || r(x, y) > 70))).toBe(0);
      expect(dem(f, (_r, _g, _b, a, x, y) => a > 0 && (r(x, y) < 30 || r(x, y) > 70))).toBe(0);
    }
  });
  it("QUÉT từ trên xuống: khung 0-1 chỉ có lửa đặc ở nửa trên, khung 2 có lửa đặc ở dưới; khung 3-4 TÀN (gần hết điểm đặc)", () => {
    const duoi = (k: number) =>
      dem(khung("HU-22", k), (_r, _g, _b, a, _x, y) => a === 255 && y > 60);
    const tren = (k: number) =>
      dem(khung("HU-22", k), (_r, _g, _b, a, _x, y) => a === 255 && y < 40);
    expect(tren(0)).toBeGreaterThan(80);
    expect(duoi(0) + duoi(1)).toBe(0);
    expect(duoi(2)).toBeGreaterThan(300);
    for (const k of [3, 4])
      expect(dem(khung("HU-22", k), (_r, _g, _b, a) => a === 255)).toBeLessThan(30);
    expect(dem(khung("HU-22", 2), (_r, _g, _b, a) => a === 255)).toBeGreaterThan(400);
  });
  it("khung cuối: tàn lửa MÀU LỬA mờ dần (mọi điểm ấm, không khói xám, đều bán trong suốt), rải cả nửa trên lẫn nửa dưới cung", () => {
    const f = khung("HU-22", 4);
    const co = dem(f, (_r, _g, _b, a) => a > 0);
    expect(co).toBeGreaterThanOrEqual(20);
    expect(dem(f, (r0, _g, b, a) => a > 0 && r0 > b + 90)).toBe(co);
    expect(dem(f, (_r, _g, _b, a) => a === 255)).toBe(0);
    expect(dem(f, (_r, _g, _b, a, _x, y) => a > 0 && y < 48)).toBeGreaterThanOrEqual(8);
    expect(dem(f, (_r, _g, _b, a, _x, y) => a > 0 && y >= 48)).toBeGreaterThanOrEqual(6);
  });
  it("đầu vệt NÓNG (đúng màu lõi trắng nóng 0xfff6d0 của bảng Hỏa) ở khung đang quét, mép ngoài GỒ GHỀ thành lưỡi lửa (tổng chênh bán kính ngoài giữa các tia góc kề nhau)", () => {
    const loi = (r0: number, g: number, b: number, a: number) =>
      a === 255 && r0 === 0xff && g === 0xf6 && b === 0xd0;
    expect(dem(khung("HU-22", 1), loi)).toBeGreaterThanOrEqual(6);
    expect(dem(khung("HU-22", 2), loi)).toBeGreaterThanOrEqual(6);
    // bán kính ngoài cùng theo từng tia góc (bước 0,04 rad); lưỡi lửa làm các tia kề nhau lệch nhau (cung trơn: ~37, có lưỡi: ~77)
    const f = khung("HU-22", 2);
    const ngoai: number[] = [];
    for (let g = -0.9; g <= 0.9; g += 0.04) {
      let m = 0;
      for (let rr = 30; rr < 70; rr += 0.5) {
        const x = Math.round(nx + Math.cos(g) * rr);
        const y = Math.round(ny + Math.sin(g) * rr);
        if (x >= 0 && x < f.w && y >= 0 && y < f.h && alpha(f, x, y) > 0) m = rr;
      }
      if (m) ngoai.push(m);
    }
    let go = 0;
    for (let i = 1; i < ngoai.length; i++) go += Math.abs(ngoai[i]! - ngoai[i - 1]!);
    expect(go).toBeGreaterThanOrEqual(55);
  });
});

describe("hình ZONE (HU-27 Liệt Diễm Trận): trận lửa trên đất, lặp 4 khung", () => {
  const R = (x: number, y: number) => Math.hypot(x + 0.5 - 48, y + 0.5 - 48);
  it.each([0, 1, 2, 3])(
    "khung %i: vòng ngoài sáng đặc ở bán kính ~44, lòng giữa gần trong suốt",
    (k) => {
      const f = khung("HU-27", k);
      expect(
        dem(f, (_r, _g, _b, a, x, y) => a === 255 && R(x, y) > 42.5 && R(x, y) < 45.5),
      ).toBeGreaterThan(450);
      expect(dem(f, (_r, _g, _b, a, x, y) => a > 60 && R(x, y) < 10)).toBe(0);
    },
  );
  it("VÒNG LẶP KHÉP KÍN: khung ngay sau khung cuối trùng khung 0 (sao sáu cánh xoay đúng 60°, lửa / tàn cùng chu kỳ 4)", () => {
    expect(giong(khung("HU-27", "lap"), khung("HU-27", 0))).toBe(true);
  });
  it("lưỡi lửa DỰNG LÊN quanh vòng (điểm đặc vượt ra ngoài vòng, bán kính > 45,5)", () => {
    for (let k = 0; k < 4; k++)
      expect(
        dem(khung("HU-27", k), (_r, _g, _b, a, x, y) => a === 255 && R(x, y) > 45.5),
      ).toBeGreaterThanOrEqual(35);
  });
});

describe("mã khai trong thư viện khớp danh mục duyệt", () => {
  it.each(CASES)("%s: hình và hệ trùng `doi_tuong` của duyet.json", (ma, hinh, he) => {
    const TEN = { hoa: "Hỏa", bang: "Băng", kim: "Kim" };
    const danhMuc = fs.readFileSync(
      fileURLToPath(new URL("../../docs/art/huong-moi/duyet.json", import.meta.url)),
      "utf-8",
    );
    const dt = new RegExp(`"ma":\\s*"${ma}",\\s*"doi_tuong":\\s*"([^"]+)"`).exec(danhMuc)![1]!;
    expect(dt).toMatch(new RegExp(`\\(${TEN[he]}, ${hinh}\\)$`));
    expect(String(manifest(outA).ma[ma]!.phuong_an[0]!.chu_thich)).toContain(dt.split(" (")[0]);
  });
});

describe("hình LINE (HU-38 Huyền Băng Chỉ): tia băng đâm thẳng từ NEO sang phải", () => {
  const xa = (k: number) => {
    const f = khung("HU-38", k);
    let m = 0;
    for (let x = 0; x < f.w; x++) if (alpha(f, x, 16) > 200) m = x;
    return m;
  };
  it("ĐÂM TỚI dần: mũi ở trục xa hơn sau mỗi khung 0-1-2, khung 2 đủ tầm (>= 80); không vẽ sau lưng người dùng", () => {
    expect(xa(1)).toBeGreaterThanOrEqual(xa(0) + 25);
    expect(xa(2)).toBeGreaterThanOrEqual(xa(1) + 20);
    expect(xa(2)).toBeGreaterThanOrEqual(80);
    for (let k = 0; k < 5; k++)
      expect(dem(khung("HU-38", k), (_r, _g, _b, a, x) => a > 0 && x < 2)).toBe(0);
  });
  it("tinh thể mọc HAI bên thân ở khung 2 (điểm đặc cách trục 5-13 px, cả trên lẫn dưới)", () => {
    const f = khung("HU-38", 2);
    const ben = (d: number) =>
      dem(f, (_r, _g, _b, a, _x, y) => a === 255 && (y - 16) * d >= 5 && (y - 16) * d <= 13);
    expect(ben(1)).toBeGreaterThanOrEqual(35);
    expect(ben(-1)).toBeGreaterThanOrEqual(35);
  });
  it("khung 3 VỠ: trục có >= 3 khe hở, không còn điểm đặc hoàn toàn; khung 4 chỉ còn bụi mờ", () => {
    const f = khung("HU-38", 3);
    let khe = 0;
    for (let x = 8; x < 88; x++) if (alpha(f, x, 16) === 0 && alpha(f, x - 1, 16) > 0) khe++;
    expect(khe).toBeGreaterThanOrEqual(3);
    for (const k of [3, 4]) expect(dem(khung("HU-38", k), (_r, _g, _b, a) => a === 255)).toBe(0);
    const co = dem(khung("HU-38", 4), (_r, _g, _b, a) => a > 0);
    expect(co).toBeGreaterThanOrEqual(20);
    expect(co).toBeLessThan(80);
  });
  it("bảng màu hệ BĂNG: >= 90 % điểm đặc lạnh hoặc trắng (lam >= đỏ), có lõi trắng", () => {
    const f = khung("HU-38", 2);
    const dac = dem(f, (_r, _g, _b, a) => a === 255);
    expect(dem(f, (r, _g, b, a) => a === 255 && b >= r) / dac).toBeGreaterThanOrEqual(0.9);
    expect(dem(f, (r, g, b, a) => a === 255 && r + g + b === 765)).toBeGreaterThanOrEqual(40);
  });
});

describe("hình SELF (HU-02 Kim Chung Tráo): chuông úp quanh người", () => {
  /** Hàng thấp nhất của thành chuông: hai mép đặc cách nhau >= 30 px. */
  const day = (k: number) => {
    const f = khung("HU-02", k);
    let m = 0;
    for (let y = 8; y < 56; y++) {
      const cot = [...Array(f.w).keys()].filter((x) => alpha(f, x, y) >= 180);
      if (cot.length > 1 && cot.at(-1)! - cot[0]! >= 30) m = y;
    }
    return m;
  };
  it("BUÔNG XUỐNG dần: khung 0 chỉ có phần vai, khung 1 quá nửa, khung 2 tới sát chân", () => {
    expect(day(0)).toBeLessThan(35);
    expect(day(1)).toBeGreaterThan(day(0) + 10);
    expect(day(2)).toBeGreaterThanOrEqual(54);
  });
  it("còn THẤY nhân vật: vùng mặt và thân (x 26-38, y 22-42) không có điểm đặc, trung bình alpha <= 90 ở mọi khung", () => {
    for (let k = 0; k < 5; k++) {
      const f = khung("HU-02", k);
      let s = 0;
      let n = 0;
      for (let y = 22; y < 42; y++)
        for (let x = 26; x < 38; x++) {
          expect(alpha(f, x, y)).toBeLessThan(255);
          s += alpha(f, x, y);
          n++;
        }
      expect(s / n, `khung ${k}`).toBeLessThanOrEqual(90);
    }
  });
  it("lòng chuông LIỀN (không lỗ alpha 0 do cung sau của đai): khung 2-3, mọi điểm giữa hai thành đều có màu", () => {
    for (const k of [2, 3]) {
      const f = khung("HU-02", k);
      for (let y = 12; y < 62; y++)
        for (let x = 24; x < 40; x++) expect(alpha(f, x, y), `${k}: ${x},${y}`).toBeGreaterThan(0);
    }
  });
  it("bảng màu hệ KIM: >= 95 % điểm nhìn thấy (cả lòng bán trong suốt) là vàng (đỏ > lam + 25, lục giữa hai kênh); khung cuối tan, không còn điểm đặc", () => {
    const f = khung("HU-02", 2);
    expect(dem(f, (_r, _g, _b, a) => a === 255)).toBeGreaterThanOrEqual(150);
    const thay = dem(f, (_r, _g, _b, a) => a > 0);
    expect(
      dem(f, (r, g, b, a) => a > 0 && r > b + 25 && g > b && g <= r) / thay,
    ).toBeGreaterThanOrEqual(0.95);
    expect(dem(khung("HU-02", 4), (_r, _g, _b, a) => a === 255)).toBe(0);
  });
});
