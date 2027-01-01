// Lớp vẽ hình chiêu trùm CT (#2987, CT lát 2): ghép `bossCast` với `warn`, dựng sprite theo kế hoạch, giờ / khung / độ sâu / bám trùm, pool, và mọi đường BỎ (không vẽ sai chỗ).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BOSS_BY_KIND, type BossShape } from "@tien-gioi/shared";
import { CT_FRAME_MS, ctFrameAt, ctPlanOf } from "./ct-plan";
import { parseCtManifest } from "./ct-store";
import {
  CT_GROUND_DEPTH,
  CT_PIN_MARGIN_MS,
  CT_POOL_MAX,
  CT_WARN_MAX_DIST,
  CT_WARN_WINDOW_MS,
  CtLayer,
  type CtTexApi,
} from "./ct-layer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const MAN = parseCtManifest(
  JSON.parse(fs.readFileSync(path.join(ROOT, "client/public/assets/fx-ct/manifest.json"), "utf8")),
)!;

class FakeSprite {
  calls: [string, ...unknown[]][] = [];
  texture = { key: "" };
  visible = true;
  active = true;
  depth = NaN;
  x = NaN;
  y = NaN;
  rot = NaN;
  scale = NaN;
  scaleY = NaN;
  frame = -1;
  originX = NaN;
  originY = NaN;
  destroyed = false;
  constructor(key: string) {
    this.texture.key = key;
  }
  private rec(n: string, ...a: unknown[]) {
    this.calls.push([n, ...a]);
    return this;
  }
  setPosition(x: number, y: number) { this.x = x; this.y = y; return this.rec("pos", x, y); } // prettier-ignore
  setOrigin(x: number, y: number) { this.originX = x; this.originY = y; return this.rec("origin", x, y); } // prettier-ignore
  setRotation(r: number) { this.rot = r; return this.rec("rot", r); } // prettier-ignore
  setScale(s: number, y = s) { this.scale = s; this.scaleY = y; return this.rec("scale", s, y); } // prettier-ignore
  setDepth(d: number) { this.depth = d; return this.rec("depth", d); } // prettier-ignore
  setAlpha(a: number) { return this.rec("alpha", a); } // prettier-ignore
  setVisible(v: boolean) { this.visible = v; return this.rec("visible", v); } // prettier-ignore
  setActive(v: boolean) { this.active = v; return this.rec("active", v); } // prettier-ignore
  setFrame(f: number) { this.frame = f; return this.rec("frame", f); } // prettier-ignore
  setTexture(k: string, f: number) { this.texture.key = k; this.frame = f; return this.rec("tex", k, f); } // prettier-ignore
  destroy() { this.destroyed = true; } // prettier-ignore
}

function dung(
  over: { tier?: "low" | "mid" | "high" | "ultra"; reduced?: boolean; ready?: boolean } = {},
) {
  const sprites: FakeSprite[] = [];
  const scene = {
    add: { sprite: (_x: number, _y: number, key: string) => { const s = new FakeSprite(key); sprites.push(s); return s; } }, // prettier-ignore
  };
  const asked: string[] = [];
  const huongXin: (string | undefined)[] = [];
  const chuaVe = new Set<string>();
  const pinned: [string, number][] = [];
  const prefetched: string[] = [];
  const st = {
    manifest: true,
    ready: over.ready ?? true,
    tier: over.tier ?? "high",
    reduced: over.reduced ?? false,
  };
  const alive = new Set<string>();
  const anchors = new Map<string, { x: number; y: number; depth: number }>([
    ["b1", { x: 500, y: 600, depth: 600 }],
  ]);
  const textures: CtTexApi = {
    idOf: (b, c) => (st.manifest ? MAN.byKey.get(`${b}/${c}`) : undefined),
    info: (id) => MAN.sheets[id],
    get: (id) => {
      if (!st.ready || chuaVe.has(id) || !MAN.sheets[id]) return undefined;
      alive.add(`ct-${id}`);
      return { id, key: `ct-${id}`, info: MAN.sheets[id]!, phong: (over.tier ?? "high") === "low" ? 2 : 1 }; // prettier-ignore
    },
    pin: (id, ms) => void pinned.push([id, ms]),
    requestAbility: (b, c, _p, h) => {
      asked.push(`${b}/${c}`);
      huongXin.push(h);
    },
    prefetchBoss: (b) => void prefetched.push(b),
  };
  const layer = new CtLayer(scene as never, {
    textures,
    tier: () => st.tier,
    reduced: () => st.reduced,
    alive: (k) => alive.has(k),
    anchor: (by) => anchors.get(by),
  });
  return { layer, sprites, huongXin, chuaVe, asked, pinned, prefetched, st, alive, anchors };
}

