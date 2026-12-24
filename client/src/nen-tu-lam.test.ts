// NỀN / THẺ tự làm (lô 2 của 137 mã GIU, mục 89, #2379): `client/scripts/nen/gen-nen.mjs --tu-lam` chỉ ghi ra TRANG DUYỆT
// (`docs/art/tu-lam/<mã>/T.png` + manifest), cùng cỡ với hình hiện tại ở `duyet.json`, ảnh đục, không vào `client/public/`.
// Mẫu đầu: NEN-11 Hoàng Tuyền. Test chạy script thật rồi giải mã PNG.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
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

const SCRIPT = fileURLToPath(new URL("../scripts/nen/gen-nen.mjs", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
const DUYET = fileURLToPath(new URL("../../docs/art/huong-moi/duyet.json", import.meta.url));
/** Mã nền đã có bản tự làm (thêm ở `NEN_TU_LAM` của gen-nen.mjs thì thêm ở đây). */
const CASES = [
  "NEN-01",
  "NEN-02",
  "NEN-03",
  "NEN-04",
  "NEN-05",
  "NEN-06",
  "NEN-07",
  "NEN-08",
  "NEN-09",
  "NEN-10",
  "NEN-11",
  "NEN-12",
  "NEN-13",
] as const;
/** Mã chưa có hình hiện tại ở `duyet.json` (`co_goc` null): cỡ KHOÁ ở đây (A chốt: NEN-13 320x180 như các nền trận NEN-11 / NEN-12). */
const CO_KHOA: Partial<Record<(typeof CASES)[number], [number, number]>> = { "NEN-13": [320, 180] };

type Manifest = { ma: Record<string, { phuong_an: Record<string, unknown>[] }> };
let outA: string;
let outB: string;
beforeAll(() => {
  outA = fs.mkdtempSync(path.join(os.tmpdir(), "tg-nen-a-"));
  outB = fs.mkdtempSync(path.join(os.tmpdir(), "tg-nen-b-"));
  for (const d of [outA, outB])
    execFileSync(process.execPath, [SCRIPT, "--tu-lam", d], { stdio: "pipe" });
}, 180_000);
afterAll(() => {
  for (const d of [outA, outB]) fs.rmSync(d, { recursive: true, force: true });
});
const img = (dir: string, ma: string) => decode(fs.readFileSync(path.join(dir, ma, "T.png")));
const manifest = (dir: string) =>
  JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as Manifest;

/** Cỡ hình hiện tại của mã ở `duyet.json` (thẻ của trang duyệt). */
function coHienTai(ma: string): [number, number] | null {
  let found: [number, number] | null = null;
  const walk = (o: unknown): void => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") {
      const r = o as Record<string, unknown>;
      if (r.ma === ma) found = (r.hien_tai as { co_goc: [number, number] }).co_goc;
      Object.values(r).forEach(walk);
    }
  };
  walk(JSON.parse(fs.readFileSync(DUYET, "utf-8")));
  return found;
}

