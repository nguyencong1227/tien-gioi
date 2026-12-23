/**
 * Tin MẪU khớp kiểu thật của `shared/` cho các script kiểm (`?debug=1`, `main.ts` gắn vào `window.__sample` / `window.__sampleSectHall`): `check-social-shell.mjs`, `check-sect-hall.mjs`,
 * `check-boss-bar.mjs`, `check-text-size.mjs`.
 *
 * Nằm ở chunk MÃ GỠ LỖI `ui-debug-mock` (`ui-debug-mock.ts`, #2516), KHÔNG ở `ui-panels`: người chơi thật không dùng nên không phải tải. `main.ts` chỉ `import()` chunk đó khi `?debug=1` bật
 * (cùng chỗ gắn `window.__ui`), nên script thấy `__sample` cùng lúc với `__ui`. KHÔNG xuất `RECIPES` / `SHOPS` ở đây (kéo `recipes.ts` ra chunk chung): bảng công thức / cửa hàng của móc
 * `__craftData` / `__catalog` đọc qua `shopForge` của `ui-panels` (xem `panels/shop-forge-modal.ts`).
 */
export {
  sampleAchievements,
  sampleBoards,
  sampleSectHall,
  sampleWorldBossEvent,
} from "@tien-gioi/shared";
