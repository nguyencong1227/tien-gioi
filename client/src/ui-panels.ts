/**
 * Cửa vào CHUNK UI NẠP LƯỜI `ui-panels-<băm>.js` (#1702 P2). Mỗi bảng tách khỏi `ui.ts` là một module ở `client/src/panels/`, đưa vào đây bằng MỘT dòng `export * as`.
 * Chỉ `panels-loader.ts` được `import()` tệp này (và chỉ động); xem quy tắc ở đó. Tên tệp quyết định tên chunk (`LAZY_UI_CHUNK_RE` của `check:budget`): ĐỪNG đổi tên.
 */
export * as keysPanel from "./panels/keys-modal";
export * as limbo from "./panels/limbo";
export * as finalChoice from "./panels/final-choice";
export * as towerGate from "./panels/tower-gate";
export * as wardrobe from "./panels/wardrobe-modal";
export * as salon from "./panels/salon-modal";
export * as cosShop from "./panels/cosshop-modal";
export * as shopForge from "./panels/shop-forge-modal";
export * as social from "./panels/social-modal";
export * as ambush from "./panels/ambush-modal";
export * as lookPick from "./panels/look-pick-panel";
export * as skills from "./panels/skills-modal";
export * as char from "./panels/char-modal";
export * as panelTabs from "./panels/panel-tabs";
