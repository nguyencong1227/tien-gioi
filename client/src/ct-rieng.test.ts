// HIỆU ỨNG CHIÊU TRÙM vẽ riêng (#2894, mục 100.4): mã `CT-xx` ở `client/scripts/hieu-ung/ct-*.mjs`, chỉ lên trang duyệt.
// Kiểm: khớp bản sinh, trỏ đúng chiêu CÓ THẬT ở `BOSSES`, KHÔNG vẽ ra ngoài tầm thật của `shape`, không che kín người đứng trong vùng,
// không dùng chung hình, và nét nhận dạng TỪNG chiêu.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BOSSES, MONSTER_BY_ID } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

type BossSkill = (typeof BOSSES)[number]["abilities"][number];
interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
interface The {
  boss: string;
  chieu: string;
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  ten: string;
  chu_thich: string;
  pha?: { lap: [number, number] };
  bam?: boolean;
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { CT_RIENG } = (await import(/* @vite-ignore */ url("../scripts/hieu-ung/ct.mjs").href)) as {
  CT_RIENG: Record<string, The>;
};
const MA = Object.keys(CT_RIENG);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));

const nho = new Map<string, Khung>();
const khung = (ma: string, k: number) => {
  const key = `${ma}/${k}`;
  if (!nho.has(key)) nho.set(key, CT_RIENG[ma]!.ve(k));
  return nho.get(key)!;
};
const moi = (ma: string) => Array.from({ length: CT_RIENG[ma]!.so_khung }, (_, k) => khung(ma, k));
type Loc = (c: readonly [number, number, number], a: number, x: number, y: number) => boolean;
/** Các điểm thoả `f([đỏ, lục, lam], alpha, x, y)`. */
function loc(p: Khung, f: Loc) {
  const ra: [number, number][] = [];
  for (let i = 0, j = 0; i < p.data.length; i += 4, j++) {
    const a = p.data[i + 3]!;
    const [x, y] = [j % p.w, Math.floor(j / p.w)];
    if (a && f([p.data[i]!, p.data[i + 1]!, p.data[i + 2]!], a, x, y)) ra.push([x, y]);
  }
  return ra;
}
const dem = (p: Khung, f: Loc) => loc(p, f).length;
const tb = (ds: number[]) => ds.reduce((a, b) => a + b, 0) / ds.length;

const chieuCua = (ma: string): BossSkill => {
  const v = CT_RIENG[ma]!;
  const a = BOSSES.find((b) => b.kind === v.boss)!.abilities.find((c) => c.id === v.chieu);
  if (!a) throw new Error(`${ma}: không có chiêu ${v.boss}/${v.chieu}`);
  return a;
};
/** Điểm (dx, dy) tính từ neo có nằm trong vùng trúng thật không; `null` = chiêu không có vùng (gọi quái con). */
function trongVung(s: BossSkill["shape"], dx: number, dy: number): boolean | null {
  const r = Math.hypot(dx, dy);
  switch (s.t) {
    case "cone":
      return r <= s.r && Math.abs(Math.atan2(dy, dx)) <= s.arc / 2 + 1e-6;
    case "pool":
      return r <= s.r;
    case "charge":
      // hình đi theo trùm: đường lao rộng `w`, đầu tròn; phía sau tối đa hết chiều dài đường lao
      return Math.abs(dy) <= s.w / 2 && dx >= -s.len && (dx <= 0 || r <= s.w / 2);
    default:
      return null;
  }
}

