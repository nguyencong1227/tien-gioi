// Đạn quái thường theo họ (#3807, MẪU): đúng loài, đúng hệ màu và tốc độ của máy chủ, đạn vừa bán kính trúng, đủ nhịp rồi tan, thẻ duyệt khớp bộ sinh.
import fs from "node:fs";
import path from "node:path";
import { MONSTER_BY_ID, type MonsterKind } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { BOLT_RADIUS, boltSpeedOf, isRanged } from "../../server/src/systems/bolt";
import { parseManifest } from "../../tools/duyet-do-hoa/tu-lam.mjs";
import { BOLT_OWN } from "../src/gfx/mon-fx/mon-fx-art";
import { decodePNG } from "./avatar/surface.mjs";
import { CANH_LOAI, dungThe } from "./ghep-dan-ho.mjs";
import { DAN_HO, veDanHo } from "./vat-the/dan-ho.mjs";

const BO = Object.entries(DAN_HO as Record<string, any>);
const LOAI = BO.flatMap(([ma, b]) => Object.entries(b.loai as Record<string, string>).map(([l, he]) => ({ ma, l, he }))); // prettier-ignore
/** Mỗi đoạn hình ở mỗi hệ màu đang dùng. */
const DOAN = BO.flatMap(([ma, b]) =>
  [...new Set(Object.values(b.loai as Record<string, string>))].flatMap((he) =>
    b.phan.map((p: any) => [`${ma} ${he} ${p.ten}`, p, he] as const),
  ),
);
const def = (l: string) => (MONSTER_BY_ID as Record<string, MonsterKind>)[l]!;
const diem = (p: any, k: number, he: string) => {
  const { data } = veDanHo(p, k, he);
  const ra: number[][] = [];
  for (let i = 0; i < p.w * p.h; i++)
    if (data[i * 4 + 3]! > 0)
      ra.push([(i % p.w) + 0.5 - p.neo[0], Math.floor(i / p.w) + 0.5 - p.neo[1], data[i * 4 + 3]!]);
  return ra;
};
const luong = (p: any, he: string) =>
  Array.from({ length: p.khung }, (_, k) => diem(p, k, he).reduce((a, d) => a + d[2]!, 0));

