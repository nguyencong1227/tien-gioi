import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  MOTION_PACKS,
  motionActionFrames,
  motionFramesComplete,
  readMotionJson,
} from "../../src/gfx/anim/mon-motion-pack";
import { monFrameName } from "../../src/gfx/anim/mon-motion";
import { decodePNG } from "../avatar/surface.mjs";
import { DEFAULT_PACKS_DIR } from "../build-packs.mjs";
import { mapKinds } from "../motion-budget";
import { CANH_TOI_DA, TRAN_BYTE, chiaNhom, dongGoi, loaiDaTick, main, xepTo } from "./dong-goi";
import { QUAI_KHUNG, dai } from "./gen-quai.mjs";

const QUAI = QUAI_KHUNG as unknown as Record<string, { ma: string; w: number; h: number }>;
const tam = fs.mkdtempSync(path.join(os.tmpdir(), "tg-dong-goi-"));
const doc = (dir: string, t: string) => fs.readFileSync(path.join(dir, t));
const json = (dir: string, t: string) => JSON.parse(doc(dir, t).toString()) as any;
const tick = (o: Record<string, string>) => {
  const f = path.join(tam, `so-${Object.values(o).join("")}-${Object.keys(o).join("")}.json`);
  const duyet = Object.fromEntries(
    Object.entries(o).map(([id, phuong_an]) => [QUAI[id]!.ma, { phuong_an }]),
  );
  fs.writeFileSync(f, JSON.stringify({ phien_ban: "1", duyet }));
  return f;
};
/** Mọi tệp dưới `dir`: đường dẫn -> nội dung (để so từng byte). */
const chup = (dir: string) =>
  Object.fromEntries(
    (fs.readdirSync(dir, { recursive: true }) as string[])
      .filter((f) => fs.statSync(path.join(dir, f)).isFile())
      .sort()
      .map((f) => [f, doc(dir, f).toString("base64")]),
  );

beforeAll(() => void vi.spyOn(console, "log").mockImplementation(() => {}));
afterAll(() => {
  vi.restoreAllMocks();
  fs.rmSync(tam, { recursive: true, force: true });
});

describe("dong-goi: chọn loài", () => {
  it("chỉ lấy mã tick U; T / GIU / rỗng / không có mã đều không lọt", () => {
    const quai = Object.fromEntries(["a", "b", "c", "d", "e"].map((k) => [k, { ma: `M-${k}` }]));
    const duyet = {
      "M-a": { phuong_an: "T" },
      "M-b": { phuong_an: "U" },
      "M-c": { phuong_an: "GIU" },
      "M-d": null,
    };
    expect(loaiDaTick({ duyet }, quai)).toEqual(["b"]);
    expect(loaiDaTick({ duyet: {} }, { x: { ma: "constructor" } })).toEqual([]);
  });

  it("sổ hỏng thì ném lỗi, không coi là 'chưa tick gì' (sẽ xoá hết gói đang có)", () => {
    for (const so of [null, {}, { duyet: null }, { duyet: [] }])
      expect(() => loaiDaTick(so)).toThrow();
  });

  it("chia nhóm theo tập bản đồ; đấu trường không xé nhóm; loài chỉ ở đấu trường vẫn có gói; loài không ở đâu thì báo", () => {
    const maps = [
      { id: "m1", kinds: ["a", "b", "c"] },
      { id: "m2", kinds: ["c"] },
      { id: "arena_m1", kinds: ["a", "d"] },
    ];
    const { nhom, thieu } = chiaNhom(["a", "b", "c", "d", "e"], maps);
    expect(nhom.map((n) => n.kinds)).toEqual([["a", "b"], ["c"], ["d"]]);
    expect(thieu).toEqual(["e"]);
  });
});

