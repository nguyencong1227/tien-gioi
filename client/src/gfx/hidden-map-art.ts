/** Vùng ẩn (`kind: "hidden"`, docs/THIET_KE_VUNG_AN.md) không có gói hình riêng: mượn ô nền, cảnh quan, tờ vật và kiểu thị giác của vùng này. */
const HIDDEN_MAP_ART: Readonly<Record<string, string>> = { han_mai_lu: "han_van" };

export const hiddenMapArt = (mapId: string): string | undefined =>
  Object.hasOwn(HIDDEN_MAP_ART, mapId) ? HIDDEN_MAP_ART[mapId] : undefined;
