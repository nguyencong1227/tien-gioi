import { DOAT_XA_EVENTS, KY_NGO_EVENTS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { kyNgoRuntimeOf } from "./ky-ngo-config";

describe("cấu hình kỳ ngộ", () => {
  it("mặc định tắt; KY_NGO nối bảng dọc đường; DOAT_XA nối bảng đoạt xá; id không trùng", () => {
    expect(kyNgoRuntimeOf({})).toBeUndefined();
    expect(KY_NGO_EVENTS.length).toBeGreaterThan(0);
    expect(kyNgoRuntimeOf({ KY_NGO: "on" })).toMatchObject({ events: KY_NGO_EVENTS, stats: false });
    expect(DOAT_XA_EVENTS.length).toBeGreaterThan(0);
    expect(kyNgoRuntimeOf({ DOAT_XA: "on" })!.events).toEqual(DOAT_XA_EVENTS);
    const ca = kyNgoRuntimeOf({ KY_NGO: "on", DOAT_XA: "on" })!.events.map((e) => e.id);
    expect(ca).toHaveLength(KY_NGO_EVENTS.length + DOAT_XA_EVENTS.length);
    expect(new Set(ca).size).toBe(ca.length);
  });
});
