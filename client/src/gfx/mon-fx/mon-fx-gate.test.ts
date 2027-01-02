// Cổng tải lười của hình đòn quái (#3779): chưa có chunk thì vẽ bằng nét, có rồi thì xin đủ loài đang chờ, và không ai kéo bảng loài về gói cảnh.
import { describe, expect, it, vi } from "vitest";
import { MONSTERS } from "@tien-gioi/shared";
import { MonFx, type Striker } from "./mon-fx-gate";
import { MonFxPack } from "./mon-fx-pack";
import { chargeMain, chargeHitShift, meleePart, meleeShift, partsOfKind } from "./mon-fx-art";

const het = () => new Promise((r) => setTimeout(r, 0));
const BOSS = MONSTERS.find((m) => m.boss)!.id;

describe("MonFx: cổng", () => {
  function gia(load?: () => Promise<unknown>) {
    const goi: string[] = [];
    class Pack {
      want = (k: string) => goi.push(k);
      bolt = () => ({ fly: "a" });
      strike = () => true;
      hitAt = () => goi.push("hit");
      update = () => goi.push("update");
      clear = () => goi.push("clear");
      release = () => goi.push("release");
    }
    const st = { active: true };
    const nap = vi.fn(load ?? (() => Promise.resolve({ MonFxPack: Pack })));
    const scene = { sys: { isActive: () => st.active } };
    const m = new MonFx(scene as never, { low: () => false, reduced: () => false }, nap as never);
    return { m, nap, goi, st };
  }
  const E = { monKind: "lang", root: { x: 0, y: 0 } } as Striker;

  it("chưa tải: báo không có hình; tải đúng một lần, xong thì xin mọi loài đã thấy rồi chuyển tiếp mọi lệnh", async () => {
    const { m, nap, goi } = gia();
    for (const k of ["lang", "ho", "lang"]) m.want(k);
    expect([m.strike(E, 0, 0, 0, 0), m.bolt("lang", "hoa")]).toEqual([false, null]);
    m.hitAt(0, 0, 0);
    m.update(0);
    m.clear();
    expect(goi).toEqual([]);
    await het();
    expect(goi).toEqual(["lang", "ho"]);
    m.want("ngan_ho");
    expect([m.strike(E, 0, 0, 0, 0), m.strike(undefined, 0, 0, 0, 0)]).toEqual([true, false]);
    expect(m.bolt("lang", "hoa")).toEqual({ fly: "a" });
    m.hitAt(0, 0, 0);
    m.update(0);
    m.clear();
    m.release();
    expect(goi.slice(2)).toEqual(["ngan_ho", "hit", "update", "clear", "release"]);
    expect(nap).toHaveBeenCalledTimes(1);
  });

  it("trùm, loài lạ không kéo chunk về; và đúng là trùm không có hình nào trong bảng", () => {
    const { m, nap } = gia();
    for (const k of [BOSS, "khong_co", "constructor"]) m.want(k);
    expect(nap).not.toHaveBeenCalled();
    for (const b of MONSTERS.filter((x) => x.boss)) expect(partsOfKind(b.id), b.id).toEqual([]);
  });

  it("đổi bản đồ lúc đang tải: không xin loài của bản đồ cũ; cảnh đã tắt thì bỏ", async () => {
    const a = gia();
    a.m.want("lang");
    a.m.release();
    a.m.want("ho");
    await het();
    expect([a.goi, a.nap.mock.calls.length]).toEqual([["ho"], 1]);
    const b = gia();
    b.m.want("lang");
    b.st.active = false;
    await het();
    expect(b.m.pack).toBeNull();
  });

  it("mất mạng: giữ vệt cũ, không thử lại mỗi con quái, đổi bản đồ mới thử lại", async () => {
    const { m, nap } = gia(() => Promise.reject(new Error("mạng")));
    m.want("lang");
    await het();
    m.want("ho");
    expect([nap.mock.calls.length, m.strike(E, 0, 0, 0, 0)]).toEqual([1, false]);
    m.release();
    m.want("ho");
    expect(nap).toHaveBeenCalledTimes(2);
  });
});