describe("hiệu ứng chiêu trùm: khung chung", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ct-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/hieu-ung/gen-ct.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 180_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it("mã liền số từ CT-01, mỗi mã một chiêu và một hàm vẽ; mã đã giao không đổi nghĩa", () => {
    expect(MA).toEqual(MA.map((_, i) => `CT-${String(i + 1).padStart(2, "0")}`));
    const chieu = MA.map((m) => `${CT_RIENG[m]!.boss}/${CT_RIENG[m]!.chieu}`);
    expect(new Set(chieu).size).toBe(MA.length);
    expect(new Set(MA.map((m) => CT_RIENG[m]!.ve)).size).toBe(MA.length);
    // lô sau chỉ được NỐI thêm vào cuối danh sách này
    expect(chieu).toEqual([
      "mang/quat_duoi",
      "mang/phun_doc",
      "mang/cuon_minh",
      "mang/goi_ran_con",
      "thanh_xa/quat_duoi",
      "thanh_xa/xau_xa",
    ]);
  });

  it.each(MA)("%s: T.png + manifest khớp bản sinh, tên đúng chiêu trùm thật, đủ nhẹ", (ma) => {
    const v = CT_RIENG[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([v.w * v.so_khung, v.h]);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    const c = chieuCua(ma);
    const ten = `${MONSTER_BY_ID[v.boss as keyof typeof MONSTER_BY_ID]!.name}: ${c.name} (${c.shape.t})`;
    expect(doc(out)).toMatchObject({ doi_tuong: ten, nhom: "HU" });
    expect(v.chu_thich.startsWith(`${ten}: VẼ RIÊNG`)).toBe(true);
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    // vẽ 1:1 với tầm trùm nên trần cao hơn chiêu người chơi (0,8 MB), nhưng vẫn có trần
    expect(v.w * v.h * v.so_khung * 4).toBeLessThanOrEqual(1_000_000);
    expect(v.w * v.so_khung).toBeLessThanOrEqual(2048);
    expect(a.length).toBeLessThanOrEqual(64 * 1024);
    expect(v.bam ?? false).toBe(c.shape.t === "charge");
  });

  it.each(MA)("%s: khung nào cũng đổi, khung cuối tan gần hết, không cụt ở mép khung", (ma) => {
    const v = CT_RIENG[ma]!;
    const nang = moi(ma).map((f, k) => {
      expect([f.w, f.h]).toEqual([v.w, v.h]);
      if (k) expect(Buffer.from(f.data).equals(Buffer.from(khung(ma, k - 1).data))).toBe(false);
      const mep = dem(f, (_c, a, x, y) => a > 150 && (x === v.w - 1 || y === 0 || y === v.h - 1));
      expect(mep, `khung ${k}`).toBeLessThanOrEqual(6);
      let s = 0;
      for (let i = 3; i < f.data.length; i += 4) s += f.data[i]!;
      return s;
    });
    expect(nang.at(-1)! / Math.max(...nang)).toBeLessThan(0.45);
  });

  it.each(MA)("%s: KHÔNG vẽ ra ngoài vùng trúng thật, và lấp gần hết tầm đòn", (ma) => {
    const v = CT_RIENG[ma]!;
    const s = chieuCua(ma).shape;
    const [nx, ny] = v.neo;
    if (trongVung(s, 0, 0) === null) {
      expect(Math.max(v.w, v.h)).toBeLessThanOrEqual(96);
      return;
    }
    let xa = 0;
    for (const [k, f] of moi(ma).entries()) {
      // nới 1,5 px cho nét răng cưa
      const ngoai = loc(f, (_c, _a, x, y) => {
        const [dx, dy] = [x + 0.5 - nx, y + 0.5 - ny];
        const r = Math.hypot(dx, dy) || 1;
        // co điểm về phía trong 1,5 px rồi mới hỏi
        const q = Math.max(0, 1 - 1.5 / r);
        const trong =
          trongVung(s, dx * q, dy * q) ||
          trongVung(s, dx, dy - Math.sign(dy) * 1.5) ||
          // gốc nón nằm dưới thân trùm
          (s.t === "cone" && r < 24);
        if (trong) xa = Math.max(xa, s.t === "charge" ? Math.abs(dy) : r);
        return !trong;
      });
      expect(ngoai.length, `khung ${k}: ${ngoai.slice(0, 4).join(" ")}`).toBe(0);
    }
    const tam = s.t === "charge" ? s.w / 2 : (s as { r: number }).r;
    expect(xa).toBeGreaterThan(tam * 0.85);
  });

  it.each(MA)("%s: người đứng trong vùng không bị che kín quá hai khung", (ma) => {
    const s = chieuCua(ma).shape;
    const [nx, ny] = CT_RIENG[ma]!.neo;
    const cho: [number, number][] =
      s.t === "cone"
        ? [-40, -20, 0, 20, 40].map((g) => {
            const r = (g * Math.PI) / 180;
            return [Math.cos(r) * 100, Math.sin(r) * 100];
          })
        : s.t === "pool"
          ? [
              [0, 0],
              [-30, 0],
              [30, 10],
              [0, 36],
            ]
          : [];
    for (const [dx, dy] of cho) {
      const day = moi(ma).filter(
        (f) =>
          dem(
            f,
            (_c, a, x, y) =>
              a > 160 && Math.abs(x + 0.5 - nx - dx) < 14 && Math.abs(y + 0.5 - ny - dy) < 24,
          ) /
            (28 * 48) >
          0.35,
      ).length;
      expect(day, `chỗ ${Math.round(dx)},${Math.round(dy)}`).toBeLessThanOrEqual(2);
    }
  });

  it("khung rõ nhất của hai chiêu bất kỳ chồng nhau dưới 60 %", () => {
    const N = 40;
    const bong = MA.map((ma) => {
      const f = moi(ma).reduce((a, b) =>
        dem(b, (_c, q) => q > 200) > dem(a, (_c, q) => q > 200) ? b : a,
      );
      const P = loc(f, (_c, a) => a > 120);
      const X = P.map((p) => p[0]);
      const Y = P.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
      return new Set(
        P.map(
          ([x, y]) =>
            Math.floor(((y - y0) / (y1 - y0 + 1)) * N) * N +
            Math.floor(((x - x0) / (x1 - x0 + 1)) * N),
        ),
      );
    });
    for (let i = 0; i < MA.length; i++)
      for (let j = 0; j < i; j++) {
        const chung = [...bong[i]!].filter((q) => bong[j]!.has(q)).length;
        const hop = bong[i]!.size + bong[j]!.size - chung;
        expect(chung / hop, `${MA[i]} ~ ${MA[j]}`).toBeLessThan(0.6);
      }
  });
});

