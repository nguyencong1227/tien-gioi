// Test chọn bước theo `--only` / `--scenario` (#1780): mỗi ca là một răng; đảo AND thành OR, bỏ một bộ lọc, hay đổi thứ tự thì có ca đỏ.
import { describe, expect, it } from "vitest";
import { selectSteps, splitList } from "./select";

const STEPS = [
  { id: "enter-game", scenario: "enter" },
  { id: "move-hold-w", scenario: "move" },
  { id: "panel-inv", scenario: "panels" },
  { id: "panel-char", scenario: "panels" },
  { id: "map-lang-hoang", scenario: "travel" },
  { id: "final-choice", scenario: "dialogs" },
];
const ids = (xs: { id: string }[]) => xs.map((s) => s.id);

describe("selectSteps", () => {
  it("không lọc: giữ đủ, đúng thứ tự gốc", () => {
    expect(ids(selectSteps(STEPS, [], []))).toEqual(ids(STEPS));
  });
  it("--only: chỉ các id đó (thứ tự gốc, không theo thứ tự gõ)", () => {
    expect(ids(selectSteps(STEPS, ["panel-char", "enter-game"], []))).toEqual([
      "enter-game",
      "panel-char",
    ]);
  });
  it("--scenario: mọi bước của các nhóm đó", () => {
    expect(ids(selectSteps(STEPS, [], ["panels"]))).toEqual(["panel-inv", "panel-char"]);
    expect(ids(selectSteps(STEPS, [], ["travel", "dialogs"]))).toEqual([
      "map-lang-hoang",
      "final-choice",
    ]);
  });
  it("cả hai cùng cho: GIAO nhau (AND), không hợp (OR)", () => {
    expect(ids(selectSteps(STEPS, ["panel-inv", "enter-game"], ["panels"]))).toEqual(["panel-inv"]);
  });
  it("id / nhóm lạ: rỗng (không ném; nơi gọi thoát mã 1)", () => {
    expect(selectSteps(STEPS, ["khong-co"], [])).toEqual([]);
    expect(selectSteps(STEPS, [], ["khong-co"])).toEqual([]);
    expect(selectSteps(STEPS, ["panel-inv"], ["travel"])).toEqual([]);
  });
  it("không sửa mảng đầu vào", () => {
    const copy = [...STEPS];
    selectSteps(STEPS, ["panel-inv"], []);
    expect(STEPS).toEqual(copy);
  });
});

describe("splitList", () => {
  it("tách theo dấu phẩy, bỏ khoảng trắng và phần tử rỗng", () => {
    expect(splitList(" a, b ,,c ,")).toEqual(["a", "b", "c"]);
  });
  it("undefined / rỗng: mảng rỗng", () => {
    expect(splitList(undefined)).toEqual([]);
    expect(splitList("")).toEqual([]);
  });
});
