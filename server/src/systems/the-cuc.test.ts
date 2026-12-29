import { THE_CUC_NOTICE_MS, THE_CUC_SLOT_MS, type TheCucDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { sendTheCuc, tickTheCuc } from "./the-cuc";
import { theCucOn } from "./the-cuc-config";
import { makeWorld } from "./test-helpers";

const def: TheCucDef = {
  id: "trang",
  loai: "huyet_nguyet",
  title: "Huyết nguyệt",
  bao: "Trăng sắp đỏ.",
  mapId: "lac_ha",
  durationMin: 20,
  weight: 1,
};
const START = 500 * THE_CUC_SLOT_MS;
const END = START + THE_CUC_NOTICE_MS + 20 * 60_000;

function setup(now: number) {
  const t = makeWorld();
  t.w.theCuc = { events: [def] };
  const at = (ms: number) => {
    t.w.now = ms;
    tickTheCuc(t.w);
  };
  at(now);
  return { ...t, at };
}

describe("thế cục: thông báo", () => {
  it("cờ mặc định tắt; tắt thì không tin, không báo", () => {
    expect(theCucOn({})).toBe(false);
    expect(theCucOn({ THE_CUC: "on" })).toBe(true);
    const t = makeWorld();
    t.w.now = START;
    tickTheCuc(t.w);
    sendTheCuc(t.w, "a");
    expect(t.theCucs).toEqual([]);
    expect(t.sys).toEqual([]);
  });

  it("báo trước, bắt đầu, tan: mỗi mốc đúng một lần cho cả phòng", () => {
    const t = setup(START - 5_000);
    expect(t.theCucs).toEqual([]);
    t.at(START);
    t.at(START + 5_000);
    t.at(START + THE_CUC_NOTICE_MS);
    t.at(END);
    t.at(END + 5_000);
    expect(t.sys).toEqual([
      "Thế cục sắp tới: «Huyết nguyệt». Trăng sắp đỏ.",
      "Thế cục «Huyết nguyệt» bắt đầu!",
      "Thế cục «Huyết nguyệt» đã tan.",
    ]);
    expect(t.theCucs.map((x) => [x.sid, x.msg?.phase, x.msg?.leftMs])).toEqual([
      [null, "bao_truoc", THE_CUC_NOTICE_MS],
      [null, "dang_dien", 20 * 60_000],
      [null, undefined, undefined],
    ]);
  });

  it("phòng dựng giữa chừng không đọc lại cho cả phòng; người vào nhận thời gian còn lại", () => {
    const t = setup(START + THE_CUC_NOTICE_MS + 60_000);
    expect(t.sys).toEqual([]);
    expect(t.theCucs).toEqual([]);
    sendTheCuc(t.w, "a");
    expect(t.theCucs).toEqual([
      { sid: "a", msg: expect.objectContaining({ id: "trang", leftMs: 19 * 60_000 }) },
    ]);
    t.at(END);
    sendTheCuc(t.w, "a");
    expect(t.theCucs).toHaveLength(2); // lúc tan gửi null cho cả phòng, người vào sau không nhận gì
  });
});
