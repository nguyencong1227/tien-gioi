// Móc không import gì: `gm-prepare.ts` được nhiều hệ thống gọi nên không import thẳng `party.ts` (vòng import qua `hub.ts`).
import type { World } from "../world";

export const gmHooks: { leaveParty?: (w: World, sid: string) => void } = {};
