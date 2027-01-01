// Đường lao của quái (mục 139): mã client xếp mảnh y hệt bản vẽ, chỉ hiện khi quái LAO thật, không rò ảnh.
import { describe, expect, it } from "vitest";
import { CHARGE_LEN } from "../../server/src/systems/charge";
import {
  CHARGE_MAX,
  CHARGE_MS,
  CHARGE_PIECE_MAX,
  CHARGE_PIECES,
  chargeGhosts,
  chargePath,
  chargePieces,
  LOW_PIECES,
} from "../src/gfx/mon-fx/charge-art";
import { CHARGE_LIVE_MAX, ChargeLayer, type GhostOf } from "../src/gfx/mon-fx/charge-layer";
import { LAO_MANH, LAO_THAP, xepLao } from "./vat-the/don-quai-2.mjs";

describe("đường lao: khớp bản vẽ và máy chủ", () => {
  it("bảng mảnh, bậc Thấp, quãng lao và chỗ đặt từng mảnh giống hệt `xepLao`", () => {
    expect(CHARGE_MAX).toBe(CHARGE_LEN);
    expect(LOW_PIECES).toEqual(LAO_THAP);
    for (const [id, m] of Object.entries(LAO_MANH as Record<string, any>))
      expect(CHARGE_PIECES[id as keyof typeof CHARGE_PIECES], id).toEqual({
        w: m.w,
        h: m.h,
        ax: m.neo[0],
        ay: m.neo[1],
        count: m.khung,
      });
    for (const len of [70, 151, 280])
      for (let ms = 0; ms <= 700; ms += 17) {
        const ve = xepLao(ms, len).map((o: any) => [o.manh, o.k, o.x, o.y, o.mo, o.cat ?? 0]);
        const ma = chargePieces(ms, len).map((p) => [p.id, p.frame, p.x, p.y, p.alpha, p.crop]);
        expect(ma, `${len} ${ms}`).toEqual(ve);
        expect(ma.length).toBeLessThanOrEqual(CHARGE_PIECE_MAX);
        if (ms >= CHARGE_MS) expect(ma).toEqual([]);
      }
    expect(chargeGhosts(CHARGE_MS)).toEqual([]);
  });

  it("chỉ nhận là lao khi quái nhảy xa ĐÚNG hướng đánh", () => {
    expect(chargePath(0, 0, 280, 0, 0)).toEqual({ x: 0, y: 0, angle: 0, len: 280 });
    const cheo = chargePath(100, 100, 100, 250, Math.PI / 2)!;
    expect([Math.round(cheo.x), Math.round(cheo.y), cheo.len]).toEqual([100, 100, 150]);
    expect(chargePath(0, 0, 20, 0, 0)).toBeNull(); // đánh gần, hình còn trôi theo
    expect(chargePath(0, 0, -200, 0, 0)).toBeNull(); // bị đẩy lùi
    expect(chargePath(0, 0, 900, 0, 0)).toBeNull(); // dịch chuyển
    expect(chargePath(0, 0, NaN, 0, 0)).toBeNull();
    expect(chargePath(0, 0, 200, 0, NaN)).toBeNull();
    // mạng trễ làm hình tụt lại: vẫn vẽ nhưng không dài hơn quãng lao thật
    expect(chargePath(-30, 0, 280, 0, 0)).toMatchObject({ x: 0, len: 280 });
  });
});

describe("ChargeLayer", () => {
  const GHOST: GhostOf = { key: "soi", frame: 3, scaleX: 1, scaleY: 1, originX: 0.5, originY: 0.5, flipX: true, dy: -12 }; // prettier-ignore
  function gia() {
    const made: Record<string, any>[] = [];
    const st = { low: false, reduced: false, thieu: [] as string[] };
    const image = () => {
      const o: Record<string, any> = {};
      for (const f of [
        "Texture",
        "Origin",
        "Position",
        "Rotation",
        "FlipX",
        "Scale",
        "Alpha",
        "Depth",
        "Crop",
        "Visible",
      ])
        // prettier-ignore
        o[`set${f}`] = (...a: unknown[]) => ((o[f] = a), o);
      made.push(o);
      return o;
    };
    const l = new ChargeLayer({ add: { image } } as never, {
      piece: (id) => (st.thieu.includes(id) ? null : `lao:${id}`),
      low: () => st.low,
      reduced: () => st.reduced,
    });
    const hien = () => made.filter((o) => o.Visible[0]).map((o) => o.Texture[0] as string);
    return { l, made, st, hien };
  }
  const NGANG = chargePath(0, 0, 280, 0, 0)!;

  it("vẽ mảnh và bóng mờ, hết giờ thì ẩn hết; lần sau dùng lại ảnh cũ", () => {
    const { l, made, hien } = gia();
    l.play(NGANG, GHOST, 1000);
    l.update(1150);
    expect(new Set(hien())).toEqual(new Set(["lao:bui_to", "lao:bui_nho", "lao:gio", "lao:cao", "soi"])); // prettier-ignore
    for (let t = 1160; t < 1600; t += 10) l.update(t);
    l.update(1600);
    expect([l.count, hien()]).toEqual([0, []]);
    const n = made.length;
    l.play(NGANG, GHOST, 2000);
    for (let t = 2000; t <= 2600; t += 10) l.update(t);
    expect([made.length, hien()]).toEqual([n, []]);
  });

  it("bậc Thấp bỏ bụi to, thiếu tờ thì bỏ đúng mảnh đó, giảm chuyển động thì không vẽ", () => {
    const { l, st, hien } = gia();
    st.low = true;
    st.thieu = ["cao"];
    l.play(NGANG, null, 0);
    l.update(150);
    expect(new Set(hien())).toEqual(new Set(["lao:bui_nho", "lao:gio"]));
    l.clear();
    st.reduced = true;
    l.play(NGANG, null, 0);
    expect(l.count).toBe(0);
  });

  it("lao dọc: gió quay theo đường, bụi giữ thẳng đứng, không mảnh nào vượt chỗ dừng", () => {
    const { l, made } = gia();
    l.play(chargePath(50, 0, 50, 200, Math.PI / 2)!, null, 0);
    l.update(150);
    for (const o of made) {
      const bui = (o.Texture[0] as string).includes("bui");
      expect(o.Rotation[0]).toBeCloseTo(bui ? 0 : Math.PI / 2);
      expect(o.Position[1]).toBeLessThanOrEqual(200 + (bui ? 20 : 0));
      expect(Math.abs(o.Position[0] - 50)).toBeLessThanOrEqual(20);
    }
  });

  it("nhiều con cùng lao: có trần, đường bị bỏ trả ảnh về pool", () => {
    const { l, made, hien } = gia();
    for (let i = 0; i < CHARGE_LIVE_MAX + 4; i++) {
      l.play(NGANG, GHOST, i);
      l.update(i + 150);
    }
    expect(l.count).toBe(CHARGE_LIVE_MAX);
    expect(made.length).toBeLessThanOrEqual(CHARGE_LIVE_MAX * (CHARGE_PIECE_MAX + 4));
    l.clear();
    expect([l.count, hien()]).toEqual([0, []]);
  });
});