const abil = (boss: string, id: string) => BOSS_BY_KIND[boss]!.abilities.find((a) => a.id === id)!;
const cast = (boss: string, id: string, over: Record<string, unknown> = {}) => ({
  by: "b1",
  boss,
  ability: id,
  x: 500,
  y: 600,
  angle: 0.75,
  ms: abil(boss, id).telegraphMs,
  shownMs: abil(boss, id).telegraphMs - 100,
  now: 1000,
  ...over,
});
const warn = (boss: string, id: string, over: Record<string, unknown> = {}) => {
  const s = abil(boss, id).shape as Extract<BossShape, { r: number }>;
  return {
    x: 700,
    y: 650,
    r: s.r,
    ms: abil(boss, id).telegraphMs,
    shownMs: 900,
    now: 1010,
    ...over,
  };
};

describe("CtLayer: không phụ thuộc dữ liệu trùm của shared", () => {
  it("`ct-layer.ts` không import `@tien-gioi/shared`: gói client CẮT `telegraphMs` / `shape.r` / `ttlMs` / `ms` / `gapMs` của BOSSES lúc dựng (E2E Chrome thật bắt được `shape.r` = undefined); hình chiêu đọc từ manifest", () => {
    const src = fs.readFileSync(path.join(ROOT, "client/src/gfx/fx/ct-layer.ts"), "utf8");
    expect(src).not.toMatch(/from "@tien-gioi\/shared"/);
    expect(src).not.toMatch(/BOSS_BY_KIND\s*[[.]/); // không tra bảng trùm (chú thích nhắc tên thì được)
  });

  it("mọi chiêu CT trong manifest THẬT có `hinh` (đủ số cho loại hình của nó) khớp dữ liệu shared", () => {
    for (const [id, s] of Object.entries(MAN.sheets)) {
      const ab = BOSS_BY_KIND[s.boss]!.abilities.find((a) => a.id === s.chieu)!;
      const sh = ab.shape as Record<string, number | string>;
      expect(s.hinh, id).toBeDefined();
      expect(s.hinh!.t, id).toBe(sh.t);
      expect(s.hinh!.tele, id).toBe(ab.telegraphMs);
      if (["circleAt", "pool", "rain"].includes(sh.t as string)) expect(s.hinh!.r, id).toBe(sh.r);
      if (sh.t === "blink") expect(s.hinh!.r, id).toBe(sh.landR);
      if (sh.t === "pool") expect(s.hinh!.ttlMs, id).toBe(sh.ttlMs);
      if (sh.t === "buff") expect(s.hinh!.ms, id).toBe(sh.ms);
      if (sh.t === "rain") {
        expect(s.hinh!.count, id).toBe(sh.count);
        expect(s.hinh!.gapMs, id).toBe(sh.gapMs);
      }
    }
  });
});

describe("CtLayer: `warn` tới muộn hơn `bossCast` một khung", () => {
  it("cảnh vẽ chen giữa hai tin: chiêu rơi tại chỗ vẫn CHỜ tâm rồi hiện đúng chỗ; quá cửa sổ mới bỏ", () => {
    const h = dung();
    h.layer.onCast(cast("yeu_vuong", "truy_kich"));
    h.layer.update(1005); // khung chen giữa
    expect(h.layer.stats()).toMatchObject({ pending: 1, dropped: 0 });
    h.layer.onWarn(warn("yeu_vuong", "truy_kich", { now: 1020 }));
    h.layer.update(1025);
    expect(h.layer.stats()).toMatchObject({ pending: 0, active: 1, dropped: 0 });
    expect([h.sprites[0]!.x, h.sprites[0]!.y]).toEqual([700, 650]);
    const k = dung();
    k.layer.onCast(cast("yeu_vuong", "truy_kich"));
    k.layer.update(1005);
    k.layer.update(1000 + CT_WARN_WINDOW_MS + 1);
    expect(k.layer.stats().droppedBy.thieuWarn).toBe(1);
  });
});

describe("CtLayer.cancel: máy chủ bỏ chiêu đang vận (đổi giai đoạn, hồi máu bị cắt, trùm chết)", () => {
  it("chiêu đang CHỜ (chưa dựng sprite, kể cả chờ `warn`) bị bỏ: tới giờ nổ cũng không hiện", () => {
    const h = dung();
    h.layer.onCast(cast("yeu_vuong", "truy_kich")); // đang chờ tâm của `warn`
    h.layer.onCast(cast("mang", "quat_duoi", { by: "b1" }));
    h.layer.cancel("b1");
    h.layer.onWarn(warn("yeu_vuong", "truy_kich"));
    h.layer.update(1000);
    h.layer.update(3000);
    expect(h.sprites).toHaveLength(0);
    expect(h.layer.stats()).toMatchObject({ pending: 0, active: 0, played: 0 });
  });

  it("sprite đã dựng nhưng CHƯA tới giờ nổ bị thả; hình ĐÃ nổ (đang phát nốt khung) chạy tiếp", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi")); // nổ sau 900 ms
    h.layer.update(1000);
    expect(h.layer.stats().active).toBe(1);
    h.layer.cancel("b1");
    expect(h.layer.stats()).toMatchObject({ active: 0, pooled: 1 });
    // nổ rồi mới cancel: không đụng
    const k = dung();
    k.layer.onCast(cast("mang", "quat_duoi"));
    k.layer.update(1000);
    k.layer.update(1000 + 900 + CT_FRAME_MS);
    expect(k.sprites[0]!.visible).toBe(true);
    k.layer.cancel("b1");
    expect(k.layer.stats().active).toBe(1);
    expect(k.sprites[0]!.visible).toBe(true);
  });

  it("tờ có nhịp vận (`van`): bỏ chiêu GIỮA nhịp vận (đã hiện, chưa nổ) thì hình tắt ngay", () => {
    const goc = MAN.sheets["ct_01"]!;
    MAN.sheets["ct_01"] = { ...goc, van: 2 };
    try {
      const h = dung();
      h.layer.onCast(cast("mang", "quat_duoi")); // nổ sau 900 ms, vận từ 740
      h.layer.update(1000);
      h.layer.update(1000 + 800);
      expect(h.sprites[0]!.visible).toBe(true);
      h.layer.cancel("b1");
      expect(h.layer.stats().active).toBe(0);
      expect(h.sprites[0]!.visible).toBe(false);
    } finally {
      MAN.sheets["ct_01"] = goc;
    }
  });

  it("các vòng mưa: cửa sổ mưa và vòng đã báo đều bị bỏ", () => {
    const h = dung();
    h.layer.onCast(cast("thien_han_vuong", "mua_bang"));
    h.layer.onWarn(warn("thien_han_vuong", "mua_bang", { x: 510, y: 610 }));
    h.layer.cancel("b1");
    h.layer.onWarn(warn("thien_han_vuong", "mua_bang", { x: 560, y: 640, now: 1100 })); // vòng sau của chiêu đã bị huỷ
    h.layer.update(1100);
    h.layer.update(3000);
    expect(h.sprites).toHaveLength(0);
  });

  it("hình hồi máu (chạy suốt lúc vận) dừng khi chiêu bị cắt; giáp đã dựng thì GIỮ khi đổi giai đoạn nhưng bỏ khi trùm chết (`tatCa`)", () => {
    const heal = dung();
    heal.layer.onCast(cast("u_hung_vuong", "yeu_huyet_tai_sinh"));
    heal.layer.update(1000);
    heal.layer.update(1500);
    expect(heal.layer.stats().active).toBe(1); // chạy ngay lúc vận
    heal.layer.cancel("b1");
    expect(heal.layer.stats().active).toBe(0);

    const armor = dung();
    armor.layer.onCast(cast("hac_giao", "vay_giap"));
    armor.layer.update(1000);
    armor.layer.update(1000 + 800 + 200); // giáp đã dựng (qua giờ trễ)
    expect(armor.layer.stats().active).toBe(1);
    armor.layer.cancel("b1"); // chỉ đổi giai đoạn: máy chủ không huỷ giáp
    expect(armor.layer.stats().active).toBe(1);
    armor.layer.cancel("b1", true); // trùm chết / bị gỡ
    expect(armor.layer.stats().active).toBe(0);
  });

  it("chỉ huỷ của trùm đó: trùm khác vẫn vẽ; huỷ khi chẳng có gì thì không ném", () => {
    const h = dung();
    h.anchors.set("b2", { x: 900, y: 900, depth: 900 });
    h.layer.cancel("khong_ai");
    h.layer.onCast(cast("mang", "quat_duoi", { by: "b1" }));
    h.layer.onCast(cast("mang", "quat_duoi", { by: "b2", x: 900, y: 900 }));
    h.layer.update(1000);
    h.layer.cancel("b1");
    expect(h.layer.stats().active).toBe(1);
    h.layer.update(1000 + 900);
    expect(h.sprites.filter((s) => s.visible).map((s) => [s.x, s.y])).toEqual([[900, 900]]);
  });
});

