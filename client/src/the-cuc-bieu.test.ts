import { describe, expect, it } from "vitest";
import type { TheCucMsg } from "@tien-gioi/shared";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { BIEU } from "../scripts/the-cuc/dong-goi.mjs";
import { BIEU_O, bieuCua, veBieu } from "./the-cuc-bieu";

const tin = (o: object = {}): TheCucMsg => ({ id: "x", loai: "thu_trieu", title: "Thú triều", bao: "", mapId: "lac_ha", phase: "bao_truoc", leftMs: 10 * 60_000, ...o }) as TheCucMsg; // prettier-ignore
const luc = new Date(2026, 11, 31, 20, 55);

describe("huy hiệu thế cục", () => {
  it("đúng ô hình, tên, nơi và giờ theo máy người chơi", () => {
    expect(BIEU_O).toEqual(BIEU);
    expect(bieuCua(tin(), luc)).toEqual({ o: 0, chu: "Thú triều ở Lạc Hà Trấn: bắt đầu lúc 21:05" }); // prettier-ignore
    expect(bieuCua(tin({ loai: "le_hoi", title: "Hội", phase: "dang_dien", mapId: "la" }), luc)).toEqual({ o: 3, chu: "Hội: đang diễn ra, tới 21:05" }); // prettier-ignore
    expect(bieuCua(tin({ leftMs: NaN }), luc)!.chu).toContain("20:55");
    expect(bieuCua(null, luc)).toBeNull();
    expect(bieuCua(tin({ loai: "loai_moi" }), luc)).toBeNull();
  });

  it("dựng một lần, tin sau chỉ đổi hình và chữ, tan thì gỡ", () => {
    const con: any[] = [];
    const doc = {
      getElementById: (id: string) => (id === "minimap-wrap" ? { append: (e: any) => con.push(e) } : con.find((e) => e.id === id)), // prettier-ignore
      createElement: () => {
        const e: any = { attr: {}, bien: {} };
        e.setAttribute = (k: string, v: string) => (e.attr[k] = v);
        e.style = { setProperty: (k: string, v: string) => (e.bien[k] = v) };
        e.remove = () => con.splice(con.indexOf(e), 1);
        return e;
      },
    } as unknown as Document;
    veBieu(null, luc, doc);
    expect(con).toHaveLength(0);
    veBieu(tin(), luc, doc);
    veBieu(tin({ loai: "huyet_nguyet", title: "Huyết nguyệt" }), luc, doc);
    expect(con).toHaveLength(1);
    expect(con[0].bien["--o"]).toBe("1");
    expect(con[0].title).toContain("Huyết nguyệt ở Lạc Hà Trấn");
    expect(con[0].attr).toEqual({ role: "img", "aria-label": con[0].title });
    veBieu(null, luc, doc);
    expect(con).toHaveLength(0);
  });
});
