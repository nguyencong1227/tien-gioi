// Phi kiếm: chọn ô đúng theo bảng thật của gói, lật hướng trái, kho màu không phình, kiếm nằm đúng lớp.
import fs from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseAnchors } from "./anchors";
import { rampOf } from "./dye";
import { FLY_LIFT_PX } from "../../flight-client";
import { FlySwords, MAX_COLORS, swordSpot, SWORD_RETRY_MS, type SwordTable } from "./fly-sword";
import { AVATAR_V2_PAD } from "./avatar-system";

const pub = (t: string) => new URL(`../../../public/assets/${t}`, import.meta.url);
const json = (t: string) => JSON.parse(fs.readFileSync(pub(t), "utf8"));
const T = json("avatar-v2-fx/40x52/phi-kiem.json") as SwordTable;
const neo = parseAnchors(json("avatar-v2/40x52/anchors.json"));
if (!neo.ok) throw new Error(neo.error);
const A = neo.anchors;
const STATES = ["ngu_cat_canh", "ngu_bay", "ngu_lo_lung", "ngu_dap"];

describe("ô phi kiếm", () => {
  it("bảng có đủ mọi khung của bảng neo; khung có kiếm dưới chân thì kiếm tay nằm ngoài ô ghép ở CẢ hai chiều lật", () => {
    const { side } = A.weaponTile;
    for (const row of T.huong)
      for (const s of STATES) {
        const ks = A.frames.get(row as never)!.get(s)!;
        expect(T.khung[s]![row]).toHaveLength(ks.length);
        ks.forEach((k, f) => {
          const co = swordSpot(T, s, row as never, f) !== null;
          const [x, y] = [k.weapon.x, k.weapon.y];
          const trai = x + side / 2 < -AVATAR_V2_PAD.x && y + side / 2 < -AVATAR_V2_PAD.y;
          const lat = A.frame.w - x - side / 2 > A.frame.w + AVATAR_V2_PAD.x;
          expect([trai, trai && lat], `${s} ${row} ${f}`).toEqual([co, co]);
        });
      }
  });

  it("hướng trái là gương của phải: cùng ô, đổi dấu x, giữ y", () => {
    const p = swordSpot(T, "ngu_cat_canh", "right", 3)!;
    const t = swordSpot(T, "ngu_cat_canh", "left", 3)!;
    expect(p.x).not.toBe(0);
    expect(t).toEqual({ ...p, x: -p.x, flip: true });
  });

  it("vệt gió chỉ khi bay tới; khung ngoài bảng, động tác lạ thì không có gì", () => {
    expect(swordSpot(T, "ngu_bay", "down", 2)!.wind).toBe(2);
    expect(swordSpot(T, "ngu_lo_lung", "down", 2)!.wind).toBe(-1);
    expect(swordSpot(T, "ngu_bay", "down", 99)).toBeNull();
    expect(swordSpot(T, "idle", "down", 0)).toBeNull();
  });
});

/** Cảnh giả: đủ để đếm texture và thứ tự con. */
function canh() {
  // như Phaser: gỡ thì đối tượng cũ GIỮ khoá nhưng mất `manager`, dựng lại cùng khoá là đối tượng mới
  const tex = new Map<string, any>();
  const anh = (key: string, frame: number) => {
    const o: any = {
      scene: {},
      visible: true,
      texture: tex.get(key),
      frame: { name: String(frame) },
    };
    for (const k of ["setOrigin", "setPosition", "setFlipX"])
      o[k] = (...v: unknown[]) => ((o[k.slice(3).toLowerCase()] = v), o);
    o.setVisible = (v: boolean) => ((o.visible = v), o);
    o.setTexture = (k: string, f: number) => ((o.texture = tex.get(k)), (o.frame = { name: String(f) }), o); // prettier-ignore
    return o;
  };
  const scene: any = {
    add: { image: (_x: number, _y: number, k: string, f: number) => anh(k, f) },
    textures: {
      exists: (k: string) => tex.has(k),
      get: (k: string) => tex.get(k),
      remove: (k: string) => {
        const t = tex.get(k);
        if (t) t.manager = null;
        tex.delete(k);
      },
      addCanvas: (k: string) => {
        tex.set(k, { key: k, manager: {}, add: () => undefined });
        return tex.get(k);
      },
    },
  };
  const nguoi = () => {
    const sprite = {};
    const con: unknown[] = ["bóng", sprite, "tên"];
    const root = {
      getIndex: (c: unknown) => con.indexOf(c),
      addAt: (c: unknown, i: number) => con.splice(i, 0, c),
      moveAbove: (c: unknown, m: unknown) => (con.splice(con.indexOf(c), 1), con.splice(con.indexOf(m) + 1, 0, c)), // prettier-ignore
      moveBelow: (c: unknown, m: unknown) => (con.splice(con.indexOf(c), 1), con.splice(con.indexOf(m), 0, c)), // prettier-ignore
    };
    return { e: { root, sprite } as any, con };
  };
  return { scene, tex, nguoi };
}
const anhTho = { w: T.kiem.o[0] * T.kiem.cot, h: T.kiem.o[1] * 5, data: new Uint8ClampedArray(4) };
const mau = (n: number) => ({ main: rampOf(n), sub: rampOf(0x112233) });

