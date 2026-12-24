// HIỆU ỨNG VẼ RIÊNG TỪNG CHIÊU (QUYET_DINH_M3 mục 96.2, #2380): mỗi mã một hàm vẽ ở `client/scripts/hieu-ung/hu-<hệ>.mjs`.
// Kiểm khung chung (tất định, repo khớp bản sinh, tan hết, không cụt mép, nhẹ), KHÔNG dùng chung hình, và nét nhận dạng TỪNG chiêu.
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
interface Chieu {
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  pha?: { bay: [number, number]; trung: [number, number] };
  chu_thich: string;
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { HU_RIENG } = (await import(/* @vite-ignore */ url("../scripts/hieu-ung/hu.mjs").href)) as {
  HU_RIENG: Record<string, Chieu>;
};
const MA = Object.keys(HU_RIENG);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const DUYET = fs.readFileSync(fileURLToPath(url("../../docs/art/huong-moi/duyet.json")), "utf-8");

const nho = new Map<string, Khung>();
const khung = (ma: string, k: number) => {
  const key = `${ma}/${k}`;
  if (!nho.has(key)) nho.set(key, HU_RIENG[ma]!.ve(k));
  return nho.get(key)!;
};
/** Đếm điểm thoả `f(màu 0xRRGGBB, alpha, x, y)`. */
function dem(p: Khung, f: (c: number, a: number, x: number, y: number) => boolean) {
  let n = 0;
  for (let i = 0, j = 0; i < p.data.length; i += 4, j++)
    if (
      p.data[i + 3] &&
      f(
        (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!,
        p.data[i + 3]!,
        j % p.w,
        Math.floor(j / p.w),
      )
    )
      n++;
  return n;
}
const rgb = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255] as const;
const do_ = (c: number) => rgb(c)[0] > 120 && rgb(c)[1] < 90 && rgb(c)[2] < 120;
/** Số đoạn liền nhau thoả `f` trên một hàng (ngang) hoặc cột (dọc). */
function doan(p: Khung, truc: "hang" | "cot", vi: number, f: (c: number, a: number) => boolean) {
  let n = 0;
  let truoc = false;
  for (let t = 0; t < (truc === "hang" ? p.w : p.h); t++) {
    const i = (truc === "hang" ? vi * p.w + t : t * p.w + vi) * 4;
    const c = (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
    const nay = f(c, p.data[i + 3]!);
    if (nay && !truoc) n++;
    truoc = nay;
  }
  return n;
}

describe("hiệu ứng vẽ riêng: khung chung", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hur-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/hieu-ung/gen-hu.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it.each(MA)("%s: T.png + manifest trong repo khớp bản sinh, mã đúng tên / hệ / hình", (ma) => {
    const v = HU_RIENG[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([v.w * v.so_khung, v.h]);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(out).phuong_an[0]).toMatchObject({ co_goc: [v.w, v.h], so_khung: v.so_khung });
    const ten = new RegExp(`"ma":\\s*"${ma}",\\s*"doi_tuong":\\s*"([^"]+)"`).exec(DUYET)![1]!;
    expect(v.chu_thich.startsWith(`${ten}: VẼ RIÊNG`)).toBe(true);
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    // nhẹ: dải không rộng quá 2048 (trần ảnh điện thoại cũ), tệp <= 64 KiB
    expect(v.w * v.so_khung).toBeLessThanOrEqual(2048);
    expect(a.length).toBeLessThanOrEqual(64 * 1024);
  });

  it.each(MA)("%s: khung nào cũng đổi, khung cuối tan gần hết, không cụt ở mép khung", (ma) => {
    const v = HU_RIENG[ma]!;
    const nang = Array.from({ length: v.so_khung }, (_, k) => {
      const f = khung(ma, k);
      expect([f.w, f.h]).toEqual([v.w, v.h]);
      if (k) expect(Buffer.from(f.data).equals(Buffer.from(khung(ma, k - 1).data))).toBe(false);
      // mép phải / trên / dưới: gần như trống (mép trái là chỗ người dùng đứng / đuôi khí)
      const mep = dem(f, (_c, a, x, y) => a > 150 && (x === v.w - 1 || y === 0 || y === v.h - 1));
      expect(mep, `khung ${k}`).toBeLessThanOrEqual(6);
      let s = 0;
      for (let i = 3; i < f.data.length; i += 4) s += f.data[i]!;
      return s;
    });
    expect(nang.at(-1)! / Math.max(...nang)).toBeLessThan(0.45);
  });

  it("KHÔNG dùng khuôn chung: mỗi mã một hàm vẽ, và khung rõ nhất của hai chiêu bất kỳ chồng nhau dưới 60 %", () => {
    expect(new Set(MA.map((m) => HU_RIENG[m]!.ve)).size).toBe(MA.length);
    const N = 40;
    const bong = MA.map((ma) => {
      const v = HU_RIENG[ma]!;
      const ks = Array.from({ length: v.so_khung }, (_, k) => khung(ma, k));
      const f = ks.reduce((a, b) =>
        dem(b, (_c, q) => q > 200) > dem(a, (_c, q) => q > 200) ? b : a,
      );
      // co về ô bao rồi lấy lưới N x N, để đổi cỡ / dời chỗ không qua mặt được
      let [x0, y0, x1, y1] = [f.w, f.h, 0, 0];
      dem(f, (_c, a, x, y) => {
        if (a > 120)
          [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
        return false;
      });
      const o = new Uint8Array(N * N);
      dem(f, (_c, a, x, y) => {
        if (a > 120)
          o[
            Math.floor(((y - y0) / (y1 - y0 + 1)) * N) * N +
              Math.floor(((x - x0) / (x1 - x0 + 1)) * N)
          ] = 1;
        return false;
      });
      return o;
    });
    for (let i = 0; i < MA.length; i++)
      for (let j = 0; j < i; j++) {
        let chung = 0;
        let hop = 0;
        for (let q = 0; q < N * N; q++) {
          chung += bong[i]![q]! & bong[j]![q]!;
          hop += bong[i]![q]! | bong[j]![q]!;
        }
        expect(chung / hop, `${MA[i]} ~ ${MA[j]}`).toBeLessThan(0.6);
      }
  });
});

describe("hệ KIM: nét nhận dạng từng chiêu", () => {
  it("HU-01 Ưng Trảo: móng chim có vuốt sẫm sà từ trên xuống; khung 4 để lại BA rãnh cào", () => {
    const vuot = (k: number) =>
      dem(khung("HU-01", k), (c, a) => a > 200 && rgb(c)[0] < 0x90 && rgb(c)[2] < 0x30);
    expect(vuot(1)).toBeGreaterThan(60);
    const day = (k: number) => {
      let m = 0;
      dem(khung("HU-01", k), (_c, a, _x, y) => ((m = a > 150 ? Math.max(m, y) : m), false));
      return m;
    };
    expect(day(1)).toBeGreaterThan(day(0) + 10);
    // ba dải sáng ở tâm +-27 và giữa, hai khoảng xen kẽ gần như trống (chỉ cát / lông vũ)
    const dai = (yc: number) =>
      dem(khung("HU-01", 4), (_c, a, x, y) => a > 200 && x >= 64 && x < 74 && Math.abs(y - yc) < 4);
    for (const d of [-26, 0, 26]) expect(dai(56 + d)).toBeGreaterThan(25);
    for (const d of [-13, 13]) expect(dai(56 + d)).toBeLessThan(15);
  });
  it("HU-03 Bạch Kim Trảo: NĂM vuốt bạch kim ở khung 2, NĂM rãnh đỏ ở khung 4", () => {
    const [r, d] = [khung("HU-03", 2), khung("HU-03", 4)];
    // đếm trên nhiều hàng giữa bàn tay (mảnh bạch kim văng có thể chen thêm đoạn ở vài hàng)
    const hangNam = (f: Khung, g: (c: number, a: number) => boolean) => {
      let n = 0;
      for (let y = 50; y < 95; y++) if (doan(f, "hang", y, g) === 5) n++;
      return n;
    };
    expect(hangNam(r, (c, a) => a > 200 && rgb(c)[2] > 200)).toBeGreaterThanOrEqual(15);
    expect(hangNam(d, (c, a) => a > 100 && do_(c))).toBeGreaterThanOrEqual(30);
    expect(dem(khung("HU-03", 0), (c) => do_(c))).toBe(0);
  });
  it("HU-04 Thanh Vân Kiếm Khí: mũi kiếm khí tiến dần; mây trắng dạt HAI bên trục", () => {
    const mui = (k: number) => {
      let m = 0;
      dem(
        khung("HU-04", k),
        (_c, a, x, y) => ((m = y === 28 && a > 200 ? Math.max(m, x) : m), false),
      );
      return m;
    };
    for (const k of [1, 2, 3]) expect(mui(k)).toBeGreaterThan(mui(k - 1) + 40);
    const may = (b: number) =>
      dem(khung("HU-04", 3), (c, a, _x, y) => a > 200 && rgb(c)[0] > 225 && (y - 28) * b > 9);
    expect(may(1)).toBeGreaterThan(300);
    expect(may(-1)).toBeGreaterThan(150);
  });
  it("HU-05 Thu Thủy Kiếm Ảnh: ba lưỡi nước nối nhau, có lá phong đỏ cam", () => {
    const sang = (c: number, a: number) => a > 40 && Math.min(...rgb(c)) > 190;
    const cung = (k: number, R: number) =>
      dem(
        khung("HU-05", k),
        (c, a, x, y) => sang(c, a) && Math.abs(Math.hypot(x - 4, y - 88) - R) < 2.5,
      );
    expect(cung(0, 62)).toBeGreaterThan(20);
    expect(cung(0, 80) + cung(0, 98)).toBe(0);
    // ba cung ở bán kính 62 / 80 / 98 trên tia ngang qua người dùng
    const f = khung("HU-05", 4);
    for (const R of [62, 80, 98]) expect(cung(4, R)).toBeGreaterThan(60);
    expect(dem(f, (c, a) => a > 200 && rgb(c)[0] - rgb(c)[2] > 120)).toBeGreaterThan(100);
  });
  it("HU-06 Vạn Kiếm Quy Tông: hàng chục phi kiếm xoè (>= 12 hướng ở khung 4), kiếm luân quanh người ở khung 1", () => {
    const f = khung("HU-06", 4);
    const huong = new Set<number>();
    dem(f, (_c, a, x, y) => {
      const r = Math.hypot(x - 34, y - 148);
      if (a > 220 && r > 80) huong.add(Math.round(Math.atan2(y - 148, x - 34) / 0.05));
      return false;
    });
    expect(huong.size).toBeGreaterThanOrEqual(20);
    const luan = (g0: number) =>
      dem(khung("HU-06", 1), (_c, a, x, y) => {
        const r = Math.hypot(x - 34, y - 148);
        return a > 200 && r > 20 && r < 28 && Math.abs(Math.atan2(y - 148, x - 34) - g0) < 0.5;
      });
    for (const g of [-2.4, -1.2, 1.2, 2.4]) expect(luan(g)).toBeGreaterThan(12);
  });
  it("HU-07 Kim Thoa Xuyên Tâm: khung bay lặp khép kín là trâm vàng, khung trúng nở mẫu đơn đỏ rồi rụng", () => {
    const v = HU_RIENG["HU-07"]!;
    expect(v.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    const dodo = (k: number) =>
      dem(khung("HU-07", k), (c, a) => a > 100 && rgb(c)[0] - rgb(c)[1] > 90 && rgb(c)[2] > 40);
    expect(dodo(0)).toBeLessThan(40);
    expect(dodo(6)).toBeGreaterThan(700);
    expect(dodo(8)).toBeLessThan(dodo(6) * 0.6);
    expect(
      dem(
        khung("HU-07", 0),
        (c, a, x, y) => a === 255 && x > 44 && x < 76 && Math.abs(y - 42) < 3 && rgb(c)[0] > 200,
      ),
    ).toBeGreaterThan(60);
  });
  it("HU-08 Thực Giáp Phi Tán: mảnh giáp xám bị ăn mòn dần tới gần hết, có bọ mai đỏ và bụi gỉ", () => {
    const giap = (k: number) =>
      dem(khung("HU-08", k), (c, a) => a === 255 && [0xb8c2d0, 0x8a94a8, 0x5e677c].includes(c));
    for (const k of [3, 4, 5, 6]) expect(giap(k)).toBeLessThan(giap(k - 1));
    expect(giap(2)).toBeGreaterThan(300);
    expect(giap(6)).toBeLessThan(giap(2) * 0.25);
    expect(dem(khung("HU-08", 3), (c, a) => a === 255 && c === 0x8c3420)).toBeGreaterThan(40);
    expect(
      dem(khung("HU-08", 3), (c, a) => a > 100 && a < 255 && rgb(c)[0] > rgb(c)[2] + 60),
    ).toBeGreaterThan(1500);
  });
  it("HU-09 Phi Kiếm Tam Liên: BA thanh ba màu (vàng, bạc, đồng đỏ), rời tay lệch nhịp", () => {
    const thanh = (k: number) =>
      [0xe8a830, 0x8ea4c4, 0xd4683c].map((m) =>
        dem(khung("HU-09", k), (c, a) => a > 200 && c === m),
      );
    expect(thanh(0)[0]).toBeGreaterThan(30);
    expect(thanh(0).slice(1)).toEqual([0, 0]);
    for (const n of thanh(3)) expect(n).toBeGreaterThan(25);
  });
  it("HU-88 Tâm Kiếm Vô Hình: đầu chiêu không thấy kiếm, rồi khe mực đen mở dọc tầm; cánh hoa vẫn rơi", () => {
    const muc = (k: number) =>
      dem(khung("HU-88", k), (c, a, x) => a === 255 && c === 0x14101f && x > 40);
    expect(muc(0) + muc(1)).toBe(0);
    expect(muc(4)).toBeGreaterThan(900);
    expect(muc(5)).toBeLessThan(muc(4) * 0.6);
    // viền kiếm vàng chỉ lộ đúng khung 3
    const vien = (k: number) =>
      dem(khung("HU-88", k), (c, a, x) => a === 255 && c === 0xf0cc70 && x > 110);
    expect(vien(3)).toBeGreaterThan(200);
    expect(vien(2)).toBeLessThan(40);
  });
});

describe("hệ MỘC: nét nhận dạng từng chiêu", () => {
  const mau = (ma: string, k: number, ds: number[], a0 = 200) =>
    dem(khung(ma, k), (c, a) => a > a0 && ds.includes(c));
  const xaNhat = (ma: string, k: number) => {
    let m = 0;
    dem(khung(ma, k), (_c, a, x) => ((m = a > 200 ? Math.max(m, x) : m), false));
    return m;
  };
  it("HU-10 Thanh Tùng Phi Châm: loạt lá kim bay xa dần tới gần hết tầm, nhựa xanh chỉ loang SAU khi ghim", () => {
    for (const k of [1, 2, 3])
      expect(xaNhat("HU-10", k)).toBeGreaterThan(xaNhat("HU-10", k - 1) + 30);
    expect(xaNhat("HU-10", 4)).toBeGreaterThan(225);
    const nhua = (k: number) =>
      dem(khung("HU-10", k), (c, a) => a > 120 && rgb(c)[2] > rgb(c)[0] + 70);
    expect(nhua(0)).toBe(0);
    expect(nhua(4)).toBeGreaterThan(nhua(2) * 2);
  });
  it("HU-11 Triền Xà Tỏa Hầu: rắn quấn ba vòng rồi SIẾT, vòng quấn hẹp lại ở khung 5", () => {
    // mép phải của vòng quấn (viền sẫm, dưới cổ rắn)
    const mep = (k: number) => {
      let m = 0;
      dem(
        khung("HU-11", k),
        (c, a, x, y) => (
          (m = a === 255 && c === 0x0c2414 && y > 56 && y < 82 ? Math.max(m, x) : m),
          false
        ),
      );
      return m;
    };
    expect(mep(3)).toBeGreaterThan(94);
    expect(mep(5)).toBeLessThan(mep(3) - 6);
    // ba khoang bụng nhạt chồng nhau ở cột giữa
    expect(
      doan(khung("HU-11", 3), "cot", 72, (c, a) => a === 255 && c === 0xf0f4b0),
    ).toBeGreaterThanOrEqual(3);
  });
  it("HU-12 Hắc Sa Chưởng: bàn tay dựng NĂM ngón bằng cát đen; độc lục chỉ hiện từ lúc in; cuối chiêu cát chảy xuống", () => {
    const den = (c: number, a: number) =>
      a === 255 && Math.max(...rgb(c)) < 0x90 && rgb(c)[2] >= rgb(c)[1];
    // hàng ngang qua các ngón: bốn ngón dài; ngón cái thấp hơn, tách bên trái
    const f = khung("HU-12", 2);
    expect(doan(f, "hang", 54, den)).toBe(4);
    expect(dem(f, (c, a, x, y) => den(c, a) && x < 32 && y > 66 && y < 82)).toBeGreaterThan(40);
    const luc = (k: number) =>
      dem(khung("HU-12", k), (c, a) => a > 150 && rgb(c)[1] > rgb(c)[2] + 60);
    expect(luc(0) + luc(1) + luc(2)).toBe(0);
    expect(luc(3)).toBeGreaterThan(800);
    const thap = (k: number) => dem(khung("HU-12", k), (_c, a, _x, y) => a > 100 && y > 118);
    expect(thap(6)).toBeGreaterThan(thap(4) + 100);
  });
  it("HU-13 Thiềm Tô Liệu Thương: cóc mắt vàng ngồi dưới chân; nhựa trắng dâng dần lên quanh người, giữa thân vẫn thoáng", () => {
    const mat = dem(khung("HU-13", 2), (c, a, _x, y) => a === 255 && c === 0xffc838 && y > 78);
    expect(mat).toBeGreaterThan(20);
    const dinh = (k: number) => {
      const f = khung("HU-13", k);
      let m = f.h;
      dem(
        f,
        (c, a, _x, y) => ((m = a > 200 && Math.min(...rgb(c)) > 200 ? Math.min(m, y) : m), false),
      );
      return m;
    };
    for (const k of [2, 3, 4]) expect(dinh(k)).toBeLessThan(dinh(k - 1));
    // thân người (cột giữa, từ ngực tới đùi) không bị che quá nửa
    const che = dem(
      khung("HU-13", 4),
      (_c, a, x, y) => a > 200 && x >= 32 && x < 56 && y >= 30 && y < 76,
    );
    expect(che).toBeLessThan(24 * 46 * 0.5);
  });
  it("HU-14 Đoạn Trường Chỉ: hai sợi lục tím xoắn suốt tầm rồi ĐỨT ở giữa", () => {
    const giua = (k: number) =>
      dem(khung("HU-14", k), (_c, a, x, y) => a > 200 && x >= 132 && x < 152 && y > 12 && y < 52);
    expect(giua(4)).toBeGreaterThan(150);
    expect(giua(5)).toBeLessThan(giua(4) * 0.2);
    for (const x0 of [40, 180]) {
      const f = khung("HU-14", 5);
      const o = (g: (c: number) => boolean) =>
        dem(f, (c, a, x) => a > 200 && x >= x0 && x < x0 + 50 && g(c));
      expect(o((c) => rgb(c)[1] > rgb(c)[2] + 60)).toBeGreaterThan(100);
      expect(o((c) => rgb(c)[2] > rgb(c)[1] + 60)).toBeGreaterThan(60);
    }
  });
  it("HU-15 Khô Mộc Phùng Xuân: hai cành khô mọc trước, hoa hồng chỉ nở sau; lòng vòm thoáng để thấy người", () => {
    const hoa = (k: number) =>
      dem(khung("HU-15", k), (c, a) => a > 200 && rgb(c)[0] > 215 && rgb(c)[2] > 140);
    const go = (k: number) => mau("HU-15", k, [0x5c5048, 0x9c8c7c]);
    for (const k of [1, 2]) expect(go(k)).toBeGreaterThan(go(k - 1));
    expect(hoa(0) + hoa(1) + hoa(2)).toBe(0);
    expect(hoa(5)).toBeGreaterThan(500);
    const long = dem(
      khung("HU-15", 5),
      (_c, a, x, y) => a > 200 && x >= 36 && x < 76 && y >= 42 && y < 94,
    );
    expect(long).toBeLessThan(40 * 52 * 0.15);
  });
  it("HU-16 Mạn Đà Hoa Vũ: tay áo trước, rồi hơn mười bông trắng họng lục RẢI khắp quạt (không dồn một cột)", () => {
    const hong = (k: number) => {
      const o = new Set<string>();
      dem(khung("HU-16", k), (c, a, x, y) => {
        if (a === 255 && c === 0x4c9850) o.add(`${Math.floor(x / 9)},${Math.floor(y / 9)}`);
        return false;
      });
      return [...o].map((s) => +s.split(",")[0]!);
    };
    expect(hong(0)).toEqual([]);
    const cot = hong(5);
    expect(cot.length).toBeGreaterThanOrEqual(10);
    expect(Math.max(...cot) - Math.min(...cot)).toBeGreaterThanOrEqual(5);
  });
  it("HU-17 Mê Hồn Hương: ba làn khói cuộn đầu trải từ trên xuống; tơ hợp hoan ngọn vàng nở dần", () => {
    const f = khung("HU-17", 3);
    const o = (y0: number) => dem(f, (_c, a, x, y) => a > 100 && x > 66 && y >= y0 && y < y0 + 36);
    for (const y0 of [8, 64, 120]) expect(o(y0)).toBeGreaterThan(150);
    const vang = (k: number) => mau("HU-17", k, [0xffe48c]);
    expect(vang(0) + vang(1)).toBe(0);
    expect(vang(4)).toBeGreaterThan(vang(3));
    expect(vang(4)).toBeGreaterThan(100);
  });
  it("HU-18 Độc Đằng Phục: khung 0 chỉ là lá khô + mầm nhỏ; dây leo gai bật ra gần hết bán kính rồi HÉO thành nâu", () => {
    const day = [0x5c9c2c, 0x2c5c1c, 0xb0e058];
    expect(mau("HU-18", 0, day)).toBeLessThan(60);
    expect(mau("HU-18", 4, day)).toBeGreaterThan(2500);
    expect(mau("HU-18", 7, day)).toBe(0);
    expect(mau("HU-18", 7, [0x847034, 0x544420, 0xb8a464], 100)).toBeGreaterThan(0);
    let R = 0;
    dem(
      khung("HU-18", 4),
      (c, a, x, y) => (
        (R = a > 200 && day.includes(c) ? Math.max(R, Math.hypot(x - 88, y - 88)) : R),
        false
      ),
    );
    expect(R).toBeGreaterThan(62);
    expect(R).toBeLessThan(86);
  });
});

describe("hệ THỦY + HỎA: nét nhận dạng từng chiêu", () => {
  const mau = (ma: string, k: number, ds: number[], a0 = 200) =>
    dem(khung(ma, k), (c, a) => a > a0 && ds.includes(c));
  /** Mép xa nhất (x lớn nhất) / cao nhất (y nhỏ nhất) của các điểm thoả `f`. */
  const bien = (
    ma: string,
    k: number,
    truc: "phai" | "tren",
    f: (c: number, a: number) => boolean = (_c, a) => a > 200,
  ) => {
    let m = truc === "phai" ? 0 : 9999;
    dem(khung(ma, k), (c, a, x, y) => {
      if (f(c, a)) m = truc === "phai" ? Math.max(m, x) : Math.min(m, y);
      return false;
    });
    return m;
  };
  it("HU-19 Hồi Xuân: vết thương đỏ khép dần tới hết; rèm nước hai bên, giữa thân thoáng; mầm xanh chỉ mọc SAU nước", () => {
    const thuong = (k: number) =>
      dem(khung("HU-19", k), (c, a) => a > 200 && rgb(c)[0] - rgb(c)[2] > 90 && rgb(c)[1] < 110);
    expect(thuong(1)).toBeGreaterThan(60);
    expect(thuong(4)).toBeLessThan(thuong(1) * 0.7);
    expect(thuong(5)).toBe(0);
    const mam = (k: number) => mau("HU-19", k, [0xb4f470, 0x4cb848]);
    expect(mam(3)).toBe(0);
    expect(mam(5)).toBeGreaterThan(80);
    const che = dem(
      khung("HU-19", 3),
      (_c, a, x, y) => a > 200 && x >= 34 && x < 62 && y >= 46 && y < 92,
    );
    expect(che).toBeLessThan(28 * 46 * 0.2);
  });
  it("HU-20 Hủ Thủy Kình: đầu sóng tiến dần tới gần hết tầm, sập rồi mới loang rêu", () => {
    for (const k of [1, 2, 3])
      expect(bien("HU-20", k, "phai")).toBeGreaterThan(bien("HU-20", k - 1, "phai") + 8);
    const reu = (k: number) => mau("HU-20", k, [0x7cb04c], 150);
    expect(reu(3)).toBe(0);
    expect(reu(5)).toBeGreaterThan(150);
    // sóng dựng có chân sẫm phía dưới ngọn
    expect(mau("HU-20", 3, [0x10302c])).toBeGreaterThan(100);
    expect(mau("HU-20", 5, [0x10302c])).toBe(0);
  });
  it("HU-21 Âm Thi Độc Chưởng: ba cánh tay tím trồi cao dần; thịt rữa hết thì chỉ còn xương", () => {
    for (const k of [1, 2, 3])
      expect(bien("HU-21", k, "tren")).toBeLessThan(bien("HU-21", k - 1, "tren") - 10);
    const tim = (c: number, a: number) => a > 200 && [0x3c2050, 0x6c3c84, 0xa070b0].includes(c);
    const thit = (k: number) => dem(khung("HU-21", k), tim);
    const xuong = (k: number) => mau("HU-21", k, [0xe8e0c4]);
    // hàng ngang dưới cổ tay cắt đúng ba cánh tay (viền tối ngăn cách từng tay)
    const f = khung("HU-21", 3);
    const o = new Set<number>();
    dem(f, (c, a, x, y) => {
      if (y === 100 && tim(c, a)) o.add(x < 48 ? 0 : x < 78 ? 1 : 2);
      return false;
    });
    expect(o.size).toBe(3);
    expect(xuong(3)).toBe(0);
    expect(thit(5)).toBeLessThan(thit(3) * 0.6);
    expect(thit(6)).toBeLessThan(thit(3) * 0.05);
    expect(xuong(6)).toBeGreaterThan(300);
  });
  it("HU-23 Liệt Hỏa Kiếm: kiếm bổ từ trên xuống dưới; vết bỏng còn cháy sau khi kiếm đã mất", () => {
    const luoi = (k: number) => {
      let [n, s] = [0, 0];
      dem(khung("HU-23", k), (c, a, _x, y) => {
        if (a > 100 && c === 0xd88060) [n, s] = [n + 1, s + y];
        return false;
      });
      return [n, s / n] as const;
    };
    for (const k of [1, 2, 3]) expect(luoi(k)[1]).toBeGreaterThan(luoi(k - 1)[1] + 10);
    expect(luoi(5)[0]).toBe(0);
    const chay = (k: number) =>
      dem(khung("HU-23", k), (c, a) => a > 180 && rgb(c)[0] > 200 && rgb(c)[2] < 100);
    expect(chay(5)).toBeGreaterThan(400);
    expect(chay(7)).toBeLessThan(chay(5) * 0.3);
  });
  it("HU-24 Liệt Diễm Chưởng: NĂM luồng lửa tách nhau, rời khỏi lòng bàn tay ở khung 5", () => {
    // đếm LÕI vàng / trắng của luồng (gai lửa hai bên màu cam, không tính) trên cung tròn quanh chỗ người dùng
    const luong = (k: number, R: number) => {
      const f = khung("HU-24", k);
      let n = 0;
      let truoc = false;
      for (let g = -1.2; g <= 1.2; g += 0.01) {
        const i = (Math.floor(72 + Math.sin(g) * R) * f.w + Math.floor(6 + Math.cos(g) * R)) * 4;
        const nay = f.data[i + 3]! > 200 && f.data[i]! > 230 && f.data[i + 1]! > 180;
        if (nay && !truoc) n++;
        truoc = nay;
      }
      return n;
    };
    expect(luong(3, 42)).toBe(5);
    const gan = (k: number) =>
      dem(khung("HU-24", k), (_c, a, x, y) => a > 200 && Math.hypot(x - 6, y - 72) < 24);
    expect(gan(2)).toBeGreaterThan(300);
    expect(gan(5)).toBeLessThan(20);
  });
  it("HU-25 Xích Tước Phù: nét phù dài dần, rồi hoá chim sải cánh đối xứng, cuối cùng vỡ thành lông", () => {
    const net = (k: number) => mau("HU-25", k, [0xff7050]);
    expect(net(0)).toBeGreaterThan(40);
    for (const k of [1, 2]) expect(net(k)).toBeGreaterThan(net(k - 1) + 40);
    expect(net(5)).toBe(0);
    // sải cánh rộng dần, hai cánh gần đối xứng qua trục bay
    const canh = (k: number, h: number) =>
      dem(khung("HU-25", k), (_c, a, _x, y) => a > 200 && (y - 124) * h > 20);
    expect(canh(4, 1)).toBeGreaterThan(500);
    expect(canh(6, 1)).toBeGreaterThan(canh(4, 1) * 1.5);
    expect(canh(5, 1) / canh(5, -1)).toBeGreaterThan(0.9);
    expect(canh(5, 1) / canh(5, -1)).toBeLessThan(1.1);
    expect(bien("HU-25", 6, "phai")).toBeGreaterThan(bien("HU-25", 4, "phai") + 40);
    // mỏ chim (màu sẫm) chỉ có khi còn là chim
    expect(mau("HU-25", 6, [0x5c1010])).toBeGreaterThan(15);
    expect(mau("HU-25", 7, [0x5c1010])).toBe(0);
  });
  it("HU-26 Phượng Minh Cầu Hoàng: đàn có trước, rồi ĐÔI chim hai màu đối nhau qua tâm vòng lượn", () => {
    const go = (k: number) => mau("HU-26", k, [0x34181c, 0x5c2c24]);
    expect(go(0)).toBeGreaterThan(300);
    expect(go(7)).toBe(0);
    const tam = (k: number, m: number) => {
      let [n, sx, sy] = [0, 0, 0];
      dem(khung("HU-26", k), (c, a, x, y) => {
        if (a > 200 && c === m) [n, sx, sy] = [n + 1, sx + x, sy + y];
        return false;
      });
      return { n, x: sx / n, y: sy / n };
    };
    const [HONG, CAM] = [0xe84c84, 0xff8428];
    expect(tam(0, HONG).n + tam(0, CAM).n).toBe(0);
    for (const k of [3, 4, 5]) {
      const [a, b] = [tam(k, HONG), tam(k, CAM)];
      expect(Math.min(a.n, b.n)).toBeGreaterThan(200);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(35);
    }
  });
});

describe("hệ THỔ: nét nhận dạng từng chiêu", () => {
  const mau = (ma: string, k: number, ds: number[], a0 = 200) =>
    dem(khung(ma, k), (c, a) => a > a0 && ds.includes(c));
  const VIEN = 0x1c1614; // viền đá
  /** Trọng tâm + số điểm của các điểm thoả `f`. */
  const tam = (
    ma: string,
    k: number,
    f: (c: number, a: number, x: number, y: number) => boolean,
  ) => {
    let [n, sx, sy] = [0, 0, 0];
    dem(khung(ma, k), (c, a, x, y) => {
      if (f(c, a, x, y)) [n, sx, sy] = [n + 1, sx + x, sy + y];
      return false;
    });
    return { n, x: sx / n, y: sy / n };
  };
  const DAT = [0x3c2c20, 0x64492f, 0x8c6c48, 0xb4946a, 0xdcc49c];
  const HOA_CUONG = [0x2c3038, 0x484e5a, 0x6a727e, 0x949ca4, 0xc8ccd0];
  it("HU-28 Bôn Thạch Quyền: tảng đá lăn tới dần, chỉ loé trắng lúc va, rồi vỡ rải rộng", () => {
    const da = (k: number) => tam("HU-28", k, (c, a) => a === 255 && DAT.includes(c));
    for (const k of [1, 2, 3]) expect(da(k).x).toBeGreaterThan(da(k - 1).x + 6);
    const loe = (k: number) => mau("HU-28", k, [0xffffff]);
    expect(loe(3)).toBe(0);
    expect(loe(4)).toBeGreaterThan(60);
    expect(da(6).n).toBeLessThan(da(3).n * 0.7);
  });
  it("HU-29 Trọng Nhạc Trảm: kiếm sắt đen bổ xuống, đội núi tuyết; đất chỉ dựng phiến hai bên SAU khi chạm", () => {
    const kiem = (k: number) =>
      tam("HU-29", k, (c, a) => a === 255 && [0x3c4250, 0x262a36, 0x5c6474].includes(c));
    for (const k of [1, 2, 3]) expect(kiem(k).y).toBeGreaterThan(kiem(k - 1).y + 3);
    expect(dem(khung("HU-29", 2), (c, a) => a > 200 && c === 0xf0f4f4)).toBeGreaterThan(100);
    const dat = (k: number, h: number) =>
      dem(khung("HU-29", k), (c, a, _x, y) => a === 255 && DAT.includes(c) && (y - 94) * h > 12);
    expect(dat(2, 1) + dat(2, -1)).toBe(0);
    for (const h of [-1, 1]) expect(dat(4, h)).toBeGreaterThan(150);
  });
  it("HU-30 Cửu Cung Khốn Sát: đủ CHÍN bia theo lưới, số chấm đúng Lạc Thư (mỗi hàng / cột cộng 15), vách nối sau", () => {
    const f = khung("HU-30", 5);
    const so = [4, 9, 2, 3, 5, 7, 8, 1, 6].map((n, i) => {
      const [x, y] = [112 + ((i % 3) - 1) * 60, 120 + (Math.floor(i / 3) - 1) * 60];
      // mỗi chấm 2x2
      const cham = dem(
        f,
        (c, a, px, py) =>
          a === 255 && c === 0xffffe0 && Math.abs(px - x) < 9 && py > y - 32 && py < y - 8,
      );
      expect(cham, `bia ${i}`).toBe(n * 4);
      return n;
    });
    for (let i = 0; i < 3; i++) {
      expect(so[i * 3]! + so[i * 3 + 1]! + so[i * 3 + 2]!).toBe(15);
      expect(so[i]! + so[i + 3]! + so[i + 6]!).toBe(15);
    }
    const vach = (k: number) => mau("HU-30", k, DAT);
    expect(vach(1)).toBe(0);
    expect(vach(5)).toBeGreaterThan(3000);
  });
  it("HU-31 Vân Thạch Trận: vòng phiến đá trắng KHÉP dần vào giữa rồi vỡ, lúc vỡ mới văng mảnh giáp đồng", () => {
    const xa = (k: number) => {
      let [n, s] = [0, 0];
      dem(khung("HU-31", k), (c, a, x) => {
        if (a === 255 && c === 0xdce0e8) [n, s] = [n + 1, s + Math.abs(x - 122)];
        return false;
      });
      return s / n;
    };
    for (const k of [2, 3, 4]) expect(xa(k)).toBeLessThan(xa(k - 1) - 8);
    const dong = (k: number) => mau("HU-31", k, [0xffd888, 0xc07830]);
    expect(dong(3)).toBe(0);
    expect(dong(5)).toBeGreaterThan(60);
  });
  it("HU-32 Bàn Thạch Hộ Thể: đá ghép từ đất lên thành lớp giáp, khoảng mặt để hở; đao toé lửa hai phía", () => {
    const da = (k: number) =>
      tam("HU-32", k, (c, a) => a === 255 && (HOA_CUONG.includes(c) || c === VIEN));
    for (const k of [1, 2]) expect(da(k).y).toBeLessThan(da(k - 1).y - 5);
    const mat = dem(
      khung("HU-32", 5),
      (_c, a, x, y) => a > 200 && x >= 46 && x < 58 && y >= 50 && y < 58,
    );
    expect(mat).toBeLessThan(12 * 8 * 0.4);
    const lua = (k: number) => tam("HU-32", k, (c, a) => a > 200 && c === 0xffa030);
    expect(lua(2).n).toBe(0);
    expect(lua(3).x).toBeGreaterThan(52 + 15);
    expect(lua(4).x).toBeLessThan(52 - 15);
  });
  it("HU-33 Liệt Địa Nhất Quyền: nắm đấm rơi xuống rồi đất mới nứt; khí vàng HÚT gần dần về tay", () => {
    const tay = (k: number) => tam("HU-33", k, (c, a) => a > 180 && HOA_CUONG.includes(c));
    expect(tay(2).y).toBeGreaterThan(tay(1).y + 20);
    const nut = (k: number) => mau("HU-33", k, [0x140e0c]);
    expect(nut(1)).toBe(0);
    expect(nut(4)).toBeGreaterThan(150);
    const khi = (k: number) => {
      let m = 0;
      dem(khung("HU-33", k), (c, a, x, y) => {
        if (a > 200 && c === 0xf0b040) m = Math.max(m, Math.hypot(x - 92, y - 94));
        return false;
      });
      return m;
    };
    for (const k of [5, 6]) expect(khi(k)).toBeLessThan(khi(k - 1) - 10);
  });
  it("HU-34 Phân Nhạc Trảm: đồi liền một khối, chém xong TÁCH đôi (giữa trống), rồi sụp thấp", () => {
    // khe giữa hai nửa, đo ở lưng đồi; bỏ qua vệt kiếm trắng
    const giua = (k: number) =>
      dem(
        khung("HU-34", k),
        (c, a, x, y) => a === 255 && DAT.includes(c) && Math.abs(x - 66) < 5 && y > 150 && y < 180,
      );
    expect(giua(1)).toBeGreaterThan(150);
    expect(giua(3)).toBeLessThan(giua(1) * 0.1);
    const cao = (k: number) => dem(khung("HU-34", k), (_c, a, _x, y) => a > 200 && y < 110);
    expect(cao(1)).toBeGreaterThan(1000);
    expect(cao(6) + cao(7)).toBe(0);
  });
  it("HU-35 Thiết Sa Chưởng: giáp nguyên trước, in bàn tay NĂM ngón sáng rồi nguội; cát sắt từ đỏ thành đen", () => {
    const sang = (c: number) => c === 0xfff0c0 || c === 0xffb040;
    const trongGiap = (k: number) =>
      dem(khung("HU-35", k), (c, a, x) => a === 255 && sang(c) && x > 66);
    expect(trongGiap(2)).toBeLessThan(20);
    expect(trongGiap(4)).toBeGreaterThan(300);
    // bốn ngón dài trên một hàng ngang; ngón cái tách bên trái, thấp hơn
    expect(doan(khung("HU-35", 4), "hang", 50, (c, a) => a === 255 && c === 0xffb040)).toBe(4);
    expect(
      dem(
        khung("HU-35", 4),
        (c, a, x, y) => a === 255 && c === 0xffb040 && x < 70 && y > 58 && y < 72,
      ),
    ).toBeGreaterThan(10);
    const den = (k: number) =>
      dem(khung("HU-35", k), (c, a, x) => a > 150 && c === 0x24242c && x < 56);
    expect(den(3)).toBeLessThan(8);
    expect(den(6)).toBeGreaterThan(den(3) * 5 + 20);
  });
  it("HU-36 Chướng Vụ Phong Lâm: đủ NĂM màu chướng khí gom về tay trước, rồi sương vàng + cây khô mới phủ ra", () => {
    const nam = [0xa8d060, 0xb8c0c4, 0x9c9ce8, 0x58c8a4, 0xe0c8ec];
    for (const c of nam) expect(mau("HU-36", 1, [c]), c.toString(16)).toBeGreaterThan(60);
    const vang = (k: number) =>
      dem(khung("HU-36", k), (c, a, x) => a > 150 && x > 40 && rgb(c)[0] > 200 && rgb(c)[2] < 120);
    expect(vang(1)).toBe(0);
    expect(vang(6)).toBeGreaterThan(1200);
    expect(vang(6)).toBeGreaterThan(vang(4));
    const cay = (k: number) =>
      dem(khung("HU-36", k), (c, a) => a > 150 && Math.max(...rgb(c)) < 0x50);
    expect(cay(2)).toBe(0);
    expect(cay(6)).toBeGreaterThan(500);
  });
  it("HU-37 Phá Sơn Nhất Kích: BA khung gồng không có nứt đất, bóng đổ phình; núi cắm xuống mới toác khe dài", () => {
    const bong = (k: number) => dem(khung("HU-37", k), (c, a) => a < 200 && c === 0x120e0e);
    for (const k of [1, 2]) expect(bong(k)).toBeGreaterThan(bong(k - 1) * 1.5);
    const khe = (k: number) => mau("HU-37", k, [0x140c0a, 0x1c100c, 0x8c3818]);
    expect(khe(0) + khe(1) + khe(2)).toBe(0);
    expect(khe(6)).toBeGreaterThan(900);
    // khe chạy ngang gần hết vùng trúng
    const xs: number[] = [];
    dem(khung("HU-37", 6), (c, a, x) => (a > 200 && c === 0x140c0a && xs.push(x), false));
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(130);
    const nui = (k: number) =>
      dem(khung("HU-37", k), (c, a, _x, y) => a === 255 && HOA_CUONG.includes(c) && y < 80);
    expect(nui(0)).toBe(0);
    expect(nui(3)).toBeGreaterThan(2500);
    expect(nui(6)).toBeLessThan(100);
  });
});

type Loc = (c: number, a: number, x: number, y: number) => boolean;
/** Số điểm, trọng tâm và khoảng ngang / dọc của các điểm thoả `f`. */
const do1 = (ma: string, k: number, f: Loc) => {
  const r = { n: 0, x: 0, y: 0, x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  dem(khung(ma, k), (c, a, x, y) => {
    if (!f(c, a, x, y)) return false;
    r.n++;
    r.x += x;
    r.y += y;
    [r.x0, r.x1] = [Math.min(r.x0, x), Math.max(r.x1, x)];
    [r.y0, r.y1] = [Math.min(r.y0, y), Math.max(r.y1, y)];
    return true;
  });
  return { ...r, x: r.x / r.n, y: r.y / r.n };
};
/** Số cụm liền (8 hướng) có ít nhất `it_` điểm thoả `f`. */
const cum = (ma: string, k: number, f: Loc, it_: number) => {
  const p = khung(ma, k);
  const co = new Set<number>();
  dem(p, (c, a, x, y) => (f(c, a, x, y) && co.add(y * p.w + x), false));
  let n = 0;
  for (const goc of co) {
    co.delete(goc);
    const cho = [goc];
    let s = 0;
    while (cho.length) {
      const q = cho.pop()!;
      s++;
      for (const d of [-1, 1, -p.w, p.w, -p.w - 1, -p.w + 1, p.w - 1, p.w + 1])
        if (co.delete(q + d)) cho.push(q + d);
    }
    if (s >= it_) n++;
  }
  return n;
};
const dac: Loc = (_c, a) => a > 150;

describe("hệ BĂNG + PHONG: nét nhận dạng từng chiêu", () => {
  it("HU-39 Lạc Tuyết Phân Phi: một nhát vung sát người, rồi TÁCH thành hàng chục mũi rời toả quạt", () => {
    const xa = (k: number) => do1("HU-39", k, (_c, a, x) => a > 150 && x > 100).n;
    expect(cum("HU-39", 0, dac, 20)).toBe(1);
    expect(xa(0)).toBe(0);
    expect(xa(4)).toBeGreaterThan(400);
    expect(cum("HU-39", 5, dac, 6)).toBeGreaterThan(45);
    const r = do1("HU-39", 5, dac);
    expect(r.y1 - r.y0).toBeGreaterThan(200);
  });
  it("HU-40 Hàn Quang Tiễn: kéo cung trước, tia bay ngang, đích chỉ đông băng SAU khi trúng và cung đã tan", () => {
    const cung = (k: number) => do1("HU-40", k, (_c, a, x) => a > 150 && x < 30).n;
    const dich = (k: number) => do1("HU-40", k, (_c, a, x) => a > 150 && x > 185).n;
    expect(cung(1)).toBeGreaterThan(150);
    expect(dich(0) + dich(1) + dich(2)).toBe(0);
    // tia là một nét ngang liền dài
    expect(do1("HU-40", 2, (_c, a, x, y) => a > 150 && y === 44 && x > 35).n).toBeGreaterThan(90);
    expect(dich(5)).toBeGreaterThan(700);
    expect(cung(5)).toBe(0);
  });
  it("HU-41 Băng Hoa Loạn: đoá hoa đủ NĂM cánh, rồi vỡ (tâm trống) thành năm cánh bay toả theo năm hướng", () => {
    const f = khung("HU-41", 2);
    const co = (g: number) => {
      const [x, y] = [Math.floor(54 + Math.cos(g) * 34), Math.floor(150 + Math.sin(g) * 34)];
      return f.data[(y * f.w + x) * 4 + 3]! > 120;
    };
    let canh = 0;
    for (let i = 0; i < 360; i++)
      if (co((i * Math.PI) / 180) && !co(((i - 1) * Math.PI) / 180)) canh++;
    expect(canh).toBe(5);
    const tam = (k: number) =>
      do1("HU-41", k, (_c, a, x, y) => a > 120 && Math.hypot(x - 54, y - 150) < 20).n;
    expect(tam(2)).toBeGreaterThan(900);
    expect(tam(6)).toBeLessThan(120);
    for (let i = 0; i < 5; i++) {
      const g = (i - 2) * 0.36;
      const r = 48 + 0.92 * 128;
      const n = do1(
        "HU-41",
        6,
        (_c, a, x, y) =>
          a > 120 && Math.hypot(x - 6 - Math.cos(g) * r, y - 150 - Math.sin(g) * r) < 26,
      ).n;
      expect(n, `cánh ${i}`).toBeGreaterThan(350);
    }
  });
  it("HU-42 Hàn Băng Nhất Chưởng: vảy cá tới trước, trúng mới in bàn tay NĂM ngón đứng yên, sương mọc dài ra quanh nó", () => {
    const tay: Loc = (c, a) => c === 0x1c3c74 && a > 150;
    expect(do1("HU-42", 1, tay).n).toBe(0);
    expect(do1("HU-42", 1, dac).n).toBeGreaterThan(150);
    expect(do1("HU-42", 4, tay).n).toBeGreaterThan(450);
    // giữa mỗi ngón là màu bàn tay, giữa các kẽ ngón thì không
    const p = khung("HU-42", 5);
    const la = (x: number, y: number) => {
      const j = (y * p.w + x) * 4;
      return ((p.data[j]! << 16) | (p.data[j + 1]! << 8) | p.data[j + 2]!) === 0x1c3c74;
    };
    for (const [x, y] of [
      [51, 66],
      [57, 60],
      [63, 60],
      [69, 66],
      [48, 79],
    ] as const)
      expect(la(x, y), `ngón ${x},${y}`).toBe(true);
    for (const [x, y] of [
      [52, 56],
      [60, 55],
      [68, 56],
      [46, 70],
    ] as const)
      expect(la(x, y), `kẽ ${x},${y}`).toBe(false);
    expect(Math.abs(do1("HU-42", 6, tay).x - do1("HU-42", 3, tay).x)).toBeLessThan(2);
    const cao = (k: number) => {
      const r = do1("HU-42", k, (c, a) => c === 0xffffff && a > 200);
      return r.y1 - r.y0;
    };
    expect(cao(4)).toBeGreaterThan(cao(3) + 10);
  });
  it("HU-43 Phiêu Phong Bộ: HAI dải lụa đỏ và vàng dài gần hết bước lướt, đầu dải lao tới rồi đuôi mới thu theo", () => {
    for (const mau of [0xf05040, 0xffcc48]) {
      const dai = (k: number) => do1("HU-43", k, (c, a) => c === mau && a > 100);
      expect(dai(1).x1).toBeGreaterThan(dai(0).x1 + 25);
      expect(dai(2).x1).toBeGreaterThan(dai(1).x1 + 25);
      expect(dai(2).x1 - dai(2).x0).toBeGreaterThan(85);
      for (const k of [4, 6]) expect(dai(k).x0).toBeGreaterThan(dai(k - 2).x0 + 20);
    }
  });
  it("HU-44 Mê Tung Bộ: mỗi nhịp thêm một cánh mai và bóng đậm NHẢY sang cánh ấy, cách một cánh", () => {
    const diem = [0, 2, 4, 1, 3].map((i) => {
      const g = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      return [64 + Math.cos(g) * 38, 98 + Math.sin(g) * 18] as const;
    });
    const vien = (k: number, i: number) =>
      do1("HU-44", k, (c, a, x, y) => {
        const [px, py] = diem[i]!;
        const d = Math.hypot((x - px) / 19, (y - py) / 9.5);
        return c === 0xffd0e0 && a > 80 && d > 0.8 && d < 1.05 && y > py;
      }).n;
    for (let k = 0; k < 5; k++) {
      expect(
        diem.filter((_, i) => vien(k, i) > 12),
        `khung ${k}`,
      ).toHaveLength(k + 1);
      const b = do1("HU-44", k, (c, a) => c === 0x4c4478 && a > 180);
      expect(b.n).toBeGreaterThan(150);
      expect(Math.abs(b.x - diem[k]![0]), `bóng ${k}`).toBeLessThan(9);
    }
    for (const k of [1, 2, 3, 4])
      expect(Math.hypot(...diem[k]!.map((v, j) => v - diem[k - 1]![j]!))).toBeGreaterThan(30);
  });
  it("HU-45 Vân Hành Bộ: ĐÔI đám mây tách rời dưới hai chân, nhún ngược nhịp nhau, gió quấn phía trên", () => {
    const may = (k: number, h: number) =>
      do1("HU-45", k, (c, a, x, y) => a > 180 && c === 0xffffff && y > 62 && (x - 66) * h > 8);
    for (const h of [-1, 1]) expect(may(2, h).n).toBeGreaterThan(150);
    expect(do1("HU-45", 2, (_c, a, x, y) => a > 180 && y > 74 && x > 60 && x < 70).n).toBe(0);
    expect(may(4, -1).y).toBeGreaterThan(may(1, -1).y + 1);
    expect(may(4, 1).y).toBeLessThan(may(1, 1).y - 1);
    expect(do1("HU-45", 2, (_c, a, _x, y) => a > 180 && y < 60).n).toBeGreaterThan(60);
  });
  it("HU-46 Hồi Phong Liên Chưởng: lốc loe miệng về trước; một chưởng rồi đủ BA chưởng nối đuôi trong lốc", () => {
    // ô 7x7 giữa lòng bàn tay thứ i (vị trí theo đường xoắn) tô đặc kín; nét lốc và lá đều mảnh hơn nên không lấp nổi
    const chuong = (k: number) =>
      [0, 1, 2].filter((i) => {
        const t = Math.max(0, (k + 0.6 - i * 1.4) * 0.27);
        const x = Math.round(14 + t * 66);
        const y = Math.round(76 + Math.sin(t * 6 + i * 2.2) * (5 + t ** 1.15 * 52) * 0.52);
        return (
          do1(
            "HU-46",
            k,
            (_c, a, u, v) => a > 60 && u >= x - 4 && u <= x + 2 && Math.abs(v - y) <= 3,
          ).n === 49
        );
      });
    expect(chuong(0)).toEqual([0]);
    expect(chuong(2)).toEqual([0, 1]);
    expect(chuong(3)).toEqual([0, 1, 2]);
    expect(chuong(5)).toEqual([2]);
    const cao = (x0: number) => {
      const r = do1("HU-46", 4, (_c, a, x) => a > 100 && x >= x0 && x < x0 + 18);
      return r.y1 - r.y0;
    };
    expect(cao(70)).toBeGreaterThan(cao(8) * 2.5);
  });
  it("HU-47 Bách Thú Khiếu Phong: đầu sói hú trước rồi tan; BỐN con thú chạy vòng theo chiều kim đồng hồ; đốm lành sau", () => {
    const dau = (k: number) =>
      do1("HU-47", k, (_c, a, x, y) => a > 180 && y < 62 && x > 50 && x < 100).n;
    expect(dau(1)).toBeGreaterThan(900);
    expect(dau(5)).toBeLessThan(dau(1) * 0.15);
    const thu = (k: number, i: number) => {
      const g = i * (Math.PI / 2) + k * 0.42 + 0.3;
      // thân thú lấp ô 19x9 trên đường chạy
      const [cx, cy] = [88 + Math.cos(g) * 58, 99 + Math.sin(g) * 25];
      return do1(
        "HU-47",
        k,
        (_c, a, x, y) => a > 120 && Math.abs(x - cx) < 10 && Math.abs(y - cy) < 5,
      ).n;
    };
    for (let i = 0; i < 4; i++) {
      expect(thu(1, i), `chưa có thú ${i}`).toBeLessThan(100);
      for (const k of [3, 4, 5]) expect(thu(k, i), `thú ${i} khung ${k}`).toBeGreaterThan(130);
    }
    const lanh = (k: number) => do1("HU-47", k, (c, a) => c === 0x7cf08c && a > 200).n;
    expect(lanh(2)).toBe(0);
    expect(lanh(5)).toBeGreaterThan(30);
  });
});

describe("hệ LÔI + ÂM: nét nhận dạng từng chiêu", () => {
  const la =
    (...m: number[]) =>
    (c: number, a: number) =>
      a > 200 && m.includes(c);
  it("HU-48 Lôi Đình Nhất Miết: mắt nhắm rồi MỞ, tròng liếc sang phải; sét giáng xa dần, người để lại vệt gió", () => {
    const trong = (k: number) =>
      do1("HU-48", k, (c, a, _x, y) => c === 0xffc838 && a > 200 && y < 50);
    expect(trong(2).n).toBeGreaterThan(trong(0).n + 50);
    expect(trong(2).x).toBeGreaterThan(trong(1).x + 6);
    // cột sét cao hết khung: nơi đang đánh (đặc nhất ở lưng chừng) dời dần ra xa
    const set = (k: number) =>
      do1("HU-48", k, (c, a, x, y) => c === 0xffffff && a > 220 && x > 58 && y > 60 && y < 88);
    expect(set(1).n).toBe(0);
    expect(set(4).x).toBeGreaterThan(set(3).x + 25);
    expect(set(5).x).toBeGreaterThan(set(4).x + 60);
    const gio = (k: number) => do1("HU-48", k, (_c, a, x, y) => a > 90 && x < 40 && y > 68).n;
    expect(gio(3)).toBe(0);
    expect(gio(5)).toBeGreaterThan(60);
  });
  it("HU-49 Thiên La Lôi Cấm: đủ NĂM trận nhãn đứng yên tới cuối, lưới khép trên không rồi mới trút, để lại dấu sét", () => {
    const nhan = la(0xe8e0ff, 0x8c74f0, 0x34248c);
    for (const k of [2, 5]) {
      for (let i = 0; i < 5; i++) {
        const g = Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const [cx, cy] = [124 + Math.cos(g) * 108, 128 + Math.sin(g) * 68];
        const o = do1(
          "HU-49",
          k,
          (c, a, x, y) => nhan(c, a) && Math.abs(x - cx) < 6 && y > cy - 20 && y < cy + 5,
        );
        expect(o.n, `nhãn ${i} khung ${k}`).toBeGreaterThan(70);
      }
    }
    const dinh = (k: number) =>
      do1("HU-49", k, (_c, a, x, y) => a > 200 && Math.hypot(x - 124, y - 22) < 8).n;
    expect(dinh(1)).toBe(0);
    expect(dinh(3)).toBeGreaterThan(40);
    // khung cuối: lưới tan, còn đúng 5 nhãn + 9 dấu sét rời nhau
    expect(cum("HU-49", 7, (_c, a) => a > 100, 12)).toBe(14);
  });
  it("HU-50 Chưởng Tâm Lôi Bạo: nắm tay rồi xoè NĂM ngón, nổ HAI lần, lần sau rộng gấp đôi", () => {
    const da = (k: number) =>
      do1("HU-50", k, la(0xe0a078, 0xffe8c8, 0xffe0bc, 0xffd8b0, 0x9c5c50)).n;
    expect(da(1)).toBeGreaterThan(300);
    expect(da(3)).toBe(0);
    let ngon = 0;
    let truoc = false;
    for (let j = 0; j <= 300; j++) {
      const g = -1.5 + j * 0.01;
      const [u, v] = [Math.floor(34 + Math.cos(g) * 25), Math.floor(72 + Math.sin(g) * 25)];
      // năm ngón cắt vòng tròn quanh lòng bàn tay
      const co =
        do1("HU-50", 2, (_c, a, x, y) => a > 200 && Math.floor(x) === u && Math.floor(y) === v).n >
        0;
      if (co && !truoc) ngon++;
      truoc = co;
    }
    expect(ngon).toBe(5);
    const rong = (k: number) => {
      const r = do1("HU-50", k, dac);
      return r.y1 - r.y0;
    };
    expect(rong(5)).toBeGreaterThan(rong(3) * 1.8);
    expect(do1("HU-50", 5, dac).n).toBeGreaterThan(do1("HU-50", 3, dac).n * 3);
    expect(do1("HU-50", 4, dac).n).toBeLessThan(do1("HU-50", 5, dac).n * 0.5);
  });
  it("HU-51 Liên Châu Lôi: mỗi khung nảy thêm MỘT hạt, đủ năm, hạt sau nhỏ hơn hạt trước; cuối cùng dây đứt", () => {
    const P = [
      [72, 34],
      [128, 82],
      [180, 36],
      [224, 78],
      [256, 48],
    ];
    const hat = (k: number, i: number) =>
      do1("HU-51", k, (_c, a, x, y) => a > 250 && Math.hypot(x - P[i]![0]!, y - P[i]![1]!) < 4.5).n;
    for (let k = 0; k < 5; k++)
      for (let i = 0; i < 5; i++)
        if (i <= k) expect(hat(k, i), `hạt ${i} khung ${k}`).toBeGreaterThan(50);
        else expect(hat(k, i), `hạt ${i} khung ${k}`).toBeLessThan(5);
    const to_ = P.map(
      ([u, v]) =>
        do1(
          "HU-51",
          5,
          (c, a, x, y) => a > 250 && c === 0x0c4c6c && Math.hypot(x - u!, y - v!) < 14,
        ).n,
    );
    for (let i = 1; i < 5; i++) expect(to_[i]!, `hạt ${i}`).toBeLessThan(to_[i - 1]!);
    for (let i = 0; i < 5; i++) expect(hat(6, i)).toBe(0);
  });
  it("HU-52 Minh Ảnh Phúc Chưởng: bóng sát đất dựng thành bàn tay CAO, úp xuống bẹp; tan rồi hơi lạnh mới bốc", () => {
    const cao = (k: number) => do1("HU-52", k, dac).y0;
    expect(cao(0)).toBeGreaterThan(80);
    expect(cao(2)).toBeLessThan(35);
    expect(cao(4)).toBeGreaterThan(75);
    const den = (k: number) => do1("HU-52", k, la(0x0c0a18)).n;
    expect(den(2)).toBeGreaterThan(1200);
    // vết in còn liền một khối, rồi vỡ thành nhiều mảnh
    const manh = (k: number) => cum("HU-52", k, (_c, a, _x, y) => a > 100 && y >= 84, 6);
    expect(manh(4)).toBe(1);
    expect(manh(7)).toBeGreaterThan(7);
    const hoi = (k: number) => do1("HU-52", k, (c, a) => c === 0xe0f4ff && a > 100).n;
    expect(hoi(4)).toBe(0);
    expect(hoi(5)).toBeGreaterThan(80);
  });
  it("HU-53 Minh Vũ Lạc Hồn: một nhát hất, rồi mưa ĐEN rơi hàng chục hạt; tạnh mưa mới đầy vệt máu rời nhau", () => {
    expect(cum("HU-53", 0, dac, 20)).toBe(1);
    const mua = (k: number) => do1("HU-53", k, (c, a, x) => a > 200 && c === 0x100c20 && x > 50).n;
    const mau_ = la(0xd82c3c, 0x7c1028);
    const mau2 = (k: number) => do1("HU-53", k, mau_).n;
    expect(mua(3)).toBeGreaterThan(700);
    expect(mua(7)).toBeLessThan(120);
    expect(mau2(2)).toBe(0);
    expect(mau2(7)).toBeGreaterThan(mau2(4) * 1.5);
    expect(cum("HU-53", 7, mau_, 6)).toBeGreaterThan(30);
    const r = do1("HU-53", 7, mau_);
    expect(r.y1 - r.y0).toBeGreaterThan(180);
  });
  it("HU-54 Hồn Phiên Tượng: phiên đứng yên giữa trận suốt, rèm xổ rồi hiện HAI mắt; bốn oan hồn bay ra hai bên", () => {
    const can = (k: number) =>
      do1("HU-54", k, (_c, a, x, y) => a > 200 && Math.abs(x - 88) < 1.6 && y > 112 && y < 136).n;
    for (let k = 1; k <= 6; k++) expect(can(k), `cán khung ${k}`).toBeGreaterThan(60);
    const mat = (k: number) =>
      cum("HU-54", k, (c, a, x, y) => a > 200 && c === 0xd4fc9c && y < 80 && x > 60 && x < 116, 10);
    expect(mat(1)).toBe(0);
    expect(mat(3)).toBe(2);
    const mat_hon = la(0xfcfff0);
    expect(cum("HU-54", 2, mat_hon, 6)).toBe(0);
    expect(cum("HU-54", 3, mat_hon, 6)).toBe(2);
    expect(cum("HU-54", 5, mat_hon, 6)).toBe(4);
    const hon = do1("HU-54", 5, mat_hon);
    expect(hon.x1 - hon.x0).toBeGreaterThan(130);
  });
});
