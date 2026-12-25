// Hệ ngoại hình theo lớp (mục 81, L2 / #1999): kho ảnh + controller trên cảnh GIẢ, PNG + bảng neo THẬT của mẫu L0.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { AVATAR_FRAME, defaultLook, type Gender } from "@tien-gioi/shared";
import type { RawImage } from "./compose";
import type { AvatarControllerScene, AvatarUser } from "./avatar-controller";
import {
  AVATAR_PAGE_COLS,
  AVATAR_PAGE_LINES,
  AVATAR_TIER_BUDGET,
  AvatarSystem,
  type AvatarPlayerView,
} from "./avatar-system";
import { readPerfExtras } from "../perf-overlay";
import { AvatarLayerStore } from "./layer-store";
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
  const anims = new Map<string, unknown>();
  const texs = new Map<string, PageTexture>();
  const scene: AvatarControllerScene = {
    textures: {
      createCanvas: (k) => {
        pages.set(k, 0);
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
  return { scene, pages, anims };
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
      sys.lookKeyFor(view("nu", "suong_ho_bao"));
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
      await flush();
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

  it("lookKeyFor: cùng ngoại hình + cùng áo -> CÙNG khoá (dùng chung hàng); khác giới / khác nhuộm -> khoá khác; bắt đầu nạp tệp lớp", async () => {
    const { sys, urls } = make();
    const a = sys.lookKeyFor(view());
    expect(sys.lookKeyFor(view())).toBe(a);
    expect(sys.lookKeyFor(view("nu"))).not.toBe(a);
    expect(sys.lookKeyFor({ ...view(), look: "!!rác!!" })).toBe(a); // chuỗi rác -> bộ khởi đầu của giới
    await flush();
    expect(urls.some((u) => u.endsWith("/anchors.json"))).toBe(true);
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
    await flush();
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
    await flush();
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
    await flush();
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
    await flush();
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
    await flush();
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
    await flush();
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
    await flush();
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
    await flush();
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
  it("tám hướng (#2987): gói bản 1 (không hàng chéo) `diagonals()` = false, và hướng chéo bị LÙI về bốn phía cũ (đường chéo thuộc hướng ngang) nên không bao giờ xin hàng không tồn tại", async () => {
    const { sys } = make();
    expect(sys.diagonals()).toBe(false); // bảng neo chưa tải
    const key = sys.lookKeyFor(view());
    await flush();
    expect(sys.diagonals()).toBe(false); // gói L0 bản 1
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

  it("tám hướng (#2987): gói có `diagonals` (gói thử v2 của N) thì `diagonals()` = true và hướng chéo xin ĐÚNG hàng chéo (`down_left` = hàng `down_right`, lật ở sprite)", async () => {
    const v2 = fileURLToPath(
      new URL("../../../../docs/art/ngoai-hinh/thu-v2/40x52/anchors.json", import.meta.url),
    );
    const { sys } = make("mid", v2);
    const key = sys.lookKeyFor(view());
    await flush();
    expect(sys.diagonals()).toBe(true);
    const a: AvatarUser = {};
    sys.frame(a, key, "walk", "down_left", true, 0);
    expect(a.want?.dir).toBe("down_right");
    const b: AvatarUser = {};
    sys.frame(b, key, "idle", "up_right", true, 0);
    expect(b.want?.dir).toBe("up_right");
  });
});