describe("CtLayer: tải sẵn tờ của trùm", () => {
  it("`prefetch`: xin tải sẵn MỘT lần mỗi trùm; đổi bậc thì xin lại (kho đã bị dọn); tên trùm rỗng / không phải chuỗi thì bỏ qua (kho tự bỏ trùm không có tờ)", () => {
    const h = dung();
    h.layer.prefetch("mang");
    h.layer.prefetch("mang");
    h.layer.prefetch("yeu_vuong");
    h.layer.prefetch("");
    h.layer.prefetch(undefined as unknown as string);
    expect(h.prefetched).toEqual(["mang", "yeu_vuong"]);
    h.st.tier = "mid";
    h.layer.prefetch("mang");
    expect(h.prefetched).toEqual(["mang", "yeu_vuong", "mang"]);
    h.layer.clear();
    h.layer.prefetch("mang");
    expect(h.prefetched).toHaveLength(4);
  });

  it("bậc Thấp: tờ thu nhỏ hai lần được phóng lại hai lần, tầm trên màn hình như bậc Cao", () => {
    const [cao, thap] = (["high", "low"] as const).map((tier) => {
      const h = dung({ tier });
      h.layer.onCast(cast("mang", "quat_duoi"));
      h.layer.update(1000);
      return h.sprites[0]!;
    });
    expect([thap!.scale, thap!.scaleY]).toEqual([cao!.scale * 2, cao!.scaleY * 2]);
  });

  it("giảm chuyển động: không tải sẵn", () => {
    for (const over of [{ reduced: true }]) {
      const h = dung(over);
      h.layer.prefetch("mang");
      expect(h.prefetched).toEqual([]);
    }
  });

  it("bossCast đầu tiên của một trùm cũng tải sẵn các chiêu còn lại của trùm đó (lần vận sau đã có hình)", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi"));
    expect(h.asked).toEqual(["mang/quat_duoi"]);
    expect(h.prefetched).toEqual(["mang"]);
    h.layer.onCast(cast("mang", "cuon_minh", { by: "b2" }));
    expect(h.prefetched).toEqual(["mang"]); // đã xin rồi
  });
});

