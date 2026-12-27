// VẬT THỂ TƯƠNG TÁC (#2941): hình ở `client/scripts/vat-the/`, CHỈ lên trang duyệt. Kiểm: repo khớp bản sinh, mỗi vùng đúng một cổng, xoáy quay khép vòng còn khung cổng đứng yên.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MAPS, MONSTER_BY_ID, PLAYER_RADIUS, RARITY_COLORS, RARITY_NAMES } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { castTint } from "./gfx/fx/cast-fx";
import { planWarn, warnCovers, type WarnMsg } from "./gfx/fx/telegraph";

interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
interface Cong {
  ten: string;
  ta: string;
  vung: string[];
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { CONG, TEN_VUNG, NEO } = (await import(
  /* @vite-ignore */ url("../scripts/vat-the/cong.mjs").href
)) as { CONG: Record<string, Cong>; TEN_VUNG: Record<string, string>; NEO: [number, number] };
interface Vat {
  ten: string;
  chu_thich: string;
  w: number;
  h: number;
  neo: [number, number];
  ve: (k: number) => Khung;
  dong_tac: { ten: string; khung: number; ms: number; lap: boolean }[];
  hien_tai?: { ve?: () => Khung };
}
const { VAT_THE } = (await import(
  /* @vite-ignore */ url("../scripts/vat-the/gen-vat-the.mjs").href
)) as { VAT_THE: Record<string, Vat> };
const MA = Object.keys(CONG);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const khung = new Map(
  MA.map((ma) => [ma, Array.from({ length: 9 }, (_, k) => CONG[ma]!.ve(k % 8))] as const),
);
/** Số điểm có màu khác nhau giữa hai khung trong ô [x0, x1) x [y0, y1). */
function khac(a: Khung, b: Khung, x0 = 0, y0 = 0, x1 = a.w, y1 = a.h) {
  let n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * a.w + x) * 4;
      let d = 0;
      for (let c = 0; c < 4; c++) d += Math.abs(a.data[i + c]! - b.data[i + c]!);
      if (d > 30) n++;
    }
  return n;
}

describe("cổng dịch chuyển tự làm", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vt-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/vat-the/gen-vat-the.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it.each(Object.keys(VAT_THE))("%s: ảnh + thẻ trong repo khớp bản sinh, tệp nhẹ", (ma) => {
    const v = VAT_THE[ma]!;
    for (const tep of v.hien_tai?.ve ? ["T.png", "H.png"] : ["T.png"])
      expect(
        fs.readFileSync(path.join(out, ma, tep)).equals(fs.readFileSync(path.join(REPO, ma, tep))),
      ).toBe(true);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    // vật đã có trong game thì thẻ phải có hình hiện tại để so
    expect(Boolean(v.hien_tai)).toBe(ma !== "VT-07");
    if (v.hien_tai) expect(fs.existsSync(path.join(REPO, doc(REPO).hien_tai.anh))).toBe(true);
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    expect(fs.statSync(path.join(REPO, ma, "T.png")).size).toBeLessThanOrEqual(64 * 1024);
  });

  it("mỗi bản đồ có cổng thuộc ĐÚNG MỘT dáng, tên vùng khớp dữ liệu", () => {
    const dung = MA.flatMap((ma) => CONG[ma]!.vung).sort();
    const co = MAPS.filter((m) => m.portals?.length).map((m) => m.id);
    expect(dung).toEqual([...co].sort());
    for (const m of MAPS) if (co.includes(m.id)) expect(TEN_VUNG[m.id]).toBe(m.name);
  });

  it.each(MA)("%s: xoáy quay đều và khép vòng, khung cổng không rung, không chạm mép", (ma) => {
    const F = khung.get(ma)!;
    const buoc = Array.from({ length: 8 }, (_, k) => khac(F[k]!, F[k + 1]!, 42, 50, 62, 80));
    // khung 7 -> 0 đổi cỡ như mọi bước khác: không giật ở chỗ nối
    const giua = buoc.slice(0, 7).reduce((a, b) => a + b, 0) / 7;
    expect(giua).toBeGreaterThan(60);
    expect(buoc[7]! / giua).toBeGreaterThan(0.6);
    expect(buoc[7]! / giua).toBeLessThan(1.5);
    for (let k = 0; k < 8; k++) {
      const [f, g] = [F[k]!, F[k + 1]!];
      expect(khac(f, g) / (f.w * f.h), `khung ${k}`).toBeLessThan(0.3);
      let mep = 0;
      for (let y = 0; y < f.h; y++)
        for (const x of [0, f.w - 1]) mep += f.data[(y * f.w + x) * 4 + 3]!;
      for (let x = 0; x < f.w; x++) mep += f.data[x * 4 + 3]!;
      expect(mep).toBe(0);
    }
  });

  it("chân cổng chạm đất ở neo, chừa lối giữa cho người chơi đứng thấy xoáy", () => {
    for (const ma of MA) {
      const f = khung.get(ma)![0]!;
      let day = 0;
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) if (f.data[(y * f.w + x) * 4 + 3]! > 200) day = y;
      expect(Math.abs(day - NEO[1]), ma).toBeLessThanOrEqual(6);
      // cột giữa, ngang ngực: là xoáy (đổi theo khung), không phải trụ đứng yên
      expect(khac(f, khung.get(ma)![4]!, 46, 55, 58, 75), ma).toBeGreaterThan(40);
    }
  });

  // hai dáng cùng có xoáy tròn đặc ở giữa nên phần chung vốn đã cao; dùng lại một dáng cho hai mã thì ra 1
  it("sáu dáng khác nhau về bóng", () => {
    for (const a of MA)
      for (const b of MA) {
        if (a >= b) continue;
        const [p, q] = [khung.get(a)![0]!.data, khung.get(b)![0]!.data];
        let [giao, hop] = [0, 0];
        for (let i = 3; i < p.length; i += 4) {
          if (p[i]! > 200 && q[i]! > 200) giao++;
          if (p[i]! > 200 || q[i]! > 200) hop++;
        }
        expect(giao / hop, `${a} / ${b}`).toBeLessThan(0.88);
      }
  });
});

