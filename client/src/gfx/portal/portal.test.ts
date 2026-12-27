import fs from "node:fs";
import path from "node:path";
import { MAPS, getMap } from "@tien-gioi/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error mô-đun vẽ .mjs không có khai báo kiểu
import { CONG } from "../../../scripts/vat-the/cong.mjs";
import { PORTAL_ART, PORTAL_ANCHOR, PORTAL_FRAME, portalFrames, portalPlace } from "./portal-art";
import { loadPortalSheet } from "./portal-sheet";

const ROOT = path.resolve(import.meta.dirname, "../../../..");
const ids = [...new Set(Object.values(PORTAL_ART))];

describe("cổng theo vùng: dữ liệu (#2941)", () => {
  it("mọi bản đồ có cổng đều có hình, đúng vùng ghi trên thẻ đã duyệt", () => {
    for (const m of MAPS)
      if (getMap(m.id)!.portals.length) expect(PORTAL_ART[m.id], m.id).toBeDefined();
    for (const [ma, v] of Object.entries(CONG as Record<string, { vung: string[] }>))
      for (const id of v.vung) expect(PORTAL_ART[id], id).toBe(ma.toLowerCase());
  });

  it("tệp trong game giống từng byte tờ đã duyệt, không thừa tệp", () => {
    const dir = path.join(ROOT, "client/public/assets/cong");
    expect(fs.readdirSync(dir).sort()).toEqual(ids.map((i) => `${i}.png`).sort());
    for (const id of ids) {
      const a = fs.readFileSync(path.join(dir, `${id}.png`));
      const b = fs.readFileSync(path.join(ROOT, "docs/art/tu-lam", id.toUpperCase(), "T.png"));
      expect(a.equals(b), id).toBe(true);
      expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([
        PORTAL_FRAME.w * PORTAL_FRAME.count,
        PORTAL_FRAME.h,
      ]);
    }
  });

  it("chỗ đặt: trọn trong bản đồ, người trong vùng kích hoạt luôn vẽ trước cổng", () => {
    for (const m of MAPS) {
      const g = getMap(m.id)!;
      for (const p of g.portals) {
        const at = portalPlace(p);
        expect(at.y - PORTAL_ANCHOR.y, p.id).toBeGreaterThanOrEqual(0);
        expect(at.labelY + 10, p.id).toBeLessThan(g.worldH);
        expect(at.labelY, p.id).toBeGreaterThan(at.y);
        // người đứng ở điểm cao nhất của vùng kích hoạt có độ sâu = y của mình
        expect(at.depth, p.id).toBeLessThanOrEqual(p.y - p.r);
        expect(at.depth, p.id).toBeGreaterThan(0); // vẫn trên mọi lớp nền (độ sâu âm)
      }
    }
  });

  it("bậc Thấp nửa số khung, xoáy vẫn quay cùng tốc độ", () => {
    const [a, b] = [portalFrames(false), portalFrames(true)];
    expect(a.count).toBe(PORTAL_FRAME.count);
    expect(b.count).toBe(PORTAL_FRAME.count / 2);
    expect(b.count * b.ms).toBe(a.count * a.ms);
  });
});

describe("cổng theo vùng: nạp tờ hình", () => {
  const { w, h, count } = PORTAL_FRAME;
  function scene(co: string[] = []) {
    const tex = new Set(co);
    const draw = vi.fn();
    const add = vi.fn();
    const anim = vi.fn();
    const size = vi.fn();
    return {
      draw,
      add,
      anim,
      size,
      tex,
      s: {
        textures: {
          exists: (k: string) => tex.has(k),
          getTextureKeys: () => [...tex],
          remove: (k: string) => tex.delete(k),
          createCanvas: (k: string, cw: number, ch: number) => {
            tex.add(k);
            size(cw, ch);
            return { context: { drawImage: draw }, add, refresh: () => {} };
          },
        },
        anims: { create: anim, remove: vi.fn() },
      } as never,
    };
  }
  const image = (width: number, height: number, ok = true) =>
    vi.stubGlobal(
      "Image",
      class {
        src = "";
        width = width;
        height = height;
        decode = () => (ok ? Promise.resolve() : Promise.reject(new Error("mạng")));
      },
    );
  afterEach(() => vi.unstubAllGlobals());

  it("bậc Thấp chỉ giữ khung chẵn trong bộ nhớ hình", async () => {
    image(w * count, h);
    const t = scene();
    expect(await loadPortalSheet(t.s, "lac_ha", true, () => true)).toBe("cong:vt-01:thap");
    expect(t.size).toHaveBeenCalledWith(w * 4, h);
    expect(t.draw.mock.calls.map((c) => c[1])).toEqual([0, 2 * w, 4 * w, 6 * w]);
    expect(t.add).toHaveBeenCalledTimes(4);
    expect(t.anim.mock.calls[0]![0]).toMatchObject({ key: "cong:vt-01:thap", repeat: -1 });
  });

  it("đổi vùng thì gỡ tờ cũ, không đụng texture khác; cùng vùng thì dùng lại", async () => {
    image(w * count, h);
    const t = scene(["cong:vt-01", "portal"]);
    expect(await loadPortalSheet(t.s, "trieu_khu", false, () => true)).toBe("cong:vt-01");
    expect(t.draw).not.toHaveBeenCalled();
    expect(await loadPortalSheet(t.s, "kiem_trach", false, () => true)).toBe("cong:vt-06");
    expect([...t.tex].sort()).toEqual(["cong:vt-06", "portal"]);
  });

  it("đã đổi bản đồ, tệp sai cỡ, hay bản đồ không có hình: trả null và không tạo texture", async () => {
    image(w * count, h);
    const t = scene();
    expect(await loadPortalSheet(t.s, "lac_ha", false, () => false)).toBeNull();
    expect(await loadPortalSheet(t.s, "constructor", false, () => true)).toBeNull();
    image(10, 10);
    expect(await loadPortalSheet(t.s, "lac_ha", false, () => true)).toBeNull();
    expect(t.tex.size).toBe(0);
    image(1, 1, false);
    await expect(loadPortalSheet(t.s, "lac_ha", false, () => true)).rejects.toThrow("mạng");
  });
});
