// Khung xem trước chiêu (#3875): kịch bản thuần chạy với MỌI chiêu thật + tờ thật, và vỏ canvas với trình duyệt giả (nạp đúng một tờ, dừng khi khuất, `destroy` dọn sạch).
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LEARNABLE_SKILLS, SKILL_BY_ID } from "@tien-gioi/shared";
import { BODY_FOOT_Y } from "./gfx/body-pack";
import { parseHuManifest } from "./gfx/fx/hu-store";
import { previewSpec } from "./look-preview";
import { CHAN_Y, mountSkillPreview, ngoaiHinh, type MoiTruong } from "./xem-truoc-chieu";
import {
  NGHI_SAU_MS,
  TI_LE_KHUNG,
  dungCanh,
  lucDungYen,
  tamHinh,
  RONG_TOI_DA,
  vungNhin,
} from "./xem-truoc-chieu-canh";

const doc = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
const keRaw: unknown = JSON.parse(doc("../public/assets/fx-hu/manifest.json"));
const to = parseHuManifest(keRaw)!.sheets;
const canhCua = (id: string) => dungCanh(SKILL_BY_ID[id]!, to[id]!)!;

describe("kịch bản: mọi chiêu học được", () => {
  it("chiêu nào cũng dựng được cảnh, có hình trong lúc ra chiêu và hết hình lúc nghỉ", () => {
    for (const d of LEARNABLE_SKILLS) {
      const c = dungCanh(d, to[d.id]!);
      expect(c, d.id).toBeDefined();
      expect(c!.hinh(c!.dap - 1), d.id).toEqual([]);
      expect(c!.hinh(c!.dap + 90).length, d.id).toBe(1);
      expect(c!.hinh(c!.vong - NGHI_SAU_MS), d.id).toEqual([]);
      expect(c!.vong, d.id).toBeLessThan(9000);
      for (let t = 0; t < c!.vong; t += 40)
        for (const v of c!.hinh(t)) {
          expect(v.k >= 0 && v.k < to[d.id]!.frames, `${d.id} khung ${v.k}`).toBe(true);
          expect([v.x, v.y, v.sx, v.sy, v.mo].every(Number.isFinite), d.id).toBe(true);
        }
    }
  });

  it("chiêu có sát thương thì quái trúng ít nhất một lần trong vòng; chiêu không sát thương thì không bao giờ", () => {
    for (const d of LEARNABLE_SKILLS) {
      const { trung, dap, vong } = canhCua(d.id);
      if (d.mult > 0) expect(trung.length, d.id).toBeGreaterThan(0);
      else expect(trung, d.id).toEqual([]);
      for (const t of trung) expect(t > dap && t < vong, d.id).toBe(true);
    }
  });

  it("quái đứng trong tầm thật của chiêu có sát thương", () => {
    for (const d of LEARNABLE_SKILLS) {
      if (d.mult <= 0 || d.range <= 0) continue;
      const { quai } = canhCua(d.id);
      const tam =
        d.shape === "zone" || d.shape === "trap" || d.shape === "totem"
          ? (d.reach ?? 0) + d.range
          : tamHinh(d);
      expect(quai.x, d.id).toBeLessThanOrEqual(Math.max(44, tam));
    }
  });

  it("vùng nhìn 16:9 ôm trọn người, quái, và không rộng quá cỡ khung điện thoại", () => {
    for (const d of LEARNABLE_SKILLS) {
      const c = canhCua(d.id);
      const n = vungNhin(c, to[d.id]!);
      expect(Math.abs(n.w / n.h - TI_LE_KHUNG), d.id).toBeLessThan(0.03);
      expect(n.x <= -20 && n.x + n.w >= c.quai.x + 20, d.id).toBe(true);
      expect(n.y <= -55 && n.y + n.h >= 12, d.id).toBe(true);
      expect(n.w, d.id).toBeLessThanOrEqual(RONG_TOI_DA);
      for (let t = 0; t < c.vong; t += 50) {
        const x = c.nguoiX(t);
        expect(x - 20 >= n.x && x + 20 <= n.x + n.w, `${d.id} lúc ${t}`).toBe(true);
      }
    }
  });

  it("hình chiêu lệch hẳn một bên: khung theo hình nhưng vẫn giữ trọn người và quái", () => {
    const goc = canhCua("hoa_van_kiem");
    const info = to.hoa_van_kiem!;
    for (const [dx, dy] of [
      [900, 0],
      [-900, 0],
      [0, 700],
      [0, -700],
    ] as const) {
      const c = { ...goc, hinh: (t: number) => goc.hinh(t).map((v) => ({ ...v, x: v.x + dx, y: v.y + dy })) }; // prettier-ignore
      const n = vungNhin(c, info);
      expect(n.x <= -20 && n.x + n.w >= c.quai.x + 20, `${dx}`).toBe(true);
      expect(n.y <= -55 && n.y + n.h >= 12, `${dy}`).toBe(true);
    }
  });

  it("đứng yên thì vẫn thấy hình chiêu", () => {
    for (const d of LEARNABLE_SKILLS) {
      const c = canhCua(d.id);
      expect(c.hinh(lucDungYen(c)).length, d.id).toBe(1);
    }
  });

  it("chiêu vận: hình chỉ hiện sau khi vận xong; bẫy chỉ nổ sau lúc chờ; lao thì người tới đúng quãng", () => {
    const van = LEARNABLE_SKILLS.find((d) => (d.windupMs ?? 0) > 0)!;
    expect(canhCua(van.id).dap).toBeGreaterThanOrEqual(van.windupMs!);
    const bay = LEARNABLE_SKILLS.find((d) => d.shape === "trap")!;
    const b = canhCua(bay.id);
    expect(b.trung[0]! - b.dap).toBeGreaterThanOrEqual(400);
    const lao = LEARNABLE_SKILLS.find((d) => d.shape === "dash")!;
    const l = canhCua(lao.id);
    expect([l.nguoiX(0), l.nguoiX(l.vong)]).toEqual([0, lao.reach]);
  });

  it("tầm hình khớp `fxRange` của máy chủ", () => {
    const ma = doc("../../server/src/systems/cast.ts");
    const than = /function fxRange\(def: SkillDef\): number \{([\s\S]*?)\n\}/.exec(ma)?.[1];
    expect(than?.replace(/\s+/g, " ").trim()).toBe(
      'if (def.shape === "ground") return (def.reach ?? 0) + def.range; if (def.shape === "dash") return def.reach ?? 0; return def.range;',
    );
    expect(tamHinh({ shape: "ground", range: 30, reach: 100 })).toBe(130);
    expect(tamHinh({ shape: "dash", range: 0, reach: 160 })).toBe(160);
    expect(tamHinh({ shape: "cone", range: 90 })).toBe(90);
  });

  it("tờ không khớp hình của chiêu: không dựng (nơi gọi hiện chữ)", () => {
    expect(dungCanh(SKILL_BY_ID.loi_lien_chau!, to.hoa_van_kiem!)).toBeUndefined();
  });
});

