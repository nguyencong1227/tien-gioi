import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import tep from "./tep.json";
import { AMBIENCE, MUSIC, SAMPLES } from "./danh-muc";

vi.stubGlobal("navigator", {});
const { SYNTH } = await import("./nghe");
const REPO = path.resolve(__dirname, "../../..");
const FILES = [...Object.values(MUSIC), ...Object.values(AMBIENCE), ...Object.values(SAMPLES)];

describe("danh mục âm thanh", () => {
  it("tep.json khớp từng tệp trên đĩa (băm, dung lượng) và mọi tệp đều được khai báo", () => {
    for (const [id, t] of Object.entries(tep)) {
      const buf = fs.readFileSync(path.join(REPO, "client/public/packs", t.path));
      expect(buf.length, id).toBe(t.bytes);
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
    expect(onDisk).toHaveLength(FILES.length);
  });

  it("độ to nhạc đồng đều, không tệp nào vỡ đỉnh", () => {
    for (const t of Object.values(MUSIC)) {
      const m = tep[t.id] as { lufs: number };
      expect(m.lufs, t.code).toBeGreaterThan(-22);
      expect(m.lufs, t.code).toBeLessThan(-18.5);
    }
    for (const [id, t] of Object.entries(tep)) expect(t.dinh, id).toBeLessThanOrEqual(-1);
  });

  it("mã không trùng và đều có trong docs/audio/DANH_MUC.md", () => {
    const codes = [...FILES, ...SYNTH].map((x) => x.code);
    expect(new Set(codes).size).toBe(codes.length);
    const doc = fs.readFileSync(path.join(REPO, "docs/audio/DANH_MUC.md"), "utf8");
    for (const x of [...FILES, ...SYNTH]) expect(doc).toContain(`| ${x.code} | ${x.label} |`);
  });
});
