// Khung xem thử chọn gói hình như trong game (mục 122): đủ tờ thì bản 2, thiếu thì bản 1; mạng chậm / lỗi vẫn có hình.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { defaultLook } from "@tien-gioi/shared";
import { previewSpec } from "../../look-preview";
import { AVATAR_ART_L0, type AvatarLookSpec } from "./look-assets";
import { PreviewSource, V2_WAIT_MS } from "./preview-source";
import type { LookAssets } from "./row-cache";
import type { V2Bundle } from "./v2-load";
import { parseV2Manifest } from "./v2-pack";

const RAW = JSON.parse(
  fs.readFileSync(
    fileURLToPath(new URL("../../../public/assets/avatar-v2/40x52/manifest.json", import.meta.url)),
    "utf-8",
  ),
) as { mon: Record<string, string[]> };

class FakeStore {
  registered: AvatarLookSpec[] = [];
  ready = false;
  doi = "";
  constructor(readonly ten: string) {}
  register(s: AvatarLookSpec): string {
    this.registered.push(s);
    return `${this.ten}${s.look.hair}`;
  }
  latest(k: string): string {
    return this.doi && !k.endsWith(this.doi) ? k + this.doi : k;
  }
  assets(k: string): LookAssets | null {
    return this.ready && k.startsWith(this.ten)
      ? ({ tu: this.ten } as unknown as LookAssets)
      : null;
  }
}

function make(raw: unknown = RAW) {
  const v1 = new FakeStore("mot");
  const v2 = new FakeStore("hai");
  let now = 0;
  let loads = 0;
  let xong: (b: V2Bundle | null) => void = () => undefined;
  const src = new PreviewSource({
    v1,
    manifest: AVATAR_ART_L0,
    loadV2: () => (loads++, new Promise((r) => (xong = r))),
    now: () => now,
  });
  const pack = parseV2Manifest(raw, AVATAR_ART_L0)!;
  return {
    src,
    v1,
    v2,
    loads: () => loads,
    advance: (ms: number) => (now += ms),
    ve: async (ok = true) => {
      xong(ok ? { pack, store: v2 as unknown as V2Bundle["store"] } : null);
      await Promise.resolve();
      await Promise.resolve();
    },
  };
}
const spec = (hair = 1) => previewSpec("nam", { ...defaultLook("nam"), hair });
const tu = (a: LookAssets | null) => (a as unknown as { tu: string } | null)?.tu ?? null;

describe("PreviewSource", () => {
  it("đủ tờ ở bản 2: dùng bản 2, KHÔNG tải bản 1; trong lúc chờ thì chưa có hình", async () => {
    const m = make();
    m.v1.ready = true;
    let k = m.src.register(spec());
    expect(m.src.assets(k)).toBeNull();
    await m.ve();
    k = m.src.latest(k);
    expect(m.src.assets(k)).toBeNull();
    m.v2.ready = true;
    k = m.src.latest(k);
    expect(tu(m.src.assets(k))).toBe("hai");
    expect(m.src.latest(k), "khoá đứng yên khi không có gì đổi").toBe(k);
    expect(m.v1.registered).toHaveLength(0);
    expect(m.v2.registered).toHaveLength(1);
  });

  it("bản 2 chậm: quá `V2_WAIT_MS` thì hiện tạm bản 1, có hình bản 2 thì ĐỔI KHOÁ để bản xem thử vẽ lại", async () => {
    const m = make();
    m.v1.ready = true;
    let k = m.src.register(spec());
    m.advance(V2_WAIT_MS - 1);
    k = m.src.latest(k);
    expect(m.src.assets(k)).toBeNull();
    m.advance(1);
    k = m.src.latest(k);
    expect(tu(m.src.assets(k))).toBe("mot");
    expect(
      m.src.register(spec()),
      "chọn lại đúng ngoại hình đang hiện: không về trống để chờ",
    ).toBe(k);
    await m.ve();
    m.v2.ready = true;
    const k2 = m.src.latest(k);
    expect(k2).not.toBe(k);
    expect(tu(m.src.assets(k2))).toBe("hai");
  });

  it("bản 2 tải lỗi: về bản 1 ngay, không chờ; lần chọn sau thử tải lại", async () => {
    const m = make();
    m.v1.ready = true;
    const k = m.src.register(spec());
    await m.ve(false);
    expect(tu(m.src.assets(m.src.latest(k)))).toBe("mot");
    expect(m.loads()).toBe(1);
    m.src.register(spec(2));
    expect(m.loads()).toBe(2);
  });

  it("ngoại hình thiếu tờ ở bản 2: bản 1 ngay, không đăng ký ở kho bản 2", async () => {
    const m = make({ ...RAW, mon: { ...RAW.mon, hair: ["1"] } });
    m.v1.ready = true;
    const k = m.src.register(spec(2));
    await m.ve();
    m.v2.ready = true;
    expect(tu(m.src.assets(m.src.latest(k)))).toBe("mot");
    expect(m.v2.registered).toHaveLength(0);
  });

  it("đổi qua lại giữa hai ngoại hình: mỗi cái ra đúng hình của mình; kho bản 2 đổi khoá (tờ lỗi nay tải được) thì theo khoá mới", async () => {
    const m = make();
    const a = m.src.register(spec(1));
    await m.ve();
    m.v2.ready = true;
    const ka = m.src.latest(a);
    const kb = m.src.register(spec(2));
    expect([ka, kb]).toEqual(["v2:hai1", "v2:hai2"]);
    expect(m.src.register(spec(1))).toBe(ka);
    m.v2.doi = "#";
    expect(m.src.latest(ka)).toBe("v2:hai1#");
    expect(m.src.latest("v2:hai1#")).toBe("v2:hai1#");
  });
});