// ---------------------------------------------------------------- vỏ canvas
class Canvas {
  width = 0;
  height = 0;
  className = "";
  go = false;
  ve = 0;
  attrs: Record<string, string> = {};
  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
  }
  remove() {
    this.go = true;
  }
  getContext() {
    const dem = () => this.ve++;
    return new Proxy({} as Record<string, unknown>, {
      get: (o, k: string) => o[k] ?? (k === "drawImage" ? dem : () => {}),
      set: (o, k: string, v) => ((o[k] = v), true),
    });
  }
}

function gia(id: string) {
  const hang: (() => void)[] = [];
  const cvs: Canvas[] = [];
  const anh: string[] = [];
  const e = to[id];
  let gio = 0;
  let bao: (v: boolean) => void = () => {};
  const thoi = vi.fn();
  const caf = vi.fn(() => void hang.splice(0));
  const host = { dataset: {} as Record<string, string>, con: [] as Canvas[], append(c: Canvas) { this.con.push(c); } }; // prettier-ignore
  const mt: MoiTruong = {
    json: async (u) => (u.includes("fx-hu") ? keRaw : { frames: { "mon-lang": { frame: { x: 0, y: 0, w: 40, h: 40 } } } }), // prettier-ignore
    anh: async (u) => {
      anh.push(u);
      return { width: (e?.w ?? 1) * (e?.frames ?? 1), height: e?.h ?? 1 } as never;
    },
    canvas: () => {
      const c = new Canvas();
      cvs.push(c);
      return c as never;
    },
    kho: async () => ({ register: () => "k", latest: (k) => k, assets: () => null }),
    now: () => gio,
    raf: (f) => hang.push(f),
    caf,
    theoDoi: (_el, f) => {
      bao = f;
      return thoi;
    },
  };
  return {
    mt, host, hang, cvs, anh, thoi, caf,
    hien: (v: boolean) => bao(v),
    /** Chạy một khung sau `ms`. */
    buoc: (ms: number) => {
      gio += ms;
      hang.splice(0).forEach((f) => f());
    },
    mo: (x: Partial<Parameters<typeof mountSkillPreview>[1]> = {}) =>
      mountSkillPreview(host as never, { skillId: id, look: { gender: "nu", look: {} as never }, damage: 9, reducedMotion: false, ...x }, mt), // prettier-ignore
  }; // prettier-ignore
}
const cho = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
};

