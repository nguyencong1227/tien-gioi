// KHOẢNH KHẮC CỦA NHÂN VẬT (#2895): lên tầng, đột phá, hồn lìa xác, hồi sinh, đầu thai, qua cổng, nhặt đồ hiếm, nhiệm vụ; vẽ ở `client/scripts/hieu-ung/kn.mjs` và `kn-2.mjs`, CHỈ lên trang duyệt.
// Kiểm: repo khớp bản sinh, khung đổi và tan hết, không cụt mép, không che người, còn đọc được khi thu nửa cỡ (bậc Thấp), và nét nhận dạng từng hình.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
interface Muc {
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  ms: number;
  ten: string;
  chu_thich: string;
  khung: (k: number) => Khung;
}
type Loc = (c: [number, number, number], a: number, x: number, y: number) => boolean;
const url = (p: string) => new URL(p, import.meta.url);
const { KHOANH_KHAC_NHAN_VAT: KN } = (await import(
  /* @vite-ignore */ url("../scripts/hieu-ung/kn.mjs").href
)) as { KHOANH_KHAC_NHAN_VAT: Record<string, Muc> };
const MA = Object.keys(KN);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const nho = new Map<string, Khung[]>();
const moi = (ma: string) => {
  if (!nho.has(ma)) nho.set(ma, Array.from({ length: KN[ma]!.so_khung }, (_, k) => KN[ma]!.khung(k))); // prettier-ignore
  return nho.get(ma)!;
};
const khung = (ma: string, k: number) => moi(ma)[k]!;
function loc(f: Khung, g: Loc): [number, number][] {
  const ra: [number, number][] = [];
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      const i = (y * f.w + x) * 4;
      const a = f.data[i + 3]!;
      if (a && g([f.data[i]!, f.data[i + 1]!, f.data[i + 2]!], a, x, y)) ra.push([x, y]);
    }
  return ra;
}
const dem = (f: Khung, g: Loc) => loc(f, g).length;
const tong = (f: Khung) => f.data.reduce((s, a, i) => (i % 4 === 3 ? s + a : s), 0) / 255;
/** Trong bóng người đứng ở neo (đầu tròn + thân áo), lùi vào 1,5 px so với chỗ hình được khoét. */
const trongThan = (dx: number, dy: number) =>
  Math.hypot(dx, dy + 37) < 8 || (Math.abs(dx) < 8 && dy > -30 && dy < 0);
/** Số quãng liền nhau thoả `g` trên vòng tròn (khép kín) tâm (cx, cy) bán kính `r`. */
function quangVong(f: Khung, cx: number, cy: number, r: number, g: Loc) {
  const co = Array.from({ length: 720 }, (_, i) => {
    const [x, y] = [Math.floor(cx + Math.cos(i / 114.592) * r), Math.floor(cy + Math.sin(i / 114.592) * r)]; // prettier-ignore
    const j = (y * f.w + x) * 4;
    return g([f.data[j]!, f.data[j + 1]!, f.data[j + 2]!], f.data[j + 3]!, x, y);
  });
  return co.filter((v, i) => v && !co[(i + 719) % 720]).length;
}