describe("dong-goi: chạy cả công cụ với tick giả vào thư mục tạm", () => {
  const ra = path.join(tam, "packs");
  const so = () => tick({ tho: "U", lang: "U", ho: "T", han_lang: "U", doc_tuoc: "GIU" });
  beforeAll(async () => {
    fs.mkdirSync(path.join(ra, "atlas-khac"), { recursive: true });
    fs.writeFileSync(path.join(ra, "atlas-khac/atlas.json"), "{}");
    await main(["--duyet", so(), "--ra", ra]);
  }, 60_000);

  it("bảng danh sách đúng loài đã tick, đúng bản đồ, và khớp thư mục + manifest", () => {
    const ds = json(ra, "mon-motion-packs.json");
    expect(ds.flatMap((p: any) => p.kinds).sort()).toEqual(["han_lang", "lang", "tho"]);
    const maps = mapKinds();
    for (const p of ds)
      expect(p.maps).toEqual(
        maps.filter((m) => m.kinds.some((k) => p.kinds.includes(k))).map((m) => m.id),
      );
    const ids = json(ra, "manifest.json").packs.map((p: any) => p.id);
    expect(ids).toEqual(["atlas:khac", ...ds.map((p: any) => `atlas:${p.name}`)].sort());
  });

  it("gói đọc được bằng mã của game, đủ khung, trong trần, và TỪNG khung đúng từng điểm ảnh với dải trên trang duyệt", () => {
    for (const p of json(ra, "mon-motion-packs.json")) {
      const dir = path.join(ra, `atlas-${p.name}`);
      const { frames, meta } = json(dir, "atlas.json");
      const png = decodePNG(doc(dir, "atlas.png")) as any;
      expect([png.w, png.h]).toEqual([meta.size.w, meta.size.h]);
      expect(Math.max(png.w, png.h)).toBeLessThanOrEqual(CANH_TOI_DA);
      const byte = fs.readdirSync(dir).reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
      expect(byte).toBeLessThanOrEqual(TRAN_BYTE);
      const raw = json(dir, "mon-motion.json");
      expect(Object.keys(raw)).toEqual(p.kinds);
      const defs = readMotionJson(raw, p.kinds);
      const ten = new Set<string>();
      for (const k of p.kinds) {
        const def = defs.get(k)!;
        expect(motionFramesComplete(k, def, (f) => f in frames)).toBe(true);
        const goc = dai(QUAI[k] as never) as any;
        let i = 0;
        for (const [d, n] of motionActionFrames(def))
          for (let j = 0; j < n; j++, i++) {
            const t = monFrameName(k, d, j);
            ten.add(t);
            const { x, y, w, h } = frames[t].frame;
            let lech = 0;
            for (let r = 0; r < h; r++)
              for (let c = 0; c < w * 4; c++)
                if (
                  png.data[((y + r) * png.w + x) * 4 + c] !== goc.data[(r * goc.w + i * w) * 4 + c]
                )
                  lech++;
            expect(lech, t).toBe(0);
          }
      }
      expect(new Set(Object.keys(frames))).toEqual(ten); // không khung thừa của loài khác
    }
  });

  it("tất định: chạy lại ra y hệt từng byte; bớt tick thì gói cũ bị gỡ, gói khác giữ nguyên", async () => {
    const truoc = chup(ra);
    await main(["--duyet", so(), "--ra", ra]);
    expect(chup(ra)).toEqual(truoc);
    await main(["--duyet", tick({ han_lang: "U" }), "--ra", ra]);
    expect(fs.readdirSync(ra).sort()).toEqual([
      "atlas-khac",
      "atlas-mot_han_van",
      "manifest.json",
      "mon-motion-packs.json",
    ]);
    await main(["--duyet", tick({ han_lang: "T" }), "--ra", ra]);
    expect(json(ra, "mon-motion-packs.json")).toEqual([]);
  }, 60_000);

  it("thư mục gói cũ có tệp lạ thì dừng, không xoá tệp đó", async () => {
    const dir = path.join(ra, "atlas-mot_la");
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, "ghi-chu.txt"), "x");
    await expect(main(["--duyet", tick({ han_lang: "T" }), "--ra", ra])).rejects.toThrow();
    expect(fs.existsSync(path.join(dir, "ghi-chu.txt"))).toBe(true);
  });

  it("--do (cả loài chưa duyệt) không ghi được vào client/", async () => {
    await expect(main(["--do"])).rejects.toThrow("--ra");
    // đường dẫn trong client/ nhưng git bỏ qua: chặn có hỏng thì ca này cũng không làm bẩn thư mục gói thật
    const trong = path.resolve(import.meta.dirname, "../../node_modules/.tam-dong-goi");
    try {
      await expect(main(["--do", "--ra", trong])).rejects.toThrow("--ra");
    } finally {
      fs.rmSync(trong, { recursive: true, force: true });
    }
  });
});

describe("dong-goi: trần gói", () => {
  it("vượt 1024 px (dù còn dưới trần byte) thì tách gói", () => {
    const xa = [
      "thanh_lan_mang",
      "xa_tram",
      "thanh_lan_xa",
      "bich_lan_xa",
      "xa_ma_mang",
      "kim_lan_mang",
    ];
    expect(xepTo(xa)).toBeNull();
    const vua = xepTo(xa.slice(0, 5))!;
    expect(Math.max(vua.w, vua.h)).toBeLessThanOrEqual(CANH_TOI_DA);
    const { goi } = dongGoi(xa, [{ id: "m", kinds: xa }]);
    expect(goi).toHaveLength(2);
    for (const g of goi) expect(Math.max(g.w, g.h)).toBeLessThanOrEqual(CANH_TOI_DA);
  }, 60_000);

  it("vượt trần byte thì tách gói, không loài nào mất hay lặp; một loài đã vượt thì ném lỗi", () => {
    const maps = [{ id: "m", kinds: ["tho", "lang", "ho"] }];
    const mot = dongGoi(["tho", "lang", "ho"], maps);
    expect(mot.goi.map((g) => g.name)).toEqual(["mot_m"]);
    const tran = 45 * 1024;
    const { goi } = dongGoi(["tho", "lang", "ho"], maps, tran);
    expect(goi.length).toBeGreaterThan(1);
    expect(goi.map((g) => g.name)).toEqual(goi.map((_, i) => `mot_m${i ? `_${i + 1}` : ""}`));
    expect(goi.flatMap((g) => g.kinds).sort()).toEqual(["ho", "lang", "tho"]);
    for (const g of goi)
      expect(Object.values(g.tep).reduce((n, b) => n + b.length, 0)).toBeLessThanOrEqual(tran);
    expect(() => dongGoi(["tho"], maps, 100)).toThrow("tho");
  }, 60_000);
});

describe("dong-goi: gói trong repo", () => {
  it("MOTION_PACKS khớp thư mục atlas-mot_* trên đĩa, mỗi loài một gói, tệp đọc được đủ khung", () => {
    const dia = fs.readdirSync(DEFAULT_PACKS_DIR).filter((d) => d.startsWith("atlas-mot_"));
    expect(MOTION_PACKS.map((p) => `atlas-${p.name}`).sort()).toEqual(dia.sort());
    const kinds = MOTION_PACKS.flatMap((p) => p.kinds);
    expect(new Set(kinds).size).toBe(kinds.length);
    for (const p of MOTION_PACKS) {
      const { frames } = json(DEFAULT_PACKS_DIR, p.json);
      const defs = readMotionJson(json(DEFAULT_PACKS_DIR, p.motionJson), p.kinds);
      for (const k of p.kinds)
        expect(
          motionFramesComplete(k, defs.get(k)!, (f) => f in frames),
          k,
        ).toBe(true);
    }
  });
});
