import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import tep from "./tep.json";
import tepDo from "./tep-do.json";
import world from "./tieng-quai.json";
import { Catalog, RETRY_MS, type CatalogData, type FileId } from "./danh-muc";

vi.stubGlobal("navigator", {});
const { SYNTH } = await import("./nghe");
const REPO = path.resolve(__dirname, "../../..");
const cat = new Catalog(
  async () => tep,
  () => 0,
);
cat.set(tep);
const MUSIC = [...cat.music.values()];
const FILES = [...MUSIC, ...cat.samples.values()];
const ROWS = { ...tep.nhac, ...tep.tieng };

describe("danh mục âm thanh", () => {
  it("tep.json khớp từng tệp trên đĩa (băm, dung lượng) và mọi tệp đều được khai báo", () => {
    for (const [id, t] of Object.entries(ROWS)) {
      const buf = fs.readFileSync(path.join(REPO, "client/public/packs", t.path));
      expect(buf.length, id).toBe(tepDo[id as FileId].bytes);
      expect(createHash("sha256").update(buf).digest("hex").slice(0, 12), id).toBe(t.v);
    }
    expect(FILES).toHaveLength(Object.keys(ROWS).length); // nhạc và tiếng không trùng id
    const onDisk = ["nhac", "moi-truong", "tieng"].flatMap((d) =>
      fs
        .readdirSync(path.join(REPO, "client/public/packs", d), {
          recursive: true,
          withFileTypes: true,
        })
        .filter((e) => e.isFile()),
    );
    expect(onDisk).toHaveLength(
      FILES.length + Object.keys(world.tep).length + Object.keys(world.mt).length,
    );
  });

  it("độ to nhạc đồng đều, không tệp nào vỡ đỉnh", () => {
    for (const t of MUSIC) {
      const m = tepDo[t.id as FileId] as { lufs: number };
      expect(m.lufs, t.code).toBeGreaterThan(-22);
      expect(m.lufs, t.code).toBeLessThan(-18.5);
    }
    for (const [id, t] of Object.entries(tepDo)) expect(t.dinh, id).toBeLessThanOrEqual(-1);
  });

  it("mỗi bản nhạc AI có tệp nguồn (model, lời nhắc, seed, đoạn cắt) khớp danh mục", () => {
    const dir = path.join(REPO, "docs/audio/nguon");
    const src = fs
      .readdirSync(dir)
      .filter((f) => f.startsWith("NH-"))
      .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
    const ai = MUSIC.filter((m) => m.url.includes("/nhac/ai/"));
    expect(src.map((j) => `${j.ma} ${j.id}`).sort()).toEqual(
      ai.map((m) => `${m.code} ${m.id}`).sort(),
    );
    for (const j of src) {
      expect(j.model.join(), j.ma).toContain("acestep");
      expect(j.loi, j.ma).toBe("[Instrumental]");
      expect(j.loi_nhac.length, j.ma).toBeGreaterThan(20);
      expect(Number.isInteger(j.seed), j.ma).toBe(true);
      expect(Math.abs(j.cat.dai_giay - ROWS[j.id as FileId].dur), j.ma).toBeLessThan(0.2);
    }
  });

  it("mã không trùng và đều có trong docs/audio/DANH_MUC.md", () => {
    const codes = [...FILES, ...SYNTH].map((x) => x.code);
    expect(new Set(codes).size).toBe(codes.length);
    const doc = fs.readFileSync(path.join(REPO, "docs/audio/DANH_MUC.md"), "utf8");
    const ten = world.ten as Record<string, string>;
    for (const x of [...FILES, ...SYNTH]) {
      const label = ten[x.code];
      expect(label, `${x.code} thiếu tên ở tieng-quai.json`).toBeTruthy();
      expect(doc).toContain(`| ${x.code} | ${label} |`);
    }
  });
});

describe("tải danh mục", () => {
  const flush = () => new Promise((r) => setTimeout(r));
  const make = (json: () => Promise<CatalogData>) => {
    const c = { t: 1000, calls: 0 };
    const cat = new Catalog(
      () => (c.calls++, json()),
      () => c.t,
    );
    return { c, cat };
  };

  it("chưa tải xong: chưa có bản nào và không xin lần hai; tải xong thì có đủ, thôi xin", async () => {
    let done!: (d: CatalogData) => void;
    const { c, cat } = make(() => new Promise((r) => (done = r)));
    for (let i = 0; i < 3; i++) cat.load();
    expect([c.calls, cat.ready, cat.music.size]).toEqual([1, false, 0]);
    done(tep);
    await flush();
    expect(cat.music.get("title")).toEqual({
      id: "title",
      code: "NH-10",
      gain: 0.8,
      url: `/packs/nhac/ai/title.mp3?v=${tep.nhac.title.v}`,
      dur: tep.nhac.title.dur,
    });
    expect(cat.samples.get("win")?.code).toBe("AT-03");
    c.t += RETRY_MS * 2;
    cat.load();
    expect(c.calls).toBe(1);
  });

  it.each<[string, () => Promise<unknown>]>([
    ["mạng hỏng", () => Promise.reject(new Error("mạng"))],
    ["dữ liệu thiếu bảng", () => Promise.resolve({ nhac: tep.nhac })],
    ["trả về null", () => Promise.resolve(null)],
  ])("%s: coi như chưa có, thử lại sau 30 giây", async (_n, bad) => {
    let json = bad;
    const { c, cat } = make(() => json() as Promise<CatalogData>);
    cat.load();
    await flush();
    expect([cat.ready, cat.music.size, cat.samples.size]).toEqual([false, 0, 0]);
    json = async () => tep;
    c.t += RETRY_MS - 1;
    cat.load();
    expect(c.calls).toBe(1);
    c.t += 1;
    cat.load();
    await flush();
    expect([c.calls, cat.ready]).toEqual([2, true]);
  });
});
