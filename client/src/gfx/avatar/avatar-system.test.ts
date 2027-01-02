// Hệ ngoại hình theo lớp (mục 81, L2 / #1999): kho ảnh + controller trên cảnh GIẢ, PNG + bảng neo THẬT của mẫu L0.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { AVATAR_FRAME, defaultLook, encodeLook, type Gender } from "@tien-gioi/shared";
import type { RawImage } from "./compose";
import type { AvatarControllerScene, AvatarUser } from "./avatar-controller";
import {
  AVATAR_PAGE_COLS,
  AVATAR_PAGE_LINES,
  AVATAR_TIER_BUDGET,
  AvatarSystem,
  CAST_WARM_MS,
  type AvatarPlayerView,
} from "./avatar-system";
import { readPerfExtras } from "../perf-overlay";
import { AVATAR_STORE_CAP_MB, AvatarLayerStore } from "./layer-store";
import { RowAtlas } from "./row-atlas";
import { AVATAR_ART_L0 } from "./look-assets";
import type { PageTexture } from "./row-surface";

const dir = fileURLToPath(
  new URL(`../../../../docs/art/ngoai-hinh/l0/${AVATAR_ART_L0.size}/`, import.meta.url),
);
/** Tệp lớp nằm ở một trong hai thư mục nguồn: bộ mẫu (`l0`) hoặc y phục theo bậc áo bào (`y-phuc`, người không mặc áo bào dùng `vai_tho`). */
const dirYPhuc = dir.replace("/l0/", "/y-phuc/");
const pathOf = (name: string) => (fs.existsSync(dir + name) ? dir + name : dirYPhuc + name);
let decodePNG: (b: Buffer) => RawImage;
beforeAll(async () => {
  const s = (await import(
    fileURLToPath(new URL("../../../scripts/avatar/surface.mjs", import.meta.url))
  )) as { decodePNG: typeof decodePNG };
  decodePNG = s.decodePNG;
});

function fakeScene() {
  const pages = new Map<string, number>(); // khoá trang -> số lần refresh
  const sizes = new Map<string, [number, number]>(); // khoá trang -> cỡ canvas (px)
  const anims = new Map<string, unknown>();
  const texs = new Map<string, PageTexture>();
  const scene: AvatarControllerScene = {
    textures: {
      createCanvas: (k, w, h) => {
        pages.set(k, 0);
        sizes.set(k, [w, h]);
        const t: PageTexture = {
          getContext: () => ({
            createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
            putImageData: () => undefined,
          }),
          add: () => undefined,
          remove: () => true,
          refresh: () => void pages.set(k, (pages.get(k) ?? 0) + 1),
        };
        texs.set(k, t);
        return t;
      },
      get: (k) => texs.get(k)!,
      exists: (k) => pages.has(k),
      remove: (k) => void (pages.delete(k), texs.delete(k)),
    },
    anims: {
      exists: (k) => anims.has(k),
      create: (c) => void anims.set(c.key, c),
      remove: (k) => void anims.delete(k),
    },
  };
  return { scene, pages, anims, sizes };
}

const view = (gender: Gender = "nam", robe = "", weapon = ""): AvatarPlayerView => ({
  look: "",
  gender,
  robe,
  weapon,
});

function make(tier: "low" | "mid" | "high" | "ultra" = "mid", anchorsFile = dir + "anchors.json") {
  const f = fakeScene();
  const urls: string[] = [];
  const sys = new AvatarSystem({
    scene: f.scene,
    tier,
    manifest: { ...AVATAR_ART_L0, outfitItems: [] }, // áo theo tên món (#2378) bật theo tick: các ca ở đây xét bộ theo BẬC
    baseUrl: "/assets/avatar/",
    fetchJson: async (url) => {
      urls.push(url);
      return JSON.parse(fs.readFileSync(anchorsFile, "utf-8"));
    },
    decode: async (url) => {
      urls.push(url);
      return decodePNG(fs.readFileSync(pathOf(url.slice(url.lastIndexOf("/") + 1))));
    },
  });
  return { sys, urls, ...f };
}
const flush = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};
/** Bộ ghép hỏi tờ lớp của các khoá này (trong game: lúc dựng hàng đầu tiên của người có chỗ ngồi, #4028) rồi chờ tờ về. */
const load = async (sys: AvatarSystem, ...keys: string[]) => {
  for (const k of keys) sys.store.assets(k);
  await flush();
};
/** Chạy `tick` vài khung (ghép + tải trang lên). */
const ticks = (sys: AvatarSystem, from: number, n = 4) => {
  for (let i = 0; i < n; i++) sys.tick(from + i * 50);
};

