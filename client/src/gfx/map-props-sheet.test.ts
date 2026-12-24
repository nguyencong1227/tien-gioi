import fs from "node:fs";
import { getMap } from "@tien-gioi/shared";
import { HAN_MAI_LU_ID } from "@tien-gioi/shared/src/han-mai-lu";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs của công cụ dựng hình, không có kiểu
import { run, TO_VAT, toVat } from "../../scripts/canh-quan/dung-vat.mjs";
import { DRESS_FRAMES } from "./hidden-dressing";
import { frameInsideImage } from "./scenery/scenery-sprite";
import { planMapProps, propPackPaths, propSheetFromJson } from "./map-props";

const packs = new URL("../../public/packs/", import.meta.url);

describe("Tờ vật đặt tay trong gói bản đồ (#2663)", () => {
  it("tệp trong gói trùng bản vẽ lại", () => expect(run({ check: true })).toEqual([]));

  const doc = (id: string) => {
    const { sheet } = toVat(TO_VAT[id]) as { sheet: { w: number; h: number } };
    const json = JSON.parse(fs.readFileSync(new URL(propPackPaths(id)!.json, packs), "utf8"));
    return { anh: { width: sheet.w, height: sheet.h }, to: propSheetFromJson(json) };
  };

  it.each(Object.keys(TO_VAT))("%s: mọi vật đặt trên bản đồ có hình, khung gọn trong ảnh", (id) => {
    const { anh, to } = doc(id);
    const { props } = getMap(id)!;
    expect(props.length).toBeGreaterThan(0);
    const ve = new Set(planMapProps(props, to, anh).map((s) => s.name));
    for (const p of props) expect(ve).toContain(`prop:${p.kind}`);
    expect(ve.has("prop:da_khe:ground")).toBe(id === "han_van");
  });

  it("Hàn Mai Lư: đủ khung cho cảnh xếp, bảng số khung khớp bản vẽ", () => {
    const { anh, to } = doc(HAN_MAI_LU_ID);
    expect(Object.fromEntries([...to.frames].map(([k, v]) => [k, v.length]))).toEqual(DRESS_FRAMES);
    for (const r of [...to.frames.values()].flat())
      expect(frameInsideImage(r, anh.width, anh.height)).toBe(true);
  });
});