describe("CtLayer: nón / đường / lao (không cần `warn`)", () => {
  it("bossCast nón: xin tải tờ, sprite dựng ẩn, hiện đúng lúc đòn nổ ở thân trùm, XOAY theo hướng, đổi khung theo giờ, hết giờ thì vào pool", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi"));
    expect(h.asked).toEqual(["mang/quat_duoi"]);
    h.layer.update(1000);
    expect(h.sprites).toHaveLength(1);
    const s = h.sprites[0]!;
    const info = MAN.sheets["ct_01"]!;
    expect([s.x, s.y, s.rot, s.scale]).toEqual([500, 600, 0.75, 1]);
    expect([s.originX, s.originY]).toEqual([info.neo[0] / info.w, info.neo[1] / info.h]);
    expect(s.visible, "chưa tới giờ nổ").toBe(false);
    const delay = 900;
    h.layer.update(1000 + delay - 1);
    expect(s.visible).toBe(false);
    h.layer.update(1000 + delay);
    expect([s.visible, s.frame]).toEqual([true, 0]);
    h.layer.update(1000 + delay + 3 * CT_FRAME_MS);
    expect(s.frame).toBe(3);
    h.layer.update(1000 + delay + info.frames * CT_FRAME_MS);
    expect(s.visible).toBe(false);
    expect(h.layer.stats()).toMatchObject({ active: 0, pooled: 1, played: 1 });
  });

  it("đánh sang TRÁI: soi gương qua neo để đầu rồng / rắn không nằm ngửa; sang phải và vành không xoay thì giữ nguyên", () => {
    const y = (boss: string, chieu: string, angle: number) => {
      const h = dung();
      h.layer.onCast(cast(boss, chieu, { angle }));
      h.layer.update(1000);
      return h.sprites[0]!.scaleY;
    };
    expect(y("mang", "quat_duoi", Math.PI)).toBe(-1);
    expect(y("mang", "quat_duoi", 0.75)).toBe(1);
    expect(y("yeu_vuong", "vong_no", Math.PI)).toBe(2);
  });

  it("chiêu có vật đứng (#3337), ba mã thật: đánh lên / xuống vẽ tờ phụ KHÔNG xoay, neo ở thân trùm; chếch trái thì lật ngang; đánh ngang vẫn tờ gốc xoay như cũ", () => {
    const BA = [
      ["giao_hoang", "han_trieu", "ct_53", 2],
      ["ngu_to_tan_tran", "lien_quan_tran", "ct_76", 2],
      ["bach_sat_ho_vuong", "ho_khieu", "ct_120", 1],
    ] as const;
    for (const [boss, chieu, id, sc] of BA) {
      const ve = (angle: number) => {
        const h = dung();
        h.layer.onCast(cast(boss, chieu, { angle }));
        h.layer.update(1000);
        const s = h.sprites[0]!;
        return { k: s.texture.key, xin: h.huongXin[0], pin: h.pinned[0]![0], r: s.rot, sx: s.scale, sy: s.scaleY, at: [s.x, s.y], o: [s.originX, s.originY] }; // prettier-ignore
      };
      for (const [g, huong] of [
        [-Math.PI / 2, "len"],
        [Math.PI / 2, "xuong"],
      ] as const) {
        // prettier-ignore
        const v = ve(g);
        const i = MAN.sheets[`${id}_${huong}`]!;
        expect(v).toMatchObject({ k: `ct-${id}_${huong}`, xin: huong, pin: `${id}_${huong}`, sx: sc, sy: sc, at: [500, 600], o: [i.neo[0] / i.w, i.neo[1] / i.h] }); // prettier-ignore
        expect(v.r).toBeCloseTo(0);
      }
      const cheo = ve((-120 * Math.PI) / 180);
      expect(cheo).toMatchObject({ k: `ct-${id}_len`, sx: -sc, sy: sc });
      expect(cheo.r).toBeCloseTo(-Math.PI / 6);
      expect(ve(0)).toMatchObject({ k: `ct-${id}`, xin: undefined, r: 0, sx: sc, sy: sc });
      expect(ve(Math.PI)).toMatchObject({ k: `ct-${id}`, r: Math.PI, sx: sc, sy: -sc });
    }
  });

  it("tờ phụ chưa về: chờ tới lúc đòn nổ rồi mới xoay tờ gốc thay thế (không mất hình, không đổi tờ giữa chừng)", () => {
    const h = dung();
    h.chuaVe.add("ct_76_len");
    const c = cast("ngu_to_tan_tran", "lien_quan_tran", { angle: -Math.PI / 2 });
    h.layer.onCast(c);
    h.layer.update(1000);
    h.layer.update(1000 + c.shownMs - 1);
    expect(h.sprites).toHaveLength(0);
    h.layer.update(1000 + c.shownMs);
    expect(h.sprites).toHaveLength(1);
    expect(h.sprites[0]!.texture.key).toBe("ct-ct_76");
    expect(h.sprites[0]!.rot).toBeCloseTo(-Math.PI / 2);
    h.chuaVe.clear();
    h.layer.update(1000 + c.shownMs + 100);
    expect(h.sprites).toHaveLength(1);
    expect(h.sprites[0]!.texture.key).toBe("ct-ct_76");
  });

  it("hộ thể ra ngay (không báo trước, CT-104): hiện từ khung đầu và ở lại đủ thời gian giáp", () => {
    const h = dung();
    h.layer.onCast(cast("huyen_lan_xa_quan", "xa_kim_than", { ms: 0, shownMs: 0 }));
    h.layer.update(1000);
    h.layer.update(1016);
    const s = h.sprites[0]!;
    expect(s.visible).toBe(true);
    h.layer.update(1000 + 7990);
    expect(s.visible).toBe(true);
    h.layer.update(1000 + 8001);
    expect(h.layer.stats().active).toBe(0);
  });

  it("ghim tờ suốt thời gian phát + lề", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi"));
    h.layer.update(1000);
    const plan = ctPlanOf("ct_01", MAN.sheets["ct_01"]!, abil("mang", "quat_duoi").shape, {
      x: 500,
      y: 600,
      ms: 900,
    })!;
    expect(h.pinned).toEqual([["ct_01", plan.delayMs + plan.durationMs + CT_PIN_MARGIN_MS]]);
  });

  it("thiếu `angle` (máy chủ cũ): không xoay", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi", { angle: undefined }));
    h.layer.update(1000);
    expect(h.sprites[0]!.rot).toBe(0);
  });

  it("độ sâu: hình quanh thân theo hàng y của trùm (+1); vành rải trên mặt đất dưới mọi thực thể", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi"));
    h.layer.onCast(cast("yeu_vuong", "vong_no", { by: "b2" }));
    h.layer.update(1000);
    expect(h.sprites[0]!.depth).toBe(601);
    expect(h.sprites[1]!.depth).toBe(CT_GROUND_DEPTH);
    const g = dung();
    g.anchors.set("b1", { x: 500, y: 600, depth: 660 });
    g.layer.onCast(cast("mang", "quat_duoi"));
    g.layer.update(1000);
    expect(g.sprites[0]!.depth, "trùm được nâng lên trên cây").toBe(661);
  });

  it("vành (ring): tâm là thân trùm dù không có `warn`", () => {
    const h = dung();
    h.layer.onCast(cast("yeu_vuong", "vong_no"));
    h.layer.update(1000);
    expect([h.sprites[0]!.x, h.sprites[0]!.y, h.sprites[0]!.scale]).toEqual([500, 600, 2]);
  });
});

