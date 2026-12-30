import { WAYPOINT_USE_PX } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { renderWaypointList, waypointChoices, waypointHere } from "./waypoint-menu";

const POINTS = [
  { id: "a", name: "Trấn", x: 100, y: 100 },
  { id: "b", name: "Đồi", x: 900, y: 100 },
  { id: "c", name: "Hồ", x: 100, y: 900 },
];

describe("bảng dịch chuyển (mục 131)", () => {
  it("chỉ đứng cạnh điểm ĐÃ MỞ mới tính là đang ở điểm", () => {
    expect(waypointHere(POINTS, ["a"], 100 + WAYPOINT_USE_PX, 100)?.id).toBe("a");
    expect(waypointHere(POINTS, ["a"], 101 + WAYPOINT_USE_PX, 100)).toBeUndefined();
    expect(waypointHere(POINTS, ["a"], 900, 100)).toBeUndefined();
  });

  it("đích gồm mọi điểm trừ chỗ đang đứng, kèm trạng thái mở", () => {
    expect(waypointChoices(POINTS, ["a", "b"], "a")).toEqual([
      { id: "b", name: "Đồi", open: true },
      { id: "c", name: "Hồ", open: false },
    ]);
  });

  it("nút chưa mở bị khoá và không gửi gì", () => {
    const made: any[] = [];
    let shown: any[] = [];
    const list = {
      ownerDocument: {
        createElement: () => {
          const b: any = { click: undefined, addEventListener: (_: string, f: () => void) => (b.click = f) }; // prettier-ignore
          made.push(b);
          return b;
        },
      },
      replaceChildren: (...c: any[]) => (shown = c),
    } as unknown as HTMLElement;
    const picked: string[] = [];
    renderWaypointList(list, waypointChoices(POINTS, ["a", "b"], "a"), (id) => picked.push(id));
    expect(shown).toEqual(made);
    expect(made.map((b) => [b.textContent, b.disabled])).toEqual([
      ["Đồi", false],
      ["Hồ (chưa mở)", true],
    ]);
    made[0].click();
    expect(made[1].click).toBeUndefined();
    expect(picked).toEqual(["b"]);
  });
});