describe("mountSkillPreview", () => {
  let g: ReturnType<typeof gia>;
  beforeEach(() => void (g = gia("hoa_van_kiem")));

  it("chỉ nạp đúng MỘT tờ chiêu, chạy vòng lặp khi hiện, nhãn đọc được cho trình đọc màn hình", async () => {
    g.mo();
    expect(g.host.dataset.xemTruoc).toBe("loading");
    g.hien(true);
    await cho();
    expect(g.host.dataset.xemTruoc).toBe("ready");
    expect(g.anh.filter((u) => u.includes("fx-hu"))).toEqual(["/assets/fx-hu/hoa_van_kiem.png"]);
    expect(g.cvs[0]!.attrs["aria-label"]).toContain(SKILL_BY_ID.hoa_van_kiem!.name);
    for (let i = 0; i < 400; i++) g.buoc(16); // qua nhiều vòng vẫn chạy tiếp
    expect(g.hang.length).toBe(1);
    expect(g.cvs[0]!.ve).toBeGreaterThan(400);
  });

  it("khuất thì dừng hẳn vòng vẽ, hiện lại thì chạy tiếp", async () => {
    g.mo();
    g.hien(true);
    await cho();
    g.hien(false);
    expect(g.hang.length).toBe(0);
    g.hien(true);
    expect(g.hang.length).toBe(1);
  });

  it("giảm chuyển động: dừng sau khi có hình, không lặp mãi", async () => {
    g.mo({ reducedMotion: true });
    g.hien(true);
    await cho();
    g.buoc(16);
    expect(g.cvs[0]!.ve).toBeGreaterThan(0);
    g.buoc(5000); // hình nhân vật không bao giờ về: thôi chờ
    expect(g.hang.length).toBe(0);
  });

  it("destroy: dừng vòng, thôi theo dõi, gỡ và trả bộ nhớ canvas; gọi hai lần không sao", async () => {
    const p = g.mo();
    g.hien(true);
    await cho();
    p.destroy();
    p.destroy();
    expect(g.caf).toHaveBeenCalledTimes(1);
    expect(g.thoi).toHaveBeenCalledTimes(1);
    expect([g.cvs[0]!.go, g.cvs[0]!.width, g.cvs[0]!.height]).toEqual([true, 0, 0]);
    expect(g.host.dataset.xemTruoc).toBeUndefined();
    g.hien(true);
    expect(g.hang.length).toBe(0);
  });

  it("destroy lúc ảnh còn đang tải: ảnh về sau không dựng lại gì", async () => {
    const p = g.mo();
    g.hien(true);
    p.destroy();
    await cho();
    expect(g.hang.length).toBe(0);
    expect(g.host.dataset.xemTruoc).toBeUndefined();
    expect(g.cvs[0]!.width).toBe(0);
  });

  it("id lạ hoặc độc, tờ lệch cỡ, mạng hỏng: trạng thái `missing`, không ném", async () => {
    for (const id of ["constructor", "__proto__", "khong_co"]) {
      const x = gia(id);
      x.mo();
      await cho();
      expect(x.host.dataset.xemTruoc, id).toBe("missing");
      expect(x.anh, id).toEqual([]);
    }
    g.mt.anh = async () => ({ width: 3, height: 3 }) as never;
    g.mo();
    await cho();
    expect(g.host.dataset.xemTruoc).toBe("missing");
    const h = gia("hoa_van_kiem");
    h.mt.json = () => Promise.reject(new Error("mạng"));
    h.mo();
    await cho();
    expect(h.host.dataset.xemTruoc).toBe("missing");
  });

  it("kho hình nhân vật hỏng: vẫn xem được chiêu, không để lỗi trôi ra ngoài", async () => {
    const troi = vi.fn();
    process.on("unhandledRejection", troi);
    g.mt.kho = () => Promise.reject(new Error("kho"));
    g.mo();
    g.hien(true);
    await cho();
    await new Promise((ok) => setTimeout(ok, 0));
    process.off("unhandledRejection", troi);
    expect(troi).not.toHaveBeenCalled();
    g.buoc(16);
    expect(g.host.dataset.xemTruoc).toBe("ready");
    expect(g.cvs[0]!.ve).toBeGreaterThan(0);
  });

  it("đường chân và yêu cầu ngoại hình khớp phần còn lại của game", () => {
    expect(CHAN_Y).toBe(BODY_FOOT_Y);
    for (const robe of [undefined, "", "ao_la", 5])
      expect(ngoaiHinh({ gender: "nam", look: {} as never, robe, weapon: robe })).toEqual(
        previewSpec("nam", {} as never, robe, robe),
      );
  });
});