describe("đạn quái thường theo họ", () => {
  it("loài nào cũng bắn đạn thật, đúng hệ màu và tốc độ của máy chủ, mỗi loài một họ, chưa có hình riêng", () => {
    expect(new Set(LOAI.map((e) => e.l)).size).toBe(LOAI.length);
    expect(Object.keys(CANH_LOAI).sort()).toEqual(LOAI.map((e) => e.l).sort());
    for (const { l, he } of LOAI) {
      const d = def(l);
      expect(isRanged(d), l).toBe(true);
      expect(d.boltElement ?? d.element, l).toBe(he);
      expect((CANH_LOAI as Record<string, any>)[l], l).toMatchObject({ ten: d.name, toc: boltSpeedOf(d) }); // prettier-ignore
      expect(BOLT_OWN, l).not.toHaveProperty(l);
    }
  });

  it("không sót loài nào: quái thường bắn đạn thì có hình của họ hoặc đã có hình riêng", () => {
    const ban = Object.entries(MONSTER_BY_ID as Record<string, MonsterKind>)
      .filter(([, d]) => isRanged(d) && !d.boss)
      .map(([l]) => l);
    const co = new Set([...LOAI.map((e) => e.l), ...Object.keys(BOLT_OWN)]);
    expect(ban.length).toBeGreaterThan(15);
    expect(ban.filter((l) => !co.has(l))).toEqual([]);
  });

  it("phần đặc phía trước đầu đạn không quá bán kính trúng cộng 2 px viền", () => {
    for (const [ten, p, he] of DOAN.filter(([, e]) => e.kieu === "dan"))
      for (let k = 0; k < p.khung; k++) {
        const truoc = Math.max(...diem(p, k, he).filter((d) => d[2]! > 200).map((d) => d[0]!)); // prettier-ignore
        expect(truoc, `${ten} ${k}`).toBeLessThanOrEqual(BOLT_RADIUS + 2);
        expect(truoc, `${ten} ${k}`).toBeGreaterThan(BOLT_RADIUS - 2);
      }
  });

  it("không điểm nào chạm mép ô, kể cả hơi mờ", () => {
    for (const [ten, p, he] of DOAN)
      for (let k = 0; k < p.khung; k++)
        for (const [x, y] of diem(p, k, he)) {
          const [u, v] = [x! + p.neo[0], y! + p.neo[1]];
          expect(u > 1 && v > 1 && u < p.w - 1 && v < p.h - 1, `${ten} ${k}: ${u},${v}`).toBe(true);
        }
  });

  it("nhẹ: mỗi bộ dưới 0,3 MB bộ nhớ hình, bản bậc Thấp dưới 96 KB", () => {
    for (const [ma, b] of BO) {
      const nang = (so: (p: any) => number) =>
        b.phan.reduce((t: number, p: any) => t + p.w * p.h * 4 * so(p), 0);
      expect(nang((p) => p.khung), ma).toBeLessThan(0.3 * 1024 * 1024); // prettier-ignore
      expect(nang((p) => p.thap.length), ma).toBeLessThan(96 * 1024); // prettier-ignore
    }
  });

  it("đạn bay giữ đều và khép vòng; hình trúng mạnh ở giữa rồi tan; bậc Thấp còn khung đậm và khung cuối đã nhạt", () => {
    for (const [ten, p, he] of DOAN) {
      const anh = Array.from({ length: p.khung }, (_, k) => veDanHo(p, k, he).data.join());
      expect(new Set(anh).size, ten).toBe(p.khung);
      const m = luong(p, he);
      const dinh = Math.max(...m);
      expect([...new Set(p.thap as number[])].sort((a, b) => a - b), ten).toEqual(p.thap); // prettier-ignore
      expect(Math.max(...p.thap.map((k: number) => m[k]!)) / dinh, ten).toBeGreaterThan(0.8);
      if (p.lap) {
        expect(Math.min(...m) / dinh, ten).toBeGreaterThan(0.75);
        // vẽ tiếp khung ngay sau khung cuối phải ra lại khung đầu (chừa sai số làm tròn)
        const [dau, sau] = [veDanHo(p, 0, he).data, veDanHo(p, p.khung, he).data];
        const lech = dau.reduce((n: number, e: number, i: number) => n + +(Math.abs(e - sau[i]!) > 8), 0); // prettier-ignore
        expect(lech, ten).toBeLessThan(12);
      } else {
        expect(m.indexOf(dinh), ten).toBeGreaterThan(0);
        expect(m.at(-1)! / dinh, ten).toBeLessThan(0.35);
        expect(m[p.thap.at(-1)]! / dinh, ten).toBeLessThan(0.6);
      }
    }
  });

  it("trúng đòn: người chỉ khuất quá nửa thân trong nhiều nhất ba khung", () => {
    for (const [ten, p, he] of DOAN.filter(([, e]) => e.kieu === "trung")) {
      const che = Array.from({ length: p.khung }, (_, k) => diem(p, k, he).filter(([x, y, a]) => Math.abs(x!) < 8 && y! < 0 && y! > -30 && a! > 160).length / 480); // prettier-ignore
      const so = che.map((c) => Math.round(c * 100)).join(" ");
      expect(che.filter((c) => c > 0.5).length, `${ten}: ${so}`).toBeLessThanOrEqual(3);
    }
  });

  it("thẻ duyệt trong repo khớp bộ sinh và trang duyệt nhận", () => {
    const thu = path.resolve(import.meta.dirname, "../../docs/art/tu-lam");
    const mf = JSON.parse(fs.readFileSync(path.join(thu, "manifest.json"), "utf8"));
    for (const [ma, { png, muc }] of Object.entries(dungThe() as Record<string, any>)) {
      expect(mf.ma[ma], ma).toEqual(muc);
      // so cỡ, không so từng byte: cảnh mượn tu sĩ trong atlas, đổi hình tu sĩ không được làm đỏ ca này
      const [cu, moi] = [decodePNG(fs.readFileSync(path.join(thu, ma, "U.png"))), decodePNG(png)];
      expect([cu.w, cu.h], ma).toEqual([moi.w, moi.h]);
      expect((parseManifest({ phien_ban: 1, ma: { [ma]: muc } }) as { loi: string[] }).loi).toEqual([]); // prettier-ignore
    }
  });
});
