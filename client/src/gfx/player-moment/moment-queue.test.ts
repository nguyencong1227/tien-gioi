import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ITEMS } from "@tien-gioi/shared";
import { MOMENT_WAIT_MS, MomentQueue, pickupMoment } from "./moment-queue";

describe("hàng chờ khoảnh khắc của mình", () => {
  it("đang bị che thì giữ, thấy được thì phát đúng một lần theo thứ tự; trùng không xếp hai lần", () => {
    const q = new MomentQueue();
    expect(q.empty).toBe(true);
    q.push("questDone", 0);
    q.push("questDone", 5);
    q.push("lootOrange", 10);
    expect(q.empty).toBe(false);
    expect(q.take(100, true)).toBeNull();
    expect(q.take(200, false)).toBe("questDone");
    expect(q.take(201, false)).toBe("lootOrange");
    expect(q.take(202, false)).toBeNull();
    expect(q.empty).toBe(true);
  });

  it("chưa tới `delay` thì chưa phát; quá hạn chờ thì bỏ kể cả khi vẫn bị che", () => {
    const q = new MomentQueue();
    q.push("questDone", 1000, 300);
    expect(q.take(1299, false)).toBeNull();
    expect(q.take(1300, false)).toBe("questDone");
    q.push("rebirth", 2000);
    expect(q.take(2000 + MOMENT_WAIT_MS, true)).toBeNull();
    expect(q.empty).toBe(true);
  });

  it("nhặt đồ: lấy món bậc cao nhất, dưới bậc tím hoặc id lạ thì không có", () => {
    const co = (r: number) => ({ itemId: ITEMS.find((i) => i.rarity === r)!.id });
    expect(pickupMoment([co(0), co(3)])).toBe("lootPurple");
    expect(pickupMoment([co(4), co(3)])).toBe("lootOrange");
    expect(pickupMoment([co(2)])).toBeNull();
    expect(pickupMoment([{ itemId: "constructor" }])).toBeNull();
    expect(pickupMoment([])).toBeNull();
  });

  it("canh nối mã: hàng trống thì cảnh không đọc DOM (`isWorldCovered`) mỗi khung", () => {
    const scene = fs.readFileSync(
      fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
      "utf8",
    );
    const i = scene.indexOf("if (!this.momentQueue.empty) {");
    expect(i).toBeGreaterThan(0);
    expect(scene.indexOf("ui.isWorldCovered()")).toBeGreaterThan(i);
    expect(scene.split("ui.isWorldCovered()").length - 1).toBe(1);
  });
});