describe("nền tự làm ở trang duyệt (gen-nen.mjs --tu-lam)", () => {
  it.each(CASES)("%s: cùng cỡ với hình hiện tại ở duyet.json, ảnh ĐỤC toàn bộ", (ma) => {
    const p = img(outA, ma);
    expect([p.w, p.h]).toEqual(CO_KHOA[ma] ?? coHienTai(ma));
    for (let i = 3; i < p.data.length; i += 4) expect(p.data[i]).toBe(255);
  });

  it.each(CASES)(
    "%s: tất định (hai lần sinh trùng từng byte) và tệp TRONG REPO khớp bản sinh",
    (ma) => {
      const a = fs.readFileSync(path.join(outA, ma, "T.png"));
      expect(a.equals(fs.readFileSync(path.join(outB, ma, "T.png")))).toBe(true);
      expect(a.equals(fs.readFileSync(path.join(REPO_TU_LAM, ma, "T.png")))).toBe(true);
      expect(manifest(REPO_TU_LAM).ma[ma]).toEqual(manifest(outA).ma[ma]);
    },
  );

  it.each(CASES)(
    "%s: manifest đúng hợp đồng trang duyệt (chữ T, co_goc, 1 khung, chú thích <= 200 ký tự)",
    (ma) => {
      const e = manifest(outA).ma[ma]!;
      expect(Object.keys(e)).toEqual(["phuong_an"]);
      expect(e.phuong_an).toHaveLength(1);
      const p = img(outA, ma);
      expect(e.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [p.w, p.h],
        so_khung: 1,
      });
      expect(String(e.phuong_an[0]!.ngay)).toMatch(/^2026-\d\d-\d\d$/);
      expect(String(e.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
    },
  );

  it("chỉ ghi vào thư mục trang duyệt: giữ nguyên mã khác của manifest, khoá sắp theo mã, không đụng client/public", () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "tg-nen-c-"));
    try {
      fs.writeFileSync(
        path.join(d, "manifest.json"),
        JSON.stringify({
          phien_ban: 1,
          ma: { "X-99": { doi_tuong: "mẫu", phuong_an: [] }, "A-01": { phuong_an: [] } },
        }),
      );
      execFileSync(process.execPath, [SCRIPT, "--tu-lam", d], { stdio: "pipe" });
      const m = manifest(d);
      expect(m.ma["X-99"]).toEqual({ doi_tuong: "mẫu", phuong_an: [] });
      expect(Object.keys(m.ma)).toEqual([...Object.keys(m.ma)].sort());
      expect(fs.readdirSync(d).sort()).toEqual(["manifest.json", ...CASES].sort());
    } finally {
      fs.rmSync(d, { recursive: true, force: true });
    }
    const src = fs.readFileSync(SCRIPT, "utf-8");
    expect(src).not.toMatch(/client\/public|public\/assets/);
  });
});

describe("NEN-11 Hoàng Tuyền: đúng chủ đề và tông", () => {
  const rgb = (p: Img, x: number, y: number) => {
    const i = (y * p.w + x) * 4;
    return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!] as const;
  };
  it("tông TÍM tối của màn Hoàng Tuyền: nửa trên trời tối (độ sáng TB < 70), xanh lam >= đỏ >= xanh lá trung bình", () => {
    const p = img(outA, "NEN-11");
    let r = 0;
    let g = 0;
    let b = 0;
    let n = 0;
    for (let y = 0; y < 80; y++)
      for (let x = 0; x < p.w; x++) {
        const [cr, cg, cb] = rgb(p, x, y);
        r += cr;
        g += cg;
        b += cb;
        n++;
      }
    expect((r + g + b) / 3 / n).toBeLessThan(70);
    expect(b / n).toBeGreaterThanOrEqual(r / n);
    expect(r / n).toBeGreaterThanOrEqual(g / n);
  });

  it("đỏ (bỉ ngạn, đèn lồng, quầng trăng) chỉ là ĐIỂM NHẤN: điểm đỏ rực < 2 % ảnh nhưng có (>= 30 điểm)", () => {
    const p = img(outA, "NEN-11");
    let red = 0;
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const [cr, cg, cb] = rgb(p, x, y);
        if (cr > 140 && cr > cg * 2 && cr > cb * 1.6) red++;
      }
    expect(red).toBeGreaterThanOrEqual(30);
    expect(red / (p.w * p.h)).toBeLessThan(0.02);
  });

  it("có trăng sáng ở trời phải (đĩa gần màu giấy), có mặt nước phản chiếu (nửa dưới tối hơn nửa trên của cảnh)", () => {
    const p = img(outA, "NEN-11");
    let sang = 0;
    for (let y = 20; y < 60; y++)
      for (let x = 220; x < 280; x++) {
        const [cr, cg, cb] = rgb(p, x, y);
        if (cr > 200 && cg > 190 && cb > 170) sang++;
      }
    expect(sang).toBeGreaterThanOrEqual(250); // đĩa bán kính 11 ~ 380 điểm, trừ vết
    // vệt trăng trên nước: cột x ~ 250 dưới mặt nước có điểm sáng hơn hẳn hai bên
    const luma = (x: number, y: number) => {
      const [cr, cg, cb] = rgb(p, x, y);
      return (cr + cg + cb) / 3;
    };
    let vet = 0;
    for (let y = 130; y < 178; y++) if (luma(250, y) > luma(200, y) + 25) vet++;
    expect(vet).toBeGreaterThanOrEqual(6);
  });

  it("đủ chi tiết (>= 40 màu) nhưng không như ảnh chụp (<= 400 màu): chất pixel art", () => {
    const p = img(outA, "NEN-11");
    const s = new Set<number>();
    for (let i = 0; i < p.data.length; i += 4)
      s.add((p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!);
    expect(s.size).toBeGreaterThanOrEqual(40);
    expect(s.size).toBeLessThanOrEqual(400);
  });
});

