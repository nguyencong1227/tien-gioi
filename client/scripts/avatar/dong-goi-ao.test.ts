// Áo bào theo tên món đi vào game theo TICK của người dùng (#2378): công cụ đóng gói, và danh sách trong game khớp tờ trên đĩa.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ITEMS } from "@tien-gioi/shared";
import { imageBytes, toIndexed } from "../../src/gfx/avatar/indexed";
import { AVATAR_STORE_CAP_MB } from "../../src/gfx/avatar/layer-store";
import { AVATAR_ART_L0 } from "../../src/gfx/avatar/look-assets";
import { MA_AO_TB } from "./ao-trang-bi.mjs";
import { decodePNG } from "./surface.mjs";
import { theAo, TA_AO } from "./the-ao.mjs";
import {
  aoDaTick,
  MA_AO_MON,
  main,
  TEP_DANH_SACH,
  tepAo,
  THE_CUA_AO,
  THU_MUC_GAME,
  toAo,
} from "./dong-goi-ao";

const tam = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ao-mon-"));
const so = (duyet: Record<string, unknown>) => {
  const f = path.join(tam, "so.json");
  fs.writeFileSync(f, JSON.stringify({ phien_ban: "1", duyet }));
  return f;
};
const ds = (dir: string) => JSON.parse(fs.readFileSync(path.join(dir, "robe-items.json"), "utf8"));
beforeAll(() => void vi.spyOn(console, "log").mockImplementation(() => {}));
afterAll(() => {
  vi.restoreAllMocks();
  fs.rmSync(tam, { recursive: true, force: true });
});

describe("đóng gói áo theo tên món", () => {
  it("mỗi áo bào của game có đúng một thẻ, thẻ khớp trang duyệt (AO-04..12 đúng áo, đúng tên)", () => {
    const ao = ITEMS.filter((i) => i.equip?.slot === "robe").map((i) => i.id);
    expect([...MA_AO_MON].sort()).toEqual(ao.sort());
    for (const id of MA_AO_TB) expect(THE_CUA_AO[id]).toBe("NV-03");
    const the = new Map(theAo().map((t) => [t.ma, t.doi_tuong]));
    for (const [id, [ten]] of Object.entries(TA_AO) as [string, string[]][])
      expect(the.get(THE_CUA_AO[id]!), id).toBe(`Áo theo trang bị: ${ten}`);
  });

  it("chỉ lấy thẻ tick T; GIU / phương án khác / rỗng / thiếu đều không lọt; NV-03 bật cả ba áo", () => {
    expect(aoDaTick({ duyet: {} })).toEqual([]);
    expect(
      aoDaTick({
        duyet: {
          "NV-03": { phuong_an: "GIU" },
          "AO-04": { phuong_an: "T" },
          "AO-05": { phuong_an: "A" },
          "AO-06": null,
        },
      }),
    ).toEqual(["suong_ho_bao"]);
    expect(aoDaTick({ duyet: { "NV-03": { phuong_an: "T" } } })).toEqual(MA_AO_TB);
    for (const s of [null, {}, { duyet: null }, { duyet: [] }]) expect(() => aoDaTick(s)).toThrow();
  });

  it("bỏ tick thì tờ cũ bị gỡ, tệp khác giữ nguyên; chạy lại ra y hệt", async () => {
    const ra = path.join(tam, "ra");
    fs.mkdirSync(ra);
    fs.writeFileSync(path.join(ra, "outfit-dao_bao-nam.png"), "khac");
    await main([
      "--duyet",
      so({ "AO-04": { phuong_an: "T" }, "AO-05": { phuong_an: "T" } }),
      "--ra",
      ra,
    ]);
    expect(ds(ra)).toEqual(["suong_ho_bao", "quy_giap_bao"]);
    expect(fs.readdirSync(ra).sort()).toEqual(
      [
        ...tepAo("suong_ho_bao"),
        ...tepAo("quy_giap_bao"),
        "outfit-dao_bao-nam.png",
        "robe-items.json",
      ].sort(),
    );
    const cu = fs.readFileSync(path.join(ra, "outfit-quy_giap_bao-nu.png"));
    await main(["--duyet", so({ "AO-05": { phuong_an: "T" } }), "--ra", ra]);
    expect(ds(ra)).toEqual(["quy_giap_bao"]);
    expect(fs.readdirSync(ra).sort()).toEqual(
      [...tepAo("quy_giap_bao"), "outfit-dao_bao-nam.png", "robe-items.json"].sort(),
    );
    expect(fs.readFileSync(path.join(ra, "outfit-quy_giap_bao-nu.png")).equals(cu)).toBe(true);
    expect(fs.readFileSync(path.join(ra, "outfit-dao_bao-nam.png"), "utf8")).toBe("khac");
  });

  it("bật ĐỦ mười hai áo: mọi tờ cùng cỡ y phục đang có, đổi được sang chỉ số màu, cả gói vẫn vừa trần kho 24 MB", async () => {
    const ra = path.join(tam, "du");
    const het = Object.fromEntries(
      [...new Set(Object.values(THE_CUA_AO))].map((m) => [m, { phuong_an: "T" }]),
    );
    await main(["--duyet", so(het), "--ra", ra]);
    expect(ds(ra)).toEqual(MA_AO_MON);
    const byte = (dir: string, f: string) => {
      const raw = decodePNG(fs.readFileSync(path.join(dir, f))) as any;
      const idx = toIndexed(raw);
      expect(idx, f).not.toBeNull();
      return { n: imageBytes(idx!), co: [raw.w, raw.h] };
    };
    const { co } = byte(THU_MUC_GAME, "outfit-dao_bao-nam.png");
    let tong = 0;
    for (const f of MA_AO_MON.flatMap(tepAo)) {
      const b = byte(ra, f);
      expect(b.co, f).toEqual(co);
      tong += b.n;
    }
    const moi = new Set(MA_AO_MON.flatMap(tepAo));
    for (const f of fs.readdirSync(THU_MUC_GAME))
      if (f.endsWith(".png") && !moi.has(f)) tong += byte(THU_MUC_GAME, f).n;
    expect(tong).toBeLessThan(AVATAR_STORE_CAP_MB * 1024 * 1024);
  });
});

describe("áo theo tên món TRONG GAME", () => {
  const bat: string[] = JSON.parse(fs.readFileSync(TEP_DANH_SACH, "utf8"));
  it("danh sách client đọc = tệp danh sách, chỉ gồm áo có thẻ, và khớp đúng tờ trên đĩa (không thiếu, không thừa, đúng từng byte mã sinh ra)", () => {
    expect(AVATAR_ART_L0.outfitItems).toEqual(bat);
    expect(bat).toEqual(MA_AO_MON.filter((id) => bat.includes(id)));
    const tren = fs.readdirSync(THU_MUC_GAME);
    for (const id of MA_AO_MON)
      for (const f of tepAo(id)) expect(tren.includes(f), f).toBe(bat.includes(id));
    for (const id of bat)
      for (const g of ["nam", "nu"] as const)
        expect(
          fs.readFileSync(path.join(THU_MUC_GAME, `outfit-${id}-${g}.png`)).equals(toAo(id, g)),
          `${id} ${g}`,
        ).toBe(true);
  });

  // Người dùng tick NV-03 và AO-04 .. AO-12 ngày 25/12/2026: đủ mười hai áo, mỗi áo hai tờ.
  it("đủ mười hai áo đã duyệt", () => {
    expect(new Set(bat).size).toBe(12);
    expect(bat).toHaveLength(12);
  });
});
