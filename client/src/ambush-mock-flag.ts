/**
 * Hai phép đọc URL của máy chủ giả chặn đường (`?ambush=mock`), module LÁ: `main.ts` cần chúng NGAY (điều kiện khối máy chủ giả), còn phần dựng máy chủ giả (`ambush-mock.ts`)
 * nằm ở chunk UI nạp lười (`ui-panels`, #2383 ứng viên 5) và chỉ được tải khi cờ bật. `ambush-mock.ts` xuất lại hai hàm này nên import cũ và test không đổi.
 */

/** Kết cục của trận trong máy chủ giả: `won` (mặc định) hoặc `died` (`?ambush=mock&die=1`: bị hạ = chết thật, mục 53). */
export type MockAmbushOutcome = "won" | "died";

export function mockAmbushOutcome(
  search: string = typeof location !== "undefined" ? location.search : "",
): MockAmbushOutcome {
  return new URLSearchParams(search).get("die") === "1" ? "died" : "won";
}

/** `?ambush=mock`: chỉ bật ở môi trường DEV hoặc URL có `?debug` (như `?skills=mock`, `?duel=mock`). */
export function isMockAmbushEnabled(
  search: string = typeof location !== "undefined" ? location.search : "",
  isDev: boolean = typeof import.meta !== "undefined" && Boolean(import.meta.env?.DEV),
): boolean {
  const params = new URLSearchParams(search);
  if (params.get("ambush") !== "mock") return false;
  return isDev || params.has("debug");
}
