// Các nhóm bước của bộ chơi thử AI cho nightly (#1780): MỘT nguồn cho `--scenario` của các script `e2e:ai-playtest-*` trong `server/package.json`.
// `nightly-groups.test.ts` canh: mọi nhóm (`scenario`) của `STEPS` thuộc ĐÚNG MỘT script (không bước nào bị bỏ quên khỏi nightly, không bước nào chạy hai lần),
// và `package.json` đúng bằng bảng này. Thêm bước thuộc nhóm MỚI mà quên khai ở đây thì test đỏ.

/** Tên script `e2e:*` -> các nhóm `scenario` nó chạy (`--scenario a,b`). */
export const NIGHTLY_SCENARIOS: Readonly<Record<string, readonly string[]>> = {
  "e2e:ai-playtest-chuong": ["travel", "dialogs"],
  "e2e:ai-playtest-khung": ["enter", "move", "panels", "social", "quests", "sect"],
  "e2e:ai-playtest-touch": ["touch"],
  "e2e:ai-playtest-ambush": ["ambush"], // riêng: cần cờ --ambush (AMBUSH=on) để forceAmbush bật chặn đường
  "e2e:ai-playtest-rebirth": ["rebirth"], // riêng (PART 2 #1195): chết→Hoàng Tuyền→đầu thai; KHÔNG cần cờ env (w.reincarnate luôn bật)
};