describe("AvatarSystem", () => {
  it("kho ảnh TIÊM VÀO (dùng chung với màn tạo nhân vật) được dùng đúng: cùng đối tượng, không dựng kho riêng, không tải lại khi kho đã nạp", async () => {
    const urls: string[] = [];
    const shared = new AvatarLayerStore({
      manifest: AVATAR_ART_L0,
      baseUrl: "/assets/avatar/",
      fetchJson: async (url) => {
        urls.push(url);
        return JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8"));
      },
      decode: async (url) => {
        urls.push(url);
        return decodePNG(fs.readFileSync(pathOf(url.slice(url.lastIndexOf("/") + 1))));
      },
    });
    // màn tạo nhân vật nạp trước
    const spec = {
      gender: "nam" as Gender,
      look: defaultLook("nam"),
      defaults: { main: 0xc9d6e6, sub: 0x2f5fa8 },
      bac: 0, // người mới tạo chưa có pháp bào = Phàm Nhân, như `previewSpec` và như trong game (`robeBacOf("")`)
    };
    const key = shared.register(spec);
    await flush();
    const loaded = urls.length;
    expect(loaded).toBeGreaterThan(0);
    expect(shared.assets(key)).not.toBeNull();
    // vào game: hệ ngoại hình dùng ĐÚNG kho đó; hỏi cùng ngoại hình thì KHÔNG tải lại tệp nào
    const f = fakeScene();
    const sys = new AvatarSystem({ scene: f.scene, tier: "mid", store: shared });
    expect(sys.store).toBe(shared);
    expect(sys.lookKeyFor(view("nam"))).toBe(key);
    await flush();
    expect(urls).toHaveLength(loaded);
  });

  it("tóc bạc theo tuổi (#3351): `grey` 1..3 đổi khoá ngoại hình và KHÔNG tải thêm tệp; thiếu / số lạ như chưa bạc", async () => {
    const { sys, urls } = make();
    const den = sys.lookKeyFor(view());
    await load(sys, den);
    const daTai = urls.length;
    expect(daTai).toBeGreaterThan(0);
    const bac = [1, 2, 3].map((grey) => sys.lookKeyFor({ ...view(), grey }));
    expect(new Set([den, ...bac]).size).toBe(4);
    for (const grey of [undefined, 0, 4, -1, "2", NaN])
      expect(sys.lookKeyFor({ ...view(), grey }), String(grey)).toBe(den);
    await load(sys, den, ...bac);
    expect(urls).toHaveLength(daTai);
  });

  it("áo bào theo tên món (#2378): món đã bật thì xin đúng tờ của món, gói chưa bật món nào thì xin tờ theo bậc", () => {
    for (const [bat, tep] of [
      [["suong_ho_bao"], "outfit-suong_ho_bao-nu.png"],
      [[], "outfit-kim_van-nu.png"],
    ] as const) {
      const urls: string[] = [];
      const manifest = { ...AVATAR_ART_L0, outfitItems: bat };
      const sys = new AvatarSystem({
        scene: fakeScene().scene,
        tier: "mid",
        manifest,
        fetchJson: async () => ({}),
        decode: async (url) => {
          urls.push(url.slice(url.lastIndexOf("/") + 1));
          return null;
        },
      });
      sys.store.assets(sys.lookKeyFor(view("nu", "suong_ho_bao")));
      expect(urls.filter((u) => u.startsWith("outfit-"))).toEqual([tep]);
    }
  });

  it("tờ áo theo tên món lỗi rồi tải lại được: người đang đứng đó đổi sang áo mới mà KHÔNG cần đổi đồ, trong lúc chờ vẫn hiện hình cũ (#2378)", async () => {
    const MON = "outfit-suong_ho_bao-nam.png";
    let hong = true;
    let gio = 0;
    const store = new AvatarLayerStore({
      manifest: { ...AVATAR_ART_L0, outfitItems: ["suong_ho_bao"] },
      baseUrl: "/assets/avatar/",
      retryMs: 1000,
      clock: () => gio,
      fetchJson: async () => JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8")),
      decode: async (url) => {
        const f = url.slice(url.lastIndexOf("/") + 1);
        if (f !== MON) return decodePNG(fs.readFileSync(pathOf(f)));
        return hong ? null : decodePNG(fs.readFileSync(pathOf("outfit-tien_bao-nam.png")));
      },
    });
    const sys = new AvatarSystem({ scene: fakeScene().scene, tier: "mid", store });
    const k = sys.lookKeyFor(view("nam", "suong_ho_bao"));
    const user: AvatarUser = {};
    const khung = (t: number) => {
      const f = sys.frame(user, k, "idle", "down", user.shown !== undefined, t);
      sys.tick(t);
      return f;
    };
    for (let i = 0; i < 8; i++) {
      khung(i * 50);
      await flush();
    }
    const cu = khung(450);
    expect(cu.step).toBe("use");
    hong = false;
    gio = 1001;
    const buoc: string[] = [];
    let moi = cu;
    for (let i = 10; i < 20; i++) {
      moi = khung(i * 50);
      buoc.push(moi.step);
      await flush();
    }
    expect(buoc).not.toContain("fallback"); // không nháy về bản dựng sẵn
    expect(moi.step).toBe("use");
    expect(moi.anim!.key).not.toBe(cu.anim!.key);
  });

  it("bậc chất lượng: số trang 2 / 4 / 8 / 16 tăng dần, ngân sách ghép không giảm; trang nhỏ hơn 1 MB cỡ 1024x1024", () => {
    const t = (["low", "mid", "high", "ultra"] as const).map((k) => AVATAR_TIER_BUDGET[k]);
    expect(t.map((x) => x.maxPages)).toEqual([2, 4, 8, 16]);
    for (let i = 1; i < t.length; i++) {
      expect(t[i].budgetMs).toBeGreaterThanOrEqual(t[i - 1].budgetMs);
      expect(t[i].maxRows).toBeGreaterThanOrEqual(t[i - 1].maxRows);
    }
    // giãn cách tải trang giảm dần theo bậc (máy yếu gộp nhiều hơn), bậc cao nhất không giãn
    expect(t.map((x) => x.uploadGapMs)).toEqual([100, 67, 34, 0]);
    expect(AVATAR_PAGE_COLS * AVATAR_FRAME.w * AVATAR_PAGE_LINES * AVATAR_FRAME.h).toBeLessThan(
      1024 * 1024,
    );
  });

  it("cỡ trang atlas theo cỡ U 40x52 (mục 89): nhẹ hơn trang cũ 21 x 8 ô 48x64 (2,06 MB) và vừa trọn bộ L0 (idle + walk + slash x ba hướng) cho >= 4 người / trang", () => {
    expect(AVATAR_FRAME).toEqual({ w: 40, h: 52 });
    const pageW = AVATAR_FRAME.w * AVATAR_PAGE_COLS;
    const pageH = AVATAR_FRAME.h * AVATAR_PAGE_LINES;
    expect(pageW).toBeLessThanOrEqual(1024);
    expect(pageW * pageH * 4).toBeLessThan(1008 * 512 * 4); // nhẹ hơn trang của cỡ 48x64 (tải lại CẢ trang mỗi lần refresh)
    const atlas = new RowAtlas({
      cellW: AVATAR_FRAME.w,
      cellH: AVATAR_FRAME.h,
      pageW,
      pageH,
      maxPages: 1,
    });
    const rows = [4, 4, 4, 6, 6, 6, 5, 5, 5]; // idle / walk / slash x down / up / right (số khung theo AVATAR_ANIMS)
    let people = 0;
    for (;;) {
      let ok = true;
      for (const [i, n] of rows.entries())
        if (!atlas.acquire(`p${people}|${i}`, n, 0)) {
          ok = false;
          break;
        }
      if (!ok) break;
      people++;
    }
    expect(people).toBeGreaterThanOrEqual(4); // cỡ cũ 21 x 8 chỉ vừa 3 người
  });

  it("chỗ ngồi của bậc chất lượng ĐẾN được controller (#2137): bậc Thấp 12 chỗ; người thứ 13 chỉ cướp được chỗ khi gần hơn người yếu nhất QUÁ đệm 96 px", () => {
    const { sys } = make("low");
    const key = sys.lookKeyFor(view());
    const walk = (u: AvatarUser, now: number, prio: number) =>
      sys.frame(u, key, "walk", "down", false, now, prio);
    const seated = Array.from({ length: 12 }, () => ({}) as AvatarUser);
    for (const u of seated) walk(u, 0, -200); // 12 người cùng cách 200 px: đầy chỗ
    expect(sys.controller.stats()).toMatchObject({ seated: 12, seatCap: 12 });
    const near: AvatarUser = {};
    walk(near, 5000, -150); // hơn người yếu nhất 50 px < đệm 96: không cướp
    expect(near.seatedAt).toBeUndefined();
    walk(near, 5300, -120); // hơn 80 px < 96: vẫn không
    expect(near.seatedAt).toBeUndefined();
    walk(near, 5600, -100); // hơn 100 px > 96: cướp
    expect(near.seatedAt).toBe(5600);
    expect(sys.controller.stats()).toMatchObject({ seated: 12, seatSwaps: 1 });
  });

  it("giãn cách tải trang của bậc chất lượng ĐẾN được controller: bậc Thấp, hàng ghép thứ hai trong vòng 100 ms của lần tải trước phải chờ rồi mới hiện; bậc Cao nhất thì hiện ngay", async () => {
    for (const [tier, gap] of [
      ["low", 100],
      ["ultra", 0],
    ] as const) {
      const { sys } = make(tier);
      const k1 = sys.lookKeyFor(view("nam"));
      const k2 = sys.lookKeyFor(view("nu"));
      await load(sys, k1, k2);
      const u1: AvatarUser = {};
      const u2: AvatarUser = {};
      sys.frame(u1, k1, "idle", "down", false, 0);
      sys.tick(0); // ghép + tải trang NGAY (chưa tải gì từ trước)
      expect(sys.frame(u1, k1, "idle", "down", false, 1).step, tier).toBe("use");
      sys.frame(u2, k2, "idle", "down", false, 10);
      sys.tick(10); // ghép hàng thứ hai
      const early = sys.frame(u2, k2, "idle", "down", false, 20).step;
      expect(early, tier).toBe(gap === 0 ? "use" : "fallback");
      sys.tick(10 + gap + 1);
      expect(sys.frame(u2, k2, "idle", "down", false, 10 + gap + 2).step, tier).toBe("use");
    }
  });

  it("lookKeyFor: cùng ngoại hình + cùng áo -> CÙNG khoá (dùng chung hàng); khác giới / khác nhuộm -> khoá khác; chỉ nạp bảng neo, tờ lớp nạp khi bộ ghép hỏi (#4028)", async () => {
    const { sys, urls } = make();
    const a = sys.lookKeyFor(view());
    expect(sys.lookKeyFor(view())).toBe(a);
    expect(sys.lookKeyFor(view("nu"))).not.toBe(a);
    expect(sys.lookKeyFor({ ...view(), look: "!!rác!!" })).toBe(a); // chuỗi rác -> bộ khởi đầu của giới
    await flush();
    expect(urls.some((u) => u.endsWith("/anchors.json"))).toBe(true);
    expect(
      urls.filter((u) => u.endsWith(".png")),
      "chưa ai xin hàng",
    ).toEqual([]);
    await load(sys, a);
    expect(urls.filter((u) => u.endsWith(".png")).length).toBeGreaterThanOrEqual(7);
  });

  it("y phục theo BẬC áo bào (#2542): không mặc = vai_tho (Phàm Nhân); pháp bào bậc 1 = dao_bao, bậc 3 = kim_van, bậc 9 = tien_bao; mỗi bộ một khoá và nạp đúng tờ của mình", async () => {
    const { sys, urls } = make();
    const none = sys.lookKeyFor(view("nam", ""));
    const k1 = sys.lookKeyFor(view("nam", "tho_nhung_bao"));
    const k3 = sys.lookKeyFor(view("nam", "suong_ho_bao"));
    const k9 = sys.lookKeyFor(view("nam", "bao_hao_quang"));
    expect(new Set([none, k1, k3, k9]).size).toBe(4);
    // hai pháp bào cùng bậc khác màu: khác khoá (màu gốc theo pháp bào) nhưng cùng một tờ y phục
    expect(sys.lookKeyFor(view("nam", "xich_lan_bao"))).not.toBe(
      sys.lookKeyFor(view("nam", "bao_lan_giao")),
    );
    await load(sys, none, k1, k3, k9);
    const outfits = urls
      .filter((u) => /\/outfit-/.test(u))
      .map((u) => u.slice(u.lastIndexOf("/") + 1));
    for (const f of ["vai_tho", "dao_bao", "kim_van", "tien_bao"])
      expect(outfits, f).toContain(`outfit-${f}-nam.png`);
    // mỗi tờ nạp ĐÚNG MỘT lần dù nhiều người dùng chung
    expect(new Set(outfits).size).toBe(outfits.length);
  });

  it("kiếm theo VŨ KHÍ đang trang bị (#2001): mỗi vũ khí một khoá và nạp đúng tờ kiếm của mình; không trang bị / vũ khí không có hình dùng kiếm mẫu (cùng khoá)", async () => {
    const { sys, urls } = make();
    const none = sys.lookKeyFor(view("nam", "", ""));
    const han = sys.lookKeyFor(view("nam", "", "han_vu_kiem"));
    const ho = sys.lookKeyFor(view("nam", "", "hac_ho_kiem"));
    expect(new Set([none, han, ho]).size).toBe(3);
    expect(sys.lookKeyFor(view("nam", "", "khong_co_vu_khi_nay"))).toBe(none);
    expect(sys.lookKeyFor({ look: "", gender: "nam" })).toBe(none); // chưa biết vũ khí (không truyền): kiếm mẫu
    await load(sys, none, han, ho);
    const kiem = urls
      .filter((u) => /\/weapon-/.test(u))
      .map((u) => u.slice(u.lastIndexOf("/") + 1));
    for (const f of ["1", "han_vu_kiem", "hac_ho_kiem"])
      expect(kiem, f).toContain(`weapon-${f}.png`);
    expect(new Set(kiem).size).toBe(kiem.length); // mỗi tờ nạp ĐÚNG MỘT lần
  });

  it("dựng hệ là TẠO TRƯỚC các trang đầu (màn tải): đủ `AVATAR_PREWARM_PAGES` nhưng không vượt trần trang của bậc (Thấp 2, các bậc còn lại 4); chưa ghép hàng nào (#2594)", () => {
    const names = (n: number) => Array.from({ length: n }, (_, i) => `avatar-page-${i}`);
    expect([...make("low").pages.keys()].sort()).toEqual(names(2));
    for (const tier of ["mid", "high", "ultra"] as const)
      expect([...make(tier).pages.keys()].sort(), tier).toEqual(names(4));
    expect(make("mid").sys.controller.stats().composed).toBe(0);
  });

  it("chưa nạp xong: fallback (người vẫn hiện bằng bản dựng sẵn); nạp + ghép + tải trang xong: use, hoạt ảnh Phaser đã đăng ký, trang đã tải lên", async () => {
    const { sys, anims, pages } = make();
    const key = sys.lookKeyFor(view());
    const user: AvatarUser = {};
    expect(sys.frame(user, key, "idle", "down", false, 0).step).toBe("fallback");
    ticks(sys, 0, 1); // bộ ghép xin tờ
    await flush();
    let r = sys.frame(user, key, "idle", "down", false, 0);
    expect(r.step).toBe("fallback"); // ảnh đã về nhưng hàng chưa ghép
    ticks(sys, 0);
    r = sys.frame(user, key, "idle", "down", false, 200);
    expect(r.step).toBe("use");
    expect(r.anim && anims.has(r.anim.key)).toBe(true);
    expect(r.anim?.flip).toBe(false);
    expect([...pages.values()].some((n) => n > 0)).toBe(true);
    // hướng trái = lật hàng `right`
    sys.frame(user, key, "walk", "left", true, 250); // xin hàng: chưa ghép
    ticks(sys, 300);
    r = sys.frame(user, key, "walk", "left", true, 500);
    expect(r.step).toBe("use");
    expect(r.anim?.flip).toBe(true);
  });

  it("gói L0 có hình hurt / die / meditate / run (#2002): mỗi trạng thái xin ĐÚNG hàng của mình", async () => {
    const { sys } = make();
    const key = sys.lookKeyFor(view());
    const user: AvatarUser = {};
    await load(sys, key);
    sys.frame(user, key, "idle", "down", false, 0);
    ticks(sys, 0);
    for (const st of ["hurt", "die", "meditate", "run"] as const) {
      sys.frame(user, key, st, "down", true, 300);
      ticks(sys, 300);
      const g = sys.frame(user, key, st, "down", true, 700);
      expect(g.state, st).toBe(st);
      expect(["use", "keep"], st).toContain(g.step);
    }
  });

  it("trạng thái KHÔNG có hình (gói cũ thiếu die): fallback và THẢ hàng đang giữ", async () => {
    const { sys } = make();
    const key = sys.lookKeyFor(view());
    const user: AvatarUser = {};
    await load(sys, key);
    sys.frame(user, key, "idle", "down", false, 0);
    ticks(sys, 0);
    expect(user.want).toBeDefined();
    const die = (sys as unknown as { states: Set<string> }).states;
    die.delete("die");
    const f = sys.frame(user, key, "die", "down", true, 220);
    expect(f).toEqual({ step: "fallback", anim: null, state: null });
    expect(user.want).toBeUndefined();
  });

  it("đang hiện bằng hình ghép mà hàng của trạng thái mới chưa ghép xong: keep (không nhảy về bản dựng sẵn giữa đòn); ghép xong thì use", async () => {
    const { sys } = make();
    const key = sys.lookKeyFor(view());
    const user: AvatarUser = {};
    await load(sys, key);
    sys.frame(user, key, "idle", "down", false, 0);
    ticks(sys, 0);
    expect(sys.frame(user, key, "idle", "down", false, 200).step).toBe("use");
    const first = sys.frame(user, key, "slash", "down", true, 210);
    expect(first.step).toBe("keep");
    ticks(sys, 300);
    expect(sys.frame(user, key, "slash", "down", true, 500).step).toBe("use");
  });

  it("offsets: null tới khi bảng neo về, rồi trả độ lệch theo bảng neo (chân khớp mặt đất, nhãn dời lên theo phần cao thêm), cùng đối tượng ở lần sau", async () => {
    const { sys } = make();
    expect(sys.offsets()).toBeNull();
    sys.lookKeyFor(view());
    await flush();
    const o = sys.offsets()!;
    expect(o).not.toBeNull();
    expect(o.baseY).toBe(-17); // gói L0 cỡ U 40x52 (cỡ 48x64 trước đây: -22)
    expect(o.extraH).toBeGreaterThan(0);
    expect(o.labelY).toBe(-54 - o.extraH);
    expect(sys.offsets()).toBe(o);
  });

  it("unbind thả hàng; destroy gỡ trang và hoạt ảnh khỏi cảnh", async () => {
    const { sys, pages } = make();
    const key = sys.lookKeyFor(view());
    const user: AvatarUser = {};
    await load(sys, key);
    sys.frame(user, key, "idle", "down", false, 0);
    ticks(sys, 0);
    expect(sys.frame(user, key, "idle", "down", false, 200).step).toBe("use");
    sys.unbind(user);
    expect(user.want).toBeUndefined();
    expect(pages.size).toBeGreaterThan(0);
    sys.destroy();
    expect(pages.size).toBe(0);
  });

  it("lớp phủ ?perf=1: dòng `av` đăng ký lúc dựng, đọc số đo của controller, gỡ khi destroy (dựng lại cảnh không để dòng cũ)", async () => {
    const { sys } = make("low");
    const line = () => readPerfExtras().find(([k]) => k === "av")?.[1];
    expect(line()).toBe("hàng 0 chờ 0 trang 0/2 ngồi 0/12 tải 0 ghép 0 (0 ms)");
    const key = sys.lookKeyFor(view());
    const user: AvatarUser = {};
    await load(sys, key);
    sys.frame(user, key, "idle", "down", false, 0);
    expect(line()).toMatch(/^hàng 0 chờ 1 trang 0\/2 ngồi 1\/12 tải 0 ghép 0 /); // đã xin, chưa ghép
    ticks(sys, 0);
    expect(line()).toMatch(/^hàng 1 chờ 0 trang 1\/2 ngồi 1\/12 tải 1 ghép 1 \(/);
    sys.destroy();
    expect(line()).toBeUndefined();
    // dựng hệ mới: dòng mới, số đếm mới; hệ cũ đã destroy KHÔNG gỡ nhầm dòng của hệ mới
    const second = make("low");
    expect(line()).toBe("hàng 0 chờ 0 trang 0/2 ngồi 0/12 tải 0 ghép 0 (0 ms)");
    sys.destroy();
    expect(line()).toBeDefined();
    second.sys.destroy();
    expect(line()).toBeUndefined();
  });

  it("keep CHỈ khi controller còn giữ hàng đang hiện: người chưa từng được trả hoạt ảnh (hoặc đã bị thả) mà cảnh báo `shown` thì rơi về bản dựng sẵn, không giữ hoạt ảnh có thể đã bị gỡ (#2134)", async () => {
    const { sys } = make();
    const key = sys.lookKeyFor(view());
    const user: AvatarUser = {};
    await load(sys, key);
    // cảnh tin là đang hiện (shown = true) nhưng controller không giữ hàng nào của người này: KHÔNG được `keep`
    expect(sys.frame(user, key, "idle", "down", true, 0).step).toBe("fallback");
    ticks(sys, 0);
    expect(sys.frame(user, key, "idle", "down", false, 200).step).toBe("use"); // lấy hàng thật
    expect(user.shown).toBeDefined();
    // đổi sang hàng chưa ghép: giữ hàng cũ -> keep
    expect(sys.frame(user, key, "walk", "right", true, 210).step).toBe("keep");
    // chờ quá hạn: controller thả hàng cũ -> phải về bản dựng sẵn
    expect(sys.frame(user, key, "walk", "right", true, 210 + 5000).step).toBe("fallback");
  });
});

describe("AvatarSystem.frame: hàng niệm chiêu của người ở xa có phiếu theo bậc (#2458)", () => {
  const poses = ["cast_thrust", "cast_sweep", "cast_raise", "cast_slam", "cast_channel"] as const;

  /** Người đã có chỗ ngồi (frame một hàng thường trước) ở khoảng cách `prio`. */
  const seated = (sys: AvatarSystem, key: string, prio: number): AvatarUser => {
    const u: AvatarUser = {};
    sys.frame(u, key, "walk", "down", false, 0, prio);
    return u;
  };

  it("phiếu theo bậc tăng dần, bậc Rất cao không giới hạn", () => {
    const b = AVATAR_TIER_BUDGET;
    expect(b.low.castRowsPerSec).toBeGreaterThan(0);
    expect(b.low.castRowsPerSec).toBeLessThan(b.mid.castRowsPerSec);
    expect(b.mid.castRowsPerSec).toBeLessThan(b.high.castRowsPerSec);
    expect(b.high.castRowsPerSec).toBeLessThan(b.ultra.castRowsPerSec);
    expect(Number.isFinite(b.ultra.castRowsPerSec)).toBe(false);
  });

  it("bậc Thấp: người xa chỉ có hai hàng niệm chiêu mới liền (burst), sau đó thân LÙI VỀ `slash` (frame trả state `slash` cho cả vệt); mình / người ngay cạnh không bị chặn", async () => {
    const { sys } = make("low");
    const key = sys.lookKeyFor(view());
    await flush();
    const far = seated(sys, key, -300);
    const got = poses.map((p) => sys.frame(far, key, p, "down", true, 100, -300).state);
    expect(got).toEqual(["cast_thrust", "cast_sweep", "slash", "slash", "slash"]);
    expect(sys.controller.stats()).toMatchObject({ castGranted: 2, castDenied: 3 });
    // mình (ưu tiên 0) và người ngay cạnh (-4) luôn được hàng niệm chiêu đúng tư thế, không tốn phiếu
    const me = seated(sys, key, 0);
    const near = seated(sys, key, -4);
    for (const p of poses) {
      expect(sys.frame(me, key, p, "down", true, 100, 0).state).toBe(p);
      expect(sys.frame(near, key, p, "down", true, 100, -4).state).toBe(p);
    }
    expect(sys.controller.stats().castGranted).toBe(2);
  });

  it("người CHƯA có chỗ ngồi lùi về `slash` mà không đốt phiếu; bậc Rất cao không chặn ai", async () => {
    const low = make("low");
    const key = sys0(low);
    await flush();
    const standing: AvatarUser = {}; // frame đầu tiên của họ: chưa ngồi nên cast bị chặn, slash xin chỗ ngồi
    expect(low.sys.frame(standing, key, "cast_thrust", "down", false, 0, -300).state).toBe("slash");
    expect(low.sys.controller.stats().castGranted).toBe(0);
    const ultra = make("ultra");
    const k2 = ultra.sys.lookKeyFor(view());
    await flush();
    const far = seated(ultra.sys, k2, -5000);
    for (const p of poses)
      expect(ultra.sys.frame(far, k2, p, "down", true, 100, -5000).state).toBe(p);
    expect(ultra.sys.controller.stats()).toMatchObject({ castGranted: 0, castDenied: 0 });
  });

  it("không đổi `slash` <-> `cast_*` giữa một đòn khi phiếu cộng lại (A, #2473); hết niệm chiêu (đi / đứng) thì lần niệm kế quyết định lại và có phiếu mới", async () => {
    const { sys } = make("low"); // 1 hàng / giây, burst 2
    const key = sys.lookKeyFor(view());
    await flush();
    for (const p of ["cast_sweep", "cast_raise"] as const) {
      const other = seated(sys, key, -300);
      expect(sys.frame(other, key, p, "down", true, 1000, -300).state).toBe(p); // dùng hết burst
    }
    const far = seated(sys, key, -300);
    const st = (now: number, p = "cast_thrust" as const) =>
      sys.frame(far, key, p, "down", true, now, -300).state;
    expect(st(1000)).toBe("slash"); // hết phiếu
    expect(st(2200)).toBe("slash"); // phiếu đã cộng lại (>= 1) nhưng lần niệm này đã chốt: không đổi giữa đòn
    expect(far.castDecision).toMatchObject({ allowed: false });
    sys.frame(far, key, "walk", "down", true, 2300, -300); // niệm xong: người đi bộ
    expect(far.castDecision).toBeUndefined();
    expect(st(2400)).toBe("cast_thrust"); // lần niệm mới: có phiếu
    expect(sys.controller.stats()).toMatchObject({ castGranted: 3, castDenied: 1 });
  });

  function sys0(m: ReturnType<typeof make>): string {
    return m.sys.lookKeyFor(view());
  }
  it("tám hướng (#2987): gói bản 1 (không hàng chéo) `diagonals(khoá)` = false, và hướng chéo bị LÙI về bốn phía cũ (đường chéo thuộc hướng ngang) nên không bao giờ xin hàng không tồn tại", async () => {
    const { sys } = make();
    const key = sys.lookKeyFor(view());
    expect(sys.diagonals(key)).toBe(false); // bảng neo chưa tải
    await load(sys, key);
    expect(sys.diagonals(key)).toBe(false); // gói L0 bản 1
    const a: AvatarUser = {};
    sys.frame(a, key, "walk", "down_left", true, 0);
    expect(a.want?.dir).toBe("right"); // down_left -> left -> hàng `right` (lật ở sprite)
    const b: AvatarUser = {};
    sys.frame(b, key, "walk", "up_right", true, 0);
    expect(b.want?.dir).toBe("right");
    ticks(sys, 0);
    const r = sys.frame(a, key, "walk", "down_left", true, 500);
    expect([r.step, r.anim?.flip]).toEqual(["use", true]);
  });

  it("tám hướng (#2987): gói có `diagonals` (gói thử v2 của N) thì `diagonals(khoá)` = true và hướng chéo xin ĐÚNG hàng chéo (`down_left` = hàng `down_right`, lật ở sprite)", async () => {
    const v2 = fileURLToPath(
      new URL("../../../../docs/art/ngoai-hinh/thu-v2/40x52/anchors.json", import.meta.url),
    );
    const { sys } = make("mid", v2);
    const key = sys.lookKeyFor(view());
    await flush();
    expect(sys.diagonals(key)).toBe(true);
    const a: AvatarUser = {};
    sys.frame(a, key, "walk", "down_left", true, 0);
    expect(a.want?.dir).toBe("down_right");
    const b: AvatarUser = {};
    sys.frame(b, key, "idle", "up_right", true, 0);
    expect(b.want?.dir).toBe("up_right");
  });
});

describe("gói v2 cạnh gói bản 1 (#2987)", () => {
  const v2Dir = fileURLToPath(
    new URL("../../../../docs/art/ngoai-hinh/thu-v2/40x52/", import.meta.url),
  );
  /** Bảng kê giống `manifest.json` thật của gói v2 nhưng chỉ các món có trong gói thử `thu-v2` (một y phục, tóc 1, mặt 1, kiếm 1, hài 1). Thiếu `chieu_cao` như gói thật. */
  const RAW_V2 = {
    phien_ban: 2,
    nhom: ["co_ban", "chieu"],
    mon: {
      body: ["nam", "nu"],
      boots: ["1"],
      face: ["1"],
      hair: ["1"],
      outfit: ["dao_bao"],
      weapon: ["1"],
    },
  };
  function makeV2(opts: { manifest?: unknown; manifestFails?: boolean } = {}) {
    const f = fakeScene();
    const urls: string[] = [];
    const sys = new AvatarSystem({
      scene: f.scene,
      tier: "mid",
      manifest: { ...AVATAR_ART_L0, outfitItems: [] },
      baseUrl: "/assets/avatar/",
      v2: {},
      fetchJson: async (url) => {
        urls.push(url);
        if (url.startsWith("/assets/avatar-v2/")) {
          if (url.endsWith("/manifest.json")) {
            if (opts.manifestFails) throw new Error("mạng đứt");
            return opts.manifest ?? RAW_V2;
          }
          return JSON.parse(fs.readFileSync(v2Dir + "anchors.json", "utf-8"));
        }
        return JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8"));
      },
      decode: async (url) => {
        urls.push(url);
        const name = url.slice(url.lastIndexOf("/") + 1);
        return decodePNG(
          fs.readFileSync(url.startsWith("/assets/avatar-v2/") ? v2Dir + name : pathOf(name)),
        );
      },
    });
    return { sys, urls, ...f };
  }
  /** Người mặc pháp bào bậc 1 (y phục `dao_bao`), tóc 1, mặt 1: đủ tờ ở gói thử. */
  const eligible = () => view("nam", "tho_nhung_bao");
  /** Tóc 12: chưa có ở v2 -> ở lại bản 1. */
  const ineligible = (): AvatarPlayerView => ({
    ...eligible(),
    look: encodeLook({ ...defaultLook("nam"), hair: 12 }),
  });

  it("có gói v2: ba chỗ mỗi trang (bậc Vừa 12), không có: giữ `seats` của bậc (24) (#2004)", () => {
    expect(makeV2().sys.controller.stats().seatCap).toBe(12);
    expect(make("mid").sys.controller.stats().seatCap).toBe(24);
  });

  it("chưa có bảng kê v2 thì không nạp tờ nào; về rồi người ĐỦ tờ đi thẳng v2, KHÔNG nạp tờ bản 1; người thiếu tờ nạp bản 1 (#3569)", async () => {
    const { sys, urls } = makeV2();
    const v1Png = () => urls.filter((u) => u.startsWith("/assets/avatar/") && u.endsWith(".png"));
    const k1 = sys.lookKeyFor(eligible());
    expect(k1.startsWith("v2:"), "chưa có bảng kê v2").toBe(false);
    expect(sys.diagonals(k1)).toBe(false);
    expect(v1Png(), "chưa biết gói thì chưa nạp").toEqual([]);
    await flush();
    const a: AvatarUser = {};
    sys.frame(a, k1, "walk", "down", true, 0); // đăng ký thẳng ở kho v2
    await flush(); // bảng neo v2 về
    sys.frame(a, k1, "walk", "down", true, 50);
    ticks(sys, 50); // bộ ghép xin tờ
    await flush();
    expect(urls.some((u) => /^\/assets\/avatar-v2\/.*\.png$/.test(u))).toBe(true);
    sys.frame(a, k1, "walk", "down", true, 100);
    expect(a.want?.lookKey.startsWith("v2:")).toBe(true);
    expect(sys.diagonals(k1)).toBe(true);
    const late: AvatarUser = {};
    sys.frame(late, sys.lookKeyFor(eligible()), "walk", "down", true, 100);
    expect(late.want?.lookKey.startsWith("v2:"), "đăng ký sau khi v2 đã về").toBe(true);
    expect(v1Png(), "người đủ tờ không kéo theo tờ bản 1").toEqual([]);
    // bảng neo bản 1 vẫn tải được cho độ lệch nhãn / thanh máu
    expect(sys.offsets()).toBeNull();
    await flush();
    expect(sys.offsets()).not.toBeNull();

    const k2 = sys.lookKeyFor(ineligible());
    const b: AvatarUser = {};
    sys.frame(b, k2, "walk", "down", true, 0);
    ticks(sys, 300);
    await flush();
    sys.frame(b, k2, "walk", "down", true, 100);
    expect(b.want?.lookKey.startsWith("v2:"), "tóc 12 -> ở lại bản 1").toBe(false);
    expect(v1Png().length).toBeGreaterThan(0);
    expect(urls.some((u) => /\/avatar-v2\/.*hair-12/.test(u))).toBe(false);
  });

  it("đám đông: chỉ tờ của người CÓ CHỖ NGỒI được nạp; người không có chỗ vẽ bản dựng sẵn nên không tốn tờ nào, được chỗ rồi mới nạp (#4028)", async () => {
    const { sys, urls } = makeV2();
    await flush();
    const png = () => urls.filter((u) => u.endsWith(".png"));
    const seat = sys.lookKeyFor(eligible());
    const extra = sys.lookKeyFor({ ...eligible(), gender: "nu" });
    const cap = sys.controller.stats().seatCap;
    const crowd = Array.from({ length: cap }, () => ({}) as AvatarUser);
    sys.frame({}, seat, "walk", "down", false, 0);
    await flush(); // bảng neo v2 về: từ đây mới có chỗ ngồi
    for (const u of crowd) sys.frame(u, seat, "walk", "down", false, 0, -50);
    expect(sys.controller.stats()).toMatchObject({ seated: cap, seatCap: cap });
    const far: AvatarUser = {};
    const stepFar = (now: number, prio: number) =>
      sys.frame(far, extra, "walk", "down", false, now, prio);
    for (let i = 0; i < 5; i++) {
      expect(stepFar(i * 50, -200).step).toBe("fallback");
      sys.tick(i * 50);
      await flush();
    }
    expect(far.seatedAt).toBeUndefined();
    expect(png().some((u) => u.includes("outfit-dao_bao-nam"))).toBe(true);
    expect(
      png().filter((u) => /-nu[.-]/.test(u)),
      "người không có chỗ",
    ).toEqual([]);
    sys.unbind(crowd[0]); // nhường chỗ
    for (let i = 20; i < 30; i++) {
      stepFar(i * 50, -50);
      sys.tick(i * 50);
      await flush();
    }
    expect(png().some((u) => u.includes("outfit-dao_bao-nu"))).toBe(true);
    expect(stepFar(1600, -50).step).toBe("use");
  });

  it("hàng ĐẦU TIÊN được xin là hàng chiêu: vẫn nạp cả tờ gốc (để biết tờ gốc lỗi mà lùi gói, và khỏi chờ khi thôi niệm) (#4028)", async () => {
    const { sys, urls } = makeV2();
    await flush();
    const k = sys.lookKeyFor(eligible());
    sys.diagonals(k); // ghi vào kho v2 + tải bảng neo
    await flush();
    sys.frame({}, k, "cast_slam", "down", false, 0);
    ticks(sys, 0);
    await flush();
    const tep = urls.map((u) => u.slice(u.lastIndexOf("/") + 1));
    expect(tep).toContain("outfit-dao_bao-nam-chieu.png");
    expect(tep).toContain("outfit-dao_bao-nam.png");
  });

  it("tờ chiêu của CHÍNH MÌNH nạp trước khi niệm lần đầu, sau khi hình đã lên và giữ một động tác đủ `CAST_WARM_MS`; người khác thì không (#4032)", async () => {
    for (const [prio, co] of [
      [0, true],
      [-50, false],
    ] as const) {
      const { sys, urls } = makeV2();
      await flush();
      const chieu = () => urls.filter((u) => u.endsWith("-chieu.png"));
      const k = sys.lookKeyFor(eligible());
      const u: AvatarUser = {};
      let buoc = "";
      const khung = async (now: number) => {
        buoc = sys.frame(u, k, "idle", "down", buoc === "use", now, prio).step;
        sys.tick(now);
        await flush();
      };
      for (let t = 0; t <= 800; t += 100) await khung(t);
      expect(buoc).toBe("use");
      expect(chieu(), "chưa đủ hạn").toEqual([]);
      for (let t = 900; t <= 900 + CAST_WARM_MS; t += 100) await khung(t);
      expect(chieu().some((f) => f.includes("outfit-dao_bao-nam-chieu"))).toBe(co);
      const n = urls.length;
      const hang = sys.controller.stats().composed;
      for (let t = 3000; t <= 5000; t += 100) await khung(t);
      expect(urls.length, "một lần mỗi ngoại hình").toBe(n);
      expect(sys.controller.stats().composed, "chỉ nạp tờ, không ghép hàng").toBe(hang);
    }
  });

  it("tờ v2 tải lỗi: người đó vẽ bằng bản 1 chứ không mất hình; tờ về được thì quay lại v2 (#3569)", async () => {
    const { sys } = makeV2();
    await flush();
    const k = sys.lookKeyFor(eligible());
    const store = (sys as unknown as { v2: { store: { broken(k: string): boolean } } }).v2.store;
    const that = store.broken.bind(store);
    store.broken = () => true;
    await flush();
    const u: AvatarUser = {};
    sys.frame(u, k, "walk", "down", true, 0); // bắt đầu tải bảng neo bản 1
    await flush();
    sys.frame(u, k, "walk", "down", true, 50);
    expect(u.want?.lookKey.startsWith("v2:")).toBe(false);
    store.broken = that;
    sys.frame(u, k, "walk", "down", true, 100);
    expect(u.want?.lookKey.startsWith("v2:")).toBe(true);
  });

  it("v2Anchors (vệt theo khung, `vet-v2.ts`): chỉ ngoại hình ĐANG ở gói v2 mới có bảng neo để tra vệt; gói bản 1 / chưa nâng / khoá lạ thì null (cảnh giữ cách tra cũ)", async () => {
    const { sys } = makeV2();
    const k1 = sys.lookKeyFor(eligible());
    const k2 = sys.lookKeyFor(ineligible());
    expect(sys.v2Anchors(k1), "chưa có bảng kê v2").toBeNull();
    await flush();
    const a: AvatarUser = {};
    sys.frame(a, k1, "walk", "down", true, 0);
    await flush();
    sys.frame(a, k1, "walk", "down", true, 100);
    expect(a.want?.lookKey.startsWith("v2:")).toBe(true);
    const t = sys.v2Anchors(k1);
    expect(t, "đã ở v2").not.toBeNull();
    expect(t?.frames.get("down_right")?.get("slash")?.[3]?.trail?.sheet).toBe("slash-len");
    expect(sys.v2Anchors(k2), "tóc 12 ở lại bản 1").toBeNull();
    expect(sys.v2Anchors("khong-co-khoa")).toBeNull();
  });

  it("nhịp phát theo SỐ CỦA GÓI (mục 122, NV-06..08): người v2 đứng 170 / đi 65 / chạy 52 ms mỗi khung, 8 khung; người bản 1 giữ nhịp `AVATAR_ANIMS`; `animMs` = một lượt của gói", async () => {
    const v2 = makeV2();
    const v1 = makeV2({ manifestFails: true }); // cùng người, gói v2 tải lỗi: ở lại bản 1
    const k1 = v2.sys.lookKeyFor(eligible());
    const k2 = v1.sys.lookKeyFor(eligible());
    expect(v2.sys.animMs(k1, "cast_thrust"), "chưa có v2").toBeNull();
    await flush();
    const show = async ({ sys, anims }: typeof v2, k: string, st: "idle" | "walk" | "run") => {
      const u: AvatarUser = {};
      sys.frame(u, k, st, "down", true, 0);
      await flush();
      let got = null as ReturnType<typeof sys.frame> | null;
      for (let t = 1000; t < 4000 && !got?.anim; t += 200) {
        sys.frame(u, k, st, "down", true, t);
        await flush();
        sys.tick(t);
        got = sys.frame(u, k, st, "down", true, t + 1);
      }
      const a = anims.get(got!.anim!.key) as unknown as { frameRate: number; frames: unknown[] };
      return [Math.round(1000 / a.frameRate), a.frames.length];
    };
    expect(await show(v2, k1, "idle")).toEqual([170, 8]);
    expect(await show(v2, k1, "walk")).toEqual([65, 8]);
    expect(await show(v2, k1, "run")).toEqual([52, 8]);
    expect(await show(v1, k2, "walk"), "bản 1").toEqual([100, 6]);
    expect(v2.sys.animMs(k1, "cast_thrust")).toBe(450);
    expect(v2.sys.animMs(k1, "cast_channel")).toBe(600);
    expect(v1.sys.animMs(k2, "cast_thrust"), "bản 1 không khai nhịp").toBeNull();
  });

  it("người ĐÃ nâng lên v2 mà cảnh vẫn giữ khoá bản 1: mỗi khung hỏi lại `latest` của kho v2, tờ v2 từng lỗi nay tải được thì đổi sang khoá mới (nit của A ở #3078)", async () => {
    const { sys } = makeV2();
    const k = sys.lookKeyFor(eligible()); // trước khi bảng kê v2 về
    await flush();
    expect(k.startsWith("v2:"), "cảnh còn giữ khoá bản 1").toBe(false);
    sys.diagonals(k); // đăng ký tờ v2
    await flush();
    const a: AvatarUser = {};
    sys.frame(a, k, "walk", "down", true, 0);
    const cu = a.want!.lookKey;
    expect(cu.startsWith("v2:"), "đã nâng").toBe(true);
    // kho v2 báo tờ của món đã tải lại được: khoá mới thay khoá cũ
    const store = (sys as unknown as { v2: { store: { latest(k: string): string } } }).v2.store;
    const goc = store.latest.bind(store);
    store.latest = (key) => (key === cu.slice(3) ? `${key}~moi` : goc(key));
    sys.frame(a, k, "walk", "down", true, 100); // cảnh vẫn truyền `k` (khoá bản 1)
    expect(a.want?.lookKey).toBe(`${cu}~moi`);
  });

  it("hàng chéo: sau khi bảng neo v2 về, `diagonals(khoá)` = true cho người v2 và false cho người bản 1; `down_left` xin hàng `down_right` của v2, người bản 1 lùi về bốn phía", async () => {
    const { sys } = makeV2();
    await flush(); // bảng kê v2 về
    const k1 = sys.lookKeyFor(eligible());
    const k2 = sys.lookKeyFor(ineligible());
    expect(sys.diagonals(k1)).toBe(false); // lần hỏi đầu chỉ đăng ký tờ v2
    await flush(); // bảng neo v2 + tờ lớp tải xong
    expect(sys.diagonals(k1)).toBe(true);
    expect(sys.diagonals(k2)).toBe(false);
    const a: AvatarUser = {};
    sys.frame(a, k1, "walk", "down_left", true, 0);
    expect([a.want?.dir, a.want?.lookKey.startsWith("v2:")]).toEqual(["down_right", true]);
    const b: AvatarUser = {};
    sys.frame(b, k2, "walk", "down_left", true, 0);
    expect(b.want?.dir).toBe("right"); // bản 1: chéo trái -> trái -> hàng `right` lật
    ticks(sys, 0, 1); // bộ ghép xin tờ
    await flush();
    ticks(sys, 50, 6);
    const r = sys.frame(a, k1, "walk", "down_left", true, 500);
    expect([r.step, r.anim?.flip]).toEqual(["use", true]);
  });

  it("trạng thái có hình của v2 suy từ bảng neo + nhóm CÓ trong gói: `chieu_cao` khai trong bảng neo mà gói không có -> chiêu bậc cao lùi về bậc thường (không hỏi tờ `-chieu_cao`)", async () => {
    const { sys, urls } = makeV2();
    await flush();
    const k = sys.lookKeyFor(eligible());
    sys.diagonals(k); // đăng ký tờ v2
    await flush();
    const u: AvatarUser = {};
    const f = sys.frame(u, k, "cast_thrust_cao", "down", true, 0);
    expect(u.want?.lookKey.startsWith("v2:"), "đã nâng lên v2").toBe(true);
    expect(f.state).toBe("cast_thrust");
    const g = sys.frame({}, k, "cast_slam", "down", true, 0);
    expect(g.state).toBe("cast_slam"); // nhóm `chieu` CÓ trong gói
    ticks(sys, 0, 6);
    await flush();
    expect(urls.some((x) => /-chieu_cao\.png$/.test(x))).toBe(false);
  });

  it("bảng kê v2 hỏng / mạng đứt: ở lại bản 1, không ném, không bao giờ có khoá v2", async () => {
    for (const o of [
      { manifestFails: true },
      { manifest: { phien_ban: 9 } },
      { manifest: "rac" },
    ]) {
      const { sys } = makeV2(o);
      const k = sys.lookKeyFor(eligible());
      await flush();
      const u: AvatarUser = {};
      expect(() => sys.frame(u, k, "walk", "down", true, 0)).not.toThrow();
      expect(u.want?.lookKey.startsWith("v2:"), JSON.stringify(o)).toBe(false);
      expect(sys.lookKeyFor(eligible()).startsWith("v2:")).toBe(false);
      expect(sys.diagonals(k)).toBe(false);
    }
  });

  it("kho v2 dùng phần trần kho bản 1 không dùng (không ai dùng bản 1: trọn 24 MiB), không dưới một nửa; chưa có số liệu khi bảng kê chưa về (#3569)", async () => {
    const { sys } = makeV2();
    expect(sys.v2Stats()).toBeNull();
    await flush();
    const mib = 1024 * 1024;
    expect(sys.v2Stats()?.capBytes).toBe(AVATAR_STORE_CAP_MB * mib);
    const v1 = (sys as unknown as { store: { held(): number } }).store;
    for (const [held, cap] of [
      [5, AVATAR_STORE_CAP_MB - 5],
      [AVATAR_STORE_CAP_MB, AVATAR_STORE_CAP_MB / 2],
    ] as const) {
      v1.held = () => held * mib;
      expect(sys.v2Stats()?.capBytes, `bản 1 giữ ${held} MiB`).toBe(cap * mib);
    }
  });

  it("cỡ ô theo cờ: bật v2 thì trang có ô 62x68 (lề kiếm, 16 cột x 8 dòng = 992x544), không bật thì ô 40x52 (25 x 8 = 1000x416) như cũ (#2987)", () => {
    const on = makeV2();
    expect([...on.sizes.values()]).toEqual(expect.arrayContaining([[992, 544]]));
    expect([...on.sizes.values()].every(([w, h]) => w === 992 && h === 544)).toBe(true);
    const off = make("mid");
    expect([...off.sizes.values()].length).toBeGreaterThan(0);
    expect([...off.sizes.values()].every(([w, h]) => w === 1000 && h === 416)).toBe(true);
  });

  it("`cellPad()`: bật v2 thì là lề của gói v2 (11 x 8), không bật thì không lề (để cảnh bù lề khi xét che khuất)", () => {
    expect(makeV2().sys.cellPad()).toEqual({ x: 11, y: 8 });
    expect(make("mid").sys.cellPad()).toEqual({ x: 0, y: 0 });
  });

  it("không bật v2 (không truyền `v2`): không tải `manifest.json`, khoá y như trước", async () => {
    const { sys, urls } = make();
    const k = sys.lookKeyFor(eligible());
    await flush();
    expect(k.startsWith("v2:")).toBe(false);
    expect(urls.some((x) => x.includes("avatar-v2"))).toBe(false);
  });
});
