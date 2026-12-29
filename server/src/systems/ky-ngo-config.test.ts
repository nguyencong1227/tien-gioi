import { KY_NGO_EVENTS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { kyNgoRuntimeOf } from "./ky-ngo-config";

describe("cấu hình kỳ ngộ", () => {
  it("mặc định tắt; KY_NGO nối bảng dọc đường; DOAT_XA không kéo theo bảng đó", () => {
    expect(kyNgoRuntimeOf({})).toBeUndefined();
    expect(KY_NGO_EVENTS.length).toBeGreaterThan(0);
    expect(kyNgoRuntimeOf({ KY_NGO: "on" })).toMatchObject({ events: KY_NGO_EVENTS, stats: false });
    expect(kyNgoRuntimeOf({ DOAT_XA: "on" })).toMatchObject({ events: [], stats: true });
  });
});
