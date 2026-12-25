// THANG HÀO NHOÁNG, phần hình (#2842): số khớp hợp đồng `docs/THANG_HAO_NHOANG.md`, bậc cao hơn luôn THẤY nhiều hơn, trang trí không nói dối về tầm đánh, mười hệ mười hoa văn, tệp trong repo đúng bản sinh.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ELEMENTS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";

const url = (p: string) => new URL(p, import.meta.url);
const tep = (p: string) => fileURLToPath(url(`../../${p}`));
const M: any = await import(/* @vite-ignore */ url("../scripts/hieu-ung/thang-bac.mjs").href);
const { HU_TAT_CA }: any = await import(/* @vite-ignore */ url("../scripts/hieu-ung/hu.mjs").href);
const { Man }: any = await import(/* @vite-ignore */ url("../scripts/hieu-ung/but.mjs").href);
const HE = Object.keys(M.NET_HE);
const HO_SO = [0, 1, 2];

type Khung = { w: number; h: number; data: Uint8ClampedArray };
/** Điểm mà bậc `bac` vẽ thêm / đổi so với hình chiêu trần (không người). */
function them(he: string, bac: number, k: number, hoSo = 2) {
  const f: Khung = M.dungThu(he, bac, k, { hoSo, coNguoi: false });
  const hu = HU_TAT_CA[M.NET_HE[he].chieu];
  const g: Khung | null = k < hu.so_khung ? M.khungHu(hu, k) : null;
  const ox = M.KHUNG.neo[0] - hu.neo[0];
  const oy = M.KHUNG.neo[1] - hu.neo[1];
  const o: [number, number][] = [];
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      const i = (y * f.w + x) * 4;
      const trong = g && x >= ox && y >= oy && x < ox + g.w && y < oy + g.h;
      const j = trong ? ((y - oy) * g.w + x - ox) * 4 : -1;
      const khac = [0, 1, 2, 3].some((c) => f.data[i + c] !== (j < 0 ? 0 : g!.data[j + c]));
      if (khac && f.data[i + 3]! > 24) o.push([x, y]);
    }
  return o;
}
const KS = [...Array(M.KHUNG.so).keys()];
const nho = new Map<string, [number, number][][]>();
const moiKhung = (he: string, bac: number, hoSo = 2) => {
  const khoa = `${he}/${bac}/${hoSo}`;
  if (!nho.has(khoa)) nho.set(khoa, KS.map((k) => them(he, bac, k, hoSo))); // prettier-ignore
  return nho.get(khoa)!;
};

describe("số của thang", () => {
  it("khớp bảng mục 2 của hợp đồng", () => {
    const doc = fs.readFileSync(tep("docs/THANG_HAO_NHOANG.md"), "utf-8");
    const muc2 = doc.slice(doc.indexOf("## 2."), doc.indexOf("## 3."));
    const hang = [...muc2.matchAll(/^\| (\d) \| ([\d,]+) \| [^|]+ \| (\d+) \/ (\d+) \/ (\d+) \| [^|]+ \| (\d|không) \|/gm)]; // prettier-ignore
    expect(
      hang.map((h) => ({
        bac: +h[1]!,
        co: +h[2]!.replace(",", "."),
        hat: [+h[3]!, +h[4]!, +h[5]!],
        duAnh: +h[6]! || 0,
      })),
    ).toEqual(M.BAC);
  });

  it("bậc hoặc tầng cao hơn không bao giờ cho cỡ / hạt / lớp ít hơn, ở mọi hồ sơ; quầng có từ bậc 2 ở mọi hồ sơ, bậc 1 không có", () => {
    const so = (b: number, h: number, t: number) => {
      const { co, hat, duAnh, ...co_ } = M.lopCua(b, h, t);
      return [co, hat, duAnh, ...Object.values(co_).map(Number)] as number[];
    };
    const khongKem = (a: number[], b: number[]) => a.every((v, i) => v <= b[i]!);
    for (const h of HO_SO)
      for (let b = 1; b <= 5; b++)
        for (let t = 1; t <= 6; t++) {
          if (b < 5) expect(khongKem(so(b, h, t), so(b + 1, h, t)), `${b}/${h}/${t}`).toBe(true);
          if (t < 6) expect(khongKem(so(b, h, t), so(b, h, t + 1)), `${b}/${h}/${t}`).toBe(true);
        }
    for (const h of HO_SO)
      expect([1, 2, 3, 4, 5].map((b) => M.lopCua(b, h).quang)).toEqual([
        false,
        true,
        true,
        true,
        true,
      ]);
  });

  it("đủ mọi hệ của `shared`, mỗi thẻ một hệ", () => {
    expect([...HE].sort()).toEqual(ELEMENTS.map((e) => e.id as string).sort());
    expect(M.MA_BC.map(([, he]: string[]) => he)).toEqual(HE);
  });
});

