import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PARTY_MAX } from "@tien-gioi/shared";
import { partyInviteState } from "./party-invite";

const M = (...names: string[]) => names.map((name) => ({ name }));

describe("partyInviteState: nút 'Mời vào tổ đội' ở menu người chơi (chơi thử người mới 06/12)", () => {
  it("chưa có đội / người lạ: mời được", () => {
    expect(partyInviteState([], "Song Thu B", 4)).toEqual({
      disabled: false,
      label: "Mời vào tổ đội",
    });
    expect(partyInviteState(M("Song Thu A"), "Song Thu B", 4)).toEqual({
      disabled: false,
      label: "Mời vào tổ đội",
    });
  });
  it("người ĐÃ Ở TRONG đội của mình: khoá, ghi 'Đã cùng đội' (không phân biệt hoa thường)", () => {
    expect(partyInviteState(M("Song Thu A", "Song Thu B"), "Song Thu B", 4)).toEqual({
      disabled: true,
      label: "Đã cùng đội",
    });
    expect(partyInviteState(M("Song Thu A", "Song Thu B"), "song thu b", 4).disabled).toBe(true);
  });
  it("đội đầy: khoá, ghi rõ; người đã trong đội vẫn ghi 'Đã cùng đội' trước", () => {
    const full = M("A1", "A2", "A3", "A4");
    expect(partyInviteState(full, "Lạ Mặt", 4)).toEqual({
      disabled: true,
      label: "Đội đã đủ (4/4)",
    });
    expect(partyInviteState(full, "A3", 4).label).toBe("Đã cùng đội");
  });
  it("đầu vào hỏng không làm vỡ: tên rỗng / không phải chuỗi, thành viên thiếu tên", () => {
    expect(partyInviteState(M("A"), "", 4).disabled).toBe(false);
    expect(partyInviteState(M("A"), undefined as unknown as string, 4).disabled).toBe(false);
    expect(
      partyInviteState([{} as { name: string }, null as unknown as { name: string }], "A", 4)
        .disabled,
    ).toBe(false);
  });
  it("ui.ts dùng hàm này với PARTY_MAX thật, không còn '(4/4)' viết cứng", () => {
    const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
    expect(ui).toContain("partyInviteState(partyData.members, name, PARTY_MAX)");
    expect(ui).not.toContain('"Đội đã đủ (4/4)"');
    expect(PARTY_MAX).toBe(4);
  });
});