/** Số điểm thoả `f(r, g, b, a)` trong ô. */
function dem(
  k: Khung,
  f: (r: number, g: number, b: number, a: number) => boolean,
  x0 = 0,
  y0 = 0,
  x1 = k.w,
  y1 = k.h,
) {
  let n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * k.w + x) * 4;
      if (f(k.data[i]!, k.data[i + 1]!, k.data[i + 2]!, k.data[i + 3]!)) n++;
    }
  return n;
}

describe("cửa bí cảnh, dấu nhiệm vụ, quầng đồ rơi", () => {
  it("cửa bí cảnh: đóng thì không lộ khoảng không, mở thì lộ rộng dần tới hết và vách đứng yên", () => {
    const v = VAT_THE["VT-07"]!;
    expect(v.dong_tac.map((d) => [d.khung, d.lap])).toEqual([
      [8, true],
      [8, false],
    ]);
    // nền trời đêm 0x141c3c chỉ có ở khoảng không
    const troi = Array.from({ length: 16 }, (_, k) =>
      dem(v.ve(k), (r, g, b) => r === 0x14 && g === 0x1c && b === 0x3c),
    );
    for (const n of troi.slice(0, 8)) expect(n).toBe(0);
    expect(troi[10]!).toBeGreaterThan(20);
    expect(troi[12]!).toBeGreaterThan(troi[10]! * 1.5);
    expect(troi[15]!).toBeGreaterThan(600);
    // mở hết thì không sót mép cánh đá trong lòng cửa (chừa vài điểm bụi đá đang rơi)
    expect(
      dem(
        v.ve(15),
        (r, g, b) => r > 0x50 && Math.abs(r - g) < 8 && Math.abs(g - b) < 14,
        38,
        56,
        82,
        90,
      ),
    ).toBeLessThan(6);
    expect(khac(v.ve(0), v.ve(15), 8, 0, 120, 22)).toBeLessThan(4);
  });

  it("dấu nhiệm vụ: `?` to và sáng hơn `!`, cả hai có viền tối để thấy trên nền sáng", () => {
    const vang = (r: number, g: number, b: number, a: number) =>
      a > 200 && r > 230 && g > 150 && b < 235;
    const [nhan, tra] = ["VT-08", "VT-09"].map((ma) => VAT_THE[ma]!.ve(0));
    expect(dem(tra!, vang)).toBeGreaterThan(dem(nhan!, vang) * 1.3);
    for (const f of [nhan!, tra!])
      expect(dem(f, (r, g, b, a) => a === 255 && r < 60 && g < 40 && b < 30)).toBeGreaterThan(40);
  });

  it("quầng đồ rơi: đủ năm bậc đúng tên, đúng màu; càng hiếm càng cao và nhiều nét hơn", () => {
    const Q = RARITY_NAMES.map((ten, b) => {
      const v = VAT_THE[`VT-${10 + b}`]!;
      expect(v.ten).toBe(`Quầng đồ rơi: ${ten}`);
      const c = RARITY_COLORS[b]!;
      const f = v.ve(0);
      expect(
        dem(
          f,
          (r, g, bl, a) =>
            a > 20 &&
            Math.abs(r - (c >> 16)) + Math.abs(g - ((c >> 8) & 255)) + Math.abs(bl - (c & 255)) <
              12,
        ),
        ten,
      ).toBeGreaterThan(60);
      let dinh = f.h;
      for (let y = f.h - 1; y >= 0; y--)
        if (dem(f, (_r, _g, _b, a) => a > 20, 0, y, f.w, y + 1) > 2) dinh = y;
      return { cao: v.neo[1] - dinh, net: dem(f, (_r, _g, _b, a) => a > 200) };
    });
    for (let b = 1; b < 5; b++) {
      expect(Q[b]!.net, `bậc ${b}`).toBeGreaterThan(Q[b - 1]!.net);
      if (b > 1) expect(Q[b]!.cao, `bậc ${b}`).toBeGreaterThan(Q[b - 1]!.cao);
    }
  });

  it("vật nhỏ: khung lặp khép vòng, không chạm mép", () => {
    // hình báo trước đòn (BD) chạy một lượt rồi tắt nên không nối vòng: có test riêng ở cuối tệp
    for (const ma of Object.keys(VAT_THE).slice(6)) {
      if (ma.startsWith("BD-")) continue;
      const F = Array.from({ length: 8 }, (_, k) => VAT_THE[ma]!.ve(k));
      const buoc = F.map((f, k) => khac(f, F[(k + 1) % 8]!));
      expect(Math.min(...buoc), ma).toBeGreaterThan(0);
      expect(buoc[7]!, ma).toBeLessThanOrEqual(Math.max(...buoc.slice(0, 7)) * 1.5);
      for (const f of F) {
        const hien = (_r: number, _g: number, _b: number, a: number) => a > 0;
        expect(
          dem(f, hien, 0, 0, f.w, 1) +
            dem(f, hien, 0, 0, 1, f.h) +
            dem(f, hien, f.w - 1, 0, f.w, f.h),
          ma,
        ).toBe(0);
      }
    }
  });
});