describe.each(HE)("hệ %s", (he) => {
  it("nhìn thấy hơn kém: bậc cao hơn vẽ thêm nhiều điểm hơn hẳn, cả ở hồ sơ Thấp", () => {
    for (const [hoSo, hon] of [
      [2, 1.15],
      [0, 1.04],
    ] as const) {
      const tong = [1, 2, 3, 4, 5].map((b) =>
        moiKhung(he, b, hoSo).reduce((s, d) => s + d.length, 0),
      );
      for (let b = 1; b < 5; b++)
        expect(tong[b]! / tong[b - 1]!, `hồ sơ ${hoSo}: ${tong}`).toBeGreaterThan(hon);
    }
  });

  it("không nói dối về tầm: trang trí ở trong tầm của hình chiêu, phần sau lưng chỉ quanh chân; không cụt ở mép khung", () => {
    const hu = HU_TAT_CA[M.NET_HE[he].chieu];
    const [nx, ny] = M.KHUNG.neo;
    const xa = nx + hu.w - hu.neo[0];
    const cham = moiKhung(he, 5).flat();
    const sai = {
      quaTam: cham.filter(([x]) => x > xa),
      mep: cham.filter(([x, y]) => x < 1 || y < 1 || x > M.KHUNG.w - 2 || y > M.KHUNG.h - 2),
      sauLung: cham.filter(
        ([x, y]) =>
          x < nx - 8 &&
          Math.hypot(x - nx, (y - ny - M.KHUNG.chan) / M.DET) >= M.R_CHAN * 1.6 * 1.25,
      ),
    };
    expect(sai).toEqual({ quaTam: [], mep: [], sauLung: [] });
  });

  it("quầng không đục quá trần của hợp đồng", () => {
    const m = new Man(120, 90);
    M.veQuang(m, he, 60, 45, 43);
    const a = m.data.filter((_: number, i: number) => i % 4 === 3);
    expect(Math.max(...a)).toBeGreaterThan(60);
    expect(Math.max(...a)).toBeLessThanOrEqual(Math.ceil(0.45 * 255));
  });

  it("đáp đòn thứ hai là vòng hở: từ khung thứ hai lòng vòng còn trống để thấy hình chiêu", () => {
    const { w, h, r } = M.LOP.dap;
    const m = new Man(w, h);
    M.veDap(m, he, w / 2, h / 2, r, 0.4);
    let phu = 0;
    let n = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (Math.hypot(x + 0.5 - w / 2, y + 0.5 - h / 2) < r * 0.3) {
          n++;
          if (m.data[(y * w + x) * 4 + 3] > 24) phu++;
        }
    expect(phu / n).toBeLessThan(0.1);
  });
});

it("mười hệ mười hình: trận và đáp đòn khác nhau cả khi bỏ màu", () => {
  for (const ten of ["tran", "dap"]) {
    const bong = HE.map((he) => {
      const s = M.toLop(he, ten);
      return Array.from({ length: s.w * s.h }, (_, i) => s.data[i * 4 + 3] > 24);
    });
    for (let a = 0; a < HE.length; a++)
      for (let b = a + 1; b < HE.length; b++) {
        const khac = bong[a]!.filter((v, i) => v !== bong[b]![i]).length;
        const co = bong[a]!.filter(Boolean).length;
        expect(khac / co, `${ten}: ${HE[a]} / ${HE[b]}`).toBeGreaterThan(0.15);
      }
  }
});

it("tệp trong repo đúng bản sinh; thẻ giữ các mã khác của manifest", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bac-"));
  try {
    const that = tep("docs/art/tu-lam/manifest.json");
    fs.copyFileSync(that, path.join(dir, "manifest.json"));
    M.ghiThe(dir);
    M.ghiLop(path.join(dir, "lop"));
    expect(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")).toBe(
      fs.readFileSync(that, "utf-8"),
    );
    const giong = (a: string, b: string) => expect(fs.readFileSync(a).equals(fs.readFileSync(b)), b).toBe(true); // prettier-ignore
    for (const [ma] of M.MA_BC) giong(path.join(dir, ma, "T.png"), tep(`docs/art/tu-lam/${ma}/T.png`)); // prettier-ignore
    const lop = fs.readdirSync(path.join(dir, "lop")).sort();
    expect(lop).toHaveLength(20);
    expect(fs.readdirSync(tep("docs/art/hieu-ung-bac")).sort()).toEqual(lop);
    for (const f of lop) giong(path.join(dir, "lop", f), tep(`docs/art/hieu-ung-bac/${f}`));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);
