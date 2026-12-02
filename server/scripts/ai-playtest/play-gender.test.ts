// Bước "vào game bằng nhân vật NỮ" của bộ chơi thử AI (#1785 mục 5): cấu hình bước + nối dây trong `runStep`. Hành vi thật: chạy
//   cd server && npx tsx scripts/ai-playtest/play.ts --only enter-game-nu   (Chrome thật + máy chủ thật; cũng nằm trong nightly `e2e:ai-playtest-khung`)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NIGHTLY_SCENARIOS } from "./nightly-groups";
import { STEPS } from "./play";

const src = readFileSync(new URL("./play.ts", import.meta.url), "utf8");

describe("bước enter-game-nu", () => {
  const nu = STEPS.filter((s) => s.gender !== undefined);

  it("ĐÚNG một bước chọn giới tính, là enter-game-nu, giới tính nữ", () => {
    expect(nu.map((s) => s.id)).toEqual(["enter-game-nu"]);
    expect(nu[0]!.gender).toBe("nu");
  });

  it("KHÔNG gieo hồ sơ (`seed`): máy chủ chỉ đọc giới tính khi TẠO hồ sơ, hồ sơ gieo sẵn thì bỏ qua lựa chọn và nhân vật ra nam", () => {
    expect(nu[0]!.seed).toBeUndefined();
  });

  it("thuộc nhóm `enter` của script nightly e2e:ai-playtest-khung (không bị bỏ quên khỏi nightly), một khung 1366x768", () => {
    expect(nu[0]!.scenario).toBe("enter");
    expect(NIGHTLY_SCENARIOS["e2e:ai-playtest-khung"]).toContain("enter");
    expect(nu[0]!.viewports).toEqual(["1366x768"]);
  });

  it("id bước không trùng (manifest chụp ảnh theo id + khung)", () => {
    const ids = STEPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("nối dây trong runStep (canh mã nguồn; hành vi thật: chạy bước bằng Chrome)", () => {
  it("chọn giới tính ở ô #login-gender TRƯỚC khi gửi biểu mẫu vào game; không chọn được thì ném lỗi (bước đỏ)", () => {
    const pick = src.indexOf("#login-gender input[value=");
    const submit = src.indexOf("document.getElementById('login-form')?.requestSubmit");
    expect(pick, "thiếu lệnh chọn radio giới tính").toBeGreaterThan(0);
    expect(submit).toBeGreaterThan(0);
    expect(pick).toBeLessThan(submit);
    expect(src).toMatch(/không chọn được giới tính '\$\{step\.gender\}' ở ô #login-gender/);
  });

  it("hành động bước chờ ĐỦ cả hai điều kiện: bộ vẽ me-nu VÀ Player.gender === 1 (không chỉ HUD)", () => {
    const i = src.indexOf('id: "enter-game-nu"');
    const body = src.slice(i, src.indexOf('id: "move-hold-w"', i));
    expect(body).toContain("e.animPrefix === 'me-nu'");
    expect(body).toContain("p?.gender === 1");
  });
});