const { DAN, DAN_NEO, BAN_KINH } = (await import(
  /* @vite-ignore */ url("../scripts/vat-the/dan-quai.mjs").href
)) as {
  DAN: Record<
    string,
    { he: string; tint: number; dung: string[]; bay: (m: Khung, k: number) => void }
  >;
  DAN_NEO: [number, number];
  BAN_KINH: number;
};
const { moi } = (await import(/* @vite-ignore */ url("../scripts/vat-the/vt-but.mjs").href)) as {
  moi: (w: number, h: number) => Khung;
};
const DQ = Object.keys(DAN);

describe("đạn quái thường theo hệ (#2942)", () => {
  const [X, Y] = DAN_NEO;
  const F = new Map(
    DQ.map((ma) => [ma, Array.from({ length: 14 }, (_, k) => VAT_THE[ma]!.ve(k))] as const),
  );
  const alpha = (k: Khung, x: number, y: number) => k.data[(y * k.w + x) * 4 + 3]!;

  it("mọi quái thường bắn đạn đều có đúng một hình, thẻ ghi đủ tên và màu cũ khớp game", () => {
    const can = new Map<string, string[]>();
    for (const m of Object.values(MONSTER_BY_ID)) {
      if (m.boss || m.boltSpeed === undefined) continue;
      const he = m.boltElement ?? m.element!;
      can.set(he, [...(can.get(he) ?? []), m.name]);
    }
    const co = new Map(Object.values(DAN).map((d) => [d.he, [...d.dung].sort()]));
    expect([...co].sort()).toEqual([...can].map(([h, t]) => [h, t.sort()]).sort());
    for (const d of Object.values(DAN)) expect(d.tint).toBe(castTint(d.he));
  });

  it("bán kính vẽ = bán kính máy chủ tính trúng", () => {
    const src = fs.readFileSync(fileURLToPath(url("../../server/src/systems/bolt.ts")), "utf-8");
    expect(Number(/export const BOLT_RADIUS = (\d+)/.exec(src)![1])).toBe(BAN_KINH);
  });

  it.each(DQ)(
    "%s: thân đạn không to hơn cũng không nhỏ hơn vùng trúng, đuôi chỉ ở phía sau",
    (ma) => {
      for (const k of F.get(ma)!.slice(0, 8)) {
        let [tren, duoi, truoc, dac] = [0, 0, 0, 0];
        for (let y = 0; y < k.h; y++)
          for (let x = X - 1; x < k.w; x++) {
            const a = alpha(k, x, y);
            if (!a) continue;
            truoc = Math.max(truoc, x + 1 - X);
            tren = Math.max(tren, Y - y);
            duoi = Math.max(duoi, y + 1 - Y);
            if (a > 140 && Math.hypot(x + 0.5 - X, y + 0.5 - Y) < BAN_KINH) dac++;
          }
        // tối đa: bán kính + viền 1 px + làm tròn 1 px
        for (const v of [tren, duoi, truoc]) {
          expect(v).toBeLessThanOrEqual(BAN_KINH + 2);
          expect(v).toBeGreaterThanOrEqual(BAN_KINH - 1);
        }
        expect(dac).toBeGreaterThan(45); // nửa trước của đĩa trúng ~ 63 điểm
      }
    },
  );

  it.each(DQ)(
    "%s: bay khép vòng và có chuyển động, chớp trúng nở ra rồi tan, không chạm mép ô",
    (ma) => {
      const f = F.get(ma)!;
      for (let k = 0; k < 8; k++) expect(khac(f[k]!, f[(k + 1) % 8]!)).toBeGreaterThan(20);
      // pha 8 / 8 của chu kỳ phải trùng khung 0 (chừa sai số làm tròn ở mép)
      const cuoi = moi(f[0]!.w, f[0]!.h);
      DAN[ma]!.bay(cuoi, 8);
      expect(khac(cuoi, f[0]!)).toBeLessThan(6);
      const tam = f.slice(8).map((k) => {
        let [r, tong] = [0, 0];
        for (let y = 0; y < k.h; y++)
          for (let x = 0; x < k.w; x++) {
            const a = alpha(k, x, y);
            tong += a;
            if (a > 40) r = Math.max(r, Math.hypot(x + 0.5 - X, y + 0.5 - Y));
          }
        return { r, tong };
      });
      expect(tam[3]!.r).toBeGreaterThan(tam[0]!.r * 1.4);
      for (const t of tam) expect(t.r).toBeLessThanOrEqual(21);
      expect(tam[5]!.tong).toBeLessThan(Math.max(...tam.map((t) => t.tong)) * 0.6);
      for (const k of f)
        for (let i = 0; i < k.w; i++) {
          expect(alpha(k, i, 0) + alpha(k, i, k.h - 1)).toBe(0);
          if (i < k.h) expect(alpha(k, 0, i) + alpha(k, k.w - 1, i)).toBe(0);
        }
    },
  );

  it("khác nhau về HÌNH, không chỉ màu: bóng của hai hệ bất kỳ lệch rõ", () => {
    const bongDan = (ma: string) => {
      const k = F.get(ma)![2]!;
      return Array.from({ length: k.w * k.h }, (_, i) => k.data[i * 4 + 3]! > 127);
    };
    for (let i = 0; i < DQ.length; i++)
      for (let j = 0; j < i; j++) {
        const [a, b] = [bongDan(DQ[i]!), bongDan(DQ[j]!)];
        const lech = a.filter((v, n) => v !== b[n]).length;
        expect(lech, `${DQ[i]} / ${DQ[j]}`).toBeGreaterThan(40);
      }
  });

  it("bộ nhớ ảnh mỗi hệ: 14 khung 64x40 = 140 KB, tệp tải dưới 12 KB", () => {
    for (const ma of DQ) {
      const v = VAT_THE[ma]!;
      const khungSo = v.dong_tac.reduce((t, d) => t + d.khung, 0);
      expect(v.w * v.h * 4 * khungSo).toBe(143_360);
      expect(fs.statSync(path.join(REPO, ma, "T.png")).size).toBeLessThan(12_000);
    }
  });
});