describe("NEN-01 màn đăng nhập: bình minh trên biển mây", () => {
  const rgb = (p: Img, x: number, y: number) => {
    const i = (y * p.w + x) * 4;
    return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!] as const;
  };
  const luma = (p: Img, x: number, y: number) => {
    const [r, g, b] = rgb(p, x, y);
    return (r + g + b) / 3;
  };
  it("trời sáng dần từ đỉnh xuống chân trời, chân trời NGẢ ẤM (đỏ > lam)", () => {
    const p = img(outA, "NEN-01");
    let tren = 0;
    let duoi = 0;
    let r = 0;
    let b = 0;
    for (let x = 60; x < 180; x++) {
      tren += luma(p, x, 4);
      duoi += luma(p, x, 80);
      r += rgb(p, x, 80)[0];
      b += rgb(p, x, 80)[2];
    }
    expect(duoi).toBeGreaterThan(tren * 1.8);
    expect(r).toBeGreaterThan(b);
  });

  it("biển mây sáng chiếm nửa dưới bên phải (>= 55 % điểm rất sáng ở vùng 110..170 x 110..175)", () => {
    const p = img(outA, "NEN-01");
    let sang = 0;
    let n = 0;
    for (let y = 130; y < 175; y++)
      for (let x = 110; x < 175; x++) {
        n++;
        if (luma(p, x, y) > 180) sang++;
      }
    expect(sang / n).toBeGreaterThan(0.55);
  });

  it("vách đá tối bên trái + lầu gỗ có cửa sổ sáng ấm trên vách", () => {
    const p = img(outA, "NEN-01");
    let toi = 0;
    for (let y = 120; y < 180; y++) for (let x = 0; x < 30; x++) if (luma(p, x, y) < 60) toi++;
    expect(toi).toBeGreaterThan(1200);
    let cuaSo = 0;
    for (let y = 70; y < 95; y++)
      for (let x = 18; x < 44; x++) {
        const [r, g, b] = rgb(p, x, y);
        if (r > 230 && g > 160 && b < 160) cuaSo++;
      }
    expect(cuaSo).toBeGreaterThanOrEqual(30);
  });
});

describe("thẻ bản đồ NEN-02 / NEN-03: đúng tông vùng và vật nhận dạng", () => {
  const rgb = (p: Img, x: number, y: number) => {
    const i = (y * p.w + x) * 4;
    return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!] as const;
  };
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (f(...rgb(p, x, y))) n++;
    return n;
  };
  it("NEN-02 Lạc Hà: hoa đào hồng hai bên khung, mái ngói nhà dọc bờ bên kia, mặt sông lam giữa ảnh", () => {
    const p = img(outA, "NEN-02");
    const hong = (r: number, g: number, b: number) => r > 200 && b > 150 && g < 200 && r - g > 40;
    expect(dem(p, hong, 0, 60)).toBeGreaterThan(400);
    expect(dem(p, hong, 210, 270)).toBeGreaterThan(400);
    // tường vôi sáng của dãy nhà ở dải 100..120
    expect(
      dem(p, (r, g, b) => r > 230 && g > 215 && b > 180 && b < 215, 40, 230, 100, 120),
    ).toBeGreaterThan(150);
    // nước: lam ngả lục, b > r
    expect(dem(p, (r, _g, b) => b > r + 10, 60, 210, 128, 160)).toBeGreaterThan(3000);
  });
  it("NEN-03 Hắc Phong: tông XÁM LAM tối (không ấm), vách tối hai bên, tháp canh trên mỏm phải", () => {
    const p = img(outA, "NEN-03");
    let r = 0;
    let b = 0;
    let l = 0;
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const [cr, , cb] = rgb(p, x, y);
        r += cr;
        b += cb;
        l += (cr + cb) / 2;
      }
    expect(b).toBeGreaterThan(r);
    expect(l / (p.w * p.h)).toBeLessThan(110);
    const toi = (cr: number, cg: number, cb: number) => cr + cg + cb < 200;
    expect(dem(p, toi, 0, 40)).toBeGreaterThan(5000);
    expect(dem(p, toi, 240, 270)).toBeGreaterThan(4000);
    // tháp: khối đá sáng hơn nền quanh (220..242, 4..42) có lỗ cửa rất tối
    expect(dem(p, (cr, cg, cb) => cr + cg + cb > 380, 220, 242, 4, 42)).toBeGreaterThan(20);
    expect(dem(p, (cr, cg, cb) => cr + cg + cb < 90, 225, 236, 30, 42)).toBeGreaterThan(10);
  });
});

