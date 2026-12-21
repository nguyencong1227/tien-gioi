/**
 * Nối bảng Xã hội với `ui.ts` sau khi phần vẽ chuyển sang `panels/social-modal.ts` (#2383 ứng viên 4).
 * `ui.ts` không còn import `BOARD_IDS` (để gói khởi động không kéo `shared/src/social.ts` + view của bảng), nên hai thứ nó dựa vào phải được canh ở đây.
 */
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BOARD_IDS } from "@tien-gioi/shared";
import { countdownText, fmtInt } from "./num-fmt";
import * as worldBossView from "./world-boss-view";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel: string) => fs.readFileSync(path.join(here, rel), "utf8");

describe("id bảng xếp hạng: ui.ts đọc từ HTML, panel kiểm bằng BOARD_IDS", () => {
  it("các nút `social-board-btn-*` trong index.html khớp ĐÚNG BOARD_IDS (cùng thứ tự: mũi tên đi theo thứ tự này)", () => {
    const html = fs.readFileSync(path.join(here, "../index.html"), "utf8");
    const ids = [...html.matchAll(/id="social-board-btn-([a-z]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual([...BOARD_IDS]);
  });

  it("bảng đang chọn lúc đầu trong ui.ts là BOARD_IDS[0] (tab mở sẵn của HTML)", () => {
    const m = read("ui.ts").match(/let socialBoard: BoardId = "([a-z]+)";/);
    expect(m, "không thấy khai báo `socialBoard` trong ui.ts").not.toBeNull();
    expect(m![1]).toBe(BOARD_IDS[0]);
    const html = fs.readFileSync(path.join(here, "../index.html"), "utf8");
    // nút được chọn sẵn trong HTML cũng là bảng đầu
    expect(html).toMatch(
      new RegExp(`id="social-board-btn-${BOARD_IDS[0]}"[^>]*aria-selected="true"`),
    );
  });
});

describe("num-fmt: module lá của hai hàm định dạng chữ", () => {
  it("không import gì (lá thật): bảng chặn đường / luyện chiêu dùng nó mà không kéo module khác về gói khởi động", () => {
    expect(read("num-fmt.ts")).not.toMatch(/^import /m);
  });

  it("world-boss-view xuất lại CÙNG hàm (import cũ và test không đổi)", () => {
    expect(worldBossView.fmtInt).toBe(fmtInt);
    expect(worldBossView.countdownText).toBe(countdownText);
  });

  it("fmtInt / countdownText giữ hành vi cũ", () => {
    expect(fmtInt(61000)).toBe("61.000");
    expect(fmtInt(-1)).toBe("0");
    expect(fmtInt("5")).toBe("—");
    expect(countdownText(61_000)).toBe("01:01");
    expect(countdownText(3_661_000)).toBe("1 giờ 01 phút");
    expect(countdownText(400)).toBe("00:01");
    expect(countdownText(-5)).toBe("00:00");
  });
});
