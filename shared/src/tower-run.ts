// Lần chạy (run) của Vô Nhai Uyên nhìn như một "bí cảnh" cho phần phòng tạm (`docs/THIET_KE_VO_NHAI_UYEN.md` mục 7, T2): dùng lại sổ run `Hub.runs`, lời mời, phòng tạm
// theo đội, đồng hồ, "gục KHÔNG mất kiếp" của bí cảnh. Tháp KHÔNG nằm trong `DUNGEONS` (không hiện ở hộp thoại Thủ môn Bí Cảnh, `dungeonOf` / `dungeonOfMap` vẫn trả
// `undefined` cho nó, `dungeonOpen` không mở được tháp); chỉ `runDefOf` (`dungeon.ts`) tra được. Tách tệp riêng để `tower.ts` giữ thuần (không import `map` / `realms`).
import type { DungeonDef } from "./dungeon";
import { DEFAULT_MAP_ID, LINH_HU_MAP_ID } from "./map";
import { stepOf } from "./realms";
import { TOWER_FLOOR_TIME_MS, TOWER_MIN_REALM, TOWER_PARTY_MAX, TOWER_PARTY_MIN } from "./tower";

/** `Run.dungeonId` của mọi lần chạy tháp. */
export const TOWER_RUN_ID = "vo_nhai_uyen";

/**
 * Định nghĩa phòng cho run tháp. Dùng bản đồ bí cảnh Linh Hư (không thêm bản đồ; máy chủ KHÔNG sinh quái ban đầu ở phòng tháp, quái do từng tầng đặt). `entryMapId` chỉ là
 * giá trị dự phòng: chỗ vào thật là bản đồ của NPC Thủ Môn Vô Nhai, máy chủ ghi vào `Run.entryMapId`. `boss` rỗng và thưởng rỗng: tháp không có "trùm bí cảnh" và
 * thưởng đi theo `TOWER_REWARD` từng tầng; `timeLimitMs` chỉ là hạn khởi điểm, mỗi tầng đặt lại hạn theo `TOWER_FLOOR_TIME_MS`.
 */
export const TOWER_RUN_DEF: DungeonDef = {
  id: TOWER_RUN_ID,
  name: "Vô Nhai Uyên",
  mapId: LINH_HU_MAP_ID,
  entryMapId: DEFAULT_MAP_ID,
  partyMin: TOWER_PARTY_MIN,
  partyMax: TOWER_PARTY_MAX,
  minStep: stepOf(TOWER_MIN_REALM, 0),
  timeLimitMs: TOWER_FLOOR_TIME_MS.lau_la,
  boss: "",
  reward: { coin: 0, items: [] },
};
