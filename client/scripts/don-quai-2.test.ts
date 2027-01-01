// Sáu bộ MẪU đòn quái vẽ lại (mục 139): hình không vượt tầm thật, đủ ba nhịp (ra đòn, đỉnh, tan), thẻ duyệt hợp lệ, chưa lọt vào gói game.
import fs from "node:fs";
import path from "node:path";
import { MONSTER_BY_ID, PLAYER_RADIUS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { CHARGE_LEN, CHARGE_WIDTH } from "../../server/src/systems/charge";
import { parseManifest } from "../../tools/duyet-do-hoa/tu-lam.mjs";
import { DAN_RIENG, HE_DON_2 } from "./vat-the/dong-goi-don-quai.mjs";
import {
  boNho,
  khungThap,
  LAO,
  LAO_MANH,
  LAO_THAP,
  MAU_DON,
  veMau,
  xepLao,
} from "./vat-the/don-quai-2.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const BO = Object.entries(MAU_DON as Record<string, any>);
const DOAN = BO.flatMap(([ma, b]) => b.phan.map((p: any) => [ma, b, p] as const));
/** Các điểm đặc `[x, y, alpha]` tính từ neo. */
const diem = (ma: string, p: any, k: number) => {
  const { data } = veMau(ma, p, k);
  const ra: number[][] = [];
  for (let i = 3; i < data.length; i += 4)
    if (data[i]! > 0) {
      const o = (i - 3) / 4;
      ra.push([(o % p.w) + 0.5 - p.neo[0], Math.floor(o / p.w) + 0.5 - p.neo[1], data[i]!]);
    }
  return ra;
};
const manh = (ds: number[][]) => ds.reduce((a, d) => a + d[2]!, 0);

describe("đòn quái vẽ lại: sáu bộ mẫu", () => {
  it("đòn gần dừng đúng ở tầm đánh của loài; đòn giáng rơi trong tầm", () => {
    for (const [ma, b, p] of DOAN) {
      if (p.kieu !== "gan" && p.kieu !== "dat") continue;
      const tam = MONSTER_BY_ID[b.loai]!.attackRange + PLAYER_RADIUS;
      expect(p.tam, ma).toBe(tam);
      if (p.kieu === "dat") expect(p.cach + p.R, ma).toBeLessThanOrEqual(tam);
      else
        for (let k = 0; k < p.khung; k++)
          for (const [x, y] of diem(ma, p, k))
            expect(Math.hypot(x!, y!), `${ma} ${k}`).toBeLessThanOrEqual(tam);
    }
  });

  it("đường lao vẽ vừa vùng trúng của máy chủ; đầu đạn không lớn hơn bán kính trúng quá viền", () => {
    expect([LAO.dai, LAO.rong]).toEqual([CHARGE_LEN, CHARGE_WIDTH]);
    for (const [ma, , p] of DOAN)
      for (let k = 0; k < p.khung; k++) {
        const ds = diem(ma, p, k);
        if (p.kieu === "duong")
          for (const [x, y] of ds) {
            expect(x!, `${ma} ${k}`).toBeLessThanOrEqual(LAO.dai + 1);
            expect(Math.abs(y!), `${ma} ${k}`).toBeLessThanOrEqual(LAO.rong / 2 + PLAYER_RADIUS);
          }
        // phía trước đầu đạn: phần đặc không quá 6 px (BOLT_RADIUS) + 2 px viền
        if (p.kieu === "dan")
          expect(Math.max(...ds.filter((d) => d[2]! > 200).map((d) => d[0]!)), `${ma} ${k}`).toBeLessThanOrEqual(8); // prettier-ignore
      }
  });

  it("không khung nào trống hay trùng khung trước; đòn một lần thì mạnh ở giữa và tan ở cuối; lửa, nọc bay khép vòng", () => {
    for (const [ma, , p] of DOAN) {
      const anh = Array.from({ length: p.khung }, (_, k) => veMau(ma, p, k).data.join());
      expect(new Set(anh).size, `${ma} ${p.ten}`).toBe(p.khung);
      const m = Array.from({ length: p.khung }, (_, k) => manh(diem(ma, p, k)));
      for (const v of m) expect(v, `${ma} ${p.ten}`).toBeGreaterThan(0);
      if (p.lap) expect(Math.min(...m) / Math.max(...m), ma).toBeGreaterThan(0.75);
      else expect(m.at(-1)! / Math.max(...m), `${ma} ${p.ten}`).toBeLessThan(0.3);
    }
  });

  it("nhẹ: mỗi bộ dưới 0,3 MB bộ nhớ hình (đường lao tính theo mảnh), không khung nào chạm mép ô", () => {
    for (const [ma, b] of BO) expect(boNho(b), ma).toBeLessThan(0.3 * 1024 * 1024);
    for (const [ma, , p] of DOAN)
      for (let k = 0; k < p.khung; k++)
        for (const [x, y] of diem(ma, p, k)) {
          const [u, v] = [x! + p.neo[0], y! + p.neo[1]];
          expect(u > 1 && v > 1 && u < p.w - 1 && v < p.h - 1, `${ma} ${p.ten} ${k}`).toBe(true);
        }
  });

  it("bậc Thấp: bộ khung rút gọn dưới 96 KB mỗi bộ, giữ nhịp trúng, bắt đầu và tan đúng lúc", () => {
    expect(LAO_THAP.every((t: string) => t in LAO_MANH)).toBe(true);
    for (const [ma, b] of BO) expect(boNho(b, true), ma).toBeLessThan(96 * 1024);
    for (const [ma, , p] of DOAN) {
      if (p.kieu === "duong") continue;
      const hien = Array.from({ length: p.khung }, (_, k) => khungThap(p, k));
      expect([...new Set(hien)], `${ma} ${p.ten}`).toEqual(p.thap);
      // khung đậm nhất của bản rút gọn không kém hẳn khung đậm nhất của bản đủ: vẫn thấy lúc trúng
      const m = Array.from({ length: p.khung }, (_, k) => manh(diem(ma, p, k)));
      expect(Math.max(...p.thap.map((k: number) => m[k]!)) / Math.max(...m), ma).toBeGreaterThan(
        0.8,
      );
      if (!p.lap) expect(m[p.thap.at(-1)]! / Math.max(...m), `${ma} ${p.ten}`).toBeLessThan(0.6);
    }
  });

  it("đường lao bị tường chặn thì mảnh xếp gọn trong quãng còn lại, khung mảnh luôn có thật", () => {
    for (const dai of [60, 130, 200, LAO.dai]) {
      let nhieu = 0;
      for (let ms = 0; ms < 700; ms += 10) {
        const ds = xepLao(ms, dai);
        nhieu = Math.max(nhieu, ds.length);
        for (const m of ds) {
          const p = (LAO_MANH as any)[m.manh];
          expect(m.x, `${dai} ${ms} ${m.manh}`).toBeLessThanOrEqual(dai);
          expect(m.k >= 0 && m.k < p.khung && m.mo > 0 && m.mo <= 1, `${dai} ${ms}`).toBe(true);
        }
      }
      expect(nhieu).toBeGreaterThan(2);
      expect(nhieu).toBeLessThanOrEqual(32);
      expect(xepLao(700, dai)).toEqual([]);
    }
  });

  it("thẻ duyệt: đủ dải cũ và mới, đúng nhãn chưa nối, trang duyệt nhận; gói game chỉ có tệp của bộ đã nối", () => {
    const tu = path.join(ROOT, "docs/art/tu-lam");
    const mf = JSON.parse(fs.readFileSync(path.join(tu, "manifest.json"), "utf8"));
    const rieng = Object.fromEntries(BO.map(([ma]) => [ma, mf.ma[ma]]));
    expect((parseManifest({ phien_ban: 1, ma: rieng }) as { loi: string[] }).loi).toEqual([]);
    for (const [ma] of BO) {
      const the = rieng[ma];
      const dan = DAN_RIENG.includes(ma);
      const noi = ma in HE_DON_2 || ma === "VQ-09" || dan; // cú lao: các tờ ở `toLao`
      expect(the.phuong_an[0].chu_thich, ma).toContain(`${noi ? "đã" : "chưa"} nối vào game`);
      for (const a of [the.hien_tai, the.phuong_an[0]])
        expect(fs.statSync(path.join(tu, a.anh)).size, a.anh).toBeGreaterThan(1000);
      const goi = path.join(
        ROOT,
        "client/public/assets/mon-fx",
        `${ma.toLowerCase()}${dan ? "-bay" : ""}.png`,
      );
      expect(fs.existsSync(goi), ma).toBe(noi);
    }
  });
});
