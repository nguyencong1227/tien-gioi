import { describe, expect, it } from "vitest";
import {
  applyTranDelta,
  parseTranDeltaMsg,
  parseTranPhapRequest,
  parseTranZonesMsg,
  TRAN_DURATION_S_MAX,
  TRAN_ZONES_MAX,
  TRAN_PCT_MAX,
  TRAN_PORTAL_PX,
  TRAN_RADIUS_PX,
  tranBonus,
  tranPhapViolations,
  tranPlaceDenied,
  type TranPhapDef,
  type TranPhapZone,
  type TranPlaceCtx,
} from "./tran-phap";

const def = (id: string, pct: number, loai: TranPhapDef["loai"] = "ho_tran"): TranPhapDef => ({
  id,
  name: id,
  desc: "x",
  itemId: `ban_${id}`,
  loai,
  durationS: 120,
  pct,
});
const zone = (defId: string, owner = "a", x = 0): TranPhapZone => ({
  defId,
  owner,
  x,
  y: 0,
  until: 1000,
});

describe("trận pháp", () => {
  const table = [def("nho", 4), def("lon", 8), def("qua", 99), def("linh", 5, "tu_linh")];
  const bonus = (zones: TranPhapZone[], now = 0, allied = (_: string) => true) =>
    tranBonus(zones, table, "ho_tran", 0, 0, now, allied);

  it("lấy trận mạnh nhất, không cộng dồn, không vượt trần", () => {
    expect(bonus([zone("lon"), zone("nho", "b")])).toBe(8);
    expect(bonus([zone("qua")])).toBe(TRAN_PCT_MAX.ho_tran);
    expect(bonus([zone("linh")])).toBe(0);
  });

  it("hết hạn, ngoài vùng hoặc không phải người nhà thì không hưởng", () => {
    expect(bonus([zone("lon")], 1000)).toBe(0);
    expect(bonus([zone("lon", "a", TRAN_RADIUS_PX + 1)])).toBe(0);
    expect(bonus([zone("lon", "a", TRAN_RADIUS_PX)])).toBe(8);
    expect(bonus([zone("lon", "b")], 0, (o) => o === "a")).toBe(0);
  });

  it("nơi cấm đặt", () => {
    const ok: TranPlaceCtx = {
      x: 0,
      y: 0,
      inTown: false,
      openWorld: true,
      duel: false,
      portals: [{ x: TRAN_PORTAL_PX, y: 0 }],
    };
    expect(tranPlaceDenied(ok)).toBeNull();
    for (const patch of [
      { inTown: true },
      { openWorld: false },
      { duel: true },
      { portals: [{ x: TRAN_PORTAL_PX - 1, y: 0 }] },
    ])
      expect(tranPlaceDenied({ ...ok, ...patch })).not.toBeNull();
  });

  it("bảng hỏng bị bắt, ý định lạ bị bỏ", () => {
    const items = ["ban_nho"];
    expect(tranPhapViolations([def("nho", 4)], items)).toEqual([]);
    const bad = { ...def("nho", 4), pct: 11, durationS: 30, desc: " " };
    expect(tranPhapViolations([def("nho", 4), bad], items)).toHaveLength(5);
    expect(
      tranPhapViolations([{ ...def("nho", 4), loai: "constructor" as never }], []),
    ).toHaveLength(2);
    expect(parseTranPhapRequest({ op: "remove" })).toEqual({ op: "remove" });
    expect(parseTranPhapRequest({ op: "place" })).toBeNull();
    expect(parseTranPhapRequest("place")).toBeNull();
  });
});

describe("tin ảnh chụp vùng trận", () => {
  const ok = { loai: "ho_tran", owner: "a", x: 10, y: 20, ms: 5000 };

  it("tin sai dạng thì null, mảng rỗng vẫn hợp lệ", () => {
    expect(parseTranZonesMsg(null)).toBeNull();
    expect(parseTranZonesMsg({ zones: 1 })).toBeNull();
    expect(parseTranZonesMsg({ zones: [] })).toEqual({ zones: [] });
  });

  it("bỏ mục hỏng, giữ mục tốt", () => {
    const bad = [
      null,
      { ...ok, loai: "constructor" },
      { ...ok, owner: 3 },
      { ...ok, x: Infinity },
      { ...ok, y: "1" },
      { ...ok, ms: 0 },
      { ...ok, ms: NaN },
    ];
    expect(parseTranZonesMsg({ zones: [...bad, ok] })).toEqual({ zones: [ok] });
  });

  it("kẹp thời gian còn lại và số trận", () => {
    const msg = parseTranZonesMsg({ zones: Array(TRAN_ZONES_MAX + 5).fill({ ...ok, ms: 1e12 }) });
    expect(msg?.zones).toHaveLength(TRAN_ZONES_MAX);
    expect(msg?.zones[0].ms).toBe(TRAN_DURATION_S_MAX * 1000);
  });
});

describe("tin thay đổi trận pháp", () => {
  const z = (owner: string, x = 1) => ({ loai: "ho_tran" as const, owner, x, y: 2, ms: 1000 });

  it("làm sạch: thiếu cả hai mảng thì null, mục hỏng bị bỏ", () => {
    expect(parseTranDeltaMsg(null)).toBeNull();
    expect(parseTranDeltaMsg({ zones: [] })).toBeNull();
    expect(parseTranDeltaMsg({ add: [z("a"), { ...z("b"), ms: 0 }] })).toEqual({
      add: [z("a")],
      remove: [],
    });
    expect(parseTranDeltaMsg({ remove: ["a", 3, null] })).toEqual({ add: [], remove: ["a"] });
  });

  it("áp thay đổi: bỏ theo chủ, đặt lại thay trận cũ, giữ trận khác", () => {
    const cur = [z("a"), z("b")];
    expect(applyTranDelta(cur, { add: [], remove: ["a"] })).toEqual([z("b")]);
    expect(applyTranDelta(cur, { add: [z("a", 9)], remove: [] })).toEqual([z("b"), z("a", 9)]);
    expect(applyTranDelta(cur, { add: [z("c")], remove: ["x"] })).toEqual([...cur, z("c")]);
    expect(cur).toHaveLength(2);
  });

  it("quá trần thì bỏ trận cũ nhất, giữ trận mới", () => {
    const full = Array.from({ length: TRAN_ZONES_MAX }, (_, i) => z(`p${i}`));
    const out = applyTranDelta(full, { add: [z("moi")], remove: [] });
    expect(out).toHaveLength(TRAN_ZONES_MAX);
    expect(out.at(-1)).toEqual(z("moi"));
    expect(out[0]!.owner).toBe("p1");
  });
});
