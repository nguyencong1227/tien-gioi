// Quái theo số người (mục 131, `docs/THIET_KE_MO_RONG_BAN_DO.md` mục 3).

/** Tới chừng này người ở ngoài khu an toàn thì số quái như thường. */
export const CROWD_FREE_PLAYERS = 8;
/** Từ chừng này người thì hệ số đạt trần. */
export const CROWD_FULL_PLAYERS = 20;
export const CROWD_MAX_FACTOR = 2.4;

/** Hệ số nhân số quái thường đích theo số người đang ở ngoài khu an toàn (1 .. `CROWD_MAX_FACTOR`). Trùm không dùng. */
export function crowdFactor(players: number): number {
  if (!(players > CROWD_FREE_PLAYERS)) return 1;
  const t = Math.min(1, (players - CROWD_FREE_PLAYERS) / (CROWD_FULL_PLAYERS - CROWD_FREE_PLAYERS));
  return 1 + t * (CROWD_MAX_FACTOR - 1);
}
