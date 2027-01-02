// HIỆU ỨNG VẼ RIÊNG TỪNG CHIÊU (QUYET_DINH_M3 mục 96.2, #2380): mỗi mã một hàm vẽ ở `client/scripts/hieu-ung/hu-<hệ>.mjs`.
// Kiểm khung chung (tất định, repo khớp bản sinh, tan hết, không cụt mép, nhẹ), KHÔNG dùng chung hình, và nét nhận dạng TỪNG chiêu.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { ELEMENTS, LEARNABLE_SKILLS } from "@tien-gioi/shared";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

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
  /** Mã chưa có ở `duyet.json` (HU-94 trở đi, #2870): tên thẻ tự khai. */
  ten?: string;
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { HU_RIENG } = (await import(/* @vite-ignore */ url("../scripts/hieu-ung/hu.mjs").href)) as {
  HU_RIENG: Record<string, Chieu>;
};
const MA = Object.keys(HU_RIENG);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const DUYET = fs.readFileSync(fileURLToPath(url("../../docs/art/huong-moi/duyet.json")), "utf-8");

/** `<Tên> (<Hệ>, <hình>)` của mọi chiêu học được, đúng dạng tên thẻ ở trang duyệt. */
const TEN_CHIEU = LEARNABLE_SKILLS.map(
  (c) => `${c.name} (${ELEMENTS.find((h) => h.id === c.element)!.name}, ${c.shape})`,
);

let dangSinh: Promise<string> | undefined;
/** Thư mục tờ sinh lại từ mã nguồn: sinh MỘT lần cho cả tệp, không chặn luồng chính. */
const banSinh = () =>
  (dangSinh ??= (async () => {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hur-"));
    const gen = fileURLToPath(url("../scripts/hieu-ung/gen-hu.mjs"));
    await promisify(execFile)(process.execPath, [gen, "--tu-lam", out]);
    return out;
  })());
afterAll(async () => {
  if (dangSinh) fs.rmSync(await dangSinh, { recursive: true, force: true });
});