describe("khoảnh khắc của nhân vật: khung chung", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-kn-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/hieu-ung/gen-kn.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it("mã ĐÃ GIAO không đổi nghĩa: người dùng tick theo mã", () => {
    expect(MA.map((ma) => KN[ma]!.ten.replace("Khoảnh khắc: ", ""))).toEqual([
      "lên tầng",
      "đột phá thành công",
      "đột phá thất bại",
      "hồn lìa xác",
      "hồi sinh",
      "đầu thai",
      "đi vào cổng",
      "bước ra khỏi cổng",
      "nhặt đồ hiếm (tím)",
      "nhặt đồ hiếm (cam)",
      "nhận nhiệm vụ",
      "trả nhiệm vụ",
    ]);
  });

  it.each(MA)("%s: T.png + manifest khớp bản sinh, thẻ khai đủ, đủ nhẹ", (ma) => {
    const v = KN[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([v.w * v.so_khung, v.h]);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(REPO)).toMatchObject({ doi_tuong: v.ten, nhom: "HU" });
    expect(doc(REPO).phuong_an[0].dong_tac).toEqual([{ ten: "Một lượt", khung: v.so_khung, ms: v.ms, lap: false }]); // prettier-ignore
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    expect(a.length).toBeLessThanOrEqual(64 * 1024);
    expect(v.w * v.so_khung).toBeLessThanOrEqual(2048);
    // bậc Thấp nạp nửa cỡ (1/4 số điểm): cả tờ không quá 0,8 MB nên Thấp không quá 0,2 MB
    expect(v.w * v.h * v.so_khung * 4).toBeLessThanOrEqual(800_000);
    expect(v.ms * v.so_khung).toBeLessThanOrEqual(1300); // khoảnh khắc ngắn, không giữ người chơi
  });

  it.each(MA)("%s: khung nào cũng đổi, khung cuối tan gần hết, không cụt mép", (ma) => {
    const F = moi(ma);
    for (let k = 1; k < F.length; k++)
      expect(Buffer.from(F[k]!.data).equals(Buffer.from(F[k - 1]!.data))).toBe(false);
    const nang = F.map(tong);
    expect(nang.at(-1)! / Math.max(...nang)).toBeLessThan(0.3);
    F.forEach((f, k) => {
      const mep = dem(f, (_c, a, x, y) => a > 40 && (!x || !y || x === f.w - 1 || y === f.h - 1));
      expect(mep, `khung ${k}`).toBe(0);
    });
  });

  // hồn lìa xác thì người đang NẰM, hình vẽ ngay trên xác là chủ ý
  it.each(MA.filter((m) => m !== "KN-04"))("%s: không che người đứng ở neo quá hai khung", (ma) => {
    const [nx, ny] = KN[ma]!.neo;
    const trong: Loc = (_c, _a, x, y) => trongThan(x + 0.5 - nx, y + 0.5 - ny);
    let than = 0;
    for (let y = 0; y < KN[ma]!.h; y++)
      for (let x = 0; x < KN[ma]!.w; x++) if (trongThan(x + 0.5 - nx, y + 0.5 - ny)) than++;
    const che = moi(ma).map((f) => dem(f, (c, a, x, y) => a > 160 && trong(c, a, x, y)) / than);
    expect(che.filter((t) => t > 0.3).length, che.map((t) => t.toFixed(2)).join(" ")).toBeLessThanOrEqual(2); // prettier-ignore
  });

  it.each(MA)("%s: thu còn nửa cỡ (bậc Thấp) hình vẫn rõ", (ma) => {
    const F = moi(ma);
    const f = F.reduce((a, b) => (tong(b) > tong(a) ? b : a));
    let nua = 0;
    for (let y = 0; y + 1 < f.h; y += 2)
      for (let x = 0; x + 1 < f.w; x += 2) {
        const o = [0, 1, f.w, f.w + 1].map((d) => f.data[(y * f.w + x + d) * 4 + 3]!);
        if (o.reduce((a, b) => a + b) / 4 > 100) nua += 4;
      }
    expect(nua / dem(f, (_c, a) => a > 100)).toBeGreaterThan(0.6);
  });

  it("các hình khác dáng nhau", () => {
    const N = 32;
    const bong = (ma: string) => {
      const F = moi(ma);
      const P = loc(
        F.reduce((a, b) => (tong(b) > tong(a) ? b : a)),
        (_c, a) => a > 100,
      );
      const [X, Y] = [P.map((p) => p[0]), P.map((p) => p[1])];
      const [x0, y0, x1, y1] = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
      return new Set(P.map(([x, y]) => Math.floor(((y - y0) / (y1 - y0 + 1)) * N) * N + Math.floor(((x - x0) / (x1 - x0 + 1)) * N))); // prettier-ignore
    };
    const B = MA.map(bong);
    for (let i = 0; i < B.length; i++)
      for (let j = 0; j < i; j++) {
        const giao = [...B[i]!].filter((o) => B[j]!.has(o)).length;
        expect(giao / (B[i]!.size + B[j]!.size - giao), `${MA[i]} ~ ${MA[j]}`).toBeLessThan(0.5);
      }
  });
});

