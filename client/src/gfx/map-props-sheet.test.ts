import fs from "node:fs";
import { PROP_KINDS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs của công cụ dựng hình, không có kiểu
import { run, TO_VAT, toVat } from "../../scripts/canh-quan/dung-vat.mjs";
import { planMapProps, propPackPaths, propSheetFromJson } from "./map-props";

const packs = new URL("../../public/packs/", import.meta.url);

describe("Tờ vật đặt tay trong gói bản đồ (#2663)", () => {
  it("tệp trong gói trùng bản vẽ lại", () => expect(run({ check: true })).toEqual([]));

  it.each(Object.keys(TO_VAT))("%s: đủ hình cho mọi loại, khung nằm gọn trong ảnh", (id) => {
    const { sheet } = toVat(TO_VAT[id]) as { sheet: { w: number; h: number } };
    const json = JSON.parse(fs.readFileSync(new URL(propPackPaths(id)!.json, packs), "utf8"));
    const props = (Object.keys(PROP_KINDS) as (keyof typeof PROP_KINDS)[]).map((kind) => ({
      id: kind,
      kind,
      x: 500,
      y: 500,
    }));
    const ve = planMapProps(props, propSheetFromJson(json), { width: sheet.w, height: sheet.h });
    expect(ve.map((s) => s.name).sort()).toEqual(
      [...props.map((p) => `prop:${p.kind}`), "prop:da_khe:ground"].sort(),
    );
    expect(ve.filter((s) => !s.standing).map((s) => s.name)).toEqual([
      "prop:da_khe:ground",
      "prop:tran_do",
    ]);
  });
});
