import { describe, expect, it } from "vitest";
import {
  INITIAL_FINAL_CHOICE_FLOW,
  parseFinalChoiceState,
  stepFinalChoice,
  type FinalChoiceFlow,
} from "./final-choice-flow";

describe("parseFinalChoiceState: không tin tin nhắn máy chủ", () => {
  it("nhận đúng dạng, choice lạ coi như chưa chọn", () => {
    expect(parseFinalChoiceState({ choice: null, canChoose: true })).toEqual({
      choice: null,
      canChoose: true,
    });
    expect(parseFinalChoiceState({ choice: "mo_ra", canChoose: false })).toEqual({
      choice: "mo_ra",
      canChoose: false,
    });
    expect(parseFinalChoiceState({ choice: "constructor", canChoose: true })).toEqual({
      choice: null,
      canChoose: true,
    });
  });
  it("sai dạng thì bỏ", () => {
    for (const bad of [
      undefined,
      null,
      "x",
      7,
      [],
      {},
      { choice: "mo_ra" },
      { canChoose: "true" },
      { canChoose: 1 },
    ])
      expect(parseFinalChoiceState(bad), JSON.stringify(bad)).toBeNull();
  });
});

describe("stepFinalChoice: tự mở đúng MỘT lần mỗi đợt canChoose", () => {
  const can = { choice: null, canChoose: true } as const;
  const cannot = { choice: null, canChoose: false } as const;

  it("lần đầu canChoose = true: hiện nút và tự mở", () => {
    const s = stepFinalChoice(INITIAL_FINAL_CHOICE_FLOW, can);
    expect(s).toMatchObject({ showButton: true, autoOpen: true, closeBox: false });
  });

  it("đi qua cổng (máy chủ gửi lại cùng tin): vẫn hiện nút nhưng KHÔNG tự mở lại", () => {
    let flow: FinalChoiceFlow = INITIAL_FINAL_CHOICE_FLOW;
    const first = stepFinalChoice(flow, can);
    flow = first.flow;
    for (let room = 0; room < 5; room++) {
      const again = stepFinalChoice(flow, can);
      expect(again.autoOpen, `phòng ${room}`).toBe(false);
      expect(again.showButton).toBe(true);
      flow = again.flow;
    }
  });

  it("chọn xong (canChoose = false): đóng hộp, ẩn nút; kiếp sau canChoose = true lại tự mở", () => {
    let flow: FinalChoiceFlow = stepFinalChoice(INITIAL_FINAL_CHOICE_FLOW, can).flow;
    const done = stepFinalChoice(flow, { choice: "phong_tiep", canChoose: false });
    expect(done).toMatchObject({ showButton: false, autoOpen: false, closeBox: true });
    flow = done.flow;
    const next = stepFinalChoice(flow, can);
    expect(next.autoOpen).toBe(true);
  });

  it("vào phòng với canChoose = false (chưa trả nhiệm vụ) thì không làm gì ngoài đóng hộp", () => {
    const s = stepFinalChoice(INITIAL_FINAL_CHOICE_FLOW, cannot);
    expect(s).toMatchObject({ showButton: false, autoOpen: false, closeBox: true });
    expect(s.flow).toEqual(INITIAL_FINAL_CHOICE_FLOW);
  });
});
