// Vùng ẩn (#2663): không lộ vị trí qua giao diện.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_MAP_ID, registerHiddenMap, type MapDef } from "@tien-gioi/shared";
import { HIDDEN_PLACE_ID, HIDDEN_PLACE_LABEL, hidesMap } from "./hidden-place";
import { mapLabelOf } from "./sect";

const read = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8");

describe("vùng ẩn ở client", () => {
  it("chỉ bản đồ `hidden` mới ẩn bản đồ", () => {
    const def: MapDef = {
      id: "an_client",
      kind: "hidden",
      name: "Vùng Thử",
      seed: 7,
      w: 32,
      h: 32,
      town: { cx: 16, cy: 16, r: 4 },
      monsterCap: {},
    };
    const off = registerHiddenMap(def);
    try {
      expect(hidesMap(def.id)).toBe(true);
      expect(hidesMap(DEFAULT_MAP_ID)).toBe(false);
      expect(hidesMap("khong_co")).toBe(false);
    } finally {
      off();
    }
  });

  it("người ở vùng ẩn hiện 'Nơi không rõ' (đội, tông môn dùng chung mapLabelOf)", () => {
    expect(mapLabelOf(HIDDEN_PLACE_ID)).toBe(HIDDEN_PLACE_LABEL);
    expect(mapLabelOf("khong_co")).not.toBe(HIDDEN_PLACE_LABEL);
  });

  it("mã `?` khớp máy chủ", () => {
    expect(read("../../server/src/systems/hidden-zone.ts")).toContain(
      `HIDDEN_PLACE_ID = "${HIDDEN_PLACE_ID}"`,
    );
  });

  // Vitest chạy môi trường node (không DOM): kiểm dòng nối trong `ui.ts` và CSS
  it("ui.ts nối cờ vào bản đồ nhỏ và bản đồ lớn", () => {
    const ui = read("./ui.ts");
    expect(ui).toContain("mapHidden = hidesMap(mapId);");
    expect(ui).toContain('document.body.classList.toggle("in-hidden", mapHidden);');
    expect(ui).toContain("return minimapVisible && !mapHidden;");
    expect(ui).toContain("if (mapHidden && (force ?? !mapModalOpen)) {");
    expect(ui).toContain("if (mapHidden && mapModalOpen) this.toggleMapModal(false);");
    expect(read("./style.css")).toMatch(/body\.in-hidden #minimap \{\s*display: none;/);
  });
});
