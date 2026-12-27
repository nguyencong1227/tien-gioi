// Phần thuần của dấu hiệu trạng thái TR-01..07 trong game (#2987): manifest, khung, phóng, chia hình / chấm, và khớp với bảng nguồn `hieu-ung/tr.mjs` + gói thật.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { AMP_ELEMENTS, STATUS_BIT, type StatusId } from "@tien-gioi/shared";
import { PIP_STYLE } from "../../monster-status";
import {
  TR_BEHIND,
  TR_DRAW_ORDER,
  TR_SHEETS,
  TR_STORE_CAP_BY_TIER,
  isTrId,
  parseTrManifest,
  splitStatuses,
  trFrameOf,
  trScaleFor,
  trSheetUrl,
  trStillFrame,
} from "./tr-store";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const ent = (over: Record<string, unknown> = {}) => ({
  ma: "TR-01",
  w: 56,
  h: 44,
  frames: 8,
  shape: "dau",
  element: "burn",
  neo: [28, 22],
  pha: { lap: [0, 7] },
  ms: 100,
  ...over,
});

describe("parseTrManifest", () => {
  it("nhận mục đúng (id có hình, ms hợp lệ, vòng lặp trọn tờ); trả cả `ms` và dữ liệu HuSheetInfo", () => {
    const m = parseTrManifest({ version: 1, sheets: { burn: ent() } })!;
    expect(m.sheets.burn).toMatchObject({ ma: "TR-01", w: 56, h: 44, frames: 8, ms: 100 });
  });

  it("BỎ mục sai: id lạ, thiếu / ngoài khoảng / lẻ `ms`, `pha.lap` không phủ hết khung, thiếu `pha`; mục khác vẫn nhận", () => {
    const m = parseTrManifest({
      version: 1,
      sheets: {
        burn: ent(),
        poison: ent({ ms: undefined }),
        bleed: ent({ ms: 10 }),
        chill: ent({ ms: 5000 }),
        sunder: ent({ ms: 99.5 }),
        stun: ent({ pha: { lap: [0, 6] } }),
        weaken: ent({ pha: undefined }),
        constructor: ent(),
        khong_co: ent(),
      },
    })!;
    expect(Object.keys(m.sheets)).toEqual(["burn"]);
  });

  it("tờ chín hệ: `pha.lap` phải phủ đúng một phần chín tờ (tờ dài hơn 16 khung vẫn nhận)", () => {
    const doc = (frames: number, lap: [number, number], id = "amp") =>
      parseTrManifest({ version: 1, sheets: { [id]: ent({ frames, pha: { lap } }) } })!.sheets;
    expect(doc(54, [0, 5]).amp?.frames).toBe(54);
    expect(doc(36, [0, 3], "mark").mark?.frames).toBe(36);
    expect(doc(54, [0, 53]).amp).toBeUndefined();
    expect(doc(8, [0, 7]).amp).toBeUndefined();
    expect(doc(54, [0, 5], "burn").burn).toBeUndefined();
  });

  it("không phải đối tượng / sai phiên bản / thiếu sheets: undefined, không ném", () => {
    for (const bad of [null, 3, "x", [], {}, { version: 2, sheets: {} }, { version: 1 }])
      expect(parseTrManifest(bad), JSON.stringify(bad)).toBeUndefined();
  });
});