describe("thẻ bản đồ NEN-04..06: đúng tông vùng và vật nhận dạng", () => {
  const tb = (p: Img) => {
    let r = 0;
    let g = 0;
    let b = 0;
    for (let i = 0; i < p.data.length; i += 4) {
      r += p.data[i]!;
      g += p.data[i + 1]!;
      b += p.data[i + 2]!;
    }
    const n = p.w * p.h;
    return { r: r / n, g: g / n, b: b / n, l: (r + g + b) / 3 / n };
  };
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  it("NEN-04 Linh Hư: lòng hang TỐI tông lam ngọc (lục, lam > đỏ), có cụm tinh thể ngọc sáng", () => {
    const p = img(outA, "NEN-04");
    const t = tb(p);
    expect(t.l).toBeLessThan(75);
    expect(t.g).toBeGreaterThan(t.r + 10);
    expect(t.b).toBeGreaterThan(t.r + 10);
    // hai cụm tinh thể chính (trái giữa, phải giữa) mỗi cụm >= 150 điểm ngọc sáng
    const ngoc = (r: number, g: number, b: number) => g > 200 && b > 190 && r < 210;
    expect(dem(p, ngoc, 50, 92, 100, 134)).toBeGreaterThan(150);
    expect(dem(p, ngoc, 160, 215, 95, 134)).toBeGreaterThan(150);
  });
  it("NEN-05 Âm Sương: tông LỤC RÊU (lục trội), dải sương sáng hơn trời đỉnh, cây chết tối ở hai bên", () => {
    const p = img(outA, "NEN-05");
    const t = tb(p);
    expect(t.g).toBeGreaterThan(t.r);
    expect(t.g).toBeGreaterThan(t.b);
    // dải sương dày giữa thẻ (che chân rặng cây xa): >= 3000 điểm sáng; trời đỉnh không có
    const dai = (y0: number, y1: number) => dem(p, (r, g, b) => r + g + b > 420, 0, p.w, y0, y1);
    expect(dai(96, 110)).toBeGreaterThan(3000);
    expect(dai(0, 14)).toBe(0);
    const toi = (r: number, g: number, b: number) => r + g + b < 110;
    expect(dem(p, toi, 0, 60)).toBeGreaterThan(120);
    expect(dem(p, toi, 200, 270)).toBeGreaterThan(120);
  });
  it("NEN-06 Hàn Vân: SÁNG lạnh (lam >= đỏ), nhiều tuyết trắng, đỉnh núi phủ tuyết ở nửa trên", () => {
    const p = img(outA, "NEN-06");
    const t = tb(p);
    expect(t.l).toBeGreaterThan(165);
    expect(t.b).toBeGreaterThan(t.r + 15);
    const trang = (r: number, g: number, b: number) => r > 232 && g > 236 && b > 240;
    expect(dem(p, trang)).toBeGreaterThan(2500);
    expect(dem(p, trang, 0, p.w, 30, 100)).toBeGreaterThan(300);
  });
});

