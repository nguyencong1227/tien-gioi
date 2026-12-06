import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GD_ICONS, gdIconHtml } from "./gd-icon";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf-8");

// Nút "Sao chép" mã khôi phục (G3a-3 lát 9, #1830): chữ nghỉ "📋 Sao chép" là cặp emoji cũ / hình của bảng, ghi lúc nối dây VÀ mỗi lần trả chữ sau "✓ Đã sao chép".
// Client không có DOM trong vitest: phần tử giả giữ chữ + các cặp hình đã chèn như DOM thật (gán `textContent` xoá cặp), và gọi đúng hàm thật của `auth-ui.ts`.
function fakes(code = "ABCDEFGHJKMNPQRT") {
  const html: string[] = [];
  let txt = "📋 Sao chép"; // chữ trần của index.html
  const btn = {
    onclick: null as null | (() => Promise<void>),
    get textContent(): string {
      return txt;
    },
    set textContent(v: string | null) {
      txt = v ?? "";
      html.length = 0;
    },
    append(v: string) {
      txt += v;
    },
    insertAdjacentHTML(_pos: "beforeend", h: string) {
      html.push(h);
      txt += h.replace(/<[^>]*>/g, "");
    },
  };
  const written: string[] = [];
  const timers: Array<{ fn: () => void; ms: number }> = [];
  const state = { code, fail: false };
  const deps = {
    write: async (t: string) => {
      if (state.fail) throw new Error("bị chặn");
      written.push(t);
    },
    later: (fn: () => void, ms: number) => void timers.push({ fn, ms }),
  };
  return { btn, html, written, timers, state, deps };
}

const NGHI = "📋 Sao chép";
const CAP = [gdIconHtml("bang-chep")];

describe("auth-ui: nút sao chép mã khôi phục", () => {
  it("lúc nối dây: chữ trần của index.html thành cặp emoji cũ / hình bảng kẹp; chữ của nút không đổi; hình là trang trí", async () => {
    const { setupCopyButton, COPY_LABEL } = await import("./auth-ui");
    const f = fakes();
    setupCopyButton(f.btn, () => f.state.code, f.deps);
    expect(COPY_LABEL).toBe(NGHI);
    expect(f.btn.textContent).toBe(NGHI);
    expect(f.html).toEqual(CAP);
    expect(CAP[0]).toContain('aria-hidden="true"');
    expect("label" in GD_ICONS["bang-chep"]).toBe(false);
  });

  it("bấm: chép ĐÚNG mã, hiện '✓ Đã sao chép' (không hình), 2 giây sau trả chữ nghỉ KÈM hình; bấm lần hai vẫn y như lần đầu", async () => {
    const { setupCopyButton } = await import("./auth-ui");
    const f = fakes();
    setupCopyButton(f.btn, () => f.state.code, f.deps);
    for (const lan of [1, 2]) {
      await f.btn.onclick!();
      expect(f.written, `lần ${lan}`).toHaveLength(lan);
      expect(f.written[lan - 1], `lần ${lan}`).toBe("ABCDEFGHJKMNPQRT");
      expect(f.btn.textContent, `lần ${lan}`).toBe("✓ Đã sao chép");
      expect(f.html, `lần ${lan}`).toEqual([]);
      expect(f.timers, `lần ${lan}`).toHaveLength(lan);
      expect(f.timers[lan - 1]!.ms).toBe(2000);
      f.timers[lan - 1]!.fn();
      expect(f.btn.textContent, `lần ${lan}`).toBe(NGHI);
      expect(f.html, `lần ${lan}`).toEqual(CAP);
    }
  });

  it("bấm hai lần TRONG 2 giây: hẹn giờ của lượt đầu hết hạn không cắt ngang thông báo của lượt sau; lượt sau hết hạn thì về chữ nghỉ (không kẹt '✓ Đã sao chép')", async () => {
    const { setupCopyButton } = await import("./auth-ui");
    const f = fakes();
    setupCopyButton(f.btn, () => f.state.code, f.deps);
    await f.btn.onclick!();
    await f.btn.onclick!();
    expect(f.timers).toHaveLength(2);
    f.timers[0]!.fn();
    expect(f.btn.textContent).toBe("✓ Đã sao chép");
    f.timers[1]!.fn();
    expect(f.btn.textContent).toBe(NGHI);
    expect(f.html).toEqual(CAP);
  });

  it("chưa có mã: bấm không làm gì; trình duyệt chặn chép: báo 'Không thể copy', không hẹn giờ; lần bấm được sau đó vẫn về chữ nghỉ kèm hình", async () => {
    const { setupCopyButton } = await import("./auth-ui");
    const f = fakes("");
    setupCopyButton(f.btn, () => f.state.code, f.deps);
    await f.btn.onclick!();
    expect(f.written).toEqual([]);
    expect(f.timers).toEqual([]);
    expect(f.btn.textContent).toBe(NGHI);
    expect(f.html).toEqual(CAP);
    f.state.code = "MA2";
    f.state.fail = true;
    await f.btn.onclick!();
    expect(f.btn.textContent).toBe("Không thể copy");
    expect(f.timers).toEqual([]);
    f.state.fail = false;
    await f.btn.onclick!();
    expect(f.written).toEqual(["MA2"]);
    f.timers[0]!.fn();
    expect(f.btn.textContent).toBe(NGHI);
    expect(f.html).toEqual(CAP);
  });

  it("nối thật: initAuthUi gọi setupCopyButton với mã đang giữ; auth-ui.ts không còn lưu / trả `textContent` cũ; index.html vẫn mang chữ nghỉ trần (trước khi mã chạy)", () => {
    const src = read("./auth-ui.ts");
    expect(src).toContain(
      'setupCopyButton($("auth-copy-code-btn") as HTMLButtonElement, () => currentRecoveryCode);',
    );
    expect(src).not.toMatch(/oldText/);
    expect(src).not.toMatch(/copyBtn\.textContent/);
    expect(src).toContain('const nghi = () => setGdText(btn, COPY_LABEL, "bang-chep");');
    expect(read("../index.html")).toMatch(
      /id="auth-copy-code-btn" class="auth-btn-copy">📋 Sao chép<\/button>/,
    );
  });
});
