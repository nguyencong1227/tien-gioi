// Canh nối mã: qua cổng là đổi phòng CHỦ ĐỘNG nên không báo "Mất kết nối", nhưng vẫn chặn điều khiển và đóng bảng như lúc nối lại. Luồng thật: `e2e:chuyen-canh`.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const read = (rel: string) =>
  fs.readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8").replace(/\r/g, "");
const between = (s: string, a: string, b: string) => {
  const i = s.indexOf(a);
  const j = s.indexOf(b, i + a.length);
  expect(i, a).toBeGreaterThanOrEqual(0);
  expect(j, b).toBeGreaterThan(i);
  return s.slice(i, j);
};

describe("canh nối mã: qua cổng không báo mất kết nối", () => {
  it("`travelTo` chặn điều khiển ở chế độ qua cổng; rớt mạng thật vẫn hiện banner", () => {
    const main = read("./main.ts");
    const travel = between(main, 'room.onMessage("travelTo"', "ui.showTransition(");
    expect(travel).toContain("activeScene?.setReconnecting(true, true);");
    const lost = between(main, "async function startReconnect(", "const token = activeToken;");
    expect(lost).toContain("activeScene?.setReconnecting(true);");
  });

  it("`setReconnecting`: qua cổng gọi `holdControls`, còn lại gọi banner; cả hai đều đặt cờ chặn", () => {
    const fn = between(
      read("./scenes/WorldScene.ts"),
      "public setReconnecting(",
      "public changeMap(",
    );
    expect(fn).toContain("this.isReconnecting = reconnecting;");
    expect(fn).toMatch(/if \(traveling\) ui\.holdControls\(\);\s*else ui\.showReconnectNotice\(/);
  });

  it("`holdControls` ẩn nút và đóng bảng mà không đụng banner; banner dùng lại nó", () => {
    const ui = read("./ui.ts");
    const hold = between(ui, "  holdControls() {", "\n  },");
    expect(hold).toContain('document.body.classList.add("reconnecting");');
    expect(hold).toContain("this.closeAllModals();");
    expect(hold).not.toContain("reconnect-banner");
    expect(between(ui, "  showReconnectNotice(text", "\n  },")).toContain("this.holdControls();");
  });

  it("màn chuyển cảnh chờ cây thật vào chỗ rồi mới mở (#3998); nối lại mạng giữa lúc chờ không làm màn kẹt", () => {
    const main = read("./main.ts");
    const mo = between(main, "activeScene?.changeMap(newRoom, finalMap);", "ui.hideTransition();");
    expect(mo).toContain("await activeScene?.choCanh();");
    expect(mo).toMatch(/if \(isTraveling\) return;/);
    expect(mo, "nối lại đổi `activeRoom`: bỏ qua ở đây thì màn che mãi").not.toMatch(
      /activeRoom !== newRoom/,
    );
    const cho = between(
      read("./scenes/WorldScene.ts"),
      "public async choCanh(",
      "public attachRoom(",
    );
    expect(cho).toMatch(/!this\.canhXong\(\) && performance\.now\(\) < het/);
    expect(cho).toMatch(/this\.manChe = false;/);
  });

  it("đấu trường, bí cảnh không có khu an toàn: `choCanh` trả ngay, trước khi che", () => {
    const cho = between(
      read("./scenes/WorldScene.ts"),
      "public async choCanh(",
      "public attachRoom(",
    );
    const ve = cho.search(/if \(kind === "arena" \|\| kind === "dungeon"\) return;/);
    expect(ve).toBeGreaterThan(0);
    expect(ve).toBeLessThan(cho.indexOf("this.manChe = true;"));
  });
});