// Mọi ca đều đồng bộ, cả tệp hơn 60 s: nhường vòng sự kiện giữa các ca, không thì vitest hết hạn gọi "onTaskUpdate" và báo đỏ oan.
beforeEach(() => new Promise<void>((xong) => setImmediate(xong)));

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
  beforeAll(async () => {
    out = await banSinh();
  }, 180_000);

  it.each(MA)("%s: T.png + manifest trong repo khớp bản sinh, mã đúng tên / hệ / hình", (ma) => {
    const v = HU_RIENG[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([v.w * v.so_khung, v.h]);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(out).phuong_an[0]).toMatchObject({ co_goc: [v.w, v.h], so_khung: v.so_khung });
    // mã cũ lấy tên ở `duyet.json`; mã mới phải tự khai, trùng một chiêu CÓ THẬT, và không quá 0,8 MB ảnh giải nén
    const the = new RegExp(`"ma":\\s*"${ma}",\\s*"doi_tuong":\\s*"([^"]+)"`).exec(DUYET)?.[1];
    const ten = the ?? v.ten!;
    if (!the) {
      expect(doc(out)).toMatchObject({ doi_tuong: ten, nhom: "HU" });
      expect(TEN_CHIEU).toContain(ten);
      expect(v.w * v.h * v.so_khung * 4).toBeLessThanOrEqual(800_000);
    } else expect(v.ten).toBeUndefined();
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

describe("nhóm VÔ SẮC: nét nhận dạng từng chiêu", () => {
  const la =
    (...m: number[]) =>
    (c: number, a: number) =>
      a > 200 && m.includes(c);
  it("HU-55 Huyết Ảnh Xuyên Tâm: chỉ phong mảnh xuyên tới đích, để lại MỘT lỗ đen đứng yên, máu rỉ dài dần", () => {
    const tia = do1("HU-55", 3, la(0xfff0e8));
    expect(tia.x1 - tia.x0).toBeGreaterThan(110);
    expect(tia.y1 - tia.y0).toBeLessThan(6);
    const lo = (k: number) => do1("HU-55", k, (c, a) => c === 0x1c0408 && a > 150);
    expect(lo(2).n).toBe(0);
    for (const k of [3, 5, 7]) {
      expect(lo(k).n, `khung ${k}`).toBeGreaterThan(20);
      expect(Math.abs(lo(k).x - 160)).toBeLessThan(1);
    }
    const ri = (k: number) => do1("HU-55", k, (_c, a, x) => a > 150 && x > 154 && x < 166).y1;
    expect(ri(5)).toBeGreaterThan(ri(4) + 5);
    expect(ri(6)).toBeGreaterThan(ri(5) + 5);
    // ma niệm dày thêm: vòng khí đen siết cổ tay lan dần về phía ngón
    const khi = (k: number) => do1("HU-55", k, (c, a, x) => c === 0x1c0818 && a > 100 && x < 60);
    expect(khi(2).n).toBe(0);
    for (const k of [4, 5, 6]) expect(khi(k).x1, `khung ${k}`).toBeGreaterThan(khi(k - 1).x1 + 4);
  });
  it("HU-56 Sư Tử Hống: đầu sư tử há họng dần, sóng âm chỉ có sau khi há và lan ra xa cả trên lẫn dưới", () => {
    const hong = (k: number) => do1("HU-56", k, la(0x8c1c24, 0x3c0c14)).n;
    expect(hong(2)).toBeLessThan(hong(4) * 0.5);
    expect(hong(4)).toBeGreaterThan(250);
    const song = (k: number) => do1("HU-56", k, (c, a) => c === 0xfffbe8 && a > 100);
    expect(song(2).n).toBe(0);
    expect(song(6).y1 - song(6).y0).toBeGreaterThan(song(3).y1 - song(3).y0 + 30);
    expect(song(6).y0).toBeLessThan(30);
    expect(song(6).y1).toBeGreaterThan(170);
  });
  it("HU-57 Cầm Long Khấu: NĂM ngón xoè, khép lại quanh cổ tay rồi kéo cả cổ tay về gần", () => {
    // năm khớp vàng, mỗi ngón một khớp
    expect(cum("HU-57", 1, la(0xffd878), 8)).toBe(5);
    const tay = (k: number) => {
      const r = do1("HU-57", k, la(0xffd878));
      return r.y1 - r.y0;
    };
    expect(tay(2)).toBeGreaterThan(tay(4) + 20);
    const ao = (k: number) =>
      do1("HU-57", k, (c, a) => (c === 0x4c3c64 || c === 0x70588c) && a > 90);
    expect(ao(1).n).toBe(0);
    expect(ao(3).n).toBeGreaterThan(300);
    expect(ao(6).x).toBeLessThan(ao(4).x - 25);
  });
  it("HU-58 Hóa Huyết Phệ Nguyên: lưỡi đao bổ từ trên xuống dưới, rồi giọt máu bay NGƯỢC về người dùng", () => {
    const luoi = (k: number) => do1("HU-58", k, la(0xfff0e0));
    expect(luoi(1).n).toBeGreaterThan(80);
    for (const k of [2, 3, 4]) expect(luoi(k).y, `khung ${k}`).toBeGreaterThan(luoi(k - 1).y + 20);
    expect(luoi(6).n).toBe(0);
    const xa = (k: number) => {
      let [s, n] = [0, 0];
      dem(khung("HU-58", k), (_c, a, x, y) => {
        if (a > 100) [s, n] = [s + Math.hypot(x - 6, y - 104), n + 1];
        return false;
      });
      return s / n;
    };
    expect(xa(7)).toBeLessThan(xa(6) - 15);
    expect(xa(6)).toBeLessThan(xa(4));
  });
  it("HU-59 Long Tượng Hộ Thể: tường mọc cao dần, đầu voi có HAI mắt sáng khi bị đánh, rồng quấn đủ vòng mới có đầu", () => {
    const gach = la(0xd8bc8c, 0xc0a074, 0x8c7458);
    const tuong = (k: number) => do1("HU-59", k, gach).n;
    expect(tuong(1)).toBeGreaterThan(tuong(0) * 2);
    expect(tuong(3)).toBeGreaterThan(tuong(1) * 1.4);
    const mat = (k: number) =>
      cum("HU-59", k, (c, a, _x, y) => c === 0xffd850 && a > 200 && y > 45 && y < 70, 4);
    expect(mat(2)).toBe(0);
    expect(mat(4)).toBe(2);
    const dau = (k: number) => do1("HU-59", k, la(0xf0b83c)).n;
    expect(dau(2)).toBe(0);
    expect(dau(3)).toBeGreaterThan(30);
  });
  it("HU-76 Huyết Trảo Phá Mạch: lụa nguyên một tấm, cào xong rách thành SÁU mảnh, máu chảy xuống dần", () => {
    const vai: Loc = (c, a) => a > 200 && Math.min(...rgb(c)) > 0x90;
    const manh = (k: number, x: number) =>
      doan(khung("HU-76", k), "cot", x, (c, a) => vai(c, a, 0, 0));
    expect(manh(1, 40)).toBe(1);
    expect(manh(4, 40)).toBe(6);
    // giữa các mảnh là KHE HỞ nhìn thấu, không chỉ là vạch đỏ
    expect(doan(khung("HU-76", 1), "cot", 40, (_c, a) => a > 100)).toBe(1);
    expect(doan(khung("HU-76", 4), "cot", 40, (_c, a) => a > 100)).toBe(6);
    const mau_ = (k: number) =>
      do1("HU-76", k, (c, a) => a > 150 && (c === 0xd81c34 || c === 0x7c0c1c));
    expect(mau_(3).n).toBe(0);
    expect(mau_(6).n).toBeGreaterThan(mau_(4).n * 1.5);
  });
  it("HU-77 Bạch Cốt Hồng Nhan: mặt người hai mắt, nứt còn MỘT nửa xương, rồi đầu lâu há hàm lao tới", () => {
    const da = (k: number) => do1("HU-77", k, la(0xfff0e4));
    const xuong = (k: number) => do1("HU-77", k, la(0xf8f0dc, 0xd8ccb4));
    expect(da(2).n).toBeGreaterThan(900);
    expect(xuong(2).n).toBe(0);
    expect(da(3).n).toBeGreaterThan(300);
    expect(xuong(3).n).toBeGreaterThan(300);
    expect(xuong(3).x).toBeGreaterThan(da(3).x + 12);
    expect(da(4).n).toBe(0);
    const ham = (k: number) => do1("HU-77", k, la(0x2c0c18)).n;
    expect(ham(4)).toBe(0);
    expect(ham(5)).toBeGreaterThan(100);
    expect(xuong(5).x).toBeGreaterThan(xuong(4).x + 10);
  });
  it("HU-78 Nhiếp Hồn Đoạt Phách: hồn rời thân bị kéo về mắt, thân hoá GỖ từ chân lên, dấu hồn mới hiện sau cùng", () => {
    const hon = (k: number) => do1("HU-78", k, la(0x18306c));
    expect(hon(1).n).toBe(0);
    expect(hon(3).x).toBeLessThan(hon(2).x - 15);
    expect(hon(4).x).toBeLessThan(hon(3).x - 15);
    expect(hon(5).n).toBe(0);
    const go = (k: number) => do1("HU-78", k, la(0xb08454, 0xc89c68));
    expect(go(1).n).toBe(0);
    expect(go(2).n).toBeGreaterThan(50);
    expect(go(4).n).toBeGreaterThan(go(2).n * 1.5);
    expect(go(4).y0).toBeLessThan(go(2).y0 - 15);
    const dau = (k: number) =>
      do1("HU-78", k, (c, a, x, y) => a > 180 && c === 0xf4a8ff && x > 70 && y < 50).n;
    expect(dau(5)).toBe(0);
    expect(dau(6)).toBeGreaterThan(30);
  });
});

describe("hệ LÔI + ÂM đợt hai: nét nhận dạng từng chiêu", () => {
  const la =
    (...m: number[]) =>
    (c: number, a: number) =>
      a > 200 && m.includes(c);
  it("HU-68 Lôi Hỏa Chưởng: SẤM tới trước, LỬA theo sau; cương thi cháy đen rồi chỉ còn đống tro", () => {
    const sam = (k: number) => do1("HU-68", k, (c, a, x) => c === 0xffffff && a > 200 && x > 40).n;
    const lua = (k: number) => do1("HU-68", k, la(0xffb83c, 0xf8702c, 0xc82c20)).n;
    expect(sam(2)).toBeGreaterThan(150);
    expect(lua(2)).toBe(0);
    expect(lua(4)).toBeGreaterThan(600);
    const ao = (k: number) => do1("HU-68", k, la(0x3c4c8c, 0x28306c, 0x4c5ca0)).n;
    expect(ao(2)).toBeGreaterThan(500);
    expect(ao(4)).toBeLessThan(ao(2) * 0.4);
    expect(ao(5)).toBe(0);
    const tro = do1("HU-68", 7, (_c, a, _x, y) => a > 150 && y > 110);
    expect(tro.n).toBeGreaterThan(150);
    expect(tro.y1 - tro.y0).toBeLessThan(18);
  });
  it("HU-69 Âm Lôi Chấn Hồn: sấm ĐEN, chuông lắc hai phía, bóng rung nhoè; BẢY lửa dấu hồn ở lại", () => {
    const den = (k: number) => do1("HU-69", k, la(0x08060f)).n;
    expect(den(1)).toBeGreaterThan(300);
    expect(den(4)).toBe(0);
    // miệng chuông (hàng ngang sát đáy) lệch trái rồi lệch phải
    const mieng = (k: number) =>
      do1("HU-69", k, (c, a, _x, y) => a > 200 && (c === 0x504c8c || c === 0x7478b8) && y > 132).x;
    expect(mieng(2)).toBeLessThan(mieng(1) - 10);
    expect(mieng(3)).toBeGreaterThan(mieng(1) + 10);
    const nhoe = (k: number) =>
      do1("HU-69", k, (c, a) => a > 60 && (c === 0x7c84d8 || c === 0x504c9c)).n;
    expect(nhoe(1)).toBe(0);
    expect(nhoe(2)).toBeGreaterThan(400);
    expect(cum("HU-69", 7, (c, a) => a > 180 && c === 0xf0ffff, 5)).toBe(7);
  });
  it("HU-70 Lôi Âm: ấn rơi xuống rồi nhấc lên, để lại dấu ấn hình thoi có tia chớp; SÁU sao choáng", () => {
    const day = (k: number) => do1("HU-70", k, la(0xc47c38, 0x8c5024)).y1;
    expect(day(1)).toBeGreaterThan(day(0) + 30);
    expect(day(2)).toBeGreaterThan(day(1) + 20);
    expect(day(5)).toBeLessThan(day(2) - 10);
    const dau = (k: number) =>
      do1("HU-70", k, (c, a, _x, y) => c === 0x1c3448 && a > 100 && y > 94).n;
    expect(dau(1)).toBe(0);
    expect(dau(6)).toBeGreaterThan(500);
    const sao = (k: number) =>
      cum("HU-70", k, (c, a, _x, y) => a > 150 && y < 50 && (c === 0xfff08c || c === 0xe0b440), 4);
    expect(sao(7)).toBe(6);
  });
  it("HU-71 Tử Điện Xuyên Vân: vòng bay khép kín, mũi trâm đứng yên ở neo; trúng thì sét chạy rễ rồi trâm cắm lại", () => {
    const v = HU_RIENG["HU-71"]!;
    expect(v.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    for (let k = 0; k < 4; k++) {
      const mui = do1("HU-71", k, (_c, a, x, y) => a > 200 && x > 100 && Math.abs(y - 52) < 2);
      expect(Math.abs(mui.x1 - 112), `khung ${k}`).toBeLessThan(8);
    }
    // vành mây trôi ngược về sau
    const may = (k: number) =>
      do1("HU-71", k, (c, a, x, y) => c === 0xf4ecff && a > 60 && y < 40 && x < 60).x;
    expect(may(1)).toBeLessThan(may(0) - 4);
    const re = (k: number) => do1("HU-71", k, (c, a) => c === 0xffffff && a > 150);
    expect(re(5).y1 - re(5).y0).toBeGreaterThan(50);
    expect(do1("HU-71", 7, la(0xa050e0, 0xf8e4ff, 0x3c1470, 0x9c48d8)).n).toBeGreaterThan(40);
  });
  it("HU-72 Thực Hồn Nhất Chỉ: ngón ĐEN chấm tới mới có vết bầm; bầm loang rộng dần, tâm tím mép vàng; hồn rỉ ra sau", () => {
    const vang = (k: number) => do1("HU-72", k, (c, a) => c === 0xc8b860 && a > 60);
    expect(do1("HU-72", 0, la(0x0c0812)).n).toBeGreaterThan(60);
    expect(vang(1).n).toBe(0);
    const rong = (k: number) => vang(k).x1 - vang(k).x0;
    expect(rong(3)).toBeGreaterThan(rong(2) + 8);
    expect(rong(4)).toBeGreaterThan(rong(3) + 5);
    const tim = do1("HU-72", 5, (c, a) => c === 0x5c2470 && a > 200);
    expect(tim.x1 - tim.x0).toBeLessThan(rong(5));
    const hon = (k: number) => do1("HU-72", k, (c, a) => c === 0xe8fbff && a > 100);
    expect(hon(3).n).toBe(0);
    expect(hon(6).x).toBeLessThan(hon(4).x - 10);
  });
  it("HU-73 Tịch Dạ Phân Ảnh: một kiếm tách thành NĂM, để lại NĂM vết cắt mảnh; vết trắng hoá đỏ rồi rỉ xuống", () => {
    const chan = (k: number) => cum("HU-73", k, la(0x3c3c68), 12);
    expect(chan(0)).toBe(1);
    expect(chan(3)).toBe(5);
    const trang: Loc = (c, a) => a > 200 && c === 0xf4f6ff;
    const do2: Loc = (c, a) => a > 100 && (c === 0xd82840 || c === 0xe03048 || c === 0x7c1028);
    expect(cum("HU-73", 4, trang, 12)).toBeGreaterThanOrEqual(5);
    expect(do1("HU-73", 5, trang).n).toBe(0);
    expect(cum("HU-73", 5, do2, 40)).toBe(5);
    expect(do1("HU-73", 6, do2).n).toBeGreaterThan(do1("HU-73", 4, do2).n * 2);
  });
  it("HU-74 Thực Phách Âm Trảo: vuốt xương chụp vào đốm khí rồi giật về; đốm khí còn NĂM vết móng, từ ngọc hoá lạnh", () => {
    const xuong = (k: number) => do1("HU-74", k, la(0x8438bc, 0xc47cf0));
    expect(xuong(2).x).toBeGreaterThan(xuong(0).x + 15);
    expect(xuong(4).x).toBeLessThan(xuong(2).x - 15);
    const ngoc = (k: number) =>
      do1("HU-74", k, (c, a, x) => a > 100 && x > 46 && (c === 0x3cd0a8 || c === 0xa4fcdc)).n;
    expect(ngoc(2)).toBeGreaterThan(400);
    expect(ngoc(7)).toBeLessThan(ngoc(2) * 0.1);
    const vet = doan(
      khung("HU-74", 5),
      "cot",
      72,
      (c, a) => a > 100 && (c === 0xf4b4ff || c === 0xa030d0),
    );
    expect(vet).toBe(5);
  });
  it("HU-75 Khô Mạch Đoạn Lưu: mạch sáng khắp người, thâm đen lan từ NGỰC ra tới bàn chân", () => {
    const sang = (k: number) =>
      do1("HU-75", k, (c, a) => a > 150 && (c === 0x5ce0f0 || c === 0xf0ffff));
    const den = (k: number) => do1("HU-75", k, (c, a) => a > 150 && c === 0x0c060c);
    expect(sang(1).n).toBeGreaterThan(400);
    expect(den(1).n).toBe(0);
    for (const k of [3, 4, 5]) expect(den(k).y1, `khung ${k}`).toBeGreaterThan(den(k - 1).y1 + 12);
    expect(Math.abs(den(3).y - 60)).toBeLessThan(12);
    expect(sang(4).y).toBeGreaterThan(sang(1).y + 20);
    expect(sang(6).n).toBe(0);
  });
});

describe("Hiệu ứng riêng từng chiêu, hệ Băng + Phong đợt hai (#2380)", () => {
  const la =
    (...ds: number[]): Loc =>
    (c, a) =>
      a > 150 && ds.includes(c);
  it("HU-65 Hàn Giao Tiễn: vòng bay khép kín, giao long uốn quanh thân tên; trúng thì gai băng bật quanh mũi rồi tan", () => {
    expect(HU_RIENG["HU-65"]!.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    for (let k = 0; k < 4; k++)
      expect(do1("HU-65", k, (_c, a) => a > 200).x1, `khung ${k}`).toBeGreaterThan(126);
    // thân giao uốn: chỗ đuôi lên xuống theo khung
    const duoi = (k: number) => do1("HU-65", k, (c, a, x) => a > 200 && x < 28 && c === 0x94dcf4).y;
    const ys = [0, 1, 2, 3].map(duoi);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(10);
    const gai = (k: number) => do1("HU-65", k, (c, a, x) => a > 100 && x > 118 && c === 0xe4fbff);
    expect(gai(5).y1 - gai(5).y0).toBeGreaterThan(gai(1).y1 - gai(1).y0 + 45);
    expect(do1("HU-65", 7, la(0x14406c)).n).toBe(0);
  });
  it("HU-66 Hàn Sương Phong Mạch: sương bò từ CHÂN lên tới đầu, áo đỏ mất dần; xích rồi băng vỡ", () => {
    const ao = (k: number) => do1("HU-66", k, la(0xa83c44));
    expect(ao(0).n).toBe(0);
    for (const k of [2, 3, 4]) expect(ao(k).n, `khung ${k}`).toBeLessThan(ao(k - 1).n * 0.85);
    expect(ao(5).n).toBeLessThan(ao(1).n * 0.05);
    // phần áo còn đỏ ở TRÊN: mép dưới của nó rút lên
    expect(ao(3).y1).toBeLessThan(ao(1).y1 - 12);
    const da = (k: number) => do1("HU-66", k, la(0xf0c8a4)).n;
    expect(da(4)).toBeGreaterThan(60);
    expect(da(5)).toBeLessThan(da(4) * 0.4);
  });
  it("HU-67 Băng Phách Xuyên Tâm: BẢY kim bay; trúng thì tim đỏ hoá băng kín rồi nứt làm hai", () => {
    expect(HU_RIENG["HU-67"]!.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    for (let k = 0; k < 4; k++)
      expect(
        cum("HU-67", k, (_c, a, x) => a > 240 && x > 30, 30),
        `khung ${k}`,
      ).toBe(7);
    const tim = (k: number) => do1("HU-67", k, la(0xdc3448, 0xb01c38)).n;
    expect(tim(4)).toBeGreaterThan(900);
    const bang = (k: number) => do1("HU-67", k, la(0xb4e4fc, 0x5cb4e4)).n;
    expect(bang(4)).toBe(0);
    expect(bang(5)).toBeGreaterThan(25);
    expect(bang(6)).toBeGreaterThan(bang(5) * 4);
    expect(tim(6)).toBeLessThan(tim(4) * 0.5);
    expect(tim(7)).toBe(0);
    expect(cum("HU-67", 7, (_c, a) => a > 200, 300)).toBe(2);
    expect(cum("HU-67", 6, (_c, a) => a > 200, 300)).toBe(1);
  });
  it("HU-86 Quỷ Ảnh Mê Tung: chân KHÔNG chạm đất, lướt qua phải rồi qua trái, lúc mờ lúc tỏ", () => {
    const non = (k: number, a0 = 60) =>
      do1(
        "HU-86",
        k,
        (c, a, _x, y) => a > a0 && y < 70 && (c === 0x8c8c6c || c === 0xc8c49c || c === 0xa8a480),
      );
    expect(non(3).x).toBeGreaterThan(non(0).x + 20);
    expect(non(5).x).toBeLessThan(non(3).x - 55);
    for (const k of [1, 3, 5]) expect(non(k, 220).n, `tỏ ${k}`).toBeGreaterThan(80);
    for (const k of [2, 4]) expect(non(k, 220).n, `mờ ${k}`).toBe(0);
    // khoảng hở giữa gấu áo và bóng đổ
    for (let k = 0; k < 7; k++) {
      const bong = do1("HU-86", k, (c, a) => c === 0x0c1c1c && a > 90);
      const gau = do1("HU-86", k, (_c, a, _x, y) => a > 60 && y < bong.y0 - 1);
      expect(bong.y0 - gau.y1, `khung ${k}`).toBeGreaterThanOrEqual(3);
    }
  });
  it("HU-87 Âm Phong Quyển Hồn: cột gió mọc từ đất lên, trên loe dưới thắt; hồn oan mắt miệng rỗng trôi theo vòng", () => {
    const gio = (k: number, y0 = 0, y1 = 170) =>
      do1(
        "HU-87",
        k,
        (c, a, _x, y) => a > 100 && y >= y0 && y < y1 && (c === 0xe0f8d4 || c === 0x84b48c),
      );
    for (const k of [1, 2, 3]) expect(gio(k).y0, `khung ${k}`).toBeLessThan(gio(k - 1).y0 - 20);
    const tren = gio(4, 20, 50);
    const duoi = gio(4, 130, 160);
    expect(tren.x1 - tren.x0).toBeGreaterThan((duoi.x1 - duoi.x0) * 1.8);
    const hon = (k: number) => do1("HU-87", k, (c, a) => a > 200 && c === 0x0c1814);
    expect(hon(1).n).toBe(0);
    for (const k of [3, 4, 5]) expect(hon(k).n, `khung ${k}`).toBeGreaterThan(40);
    expect(hon(7).n).toBe(0);
  });
});

describe("Hiệu ứng riêng từng chiêu, hệ Thủy đợt hai (#2380)", () => {
  const la =
    (...ds: number[]): Loc =>
    (c, a) =>
      a > 150 && ds.includes(c);
  it("HU-60 Thái Hoa Bổ Nguyên: giọt sương rơi từ cánh xuống vết thương; chạm thì vết KHÉP, hoa tan", () => {
    const vet = (k: number) =>
      do1("HU-60", k, (c, a) => a > 100 && (c === 0x84101c || c === 0xe03c48)).n;
    for (const k of [1, 2, 3, 4]) expect(vet(k), `khung ${k}`).toBeGreaterThan(50);
    expect(vet(5)).toBeLessThan(vet(4) * 0.6);
    expect(vet(6) + vet(7)).toBe(0);
    const suong = (k: number) => do1("HU-60", k, la(0xb4f0ff)).y;
    expect(suong(2)).toBeLessThan(80);
    expect(suong(4)).toBeGreaterThan(suong(2) + 15);
    const hoa = (k: number) => do1("HU-60", k, (c, a) => a > 60 && c === 0xffc8dc).n;
    expect(hoa(7)).toBeLessThan(hoa(4) * 0.2);
  });
  it("HU-61 Cổ Nhập Huyết Mạch: cổ trùng bò tới cuối tầm rồi chui vào; mạch chỉ hoá TÍM sau đó, lan từ vết thương ra", () => {
    const ngam = (k: number) => do1("HU-61", k, la(0xf4e4b4));
    for (const k of [1, 2, 3]) expect(ngam(k).x, `khung ${k}`).toBeGreaterThan(ngam(k - 1).x + 35);
    expect(ngam(4).n).toBe(0);
    const tim = (k: number) => do1("HU-61", k, la(0xb44cf0));
    expect(tim(3).n).toBe(0);
    const rong = (k: number) => tim(k).y1 - tim(k).y0;
    expect(tim(4).n).toBeGreaterThan(30);
    expect(rong(5)).toBeGreaterThan(rong(4) + 10);
  });
  it("HU-62 Tỏa Long Cầm Nã: giao long bị siết thì hết vẫy, rồi bị KÉO về phía người ra đòn", () => {
    const long = (k: number) => do1("HU-62", k, la(0xc4f09c));
    expect(long(3).x1 - long(3).x0).toBeLessThan((long(0).x1 - long(0).x0) * 0.75);
    expect(long(5).x).toBeLessThan(long(3).x - 15);
    // dải nước trơn ở khung 1 liền một mảng; thành xích thì có lỗ mắt xích: nhiều đoạn nước trên một hàng dọc
    const doanNuoc = (k: number) =>
      Math.max(
        ...[14, 18, 22, 26, 30, 34, 38].map((x) =>
          doan(khung("HU-62", k), "cot", x, (_c, a) => a > 200),
        ),
      );
    expect(doanNuoc(1)).toBe(2);
    expect(doanNuoc(3)).toBeGreaterThan(2);
  });
  it("HU-63 Huyết Ti Phược Thân: tơ cuốn từ chân lên thành KÉN kín, chỉ còn thò bàn tay", () => {
    const ao = (k: number) => do1("HU-63", k, la(0x5c80bc, 0x3c5c98)).n;
    expect(ao(0)).toBeGreaterThan(900);
    expect(ao(2)).toBeLessThan(ao(0) * 0.85);
    expect(ao(4)).toBeLessThan(ao(0) * 0.05);
    const ken = (k: number) => do1("HU-63", k, la(0x8c1428)).n;
    expect(ken(2)).toBe(0);
    expect(ken(4)).toBeGreaterThan(300);
    const da = (k: number) => do1("HU-63", k, la(0xf4c8a0));
    for (const k of [4, 5]) {
      expect(da(k).n, `tay ${k}`).toBeGreaterThan(10);
      expect(da(k).x0, `chỉ còn tay ${k}`).toBeGreaterThan(80);
    }
  });
  it("HU-64 Nộ Đào Bài Không: ba lớp sóng nối nhau, lớp sau CAO hơn lớp trước", () => {
    const LOP = [la(0x5cc8d4), la(0x3c9cd0), la(0x2c70bc)];
    const cao = (i: number) =>
      Math.max(
        ...[0, 1, 2, 3, 4, 5].map((k) => {
          const d = do1("HU-64", k, LOP[i]!);
          return d.n > 20 ? 150 - d.y0 : 0;
        }),
      );
    expect(cao(1)).toBeGreaterThan(cao(0) + 25);
    expect(cao(2)).toBeGreaterThan(cao(1) + 25);
    const dau = LOP.map((l) => [0, 1, 2, 3, 4, 5].find((k) => do1("HU-64", k, l).n > 20));
    expect(dau).toEqual([0, 1, 3]);
    expect(do1("HU-64", 6, LOP[2]!).n).toBe(0);
  });
  it("HU-91 Huyết Lao Khốn Thiên: lồng máu trùm BA kẻ, càng lúc càng thắt, cuối cùng chỉ còn vũng", () => {
    const rong = (k: number) => {
      const d = do1("HU-91", k, (c, a, _x, y) => a > 150 && y < 80 && c === 0xff8c8c);
      return d.x1 - d.x0;
    };
    // khung 3 là lúc kẻ trong đẩy vách phồng ra; từ đó mới thắt
    for (const k of [4, 5]) expect(rong(k), `khung ${k}`).toBeLessThan(rong(k - 1) - 15);
    expect(rong(5)).toBeLessThan(rong(2) * 0.75);
    for (const c of [0x6c9cc8, 0x9cb464, 0xe0c07c])
      for (const k of [1, 3, 5]) expect(do1("HU-91", k, la(c)).n, `${c} ${k}`).toBeGreaterThan(25);
    expect(do1("HU-91", 7, la(0xff8c8c, 0xd02440)).n).toBe(0);
  });
});

describe("Hiệu ứng riêng từng chiêu, hệ Hỏa đợt hai (#2380)", () => {
  const la =
    (...ds: number[]): Loc =>
    (c, a) =>
      a > 150 && ds.includes(c);
  it("HU-79 Xích Viêm: đóng dấu chu sa TRƯỚC, quả cầu lửa ra từ dấu rồi bay tới, nổ ở cuối tầm", () => {
    expect(do1("HU-79", 0, la(0xb41c1c)).n).toBe(0);
    expect(do1("HU-79", 1, la(0xb41c1c)).n).toBeGreaterThan(60);
    const loi = (k: number) => do1("HU-79", k, la(0xfff8c4));
    expect(loi(1).n).toBe(0);
    for (const k of [3, 4]) expect(loi(k).x, `khung ${k}`).toBeGreaterThan(loi(k - 1).x + 12);
    const lua = (k: number) => do1("HU-79", k, la(0xf4641c));
    expect(lua(5).x).toBeGreaterThan(75);
    expect(lua(5).y1 - lua(5).y0).toBeGreaterThan(lua(3).y1 - lua(3).y0 + 10);
  });
  it("HU-80 Chúc Ảnh Dao Hồng: một CẶP nến cùng cháy, sáp ngắn dần, lụa giăng lên; rồi lửa tắt", () => {
    const loi = la(0xfff8c4, 0xffc040);
    for (const k of [1, 2, 3, 4, 5]) expect(cum("HU-80", k, loi, 8), `khung ${k}`).toBe(2);
    // ngọn lửa vươn cao rồi rạp xuống trước khi tắt
    const ngon = (k: number) => do1("HU-80", k, loi).y1 - do1("HU-80", k, loi).y0;
    expect(ngon(2)).toBeGreaterThan(17);
    expect(ngon(5)).toBeLessThan(ngon(4) * 0.75);
    for (const k of [0, 6, 7]) expect(do1("HU-80", k, loi).n, `khung ${k}`).toBe(0);
    const nen = (k: number) =>
      do1("HU-80", k, (c, a, _x, y) => a > 200 && y > 60 && c === 0xd42434).y0;
    expect(nen(5)).toBeGreaterThan(nen(1) + 8);
    const lua = (k: number) => do1("HU-80", k, la(0xff7c70, 0xdc2434)).n;
    expect(lua(0)).toBe(0);
    expect(lua(2)).toBeGreaterThan(lua(1) * 1.6);
  });
  it("HU-81 Hỏa Dược Nổ: ngòi cháy ngắn dần rồi ống tre mới nổ; sóng ÂM lan xa hơn cả lửa", () => {
    const ngoi = (k: number) => do1("HU-81", k, la(0xe8d0a0, 0x6c4c30)).n;
    expect(ngoi(1)).toBeLessThan(ngoi(0) * 0.8);
    expect(ngoi(2)).toBeLessThan(ngoi(1) * 0.6);
    const ong = (k: number) => do1("HU-81", k, la(0x8cc454)).n;
    for (const k of [0, 1, 2]) expect(ong(k), `khung ${k}`).toBeGreaterThan(100);
    expect(ong(3)).toBe(0);
    for (const k of [4, 5]) {
      const am = do1("HU-81", k, (c, a) => a > 200 && c === 0xfff4c4);
      const lua = do1("HU-81", k, la(0xf4641c));
      expect(am.x0, `khung ${k}`).toBeLessThan(lua.x0 - 5);
      expect(am.y1, `khung ${k}`).toBeGreaterThan(lua.y1 + 5);
    }
  });
  it("HU-82 Quỷ Hỏa Phệ Hồn: ma trơi bay từ mồ sang mồi, vệt LẠNH còn lại khi ma đã tới nơi", () => {
    const ma = (k: number) => do1("HU-82", k, la(0x74fce0)).x;
    for (const k of [1, 2, 3, 4]) expect(ma(k), `khung ${k}`).toBeGreaterThan(ma(k - 1) + 3);
    const bang = (k: number) => do1("HU-82", k, (c, a) => a > 200 && c === 0xc8ecfc);
    expect(bang(0).n).toBe(0);
    expect(bang(5).n).toBeGreaterThan(40);
    expect(bang(5).x0).toBeLessThan(ma(5) - 40);
    const hon = (k: number) => do1("HU-82", k, (c, a, x) => a > 200 && x > 84 && c === 0xffffff).n;
    expect(hon(5)).toBeLessThan(hon(3) * 0.5);
    // mồi là HỒN NGƯỜI có tóc xoã (góp ý review), không phải một chấm tròn
    const toc = do1("HU-82", 3, la(0x344468));
    expect(toc.n).toBeGreaterThan(40);
    expect(toc.y1 - toc.y0).toBeGreaterThan(14);
  });
  it("HU-83 Ma Trảo Phệ Huyết: tay quỷ quét từ trên xuống, để lại NĂM vệt; vệt dịu đi rồi BÙNG lại", () => {
    const tay = (k: number) => do1("HU-83", k, la(0x842034)).y;
    for (const k of [1, 2, 3]) expect(tay(k), `khung ${k}`).toBeGreaterThan(tay(k - 1) + 3);
    expect(doan(khung("HU-83", 5), "hang", 66, (_c, a) => a > 200)).toBe(5);
    const nong = (k: number) => do1("HU-83", k, la(0xffb48c)).n;
    expect(nong(5)).toBeGreaterThan(nong(4) * 1.4);
    expect(do1("HU-83", 5, la(0x842034)).n).toBe(0);
    // đọc ra BÀN TAY: năm móng tách nhau, mọi móng trỏ xuống dưới mu bàn tay (bản đầu giống càng tôm)
    for (const k of [0, 3]) {
      expect(cum("HU-83", k, la(0xf4dcc0), 5), `khung ${k}`).toBe(5);
      expect(do1("HU-83", k, la(0xf4dcc0)).y, `khung ${k}`).toBeGreaterThan(tay(k) + 12);
    }
  });
  it("HU-84 Phật Hỏa Hàng Ma: tà vật bị thiêu DẦN TỪ NGOÀI VÀO, bàn tay và ngọn đèn vẫn nguyên", () => {
    const ta = (k: number) => do1("HU-84", k, la(0x2c2440, 0x4c3c64));
    expect(ta(1).n).toBeGreaterThan(600);
    for (const k of [4, 5]) {
      expect(ta(k).n, `khung ${k}`).toBeLessThan(ta(k - 1).n * 0.8);
      expect(ta(k).x0, `mép trái ${k}`).toBeGreaterThan(ta(k - 1).x0);
      expect(ta(k).x1, `mép phải ${k}`).toBeLessThan(ta(k - 1).x1);
    }
    const tay = (k: number) => do1("HU-84", k, (c, a, x) => a > 200 && x < 60 && c === 0xffdc94).n;
    expect(tay(5)).toBeGreaterThan(tay(2) * 0.85);
  });
  it("HU-85 Huyết Mang Phá Giáp: sợi đỏ khâu qua giáp thêm dần từng mũi; giáp bung lá SAU khi khâu xong", () => {
    const soi = (k: number) => do1("HU-85", k, (c, a, x) => a > 200 && x > 34 && c === 0xffe0d0).n;
    expect(soi(0)).toBe(0);
    for (const k of [2, 3, 4]) expect(soi(k), `khung ${k}`).toBeGreaterThan(soi(k - 1) + 25);
    const dai = (k: number) => do1("HU-85", k, la(0xb03c34)).n;
    for (let k = 0; k < 6; k++) expect(dai(k), `khung ${k}`).toBeGreaterThan(60);
    expect(dai(6)).toBe(0);
    const vay = (k: number) => cum("HU-85", k, (_c, a) => a > 100, 12);
    expect(vay(6)).toBeGreaterThan(vay(0) + 2);
  });
});

describe("Hiệu ứng riêng từng chiêu, lô cuối HU-89, 90, 92, 93 (#2380)", () => {
  const la =
    (...ds: number[]): Loc =>
    (c, a) =>
      a > 150 && ds.includes(c);
  it("HU-89 Xích Luyện Đoạn Hồn: vệt chém nóng trắng rồi NGUỘI thành sắt đen; hồn bị cắt làm HAI", () => {
    const vet = (k: number, ...c: number[]) =>
      do1("HU-89", k, (z, a, x) => a > 150 && x > 60 && c.includes(z)).n;
    expect(vet(2, 0xfffce4)).toBeGreaterThan(500);
    expect(vet(5, 0xfffce4)).toBeLessThan(vet(2, 0xfffce4) * 0.15);
    for (const k of [4, 5])
      expect(vet(k, 0x3c2428, 0x241c20), `khung ${k}`).toBeGreaterThan(
        vet(k - 1, 0x3c2428, 0x241c20) + 100,
      );
    const hon: Loc = (c, a) => a > 100 && (c === 0xf8fcff || c === 0xd4e4fc || c === 0xa4c4ec);
    expect(cum("HU-89", 0, hon, 60)).toBe(1);
    expect(cum("HU-89", 5, hon, 60)).toBe(2);
  });
  it("HU-90 Thái Sơn Áp Đỉnh: bóng núi loang TRƯỚC, núi rơi xuống trên đầu người rồi mới nứt đất, sau cùng vỡ đá", () => {
    const bong = (k: number) => {
      const d = do1("HU-90", k, (c, a) => a > 60 && c === 0x1c1814);
      return d.x1 - d.x0;
    };
    for (const k of [1, 2]) expect(bong(k), `bóng ${k}`).toBeGreaterThan(bong(k - 1) + 25);
    const day = (k: number) => do1("HU-90", k, la(0x4c3828, 0x38281c));
    expect(day(0).n).toBe(0);
    for (const k of [2, 3]) expect(day(k).y, `đáy núi ${k}`).toBeGreaterThan(day(k - 1).y + 35);
    const nguoi = (k: number) => do1("HU-90", k, la(0x6c9ccc)).n;
    expect(nguoi(2)).toBeGreaterThan(60);
    expect(nguoi(3)).toBe(0);
    const nut = (k: number) => do1("HU-90", k, la(0x2c1c10, 0x1c100c)).n;
    expect(nut(2)).toBe(0);
    expect(nut(3)).toBeGreaterThan(100);
    expect(day(6).n).toBe(0);
  });
  it("HU-92 Huyết Ma Thôn Thiên: miệng trong lòng tay há RỘNG dần rồi ngậm sập", () => {
    const hong = (k: number) => do1("HU-92", k, la(0x0c0008, 0x7c0c24, 0x34041a)).n;
    for (const k of [1, 2, 3, 4]) expect(hong(k), `khung ${k}`).toBeGreaterThan(hong(k - 1) * 1.1);
    expect(hong(6)).toBeLessThan(hong(5) * 0.2);
    const rang = (k: number) => do1("HU-92", k, la(0xfff8e4)).n;
    expect(rang(4)).toBeGreaterThan(150);
    expect(do1("HU-92", 4, la(0xc48c94)).n).toBeGreaterThan(300);
  });
  it("HU-93 Âm Hỏa Thiêu Cốt: vòng lửa ĐEN lặp khép kín ở khung 2..5, xương trắng hoá than khi lửa lụi", () => {
    expect(HU_RIENG["HU-93"]!.pha).toEqual({ lap: [2, 5] });
    const khac = (i: number, j: number) => {
      const [a, b] = [khung("HU-93", i).data, khung("HU-93", j).data];
      let n = 0;
      for (let q = 0; q < a.length; q += 4) if (a[q + 3]! > 150 !== b[q + 3]! > 150) n++;
      return n;
    };
    // bước nối cuối vòng (5 -> 2) không giật hơn các bước giữa vòng
    const buoc = [khac(2, 3), khac(3, 4), khac(4, 5)];
    expect(khac(5, 2)).toBeLessThan(Math.max(...buoc) * 1.15);
    const den = (k: number) => do1("HU-93", k, la(0x0c0610)).n;
    for (const k of [2, 3, 4, 5]) expect(den(k), `khung ${k}`).toBeGreaterThan(3000);
    const xuong = (k: number) => do1("HU-93", k, (c, a) => a > 90 && c === 0xf4ecd4).n;
    expect(xuong(0)).toBeGreaterThan(300);
    expect(xuong(2)).toBeLessThan(xuong(0) * 0.85);
    expect(xuong(6)).toBeLessThan(xuong(2) * 0.4);
    expect(xuong(7)).toBe(0);
  });
});

describe("LÔ 94 (#2870), sáu chiêu Luyện Khí + Trúc Cơ: nét nhận dạng từng chiêu", () => {
  const mau =
    (...m: number[]): Loc =>
    (c, a) =>
      a > 200 && m.includes(c);
  it("HU-94 Âm Hàn Quyết: HAI con cá (trắng, chàm) bơi lên cao dần và thay nhau ra trước; băng mọc quanh mặt nước", () => {
    const tamTrang = (k: number) => do1("HU-94", k, mau(0xd0f0ff, 0x2c78c4));
    const cham = (k: number) => do1("HU-94", k, mau(0x7cb0f4, 0x3464bc, 0x1c3c88));
    // con ở TRƯỚC người vẽ đặc, con ở sau mờ: hai con đổi phiên nhau
    expect(tamTrang(0).n).toBeGreaterThan(100);
    expect(cham(0).n).toBe(0);
    expect(cham(3).n).toBeGreaterThan(100);
    expect(tamTrang(5).n).toBeGreaterThan(40);
    expect(tamTrang(5).y).toBeLessThan(tamTrang(0).y - 40);
    const bang = (k: number) =>
      do1("HU-94", k, (c, a, _x, y) => a > 200 && c === 0xffffff && y > 90).n;
    expect(bang(4)).toBeGreaterThan(60);
  });
  it("HU-95 Ngự Phong Quyết: lá lớn xoay nằm ngang dưới gót rồi NÂNG lên, sau cùng rã thành nhiều lá con", () => {
    const la = mau(0xe4f8a0, 0x9cd454, 0x5ca43c, 0x24602c);
    const day = (k: number) => {
      const d = do1("HU-95", k, (c, a, x, y) => la(c, a, x, y) && y > 70);
      return d;
    };
    expect(day(3).x1 - day(3).x0).toBeGreaterThan(85);
    expect(day(4).y).toBeLessThan(day(2).y - 8);
    const mo: Loc = (c, a) => a > 90 && [0x9cd454, 0x5ca43c, 0x24602c].includes(c);
    expect(cum("HU-95", 7, mo, 6)).toBeGreaterThanOrEqual(8);
    expect(do1("HU-95", 7, mo).n).toBeLessThan(day(4).n * 0.4);
  });
  it("HU-96 Phong Nguyệt Quyết: trăng khuyết rồi TRÒN; bình nghiêng mới có rượu rót, vũng trăng loang ra", () => {
    const trang: Loc = (c, a) => a > 60 && [0xe4c878, 0xf4e09c, 0xfff2c0].includes(c);
    for (const k of [1, 2])
      expect(do1("HU-96", k, trang).n).toBeGreaterThan(do1("HU-96", k - 1, trang).n * 1.15);
    const ruou = (k: number) =>
      do1("HU-96", k, (c, a, _x, y) => a > 240 && c === 0xffffff && y > 78 && y < 108).n;
    for (const k of [0, 1, 2, 6, 7]) expect(ruou(k), `khung ${k}`).toBe(0);
    for (const k of [3, 4, 5]) expect(ruou(k), `khung ${k}`).toBeGreaterThan(20);
    const vung = (k: number) => {
      const d = do1("HU-96", k, (_c, a, _x, y) => a > 40 && y > 112);
      return d.x1 - d.x0;
    };
    expect(vung(5)).toBeGreaterThan(vung(3) + 35);
    // chỗ mặt người dùng không bị trăng che đặc
    const mat = do1(
      "HU-96",
      4,
      (c, a, x, y) => trang(c, a, x, y) && a > 120 && Math.hypot(x - 54, y - 78) < 6,
    );
    expect(mat.n).toBe(0);
  });
  it("HU-97 Băng Cơ Hộ Thể: lửa lụi ở ngực, da băng LAN từ ngực phủ kín người; kiếm trượt xuống và đóng sương dần", () => {
    const lua = (k: number) => do1("HU-97", k, mau(0xe0401c, 0xff9028, 0xfff0a0)).n;
    expect(lua(0)).toBeGreaterThan(150);
    expect(lua(1)).toBe(0);
    const phu = (k: number) =>
      do1("HU-97", k, (_c, a, x, y) => a > 60 && Math.abs(x - 50) < 24 && y > 42).n;
    for (const k of [1, 2]) expect(phu(k), `khung ${k}`).toBeGreaterThan(phu(k - 1) * 1.4);
    const chuoi = (k: number) => do1("HU-97", k, mau(0x6c2c2c)).y;
    for (const k of [4, 5]) expect(chuoi(k), `khung ${k}`).toBeGreaterThan(chuoi(k - 1) + 8);
    const suong = (k: number) => do1("HU-97", k, (c, _a, x) => c === 0x7cc8f0 && x > 70).n;
    expect(suong(5)).toBeGreaterThan(suong(3) * 1.3);
  });
  it("HU-98 Hàn Phách Tỏa Âm: ma niệm tím cháy hết mới thành sương; bờ sương tiến ra xa rồi mọc hàng mũi băng", () => {
    const tim = (k: number) => do1("HU-98", k, mau(0xa84ce0, 0x7428b0, 0x481878)).n;
    expect(tim(0)).toBeGreaterThan(200);
    for (const k of [3, 4, 5, 6]) expect(tim(k), `khung ${k}`).toBe(0);
    const bo = (k: number) => do1("HU-98", k, mau(0xd4eefc)).x;
    for (const k of [2, 3, 4]) expect(bo(k), `khung ${k}`).toBeGreaterThan(bo(k - 1) + 8);
    const mui = (k: number) => do1("HU-98", k, mau(0x346cac, 0x8cd0f4)).n;
    expect(mui(2)).toBe(0);
    expect(mui(4)).toBeGreaterThan(mui(3) * 1.2);
  });
  it("HU-99 Hàn Tỏa Câu Hồn: xích quấn thêm vòng, sương TRONG bò từ chân lên, hồn bị kéo về phía người dùng; không vẽ thân giả đè mục tiêu", () => {
    const xich = (k: number) => do1("HU-99", k, (c, a, x) => a > 200 && c === 0x1c4884 && x > 56).n;
    expect(xich(3)).toBeGreaterThan(xich(2) * 1.6);
    // màng sương trong: cao dần theo khung
    const suong = (k: number) =>
      do1("HU-99", k, (_c, a, x) => a > 30 && a < 160 && Math.abs(x - 80) < 8).y0;
    expect(suong(3)).toBeLessThan(suong(2) - 8);
    expect(suong(5)).toBeLessThan(suong(3) - 15);
    // chỗ mục tiêu đứng (trên và giữa các vòng xích): điểm đặc chỉ là móc, tia siết lướt qua
    for (let k = 0; k < 8; k++) {
      const dac = do1(
        "HU-99",
        k,
        (_c, a, x, y) =>
          a > 160 && Math.abs(x - 80) < 11 && ((y > 38 && y < 56) || (y > 78 && y < 84)),
      ).n;
      expect(dac, `khung ${k}`).toBeLessThan(21 * 22 * 0.45);
    }
    const hon = (k: number) => do1("HU-99", k, (c, a, _x, y) => a > 60 && c === 0xe4f6ff && y < 50);
    expect(hon(3).n).toBe(0);
    for (const k of [5, 6]) expect(hon(k).x, `khung ${k}`).toBeLessThan(hon(k - 1).x - 6);
  });
});

describe("LÔ 100 (#2870), sáu chiêu Hóa Thần: nét nhận dạng từng chiêu", () => {
  /** Gần đúng màu (lớp chồng hơi trong làm lệch vài đơn vị). */
  const gan =
    (a0: number, ...m: number[]): Loc =>
    (c, a) =>
      a > a0 && m.some((q) => rgb(q).every((v, i) => Math.abs(v - rgb(c)[i]!) < 14));
  const mau =
    (a0: number, ...m: number[]): Loc =>
    (c, a) =>
      a > a0 && m.includes(c);
  it("HU-100 Thanh Minh Phong Vũ: BA lông gió xoè rộng dần rồi KHÉP lại, xoáy dựng lên ở giữa", () => {
    const cao = (k: number) => {
      const d = do1("HU-100", k, (_c, a, x) => a > 200 && x < 70);
      return d.y1 - d.y0;
    };
    for (const k of [1, 2, 3]) expect(cao(k), `khung ${k}`).toBeGreaterThan(cao(k - 1) + 20);
    expect(cao(6)).toBeLessThan(cao(3) * 0.5);
    // cắt dọc ở x = 60 lúc xoè hết: ba lông tách rời (trên, giữa, dưới), khe giữa chúng gần trống
    const dai = (y0: number, y1: number) =>
      do1("HU-100", 3, (_c, a, x, y) => a > 200 && x > 56 && x < 64 && y > y0 && y < y1).n;
    for (const [a, b] of [
      [35, 70],
      [82, 104],
      [116, 150],
    ] as const)
      expect(dai(a, b), `lông ${a}-${b}`).toBeGreaterThan(80);
    // xoáy đứng: nửa trên phía xa trục phải rộng hơn nửa dưới
    const rong = (y0: number, y1: number) => {
      const d = do1("HU-100", 6, (_c, a, x, y) => a > 150 && x > 72 && y >= y0 && y < y1);
      return d.x1 - d.x0;
    };
    expect(rong(52, 66)).toBeGreaterThan(rong(120, 134) + 15);
  });
  it("HU-101 Cửu U Hàn Ma Vực: vực lan ra, mắt ma chỉ mở từ khung 2; khung 2..5 lặp khép kín, rồi băng vỡ", () => {
    expect(HU_RIENG["HU-101"]!.pha).toEqual({ lap: [2, 5] });
    const mat = (k: number) =>
      do1(
        "HU-101",
        k,
        (c, a, x, y) =>
          gan(200, 0x8cf4ff, 0xffffff)(c, a, x, y) && Math.abs(x - 80) < 24 && y > 88 && y < 102,
      ).n;
    for (const k of [0, 1, 6, 7]) expect(mat(k), `khung ${k}`).toBe(0);
    for (const k of [2, 3, 4, 5]) expect(mat(k), `khung ${k}`).toBeGreaterThan(30);
    const dac = (k: number) => do1("HU-101", k, (_c, a) => a > 200).n;
    expect(dac(1)).toBeGreaterThan(dac(0) * 3);
    expect(dac(2)).toBeGreaterThan(dac(1) * 1.2);
    expect(dac(7)).toBeLessThan(dac(5) * 0.1);
    const khac = (i: number, j: number) => {
      const [a, b] = [khung("HU-101", i).data, khung("HU-101", j).data];
      let n = 0;
      for (let q = 0; q < a.length; q += 4)
        if ([0, 1, 2, 3].some((t) => Math.abs(a[q + t]! - b[q + t]!) > 24)) n++;
      return n;
    };
    const buoc = [khac(2, 3), khac(3, 4), khac(4, 5)];
    expect(khac(5, 2)).toBeLessThan(Math.max(...buoc) * 1.15);
  });
  it("HU-102 Khô Hồn Ấn Thân: cỏ hoa quanh chân tươi rồi HÉO thành tro, vết nứt lan từ dấu tay, sinh cơ xanh chảy về người đánh; không vẽ thân giả", () => {
    const co = (k: number) =>
      do1("HU-102", k, (c, a, x, y) => y > 98 && mau(200, 0xb4e468, 0x3c8c3c)(c, a, x, y)).n;
    expect(co(2)).toBeGreaterThan(300);
    expect(co(4)).toBeLessThan(co(3) * 0.4);
    expect(co(5)).toBe(0);
    const nut = (k: number) => {
      const d = do1("HU-102", k, mau(200, 0x34343c));
      return d.y1 - d.y0;
    };
    expect(do1("HU-102", 2, mau(200, 0x34343c)).n).toBe(0);
    expect(nut(4)).toBeGreaterThan(nut(3) + 15);
    const xanh = (k: number) => do1("HU-102", k, mau(200, 0xa4f078, 0xf4ffd0, 0x4cc454));
    expect(xanh(2).n).toBe(0);
    expect(xanh(4).x0).toBeLessThan(xanh(3).x0 - 15);
    // chỗ mục tiêu đứng (23 x 50, trên bụi cỏ) phần lớn để trống cho hình thật hiện qua
    for (let k = 3; k < 8; k++)
      expect(
        do1("HU-102", k, (_c, a, x, y) => a > 160 && Math.abs(x - 85) < 12 && y >= 47 && y < 97).n,
        `khung ${k}`,
      ).toBeLessThan(23 * 50 * 0.5);
  });
  it("HU-103 Cửu Tiêu Thần Lôi: bay lặp 4 khung; trúng thì mây tối thủng dần từ TRÊN xuống, sét chạm đất đúng khung 6, rồi còn dấu sét", () => {
    expect(HU_RIENG["HU-103"]!.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    const may = (k: number, ...m: number[]) =>
      do1("HU-103", k, (c, a, x, y) => y < 128 && gan(200, ...m)(c, a, x, y));
    const toi = (k: number) => may(k, 0x4c3c88, 0x7468b4);
    const sang = (k: number) => may(k, 0x8460cc, 0xc8a8f4, 0xfff4d0);
    expect(sang(4).n).toBe(0);
    expect(toi(5).y0).toBeGreaterThan(sang(5).y0 + 40);
    expect(toi(6).n).toBe(0);
    expect(sang(6).y1).toBeGreaterThan(sang(5).y1 + 30);
    const cham = (k: number) =>
      do1(
        "HU-103",
        k,
        (c, a, x, y) => a > 200 && c === 0xffffff && Math.abs(x - 60) < 14 && y > 128,
      ).n;
    expect(cham(6)).toBeGreaterThan(300);
    expect(cham(5)).toBeLessThan(cham(6) * 0.2);
    const an = (k: number) =>
      do1("HU-103", k, (c, a, x, y) => y > 116 && y < 152 && gan(80, 0x2c1454)(c, a, x, y)).n;
    expect(an(6)).toBeLessThan(60);
    expect(an(7)).toBeGreaterThan(250);
    // chín tầng: chín gờ sáng nối nhau trên cột bên trái lúc mây thủng hết
    const go = new Set<number>();
    do1("HU-103", 6, (c, a, x, y) => {
      if (x < 46 && y < 124 && gan(200, 0xfff4d0)(c, a, x, y)) go.add(Math.round((y - 7) / 12.6));
      return false;
    });
    expect(go.size).toBeGreaterThanOrEqual(9);
  });
  it("HU-104 Tử Trúc Phi Diệp: NĂM lá bay xa dần, để lại NĂM vết rạch, nhựa tím nhỏ dài thêm", () => {
    const la = (k: number) =>
      do1("HU-104", k, (c, a, x) => a > 200 && x > 30 && [0xbc84ec, 0xf4dcff].includes(c));
    for (const k of [2, 3, 4]) expect(la(k).x, `khung ${k}`).toBeGreaterThan(la(k - 1).x + 8);
    const rach: Loc = (c, a) => a > 200 && c === 0x1c0830;
    // cắt dọc ở x = 76: năm vết tách rời
    expect(doan(khung("HU-104", 5), "cot", 76, (c, a) => rach(c, a, 0, 0))).toBe(5);
    expect(do1("HU-104", 2, rach).n).toBe(0);
    const nhua = (k: number) => do1("HU-104", k, mau(50, 0x9c4cd8)).n;
    for (const k of [5, 6, 7]) expect(nhua(k), `khung ${k}`).toBeGreaterThan(nhua(k - 1) * 1.3);
  });
  it("HU-105 Oán Hồn Xuy Phong: bùa cháy ngắn dần, BẢY đầu hồn tuôn ra xa dần, dấu răng chỉ hiện sau khi cắn", () => {
    const bua = (k: number) => do1("HU-105", k, mau(200, 0xf0d070)).n;
    for (const k of [1, 3]) expect(bua(k), `khung ${k}`).toBeLessThan(bua(k - 1) * 0.7);
    expect(bua(4)).toBe(0);
    const mat: Loc = mau(200, 0xf4fff8);
    expect(do1("HU-105", 0, mat).n).toBe(0);
    for (const k of [2, 3, 4])
      expect(do1("HU-105", k, mat).x1, `khung ${k}`).toBeGreaterThan(do1("HU-105", k - 1, mat).x1);
    // mỗi hồn hai đốm mắt đỏ, đếm cụm gần nhau thành một đầu
    const p: [number, number][] = [];
    do1("HU-105", 3, (c, _a, x, y) => {
      if (c === 0xff5048 && !p.some(([u, v]) => Math.hypot(u - x, v - y) < 14)) p.push([x, y]);
      return false;
    });
    expect(p.length).toBe(7);
    const rang = (k: number) => do1("HU-105", k, mau(80, 0x180828)).n;
    expect(rang(4)).toBe(0);
    expect(rang(7)).toBeGreaterThan(200);
  });
});

describe("LÔ 106 (#2870), sáu chiêu Luyện Hư: nét nhận dạng từng chiêu", () => {
  const mau =
    (...m: number[]): Loc =>
    (c, a) =>
      a > 200 && m.includes(c);
  /** Tỉ lệ điểm đặc trong ô [x0, x1) x [y0, y1): chỗ mục tiêu / người đứng phải còn nhìn xuyên được. */
  const che = (ma: string, k: number, x0: number, x1: number, y0: number, y1: number) =>
    do1(ma, k, (_c, a, x, y) => a > 160 && x >= x0 && x < x1 && y >= y0 && y < y1).n /
    ((x1 - x0) * (y1 - y0));
  /** Vòng lặp khung 2..5: bước nối 5 -> 2 không giật hơn các bước giữa vòng. */
  const lapKin = (ma: string) => {
    expect(HU_RIENG[ma]!.pha).toEqual({ lap: [2, 5] });
    const khac = (i: number, j: number) => {
      const [a, b] = [khung(ma, i).data, khung(ma, j).data];
      let n = 0;
      for (let q = 0; q < a.length; q += 4)
        if ([0, 1, 2, 3].some((t) => Math.abs(a[q + t]! - b[q + t]!) > 24)) n++;
      return n;
    };
    const buoc = [khac(2, 3), khac(3, 4), khac(4, 5)];
    expect(khac(5, 2)).toBeLessThan(Math.max(...buoc) * 1.15);
  };
  it("HU-106 Cương Phong Liệt Không: BA vết rách mở lần lượt ra xa, trong vết là trời sao tối", () => {
    const toi = (c: number, a: number) =>
      a > 180 && rgb(c)[2] > 50 && rgb(c)[0] < 90 && rgb(c)[2] > rgb(c)[0] + 30;
    expect(doan(khung("HU-106", 4), "hang", 90, toi)).toBeGreaterThanOrEqual(3);
    const x1 = (k: number) => do1("HU-106", k, toi).x1;
    for (const k of [2, 3]) expect(x1(k), `khung ${k}`).toBeGreaterThan(x1(k - 1) + 20);
    const rong = (k: number) => do1("HU-106", k, toi).n;
    expect(rong(4)).toBeGreaterThan(1500);
    expect(rong(6)).toBeLessThan(rong(4) * 0.6);
  });
  it("HU-107 Thái Âm Hàn Vực: cực quang phất phơ lặp khép kín, pha lê quanh mép, mặt băng TRONG", () => {
    lapKin("HU-107");
    const quang = (k: number) => do1("HU-107", k, (_c, a, _x, y) => a > 20 && y < 58).n;
    expect(quang(0)).toBe(0);
    expect(quang(2)).toBeGreaterThan(2000);
    expect(quang(7)).toBeLessThan(quang(5) * 0.4);
    const pl = (k: number) => do1("HU-107", k, mau(0x346cb0)).n;
    expect(pl(0)).toBe(0);
    for (const k of [2, 3, 4, 5]) {
      expect(pl(k), `khung ${k}`).toBeGreaterThan(300);
      // dải băng giữa trăng và mép: nền phủ rộng không quá trần độ đục
      expect(che("HU-107", k, 14, 44, 90, 114), `khung ${k}`).toBeLessThan(0.3);
    }
  });
  it("HU-108 Cửu Minh Truy Hồn: bay lặp 4 khung kéo nhiều vòng u minh; trúng thì xuyên TỚI trước, vòng nở rộng quanh chỗ trúng", () => {
    expect(HU_RIENG["HU-108"]!.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    const vien = (c: number, a: number) => a > 80 && c === 0x1c0c40;
    for (const k of [0, 1, 2, 3])
      expect(doan(khung("HU-108", k), "hang", 44, vien), `khung ${k}`).toBeGreaterThanOrEqual(8);
    const mui = (k: number) =>
      do1("HU-108", k, (c, a, _x, y) => a > 100 && c === 0xffffff && Math.abs(y - 56) < 4).x1;
    for (const k of [5, 6]) expect(mui(k), `khung ${k}`).toBeGreaterThan(mui(k - 1) + 6);
    const cao = (k: number) => {
      const d = do1("HU-108", k, vien);
      return d.y1 - d.y0;
    };
    expect(cao(6)).toBeGreaterThan(cao(5) + 10);
    expect(cao(5)).toBeGreaterThan(cao(4) + 30);
    expect(che("HU-108", 7, 110, 134, 30, 82)).toBeLessThan(0.5);
  });
  it("HU-109 Quy Xà Hộ Thể: mai dâng từ chân lên, rắn quấn rồi NGÓC ĐẦU bên phải; lòng mai trong", () => {
    const dinh = (k: number) => do1("HU-109", k, mau(0xe8ffff)).y0;
    expect(do1("HU-109", 0, mau(0xe8ffff)).n).toBe(0);
    for (const k of [2, 3]) expect(dinh(k), `khung ${k}`).toBeLessThan(dinh(k - 1) - 8);
    const ran = (k: number) => do1("HU-109", k, mau(0x3ca890, 0xb4f0c0));
    expect(ran(2).y0).toBeGreaterThan(95);
    expect(ran(3).y0).toBeLessThan(60);
    expect(ran(3).x1).toBeGreaterThan(120);
    for (let k = 0; k < 8; k++)
      expect(che("HU-109", k, 52, 88, 48, 100), `khung ${k}`).toBeLessThan(0.3);
  });
  it("HU-110 Ám Nguyệt Phược Hồn: trăng ĐEN có gờ liềm, dải bóng vươn cao dần rồi mới thắt đai; chỗ bị giữ không bị bịt kín", () => {
    const den = do1("HU-110", 3, mau(0x0c081c, 0x241848));
    expect(den.n).toBeGreaterThan(800);
    expect(den.y).toBeLessThan(45);
    const bong = (k: number) => do1("HU-110", k, mau(0x2c2058, 0x0c0820)).y0;
    for (const k of [2, 3]) expect(bong(k), `khung ${k}`).toBeLessThan(bong(k - 1) - 10);
    const dai = (k: number) => do1("HU-110", k, (c, a) => a > 150 && c === 0x140c30).n;
    expect(dai(3)).toBe(0);
    expect(dai(4)).toBeGreaterThan(300);
    // cột giữa giữa các dải bóng: từ đai dưới xuống tới quầng
    for (let k = 0; k < 8; k++)
      expect(che("HU-110", k, 62, 86, 74, 128), `khung ${k}`).toBeLessThan(0.7);
  });
  it("HU-111 Phần Thiên Liệt Diễm: lò đứng rồi NGHIÊNG trút đá chảy, vành lửa cháy lặp khép kín, ao dung nham trong", () => {
    lapKin("HU-111");
    const lua = (k: number) => do1("HU-111", k, mau(0xc02c14)).n;
    for (const k of [2, 3, 4, 5]) expect(lua(k), `khung ${k}`).toBeGreaterThan(1000);
    expect(lua(7)).toBe(0);
    const dong = (k: number) =>
      do1("HU-111", k, (c, a, x, y) => a > 200 && c === 0xfffbd0 && x < 66 && y > 70).n;
    expect(dong(0)).toBe(0);
    for (const k of [2, 3, 4, 5]) {
      expect(dong(k), `khung ${k}`).toBeGreaterThan(150);
      expect(che("HU-111", k, 80, 125, 95, 132), `khung ${k}`).toBeLessThan(0.3);
    }
  });
});

describe("LÔ 112 (#2870), năm chiêu Luyện Hư còn lại + chiêu Hợp Thể đầu: nét nhận dạng từng chiêu", () => {
  const mau =
    (...m: number[]): Loc =>
    (c, a) =>
      a > 200 && m.includes(c);
  /** Tỉ lệ điểm đặc trong ô [x0, x1) x [y0, y1): chỗ mục tiêu / người đứng phải còn nhìn xuyên được. */
  const che = (ma: string, k: number, x0: number, x1: number, y0: number, y1: number) =>
    do1(ma, k, (_c, a, x, y) => a > 160 && x >= x0 && x < x1 && y >= y0 && y < y1).n /
    ((x1 - x0) * (y1 - y0));
  it("HU-112 Huyết Sơn Bất Động: núi máu DÂNG tới ba đỉnh, đứng yên khi bị đánh (chỉ gợn vòng), rồi rã; lòng núi trong", () => {
    const dinh = (k: number) => do1("HU-112", k, mau(0xffb49c)).y0;
    for (const k of [1, 2, 3]) expect(dinh(k), `khung ${k}`).toBeLessThan(dinh(k - 1) - 10);
    expect([dinh(4), dinh(5)]).toEqual([dinh(3), dinh(3)]);
    const nui = (k: number) => do1("HU-112", k, (_c, a, _x, y) => a > 30 && y < 110).n;
    expect(nui(7)).toBeLessThan(nui(5) * 0.3);
    // ba đỉnh: hàng ngang dưới hai đỉnh phụ cắt đúng ba quả núi
    expect(doan(khung("HU-112", 3), "hang", 72, (_c, a) => a > 40)).toBe(3);
    const gon = (k: number) =>
      dem(khung("HU-112", k), (c, a, x) => a > 150 && c === 0xffe8d0 && (x < 60 || x > 90));
    expect(gon(3)).toBe(0);
    expect(gon(5)).toBeGreaterThan(30);
    for (let k = 0; k < 8; k++)
      expect(che("HU-112", k, 58, 90, 78, 130), `khung ${k}`).toBeLessThan(0.3);
  });
  it("HU-113 Thi Hống Chấn Hồn: sọ HÁ HÀM rồi mới có sóng răng cưa dồn ra xa, bia mộ trồi lần lượt xa dần", () => {
    const ham = (k: number) => do1("HU-113", k, mau(0xfffbe8)).y1;
    expect(ham(2)).toBeGreaterThan(ham(1) + 6);
    const song = (k: number) => do1("HU-113", k, mau(0xfffbe0));
    expect(song(1).n).toBe(0);
    expect(song(3).x1).toBeGreaterThan(song(2).x1 + 10);
    // răng cưa: một cột cắt qua cùng một lớp sóng nhiều lần
    expect(
      Math.max(
        ...[80, 84, 88, 92, 96, 100].map((x) =>
          doan(khung("HU-113", 4), "cot", x, (c, a) => a > 200 && c === 0xfffbe0),
        ),
      ),
    ).toBeGreaterThanOrEqual(7); // ba lớp cung trơn chỉ cắt tối đa sáu lần
    // chỗ người dùng đứng (quanh neo) không bị sọ che
    for (let k = 0; k < 8; k++)
      expect(che("HU-113", k, 0, 20, 62, 110), `khung ${k}`).toBeLessThan(0.05);
    const bia = (k: number) => do1("HU-113", k, mau(0xb4bca4));
    expect(bia(1).n).toBe(0);
    for (const k of [3, 4])
      expect(bia(k).y1 - bia(k).y0, `khung ${k}`).toBeGreaterThan(bia(k - 1).y1 - bia(k - 1).y0);
  });
  it("HU-114 Khô Vinh Nhất Niệm: cành mọc tới địch, ranh giới TƯƠI | HÉO lùi dần về gần, hoa chỉ nở ở nửa tươi, lá héo rụng hết", () => {
    const toi = (k: number) => do1("HU-114", k, (_c, a) => a > 200).x1;
    for (const k of [1, 2]) expect(toi(k), `khung ${k}`).toBeGreaterThan(toi(k - 1) + 60);
    const la = (k: number) => do1("HU-114", k, mau(0x5cb83c)).x1;
    for (const k of [3, 4, 5]) expect(la(k), `khung ${k}`).toBeLessThan(la(k - 1));
    const heo = (k: number) => do1("HU-114", k, mau(0x9c6030));
    expect(heo(1).n).toBe(0);
    expect(heo(4).x0).toBeGreaterThan(la(4));
    expect(heo(5).n).toBeLessThan(heo(4).n);
    const hoa = (k: number) => do1("HU-114", k, mau(0xf07ca8));
    expect(hoa(2).n).toBe(0);
    expect(hoa(5).n).toBeGreaterThan(hoa(3).n * 2);
    expect(hoa(5).x1).toBeLessThan(heo(5).x0 + 8);
  });
  it("HU-115 Thiên Lôi Cửu Giáng: bay lặp 4 khung; trúng thì sét nối nhau xuống THẤP dần qua từng dấu giữa trời, đạo cuối chạm đất", () => {
    expect(HU_RIENG["HU-115"]!.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    const set = (k: number) =>
      do1("HU-115", k, (c, a, _x, y) => a > 240 && c === 0xd4f0ff && y < 138);
    for (const k of [5, 6]) {
      expect(set(k).y0, `khung ${k}`).toBeGreaterThan(set(k - 1).y0 + 20);
      expect(set(k).y1, `khung ${k}`).toBeGreaterThan(set(k - 1).y1 + 20);
    }
    expect(set(7).n).toBe(0);
    // chín dấu so le hai bên còn treo lại: cột trái năm dấu, cột phải bốn
    const dau = (x: number) =>
      doan(khung("HU-115", 7), "cot", x, (c, a) => a > 150 && rgb(c)[2] > 150);
    expect(dau(24) + dau(96)).toBeGreaterThanOrEqual(5);
    // trước đạo thứ chín, chỗ mục tiêu đứng còn trống
    for (const k of [4, 5])
      expect(che("HU-115", k, 48, 72, 100, 146), `khung ${k}`).toBeLessThan(0.3);
  });
  it("HU-116 Khai Thiên Nhất Quyền: nắm đấm TỐNG tới vách mây, vách thủng một lỗ giữa rồi lỗ còn nguyên, nắm đấm tan", () => {
    const dam = (k: number) => do1("HU-116", k, mau(0xf4c888, 0xc0803c));
    for (const k of [1, 2, 3]) expect(dam(k).x1, `khung ${k}`).toBeGreaterThan(dam(k - 1).x1 + 12);
    expect(dam(6).n).toBe(0);
    const may = (k: number, y0 = 0, y1 = 160, dac = 200) =>
      do1(
        "HU-116",
        k,
        (c, a, _x, y) => a > dac && [0xe0d0e4, 0x9c8cac, 0x5c5078].includes(c) && y >= y0 && y < y1,
      ).n;
    // ngang tầm thân: vách có thật nhưng TRONG (mục tiêu hiện qua), từ khung 3 thì thủng hẳn
    expect(may(1, 60, 100, 60)).toBeGreaterThan(500);
    for (const k of [0, 1, 2]) {
      expect(may(k, 60, 100), `khung ${k}`).toBe(0);
      expect(che("HU-116", k, 88, 116, 56, 104), `khung ${k}`).toBeLessThan(0.45);
    }
    for (const k of [4, 5]) {
      expect(may(k, 60, 100, 60), `khung ${k}`).toBe(0);
      expect(may(k), `khung ${k}`).toBeGreaterThan(1000);
    }
  });
  it("HU-117 Độc Hoa Khai Nở: tám đoá nở từ giọt độc, lặp khép kín, hoa vươn khỏi cát; giữa vùng còn thấy mục tiêu", () => {
    expect(HU_RIENG["HU-117"]!.pha).toEqual({ lap: [2, 5] });
    const khac = (i: number, j: number) => {
      const [a, b] = [khung("HU-117", i).data, khung("HU-117", j).data];
      let n = 0;
      for (let q = 0; q < a.length; q += 4)
        if ([0, 1, 2, 3].some((t) => Math.abs(a[q + t]! - b[q + t]!) > 24)) n++;
      return n;
    };
    expect(khac(5, 2)).toBeLessThan(Math.max(khac(2, 3), khac(3, 4), khac(4, 5)) * 1.15);
    const canh = (k: number) => do1("HU-117", k, mau(0xecb0ff, 0xa04cd0, 0xb860e4));
    expect(canh(0).n).toBe(0);
    for (const k of [2, 3, 4, 5]) {
      expect(canh(k).n, `khung ${k}`).toBeGreaterThan(300);
      expect(canh(k).y0, `khung ${k}`).toBeLessThan(50);
      expect(canh(k).x1 - canh(k).x0, `khung ${k}`).toBeGreaterThan(125);
      expect(che("HU-117", k, 60, 100, 82, 112), `khung ${k}`).toBeLessThan(0.5);
    }
  });
});

describe("LÔ 118 (#2870), ba chiêu Hợp Thể + ba chiêu Đại Thừa: nét nhận dạng từng chiêu", () => {
  const mau =
    (...m: number[]): Loc =>
    (c, a) =>
      a > 200 && m.includes(c);
  /** Tỉ lệ điểm đặc trong ô [x0, x1) x [y0, y1): chỗ mục tiêu / người đứng phải còn nhìn xuyên được. */
  const che = (ma: string, k: number, x0: number, x1: number, y0: number, y1: number) =>
    do1(ma, k, (_c, a, x, y) => a > 160 && x >= x0 && x < x1 && y >= y0 && y < y1).n /
    ((x1 - x0) * (y1 - y0));
  /** Vòng lặp khung 2..5: bước nối 5 -> 2 không giật hơn các bước giữa vòng. */
  const lapKin = (ma: string) => {
    expect(HU_RIENG[ma]!.pha).toEqual({ lap: [2, 5] });
    const khac = (i: number, j: number) => {
      const [a, b] = [khung(ma, i).data, khung(ma, j).data];
      let n = 0;
      for (let q = 0; q < a.length; q += 4)
        if ([0, 1, 2, 3].some((t) => Math.abs(a[q + t]! - b[q + t]!) > 24)) n++;
      return n;
    };
    expect(khac(5, 2)).toBeLessThan(Math.max(khac(2, 3), khac(3, 4), khac(4, 5)) * 1.15);
  };
  it("HU-118 Bão Cát Phong Tỏa: vòng bão dựng cao, miệng LOE hơn chân, lặp khép kín; giữa lòng bão còn thấy mục tiêu", () => {
    lapKin("HU-118");
    const tang = (k: number, y0: number, y1: number) => {
      const d = do1("HU-118", k, (_c, a, _x, y) => a > 160 && y >= y0 && y < y1);
      return d.n ? d.x1 - d.x0 : 0;
    };
    expect(tang(0, 0, 90)).toBe(0);
    for (const k of [2, 3, 4, 5]) {
      expect(tang(k, 10, 40), `khung ${k}`).toBeGreaterThan(tang(k, 72, 78) + 20);
      expect(che("HU-118", k, 62, 98, 70, 108), `khung ${k}`).toBeLessThan(0.55);
    }
  });
  it("HU-119 Giáp Cát Hộ Thể: giáp mọc từ tà lên vai, vai rộng hơn eo; đao chém thì mép LÚN vào rồi liền lại; ngực trong", () => {
    const vien = (k: number, y0 = 0, y1 = 144) =>
      do1("HU-119", k, (c, a, _x, y) => a > 200 && c === 0x6c4820 && y >= y0 && y < y1);
    expect(vien(0).n).toBe(0);
    for (const k of [2, 3]) expect(vien(k).y0, `khung ${k}`).toBeLessThan(vien(k - 1).y0 - 15);
    const rong = (y0: number, y1: number) => vien(3, y0, y1).x1 - vien(3, y0, y1).x0;
    expect(rong(50, 60)).toBeGreaterThan(rong(82, 88) + 30);
    const mepTrai = (k: number) => vien(k, 75, 78).x0;
    expect(mepTrai(4)).toBeGreaterThan(mepTrai(3) + 4);
    expect(mepTrai(5)).toBe(mepTrai(3));
    for (let k = 0; k < 8; k++)
      expect(che("HU-119", k, 58, 82, 50, 120), `khung ${k}`).toBeLessThan(0.3);
  });
  it("HU-120 Huyền Hồn Trú Mộ: hồn ma lao khỏi cổng, HÁ miệng rồi khung 4 ngậm lại đúng lúc hai tay CHỤP vào, đuôi rút khỏi cổng", () => {
    const toi = (k: number) => do1("HU-120", k, (_c, a) => a > 200).x1;
    for (const k of [1, 2, 3]) expect(toi(k), `khung ${k}`).toBeGreaterThan(toi(k - 1) + 10);
    const toiMau = (c: number) => rgb(c)[0] < 50 && rgb(c)[1] < 50 && rgb(c)[2] < 90;
    const mieng = (k: number) =>
      do1(
        "HU-120",
        k,
        (c, a, x, y) => a > 200 && toiMau(c) && y > 88 && y < 112 && x > 60 && x < 100,
      ).n;
    expect(mieng(3)).toBeGreaterThan(mieng(4) * 2);
    const tay = (k: number) => {
      const d = do1("HU-120", k, (_c, a, x) => a > 200 && x > 106);
      return d.y1 - d.y0;
    };
    expect(tay(4)).toBeLessThan(tay(3) - 20);
    const duoi = (k: number) => do1("HU-120", k, (_c, a, x) => a > 40 && x > 34 && x < 50).n;
    expect(duoi(6)).toBeLessThan(duoi(4) * 0.5);
    // người dùng ở cổng và mục tiêu bị chụp đều còn hiện qua
    for (let k = 0; k < 8; k++) {
      expect(che("HU-120", k, 0, 20, 60, 108), `khung ${k}`).toBeLessThan(0.15);
      expect(che("HU-120", k, 62, 102, 62, 106), `khung ${k}`).toBeLessThan(0.45);
    }
  });
  it("HU-121 Vạn Kiếm Quy Phong: BẢY kiếm xoè rộng rồi KHÉP về đúng một điểm, vết chém mảnh", () => {
    const luoi = (k: number) => do1("HU-121", k, mau(0x7c9cb8));
    const xoe = (k: number) => luoi(k).y1 - luoi(k).y0;
    expect(xoe(1)).toBeGreaterThan(xoe(0) + 30);
    expect(xoe(3)).toBeLessThan(xoe(2) - 30);
    expect(luoi(4).n).toBe(0);
    // bảy vệt tách nhau trên một cột giữa đường bay
    expect(doan(khung("HU-121", 2), "cot", 50, (_c, a) => a > 150)).toBe(7);
    const [x, y] = [98, 100];
    for (const k of [4, 5, 6]) {
      const d = do1("HU-121", k, (c, a) => a > 150 && c === 0xffffff);
      expect(Math.abs(d.y - y), `khung ${k}`).toBeLessThan(4);
    }
    const quanh = (k: number) =>
      do1("HU-121", k, (_c, a, u, v) => a > 60 && Math.hypot(u - x, v - y) > 24).n;
    expect(quanh(7)).toBe(0);
  });
  it("HU-122 Khôi Lỗi Hộ Pháp: khối đá ráp dần rồi đứng YÊN ba khung, mắt chỉ sáng khi đã ráp khít; giữa hai tay trống", () => {
    const da = (k: number) => do1("HU-122", k, mau(0xd4c8a8, 0xa09478, 0x6c6450)).n;
    expect(da(1)).toBeLessThan(da(3) * 0.4);
    expect([da(4) > da(3) * 0.95, da(5) > da(3) * 0.95]).toEqual([true, true]);
    const mat = (k: number) =>
      do1("HU-122", k, (c, a, x, y) => mau(0xffd860)(c, a, x, y) && y < 40).n;
    for (const k of [0, 1, 2, 6, 7]) expect(mat(k), `khung ${k}`).toBe(0);
    for (const k of [3, 4, 5]) expect(mat(k), `khung ${k}`).toBeGreaterThan(20);
    for (let k = 0; k < 8; k++)
      expect(che("HU-122", k, 50, 100, 62, 130), `khung ${k}`).toBeLessThan(0.2);
  });
  it("HU-123 Âm Binh Khóa Trận: trận máu vẽ trước, SÁU âm binh trồi lên sau, xiềng khoá vòng khi đã đứng đủ; giữa trận trống", () => {
    lapKin("HU-123");
    const binh = (k: number) => do1("HU-123", k, mau(0x4c4474, 0x7c74a8, 0x5c5488)).n;
    const nenMau = (k: number) => do1("HU-123", k, (c, a) => a > 200 && do_(c)).n;
    expect(binh(0)).toBe(0);
    expect(nenMau(0)).toBeGreaterThan(100);
    expect(binh(2)).toBeGreaterThan(binh(1) * 3);
    const xieng = (k: number) => do1("HU-123", k, mau(0xc4c0dc)).n;
    expect(xieng(1)).toBe(0);
    for (const k of [2, 3, 4, 5]) {
      expect(xieng(k), `khung ${k}`).toBeGreaterThan(200);
      expect(che("HU-123", k, 60, 100, 92, 122), `khung ${k}`).toBeLessThan(0.2);
    }
  });
});

describe("LÔ 124 (#2870), một chiêu Đại Thừa + bốn chiêu Độ Kiếp: nét nhận dạng từng chiêu", () => {
  const mau =
    (...m: number[]): Loc =>
    (c, a) =>
      a > 200 && m.includes(c);
  /** Tỉ lệ điểm đặc trong ô [x0, x1) x [y0, y1): chỗ mục tiêu / người đứng phải còn nhìn xuyên được. */
  const che = (ma: string, k: number, x0: number, x1: number, y0: number, y1: number) =>
    do1(ma, k, (_c, a, x, y) => a > 160 && x >= x0 && x < x1 && y >= y0 && y < y1).n /
    ((x1 - x0) * (y1 - y0));
  /** Vòng lặp khung 2..5: bước nối 5 -> 2 không giật hơn các bước giữa vòng. */
  const lapKin = (ma: string) => {
    expect(HU_RIENG[ma]!.pha).toEqual({ lap: [2, 5] });
    const khac = (i: number, j: number) => {
      const [a, b] = [khung(ma, i).data, khung(ma, j).data];
      let n = 0;
      for (let q = 0; q < a.length; q += 4)
        if ([0, 1, 2, 3].some((t) => Math.abs(a[q + t]! - b[q + t]!) > 24)) n++;
      return n;
    };
    expect(khac(5, 2)).toBeLessThan(Math.max(khac(2, 3), khac(3, 4), khac(4, 5)) * 1.15);
  };
  it("HU-124 Vọng Xuyên Hư Mộ: gò mộ TÁCH sang hai bên chừa chỗ địch đứng, hoa đăng trôi theo dòng, lặp khép kín", () => {
    lapKin("HU-124");
    const nua = (k: number, trai: boolean) =>
      do1("HU-124", k, (c, a, x) => a > 200 && c === 0xb8b4e4 && x < 80 === trai);
    const ke = (k: number) => nua(k, false).x0 - nua(k, true).x1;
    expect(ke(2)).toBeGreaterThan(ke(0) + 20);
    const den = (k: number) => do1("HU-124", k, mau(0xfffbd8));
    for (const k of [2, 3, 4, 5]) {
      expect(ke(k), `khung ${k}`).toBeGreaterThan(28);
      expect(den(k).y1 - den(k).y0, `khung ${k}`).toBeGreaterThan(28);
      expect(che("HU-124", k, 66, 94, 66, 114), `khung ${k}`).toBeLessThan(0.45);
    }
  });
  it("HU-125 Xích Phong Ấn Tỏa: xích quất TỚI địch rồi GIẬT về gần, in ấn thoi lòng rỗng; chỗ người dùng trống", () => {
    const xich = (k: number) => do1("HU-125", k, mau(0x5c0c10)).x1;
    expect(xich(1)).toBeGreaterThan(xich(0) + 25);
    expect(xich(3)).toBeGreaterThan(xich(1) + 20);
    expect(xich(4)).toBeLessThan(xich(3) - 12);
    // ấn thoi: cao hẳn hơn người, giữa rỗng
    const an = do1("HU-125", 6, (_c, a, x) => a > 150 && x > 77 && x < 87);
    expect(an.y1 - an.y0).toBeGreaterThan(80);
    expect(che("HU-125", 6, 68, 96, 50, 98)).toBeLessThan(0.4);
    for (let k = 0; k < 8; k++)
      expect(che("HU-125", k, 0, 20, 50, 98), `khung ${k}`).toBeLessThan(0.02);
  });
  it("HU-126 Hào Quang Chiếu Thế: cổng trời trên mây, vầng cánh phủ rộng dưới đất, xoay lặp khép kín; cột sáng TRONG", () => {
    lapKin("HU-126");
    for (const k of [2, 3, 4, 5]) {
      const mai = do1(
        "HU-126",
        k,
        (c, a, _x, y) => a > 200 && [0xffe078, 0xe8b040].includes(c) && y < 50,
      );
      expect(mai.n, `khung ${k}`).toBeGreaterThan(200);
      const canh = do1("HU-126", k, (_c, a, _x, y) => a > 200 && y > 70);
      expect(canh.x1 - canh.x0, `khung ${k}`).toBeGreaterThan(130);
      expect(che("HU-126", k, 68, 96, 64, 112), `khung ${k}`).toBeLessThan(0.25);
    }
  });
  it("HU-127 Lôi Kiếp Giáng Thế: lôi long lao XUỐNG, chạm đất thì khe mới nứt ra; rồng tan thành cột sét hai bên, giữa trống", () => {
    const than = (k: number) => do1("HU-127", k, mau(0x8c54ec));
    for (const k of [2, 3]) expect(than(k).y1, `khung ${k}`).toBeGreaterThan(than(k - 1).y1 + 25);
    expect(than(4).n).toBe(0);
    // lòng khe tím trong ở tâm: chưa chạm đất thì chưa có
    const khe = (k: number) =>
      do1("HU-127", k, (_c, a, x, y) => a > 60 && Math.hypot((x - 73) / 24, (y - 130) / 11) < 1).n;
    for (const k of [0, 1]) expect(khe(k), `khung ${k}`).toBeLessThan(60);
    expect(khe(4)).toBeGreaterThan(600);
    const cot = (k: number, x0: number, x1: number) =>
      do1("HU-127", k, (_c, a, x, y) => a > 200 && y > 45 && y < 80 && x >= x0 && x < x1).n;
    expect(cot(4, 0, 59)).toBeGreaterThan(100);
    expect(cot(4, 87, 146)).toBeGreaterThan(100);
    expect(cot(4, 59, 87)).toBe(0);
    for (const k of [4, 5, 6, 7])
      expect(che("HU-127", k, 59, 87, 82, 130), `khung ${k}`).toBeLessThan(0.5);
  });
  it("HU-128 Minh Không Diệt Hồn: mắt hố MỞ ra rồi răng đá SẬP lại thành vạch; cột diệt hồn rộng hơn thân, lòng trong", () => {
    const rang = (k: number) => do1("HU-128", k, mau(0xb8bccc, 0x7c8098, 0x545870));
    const mo = (k: number) => rang(k).y1 - rang(k).y0;
    expect(mo(2)).toBeGreaterThan(mo(0) + 45);
    expect(mo(6)).toBeLessThan(mo(4) - 35);
    const cot = (k: number, dac: number) =>
      do1("HU-128", k, (_c, a, _x, y) => a > dac && y > 40 && y < 56);
    for (const k of [2, 3, 4]) {
      expect(cot(k, 30).x1 - cot(k, 30).x0, `khung ${k}`).toBeGreaterThan(28);
      expect(cot(k, 160).n, `khung ${k}`).toBeLessThan(cot(k, 30).n * 0.3);
      expect(che("HU-128", k, 61, 89, 76, 124), `khung ${k}`).toBeLessThan(0.5);
    }
    expect(cot(6, 30).n).toBeLessThan(60);
  });
});

describe("sáu chiêu Băng / Phong của người mới (mục 150.3): nét nhận dạng từng chiêu", () => {
  /** Gần một trong các màu (bộ bút trộn màu nên lệch vài bậc). */
  const gan =
    (a0: number, ...m: number[]): Loc =>
    (c, a) =>
      a > a0 && m.some((q) => rgb(c).every((v, t) => Math.abs(v - rgb(q)[t]!) < 14));
  const che = (ma: string, k: number, x0: number, x1: number, y0: number, y1: number) =>
    do1(ma, k, (_c, a, x, y) => a > 160 && x >= x0 && x < x1 && y >= y0 && y < y1).n /
    ((x1 - x0) * (y1 - y0));
  /** Số điểm khác nhau rõ giữa hai khung. */
  const khac = (ma: string, i: number, j: number) => {
    const [a, b] = [khung(ma, i).data, khung(ma, j).data];
    let n = 0;
    for (let q = 0; q < a.length; q += 4)
      if ([0, 1, 2, 3].some((t) => Math.abs(a[q + t]! - b[q + t]!) > 24)) n++;
    return n;
  };
  const lapKin = (ma: string) => {
    expect(HU_RIENG[ma]!.pha).toEqual({ lap: [2, 5] });
    const buoc = Math.max(khac(ma, 2, 3), khac(ma, 3, 4), khac(ma, 4, 5));
    expect(khac(ma, 5, 2)).toBeLessThan(buoc * 1.15);
  };
  /** Dải bay của tên: trong 14 px mỗi bên trục (`DAN_BAN_KINH` + `QUANG_LO`), mũi chạm `neo`. */
  const bayGon = (ma: string) => {
    const [nx, ny] = HU_RIENG[ma]!.neo;
    expect(HU_RIENG[ma]!.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    for (let k = 0; k < 4; k++) {
      const d = do1(ma, k, (_c, a) => a > 120);
      expect(Math.max(ny - d.y0, d.y1 + 1 - ny), `${ma} khung ${k}`).toBeLessThanOrEqual(14);
      expect(Math.abs(d.x1 - nx), `${ma} khung ${k}`).toBeLessThanOrEqual(4);
    }
  };
  it("HU-129 Hàn Thi Tỏa Mạch: kinh mạch chạy suốt bàn tay nằm ngang, tay cứng nhô ở rìa, lặp khép kín; giữa còn nhìn xuyên", () => {
    lapKin("HU-129");
    const mach = (k: number) => do1("HU-129", k, gan(200, 0x8cf0ff));
    expect(mach(0).n).toBe(0);
    for (const k of [2, 3, 4, 5]) {
      expect(mach(k).x1 - mach(k).x0, `khung ${k}`).toBeGreaterThan(65);
      expect(do1("HU-129", k, (_c, a, _x, y) => a > 200 && y < 66).n).toBeGreaterThan(500);
      expect(che("HU-129", k, 68, 96, 56, 104), `khung ${k}`).toBeLessThan(0.45);
    }
    expect(mach(7).n).toBe(0);
  });
  it("HU-130 Băng Tiễn Vũ: SÁU mảnh băng dáng đầu tên so le, dải bay gọn; trúng thì khóm tinh thể chĩa về TRƯỚC rồi vỡ rơi xuống", () => {
    bayGon("HU-130");
    for (let k = 0; k < 4; k++)
      expect(cum("HU-130", k, gan(200, 0x2460a8), 6), `khung ${k}`).toBeGreaterThanOrEqual(6);
    const dac = (k: number) => do1("HU-130", k, (_c, a) => a > 240);
    expect(dac(6).x1 - 108).toBeGreaterThan(108 - dac(6).x0);
    expect(dac(6).n).toBeGreaterThan(dac(4).n * 2);
    expect(do1("HU-130", 8, (_c, a) => a > 60).y).toBeGreaterThan(dac(6).y + 3);
  });
  it("HU-131 Hàn Tiêm Phục: lúc chờ chỉ là ụ tuyết phủ tro; kim bật CAO từ vòng trong ra, rồi khóm băng nở ở giữa", () => {
    const kim = (k: number) => do1("HU-131", k, gan(200, 0x3478bc));
    expect(kim(0).n).toBe(0);
    expect(do1("HU-131", 0, gan(120, 0x6c6c70)).n).toBeGreaterThan(300);
    for (const k of [2, 3, 4]) expect(108 - kim(k).y0, `khung ${k}`).toBeGreaterThan(60);
    for (const k of [2, 3]) expect(kim(k).x1 - kim(k).x0).toBeGreaterThan(kim(k - 1).x1 - kim(k - 1).x0); // prettier-ignore
    const giua = (k: number) =>
      do1("HU-131", k, (_c, a, x, y) => a > 200 && Math.hypot((x - 80) / 40, (y - 108) / 18) < 1).n;
    expect(giua(5)).toBeGreaterThan(giua(2) * 1.7);
  });
  it("HU-132 Phong Lâm Phục: lúc chờ chỉ có vòng trận dưới đất; rừng dao gió dựng quanh, thân TRONG, chỗ quái đứng còn nhìn xuyên", () => {
    const dao = (k: number, a0: number) => do1("HU-132", k, (_c, a, _x, y) => a > a0 && y < 80).n;
    expect(dao(0, 20)).toBe(0);
    for (const k of [2, 3, 4, 5]) {
      expect(dao(k, 60), `khung ${k}`).toBeGreaterThan(2500);
      expect(dao(k, 200), `khung ${k}`).toBeLessThan(dao(k, 60) * 0.5);
      expect(che("HU-132", k, 68, 96, 64, 112), `khung ${k}`).toBeLessThan(0.55);
    }
  });
  it("HU-133 Cuồng Phong Vũ: chuỗi lưỡi liềm xoay, dải bay gọn; trúng thì vảy giáp sắt văng XA dần, máu chỉ có lúc trúng", () => {
    bayGon("HU-133");
    const giap = (k: number) => do1("HU-133", k, gan(90, 0xc8ccd4, 0x80889c));
    const mau = (k: number) => do1("HU-133", k, gan(150, 0xe83c48, 0x8c1428)).n;
    // vài điểm màu pha ở viền lưỡi gió ra xám như giáp; giáp / máu thật là hơn trăm điểm
    for (let k = 0; k < 5; k++) expect(giap(k).n + mau(k), `khung ${k}`).toBeLessThan(10);
    for (const k of [6, 7, 8])
      expect(giap(k).x1 - giap(k).x0, `khung ${k}`).toBeGreaterThan(giap(k - 1).x1 - giap(k - 1).x0); // prettier-ignore
    expect(mau(5)).toBeGreaterThan(100);
    expect(mau(8)).toBe(0);
  });
  it("HU-134 Phong Huyền Hào: lưỡi gió quây HAI bên thân, lặp khép kín; giữa trống cho người dùng đứng", () => {
    lapKin("HU-134");
    for (const k of [2, 3, 4, 5]) {
      const d = do1("HU-134", k, (_c, a) => a > 200);
      expect(Math.min(64 - d.x0, d.x1 - 64), `khung ${k}`).toBeGreaterThan(38);
      expect(che("HU-134", k, 52, 76, 44, 96), `khung ${k}`).toBeLessThan(0.3);
    }
  });
});

describe("bản cho game (phương án U) và pha của bẫy / trụ", () => {
  /** Phương án U, mỗi khung chỉ vẽ MỘT lần cho mọi ca (vẽ lại từng ca làm quá hạn 5 s ở máy bận). */
  const u = (ma: string) => {
    const g = (HU_RIENG[ma] as any).u as any;
    const ve = (k: number) => {
      const key = `${ma} U/${k}`;
      if (!nho.has(key)) nho.set(key, g.ve(k));
      return nho.get(key)!;
    };
    return { ...g, ve };
  };
  const mau = (f: Khung, ds: number[]) => dem(f, (c, a) => a > 150 && ds.includes(c));
  it("bẫy: khung 0 là bẫy chờ; trụ: lặp 2-6, khung 7 đã mờ nên thuộc pha ra", () => {
    for (const ma of ["HU-18", "HU-66", "HU-91"])
      expect((HU_RIENG[ma] as any).pha, ma).toEqual({ lap: [0, 0] });
    expect((HU_RIENG["HU-54"] as any).pha).toEqual({ lap: [2, 6] });
    const dam = (k: number) => dem(khung("HU-54", k), (_c, a) => a > 240);
    for (let k = 2; k <= 6; k++) expect(dam(k), `${k}`).toBeGreaterThan(dam(7) * 2);
  });
  it("trang duyệt có đúng hai mươi ba phương án U, tệp khớp bản sinh", async () => {
    const out = await banSinh();
    const m = JSON.parse(fs.readFileSync(path.join(REPO, "manifest.json"), "utf-8")).ma;
    const co = MA.filter((ma) => m[ma].phuong_an.some((p: any) => p.chu === "U"));
    expect(co.sort()).toEqual(["HU-09", "HU-11", "HU-48", "HU-57", "HU-59", "HU-62", "HU-63", "HU-65", "HU-66", "HU-68", "HU-75", "HU-78", "HU-84", "HU-85", "HU-91", "HU-103", "HU-104", "HU-109", "HU-115", "HU-127", "HU-129", "HU-132", "HU-133", "HU-134"].sort()); // prettier-ignore
    for (const ma of co) {
      const a = fs.readFileSync(path.join(REPO, ma, "U.png"));
      expect(a.equals(fs.readFileSync(path.join(out, ma, "U.png"))), ma).toBe(true);
      const p = m[ma].phuong_an[1];
      expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([
        p.co_goc[0] * p.so_khung,
        p.co_goc[1],
      ]);
      expect(p.chu_thich.length).toBeLessThanOrEqual(200);
    }
  }, 180_000);
  it("HU-104 U: bụi trúc thấp ngang người (mục 128), năm lá và năm vết rạch như bản T", () => {
    const t = HU_RIENG["HU-104"]!;
    const { ve } = u("HU-104");
    for (let k = 0; k < t.so_khung; k++) {
      const [a, b] = [ve(k) as Khung, t.ve(k)];
      expect([a.w, a.h]).toEqual([b.w, b.h]);
      // chỗ bụi trúc (sát người đánh, x < 30): không cao quá 34 px mỗi phía
      const cao = (_c: number, al: number, x: number, y: number) =>
        al > 60 && x < 30 && Math.abs(y - t.neo[1]) > 34;
      expect(dem(a, cao), `khung ${k}`).toBe(0);
      if (k > 0) expect(dem(b, cao), `khung ${k}`).toBeGreaterThan(200);
      // từ x = 48 trở ra chỉ có lá, vết rạch: giống hệt bản T
      for (let y = 0; y < a.h; y++) {
        const [i, j] = [(y * a.w + 48) * 4, (y + 1) * a.w * 4];
        expect(Buffer.from(a.data.slice(i, j)).equals(Buffer.from(b.data.slice(i, j))), `${k}/${y}`).toBe(true); // prettier-ignore
      }
    }
  });
  it.each(["HU-103", "HU-115"])(
    "%s U: đạn sét lúc bay vừa bề ngang trúng đòn (mục 128), năm khung trúng giống hệt bản T",
    (ma) => {
      const t = HU_RIENG[ma]!;
      const { ve } = u(ma);
      const [x, y] = t.neo;
      // bán kính đạn 8 + quầng được lố 6
      const lo = (_c: number, a: number, px: number, py: number) =>
        a >= 128 && (Math.abs(py + 0.5 - y) > 14 || px + 0.5 - x > 14);
      for (let k = 0; k < t.so_khung; k++) {
        const [a, b] = [ve(k) as Khung, t.ve(k)];
        expect([a.w, a.h]).toEqual([b.w, b.h]);
        if (k > t.pha!.bay[1]) {
          expect(Buffer.from(a.data).equals(Buffer.from(b.data)), `khung ${k}`).toBe(true);
          continue;
        }
        expect(dem(a, lo), `khung ${k}`).toBe(0);
        expect(dem(b, lo), `khung ${k} bản T`).toBeGreaterThan(20);
        // vẫn ra viên đạn: đầu đặc quanh neo, đuôi kéo sau hơn 35 px
        expect(dem(a, (_c, al, px, py) => al > 200 && Math.hypot(px - x, py - y) < 9)).toBeGreaterThan(120); // prettier-ignore
        expect(dem(a, (_c, al, px) => al > 60 && px < x - 35)).toBeGreaterThan(8);
        if (k) expect(Buffer.from(a.data).equals(Buffer.from(ve(k - 1).data))).toBe(false);
      }
    },
  );
  it("HU-09 U: một kiếm, mũi đứng yên ở neo suốt pha bay; trúng thì nở quanh neo", () => {
    const { ve, neo, pha } = u("HU-09");
    const [x, y] = neo;
    for (let k = pha.bay[0]; k <= pha.bay[1]; k++) {
      const f = ve(k) as Khung;
      // thân kiếm: hàng giữa đặc liền từ chuôi tới sát mũi, không gì vượt quá mũi hơn 4 điểm
      for (let i = x - 40; i < x - 2; i++) expect(f.data[(y * f.w + i) * 4 + 3], `${k} ${i}`).toBeGreaterThan(200); // prettier-ignore
      expect(dem(f, (_c, a, px) => a > 60 && px > x + 4)).toBe(0);
    }
    const f = ve(pha.trung[0] + 2) as Khung;
    const ben = (s: number) => dem(f, (_c, a, px) => a > 100 && (px - x) * s > 3);
    expect(Math.min(ben(1), ben(-1))).toBeGreaterThan(30);
  });
  it.each(["HU-11", "HU-59", "HU-62", "HU-65", "HU-109", "HU-127"])(
    "%s U: rồng / rắn vẽ lại (#2986): đủ khung, không cụt mép, tan ở cuối, neo như bản T",
    (ma) => {
      const t = HU_RIENG[ma]!;
      const g = { ...t, ...u(ma) };
      if (ma !== "HU-59") expect(g.neo, ma).toEqual(t.neo);
      const ds = Array.from({ length: t.so_khung }, (_, k) => g.ve(k) as Khung);
      for (const [k, f] of ds.entries()) {
        expect([f.w, f.h], `${ma}/${k}`).toEqual([g.w, g.h]);
        const mep = (_c: number, a: number, x: number, y: number) =>
          a > 60 && (x > f.w - 2 || y < 1 || y > f.h - 2);
        expect(dem(f, mep), `${ma}/${k} chạm mép`).toBe(0);
        expect(
          dem(f, (_c, a) => a > 60),
          `${ma}/${k} trống`,
        ).toBeGreaterThan(20);
      }
      const dam = ds.map((f) => dem(f, (_c, a) => a > 200));
      expect(dam.at(-1)!, ma).toBeLessThan(Math.max(...dam) * 0.1);
    },
  );
  it("HU-109 U: rắn biển KHOANH tối, đầu ló khỏi vai mai từ khung 3; HU-127 U: rồng chỉ có ở khung 1-3, đầu xuống THẤP dần tới dấu", () => {
    const toi = [0x2c6088, 0x1c3c68, 0x142848];
    expect(mau(u("HU-109").ve(4), toi)).toBeGreaterThan(200);
    const mieng = [0xe06c80, 0x9c3450, 0x54162c];
    const dau = (k: number) =>
      dem(u("HU-109").ve(k), (c, a, x) => a > 150 && x > 120 && mieng.includes(c));
    expect(dau(2)).toBe(0);
    expect(dau(4)).toBeGreaterThan(40);
    const hong = (k: number) => {
      let [n, t] = [0, 0];
      dem(u("HU-127").ve(k), (c, a, _x, y) => {
        if (a > 200 && [0x98283c, 0x561428, 0x360c1c].includes(c)) [n, t] = [n + 1, t + y];
        return false;
      });
      return n > 15 ? t / n : 0;
    };
    expect([0, 4, 5, 6, 7].map(hong)).toEqual([0, 0, 0, 0, 0]);
    expect(hong(1)).toBeGreaterThan(0);
    expect(hong(2)).toBeGreaterThan(hong(1) + 8);
    expect(hong(3)).toBeGreaterThan(hong(2) + 15);
  });
  it("HU-11 U: vòng quấn SIẾT hẹp lại; HU-62 U: xích chỉ có sau khi quấn xong, đầu giao bị giật về phía người ra đòn", () => {
    const hop = (f: Khung, ds: number[], y0 = 0) => {
      let [x0, x1] = [999, -1];
      dem(f, (c, a, x, y) => {
        if (a > 200 && y >= y0 && ds.includes(c)) [x0, x1] = [Math.min(x0, x), Math.max(x1, x)];
        return false;
      });
      return [x0, x1] as const;
    };
    const ran = (k: number) => hop(u("HU-11").ve(k), [0x226438, 0x46983e, 0xc4c070], 78)[1];
    expect(ran(3) - ran(5)).toBeGreaterThanOrEqual(6);
    const vong = (k: number) => mau(u("HU-62").ve(k), [0xf4ffff]);
    expect(vong(2)).toBe(0);
    expect(vong(3)).toBeGreaterThan(60);
    const hong = (k: number) => hop(u("HU-62").ve(k), [0x84ecd0, 0x38b4a8])[1]; // mép phải vây
    expect(hong(3) - hong(5)).toBeGreaterThan(18);
    // không còn con giao long lục bị trói của bản T
    for (let k = 0; k < 8; k++)
      expect(mau(u("HU-62").ve(k), [0xc4f09c, 0x5cac64, 0xe8a43c]), `${k}`).toBe(0);
  });
  it("HU-59 U: đầu rồng chỉ hiện từ khung 3, cao hơn đầu voi, hai mắt voi không bị che; HU-65 U: mũi tên tới đúng neo, trúng thì HÁ to hơn", () => {
    const mieng = (ma: string, k: number) => mau(u(ma).ve(k), [0xd8505a, 0x98283c, 0x561428, 0x360c1c]); // prettier-ignore
    expect(mieng("HU-59", 2)).toBe(0);
    expect(mieng("HU-59", 4)).toBeGreaterThan(60);
    const [x, y] = u("HU-59").neo;
    for (let k = 3; k <= 5; k++) {
      const f = u("HU-59").ve(k) as Khung;
      for (const d of [-1, 1]) {
        const mat = dem(f, (c, a, px, py) => a > 200 && c === 0xffd850 && Math.abs(px - x - d * 13) < 6 && Math.abs(py - y + 63) < 6); // prettier-ignore
        expect(mat, `${k}/${d}`).toBeGreaterThan(8);
      }
    }
    const [nx, ny] = HU_RIENG["HU-65"]!.neo;
    for (let k = 0; k < 4; k++) {
      const f = u("HU-65").ve(k) as Khung;
      expect(dem(f, (_c, a, px, py) => a > 200 && Math.abs(px - nx) < 3 && Math.abs(py - ny) < 3), `${k}`).toBeGreaterThan(3); // prettier-ignore
      expect(mieng("HU-65", 4)).toBeGreaterThan(mieng("HU-65", k) * 4);
    }
    expect(mieng("HU-65", 5)).toBeLessThan(mieng("HU-65", 4) * 0.6); // rồi NGOẠM lại
  });
  it("bản U cho game của chín chiêu: không còn nạn nhân vẽ sẵn, nét hiệu ứng vẫn đủ (#3028)", () => {
    // màu CHỈ người mẫu dùng (da, áo, mũ, thân tà vật) + khung đầu tiên người mẫu hiện
    const NGUOI: Record<string, { mau: number[]; tu: number; khung0Giong?: true }> = {
      "HU-57": { mau: [0x4c3c64, 0x70588c, 0xecbc98], tu: 2, khung0Giong: true },
      "HU-63": { mau: [0x5c80bc, 0x3c5c98, 0xf4c8a0], tu: 0 },
      "HU-66": { mau: [0xf0c8a4, 0xa83c44], tu: 1, khung0Giong: true },
      "HU-68": { mau: [0x3c4c8c, 0x28306c, 0xa8ccac], tu: 0 },
      "HU-75": { mau: [0x3c6c9c, 0x1c3458], tu: 1 },
      "HU-78": { mau: [0x3c6c8c, 0xf0c8a4, 0xb08454], tu: 1, khung0Giong: true },
      "HU-84": { mau: [0x4c3c64, 0x2c2440], tu: 0 },
      "HU-85": { mau: [0xb4c4dc, 0x10141c, 0xf4584c], tu: 0 },
      "HU-91": { mau: [0xf0c49c, 0x6c9cc8, 0x9cb464, 0xe0c07c], tu: 1, khung0Giong: true },
    };
    for (const [ma, { mau: ds, tu, khung0Giong }] of Object.entries(NGUOI)) {
      for (let k = 0; k < 8; k++) {
        const f = u(ma).ve(k) as Khung;
        expect(mau(f, ds), `${ma} U ${k}`).toBe(0);
        if (k >= tu && k < tu + 3) {
          expect(mau(khung(ma, k), ds), `${ma} T ${k}`).toBeGreaterThan(40);
          expect(
            dem(f, (_c, a) => a > 100),
            `${ma} U ${k} còn nét`,
          ).toBeGreaterThan(90);
        }
      }
      if (khung0Giong)
        expect(Buffer.from(u(ma).ve(0).data).equals(Buffer.from(khung(ma, 0).data)), ma).toBe(true);
    }
  });
});

describe("HU-129 bản U: bàn tay quắp như vuốt (góp ý M ở #3888)", () => {
  type Ve = { so_khung: number; w: number; h: number; ve: (k: number) => { data: Uint8ClampedArray } }; // prettier-ignore
  const v = HU_RIENG["HU-129"] as unknown as Ve & { u: Pick<Ve, "ve"> };
  const dacO = (d: Uint8ClampedArray, x: number, y: number) => d[(y * v.w + x) * 4 + 3]! > 200;

  it("chỉ đổi phần ngón của sáu bàn tay: mọi điểm khác T nằm gần một cổ tay, mảng băng và kinh mạch giữ nguyên", () => {
    const TAY = [[-2.6, 1], [-2.0, 1.1], [-0.95, 1.1], [-0.42, 1], [0.85, 1.25], [2.62, 1.25]] as const; // prettier-ignore
    for (let k = 0; k < v.so_khung; k++) {
      const [t, u] = [v.ve(k).data, v.u.ve(k).data];
      let khac = 0;
      for (let j = 0; j < v.w * v.h; j++) {
        if ([0, 1, 2, 3].every((c) => t[j * 4 + c] === u[j * 4 + c])) continue;
        khac++;
        const [x, y] = [j % v.w, Math.floor(j / v.w)];
        const gan = TAY.some(([g, s]) => {
          const lan = [0.38, 0.76, 1, 1, 1, 1, 1, 1][k]!;
          const [tx, ty] = [82 + Math.cos(g) * 0.9 * 75 * lan, 104 + Math.sin(g) * 0.9 * 40 * lan];
          return Math.abs(x - tx) < 17 * s && y < ty - 12 * s * 0.5 && y > ty - 42 * s;
        });
        expect(gan, `khung ${k}: điểm ${x},${y}`).toBe(true);
      }
      if (k >= 2 && k <= 5) expect(khac).toBeGreaterThan(200);
    }
  });

  it("không ngón nào giơ thẳng một mình: bốn ngón của tay sau bên trái cao gần bằng nhau (T thì hai ngón vọt lên)", () => {
    // tay thứ ba (góc -0,95): đỉnh ngón ở từng cột quanh tay, bỏ cột chỉ có mặt băng (từ hàng 55)
    const dinh = (d: Uint8ClampedArray) =>
      Array.from({ length: 30 }, (_, i) => {
        for (let y = 15; y < 55; y++) if (dacO(d, 46 + i, y)) return y;
        return -1;
      }).filter((y) => y >= 0);
    const lech = (d: Uint8ClampedArray) => Math.max(...dinh(d)) - Math.min(...dinh(d));
    for (let k = 2; k <= 5; k++) {
      expect(lech(v.u.ve(k).data), `khung ${k}`).toBeLessThanOrEqual(7);
      expect(dinh(v.u.ve(k).data).length).toBeGreaterThanOrEqual(15);
      expect(lech(v.ve(k).data), `khung ${k}: T`).toBeGreaterThan(8);
    }
  });
});

describe("bản U của ba chiêu Phong: nổi trên cỏ (QUYET_DINH_M3 mục 153.2)", () => {
  type Ve = { so_khung: number; w: number; h: number; ve: (k: number) => Img; u: { ve: (k: number) => Img } }; // prettier-ignore
  type Img = { data: Uint8ClampedArray };
  const the = (ma: string) => HU_RIENG[ma] as unknown as Ve;
  const sang = (d: ArrayLike<number>, i: number) =>
    d[i]! * 0.3 + d[i + 1]! * 0.59 + d[i + 2]! * 0.11;
  const MA = ["HU-132", "HU-133", "HU-134"];
  /** Phần điểm ở mép nét sáng có điểm tối đặc kề bên: nét có viền thì không chìm vào cỏ. */
  const coVien = (img: Img, w: number) => {
    const d = img.data;
    let net = 0;
    let vien = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3]! < 200 || sang(d, i) < 180) continue;
      // chỉ xét MÉP nét: ruột của nhát chém dày không thể kề viền
      if (![-4, 4, -w * 4, w * 4].some((o) => d[i + o + 3]! < 200 || sang(d, i + o) < 180))
        continue;
      net++;
      const toi = [-4, 4, -w * 4, w * 4].some((o) => d[i + o + 3]! > 200 && sang(d, i + o) < 75);
      if (toi) vien++;
    }
    return vien / net;
  };

  it.each(MA)(
    "%s: nét sáng có viền tối sát cạnh, gấp rưỡi bản T trở lên ở mọi khung rõ nét",
    (ma) => {
      const v = the(ma);
      for (let k = 1; k < v.so_khung - 2; k++) {
        const [t, u] = [coVien(v.ve(k), v.w), coVien(v.u.ve(k), v.w)];
        expect(u, `khung ${k}`).toBeGreaterThan(0.4);
        expect(u, `khung ${k}: T ${t}`).toBeGreaterThan(t * 1.5);
      }
    },
  );

  it.each(MA)(
    "%s: cùng thiết kế: bóng hình chỉ nở quanh nét, không mất điểm nào của bản T",
    (ma) => {
      const v = the(ma);
      for (let k = 0; k < v.so_khung; k++) {
        const [t, u] = [v.ve(k).data, v.u.ve(k).data];
        for (let i = 3; i < t.length; i += 4) {
          expect(u[i]! >= t[i]!).toBe(true);
          if (t[i]! > 0 || u[i] === 0) continue;
          // điểm mới phải kề nét của T (kể cả chéo)
          const w = v.w * 4;
          const ke = [-4, 4, -w, w, -w - 4, -w + 4, w - 4, w + 4].some((o) => t[i + o]! > 100);
          expect(ke, `khung ${k} điểm ${(i - 3) / 4}`).toBe(true);
        }
      }
    },
  );

  it("máu và vảy giáp giữ nguyên màu (không bị nhuộm sắc gió, không bị viền đè)", () => {
    for (const ma of ["HU-132", "HU-133"]) {
      const v = the(ma);
      let n = 0;
      for (let k = 0; k < v.so_khung; k++) {
        const [t, u] = [v.ve(k).data, v.u.ve(k).data];
        for (let i = 0; i < t.length; i += 4) {
          const la = t[i]! > t[i + 1]! + 20 || t[i + 2]! > t[i + 1]! + 3;
          if (t[i + 3]! < 200 || !la) continue;
          n++;
          expect([...u.subarray(i, i + 4)]).toEqual([...t.subarray(i, i + 4)]);
        }
      }
      expect(n, ma).toBeGreaterThan(20);
    }
  });
});