const { DON, HE_DON, VQ_NEO, NV, veDon } = (await import(
  /* @vite-ignore */ url("../scripts/vat-the/don-gan.mjs").href
)) as {
  DON: Record<string, { tam: number; loai: string[] }>;
  HE_DON: Record<string, string[]>;
  VQ_NEO: [number, number];
  NV: number;
  veDon: (ma: string, he: string, k: number) => Khung;
};
const VQ = Object.keys(DON);

describe("vệt đòn gần quái thường (#2942)", () => {
  const [X, Y] = VQ_NEO;
  const F = new Map(
    VQ.flatMap((ma) =>
      HE_DON[ma]!.map(
        (he) => [`${ma} ${he}`, Array.from({ length: NV }, (_, k) => veDon(ma, he, k))] as const,
      ),
    ),
  );
  const dac = (k: Khung) => Array.from({ length: k.w * k.h }, (_, i) => k.data[i * 4 + 3]! > 100);
  /** Số điểm lệch bóng; `dx` = dời `b` sang phải trước khi so (hai dáng khác tầm phải canh thẳng đầu đòn). */
  const lech = (a: Khung, b: Khung, dx = 0) => {
    const [u, v] = [dac(a), dac(b)];
    let n = 0;
    for (let y = 0; y < a.h; y++)
      for (let x = 0; x < a.w; x++) {
        const t = x - dx;
        if (u[y * a.w + x] !== (t >= 0 && t < a.w && v[y * a.w + t]!)) n++;
      }
    return n;
  };
  // tầm xa (kể cả quái độc có đạn) không đánh gần: khớp `isRanged` của máy chủ
  const ganDanh = Object.values(MONSTER_BY_ID).filter(
    (m) =>
      !m.boss &&
      m.behavior !== "ranged" &&
      !(m.behavior === "poisoner" && m.boltRange !== undefined),
  );

  it("mọi quái thường đánh gần thuộc đúng một dáng, đủ hệ, tầm vẽ = tầm ngắn nhất của nhóm", () => {
    expect(VQ.flatMap((ma) => DON[ma]!.loai).sort()).toEqual(ganDanh.map((m) => m.id).sort());
    for (const ma of VQ) {
      const nhom = DON[ma]!.loai.map((id) => MONSTER_BY_ID[id]!);
      expect(DON[ma]!.tam).toBe(Math.min(...nhom.map((m) => m.attackRange)) + PLAYER_RADIUS);
      expect([...HE_DON[ma]!].sort()).toEqual(
        [...new Set(nhom.map((m) => m.element ?? "none"))].sort(),
      );
    }
  });

  it.each([...F.keys()])(
    "%s: thấy ngay từ khung đầu, tới gần hết tầm mà không vượt, rồi tan",
    (ten) => {
      const f = F.get(ten)!;
      const tam = DON[ten.slice(0, 5)]!.tam;
      let xa = 0;
      const tong = f.map((k) => {
        let t = 0;
        for (let y = 0; y < k.h; y++)
          for (let x = 0; x < k.w; x++) {
            const a = k.data[(y * k.w + x) * 4 + 3]!;
            if (!a) continue;
            t += a;
            xa = Math.max(xa, Math.hypot(x + 0.5 - X, y + 0.5 - Y));
            // không bị ô cắt cụt
            expect(y > 0 && y < k.h - 1 && x < k.w - 1).toBe(true);
          }
        return t / 255;
      });
      expect(xa).toBeLessThanOrEqual(tam);
      expect(xa).toBeGreaterThan(tam * 0.85);
      expect(tong[0]!).toBeGreaterThan(70); // sát thương tới cùng lúc với tin: không được mở màn trống
      expect(tong[4]!).toBeLessThan(Math.max(...tong) * 0.62);
      for (let k = 1; k < NV; k++) expect(khac(f[k - 1]!, f[k]!)).toBeGreaterThan(40);
    },
  );

  it("hệ màu nhạt (kim, phong, băng) có viền sẫm bao quanh, không chìm trên nền tuyết", () => {
    const TUYET = [226, 234, 240];
    for (const [ten, f] of F) {
      if (!/ (kim|phong|bang)$/.test(ten)) continue;
      for (const k of f.slice(1, 4)) {
        const a = (x: number, y: number) =>
          x < 0 || y < 0 || x >= k.w || y >= k.h ? 0 : k.data[(y * k.w + x) * 4 + 3]!;
        let [mep, ro] = [0, 0];
        for (let y = 0; y < k.h; y++)
          for (let x = 0; x < k.w; x++) {
            if (a(x, y) <= 127) continue;
            if (Math.min(a(x - 1, y), a(x + 1, y), a(x, y - 1), a(x, y + 1)) >= 40) continue;
            mep++;
            const i = (y * k.w + x) * 4;
            const lechMau = TUYET.map((c, j) => ((c - k.data[i + j]!) * a(x, y)) / 255);
            if (Math.hypot(...lechMau) > 150) ro++;
          }
        // đo: chưa có viền 0,15 - 0,73; có viền từ 0,99
        expect(ro / mep, ten).toBeGreaterThan(0.9);
      }
    }
  });

  it("bảy dáng khác nhau về HÌNH; cùng dáng thì hệ khác nhau ở hạt chứ không chỉ đổi màu", () => {
    for (let i = 0; i < VQ.length; i++)
      for (let j = 0; j < i; j++)
        expect(
          lech(
            veDon(VQ[i]!, HE_DON[VQ[i]!]![0]!, 1),
            veDon(VQ[j]!, HE_DON[VQ[j]!]![0]!, 1),
            DON[VQ[i]!]!.tam - DON[VQ[j]!]!.tam,
          ),
          `${VQ[i]} / ${VQ[j]}`,
        ).toBeGreaterThan(150);
    for (const ma of VQ) {
      const H = HE_DON[ma]!;
      for (let i = 0; i < H.length; i++)
        for (let j = 0; j < i; j++)
          expect(
            lech(F.get(`${ma} ${H[i]}`)![3]!, F.get(`${ma} ${H[j]}`)![3]!),
            `${ma} ${H[i]} / ${H[j]}`,
          ).toBeGreaterThan(8);
    }
  });

  it("bộ nhớ ảnh mỗi dáng mỗi hệ: 5 khung 60x60 = 72 KB, tệp mỗi thẻ dưới 20 KB", () => {
    for (const ma of VQ) {
      const v = VAT_THE[ma]!;
      expect(v.w * v.h * 4 * NV).toBe(72_000);
      expect(v.dong_tac).toHaveLength(HE_DON[ma]!.length);
      expect(fs.statSync(path.join(REPO, ma, "T.png")).size).toBeLessThan(20_000);
    }
  });
});