describe("thẻ trùm NEN-07 Xích Mãng: trăn đỏ trên đá rêu dưới hoa đào", () => {
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  const doTran = (r: number, g: number, b: number) => r > 150 && g < 90 && b < 90;
  it("tông HỒNG ẤM (đỏ trung bình > lục + 30, > lam + 30), đỏ rực của trăn KHÔNG lẫn lên trời đỉnh", () => {
    const p = img(outA, "NEN-07");
    let r = 0;
    let g = 0;
    let b = 0;
    for (let i = 0; i < p.data.length; i += 4) {
      r += p.data[i]!;
      g += p.data[i + 1]!;
      b += p.data[i + 2]!;
    }
    expect(r).toBeGreaterThan(g + 30 * p.w * p.h);
    expect(r).toBeGreaterThan(b + 30 * p.w * p.h);
    expect(dem(p, doTran, 0, p.w, 0, 50)).toBe(0);
  });
  it("trăn là chủ thể: khúc cuộn đỏ lớn giữa-phải VÀ cổ ngẩng bên trái, có mắt vàng ở đầu", () => {
    const p = img(outA, "NEN-07");
    expect(dem(p, doTran, 100, 170, 90, 160)).toBeGreaterThan(800);
    expect(dem(p, doTran, 35, 75, 70, 150)).toBeGreaterThan(350);
    expect(
      dem(p, (r, g, b) => r > 230 && g > 180 && b < 100, 60, 110, 50, 80),
    ).toBeGreaterThanOrEqual(3);
  });
  it("đá rêu (lục trội) chỉ ở nửa dưới, hoa đào hồng ở HAI góc trên, núi đá đỏ sẫm giữa nền", () => {
    const p = img(outA, "NEN-07");
    const reu = (r: number, g: number, b: number) => g > r + 8 && g > b + 8;
    expect(dem(p, reu, 0, p.w, 120, p.h)).toBeGreaterThan(300);
    expect(dem(p, reu, 0, p.w, 0, 110)).toBe(0);
    // hoa đào hồng NGẢ TÍM (lam > lục), trời chiều hồng NGẢ CAM (lam < lục): không đếm nhầm trời
    const hong = (r: number, g: number, b: number) => r > 180 && b > g + 12;
    expect(dem(p, hong, 0, 60, 0, 70)).toBeGreaterThan(500);
    expect(dem(p, hong, 120, p.w, 0, 60)).toBeGreaterThan(300);
    const nui = (r: number, g: number, b: number) =>
      r > 110 && r < 170 && g < 110 && b < 110 && r - g > 30;
    expect(dem(p, nui, 70, 110, 30, 60)).toBeGreaterThan(100);
  });
});

describe("thẻ trùm NEN-08 Hắc Giao: giao long đen trên bãi bùn giữa đầm sương", () => {
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  const den = (r: number, g: number, b: number) => r + g + b < 120;
  it("tông LỤC SƯƠNG (lục trung bình > đỏ + 8, > lam + 8)", () => {
    const p = img(outA, "NEN-08");
    let r = 0;
    let g = 0;
    let b = 0;
    for (let i = 0; i < p.data.length; i += 4) {
      r += p.data[i]!;
      g += p.data[i + 1]!;
      b += p.data[i + 2]!;
    }
    expect(g).toBeGreaterThan(r + 8 * p.w * p.h);
    expect(g).toBeGreaterThan(b + 8 * p.w * p.h);
  });
  it("giao long là khối ĐEN lớn giữa thẻ, có vây gai trên lưng khúc vồng", () => {
    const p = img(outA, "NEN-08");
    expect(dem(p, den, 40, 170, 55, 145)).toBeGreaterThan(2800);
    // gai: tam giác xám lục (tổng 150..280, không ngả đỏ) nhô trên sống lưng khúc vồng; trời sương sáng hơn, cây xa không có màu này
    const gai = (r: number, g: number, b: number) => r + g + b >= 150 && r + g + b <= 280 && g >= r;
    expect(dem(p, gai, 90, 170, 60, 86)).toBeGreaterThan(40);
  });
  it("đầu bên trái-trên há miệng: lòng miệng đỏ thẫm, nanh trắng, mắt vàng", () => {
    const p = img(outA, "NEN-08");
    expect(dem(p, (r, g, b) => r > 80 && g < 50 && b < 60, 25, 75, 38, 70)).toBeGreaterThan(90);
    expect(dem(p, (r, g, b) => r > 220 && g > 220 && b > 200, 25, 75, 38, 70)).toBeGreaterThan(6);
    expect(
      dem(p, (r, g, b) => r > 200 && g > 170 && b < 90, 25, 75, 38, 70),
    ).toBeGreaterThanOrEqual(3);
  });
  it("cây chết tối ở HAI bên khung", () => {
    const p = img(outA, "NEN-08");
    expect(dem(p, den, 0, 24, 0, 150)).toBeGreaterThan(800);
    expect(dem(p, den, 160, p.w, 0, 150)).toBeGreaterThan(300);
  });
});