describe("khung, phóng, chia", () => {
  const info = { frames: 8, ms: 100 };
  it("trFrameOf lặp liên tục theo ms; thời gian âm / NaN / vô hạn không ném và ra khung hợp lệ", () => {
    expect(trFrameOf(info, 0)).toBe(0);
    expect(trFrameOf(info, 99)).toBe(0);
    expect(trFrameOf(info, 100)).toBe(1);
    expect(trFrameOf(info, 800)).toBe(0);
    expect(trFrameOf(info, 1234)).toBe(4);
    for (const t of [-1, -250, NaN, Infinity, -Infinity]) {
      const f = trFrameOf(info, t);
      expect(Number.isInteger(f) && f >= 0 && f < 8, String(t)).toBe(true);
    }
    expect(trStillFrame({ frames: 8 })).toBe(4);
    expect(trStillFrame({ frames: 4 })).toBe(2);
  });

  it("trScaleFor: quái nhỏ giữ 1, lớn phóng theo bước 0,5 tới trần 2,5; rác -> 1", () => {
    expect(trScaleFor(10)).toBe(1);
    expect(trScaleFor(16)).toBe(1);
    expect(trScaleFor(26)).toBe(1.5);
    expect(trScaleFor(34)).toBe(2);
    expect(trScaleFor(38)).toBe(2);
    expect(trScaleFor(160)).toBe(2.5);
    for (const r of [0, -5, NaN, Infinity, -Infinity]) expect(trScaleFor(r), String(r)).toBe(1);
  });

  it("splitStatuses: hình chỉ cho trạng thái ĐÃ nạp, theo thứ tự vẽ dưới -> trên; phần còn lại giữ chấm theo thứ tự đưa vào; trùng / id lạ bị bỏ", () => {
    const ids = ["stun", "burn", "chill", "burn", "khong_co" as StatusId, "poison"] as StatusId[];
    const all = splitStatuses(ids, () => true);
    expect(all.overlays).toEqual(["chill", "burn", "poison", "stun"]);
    expect(all.pips).toEqual([]);
    const none = splitStatuses(ids, () => false);
    expect(none.overlays).toEqual([]);
    expect(none.pips).toEqual(["stun", "burn", "chill", "poison"]);
    const some = splitStatuses(ids, (id) => id === "burn" || id === "stun");
    expect(some.overlays).toEqual(["burn", "stun"]);
    expect(some.pips).toEqual(["chill", "poison"]);
    // trạng thái không có hình (vd dấu hệ, vẽ riêng ở hàng chấm) luôn ở phần chấm dù `isReady` đúng
    expect(splitStatuses(["mark_hoa" as StatusId], () => true)).toEqual({
      overlays: [],
      pips: ["mark_hoa"],
    });
  });

  it("trSheetUrl chỉ cho id có hình, không ghép đường dẫn từ chuỗi tuỳ ý", () => {
    expect(trSheetUrl("burn")).toBe("/assets/fx-tr/burn.png");
    for (const bad of ["", "../burn", "burn/../x", "constructor", "BURN", "khong_co", "burn.png"])
      expect(trSheetUrl(bad), bad).toBeUndefined();
    expect(isTrId("stun")).toBe(true);
    expect(isTrId(6)).toBe(false);
  });
});

describe("khớp nguồn", () => {
  it("TR_DRAW_ORDER == thứ tự vẽ `THU_TU` của `hieu-ung/tr.mjs` lọc theo mã đã đóng gói, và trạng thái có bit công khai thì có chấm cũ để lùi về; hình sau lưng và thứ tự chín hệ khớp bảng nguồn", async () => {
    const tr = (await import(
      fileURLToPath(new URL("../../../scripts/hieu-ung/tr.mjs", import.meta.url))
    )) as {
      TR: Record<string, { trang_thai: string; lop?: string }>;
      THU_TU: string[];
    };
    const pack = (await import(
      fileURLToPath(new URL("../../../scripts/tr-dong-goi.mjs", import.meta.url))
    )) as { TR_DA_DUYET: string[] };
    const want = tr.THU_TU.filter((ma) => pack.TR_DA_DUYET.includes(ma)).map(
      (ma) => tr.TR[ma]!.trang_thai,
    );
    expect([...TR_DRAW_ORDER]).toEqual(want);
    for (const id of Object.keys(STATUS_BIT) as StatusId[]) {
      expect(isTrId(id), `${id} có hình`).toBe(true);
      expect(PIP_STYLE[id], `${id} có chấm cũ để lùi về`).toBeDefined();
    }
    const sau = Object.values(tr.TR).filter((t) => t.lop === "sau");
    expect([...TR_BEHIND].sort()).toEqual(sau.map((t) => t.trang_thai).sort());
    const he = (await import(
      fileURLToPath(new URL("../../../scripts/hieu-ung/tr-co-loi.mjs", import.meta.url))
    )) as { DS_HE: string[] };
    expect(he.DS_HE).toEqual([...AMP_ELEMENTS]);
  });

  it("manifest trong game đọc được và đủ mọi tờ, cỡ ô 56 x 44 (dấu hệ 18 x 18), neo (28, 22) cho hình có hại và (28, 30) cho hình có lợi; `static.trFx` ở perf-budget.json khớp trần theo bậc", () => {
    const raw = JSON.parse(
      fs.readFileSync(repo("client/public/assets/fx-tr/manifest.json"), "utf8"),
    );
    const m = parseTrManifest(raw)!;
    expect(Object.keys(m.sheets).sort()).toEqual([...TR_SHEETS].sort());
    for (const id of TR_SHEETS) {
      const info = m.sheets[id]!;
      expect([info.w, info.h], id).toEqual(id === "mark" ? [18, 18] : [56, 44]);
      expect(info.neo, id).toEqual(id === "mark" ? [9, 9] : id in STATUS_BIT ? [28, 22] : [28, 30]);
    }
    expect(m.sheets.amp!.cat, "tờ phù phải có bảng cắt").toBeDefined();
    const cfg = JSON.parse(fs.readFileSync(repo("client/perf-budget.json"), "utf8")).static.trFx;
    expect(cfg.capByTier).toEqual(TR_STORE_CAP_BY_TIER);
  });
});
