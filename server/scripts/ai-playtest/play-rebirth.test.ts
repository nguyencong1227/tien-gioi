// Bước "tái sinh" của bộ chơi thử AI (PART 2 #1195, mục 52): gieo nhân vật vùng hoang + BUỘC chết thật bằng `forceDeath` (đòn sát thương cực lớn qua đường
//   chết thật thật — `w.reincarnate` LUÔN bật trong phòng chơi thử, KHÔNG cần cờ env). Kiểm luồng thật chết→Hoàng Tuyền→đầu thai:
//   cd server && npx tsx scripts/ai-playtest/play.ts --only rebirth-wild   (Chrome thật + máy chủ thật; cũng nằm trong nightly e2e:ai-playtest-rebirth)
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { getMap } from "../../../shared/src/map";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { NIGHTLY_SCENARIOS } from "./nightly-groups";
import { STEPS } from "./play";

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

describe("bước rebirth-wild (tái sinh: chết→Hoàng Tuyền→đầu thai)", () => {
  const reb = STEPS.filter((s) => s.forceRebirth);

  it("ĐÚNG một bước buộc tái sinh, là rebirth-wild, nhóm rebirth", () => {
    expect(reb.map((s) => s.id)).toEqual(["rebirth-wild"]);
    expect(reb[0]!.scenario).toBe("rebirth");
  });

  it("gieo nhân vật ở VÙNG HOANG (seed có mapId + toạ độ): chết ở hoang = mất kiếp thật (chết ở trấn KHÔNG vào Hoàng Tuyền)", () => {
    expect(reb[0]!.seed).toBeDefined();
    expect(reb[0]!.seed!.mapId).toBe("lac_ha");
    expect(typeof reb[0]!.seed!.x).toBe("number");
    expect(typeof reb[0]!.seed!.y).toBe("number");
  });

  it("toạ độ gieo rơi vào VÙNG HOANG của bản Tiled Lạc Hà THẬT: dangerAt > 0, KHÔNG inSafe, KHÔNG chặn vòng tròn (hạt giống hợp lệ)", () => {
    const { x, y } = reb[0]!.seed!;
    const m = getMap("lac_ha");
    expect(m, "bản đồ lac_ha phải dựng được từ tệp Tiled").toBeDefined();
    expect(m!.dangerAt(x, y), "dangerAt phải > 0 (vùng hoang)").toBeGreaterThan(0);
    expect(m!.inSafe(x, y), "không được ở khu an toàn (inSafe=false)").toBe(false);
    expect(m!.circleBlocked(x, y, 14), "tâm + viền bán kính người KHÔNG được chặn đường").toBe(
      false,
    );
  });

  it("nhóm `rebirth` thuộc script nightly e2e:ai-playtest-rebirth (KHÔNG cần cờ --ambush: w.reincarnate luôn bật)", () => {
    const script = pkg.scripts["e2e:ai-playtest-rebirth"];
    expect(script, "thiếu script e2e:ai-playtest-rebirth").toBeDefined();
    expect(script!.includes("--scenario rebirth"), "script phải chạy đúng nhóm rebirth").toBe(true);
    // rebirth KHÔNG phụ thuộc AMBUSH (khác ambush): script KHÔNG truyền --ambush
    expect(script!.includes("--ambush"), "rebirth KHÔNG cần cờ --ambush").toBe(false);
    expect(NIGHTLY_SCENARIOS["e2e:ai-playtest-rebirth"], "thiếu nhóm trong nightly").toContain(
      "rebirth",
    );
  });

  it("id bước không trùng (manifest chụp ảnh theo id + khung)", () => {
    const ids = STEPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("nối dây forceDeath trong runStep (canh mã nguồn; hành vi thật: chạy bước bằng Chrome)", () => {
  it("gọi server.forceDeath(name) PHỤC VỤ bước forceRebirth, trước khi chạy action + lấy mẫu", () => {
    const i = src.indexOf("if (step.forceRebirth)");
    expect(i, "thiếu khối forceRebirth trong runStep").toBeGreaterThan(0);
    const call = src.indexOf("server.forceDeath(name)", i);
    expect(call, "không gọi server.forceDeath(name)").toBeGreaterThan(0);
    // Phải TRƯỚC khi lấy mẫu FPS / chạy action (để màn Hoàng Tuyền hiện đúng lúc lấy mẫu).
    const measure = src.indexOf("sampleMetrics(tab, measureMs)", call);
    expect(measure, "forceDeath phải chạy TRƯỚC khi lấy mẫu").toBeGreaterThan(0);
  });

  it("ném lỗi rõ nếu forceDeath KHÔNG hạ được nhân vật (thiếu gieo hoang / w.reincarnate tắt)", () => {
    expect(src).toMatch(/forceDeath KHÔNG hạ được nhân vật/);
  });
});