describe("khoảnh khắc của nhân vật: nét nhận dạng", () => {
  const cao = (f: Khung, g: Loc) => Math.min(...loc(f, g).map((p) => p[1]));

  it("KN-01 Lên tầng: chân khí đi LÊN từ chân tới quá đỉnh đầu, chân sạch dần, cuối nở BẢY tia", () => {
    const [nx, ny] = KN["KN-01"]!.neo;
    const dinh = [0, 1, 2, 3, 4].map((k) => cao(khung("KN-01", k), (_c, a, x) => a > 150 && Math.abs(x - nx) < 24)); // prettier-ignore
    for (let i = 1; i < 4; i++) expect(dinh[i]!).toBeLessThan(dinh[i - 1]! - 8);
    expect(dinh[4]!).toBeLessThan(ny - 60);
    expect(dem(khung("KN-01", 4), (_c, a, _x, y) => a > 150 && y > ny - 20)).toBe(0);
    expect(quangVong(khung("KN-01", 6), nx, ny - 60, 17, (_c, a, _x, y) => a > 70 && y < ny - 60)).toBe(7); // prettier-ignore
  });

  it("KN-02 Đột phá: khí tụ VÀO đan điền rồi mới nổ; sen vàng, vầng đạo quanh đầu, hai cột sáng chừa lòng cho người", () => {
    const [nx, ny] = KN["KN-02"]!.neo;
    const xa = [0, 1].map((k) => Math.max(...loc(khung("KN-02", k), (_c, a) => a > 100).map(([x, y]) => Math.hypot(x - nx, y - ny + 24)))); // prettier-ignore
    expect(xa[1]!).toBeLessThan(xa[0]! - 5);
    const dem_ = (k: number, g: Loc) => dem(khung("KN-02", k), g);
    const cot: Loc = (_c, a, x, y) => a > 60 && y > ny - 90 && y < ny - 70 && Math.abs(Math.abs(x + 0.5 - nx) - 25) < 4; // prettier-ignore
    expect([1, 2, 4].map((k) => dem_(k, cot) > 100)).toEqual([false, false, true]);
    const long: Loc = (_c, a, x, y) => a > 40 && y > ny - 90 && y < ny - 70 && Math.abs(x + 0.5 - nx) < 19; // prettier-ignore
    expect(dem_(4, long)).toBeLessThan(12); // chỉ vài đốm sáng
    // vầng đạo: vòng gần khép kín quanh đầu, chỉ hở chỗ thân người
    const f = khung("KN-02", 5);
    const vong = Array.from({ length: 360 }, (_, i) => {
      const [x, y] = [nx + Math.cos((i * Math.PI) / 180) * 22, ny - 40 + Math.sin((i * Math.PI) / 180) * 22]; // prettier-ignore
      return f.data[(Math.floor(y) * f.w + Math.floor(x)) * 4 + 3]! > 150;
    });
    expect(vong.filter(Boolean).length / 360).toBeGreaterThan(0.75);
    // sen nở rộng dần
    const rong = [2, 3, 4].map((k) => {
      const X = loc(khung("KN-02", k), ([r, , b], a, _x, y) => a > 200 && r > 130 && b < 60 && y > ny - 8).map((p) => p[0]); // prettier-ignore
      return Math.max(...X) - Math.min(...X);
    });
    for (let i = 1; i < 3; i++) expect(rong[i]!).toBeGreaterThan(rong[i - 1]! + 8);
  });

  it("KN-03 Thất bại: vàng rồi ngả TÍM hẳn, vầng đạo vỡ thành SÁU mảnh rơi xuống", () => {
    const vang: Loc = ([r, g, b], a) => a > 150 && r > 180 && g > 120 && b < 110;
    const tim: Loc = ([r, g, b], a) => a > 150 && b > g + 60 && b > r;
    const [v, t] = [vang, tim].map((g) => moi("KN-03").map((f) => dem(f, g)));
    expect(v![0]!).toBeGreaterThan(100);
    for (const k of [2, 3, 4, 5]) expect(v![k]!).toBe(0);
    expect(t![0]!).toBe(0);
    expect(t![2]!).toBeGreaterThan(300);
    // vầng liền ở khung 1, nứt thành mảnh rời ở khung 3
    const [nx, ny] = KN["KN-03"]!.neo;
    const manhVanh = (k: number, r: number) => quangVong(khung("KN-03", k), nx, ny - 40, r, (_c, a, _x, y) => a > 90 && y < ny - 40); // prettier-ignore
    expect(manhVanh(1, 20)).toBe(1);
    expect(manhVanh(3, 26)).toBeGreaterThanOrEqual(2);
    // mảnh trên cùng rơi dần
    const dinh = [3, 4, 5, 6].map((k) => cao(khung("KN-03", k), ([r, g, b], a, x) => a > 90 && b > g + 30 && r > 100 && Math.abs(x - nx) < 26 && Math.abs(x - nx) > 11)); // prettier-ignore
    expect(dinh[3]!).toBeGreaterThan(dinh[1]! + 10);
  });

  it("KN-04 Hồn lìa xác: bóng hồn đi LÊN khỏi xác, có mặt nhắm mắt; sợi hồn còn nối ở khung 4, tới khung 6 đã đứt", () => {
    const [nx, ny] = KN["KN-04"]!.neo;
    // đỉnh = búi tóc (màu sẫm, đốm tàn sáng không có màu này)
    const dinh = [0, 1, 2, 3, 4, 5, 6].map((k) => cao(khung("KN-04", k), ([r, g, b], a, x) => a > 110 && r < 70 && g < 110 && b > 120 && Math.abs(x - nx) < 8)); // prettier-ignore
    for (let i = 1; i < 7; i++) expect(dinh[i]!).toBeLessThan(dinh[i - 1]! - 2);
    expect(dinh[0]! - dinh[6]!).toBeGreaterThan(45);
    // đi từ gấu áo xuống xác: mỗi hàng đều có nét (còn nối) hay có quãng trống (đứt)
    const trong = (k: number) => {
      const f = khung("KN-04", k);
      let n = 0;
      for (let y = dinh[k]! + 4; y < ny - 8; y++)
        if (!dem(f, (_c, a, x, v) => v === y && a > 60 && Math.abs(x - nx) < 16)) n++;
      return n;
    };
    expect(trong(3)).toBe(0);
    expect(trong(4)).toBe(0);
    expect(trong(6)).toBeGreaterThan(5);
    expect(dem(khung("KN-04", 4), ([r, g, b], a, _x, y) => a > 150 && r < 90 && g < 130 && b > 110 && y > dinh[4]! + 6 && y < dinh[4]! + 14)).toBeGreaterThan(3); // prettier-ignore
  });

  it("KN-05 Hồi sinh: giọt sáng rơi XUỐNG chân, sau đó chồi non mọc cao dần ở hai bên, giữa chừa cho người", () => {
    const [nx, ny] = KN["KN-05"]!.neo;
    const giot = [0, 1].map((k) => Math.max(...loc(khung("KN-05", k), ([, g], a, x, y) => a > 230 && g > 230 && Math.abs(x - nx) < 4 && y < ny - 6).map((p) => p[1]))); // prettier-ignore
    expect(giot[1]!).toBeGreaterThan(giot[0]! + 30);
    const la: Loc = ([r, g, b], a) => a > 200 && r < 100 && g > 80 && b < 140;
    const canh = [1, 2, 3, 4].map((k) => (dem(khung("KN-05", k), la) ? ny - cao(khung("KN-05", k), la) : 0)); // prettier-ignore
    expect(canh[0]).toBe(0);
    for (let i = 1; i < 4; i++) expect(canh[i]!).toBeGreaterThan(canh[i - 1]! + 4);
    const f = khung("KN-05", 5);
    expect(dem(f, (c, a, x, y) => la(c, a, x, y) && Math.abs(x + 0.5 - nx) < 9)).toBe(0);
    for (const s of [-1, 1]) expect(dem(f, (c, a, x, y) => la(c, a, x, y) && (x - nx) * s > 9)).toBeGreaterThan(120); // prettier-ignore
  });

  it("KN-06 Đầu thai: bánh xe SÁU màu sáu nan quay đều, rồi vành vỡ thành sáu mảnh và tan", () => {
    const [nx, ny] = KN["KN-06"]!.neo;
    const [x0, y0] = [nx, ny - 46];
    // nan: đo phía trên thân người (nửa dưới nan bị thân che là đúng)
    const nan = (k: number) => {
      const f = khung("KN-06", k);
      const g = Array.from({ length: 720 }, (_, i) => i / 2 - 180).filter((d) => {
        const [x, y] = [x0 + Math.cos((d * Math.PI) / 180) * 29, y0 + Math.sin((d * Math.PI) / 180) * 29]; // prettier-ignore
        return f.data[(Math.floor(y) * f.w + Math.floor(x)) * 4 + 3]! > 200;
      });
      const tam: number[] = [];
      for (const [i, d] of g.entries()) if (!i || d - g[i - 1]! > 8) tam.push(d);
      return tam;
    };
    expect(quangVong(khung("KN-06", 2), x0, y0, 29, (_c, a) => a > 200)).toBeGreaterThanOrEqual(5);
    // nan gần đỉnh nhất dịch ~15 độ mỗi khung
    const [a, b] = [nan(2), nan(3)].map((T) => T.filter((d) => d > -100 && d < -20)[0]!);
    expect(b! - a!).toBeGreaterThan(9);
    expect(b! - a!).toBeLessThan(21);
    const mau = new Set(
      loc(
        khung("KN-06", 2),
        (_c, al, x, y) => al > 225 && Math.hypot(x + 0.5 - x0, y + 0.5 - y0) > 38,
      ).map(([x, y]) => {
        // prettier-ignore
        const i = (y * 116 + x) * 4;
        return khung("KN-06", 2)
          .data.slice(i, i + 3)
          .join();
      }),
    );
    for (const c of [0xffe088, 0xf08848, 0x78c878, 0x88a0b0, 0xa070d8, 0xe85868])
      expect(mau.has([c >> 16, (c >> 8) & 255, c & 255].join()), c.toString(16)).toBe(true);
    // khung 6: giữa mỗi cung còn mảnh vành (mép màu ngà), sáu chỗ nối giữa hai cung đã hở; khung 2 thì chưa hở
    const nga: Loc = ([r, g, b], al) => al > 100 && r > 245 && g > 243 && b > 205 && b < 238;
    const coVanh = (k: number, le: number, rong: number) =>
      [0, 1, 2, 3, 4, 5].filter((c) => {
        const giua = -90 + (k * 0.26 * 180) / Math.PI + (c + le) * 60;
        return (
          dem(khung("KN-06", k), (m, al, x, y) => {
            const g = (Math.atan2(y + 0.5 - y0, x + 0.5 - x0) * 180) / Math.PI - giua;
            return nga(m, al, x, y) && Math.hypot(x + 0.5 - x0, y + 0.5 - y0) > 40 && Math.abs(((((g + 180) % 360) + 360) % 360) - 180) < rong; // prettier-ignore
          }) > 0
        );
      }).length;
    expect(coVanh(6, 0.5, 10)).toBe(6);
    expect(coVanh(6, 0, 10)).toBe(0);
    expect(coVanh(2, 0, 10)).toBeGreaterThanOrEqual(5); // một chỗ nối nằm sau thân người
  });

  it("KN-07 Đi vào cổng: kén tơ KHÉP dần quanh người, thành khe đứng rồi chụm một điểm", () => {
    const [nx, ny] = KN["KN-07"]!.neo;
    const ro: Loc = (_c, a) => a > 150;
    // bề rộng ở ngang ngực
    const rong = [1, 2, 3, 4, 5].map((k) => {
      const X = loc(khung("KN-07", k), (_c, a, _x, y) => a > 200 && Math.abs(y - ny + 44) < 3).map((p) => p[0]); // prettier-ignore
      return Math.max(...X) - Math.min(...X);
    });
    expect(rong[0]!).toBeGreaterThan(44);
    for (let i = 1; i < 5; i++) expect(rong[i]!).toBeLessThan(rong[i - 1]! - 4);
    // khe sáng: chiều cao cột giữa ngắn lại
    const cot = [5, 6].map((k) => dem(khung("KN-07", k), (c, a, x, y) => ro(c, a, x, y) && Math.floor(nx) === x)); // prettier-ignore
    expect(cot[0]!).toBeGreaterThan(55);
    expect(cot[1]!).toBeLessThan(cot[0]! / 2);
    expect(cot[1]!).toBeGreaterThan(8);
  });

  it("KN-08 Bước ra: từ một khe, hai vạt màn VÉN sang hai bên, lòng cửa trống cho người, gợn lan trước chân", () => {
    const [nx, ny] = KN["KN-08"]!.neo;
    // mép trong của màn ở gần gấu, từng bên
    const mep = (k: number, s: number) =>
      Math.min(...loc(khung("KN-08", k), ([r, g, b], a, x, y) => a > 180 && r > 240 && g > 240 && b > 240 && y > ny - 24 && y < ny - 14 && (x + 0.5 - nx) * s > 0).map(([x]) => Math.abs(x + 0.5 - nx))); // prettier-ignore
    expect(mep(0, 1)).toBeLessThan(3);
    for (const s of [-1, 1]) {
      const M = [1, 2, 3, 4].map((k) => mep(k, s));
      for (let i = 1; i < 4; i++) expect(M[i]!).toBeGreaterThan(M[i - 1]! + 3);
      expect(M[3]!).toBeGreaterThan(24);
    }
    expect(dem(khung("KN-08", 4), (_c, a, x, y) => a > 60 && Math.abs(x + 0.5 - nx) < 15 && y > ny - 48 && y < ny - 6)).toBe(0); // prettier-ignore
    const gon = [2, 3, 4].map((k) => Math.max(...loc(khung("KN-08", k), (_c, a, x) => a > 60 && Math.abs(x - nx) < 3).map((p) => p[1]))); // prettier-ignore
    for (let i = 1; i < 3; i++) expect(gon[i]!).toBeGreaterThan(gon[i - 1]!);
    expect(gon[2]!).toBeGreaterThan(ny + 6);
  });

  it("KN-09 Đồ tím: tinh thạch đi từ mặt đất LÊN trên đầu, loé BỐN cánh rồi rã", () => {
    const [nx, ny] = KN["KN-09"]!.neo;
    const tim: Loc = ([r, g, b], a) => a > 200 && b > 180 && r > 120 && g < 90;
    const y = [0, 1, 2, 3, 4].map((k) => {
      const P = loc(khung("KN-09", k), tim).map((p) => p[1]);
      return P.reduce((a, b) => a + b, 0) / P.length;
    });
    expect(y[0]!).toBeGreaterThan(ny - 10);
    for (let i = 1; i < 5; i++) expect(y[i]!).toBeLessThan(y[i - 1]! - 5);
    expect(y[4]!).toBeLessThan(ny - 54);
    expect(quangVong(khung("KN-09", 5), nx + 0.5, ny - 61.5, 12, (_c, a) => a > 150)).toBe(4);
    expect(
      [5, 6, 7].map(
        (k) => dem(khung("KN-09", k), ([r, g, b], a) => a > 200 && r < 60 && g < 40 && b < 90) > 20,
      ),
    ).toEqual([true, false, false]);
  });

  it("KN-10 Đồ cam: bảo châu lên đỉnh đầu, quạt hào quang nở ở nửa trên, hai dải lụa hai bên; rộng gấp rưỡi bậc tím", () => {
    const [nx, ny] = KN["KN-10"]!.neo;
    const vien: Loc = ([r, g, b], a) => a > 240 && r < 80 && g < 40 && b < 20; // viền châu
    const y = [0, 1, 2, 3, 4].map((k) => cao(khung("KN-10", k), vien));
    for (let i = 1; i < 5; i++) expect(y[i]!).toBeLessThan(y[i - 1]! - 3);
    expect(y[4]!).toBeLessThan(ny - 70);
    // tia: mười một, trừ tia giữa nằm sau bảo châu
    const cam: Loc = ([r, , b], a, _x, v) => a > 150 && r > 140 && b < 130 && v < ny - 27;
    expect(quangVong(khung("KN-10", 5), nx, ny - 30, 30, cam)).toBe(11);
    expect(dem(khung("KN-10", 2), (c, a, x, v) => cam(c, a, x, v) && x < nx - 12)).toBe(0);
    const lua: Loc = ([r, g], a, _x, v) => a > 200 && r > 245 && g > 225 && v > ny - 27 && v < ny - 4; // prettier-ignore
    for (const s of [-1, 1]) {
      const xa = (k: number) => Math.max(0, ...loc(khung("KN-10", k), (c, a, x, v) => lua(c, a, x, v) && (x - nx) * s > 12).map(([x]) => Math.abs(x - nx))); // prettier-ignore
      expect(xa(6)).toBeGreaterThan(40);
      expect(xa(4)).toBeLessThan(xa(6) - 10);
    }
    const rong = (ma: string) => {
      const X = moi(ma).flatMap((f) => loc(f, (_c, a) => a > 150).map((p) => p[0] - KN[ma]!.neo[0])); // prettier-ignore
      return Math.max(...X) - Math.min(...X);
    };
    expect(rong("KN-10")).toBeGreaterThan(rong("KN-09") * 1.5);
  });

  it("KN-11 Nhận nhiệm vụ: cuộn trục MỞ NGANG trên đầu, nét mực hiện dần, cuộn lại rồi bay vào ngực", () => {
    const [nx, ny] = KN["KN-11"]!.neo;
    const giay: Loc = ([r, g, b], a) => a > 240 && r === 0xff && g === 0xf4 && b === 0xd8;
    const rong = [1, 2, 3, 5].map((k) => {
      const X = loc(khung("KN-11", k), giay).map((p) => p[0]);
      return Math.max(...X) - Math.min(...X);
    });
    expect(rong[1]!).toBeGreaterThan(rong[0]! + 12);
    expect(rong[2]!).toBeGreaterThan(rong[1]! + 3);
    expect(rong[3]!).toBeLessThan(rong[2]! / 2);
    const muc = [1, 2, 3, 4].map((k) => dem(khung("KN-11", k), ([r, g, b], a) => a > 200 && r === 0x58 && g === 0x48 && b === 0x38)); // prettier-ignore
    expect(muc[0]).toBe(0);
    for (let i = 1; i < 4; i++) expect(muc[i]!).toBeGreaterThan(muc[i - 1]! + 8);
    // tờ giấy ở hẳn trên đầu; hai khung cuối đốm sáng xuống ngực
    expect(Math.max(...loc(khung("KN-11", 3), (_c, a) => a > 150).map((p) => p[1]))).toBeLessThan(ny - 46); // prettier-ignore
    const day = [5, 6, 7].map((k) => Math.max(...loc(khung("KN-11", k), (_c, a, x) => a > 60 && Math.abs(x - nx) < 3).map((p) => p[1]))); // prettier-ignore
    expect(day[1]!).toBeGreaterThan(day[0]! + 4);
    expect(day[2]!).toBeGreaterThan(day[1]! + 10);
  });

  it("KN-12 Trả nhiệm vụ: ấn son ĐÓNG xuống rồi nhấc, để lại dấu đỏ có nét đánh dấu trắng; tờ trục tan thành sao", () => {
    const [nx, ny] = KN["KN-12"]!.neo;
    const y0 = ny - 66;
    const num: Loc = ([r, g, b], a) => a > 200 && r === 0xff && g === 0x88 && b === 0x68; // mặt trên đế ấn
    const n = [0, 1, 2, 3].map((k) => cao(khung("KN-12", k), num));
    expect(n[1]!).toBeGreaterThan(n[0]! + 5);
    expect(n[2]!).toBeGreaterThan(n[1]! + 12);
    expect(n[3]!).toBeLessThan(n[2]! - 12);
    const trongO = (g: Loc) => (k: number) => dem(khung("KN-12", k), (c, a, x, y) => g(c, a, x, y) && Math.abs(x + 0.5 - nx) < 6 && Math.abs(y + 0.5 - y0 - 4) < 6); // prettier-ignore
    const son = trongO(([r, g, b], a) => a > 200 && r > 200 && g < 80 && b < 70);
    const trang = trongO(([r, g, b], a) => a > 200 && r > 250 && g > 240 && b > 225);
    expect([son(1), trang(1)]).toEqual([0, 0]); // chưa đóng thì tờ còn trơn
    for (const k of [3, 4, 5]) {
      expect(son(k)).toBeGreaterThan(70);
      expect(trang(k)).toBeGreaterThan(12);
    }
    expect(son(6)).toBe(0);
    expect(dem(khung("KN-12", 6), ([r, g], a) => a > 150 && r > 240 && g > 190)).toBeGreaterThan(30); // prettier-ignore
  });
});
