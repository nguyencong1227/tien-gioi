// Kiểm chip trận của mình (`tran-phap-ui.ts`): chỉ hiện khi có trận, cập nhật chữ, nút Thu gửi đúng tin, ẩn khi hết / thu.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { TranChip, tranStatusText, type ChipTran } from "./tran-phap-ui";

/** DOM giả đủ dùng cho chip. */
class Node {
  className = "";
  textContent = "";
  type = "";
  title = "";
  onclick?: () => void;
  kids: Node[] = [];
  parent?: Node;
  attrs: Record<string, string> = {};
  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
  }
  append(...n: Node[]) {
    for (const k of n) k.parent = this;
    this.kids.push(...n);
  }
  remove() {
    if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this);
  }
  all(cls: string): Node[] {
    return this.kids.flatMap((k) => [
      ...(k.className.split(" ").includes(cls) ? [k] : []),
      ...k.all(cls),
    ]);
  }
}

const mine = (left: number): ChipTran => ({ loai: "tu_linh", left });

function setup(ok = true, withHost = true) {
  const host = new Node();
  const sent: unknown[] = [];
  const doc = { createElement: () => new Node() } as unknown as Document;
  const chip = new TranChip(
    (m) => (sent.push(m), ok),
    doc,
    () => (withHost ? (host as unknown as HTMLElement) : null),
  );
  return { host, sent, chip };
}

describe("chữ trạng thái", () => {
  it("tên theo bảng TRAN_PHAP + thời gian còn lại (dưới một phút vẫn ghi 1 phút)", () => {
    expect(tranStatusText({ loai: "tu_linh", left: 9 * 60_000 })).toBe("Tụ Linh Trận, còn 9 phút");
    expect(tranStatusText({ loai: "ho_tran", left: 5_000 })).toBe("Hộ Trận, còn 1 phút");
    expect(tranStatusText({ loai: "khon_tran", left: 125 * 60_000 })).toBe(
      "Khốn Trận, còn 2 giờ 05 phút",
    );
  });

  it("loại lạ không làm vỡ chữ", () => {
    expect(tranStatusText({ loai: "la" as never, left: 60_000 })).toBe("Trận pháp, còn 1 phút");
  });
});

describe("chip trận của mình", () => {
  it("không có trận: không dựng gì", () => {
    const s = setup();
    s.chip.sync(undefined);
    expect(s.host.kids).toHaveLength(0);
  });

  it("có trận: dựng MỘT chip với chữ trạng thái và nút Thu; gọi lại không dựng thêm", () => {
    const s = setup();
    s.chip.sync(mine(9 * 60_000));
    s.chip.sync(mine(9 * 60_000 - 1000));
    expect(s.host.all("tran-chip")).toHaveLength(1);
    expect(s.host.all("tran-chip-text")[0]!.textContent).toBe("Tụ Linh Trận, còn 9 phút");
    expect(s.host.all("tran-chip-btn")[0]!.textContent).toBe("Thu");
    expect(s.host.all("tran-chip")[0]!.attrs["aria-label"]).toBeTruthy();
  });

  it("chữ đổi theo thời gian còn lại (mỗi phút)", () => {
    const s = setup();
    s.chip.sync(mine(9 * 60_000));
    s.chip.sync(mine(3 * 60_000));
    expect(s.host.all("tran-chip-text")[0]!.textContent).toBe("Tụ Linh Trận, còn 3 phút");
  });

  it("bấm Thu gửi đúng tin thu trận", () => {
    const s = setup();
    s.chip.sync(mine(60_000));
    s.host.all("tran-chip-btn")[0]!.onclick!();
    expect(s.sent).toEqual([{ op: "remove" }]);
  });

  it("hết trận / bị thu thì ẩn; có trận lại thì dựng lại", () => {
    const s = setup();
    s.chip.sync(mine(60_000));
    s.chip.sync(undefined);
    expect(s.host.all("tran-chip")).toHaveLength(0);
    s.chip.sync(mine(60_000));
    expect(s.host.all("tran-chip")).toHaveLength(1);
    s.chip.hide();
    expect(s.host.all("tran-chip")).toHaveLength(0);
  });

  it("cột HUD chưa dựng: không lỗi, không dựng gì", () => {
    const missing = setup(true, false);
    expect(() => missing.chip.sync(mine(60_000))).not.toThrow();
    expect(missing.host.kids).toHaveLength(0);
  });

  it("CSS có chip + nút Thu đủ cỡ chạm; cột trái có quy tắc xuyên chạm cho nút", () => {
    const css = fs.readFileSync(new URL("./style.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.tran-chip\s*\{/);
    expect(css).toMatch(/\.tran-chip-btn\s*\{[^}]*min-height:\s*40px/);
    expect(css).toMatch(/#hud-col-left\s*>\s*\*/);
  });
});
