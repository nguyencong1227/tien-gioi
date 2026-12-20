// Bước "chặn đường" của bộ chơi thử AI (mục 52): gieo nhân vật vùng hoang + BUỘC gặp chặn đường bằng `forceAmbush` (chỉ khi server
//   --ambush / AMBUSH=on). Hành vi thật:
//   cd server && npx tsx scripts/ai-playtest/play.ts --only ambush-wild --ambush   (Chrome thật + máy chủ thật; cũng nằm trong nightly e2e:ai-playtest-ambush)
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { getMap } from "../../../shared/src/map";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { NIGHTLY_SCENARIOS } from "./nightly-groups";
import { STEPS, needAmbushFor } from "./play";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.resolve(here, "../../package.json"), "utf8")) as {
  scripts: Record<string, string>;
};
const src = readFileSync(new URL("./play.ts", import.meta.url), "utf8");

// Dựng bản đồ từ tệp Tiled thật (server nhận tệp ở defineRooms; getMap sau adopt là bản dựng từ tệp, KHÔNG phải seed thủ công)
// rồi kiểm toạ độ gieo thực sự ở vùng hoang — phòng sau này bản đồ Tiled Lạc Hà đổi làm hạt giống rơi vào trấn / vật cản.
beforeAll(() => {
  adoptTiledMapFiles();
});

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

  it("toạ độ gieo rơi vào VÙNG HOANG của bản Tiled Lạc Hà THẬT: dangerAt > 0, KHÔNG inSafe, KHÔNG chặn vòng tròn (hạt giống hợp lệ)", () => {
    const { x, y } = amb[0]!.seed!;
    const m = getMap("lac_ha");
    expect(m, "bản đồ lac_ha phải dựng được từ tệp Tiled").toBeDefined();
    expect(m!.dangerAt(x, y), "dangerAt phải > 0 (vùng hoang, mới tung trúng)").toBeGreaterThan(0);
    expect(m!.inSafe(x, y), "không được ở khu an toàn (inSafe=false)").toBe(false);
    expect(m!.circleBlocked(x, y, 14), "tâm + viền bán kính người KHÔNG được chặn đường").toBe(
      false,
    );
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

describe("needAmbushFor — chọn có bật AMBUSH cho tiến trình thử (thuần, không cần Chrome)", () => {
  const ambStep = { forceAmbush: true };
  const plainStep = { forceAmbush: false };

  it("có cờ --ambush → luôn bật (dù bước nào)", () => {
    expect(needAmbushFor(true, [])).toBe(true);
    expect(needAmbushFor(true, [plainStep, ambStep])).toBe(true);
  });

  it("KHÔNG có cờ nhưng MỌI bước được chọn đều forceAmbush (--only ambush-wild / --scenario ambush) → tự bật", () => {
    expect(needAmbushFor(false, [ambStep])).toBe(true);
    expect(needAmbushFor(false, [ambStep, ambStep])).toBe(true);
  });

  it("lựa chọn TRỘN không có --ambush → KHÔNG bật (các bước forceAmbush sẽ bị bỏ, không để cả phiên đỏ)", () => {
    expect(needAmbushFor(false, [plainStep])).toBe(false);
    expect(needAmbushFor(false, [plainStep, ambStep])).toBe(false);
    expect(needAmbushFor(false, [])).toBe(false); // không bước nào → không tự bật
  });
});
