import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// G4 (#1919, A chốt 06/12): CSS nhận ô trống bằng LỚP `empty`, không buộc vào chữ tiếng Việt của aria-label ("Ô trống"). Ô trống được dựng ở HAI nơi dùng chung `.inv-slot`:
// `ui.ts` (`renderInventory`, túi đồ) và `panels/sect-tabs.ts` (`fillVaultSlot`, hai lưới của tab Kho đồ tông môn). Phần đổi thật trong DOM được kiểm bằng Chrome:
// `check-inv-select.mjs` (túi) và `check-sect-vault.mjs` (kho); test này canh MÃ NGUỒN để không ai bỏ một trong hai dòng hay đổi điều kiện lệch khỏi nhánh "có món".
describe("lớp empty cho ô trống ở túi đồ và kho tông môn", () => {
  const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
  const tabs = readFileSync(new URL("./panels/sect-tabs.ts", import.meta.url), "utf-8");

  it("ui.ts (túi): bật / tắt lớp empty theo ô có món, NGAY trước nhánh `if (s && def)`", () => {
    // điều kiện của lớp là phủ định đúng điều kiện nhánh có món ngay sau nó
    expect(ui).toMatch(
      /btn\.classList\.toggle\("empty", !\(s && def\)\);\s*if \(s && def\) \{\s*used\+\+;/,
    );
    // chỉ ô túi (một chỗ): nút đan dược nhanh có lớp `empty` riêng với điều kiện khác, không bị nhầm
    expect(ui.match(/classList\.toggle\("empty", !\(s && def\)\)/g)).toHaveLength(1);
  });
  it("sect-tabs.ts (kho): bật / tắt lớp empty theo ô có món, NGAY trước nhánh `if (slot && def)`", () => {
    expect(tabs).toMatch(
      /btn\.classList\.toggle\("empty", !\(slot && def\)\);\s*if \(slot && def\) \{/,
    );
  });
  it("aria-label 'Ô trống' vẫn còn ở cả hai nơi (rarity.test.ts ghim ui.ts; ở đây ghim cả kho tông môn)", () => {
    expect(ui).toMatch(/btn\.setAttribute\("aria-label", "Ô trống"\)/);
    expect(tabs).toMatch(/btn\.setAttribute\("aria-label", "Ô trống"\)/);
  });
});
