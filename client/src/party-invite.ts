/**
 * Trạng thái nút "Mời vào tổ đội" ở menu người chơi (chơi thử người mới 06/12): THUẦN (không DOM), test được.
 * Trước đây nút chỉ khoá khi đội ĐỦ người; với người ĐÃ Ở TRONG đội của mình nút vẫn bấm được và máy chủ trả "X đã ở trong một đội." (đúng nhưng thừa một vòng bấm).
 * Tên so không phân biệt hoa thường: máy chủ khoá đội theo đạo hiệu viết thường.
 */
export interface PartyInviteState {
  disabled: boolean;
  label: string;
}

export function partyInviteState(
  members: ReadonlyArray<{ name: string }>,
  target: string,
  max: number,
): PartyInviteState {
  const t = typeof target === "string" ? target.toLowerCase() : "";
  if (t !== "" && members.some((m) => typeof m?.name === "string" && m.name.toLowerCase() === t))
    return { disabled: true, label: "Đã cùng đội" };
  if (members.length >= max) return { disabled: true, label: `Đội đã đủ (${max}/${max})` };
  return { disabled: false, label: "Mời vào tổ đội" };
}