describe("CtLayer: rơi tại chỗ / vũng / dịch chuyển cần tâm của `warn`", () => {
  const B = "yeu_vuong";
  const C = "truy_kich"; // circleAt
  it("`warn` khớp tới sau `bossCast` thì vẽ Ở TÂM của `warn`", () => {
    const h = dung();
    h.layer.onCast(cast(B, C));
    h.layer.onWarn(warn(B, C));
    h.layer.update(1010);
    expect([h.sprites[0]!.x, h.sprites[0]!.y]).toEqual([700, 650]);
  });

  it("KHÔNG có `warn` (người ở mép tầm chỉ nhận bossCast): quá cửa sổ thì bỏ, không vẽ ở thân trùm", () => {
    const h = dung();
    h.layer.onCast(cast(B, C));
    h.layer.update(1000 + CT_WARN_WINDOW_MS + 1);
    expect(h.sprites).toHaveLength(0);
    expect(h.layer.stats()).toMatchObject({ pending: 0, dropped: 1 });
  });

  it("manifest chưa về (lần đầu thấy trùm trên máy rất chậm): chiêu này không có hình CT, KHÔNG giữ chờ, vẫn xin tải để các lần sau có hình; không ném", () => {
    const h = dung();
    h.st.manifest = false;
    h.layer.onCast(cast(B, C));
    h.layer.onWarn(warn(B, C));
    h.layer.update(1000 + CT_WARN_WINDOW_MS + 1);
    expect(h.asked).toEqual([`${B}/${C}`]);
    expect(h.sprites).toHaveLength(0);
    expect(h.layer.stats()).toMatchObject({ pending: 0, active: 0 });
  });

  it("`warn` KHÔNG khớp thì bị bỏ qua: sai bán kính, sai ms, tới muộn, quá xa trùm, đến TRƯỚC bossCast", () => {
    const bad = [
      warn(B, C, { r: 999 }),
      warn(B, C, { ms: 1 }),
      warn(B, C, { now: 1000 + CT_WARN_WINDOW_MS + 1 }),
      warn(B, C, { x: 500 + CT_WARN_MAX_DIST + 10 }),
    ];
    for (const w of bad) {
      const h = dung();
      h.layer.onCast(cast(B, C));
      h.layer.onWarn(w);
      h.layer.update(1000 + CT_WARN_WINDOW_MS + 1);
      expect(h.sprites, JSON.stringify(w)).toHaveLength(0);
    }
    const h = dung();
    h.layer.onWarn(warn(B, C, { now: 990 })); // warn của chiêu khác / đến trước: không ai nhận
    h.layer.onCast(cast(B, C));
    h.layer.update(1000 + CT_WARN_WINDOW_MS + 1);
    expect(h.sprites).toHaveLength(0);
  });

  it("mỗi `warn` chỉ cấp tâm cho MỘT chiêu đang chờ", () => {
    const h = dung();
    h.layer.onCast(cast(B, C, { by: "b1" }));
    h.layer.onCast(cast(B, C, { by: "b2", now: 1005 }));
    h.layer.onWarn(warn(B, C, { now: 1010 }));
    h.layer.update(1010);
    expect(h.sprites).toHaveLength(1);
  });

  it("vũng (có đoạn lặp): kéo dài `ttlMs`, bậc Thấp cũng xin tờ", () => {
    const h = dung();
    const ab = abil("mang", "phun_doc");
    h.layer.onCast(cast("mang", "phun_doc"));
    h.layer.onWarn(warn("mang", "phun_doc"));
    h.layer.update(1010);
    const s = h.sprites[0]!;
    const delay = ab.telegraphMs - 100;
    const ttl = (ab.shape as Extract<BossShape, { t: "pool" }>).ttlMs;
    h.layer.update(1000 + delay + ttl - 1);
    expect(s.visible).toBe(true);
    expect(s.frame).toBeGreaterThanOrEqual(0);
    h.layer.update(1000 + delay + ttl + 1);
    expect(s.visible).toBe(false);
    const low = dung({ tier: "low" });
    low.layer.onCast(cast("mang", "phun_doc"));
    expect(low.asked).toEqual(["mang/phun_doc"]);
  });
});