describe("hai trùm rắn: nét nhận dạng từng chiêu", () => {
  const vayDo: Loc = ([r, g, b], a) => a > 200 && r > 120 && g < 75 && b < 50;
  const luc: Loc = ([r, g, b], a) => a > 200 && g > 90 && g > r + 40 && g > b + 20;
  /** Góc (độ) trung bình của các điểm quanh neo. */
  const goc = (ma: string, k: number, f: Loc) => {
    const [nx, ny] = CT_RIENG[ma]!.neo;
    return tb(loc(khung(ma, k), f).map(([x, y]) => (Math.atan2(y - ny, x - nx) * 180) / Math.PI));
  };

  it("CT-01 Quất đuôi: đuôi vảy đỏ quét từ TRÊN xuống dưới, để lại rãnh đất nứt dài dần", () => {
    const g = [0, 1, 2, 3].map((k) => goc("CT-01", k, vayDo));
    expect(g[0]).toBeLessThan(-25);
    for (let i = 1; i < 4; i++) expect(g[i]!).toBeGreaterThan(g[i - 1]! + 12);
    expect(g[3]).toBeGreaterThan(45);
    const ranh = [0, 1, 2, 3].map((k) =>
      dem(khung("CT-01", k), ([r, , b], a, x) => a > 200 && x > 90 && r < 90 && r > 45 && b < 30),
    );
    expect(ranh[1]!).toBeGreaterThan(ranh[0]!);
    expect(ranh[2]!).toBeGreaterThan(ranh[1]! * 2);
    expect(ranh[3]!).toBeGreaterThan(ranh[2]!);
  });

  it("CT-02 Phun độc: vũng loang, HAI lỗ nanh tối, ruột vũng trong, vòng lặp khung 2-5 khép kín", () => {
    expect(CT_RIENG["CT-02"]!.pha).toEqual({ lap: [2, 5] });
    const phu = [0, 1, 2].map((k) => dem(khung("CT-02", k), () => true));
    expect(phu[1]!).toBeGreaterThan(phu[0]! * 3);
    expect(phu[2]!).toBeGreaterThan(phu[1]! * 1.3);
    for (const k of [2, 3, 4, 5]) {
      const f = khung("CT-02", k);
      const lo = loc(f, ([r, g, b], a) => a > 205 && r < 30 && g < 55 && b < 20);
      for (const s of [-1, 1])
        expect(lo.filter(([x]) => (x - 72) * s > 6 && (x - 72) * s < 24).length).toBeGreaterThan(
          15,
        );
      const ruot = (_c: unknown, a: number, x: number, y: number) =>
        a <= 130 && Math.hypot(x - 72, y - 72) < 50;
      expect(dem(f, ruot) / (Math.PI * 50 * 50)).toBeGreaterThan(0.75);
    }
    const lech = (a: number, b: number) => {
      const [p, q] = [khung("CT-02", a), khung("CT-02", b)];
      let n = 0;
      for (let i = 0; i < p.data.length; i++) n += Math.abs(p.data[i]! - q.data[i]!);
      return n;
    };
    expect(lech(5, 2)).toBeLessThan(1.35 * Math.max(lech(2, 3), lech(3, 4), lech(4, 5)));
  });

  it("CT-03 Cuộn mình: bánh xe vảy quay, ruột RỖNG cho thấy trùm; hai luống đất dài dần rồi vỡ", () => {
    const [nx, ny] = CT_RIENG["CT-03"]!.neo;
    for (const k of [1, 2, 3, 4]) {
      const f = khung("CT-03", k);
      expect(dem(f, vayDo)).toBeGreaterThan(700);
      expect(dem(f, (_c, _a, x, y) => Math.hypot(x - nx, y - ny) < 9)).toBe(0);
    }
    const dau = [1, 2, 3].map((k) =>
      Math.min(...loc(khung("CT-03", k), (_c, a) => a > 100).map((p) => p[0])),
    );
    expect(dau[1]!).toBeLessThan(dau[0]! - 15);
    expect(dau[2]!).toBeLessThan(dau[1]! - 10);
    for (const s of [-1, 1])
      expect(
        dem(khung("CT-03", 3), (_c, a, x, y) => a > 180 && x < 60 && Math.abs(y - ny - s * 25) < 8),
      ).toBeGreaterThan(60);
    expect(dem(khung("CT-03", 6), vayDo)).toBeLessThan(120);
  });

  it("CT-04 Gọi rắn con: trứng trồi CAO dần rồi vỡ đôi, tia sáng vọt lên; không vẽ thân rắn", () => {
    const [nx] = CT_RIENG["CT-04"]!.neo;
    const vo: Loc = ([r, g, b], a, x, y) =>
      a > 240 && r > 190 && g > 140 && b > 80 && Math.abs(x - nx) < 14 && y < 50;
    const dinh = (k: number) => Math.min(...loc(khung("CT-04", k), vo).map((p) => p[1]));
    expect(dem(khung("CT-04", 0), vo)).toBe(0);
    expect(dinh(2)).toBeLessThan(dinh(1) - 8);
    // sau khi vỡ: giữa ổ hở ra, hai mảnh hai bên
    const f = khung("CT-04", 6);
    const mieng = (x0: number, x1: number) =>
      dem(
        f,
        ([r, g], a, x, y) => a > 150 && r > 150 && g > 90 && x >= x0 && x < x1 && y > 48 && y < 60,
      );
    expect(mieng(nx - 20, nx - 3)).toBeGreaterThan(30);
    expect(mieng(nx + 3, nx + 20)).toBeGreaterThan(20);
    expect(mieng(nx - 1, nx + 1)).toBeLessThan(6);
    expect(dem(khung("CT-04", 3), (_c, a, _x, y) => a > 90 && y < 24)).toBeGreaterThan(25);
  });

  it("CT-05 Quật đuôi (Thanh Xà): vụt NGƯỢC từ dưới lên, ba vầng lưỡi liềm lục so le", () => {
    const g = [0, 1, 2].map((k) => goc("CT-05", k, (c, a, x, y) => luc(c, a, x, y) && x < 60));
    for (let i = 1; i < 3; i++) expect(g[i]!).toBeLessThan(g[i - 1]! - 15);
    // cắt theo bán kính ở góc 0 độ của khung 2: đúng ba vầng sáng
    const f = khung("CT-05", 2);
    let [n, truoc] = [0, false];
    for (let r = 60; r < 142; r++) {
      const i = (CT_RIENG["CT-05"]!.neo[1] * f.w + 4 + r) * 4;
      const nay = f.data[i + 3]! > 150 && f.data[i]! > 120 && f.data[i + 1]! > 210;
      if (nay && !truoc) n++;
      truoc = nay;
    }
    expect(n).toBe(3);
  });

  it("CT-06 Xà xung: đầu rắn hai mắt vàng, lưỡi đỏ chẻ, thân uốn sóng dài dần; cú cắn chỉ ở cuối đường", () => {
    const ny = CT_RIENG["CT-06"]!.neo[1];
    for (const k of [2, 3, 4]) {
      const mat = loc(khung("CT-06", k), ([r, g, b], a) => a > 240 && r > 240 && g > 200 && b < 90);
      expect(mat.filter(([, y]) => y < ny - 5).length).toBeGreaterThan(5);
      expect(mat.filter(([, y]) => y > ny + 5).length).toBeGreaterThan(5);
      expect(
        dem(khung("CT-06", k), ([r, g, b], a) => a > 240 && r > 240 && g < 90 && b < 110),
      ).toBeGreaterThan(12);
    }
    const duoi = [0, 1, 2, 3].map((k) =>
      Math.min(...loc(khung("CT-06", k), (_c, a) => a > 60).map((p) => p[0])),
    );
    for (let i = 1; i < 4; i++) expect(duoi[i]!).toBeLessThan(duoi[i - 1]! - 10);
    const nanh = (k: number) =>
      dem(
        khung("CT-06", k),
        ([r, g, b], a, _x, y) => a > 180 && r > 235 && g > 235 && b > 225 && Math.abs(y - ny) > 17,
      );
    expect(nanh(4)).toBe(0);
    expect(nanh(5)).toBeGreaterThan(20);
  });
});