describe("thẻ trùm NEN-09 Thiên Hàn Vương: người khổng lồ băng giữa hồ băng", () => {
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  it("tông LẠNH (lam trung bình > đỏ + 30)", () => {
    const p = img(outA, "NEN-09");
    let r = 0;
    let b = 0;
    for (let i = 0; i < p.data.length; i += 4) {
      r += p.data[i]!;
      b += p.data[i + 2]!;
    }
    expect(b).toBeGreaterThan(r + 30 * p.w * p.h);
  });
  it("thân băng sáng lam chiếm giữa thẻ, có viền sẫm tách mảng, vương miện gai trên đầu", () => {
    const p = img(outA, "NEN-09");
    const bang = (r: number, g: number, b: number) => b > 200 && b > r + 25;
    expect(dem(p, bang, 60, 120, 56, 146)).toBeGreaterThan(2000);
    expect(dem(p, bang, 80, 100, 12, 40)).toBeGreaterThan(50);
    expect(dem(p, (r, g, b) => r + g + b < 130, 40, 140, 40, 152)).toBeGreaterThan(500);
  });
  it("mắt và lõi ngực PHÁT SÁNG lam ngọc (chỉ ở đó: không lẫn ra cảnh)", () => {
    const p = img(outA, "NEN-09");
    const lam = (r: number, g: number, b: number) => r < 200 && g > 220 && b > 240;
    const mat = dem(p, lam, 80, 100, 44, 54);
    const loi = dem(p, lam, 84, 96, 68, 84);
    expect(mat).toBeGreaterThan(8);
    expect(loi).toBeGreaterThan(20);
    expect(dem(p, lam)).toBe(mat + loi);
  });
  it("thân băng TÁCH khỏi nền (góp ý B #2402): thân sáng hơn trời >= 80 và hơn mặt hồ >= 40, viền sẫm bao quanh cả thân", () => {
    const p = img(outA, "NEN-09");
    const tb = (x0: number, x1: number, y0: number, y1: number) => {
      let s = 0;
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) {
          const i = (y * p.w + x) * 4;
          s += (p.data[i]! + p.data[i + 1]! + p.data[i + 2]!) / 3;
        }
      return s / ((x1 - x0) * (y1 - y0));
    };
    const than = tb(74, 108, 64, 104);
    expect(than - tb(0, 40, 8, 50)).toBeGreaterThanOrEqual(80);
    expect(than - tb(0, 40, 152, 178)).toBeGreaterThanOrEqual(40);
    // viền: ~1870 điểm sẫm nhất quanh thân, bỏ viền ngoài chỉ còn ~680 (nét ghép mảng)
    expect(dem(p, (r, g, b) => r + g + b < 78, 36, 144, 8, 130)).toBeGreaterThanOrEqual(1300);
  });
  it("quầng hàn khí rõ quanh vai và TẮT DẦN xuống chân (góp ý B #2494): thân đứng trên hồ, không như nhãn dán", () => {
    const p = img(outA, "NEN-09");
    const tb = (x0: number, x1: number, ys: number[]) => {
      let s = 0;
      for (const y of ys)
        for (let x = x0; x < x1; x++) {
          const i = (y * p.w + x) * 4;
          s += (p.data[i]! + p.data[i + 1]! + p.data[i + 2]!) / 3;
        }
      return s / ((x1 - x0) * ys.length);
    };
    // sát vai trái: quầng sáng hơn trời cách đó 5 px ít nhất 30
    expect(tb(42, 44, [60, 66]) - tb(36, 38, [60, 66])).toBeGreaterThanOrEqual(30);
    // khe sát ngoài ống chân: ~101 (quầng cũ không tắt: ~120)
    expect(tb(66, 69, [126, 130, 134])).toBeLessThan(108);
  });
  it("vách núi lam sẫm ở HAI bên", () => {
    const p = img(outA, "NEN-09");
    const vach = (r: number, g: number, b: number) => r + g + b < 360 && b > r + 20;
    expect(dem(p, vach, 0, 36, 70, 130)).toBeGreaterThan(1000);
    expect(dem(p, vach, 144, p.w, 80, 130)).toBeGreaterThan(1000);
  });
});