describe("CtLayer: chiêu mưa (mỗi `warn` một vòng)", () => {
  const B = "thien_han_vuong";
  const C = "mua_bang";
  it("mỗi `warn` tròn khớp trong cửa sổ cast là một sprite ở đúng tâm vòng; không khớp / ngoài cửa sổ thì bỏ", () => {
    const h = dung();
    h.layer.onCast(cast(B, C));
    h.layer.onWarn(warn(B, C, { x: 510, y: 610, now: 1000 }));
    h.layer.onWarn(warn(B, C, { x: 560, y: 640, now: 1900 }));
    h.layer.onWarn(warn(B, C, { x: 1, y: 1, r: 999, now: 1950 })); // sai bán kính
    h.layer.onWarn(warn(B, C, { x: 2, y: 2, now: 99_999 })); // ngoài cửa sổ
    h.layer.onWarn(warn(B, C, { x: 500 + CT_WARN_MAX_DIST + 50, y: 600, now: 1960 })); // quá xa trùm
    h.layer.update(1950);
    expect(h.sprites.map((s) => [s.x, s.y])).toEqual([
      [510, 610],
      [560, 640],
    ]);
    expect(h.sprites.every((s) => s.depth === CT_GROUND_DEPTH && s.rot === 0)).toBe(true);
  });

  it("`warn` tròn khi KHÔNG có chiêu mưa của trùm nào: không vẽ gì (quái thường, chiêu khác)", () => {
    const h = dung();
    h.layer.onWarn(warn(B, C));
    h.layer.update(1010);
    expect(h.sprites).toHaveLength(0);
  });
});