describe("lớp vẽ phi kiếm", () => {
  beforeEach(() => {
    vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({ putImageData() {} }) }) }); // prettier-ignore
    vi.stubGlobal("ImageData", class {});
  });
  afterEach(() => vi.unstubAllGlobals());
  const dung = async () => {
    const c = canh();
    const s = new FlySwords(c.scene, { fetchJson: async () => T, decode: async () => anhTho });
    s.want(0);
    await new Promise((r) => setTimeout(r));
    return { ...c, s };
  };

  it("kiếm nằm trên bóng, dưới thân; lúc lượn trước mặt thì lên trên thân rồi trở lại; thôi bay thì ẩn", async () => {
    const { s, nguoi } = await dung();
    const { e, con } = nguoi();
    s.sync(e, "ngu_bay", "down", 0, 0, 0, mau(1), 0);
    expect(con).toEqual(["bóng", e.flyWind, e.flySword, e.sprite, "tên"]);
    s.sync(e, "ngu_cat_canh", "down", 2, 0, 0, mau(1), 0);
    expect(con.indexOf(e.flySword)).toBeGreaterThan(con.indexOf(e.sprite));
    expect(e.flyWind.visible).toBe(false);
    s.sync(e, "ngu_lo_lung", "down", 0, 0, 0, mau(1), 0);
    expect(con.indexOf(e.flySword)).toBeLessThan(con.indexOf(e.sprite));
    s.sync(e, "idle", "down", 0, 0, 0, mau(1), 0);
    expect(e.flySword.visible).toBe(false);
  });

  it("kho màu: quá trần thì bỏ màu không ai dùng, giữ màu đang dùng; đóng cảnh gỡ sạch", async () => {
    const { s, tex, nguoi } = await dung();
    const giu = nguoi().e;
    s.sync(giu, "ngu_lo_lung", "down", 0, 0, 0, mau(1000), 0);
    const khoa = giu.flySword.texture.key;
    const doi = nguoi().e;
    for (let i = 1; i <= MAX_COLORS * 3; i++)
      s.sync(doi, "ngu_lo_lung", "down", 0, 0, 0, mau(i), 0);
    expect(tex.size).toBeLessThanOrEqual(MAX_COLORS);
    expect(tex.has(khoa)).toBe(true);
    s.destroy();
    expect(tex.size).toBe(0);
  });

  /** Một khung vẽ: `so` người, mỗi người một màu, mình là người thứ `minh` (sync sau cùng, khi kho đã đầy). */
  const muoi = async (minh: number, so = 10) => {
    const c = await dung();
    const ds = Array.from({ length: so }, (_, i) => ({ i, e: c.nguoi().e }));
    const khung = (bo: number[] = []) => {
      for (const { i, e } of ds)
        if (bo.includes(i)) c.s.hide(e);
        else c.s.sync(e, "ngu_lo_lung", "down", 0, 0, 0, mau(1000 + i), 0, i === minh);
      // không lúc nào vượt trần, không hình nào cầm texture đã huỷ
      expect(c.tex.size).toBeLessThanOrEqual(MAX_COLORS);
      for (const { i, e } of ds)
        if (!bo.includes(i)) expect(e.flySword.texture, `người ${i}`).toBe(c.tex.get(e.flySword.texture.key)); // prettier-ignore
    };
    const mauCua = (i: number) => `phi-kiem-${mau(1000 + i).main[1]}-${mau(0).sub[1]}`;
    const dungMau = () => ds.filter(({ i, e }) => e.flySword.texture.key === mauCua(i)).map(({ i }) => i); // prettier-ignore
    return { ...c, ds, khung, dungMau };
  };

  it.each([0, 9])("mười người mười màu: kho không quá trần, mình (thứ %i) luôn đúng màu, màu không đổi qua lại", async (minh) => {
    const { khung, dungMau, ds } = await muoi(minh);
    khung();
    expect(dungMau()).toHaveLength(MAX_COLORS);
    expect(dungMau()).toContain(minh);
    const truoc = ds.map(({ e }) => e.flySword.texture);
    for (let k = 0; k < 5; k++) khung();
    expect(ds.map(({ e }) => e.flySword.texture)).toEqual(truoc);
  }); // prettier-ignore

  it("có chỗ trống thì người đang mượn lấy lại màu của mình, kể cả khi màu trống còn người khác mượn", async () => {
    // mười sáu người: mười người mượn sáu màu, nên có màu bị hai người mượn chung
    const { khung, dungMau } = await muoi(0, 16);
    khung();
    const chu = dungMau().filter((i) => i !== 0);
    expect(chu).toHaveLength(MAX_COLORS - 1);
    khung(chu); // mọi chủ màu trừ mình đáp xuống
    khung(chu);
    expect(dungMau().filter((i) => !chu.includes(i))).toHaveLength(MAX_COLORS);
  });

  it("đáp, màu bị bỏ khỏi kho, rồi bay lại cùng màu cùng khung: hình dùng texture mới, không cầm cái đã huỷ", async () => {
    const { s, tex, nguoi } = await dung();
    const { e } = nguoi();
    const bay = (x: any, n: number) => s.sync(x, "ngu_lo_lung", "down", 0, 0, 0, mau(n), 0);
    bay(e, 1000);
    const cu = e.flySword.texture;
    s.hide(e);
    const khac = Array.from({ length: MAX_COLORS }, () => nguoi().e);
    khac.forEach((x, i) => bay(x, i + 1));
    expect(tex.has(cu.key)).toBe(false); // đúng là đã bị bỏ
    s.hide(khac[0]); // có chỗ trống lại
    bay(e, 1000);
    expect(e.flySword.texture.key).toBe(cu.key);
    expect(e.flySword.texture.manager).not.toBeNull();
    expect(e.flySword.texture).toBe(tex.get(cu.key));
  });

  it("người đã rời (hình bị huỷ) không giữ màu mãi", async () => {
    const { s, tex, nguoi } = await dung();
    for (let i = 1; i <= MAX_COLORS * 2; i++) {
      const { e } = nguoi();
      s.sync(e, "ngu_lo_lung", "down", 0, 0, 0, mau(i), 0);
      e.flySword.scene = undefined;
    }
    expect(tex.size).toBeLessThanOrEqual(MAX_COLORS);
  });

  it("tải hỏng: không vẽ, chờ rồi mới thử lại", async () => {
    let lan = 0;
    const c = canh();
    const s = new FlySwords(c.scene, {
      fetchJson: async () => (lan++, Promise.reject(new Error("mất mạng"))),
      decode: async () => null,
    });
    const { e } = c.nguoi();
    for (const t of [0, 1, SWORD_RETRY_MS - 1]) {
      s.sync(e, "ngu_bay", "down", 0, 0, 0, mau(1), t);
      await new Promise((r) => setTimeout(r));
    }
    expect([lan, e.flySword]).toEqual([1, undefined]);
    s.sync(e, "ngu_bay", "down", 0, 0, 0, mau(1), SWORD_RETRY_MS);
    expect(lan).toBe(2);
  });
});

describe("giảm chuyển động", () => {
  it("khung đầu của hai thế bay: kiếm và thân cùng cao đúng FLY_LIFT_PX (thân nhấc cố định, kiếm đứng ở khung đầu)", () => {
    const body = json("avatar-v2/40x52/anchors.json").khung_hinh;
    for (const st of ["ngu_bay", "ngu_lo_lung"])
      for (const h of T.huong) {
        expect(T.khung[st]![h]![0]![2], `${st} ${h}: kiếm`).toBe(-FLY_LIFT_PX);
        expect(body[h][st][0].doi[2], `${st} ${h}: thân`).toBe(FLY_LIFT_PX);
      }
  });
});