describe("thẻ trùm NEN-10 Linh Hư Yêu Vương: hươu gạc ngọc trong hang ngọc", () => {
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  const ngoc = (r: number, g: number, b: number) => g > 200 && b > 190 && r < 230;
  it("hang TỐI tông lam ngọc (lục, lam > đỏ + 30; sáng TB < 80), cùng vùng với NEN-04", () => {
    const p = img(outA, "NEN-10");
    let r = 0;
    let g = 0;
    let b = 0;
    for (let i = 0; i < p.data.length; i += 4) {
      r += p.data[i]!;
      g += p.data[i + 1]!;
      b += p.data[i + 2]!;
    }
    const n = p.w * p.h;
    expect(g).toBeGreaterThan(r + 30 * n);
    expect(b).toBeGreaterThan(r + 30 * n);
    expect((r + g + b) / 3 / n).toBeLessThan(80);
  });
  it("gạc NGỌC phát sáng trên đầu hươu (nửa trên-trái), tinh thể ngọc hai bên chân", () => {
    const p = img(outA, "NEN-10");
    expect(dem(p, ngoc, 30, 110, 5, 52)).toBeGreaterThan(300);
    expect(dem(p, ngoc, 10, 46, 130, 160)).toBeGreaterThan(150);
    expect(dem(p, ngoc, 136, 176, 125, 160)).toBeGreaterThan(150);
  });
  it("thân hươu lông lam có viền sẫm, bờm sáng ở mép trước cổ, bốn chân xuống gờ đá", () => {
    const p = img(outA, "NEN-10");
    // lưng sáng của lông (nền hang có màu gần lông THƯỜNG nên đếm phần lông SÁNG phía đèn)
    const longSang = (r: number, g: number, b: number) => r > 80 && r < 120 && g > 160 && b > 170;
    expect(dem(p, longSang, 72, 136, 84, 116)).toBeGreaterThan(120);
    const vien = (r: number, g: number, b: number) => r + g + b < 70;
    expect(dem(p, vien, 40, 145, 45, 155)).toBeGreaterThan(500);
    expect(dem(p, vien, 74, 132, 118, 150)).toBeGreaterThan(180);
    expect(
      dem(p, (r, g, b) => r > 110 && g > 190 && b > 180 && g < 235, 55, 80, 68, 108),
    ).toBeGreaterThan(120);
  });
});

describe("NEN-12 đấu trường chặn đường: đèo hoang lúc hoàng hôn", () => {
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  const sang = (p: Img, y0: number, y1: number) => {
    let s = 0;
    for (let y = y0; y < y1; y++)
      for (let x = 0; x < p.w; x++) {
        const i = (y * p.w + x) * 4;
        s += p.data[i]! + p.data[i + 1]! + p.data[i + 2]!;
      }
    return s / 3 / ((y1 - y0) * p.w);
  };
  it("tông HOÀNG HÔN ấm (đỏ TB > lam + 30), trời tối ở đỉnh sáng dần về chân trời", () => {
    const p = img(outA, "NEN-12");
    let r = 0;
    let b = 0;
    for (let i = 0; i < p.data.length; i += 4) {
      r += p.data[i]!;
      b += p.data[i + 2]!;
    }
    expect(r).toBeGreaterThan(b + 30 * p.w * p.h);
    expect(sang(p, 60, 80)).toBeGreaterThan(sang(p, 0, 12) + 40);
  });
  it("đường đất giữa tiền cảnh, cỏ hai bên (đất không lan ra mép)", () => {
    const p = img(outA, "NEN-12");
    const dat = (r: number, g: number, b: number) =>
      r > 110 && r < 200 && g > 80 && g < 150 && b < 110 && r - b > 40 && r - g < 45 && r - g > 15;
    expect(dem(p, dat, 120, 210, 150, p.h)).toBeGreaterThan(1200);
    expect(dem(p, dat, 0, 80, 150, p.h)).toBeLessThan(50);
  });
  it("ba cờ đỏ rách (trái, giữa xa, phải) và cây khô tối hai bên vách", () => {
    const p = img(outA, "NEN-12");
    const vai = (r: number, g: number, b: number) => r > 170 && g < 90 && b < 80;
    expect(dem(p, vai, 34, 64, 100, 150)).toBeGreaterThan(250);
    expect(dem(p, vai, 134, 150, 98, 125)).toBeGreaterThan(50);
    expect(dem(p, vai, 264, 284, 100, 135)).toBeGreaterThan(100);
    const den = (r: number, g: number, b: number) => r + g + b < 90;
    expect(dem(p, den, 0, 60, 60, 125)).toBeGreaterThan(180);
    expect(dem(p, den, 270, p.w, 60, 130)).toBeGreaterThan(180);
  });
});

