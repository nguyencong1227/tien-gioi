/**
 * Tin MẪU khớp kiểu thật của `shared/` cho các script kiểm (`?debug=1`, `main.ts` gắn vào `window.__sample` / `window.__sampleSectHall`): `check-social-shell.mjs`, `check-sect-hall.mjs`,
 * `check-boss-bar.mjs`, `check-text-size.mjs`.
 *
 * Nằm trong chunk UI nạp lười (không phải `main.ts`) để gói khởi động không phải giữ các hàm mẫu của `shared/src/social.ts` / `sect-depth.ts` chỉ vì móc gỡ lỗi. `main.ts` chỉ
 * `loadUiPanels()` khi đang ở chế độ gỡ lỗi (cùng chỗ gắn `window.__ui`), nên script thấy `__sample` cùng lúc với `__ui`.
 */
export {
  sampleAchievements,
  sampleBoards,
  sampleSectHall,
  sampleWorldBossEvent,
} from "@tien-gioi/shared";