describe("MonFxPack: chọn hình cho một đòn", () => {
  function gia(co: (string | undefined)[], reduced = false) {
    const scene = { textures: { exists: (k: string) => co.includes(k) } };
    const p = new MonFxPack(scene as never, { low: () => false, reduced: () => reduced });
    const gan = vi.spyOn(p.melee, "play").mockImplementation(() => {});
    const lao = vi.spyOn(p.charge, "play").mockImplementation(() => {});
    const sprite = { texture: { key: "s" }, frame: { name: 1 }, scaleX: 1, scaleY: 1, originX: 0.5, originY: 1, flipX: true, y: -3 }; // prettier-ignore
    const e = (monKind: string) => ({ monKind, root: { x: 0, y: 0 }, sprite }) as never as Striker;
    return { p, gan, lao, e };
  }
  const [GAN, LAO] = [meleePart("ho")!.key, chargeMain("ho")!.key];

  it("nhảy xa đúng hướng thì vẽ đường lao từ chỗ hình đang đứng; đánh tại chỗ thì tờ đòn gần; chưa có tờ thì báo chưa có", () => {
    const { p, gan, lao, e } = gia([GAN, LAO]);
    const ho = e("ho");
    expect(p.strike(ho, 200, 0, 0, 5)).toBe(true);
    expect(lao.mock.calls[0]![4]).toBe(ho.root); // mảnh đi cùng thân cần chỗ con quái
    expect(lao.mock.calls[0]!.slice(0, 2)).toEqual(["ho", { x: 0, y: 0, angle: 0, len: 200 }]);
    expect(lao.mock.calls[0]![2]).toMatchObject({ key: "s", frame: 1, flipX: true, dy: -3 });
    expect(gan).not.toHaveBeenCalled();
    expect(p.strike(e("ho"), 5, 0, 0, 5)).toBe(true);
    expect(gan.mock.calls[0]!.slice(0, 6)).toEqual([GAN, 5, 0, 0, 5, meleeShift("ho")]);
    expect(gia([]).p.strike(e("ho"), 200, 0, 0, 5)).toBe(false);
    // loài tầm khác tờ: hình dời cho khớp tầm
    const lech = MONSTERS.find((m) => meleePart(m.id) && meleeShift(m.id) !== 0)!.id;
    const g = gia([meleePart(lech)!.key]);
    g.p.strike(g.e(lech), 5, 0, 0, 5);
    expect(g.gan.mock.calls[0]![5]).toBe(meleeShift(lech));
  });

  it("chưa có tờ lao hoặc giảm chuyển động: cú lao vẫn vẽ bằng tờ đòn gần", () => {
    for (const g of [gia([GAN]), gia([GAN, LAO], true)]) {
      expect(g.p.strike(g.e("ho"), 200, 0, 0, 5)).toBe(true);
      expect([g.lao.mock.calls.length, g.gan.mock.calls.length]).toEqual([0, 1]);
    }
  });

  it("người trúng cú lao: vẽ hình trúng theo hướng lao, dời về giữa người; không có cú lao thì thôi", () => {
    const { p, gan } = gia([GAN, LAO]);
    p.hitAt(9, 9, 5);
    expect(gan).not.toHaveBeenCalled();
    vi.spyOn(p.charge, "hit").mockReturnValue({ kind: "ho", angle: 2 });
    p.hitAt(9, 8, 5);
    expect(gan.mock.calls[0]!.slice(0, 6)).toEqual([GAN, 9, 8, 2, 5, chargeHitShift("ho")]);
  });

  it("chạy và dọn cả hai lớp", () => {
    const { p } = gia([]);
    const goi = [p.melee, p.charge].flatMap((l) => [vi.spyOn(l, "update"), vi.spyOn(l, "clear")]);
    p.update(7);
    p.clear();
    for (const g of goi) expect(g).toHaveBeenCalledTimes(1);
  });
});

it("gói cảnh không nhập tĩnh phần nặng: ngoài thư mục này chỉ được nhập `frames` và `mon-fx-gate`; cổng chỉ nhập kiểu", () => {
  const tep = import.meta.glob<string>(["../../**/*.ts", "!../../**/*.test.ts"], {
    query: "?raw",
    import: "default",
    eager: true,
  });
  const NANG = /^import (?!type )[^;]*?from "[^"]*\/(mon-fx-art|mon-fx-store|mon-fx-pack|charge-art|charge-layer|melee-layer)";/gms; // prettier-ignore
  const TRONG =
    /^\.\/(mon-fx-art|mon-fx-store|mon-fx-pack|charge-art|charge-layer|melee-layer)\.ts$/;
  expect(Object.keys(tep).length).toBeGreaterThan(200);
  const pham = Object.entries(tep).filter(([f, s]) => !TRONG.test(f) && s.match(NANG));
  expect(pham.map(([f]) => f)).toEqual([]);
  // mẫu bắt được thật
  expect(tep["./mon-fx-pack.ts"]!.match(NANG)).not.toBeNull();
});
