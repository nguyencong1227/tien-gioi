// Bộ điều khiển BOT trong trang cho kịch bản `perf:mobile` ngoại hình theo lớp (#2004 L7): bot giả của `?crowd=N` ĐỨNG YÊN (vị trí cố định) nên chỉ cần một hàng `idle` mỗi người, không phản ánh
// ca xấu. Bộ này làm bot ĐI LẠI, đổi hướng, thỉnh thoảng CHÉM, và ra / vào lại danh sách người chơi (như vào / ra vùng nhìn) để ép hệ ngoại hình ghép NHIỀU hàng, đẩy LRU gỡ hàng.
//
// KHÔNG sửa mã game: `AVATAR_DRIVER_SOURCE` (chạy trong trang) chỉ dùng thứ cảnh đã phơi ở `?debug`: `window.__scene.state.players` (Map người giả), `window.__scene.players` (thực thể vẽ,
// trường `slashUntil`) và `window.__scene.time.now`. Người KHÁC suy ra hoạt ảnh từ chính các trường đó (`WorldScene.syncPlayers`: `isMoving = dist(px,py so với vị trí vẽ) > 1,5`, `angle` -> hướng,
// `slashUntil` -> đòn chém), nên đây là đường THẬT, không phải bản vẽ giả.
//
// Hợp đồng (test chạy CHÍNH đoạn tiêm này trong `node:vm` với cảnh giả):
//   window.__tgAvatarDriver.start(kế hoạch?) -> { ok: true, bots } | { ok: false, error }
//   window.__tgAvatarDriver.stop()           -> báo cáo (xem `parseAvatarDriverReport`) hoặc null nếu chưa start.
// Hoàn toàn TẤT ĐỊNH theo chỉ số bot (không `Math.random`): cùng kế hoạch cho cùng chuỗi chuyển động ở mọi lần đo.

/** Kế hoạch mặc định (đơn vị ms / px). */
export const AVATAR_DRIVER_PLAN = {
  tickMs: 100,
  /** Tốc độ đi (px / giây); mỗi tick dịch tốc độ x tickMs / 1000. */
  speed: 60,
  /** Bán kính tối đa quanh điểm xuất phát: ra khỏi thì quay đầu (để bot luôn trong tầm nhìn). */
  radius: 180,
  /** Mỗi bot đổi hướng sau `turnBaseMs + (chỉ số % 5) x turnStepMs`. */
  turnBaseMs: 1200,
  turnStepMs: 300,
  /** Cứ `slashEveryMs` thì MỘT nhóm bot (chỉ số % `slashGroups` = lượt) chém một đòn. */
  slashEveryMs: 1000,
  slashGroups: 5,
  slashMs: 220,
  /** Cứ `churnEveryMs` thì `churnCount` bot RỜI danh sách `churnAwayMs` rồi quay lại (như ra / vào vùng nhìn). */
  churnEveryMs: 4000,
  churnCount: 5,
  churnAwayMs: 1500,
  /**
   * NIỆM CHIÊU (#2365 PR 4, đo draw call "nhiều người niệm khác hệ cùng lúc"): cứ `castEveryMs` thì MỘT nhóm bot (chỉ số % `castGroups` = lượt) niệm một chiêu trong `castSkills` (chiêu của bot = `floor(chỉ số
   * / castGroups) % số chiêu`: trong MỘT nhóm có đủ các hệ). `0` hoặc `castSkills` rỗng = không niệm (kế hoạch mặc định: các kịch bản cũ không đổi). Tin gửi vào ĐÚNG đường thật `scene.onFx({ kind: "cast" })`
   * -> `castVisuals` -> `markCast` (thân `cast_*` + vệt nhuộm theo hệ khi cờ `?avatar=lop` bật; hạt chiêu cũ luôn có), nên so cặp CÓ / KHÔNG cờ ngoại hình ra phần draw call do thân + vệt.
   */
  castEveryMs: 0,
  castGroups: 5,
  castSkills: [],
  castRange: 160,
};

/**
 * Năm chiêu THẬT khác tư thế VÀ khác hệ (`castPoseOf`: thrust / sweep / raise / slam / channel; hệ hoa / bang / loi / tho / kim), không chiêu vận (`castVisuals` chạy ngay). `avatar-driver.test.ts` canh
 * id còn tồn tại và năm tư thế / năm hệ còn khác nhau.
 */
export const AVATAR_CAST_SKILLS = [
  "hoa_van_kiem",
  "lac_tuyet_phan_phi",
  "tu_dien_thoa",
  "cuu_cung_khon_sat",
  "kim_chung_trao",
];

/** Kế hoạch của kịch bản niệm chiêu: một nhóm bot niệm mỗi 350 ms (hoạt ảnh niệm ~333 ms) nên LUÔN có ~10 người đang niệm cùng lúc, đủ năm hệ (ca xấu của vệt nhuộm: texture khác nhau). */
export const AVATAR_CAST_PLAN = {
  castEveryMs: 350,
  castGroups: 5,
  castSkills: AVATAR_CAST_SKILLS,
  castRange: 160,
};

