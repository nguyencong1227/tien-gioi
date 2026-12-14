import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HUD_KEYS } from "./keybinds-dom";
import { syncMuteButtonPressed } from "./mute-button";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf-8");

// Nút loa `#btn-mute`: `aria-pressed` phải theo trạng thái âm thanh THẬT (trước đây cố định "false" ở index.html: tắt tiếng xong trình đọc màn hình vẫn đọc "chưa bấm"),
// và nhãn là nhãn HÀNH ĐỘNG ổn định ("Tắt âm thanh") để trạng thái chỉ nằm ở `aria-pressed` (cùng mẫu nút mắt mật khẩu, #1936). Client không có DOM trong vitest nên dùng phần tử giả.
function fakeBtn() {
  const attrs = new Map<string, string>();
  return { attrs, setAttribute: (k: string, v: string) => void attrs.set(k, v) };
}

describe("nút loa: aria-pressed theo trạng thái âm thanh thật", () => {
  it("tắt tiếng -> `true`, bật lại -> `false` (đọc ra 'Tắt âm thanh, đã bấm' = đang tắt)", () => {
    const b = fakeBtn();
    syncMuteButtonPressed(b, true);
    expect(b.attrs.get("aria-pressed")).toBe("true");
    syncMuteButtonPressed(b, false);
    expect(b.attrs.get("aria-pressed")).toBe("false");
  });
  it("không có nút (màn chưa dựng) thì không ném lỗi", () => {
    expect(() => syncMuteButtonPressed(null, true)).not.toThrow();
  });
  it("ui.ts: `updateMuteIcon` đồng bộ nút từ tham số `muted`, và cả hai nguồn (bấm nút / hộp Cài đặt / phím) đều đi qua nó", () => {
    const ui = read("./ui.ts");
    const i = ui.indexOf("updateMuteIcon(muted: boolean) {");
    expect(i).toBeGreaterThan(-1);
    const body = ui.slice(i, ui.indexOf("toggleSettingsModal(", i));
    expect(body).toContain('syncMuteButtonPressed(document.getElementById("btn-mute"), muted);');
    // nối dây: bấm nút -> `toggleMute` rồi cập nhật; mọi thay đổi khác -> `sound.onChange`; lúc khởi động -> trạng thái đã lưu
    expect(ui).toMatch(
      /bindTap\("btn-mute", \(\) => \{\s*const isMuted = sound\.toggleMute\(\);\s*this\.updateMuteIcon\(isMuted\);/,
    );
    expect(ui).toContain("sound.onChange((m) => this.updateMuteIcon(m));");
    expect(ui).toContain("this.updateMuteIcon(sound.isMuted());");
  });
  it("nhãn là hành động ổn định: HUD_KEYS 'Tắt âm thanh' (không 'Bật hoặc tắt'), index.html khớp và khởi đầu aria-pressed=false", () => {
    const k = HUD_KEYS.find((x) => x.id === "btn-mute");
    expect(k?.name).toBe("Tắt âm thanh");
    const html = read("../index.html");
    const m = /<button[^>]*id="btn-mute"[^>]*>/.exec(html);
    expect(m).not.toBeNull();
    expect(m![0]).toContain('aria-label="Tắt âm thanh (Phím 0)"');
    expect(m![0]).toContain('aria-pressed="false"');
    expect(m![0]).not.toContain("Bật hoặc tắt");
  });
});
