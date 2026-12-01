// Chọn bước chạy theo `--only` (id) và `--scenario` (nhóm) cho bộ chơi thử AI (#1780): THUẦN, test được không cần Chrome.
// Nối nightly cần chia bộ thành vài script nhỏ (hạn chờ riêng của `e2e:all`): `--scenario travel,dialogs` là nhóm chương 5-10 + hộp Cánh cửa trời,
// `--scenario enter,move,panels,quests` là nhóm khung giao diện. Hai bộ lọc cùng cho thì giao nhau (AND); bộ lọc rỗng = không lọc theo chiều đó.

/** Bước tối thiểu để chọn: id ổn định + nhóm (`scenario`). */
export interface Selectable {
  id: string;
  scenario: string;
}

/** Giữ các bước có id thuộc `only` (nếu `only` không rỗng) VÀ nhóm thuộc `scenarios` (nếu không rỗng); giữ thứ tự gốc. Id / nhóm lạ không khớp gì (kết quả rỗng: `exitCodeOf` thoát 1). */
export function selectSteps<T extends Selectable>(
  steps: readonly T[],
  only: readonly string[],
  scenarios: readonly string[],
): T[] {
  return steps.filter(
    (s) =>
      (only.length === 0 || only.includes(s.id)) &&
      (scenarios.length === 0 || scenarios.includes(s.scenario)),
  );
}

/** Tách danh sách phân cách bằng dấu phẩy ("a, b,,c" -> ["a","b","c"]). */
export function splitList(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