export const AVATAR_DRIVER_SOURCE = `(() => {
  const PLAN0 = ${JSON.stringify(AVATAR_DRIVER_PLAN)};
  const ANGLES = [0, Math.PI / 2, Math.PI, -Math.PI / 2]; // phải, xuống, trái, lên (dirFromAngle)
  const w = window;
  const state = { running: false, timer: null, bots: [], t0: 0, plan: null, report: null };
  const fresh = () => ({ ticks: 0, turns: 0, slashes: 0, casts: 0, left: 0, returned: 0, bots: 0 });
  w.__tgAvatarDriver = {
    start(plan) {
      const sc = w.__scene;
      const players = sc && sc.state && sc.state.players;
      if (!sc || !players || typeof players.forEach !== "function" || !sc.players) return { ok: false, error: "không có cảnh / danh sách người chơi (cần ?debug=1 và kịch bản crowd)" };
      if (state.running) return { ok: false, error: "đã chạy" };
      const bots = [];
      players.forEach((p, id) => { if (String(id).startsWith("mock-bot-")) bots.push({ id, p, home: { x: p.px, y: p.py }, i: bots.length, away: 0 }); });
      if (bots.length === 0) return { ok: false, error: "không có bot mock-bot-* (thiếu crowd=N)" };
      state.plan = Object.assign({}, PLAN0, plan || {});
      state.bots = bots;
      state.report = fresh();
      state.report.bots = bots.length;
      state.t0 = sc.time.now;
      state.running = true;
      let nextSlash = state.t0 + state.plan.slashEveryMs;
      let nextChurn = state.t0 + state.plan.churnEveryMs;
      let slashTurn = 0;
      let churnAt = 0;
      let nextCast = state.t0 + (state.plan.castEveryMs || 0);
      let castTurn = 0;
      const step = () => {
        const pl = state.plan;
        const now = sc.time.now;
        const dt = pl.tickMs / 1000;
        state.report.ticks++;
        for (const b of state.bots) {
          if (b.away > 0) {
            if (now >= b.away) { b.away = 0; players.set(b.id, b.p); state.report.returned++; }
            continue;
          }
          const turnMs = pl.turnBaseMs + (b.i % 5) * pl.turnStepMs;
          const phase = Math.floor((now - state.t0) / turnMs);
          const dir = (b.i + phase) % 4;
          if (b.dir !== dir) { b.dir = dir; state.report.turns++; }
          const a = ANGLES[dir];
          let nx = b.p.px + Math.cos(a) * pl.speed * dt;
          let ny = b.p.py + Math.sin(a) * pl.speed * dt;
          if (Math.hypot(nx - b.home.x, ny - b.home.y) > pl.radius) { nx = b.p.px - Math.cos(a) * pl.speed * dt; ny = b.p.py - Math.sin(a) * pl.speed * dt; }
          b.p.px = nx; b.p.py = ny; b.p.x = nx; b.p.y = ny; b.p.angle = a;
        }
        if (now >= nextSlash) {
          nextSlash = now + pl.slashEveryMs;
          const turn = slashTurn++ % pl.slashGroups;
          for (const b of state.bots) {
            if (b.away > 0 || b.i % pl.slashGroups !== turn) continue;
            const e = sc.players.get(b.id);
            if (e) { e.slashUntil = now + pl.slashMs; state.report.slashes++; }
          }
        }
        if (pl.castEveryMs > 0 && pl.castSkills.length > 0 && now >= nextCast) {
          nextCast = now + pl.castEveryMs;
          const turn = castTurn++ % pl.castGroups;
          for (const b of state.bots) {
            if (b.away > 0 || b.i % pl.castGroups !== turn || !sc.players.get(b.id)) continue;
            const skill = pl.castSkills[Math.floor(b.i / pl.castGroups) % pl.castSkills.length];
            sc.onFx({ kind: "cast", by: b.id, skill, x: b.p.px, y: b.p.py, angle: ANGLES[b.dir || 0], range: pl.castRange });
            state.report.casts++;
          }
        }
        if (now >= nextChurn) {
          nextChurn = now + pl.churnEveryMs;
          for (let k = 0; k < pl.churnCount; k++) {
            const b = state.bots[(churnAt++) % state.bots.length];
            if (b.away > 0) continue;
            players.delete(b.id);
            b.away = now + pl.churnAwayMs;
            state.report.left++;
          }
        }
      };
      state.timer = setInterval(step, state.plan.tickMs);
      return { ok: true, bots: bots.length };
    },
    stop() {
      if (!state.running && !state.report) return null;
      clearInterval(state.timer);
      const sc = w.__scene;
      const players = sc && sc.state && sc.state.players;
      // trả bot đang ở ngoài về danh sách (kịch bản tiếp theo / chụp ảnh không thiếu người)
      if (players) for (const b of state.bots) if (b.away > 0) { b.away = 0; players.set(b.id, b.p); state.report.returned++; }
      state.running = false;
      const r = state.report;
      state.report = null;
      return JSON.stringify(r);
    },
  };
  return true;
})()`;

/** Số bot tối thiểu để một lần đo có nghĩa (kịch bản 50 người; đủ nhiều để LRU bị ép). */
export const MIN_DRIVER_BOTS = 20;

/** Đọc báo cáo `stop()` (KHÔNG tin): sai dạng / thiếu trường -> null. */
export function parseAvatarDriverReport(raw) {
  try {
    const o = JSON.parse(String(raw ?? "null"));
    if (!o || typeof o !== "object") return null;
    const out = {};
    for (const k of ["ticks", "turns", "slashes", "casts", "left", "returned", "bots"]) {
      if (!Number.isFinite(o[k]) || o[k] < 0) return null;
      out[k] = o[k];
    }
    return out;
  } catch {
    return null;
  }
}