interface Vung {
  hinh: "tron" | "quat" | "duong";
  r: number;
  r0?: number;
  arc?: number;
  w?: number;
}
const { VUNG_MAU, NB_GONG, NB_DAP, NGOC, khungVung, veVung } = (await import(
  /* @vite-ignore */ url("../scripts/vat-the/bao-truoc.mjs").href
)) as {
  VUNG_MAU: Record<string, Vung>;
  NB_GONG: number;
  NB_DAP: number;
  NGOC: number;
  khungVung: (v: Vung) => { w: number; h: number; o: [number, number] };
  veVung: (v: Vung, p: number, k: number, dap?: number) => Khung;
};

describe("hình báo trước đòn (#2942)", () => {
  it("ảnh khe nứt trong game (`bao-truoc/nut.png`, shader `warn-art.ts`) là bản sinh từ mã vẽ", async () => {
    const { nutPNG, BAO_TRUOC_DIR } = (await import(
      /* @vite-ignore */ url("../scripts/vat-the/dong-goi-cong.mjs").href
    )) as { nutPNG: () => Uint8Array; BAO_TRUOC_DIR: string };
    expect(fs.readdirSync(BAO_TRUOC_DIR)).toEqual(["nut.png"]);
    expect(fs.readFileSync(path.join(BAO_TRUOC_DIR, "nut.png")).equals(nutPNG())).toBe(true);
  });

  const BD = Object.keys(VUNG_MAU);
  const plan = (v: Vung) =>
    planWarn({
      kind: "warn",
      shape: { tron: "circle", quat: "cone", duong: "line" }[v.hinh],
      x: 0,
      y: 0,
      r: v.r,
      r0: v.r0,
      arc: v.arc,
      w: v.w,
      angle: 0,
      ms: 1000,
    } as WarnMsg)!;
  const F = new Map(
    BD.map(
      (ma) => [ma, Array.from({ length: NB_GONG + NB_DAP }, (_, k) => VAT_THE[ma]!.ve(k))] as const,
    ),
  );
  const a = (f: Khung, x: number, y: number) => f.data[(y * f.w + x) * 4 + 3]!;

  // cỡ mẫu trên thẻ và các cỡ khác có thật trong bảng quái / trùm
  const CO: [string, Vung][] = [
    ...BD.map((ma) => [ma, VUNG_MAU[ma]!] as [string, Vung]),
    ["tròn 150", { ...VUNG_MAU["BD-01"]!, r: 150 }],
    ["vành 230 / 70", { ...VUNG_MAU["BD-02"]!, r: 230, r0: 70 }],
    ["quạt 160 / 2,4 rad", { ...VUNG_MAU["BD-03"]!, r: 160, arc: 2.4 }],
    ["đường 440 x 90", { ...VUNG_MAU["BD-04"]!, r: 440, w: 90 }],
  ];
  it.each(CO)("%s: phủ ĐÚNG vùng trúng của máy chủ, không thiếu không thừa", (_ten, v) => {
    const { o } = khungVung(v);
    const p = plan(v);
    for (const f of [veVung(v, 0.1, 0), veVung(v, 1, 7), veVung(v, 1, 0, 1)]) {
      let lech = 0;
      let co = 0;
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) {
          const trung = warnCovers(p, x + 0.5 - o[0], y + 0.5 - o[1]);
          if (trung) co++;
          if (trung !== a(f, x, y) > 0) lech++;
        }
      expect(co).toBeGreaterThan(1000);
      expect(lech).toBe(0);
    }
  });

  it.each(BD)("%s: phần tô lớn dần đều tới đầy ở khung cuối, đáp xong thì tắt dần", (ma) => {
    const f = F.get(ma)!;
    // độ đục riêng của phần đã tô ở từng khung (nét mờ của phần chưa tô không tính)
    const day = f
      .slice(0, NB_GONG)
      .map((k, i) => dem(k, (_r, _g, _b, al) => al === Math.round(92 + (58 * (i + 1)) / NB_GONG)));
    for (let k = 1; k < NB_GONG; k++) expect(day[k]!, `khung ${k}`).toBeGreaterThan(day[k - 1]!);
    const tong = f
      .slice(NB_GONG)
      .map((k) => k.data.reduce((t, c, i) => t + (i % 4 === 3 ? c : 0), 0));
    for (let k = 1; k < NB_DAP; k++) expect(tong[k]!).toBeLessThan(tong[k - 1]! * 0.75);
    // nét viền đậm hẳn từ khung đầu: người chơi thấy ngay ranh giới
    const { h, o } = khungVung(VUNG_MAU[ma]!);
    const cot = Array.from({ length: h }, (_, y) => a(f[0]!, o[0] + 40, y));
    expect(cot.find((v) => v > 0)).toBeGreaterThanOrEqual(250);
  });

  it("chỉ vành khuyên có mép màu ngọc, và mép đó nằm sát chỗ an toàn", () => {
    const ngoc = (r: number, g: number, b: number) => ((r << 16) | (g << 8) | b) === NGOC;
    for (const ma of BD) {
      const f = F.get(ma)![3]!;
      const n = dem(f, ngoc);
      if (ma !== "BD-02") {
        expect(n, ma).toBe(0);
        continue;
      }
      expect(n).toBeGreaterThan(300);
      const { o } = khungVung(VUNG_MAU[ma]!);
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) {
          const i = (y * f.w + x) * 4;
          if (!ngoc(f.data[i]!, f.data[i + 1]!, f.data[i + 2]!)) continue;
          const d = Math.hypot(x + 0.5 - o[0], y + 0.5 - o[1]);
          expect(d).toBeLessThan(VUNG_MAU[ma]!.r0! + 3);
        }
    }
  });
});
