/**
 * Ô `i` của trục dài `n`: ngoài biên thì soi gương QUANH ô mép (-1 -> 1, n -> n - 2; mục 149.2), xa hơn cả bản đồ thì lấy mép.
 * Không lặp chính ô mép: hàng đá chặn biên mà lặp thì thành hai hàng đối xứng như cánh bướm.
 */
export function mirror(i: number, n: number): number {
  const k = i < 0 ? -i : i >= n ? 2 * n - 2 - i : i;
  return k < 0 ? 0 : k >= n ? n - 1 : k;
}