describe("CtLayer: bám thân (lao), tờ về muộn, mất texture, hạn chế", () => {
  it("chiêu lao `bam`: đi theo thân trùm giữ nguyên độ lệch, xoay theo hướng; trùm biến mất thì thả", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "cuon_minh", { x: 520, y: 610 }));
    h.layer.update(1000);
    const s = h.sprites[0]!;
    expect([s.x, s.y]).toEqual([520, 610]);
    const delay = abil("mang", "cuon_minh").telegraphMs - 100;
    h.anchors.set("b1", { x: 800, y: 900, depth: 900 }); // trùm lao đi
    h.layer.update(1000 + delay + 10);
    expect([s.x, s.y]).toEqual([820, 910]);
    expect(s.depth).toBe(911);
    h.anchors.set("b1", { x: 800, y: 900, depth: 960 }); // trùm đứng sau cây: thân được nâng lên trên cây
    h.layer.update(1000 + delay + 11);
    expect(s.depth, "đầu rồng / rắn vẫn nằm trên thân trùm").toBe(961);
    h.anchors.delete("b1");
    h.layer.update(1000 + delay + 20);
    expect(h.layer.stats().active).toBe(0);
  });

  it("tờ chưa nạp lúc bossCast nhưng về TRƯỚC khi đòn nổ: vẫn vẽ; về quá muộn (đòn đã nổ xong): bỏ", () => {
    const h = dung({ ready: false });
    h.layer.onCast(cast("mang", "quat_duoi"));
    h.layer.update(1100);
    expect(h.sprites).toHaveLength(0);
    expect(h.asked.length).toBeGreaterThan(1); // xin lại lúc chưa có
    h.st.ready = true;
    h.layer.update(1500);
    expect(h.sprites).toHaveLength(1);
    const late = dung({ ready: false });
    late.layer.onCast(cast("mang", "quat_duoi"));
    late.layer.update(1100);
    late.st.ready = true;
    late.layer.update(1000 + 900 + 6 * CT_FRAME_MS + 1);
    expect(late.sprites).toHaveLength(0);
    expect(late.layer.stats().dropped).toBe(1);
  });

  it("giảm chuyển động: không xin tải, không dựng; chiêu / trùm lạ: bỏ qua, không ném", () => {
    for (const over of [{ reduced: true }]) {
      const h = dung(over);
      h.layer.onCast(cast("mang", "quat_duoi"));
      h.layer.update(1000);
      expect(h.asked).toEqual([]);
      expect(h.sprites).toHaveLength(0);
    }
    const h = dung();
    h.layer.onCast({ ...cast("mang", "quat_duoi"), boss: "khong_co", ability: "gi_do" });
    h.layer.onCast({ ...cast("mang", "quat_duoi"), ability: "khong_co_chieu" });
    h.layer.onCast(cast("mang", "quat_duoi", { x: NaN }));
    h.layer.update(1000);
    expect(h.asked).not.toContain("mang/quat_duoi"); // toạ độ hỏng: không xin, không dựng
    expect(h.layer.stats()).toMatchObject({ pending: 0, active: 0 });
  });

  it("texture bị gỡ giữa chừng: `dropKey` thả sprite đang dùng; `clear` thả hết; pool có trần; `destroy` huỷ pool", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi"));
    h.layer.update(1000);
    h.layer.dropKey("ct-ct_01");
    expect(h.layer.stats().active).toBe(0);
    for (let i = 0; i < CT_POOL_MAX + 3; i++)
      h.layer.onCast(cast("mang", "quat_duoi", { by: "b1" }));
    h.layer.update(1000);
    expect(h.layer.stats().active).toBe(CT_POOL_MAX + 3);
    h.layer.clear();
    expect(h.layer.stats()).toMatchObject({ active: 0, pending: 0, pooled: CT_POOL_MAX });
    expect(h.sprites.filter((s) => s.destroyed)).toHaveLength(3);
    h.layer.destroy();
    expect(h.layer.stats().pooled).toBe(0);
  });

  it("đối chiếu khung: sprite đổi khung đúng như `ctFrameAt` ở mọi lúc trong giờ phát", () => {
    const h = dung();
    h.layer.onCast(cast("mang", "quat_duoi"));
    h.layer.update(1000);
    const plan = ctPlanOf("ct_01", MAN.sheets["ct_01"]!, abil("mang", "quat_duoi").shape, {
      x: 500,
      y: 600,
      ms: 900,
    })!;
    for (let t = 0; t < 1500; t += 37) {
      h.layer.update(1000 + t);
      const f = ctFrameAt(plan, t);
      if (f >= 0) expect(h.sprites[0]!.frame, `t=${t}`).toBe(f);
    }
  });
});
