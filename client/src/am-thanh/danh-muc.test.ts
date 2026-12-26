import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import tep from "./tep.json";
import tepDo from "./tep-do.json";
import world from "./tieng-quai.json";
import { MUSIC, SAMPLES, type FileId } from "./danh-muc";

vi.stubGlobal("navigator", {});
const { SYNTH } = await import("./nghe");
const REPO = path.resolve(__dirname, "../../..");
const FILES = [...Object.values(MUSIC), ...Object.values(SAMPLES)];

describe("danh mục âm thanh", () => {
  it("tep.json khớp từng tệp trên đĩa (băm, dung lượng) và mọi tệp đều được khai báo", () => {
    for (const [id, t] of Object.entries(tep)) {
      const buf = fs.readFileSync(path.join(REPO, "client/public/packs", t.path));
      expect(buf.length, id).toBe(tepDo[id as FileId].bytes);
      expect(createHash("sha256").update(buf).digest("hex").slice(0, 12), id).toBe(t.v);
    }
    expect(FILES.map((f) => f.id).sort()).toEqual(Object.keys(tep).sort());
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
    for (const t of Object.values(MUSIC)) {
      const m = tepDo[t.id] as { lufs: number };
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
    const ai = Object.values(MUSIC).filter((m) => m.url.includes("/nhac/ai/"));
    expect(src.map((j) => `${j.ma} ${j.id}`).sort()).toEqual(
      ai.map((m) => `${m.code} ${m.id}`).sort(),
    );
    for (const j of src) {
      expect(j.model.join(), j.ma).toContain("acestep");
      expect(j.loi, j.ma).toBe("[Instrumental]");
      expect(j.loi_nhac.length, j.ma).toBeGreaterThan(20);
      expect(Number.isInteger(j.seed), j.ma).toBe(true);
      expect(Math.abs(j.cat.dai_giay - tep[j.id as FileId].dur), j.ma).toBeLessThan(0.2);
    }
  });

  it("mã không trùng và đều có trong docs/audio/DANH_MUC.md", () => {
    const codes = [...FILES, ...SYNTH].map((x) => x.code);
    expect(new Set(codes).size).toBe(codes.length);
    const doc = fs.readFileSync(path.join(REPO, "docs/audio/DANH_MUC.md"), "utf8");
    const ten = world.ten as Record<string, string>;
    for (const x of [...FILES, ...SYNTH]) {
      const label = ten[x.code] ?? ("label" in x ? x.label : undefined);
      expect(label, `${x.code} thiếu tên ở tieng-quai.json`).toBeTruthy();
      expect(doc).toContain(`| ${x.code} | ${label} |`);
    }
  });
});
