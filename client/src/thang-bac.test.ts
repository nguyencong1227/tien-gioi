// THANG HÀO NHOÁNG, phần hình (#2842): số khớp hợp đồng `docs/THANG_HAO_NHOANG.md`, bậc cao hơn luôn THẤY nhiều hơn, trang trí không nói dối về tầm đánh, mười hệ mười hoa văn, tệp trong repo đúng bản sinh.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ELEMENTS, SHAPE_DEFAULT_STYLE } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";

const url = (p: string) => new URL(p, import.meta.url);
const tep = (p: string) => fileURLToPath(url(`../../${p}`));
const M: any = await import(/* @vite-ignore */ url("../scripts/hieu-ung/thang-bac.mjs").href);
const { HU_TAT_CA }: any = await import(/* @vite-ignore */ url("../scripts/hieu-ung/hu.mjs").href);
const { Man }: any = await import(/* @vite-ignore */ url("../scripts/hieu-ung/but.mjs").href);
const HE = Object.keys(M.NET_HE);
const HO_SO = [0, 1, 2];

type Khung = { w: number; h: number; data: Uint8ClampedArray };
/** Điểm mà bậc `bac` vẽ thêm / đổi so với hình chiêu trần (không người); `hinh` = hình chiêu thử. */
function them(he: string, bac: number, k: number, hoSo: number, hinh: string) {
  const f: Khung = M.dungThu(he, bac, k, { hoSo, coNguoi: false, hinh });
  const hu = huCua(he, hinh);
  const g: Khung | null = k < hu.so_khung ? M.khungHu(hu, k) : null;
  const [X, Y] = M.boCuc(hinh, hu).dat(k);
  const ox = Math.round(X - hu.neo[0]);
  const oy = Math.round(Y - hu.neo[1]);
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
const huCua = (he: string, hinh: string) =>
  HU_TAT_CA[hinh === "cone" ? M.NET_HE[he].chieu : M.THU_HINH[hinh].chieu];
const KS = [...Array(M.KHUNG.so).keys()];
const nho = new Map<string, [number, number][][]>();
const moiKhung = (he: string, bac: number, hoSo = 2, hinh = "cone") => {
  const khoa = `${he}/${bac}/${hoSo}/${hinh}`;
  if (!nho.has(khoa))
    nho.set(
      khoa,
      KS.map((k) => them(he, bac, k, hoSo, hinh)),
    );
  return nho.get(khoa)!;
};
/** Mười hệ với chiêu hình quạt + sáu hình chiêu khác. */
const CA: [string, string, string][] = [
  ...HE.map((he) => [`hệ ${he}`, he, "cone"] as [string, string, string]),
  ...Object.entries(M.THU_HINH).map(
    ([hinh, v]: any) => [`hình ${hinh}`, v.he, hinh] as [string, string, string],
  ),
];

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

describe.each(CA)("%s", (_ten, he, hinh) => {
  it("nhìn thấy hơn kém: bậc cao hơn vẽ thêm nhiều điểm hơn hẳn, cả ở hồ sơ Thấp", () => {
    for (const [hoSo, hon] of [
      [2, hinh === "cone" ? 1.15 : 1.1], // hình to che bớt lớp dưới nên hơn kém đo được nhỏ hơn
      [0, 1.04],
    ] as const) {
      const tong = [1, 2, 3, 4, 5].map((b) =>
        moiKhung(he, b, hoSo, hinh).reduce((s, d) => s + d.length, 0),
      );
      for (let b = 1; b < 5; b++)
        expect(tong[b]! / tong[b - 1]!, `hồ sơ ${hoSo}: ${tong}`).toBeGreaterThan(hon);
    }
  });

  it("không nói dối về tầm: trang trí ở trong tầm của chiêu hoặc quanh chân người dùng; không cụt ở mép", () => {
    const hu = huCua(he, hinh);
    const { nhom, nguoi, dat, tam, w, h } = M.boCuc(hinh, hu);
    const [nx, ny] = nguoi;
    const [cx, cy] = dat(M.KHUNG.so);
    const x0 = cx - hu.neo[0];
    const y0 = cy - hu.neo[1];
    const quanhChan = (x: number, y: number, r: number) =>
      Math.hypot(x - nx, (y - ny - M.KHUNG.chan) / M.DET) < r;
    const trongTo = (x: number, y: number) => x >= x0 - 1 && x <= x0 + hu.w && y >= y0 - 1 && y <= y0 + hu.h; // prettier-ignore
    const trongTam: Record<string, (x: number, y: number) => boolean> = {
      // tờ hình của chiêu, hoặc trong bán kính tầm ở phía trước mặt (chiêu tia hẹp thì chỉ trong tờ)
      huong: (x, y) =>
        trongTo(x, y) || (hinh !== "line" && x >= nx - 8 && Math.hypot(x - nx, y - ny) <= tam + 1),
      than: (x, y) => trongTo(x, y) || quanhChan(x, y, tam),
      vung: trongTo,
      bay: (x, y) => trongTo(Math.max(x, x0), y), // dư ảnh nằm trên đường bay, phía sau đạn
    };
    const cham = moiKhung(he, 5, 2, hinh).flat();
    expect({
      ngoaiTam: cham.filter(
        ([x, y]) => !quanhChan(x, y, M.R_CHAN * 1.6 * 1.25) && !trongTam[nhom]!(x, y),
      ).length,
      mep: cham.filter(([x, y]) => x < 1 || y < 1 || x > w - 2 || y > h - 2).length,
    }).toEqual({ ngoaiTam: 0, mep: 0 });
  });
});

it("luật đặt lớp có đủ mọi hình chiêu của `shared`, mỗi nhóm có ít nhất một thẻ thử", () => {
  for (const h of Object.keys(SHAPE_DEFAULT_STYLE)) expect(M.NHOM_HINH[h], h).toBeTruthy();
  expect(new Set(["cone", ...Object.keys(M.THU_HINH)].map((h) => M.NHOM_HINH[h]))).toEqual(
    new Set(Object.values(M.NHOM_HINH)),
  );
});

it("chiêu lên bản thân: đáp đòn và chớp không đè lên người (bậc 5 vẫn thấy đủ người như bậc 4)", () => {
  expect(M.boCuc("self", huCua("none", "self")).chop).toBe(0);
  // số điểm của nhân vật còn nhìn thấy = điểm khác nhau giữa bản có người và bản không người
  const thay = (bac: number, k: number) => {
    const [co, khong] = [true, false].map((coNguoi) =>
      M.dungThu("none", bac, k, { hinh: "self", coNguoi }),
    );
    let n = 0;
    for (let i = 0; i < co.data.length; i += 4)
      if ([0, 1, 2, 3].some((c) => co.data[i + c] !== khong.data[i + c])) n++;
    return n;
  };
  for (const k of [4, 5, 6, 7]) {
    expect(thay(4, k), `khung ${k}`).toBeGreaterThan(100);
    expect(thay(5, k), `khung ${k}`).toBe(thay(4, k));
  }
});

describe.each(HE)("hệ %s: từng lớp", (he) => {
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
    for (const [ma] of [...M.MA_BC, ...M.MA_HINH]) giong(path.join(dir, ma, "T.png"), tep(`docs/art/tu-lam/${ma}/T.png`)); // prettier-ignore
    const lop = fs.readdirSync(path.join(dir, "lop")).sort();
    expect(lop).toHaveLength(20);
    expect(fs.readdirSync(tep("docs/art/hieu-ung-bac")).sort()).toEqual(lop);
    for (const f of lop) giong(path.join(dir, "lop", f), tep(`docs/art/hieu-ung-bac/${f}`));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);
