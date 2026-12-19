// Bước "chặn đường" của bộ chơi thử AI (mục 52): gieo nhân vật vùng hoang + BUỘC gặp chặn đường bằng `forceAmbush` (chỉ khi server
//   --ambush / AMBUSH=on). Hành vi thật:
//   cd server && npx tsx scripts/ai-playtest/play.ts --only ambush-wild --ambush   (Chrome thật + máy chủ thật; cũng nằm trong nightly e2e:ai-playtest-ambush)
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { NIGHTLY_SCENARIOS } from "./nightly-groups";
import { STEPS } from "./play";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.resolve(here, "../../package.json"), "utf8")) as {
  scripts: Record<string, string>;
};
const src = readFileSync(new URL("./play.ts", import.meta.url), "utf8");

describe("bước ambush-wild (chặn đường)", () => {
  const amb = STEPS.filter((s) => s.forceAmbush);

  it("ĐÚNG một bước buộc chặn đường, là ambush-wild, nhóm ambush", () => {
    expect(amb.map((s) => s.id)).toEqual(["ambush-wild"]);
    expect(amb[0]!.scenario).toBe("ambush");
  });

  it("gieo nhân vật ở VÙNG HOANG (seed có mapId + toạ độ): forceAmbush cần dangerAt > 0 mới tung trúng", () => {
    expect(amb[0]!.seed).toBeDefined();
    expect(amb[0]!.seed!.mapId).toBe("lac_ha");
    expect(typeof amb[0]!.seed!.x).toBe("number");
    expect(typeof amb[0]!.seed!.y).toBe("number");
  });

  it("nhóm `ambush` thuộc script nightly e2e:ai-playtest-ambush ĐÃ truyền cờ --ambush (KHÔNG chạy forceAmbush khi server KHÔNG bật AMBUSH)", () => {
    // Script nào của package.json truyền --ambush -> các nhóm scenario của nó được dùng forceAmbush.
    const ambushGroups = new Set(
      Object.entries(pkg.scripts)
        .filter(([s, cmd]) => s.startsWith("e2e:ai-playtest-") && cmd.includes("--ambush"))
        .flatMap(([s]) => NIGHTLY_SCENARIOS[s] ?? []),
    );
    expect(ambushGroups.has("ambush"), "thiếu script e2e:ai-playtest-ambush truyền --ambush").toBe(
      true,
    );
    for (const step of amb)
      expect(
        ambushGroups.has(step.scenario),
        `bước ${step.id} dùng forceAmbush nhưng nhóm ${step.scenario} KHÔNG chạy --ambush`,
      ).toBe(true);
  });

  it("id bước không trùng (manifest chụp ảnh theo id + khung)", () => {
    const ids = STEPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("nối dây forceAmbush trong runStep (canh mã nguồn; hành vi thật: chạy bước bằng Chrome)", () => {
  it("gọi server.forceAmbush(name) PHỤC VỤ bước forceAmbush, trước khi chạy action + lấy mẫu", () => {
    const i = src.indexOf("if (step.forceAmbush)");
    expect(i, "thiếu khối forceAmbush trong runStep").toBeGreaterThan(0);
    const call = src.indexOf("server.forceAmbush(name)", i);
    expect(call, "không gọi server.forceAmbush(name)").toBeGreaterThan(0);
    // Phải TRƯỚC khi lấy mẫu FPS / chạy action (để hộp thoại hiện đúng lúc lấy mẫu).
    const measure = src.indexOf("sampleMetrics(tab, measureMs)", call);
    expect(measure, "forceAmbush phải chạy TRƯỚC khi lấy mẫu").toBeGreaterThan(0);
  });

  it("ném lỗi rõ nếu forceAmbush KHÔNG mở được hộp thoại (thiếu --ambush / nhân vật trong trấn)", () => {
    expect(src).toMatch(/forceAmbush KHÔNG mở được hộp thoại chặn đường/);
  });
});
