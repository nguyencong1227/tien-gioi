import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { TRAN_RADIUS_PX, type TranPhapLoai } from "@tien-gioi/shared";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { decodePNG } from "../../../scripts/avatar/surface.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { DICH, ghiGoi, kiemGoi, TEN_TEP } from "../../../scripts/tran-phap/dong-goi.mjs";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { tranPhapBytesByTier } from "../../../scripts/check-perf-budget.mjs";
import {
  TRAN_MANIFEST_URL,
  TRAN_SO_KHUNG,
  TRAN_TEP_BY_TIER,
  TRAN_VAT_URL,
  parseTranManifest,
  tranLoaiNap,
  tranOKhung,
  tranToUrl,
  type TranTier,
} from "./tran-tep";

const PUBLIC = fileURLToPath(new URL("../../../public", import.meta.url));
const TIERS = Object.keys(TRAN_TEP_BY_TIER) as TranTier[];
const LOAI: TranPhapLoai[] = ["tu_linh", "ho_tran", "khon_tran"];
const raw = () => JSON.parse(fs.readFileSync(path.join(DICH, "manifest.json"), "utf8"));
const co = (url: string) => {
  const s = decodePNG(fs.readFileSync(path.join(PUBLIC, url))) as { w: number; h: number };
  return [s.w, s.h];
};

describe("gói hình trận pháp", () => {
  it("khớp mã vẽ", () => expect(kiemGoi()).toEqual([]));

  it("kiemGoi thấy tệp thiếu, thừa, lệch", () => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "tg-tran-"));
    try {
      ghiGoi(d);
      expect(kiemGoi(d)).toEqual([]);
      fs.copyFileSync(path.join(d, "ho_tran-1.png"), path.join(d, "tu_linh-1.png"));
      fs.rmSync(path.join(d, "vat.png"));
      fs.writeFileSync(path.join(d, "la.png"), "x");
      fs.appendFileSync(path.join(d, "manifest.json"), " ");
      expect(kiemGoi(d).sort()).toEqual(
        ["thừa la.png", "lệch tu_linh-1.png", "thiếu vat.png", "lệch manifest.json"].sort(),
      );
    } finally {
      fs.rmSync(d, { recursive: true, force: true });
    }
  });

  it("mọi tệp client nạp đều có, đúng cỡ khung; không tệp nào thừa", () => {
    const m = parseTranManifest(raw())!;
    const dung = new Set([TRAN_MANIFEST_URL, TRAN_VAT_URL]);
    for (const t of TIERS)
      for (const l of LOAI) {
        const url = tranToUrl(l, t);
        dung.add(url);
        expect(co(url), url).toEqual([m.w * (TRAN_TEP_BY_TIER[t].khung ? TRAN_SO_KHUNG : 1), m.h]);
      }
    expect([...dung].map((u) => path.basename(u)).sort()).toEqual([...TEN_TEP, "manifest.json"].sort()); // prettier-ignore
  });

  it("neo đặt tâm trận sao cho cả vùng 88 px nằm trọn trong khung", () => {
    const m = parseTranManifest(raw())!;
    const [x, y] = m.neo;
    for (const le of [x, y, m.w - x, m.h - y]) expect(le).toBeGreaterThanOrEqual(TRAN_RADIUS_PX);
  });

  it("ô vật nằm trong tờ; mỗi trận đang sống có trận bàn sát đất và vật đứng quanh", () => {
    const m = parseTranManifest(raw())!;
    const [w, h] = co(TRAN_VAT_URL) as [number, number];
    for (const [x, y, a, b] of m.vat) expect(x + a <= w && y + b <= h).toBe(true);
    for (const [l, n] of [["tu_linh", 5], ["ho_tran", 4], ["khon_tran", 6]] as const) {
      const vs = m.loai[l][tranOKhung("song", 0)]!;
      expect(vs.filter((v) => v.chan === null)).toHaveLength(1);
      expect(vs.filter((v) => v.chan !== null)).toHaveLength(n);
    } // prettier-ignore
  });
});

describe("parseTranManifest", () => {
  it("hỏng ở đâu cũng trả undefined, không ném", () => {
    const xau: [string, (m: any) => void][] = [
      ["phiên bản", (m) => (m.version = 2)],
      ["cỡ", (m) => (m.w = 0)],
      ["neo", (m) => (m.neo = [1])],
      ["số khung", (m) => (m.pha.song = 6)],
      ["ô vật", (m) => (m.vat[0] = [0, 0, "a", 1])],
      ["thiếu loại", (m) => delete m.loai.ho_tran],
      ["thiếu khung", (m) => m.loai.ho_tran.pop()],
      ["ô không có", (m) => (m.loai.tu_linh[0][0][0] = 99)],
      ["chân", (m) => (m.loai.tu_linh[0][0][3] = "x")],
    ];
    for (const [ten, pha] of xau) {
      const m = raw();
      pha(m);
      expect(parseTranManifest(m), ten).toBeUndefined();
    }
    for (const v of [null, 3, "x", [], {}]) expect(parseTranManifest(v)).toBeUndefined();
  });
});

describe("theo bậc đồ hoạ", () => {
  it("ba pha nối liền nhau trong tờ", () => {
    expect([tranOKhung("dat", 0), tranOKhung("dat", 3), tranOKhung("song", 0)]).toEqual([0, 3, 4]);
    expect([tranOKhung("song", 7), tranOKhung("tan", 0), tranOKhung("tan", 3)]).toEqual([11, 12, TRAN_SO_KHUNG - 1]); // prettier-ignore
  });

  it("Thấp / Vừa nạp một tờ, loại ưu tiên trước; Cao trở lên đủ ba", () => {
    const uu = ["khon_tran", "khon_tran", "tu_linh", "ho_tran"] as const;
    expect(TIERS.map((t) => tranLoaiNap(uu, t).length)).toEqual([1, 1, 3, 3]);
    expect(tranLoaiNap(uu, "low")).toEqual(["khon_tran"]);
    expect(tranLoaiNap(uu, "high")).toEqual(["khon_tran", "tu_linh", "ho_tran"]);
  });

  it("ngân sách VRAM khớp bảng bậc và cỡ tệp thật", () => {
    const ns = JSON.parse(fs.readFileSync(path.join(PUBLIC, "../perf-budget.json"), "utf8")).static.tranPhap; // prettier-ignore
    expect(ns.byTier).toEqual(TRAN_TEP_BY_TIER);
    const by = tranPhapBytesByTier(path.join(PUBLIC, "assets"), ns) as Record<string, number>;
    const dt = (u: string) => co(u).reduce((a, b) => a * b, 4);
    for (const t of TIERS)
      expect(by[t], t).toBe(dt(TRAN_VAT_URL) + TRAN_TEP_BY_TIER[t].tran * dt(tranToUrl("tu_linh", t))); // prettier-ignore
  });
});