describe("NEN-13 nền trùm thế giới: đỉnh sét thiên kiếp", () => {
  const dem = (
    p: Img,
    f: (r: number, g: number, b: number) => boolean,
    x0 = 0,
    x1 = p.w,
    y0 = 0,
    y1 = p.h,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  const sang = (p: Img, x0: number, x1: number, y0: number, y1: number) => {
    let s = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        s += p.data[i]! + p.data[i + 1]! + p.data[i + 2]!;
      }
    return s / 3 / ((y1 - y0) * (x1 - x0));
  };
  it("chưa có hình hiện tại ở duyet.json (cỡ khoá 320x180 ở CO_KHOA, không theo thẻ)", () => {
    expect(coHienTai("NEN-13")).toBeNull();
  });
  it("đêm bão TÍM tối: lam TB > đỏ + 10, độ sáng TB < 70", () => {
    const p = img(outA, "NEN-13");
    let r = 0;
    let b = 0;
    for (let i = 0; i < p.data.length; i += 4) {
      r += p.data[i]!;
      b += p.data[i + 2]!;
    }
    expect(b).toBeGreaterThan(r + 10 * p.w * p.h);
    expect(sang(p, 0, p.w, 0, p.h)).toBeLessThan(70);
  });
  it("mắt mây kiếp: lõi sáng trắng tím giữa trời trên + dải mây xoáy tím nhạt rộng khắp nửa trên", () => {
    const p = img(outA, "NEN-13");
    expect(
      dem(p, (r, g, b) => r > 215 && g > 210 && b > 240, 148, 172, 18, 34),
    ).toBeGreaterThanOrEqual(45);
    expect(dem(p, (r, _g, b) => b > 110 && b > r + 25 && r > 60, 0, p.w, 0, 80)).toBeGreaterThan(
      3000,
    );
  });
  it("sét: lõi TRẮNG ở tia chính (giữa, xuống đỉnh) và hai nhánh phụ trái / phải", () => {
    const p = img(outA, "NEN-13");
    const trang = (r: number, g: number, b: number) => r > 235 && g > 235 && b > 235;
    expect(dem(p, trang, 140, 180, 36, 96)).toBeGreaterThanOrEqual(90);
    expect(dem(p, trang, 55, 125, 40, 115)).toBeGreaterThanOrEqual(60);
    expect(dem(p, trang, 205, 270, 40, 112)).toBeGreaterThanOrEqual(60);
  });
  it("núi đỉnh giữa: sườn TRÁI được sét chiếu sáng hơn hẳn sườn phải", () => {
    const p = img(outA, "NEN-13");
    expect(sang(p, 112, 148, 112, 134)).toBeGreaterThan(sang(p, 172, 208, 112, 134) + 30);
  });
  it("nền đá tiền cảnh có VẾT NỨT sáng tím toả từ giữa; đá vụn lơ lửng trên trời", () => {
    const p = img(outA, "NEN-13");
    expect(
      dem(p, (r, g, b) => r > 180 && g > 165 && b > 235 && b > r + 20, 0, p.w, 137, p.h),
    ).toBeGreaterThanOrEqual(100);
    expect(
      dem(
        p,
        (r, g, b) => Math.abs(r - 0x4a) < 8 && Math.abs(g - 0x40) < 8 && Math.abs(b - 0x58) < 8,
        30,
        290,
        60,
        100,
      ),
    ).toBeGreaterThanOrEqual(150);
  });
});
