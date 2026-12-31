// Gói thân người chơi Xianxia (`gfx/body-pack.ts`, `atlas:than_xianxia`, NV-02): phần thuần + bộ nạp bằng cảnh giả + toàn vẹn của gói trên đĩa (`client/public/packs/atlas-than_xianxia/`).
import { PLAYER_BAR_Y } from "./avatar/avatar-offsets";
import fs from "node:fs";
import zlib from "node:zlib";
import { ITEM_BY_ID, ITEMS } from "@tien-gioi/shared";
import { describe, expect, it, vi } from "vitest";
import {
  AO_XIANXIA_NAM_PACK,
  AO_XIANXIA_NU_THEM,
  AO_XIANXIA_PACK,
  BODY_PACKS,
  XIANXIA_ROBE_GROUPS_NU,
  XIANXIA_ROBE_IDS,
  robePackFor,
  XIANXIA_MALE_DEFAULT,
  bodyPacksWanted,
  packOfPersona,
  xianxiaMaleEnabled,
  BAKED_OF_DIR,
  BODY_CELL_H,
  BODY_DIE_FRAMES,
  BODY_EXTRA_H,
  BODY_FOOT_Y,
  BODY_FPS,
  BODY_FRAMES,
  THAN_XIANXIA_NAM_PACK,
  THAN_XIANXIA_PACK,
  bodyAnimSpecs,
  bodyDieFrameName,
  bodyFrameName,
  bodyFrameNames,
  bodyOffsets,
  isBodyPersona,
  loadBodyAtlas,
  registerBodyAnimations,
  type BodyLoaderScene,
} from "./body-pack";
import { PLAYER_DIE_FPS, PLAYER_HURT_FPS, playerAnimMs } from "./anim/player-anim";

describe("khung và hoạt ảnh của thân Xianxia", () => {
  it("tên khung đúng quy ước và đủ: (idle 2 + walk 4 + chém 4 + bị đánh 2) x hai hướng + gục 4 = 28 mỗi bộ", () => {
    expect(bodyFrameName("me-nu", "walk", "right", 2)).toBe("me-nu-walk-right-2");
    expect(bodyDieFrameName("me-nu", 3)).toBe("me-nu-die-3");
    const names = bodyFrameNames("me-nu");
    expect(names).toHaveLength(28);
    expect(new Set(names).size).toBe(28);
  });

  it("17 hoạt ảnh mỗi bộ: 4 trạng thái x 4 hướng + gục; khoá y như bộ chibi (`<bộ>-<trạng thái>-<hướng>`, `<bộ>-die`)", () => {
    const specs = bodyAnimSpecs("me-nu");
    expect(specs).toHaveLength(17);
    const keys = specs.map((s) => s.key);
    for (const state of ["idle", "walk", "slash", "hurt"]) {
      for (const dir of ["down", "up", "left", "right"])
        expect(keys).toContain(`me-nu-${state}-${dir}`);
    }
    expect(keys).toContain("me-nu-die");
  });

  it("lên / xuống dùng chung khung ngang: xuống = phải, lên = trái", () => {
    expect(BAKED_OF_DIR).toEqual({ right: "right", down: "right", left: "left", up: "left" });
    const byKey = new Map(bodyAnimSpecs("me-nu").map((s) => [s.key, s]));
    expect(byKey.get("me-nu-walk-down")!.frames).toEqual(byKey.get("me-nu-walk-right")!.frames);
    expect(byKey.get("me-nu-walk-up")!.frames).toEqual(byKey.get("me-nu-walk-left")!.frames);
    expect(byKey.get("me-nu-walk-left")!.frames).not.toEqual(byKey.get("me-nu-walk-right")!.frames);
    expect(byKey.get("me-nu-walk-left")!.frames[0]).toBe("me-nu-walk-left-0");
  });

  it("đứng và đi lặp; chém, bị đánh, gục chạy một lần; số khung đúng bảng", () => {
    for (const s of bodyAnimSpecs("other-nu")) {
      const state = s.key.split("-")[2];
      expect(s.repeat, s.key).toBe(state === "idle" || state === "walk" ? -1 : 0);
      if (state === "die") expect(s.frames).toHaveLength(BODY_DIE_FRAMES);
      else expect(s.frames, s.key).toHaveLength(BODY_FRAMES[state as keyof typeof BODY_FRAMES]);
    }
  });

  it("bị đánh và gục cùng thời lượng như bộ chibi (máy trạng thái `player-anim.ts` tính hạn theo `playerAnimMs`, không đổi)", () => {
    const hurt = bodyAnimSpecs("me-nu").find((s) => s.key === "me-nu-hurt-right")!;
    expect(Math.round((hurt.frames.length * 1000) / hurt.frameRate)).toBe(playerAnimMs("hurt"));
    expect(BODY_FPS.hurt).toBe(BODY_FRAMES.hurt * PLAYER_HURT_FPS);
    const die = bodyAnimSpecs("me-nu").find((s) => s.key === "me-nu-die")!;
    expect(die.frameRate).toBe(PLAYER_DIE_FPS);
    expect(Math.round((die.frames.length * 1000) / die.frameRate)).toBe(playerAnimMs("die"));
  });

  it("độ lệch: chỉ bộ trong gói mới có; chân vẫn ở y = +8 như chibi (sprite 40 px đặt giữa tại -12)", () => {
    expect(isBodyPersona("me-nu")).toBe(true);
    expect(isBodyPersona("other-nu")).toBe(true);
    for (const k of ["me", "other", "robe-hac_ho_bao", "constructor", "__proto__", ""]) {
      expect(isBodyPersona(k), k).toBe(false);
      expect(bodyOffsets(k), k).toBeUndefined();
    }
    const o = bodyOffsets("me-nu")!;
    expect(o.baseY + BODY_CELL_H / 2).toBe(BODY_FOOT_Y); // đáy ô = chân = +8
    expect(-12 + 40 / 2).toBe(BODY_FOOT_Y); // chibi: đáy sprite 40 px cũng ở +8
    expect(o.extraH).toBe(BODY_EXTRA_H);
  });
});

/** Cảnh giả đủ cho `loadBodyAtlas`: `complete` kích hoạt bằng tay. */
function fakeScene(frames: Set<string>, opts: { throwOnLoad?: boolean } = {}) {
  const textures = new Map<string, Set<string>>();
  const listeners = new Set<() => void>();
  const scene: BodyLoaderScene & { fireComplete: (withTexture: boolean) => void } = {
    textures: {
      exists: (k) => textures.has(k),
      get: (k) => ({ has: (f: string) => textures.get(k)?.has(f) ?? false }),
      remove: vi.fn((k: string) => textures.delete(k)),
    },
    load: {
      atlas: vi.fn(() => {
        if (opts.throwOnLoad) throw new Error("mạng lỗi");
      }),
      once: (_e, fn) => listeners.add(fn),
      off: (_e, fn) => listeners.delete(fn),
      start: vi.fn(),
    },
    fireComplete(withTexture) {
      if (withTexture) textures.set(THAN_XIANXIA_PACK.key, frames);
      for (const fn of [...listeners]) fn();
    },
  };
  return { scene, textures };
}

describe("loadBodyAtlas: nạp gói, không bao giờ ném lỗi", () => {
  const allFrames = () => new Set(THAN_XIANXIA_PACK.personas.flatMap((p) => bodyFrameNames(p)));

  it("đã có texture: báo xong ngay, không nạp lại", () => {
    const { scene, textures } = fakeScene(allFrames());
    textures.set(THAN_XIANXIA_PACK.key, allFrames());
    const done = vi.fn();
    loadBodyAtlas(scene, THAN_XIANXIA_PACK, "i.png", "j.json", done);
    expect(done).toHaveBeenCalledOnce();
    expect(done).toHaveBeenCalledWith(true);
    expect(scene.load.atlas).not.toHaveBeenCalled();
  });

  it("nạp xong và đủ khung mọi bộ: true, đúng một lần", () => {
    const { scene } = fakeScene(allFrames());
    const done = vi.fn();
    loadBodyAtlas(scene, THAN_XIANXIA_PACK, "i.png", "j.json", done);
    expect(scene.load.atlas).toHaveBeenCalledWith(THAN_XIANXIA_PACK.key, "i.png", "j.json");
    scene.fireComplete(true);
    scene.fireComplete(true);
    expect(done).toHaveBeenCalledOnce();
    expect(done).toHaveBeenCalledWith(true);
  });

  it("thiếu MỘT khung của một bộ: gỡ texture dở dang và báo false (client giữ chibi)", () => {
    const frames = allFrames();
    frames.delete("other-nu-die-3");
    const { scene, textures } = fakeScene(frames);
    const done = vi.fn();
    loadBodyAtlas(scene, THAN_XIANXIA_PACK, "i.png", "j.json", done);
    scene.fireComplete(true);
    expect(done).toHaveBeenCalledWith(false);
    expect(scene.textures.remove).toHaveBeenCalledWith(THAN_XIANXIA_PACK.key);
    expect(textures.has(THAN_XIANXIA_PACK.key)).toBe(false);
  });

  it("tệp lỗi (không ra texture) hoặc `load.atlas` ném: false, không ném ra ngoài", () => {
    const a = fakeScene(allFrames());
    const doneA = vi.fn();
    loadBodyAtlas(a.scene, THAN_XIANXIA_PACK, "i.png", "j.json", doneA);
    a.scene.fireComplete(false);
    expect(doneA).toHaveBeenCalledWith(false);

    const b = fakeScene(allFrames(), { throwOnLoad: true });
    const doneB = vi.fn();
    expect(() => loadBodyAtlas(b.scene, THAN_XIANXIA_PACK, "i.png", "j.json", doneB)).not.toThrow();
    expect(doneB).toHaveBeenCalledWith(false);
  });
});

describe("registerBodyAnimations", () => {
  const frames = new Set(THAN_XIANXIA_PACK.personas.flatMap((p) => bodyFrameNames(p)));
  const mk = (has: Set<string>, exists = new Set<string>()) => {
    const created: string[] = [];
    return {
      created,
      anims: {
        exists: (k: string) => exists.has(k),
        create: (cfg: { key: string }) => {
          created.push(cfg.key);
        },
      },
      textures: {
        exists: (k: string) => k === THAN_XIANXIA_PACK.key,
        get: () => ({ has: (f: string) => has.has(f) }),
      },
    };
  };

  it("dựng đủ 17 hoạt ảnh x số bộ khi gói đủ khung", () => {
    const m = mk(frames);
    const out = registerBodyAnimations(m.anims, m.textures, THAN_XIANXIA_PACK);
    expect(out).toHaveLength(17 * THAN_XIANXIA_PACK.personas.length);
    expect(m.created).toEqual(out);
    expect(out).toContain("me-nu-idle-down"); // khoá `playerLook` dò để biết thân nữ đã sẵn sàng
  });

  it("gói chưa nạp: không dựng gì; khoá đã có: bỏ qua; thiếu khung: bỏ riêng hoạt ảnh đó", () => {
    const none = mk(frames);
    expect(
      registerBodyAnimations(
        none.anims,
        { ...none.textures, exists: () => false },
        THAN_XIANXIA_PACK,
      ),
    ).toEqual([]);

    const dup = mk(frames, new Set(["me-nu-walk-left"]));
    expect(registerBodyAnimations(dup.anims, dup.textures, THAN_XIANXIA_PACK)).not.toContain(
      "me-nu-walk-left",
    );

    const partial = new Set(frames);
    partial.delete("me-nu-slash-left-3");
    const m = mk(partial);
    const out = registerBodyAnimations(m.anims, m.textures, THAN_XIANXIA_PACK);
    expect(out).not.toContain("me-nu-slash-left");
    expect(out).not.toContain("me-nu-slash-up"); // lên dùng khung trái
    expect(out).toContain("me-nu-slash-right");
  });
});

// ---- Toàn vẹn của gói trên đĩa (cả hai gói) ----
/** Giải mã PNG RGBA 8 bit không xen kẽ (đủ cho tệp do Pillow ghi): trả điểm ảnh phẳng RGBA. */
function decodePng(buf: Buffer): { w: number; h: number; px: Uint8Array } {
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  expect(buf[24]).toBe(8); // 8 bit
  expect(buf[25]).toBe(6); // RGBA
  expect(buf[28]).toBe(0); // không xen kẽ
  const idat: Buffer[] = [];
  for (let o = 8; o < buf.length;) {
    const len = buf.readUInt32BE(o);
    const type = buf.subarray(o + 4, o + 8).toString("latin1");
    if (type === "IDAT") idat.push(buf.subarray(o + 8, o + 8 + len));
    o += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * 4;
  const px = new Uint8Array(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x];
      const a = x >= 4 ? px[y * stride + x - 4] : 0;
      const b = y > 0 ? px[(y - 1) * stride + x] : 0;
      const c = x >= 4 && y > 0 ? px[(y - 1) * stride + x - 4] : 0;
      let add = 0;
      if (f === 1) add = a;
      else if (f === 2) add = b;
      else if (f === 3) add = (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[y * stride + x] = (v + add) & 255;
    }
  }
  return { w, h, px };
}

/** Giải mã atlas của một gói + cắt một khung theo tên (điểm RGBA phẳng). */
function decodeSheet(dirName: string) {
  const dir = new URL(`../../public/packs/${dirName}/`, import.meta.url);
  const frames = JSON.parse(fs.readFileSync(new URL("atlas.json", dir), "utf8")).frames as Record<
    string,
    { frame: { x: number; y: number; w: number; h: number } }
  >;
  const d = decodePng(fs.readFileSync(new URL("atlas.png", dir)));
  return {
    crop(name: string): Uint8Array {
      const { x, y, w, h } = frames[name].frame;
      const out = new Uint8Array(w * h * 4);
      for (let yy = 0; yy < h; yy++) {
        for (let xx = 0; xx < w; xx++) {
          const i = ((y + yy) * d.w + x + xx) * 4;
          out.set(d.px.subarray(i, i + 4), (yy * w + xx) * 4);
        }
      }
      return out;
    },
  };
}

describe.each([
  { pack: THAN_XIANXIA_PACK, dirName: "atlas-than_xianxia", maxColors: 28 },
  { pack: THAN_XIANXIA_NAM_PACK, dirName: "atlas-than_xianxia_nam", maxColors: 28 },
  // gói ÁO: bảng dốc + hoạ tiết + viền của ba áo (mỗi áo vài chục màu), không còn bị bó ở 28 màu của thân gốc
  { pack: AO_XIANXIA_PACK, dirName: "atlas-ao_xianxia", maxColors: 80 },
  { pack: AO_XIANXIA_NAM_PACK, dirName: "atlas-ao_xianxia_nam", maxColors: 80 },
  // chín áo còn lại của thân nữ (ba gói, mỗi gói ba áo). Ngưỡng 96 màu (gói đầu 80): hoạ tiết mới (mai rùa, lông, giáp tấm, hào quang...) dùng nhiều sắc hơn ba áo đầu; đo thật 76 / 88 / 82 (gói đầu 74).
  { pack: AO_XIANXIA_NU_THEM[0], dirName: "atlas-ao_xianxia_2", maxColors: 96 },
  { pack: AO_XIANXIA_NU_THEM[1], dirName: "atlas-ao_xianxia_3", maxColors: 96 },
  { pack: AO_XIANXIA_NU_THEM[2], dirName: "atlas-ao_xianxia_4", maxColors: 96 },
])("gói $dirName trên đĩa", ({ pack, dirName, maxColors }) => {
  const dir = new URL(`../../public/packs/${dirName}/`, import.meta.url);
  const json = JSON.parse(fs.readFileSync(new URL("atlas.json", dir), "utf8")) as {
    frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
    meta: { size: { w: number; h: number } };
  };
  const pngBuf = fs.readFileSync(new URL("atlas.png", dir));
  const decoded = decodePng(pngBuf);
  const me = pack.personas[0];
  const allPersonas = pack.personas;

  const rectOf = (n: string) => json.frames[n].frame;

  it("kích thước JSON khớp tiêu đề PNG và trong ngân sách gói atlas (<= 256 KB, <= 1024 px cao)", () => {
    expect(decoded.w).toBe(json.meta.size.w);
    expect(decoded.h).toBe(json.meta.size.h);
    expect(decoded.h).toBeLessThanOrEqual(1024);
    expect(pngBuf.length + fs.statSync(new URL("atlas.json", dir)).size).toBeLessThanOrEqual(
      256 * 1024,
    );
  });

  it("đủ MỌI khung của MỌI bộ; me-* và other-* dùng CHUNG ô ảnh; không khung thừa", () => {
    const need = pack.personas.flatMap((p) => bodyFrameNames(p));
    for (const n of need) expect(json.frames[n], n).toBeDefined();
    expect(Object.keys(json.frames).sort()).toEqual([...need].sort());
    for (const n of bodyFrameNames(me)) {
      expect(rectOf(n.replace(/^me-/, "other-")), n).toEqual(rectOf(n));
    }
  });

  it("mọi khung nằm trong atlas, không hai ô KHÁC nhau đè nhau, cao đúng BODY_CELL_H, rộng chẵn", () => {
    const rects = [
      ...new Map(
        Object.entries(json.frames).map(([n, f]) => [JSON.stringify(f.frame), { n, ...f.frame }]),
      ).values(),
    ];
    for (const r of rects) {
      expect(r.x + r.w).toBeLessThanOrEqual(decoded.w);
      expect(r.y + r.h).toBeLessThanOrEqual(decoded.h);
      expect(r.h, r.n).toBe(BODY_CELL_H);
      expect(r.w % 2, r.n).toBe(0);
    }
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i];
        const b = rects[j];
        expect(
          a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h,
          `${a.n} đè ${b.n}`,
        ).toBe(false);
      }
    }
  });

  /**
   * Điểm ảnh đặc / bao hộp của một khung. Alpha kiểm bằng vòng thường (ghi điểm sai ĐẦU TIÊN) rồi chỉ MỘT `expect` cho cả khung: trước đây mỗi điểm ảnh một `expect([0, 255], \`...\`).toContain(a)`
   * (chuỗi nhắn dựng sẵn cho từng điểm, hàng trăm nghìn lần mỗi gói) mất ~1,5 s mỗi gói khi máy rảnh nhưng 15-20 s khi máy tải (H đo 12 lượt song song: 3 / 12 lượt quá hạn 15 s của vitest). Mạnh y như cũ: một điểm alpha lệch là đỏ, kèm toạ độ.
   */
  const stats = (n: string) => {
    const { x, y, w, h } = rectOf(n);
    let minX = w,
      maxX = -1,
      minY = h,
      maxY = -1,
      solid = 0;
    let badAlpha: string | null = null;
    const colors = new Set<number>();
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        const i = ((y + yy) * decoded.w + (x + xx)) * 4;
        const a = decoded.px[i + 3];
        if (a !== 0 && a !== 255 && badAlpha === null) badAlpha = `${n} alpha ${a} tại ${xx},${yy}`;
        if (a === 255) {
          solid++;
          colors.add((decoded.px[i] << 16) | (decoded.px[i + 1] << 8) | decoded.px[i + 2]);
          minX = Math.min(minX, xx);
          maxX = Math.max(maxX, xx);
          minY = Math.min(minY, yy);
          maxY = Math.max(maxY, yy);
        }
      }
    }
    expect(badAlpha, "viền không sắc (alpha ngoài 0 / 255)").toBeNull();
    return { w, h, minX, maxX, minY, maxY, solid, colors };
  };

  it("viền sắc (alpha chỉ 0 / 255), không khung trống, không quá số màu của gói (thân: <= 28 màu của gói gốc)", () => {
    const all = new Set<number>();
    for (const n of allPersonas.flatMap((p) => bodyFrameNames(p))) {
      const s = stats(n);
      expect(s.solid, `${n} trống`).toBeGreaterThan(50);
      for (const c of s.colors) all.add(c);
    }
    expect(all.size).toBeLessThanOrEqual(maxColors);
  });

  it("thân đứng sát đáy ô và căn GIỮA ngang ở các khung đứng / đi (kiếm vung ở khung chém thì không đối xứng)", () => {
    for (const me of allPersonas)
      for (const state of ["idle", "walk"] as const) {
        for (const dir of ["left", "right"] as const) {
          for (let i = 0; i < BODY_FRAMES[state]; i++) {
            const n = bodyFrameName(me, state, dir, i);
            const s = stats(n);
            expect(s.maxY, `${n} chân`).toBeGreaterThanOrEqual(s.h - 4); // chân cách đáy ô <= 3 điểm
            const cx = (s.minX + s.maxX) / 2;
            expect(Math.abs(cx - s.w / 2), `${n} lệch giữa`).toBeLessThanOrEqual(6);
          }
        }
      }
  });

  it("hướng trái là lật gương NƯỚNG của hướng phải (cùng số điểm đặc, từng hàng đối xứng)", () => {
    for (const me of allPersonas)
      for (const state of ["idle", "walk", "slash", "hurt"] as const) {
        for (let i = 0; i < BODY_FRAMES[state]; i++) {
          const r = rectOf(bodyFrameName(me, state, "right", i));
          const l = rectOf(bodyFrameName(me, state, "left", i));
          expect(l.w).toBe(r.w);
          for (let yy = 0; yy < r.h; yy++) {
            for (let xx = 0; xx < r.w; xx++) {
              const ir = ((r.y + yy) * decoded.w + (r.x + xx)) * 4;
              const il = ((l.y + yy) * decoded.w + (l.x + (r.w - 1 - xx))) * 4;
              expect(decoded.px[il + 3]).toBe(decoded.px[ir + 3]);
              if (decoded.px[ir + 3] === 255) {
                expect(decoded.px[il]).toBe(decoded.px[ir]);
              }
            }
          }
        }
      }
  });

  it("khung gục cuối là xác NẰM (rộng hơn cao), nhìn thấy được; khung gục đầu vẫn đứng", () => {
    const last = stats(bodyDieFrameName(me, BODY_DIE_FRAMES - 1));
    expect(last.maxX - last.minX).toBeGreaterThan((last.maxY - last.minY) * 1.5);
    const first = stats(bodyDieFrameName(me, 0));
    expect(first.maxY - first.minY).toBeGreaterThan(first.maxX - first.minX);
  });
});

// ---- Nối dây ở WorldScene (canh mã nguồn; hành vi thật do `client/scripts/check-than-nu.mjs` đo bằng Chrome thật) ----
describe("nối dây thân Xianxia ở WorldScene", () => {
  const scene = fs.readFileSync(new URL("../scenes/WorldScene.ts", import.meta.url), "utf8");

  it("xin gói MỘT lần lúc vào phòng và lúc đổi bản đồ (bất kể giới tính của mình)", () => {
    expect([...scene.matchAll(/this\.wantBodyPack\(\);/g)]).toHaveLength(2);
    const create = scene.indexOf("  create() {");
    const first = scene.indexOf("this.wantBodyPack();");
    expect(first).toBeGreaterThan(create);
    expect(
      scene.indexOf("this.wantBodyPack();", scene.indexOf("public changeMap(")),
    ).toBeGreaterThan(0);
    expect(scene).toMatch(/tries >= 3/);
  });

  it("gói về thì dựng hoạt ảnh và làm mới ngoại hình MỌI người chơi (lastEquipKey = undefined)", () => {
    const at = scene.indexOf("private applyBodyPack(pack: BodyPack)");
    const body = scene.slice(at, scene.indexOf("\n  }\n", at));
    expect(body).toContain("loadBodyAtlas(");
    expect(body).toContain("registerBodyAnimations(");
    expect(body).toMatch(
      /for \(const e of this\.players\.values\(\)\) e\.lastEquipKey = undefined/,
    );
  });

  it("ngoại hình thân Xianxia: dời sprite theo bodyOffsets, không nhuộm màu, không vẽ kiếm sau lưng, thanh máu lên theo", () => {
    expect(scene).toContain("const body = layered ?? bodyOffsets(look.prefix);"); // `layered` = độ lệch của hình ghép theo lớp (cờ ?avatar=lop), null thì như cũ
    expect(scene).toMatch(/e\.spriteBaseY = body \? body\.baseY : -12;/);
    expect(scene).toMatch(/if \(look\.bespokeRobe \|\| body\) \{\s*e\.sprite\.clearTint\(\);/);
    expect(scene).toMatch(/weapon && !body \? ITEM_BY_ID\[weapon\] : undefined/);
    expect(scene).toMatch(/-PLAYER_BAR_Y - \(e\.bodyExtraH \?\? 0\)/);
    expect(PLAYER_BAR_Y).toBe(30);
  });

  it("giảm chuyển động: khung xác của thân Xianxia lấy từ texture của gói, không phải atlas chính", () => {
    expect(scene).toMatch(/packOfPersona\(prefix\)\?\.key \?\? ATLAS_KEY/);
    expect(scene).toContain("e.sprite.setTexture(deadTex, deadFrame);");
  });
});

describe("thân NAM Xianxia (lát 2, NV-01): cờ MẶC ĐỊNH TẮT, gói riêng", () => {
  it("mặc định TẮT (chưa có tick của người dùng): không địa chỉ nào bật thì tắt; đổi mặc định phải là quyết định có chủ ý", () => {
    expect(XIANXIA_MALE_DEFAULT).toBe(false);
    expect(xianxiaMaleEnabled("")).toBe(false);
    expect(xianxiaMaleEnabled("?social=0&than_nam=")).toBe(false);
    expect(xianxiaMaleEnabled("?than_nam=lung_tung")).toBe(false);
  });

  it("?than_nam=1 / on / true bật; 0 / off / false tắt (chỉ trong địa chỉ, không nhớ vào localStorage)", () => {
    for (const v of ["1", "on", "true"]) expect(xianxiaMaleEnabled(`?than_nam=${v}`), v).toBe(true);
    for (const v of ["0", "off", "false"])
      expect(xianxiaMaleEnabled(`?than_nam=${v}`), v).toBe(false);
    const src = fs.readFileSync(new URL("./body-pack.ts", import.meta.url), "utf8");
    expect(src).not.toMatch(/(local|session)Storage\.(get|set)Item/);
  });

  it("cờ tắt: chỉ xin gói NỮ (người chơi không tải thêm byte nào); cờ bật: xin cả hai", () => {
    expect(bodyPacksWanted(false)).toEqual([THAN_XIANXIA_PACK]);
    expect(bodyPacksWanted(true)).toEqual([THAN_XIANXIA_PACK, THAN_XIANXIA_NAM_PACK]);
    for (const maleOn of [true, false]) {
      // gói áo tải lười, không xin lúc vào phòng
      expect(bodyPacksWanted(maleOn)).not.toContain(AO_XIANXIA_PACK);
      expect(bodyPacksWanted(maleOn)).not.toContain(AO_XIANXIA_NAM_PACK);
    }
  });

  it("hai gói khác tên / khoá / tệp / bộ; packOfPersona chọn đúng gói, id lạ không lọt", () => {
    expect(new Set(BODY_PACKS.map((p) => p.name)).size).toBe(BODY_PACKS.length);
    expect(new Set(BODY_PACKS.map((p) => p.key)).size).toBe(BODY_PACKS.length);
    expect(new Set(BODY_PACKS.flatMap((p) => p.personas)).size).toBe(19); // me / other x nữ / nam (4) + ba áo nữ + ba áo nam + chín áo nữ còn lại (ba gói x ba)
    expect(packOfPersona("me-nam")).toBe(THAN_XIANXIA_NAM_PACK);
    expect(packOfPersona("other-nu")).toBe(THAN_XIANXIA_PACK);
    for (const k of ["me", "constructor", "__proto__", "", "me-xx"])
      expect(packOfPersona(k), k).toBeUndefined();
    expect(bodyOffsets("me-nam")).toEqual(bodyOffsets("me-nu")); // cùng chiều cao ô: cùng độ lệch
  });

  it("WorldScene: đọc cờ MỘT lần từ địa chỉ, xin gói theo cờ, truyền cờ vào playerLook", () => {
    const scene = fs.readFileSync(new URL("../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(scene).toMatch(
      /thanNamOn =\s*typeof window !== "undefined" && xianxiaMaleEnabled\(window\.location\.search\)/,
    );
    expect(scene).toContain("bodyPacksWanted(this.thanNamOn)");
    expect(scene).toContain("(k) => this.anims.exists(k), this.thanNamOn)");
  });
});

describe("áo Xianxia (NV-03): gói tải lười cho thân nữ và thân nam", () => {
  it("ba áo có bản vẽ là trang bị `robe` thật trong shared/ (id không lệch tên)", () => {
    expect([...XIANXIA_ROBE_IDS]).toEqual(["tho_nhung_bao", "hac_ho_bao", "xich_lan_bao"]);
    for (const id of XIANXIA_ROBE_IDS) {
      const def = ITEM_BY_ID[id];
      expect(def, id).toBeDefined();
      expect(def.equip?.slot, id).toBe("robe");
    }
  });

  it("bộ của gói áo là `robe-<id>-nu` (khoá y như `playerLook` dò) và thuộc đúng gói áo", () => {
    expect(AO_XIANXIA_PACK.personas).toEqual(XIANXIA_ROBE_IDS.map((id) => `robe-${id}-nu`));
    for (const persona of AO_XIANXIA_PACK.personas) {
      expect(packOfPersona(persona)).toBe(AO_XIANXIA_PACK);
      expect(bodyOffsets(persona)).toEqual(bodyOffsets("me-nu")); // cùng ô cao: cùng độ lệch
    }
  });

  it("robePackFor: người NỮ mặc áo CÓ bản vẽ; nam CHỈ khi cờ thân nam bật; áo khác / id lạ không xin gói", () => {
    expect(robePackFor("tho_nhung_bao", "nu")).toBe(AO_XIANXIA_PACK);
    expect(robePackFor("xich_lan_bao", "nu")).toBe(AO_XIANXIA_PACK);
    expect(robePackFor("tho_nhung_bao", "nu", true)).toBe(AO_XIANXIA_PACK);
    // nam: cờ tắt (mặc định) không tải gì; cờ bật thì gói áo nam
    expect(robePackFor("tho_nhung_bao", "nam")).toBeUndefined();
    expect(robePackFor("tho_nhung_bao", "nam", false)).toBeUndefined();
    for (const id of XIANXIA_ROBE_IDS)
      expect(robePackFor(id, "nam", true), id).toBe(AO_XIANXIA_NAM_PACK);
    for (const robe of [
      "",
      "constructor",
      "__proto__",
      "robe-tho_nhung_bao",
      "toString",
      "hasOwnProperty",
    ]) {
      for (const g of ["nu", "nam"])
        for (const maleOn of [false, true])
          expect(robePackFor(robe, g, maleOn), `${robe} ${g} ${maleOn}`).toBeUndefined();
    }
    for (const g of ["", "constructor", "nx"])
      expect(robePackFor("tho_nhung_bao", g, true), g).toBeUndefined();
  });

  it("GHIM literal mười hai áo -> gói áo của người NỮ (nit A ở #1792: chín áo còn lại từng không có bản vẽ nên người nữ mất dấu hiệu áo cao cấp); nam chỉ ba áo đầu và chỉ khi cờ bật", () => {
    const THEO_GOI: Record<string, string> = {
      tho_nhung_bao: "ao_xianxia",
      hac_ho_bao: "ao_xianxia",
      xich_lan_bao: "ao_xianxia",
      suong_ho_bao: "ao_xianxia_2",
      quy_giap_bao: "ao_xianxia_2",
      giao_lan_bao: "ao_xianxia_2",
      han_lang_bao: "ao_xianxia_3",
      bao_huyet_nguyet: "ao_xianxia_3",
      bao_lan_giao: "ao_xianxia_3",
      bao_sa_giap: "ao_xianxia_4",
      bao_khoi_giap: "ao_xianxia_4",
      bao_hao_quang: "ao_xianxia_4",
    };
    for (const [robe, goi] of Object.entries(THEO_GOI)) {
      expect(robePackFor(robe, "nu")?.name, robe).toBe(goi);
      expect(robePackFor(robe, "nu", true)?.name, `${robe} (cờ nam bật không đổi người nữ)`).toBe(
        goi,
      );
    }
    // mọi áo của dữ liệu trang bị (ô robe) đều có bản vẽ cho người nữ: không còn áo nào rơi về thân gốc đỏ
    for (const it of ITEMS) {
      if (it.equip?.slot === "robe") expect(robePackFor(it.id, "nu"), it.id).toBeDefined();
    }
    // chín áo mới CHỈ có cho nữ: nam (kể cả cờ bật) chưa có, giữ như hiện nay
    for (const robe of Object.keys(THEO_GOI).filter((r) => !XIANXIA_ROBE_IDS.includes(r))) {
      expect(robePackFor(robe, "nam", true), robe).toBeUndefined();
      expect(robePackFor(robe, "nam", false), robe).toBeUndefined();
    }
    // bộ + khoá: mỗi nhóm đúng ba áo, bộ `robe-<id>-nu`, thuộc đúng gói của nhóm
    expect(XIANXIA_ROBE_GROUPS_NU.map((g) => g.robes.length)).toEqual([3, 3, 3]);
    for (const [i, g] of XIANXIA_ROBE_GROUPS_NU.entries()) {
      const pack = AO_XIANXIA_NU_THEM[i];
      expect(pack.name).toBe(g.name);
      expect(
        pack.key,
        "khoá texture của gói (kịch bản Chrome `check-than-nu` [8] dựa vào đây)",
      ).toBe(`atlas-ao-xianxia-${i + 2}`);
      expect(pack.personas).toEqual(g.robes.map((id) => `robe-${id}-nu`));
      for (const persona of pack.personas) {
        expect(packOfPersona(persona)).toBe(pack);
        expect(bodyOffsets(persona)).toEqual(bodyOffsets("me-nu")); // cùng ô cao / độ lệch như thân nữ
      }
    }
  });

  it("bộ của gói áo NAM là `robe-<id>-nam`, thuộc đúng gói áo nam, cùng ô cao / độ lệch như thân nam", () => {
    expect(AO_XIANXIA_NAM_PACK.personas).toEqual(XIANXIA_ROBE_IDS.map((id) => `robe-${id}-nam`));
    for (const persona of AO_XIANXIA_NAM_PACK.personas) {
      expect(packOfPersona(persona)).toBe(AO_XIANXIA_NAM_PACK);
      expect(bodyOffsets(persona)).toEqual(bodyOffsets("me-nam"));
    }
  });

  it("gói áo NAM KHÁC thân nam gốc ở mỗi áo và ba áo khác nhau (phần áo xanh chàm đã đổi màu)", () => {
    const base = decodeSheet("atlas-than_xianxia_nam");
    const ao = decodeSheet("atlas-ao_xianxia_nam");
    const diff = (a: Uint8Array, b: Uint8Array) => {
      let n = 0;
      for (let i = 0; i < Math.min(a.length, b.length); i += 4) {
        if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
      }
      return n;
    };
    const baseIdle = base.crop("me-nam-idle-right-0");
    const looks = XIANXIA_ROBE_IDS.map((id) => ao.crop(`robe-${id}-nam-idle-right-0`));
    for (const [i, look] of looks.entries()) {
      expect(diff(look, baseIdle), XIANXIA_ROBE_IDS[i]).toBeGreaterThanOrEqual(80);
    }
    expect(diff(looks[0], looks[1])).toBeGreaterThanOrEqual(80);
    expect(diff(looks[1], looks[2])).toBeGreaterThanOrEqual(80);
    expect(diff(looks[0], looks[2])).toBeGreaterThanOrEqual(80);
  });

  it("gói áo KHÁC thân gốc: mỗi áo đổi màu phần áo (khung đứng khác thân nữ gốc ở >= 80 điểm) và ba áo khác nhau", () => {
    const base = decodeSheet("atlas-than_xianxia");
    const ao = decodeSheet("atlas-ao_xianxia");
    const diff = (a: Uint8Array, b: Uint8Array) => {
      let n = 0;
      for (let i = 0; i < Math.min(a.length, b.length); i += 4) {
        if (
          a[i] !== b[i] ||
          a[i + 1] !== b[i + 1] ||
          a[i + 2] !== b[i + 2] ||
          a[i + 3] !== b[i + 3]
        )
          n++;
      }
      return n;
    };
    const cell = (sheet: ReturnType<typeof decodeSheet>, name: string) => sheet.crop(name);
    const baseIdle = cell(base, "me-nu-idle-right-0");
    const looks = XIANXIA_ROBE_IDS.map((id) => cell(ao, `robe-${id}-nu-idle-right-0`));
    for (const [i, look] of looks.entries()) {
      expect(diff(look, baseIdle), XIANXIA_ROBE_IDS[i]).toBeGreaterThanOrEqual(80);
    }
    expect(diff(looks[0], looks[1])).toBeGreaterThanOrEqual(80);
    expect(diff(looks[1], looks[2])).toBeGreaterThanOrEqual(80);
    expect(diff(looks[0], looks[2])).toBeGreaterThanOrEqual(80);
  });

  it("mười hai áo của người nữ khác thân gốc (>= 80 điểm; đo thật tối thiểu 132) và khác nhau từng đôi (>= 80; đo thật tối thiểu 110: Huyết Nguyệt / Lân Giao)", () => {
    const base = decodeSheet("atlas-than_xianxia");
    const diff = (a: Uint8Array, b: Uint8Array) => {
      let n = 0;
      for (let i = 0; i < Math.min(a.length, b.length); i += 4)
        if (
          a[i] !== b[i] ||
          a[i + 1] !== b[i + 1] ||
          a[i + 2] !== b[i + 2] ||
          a[i + 3] !== b[i + 3]
        )
          n++;
      return n;
    };
    const baseIdle = base.crop("me-nu-idle-right-0");
    const looks = new Map<string, Uint8Array>();
    for (const [pack, dir] of [
      [AO_XIANXIA_PACK, "atlas-ao_xianxia"],
      ...AO_XIANXIA_NU_THEM.map((p) => [p, `atlas-${p.name}`] as const),
    ] as const) {
      const sheet = decodeSheet(dir);
      for (const persona of pack.personas)
        looks.set(persona, sheet.crop(`${persona}-idle-right-0`));
    }
    expect(looks.size).toBe(12);
    for (const [persona, look] of looks) {
      expect(diff(look, baseIdle), persona).toBeGreaterThanOrEqual(80);
    }
    const names = [...looks.keys()];
    for (let i = 0; i < names.length; i++)
      for (let j = i + 1; j < names.length; j++)
        expect(
          diff(looks.get(names[i])!, looks.get(names[j])!),
          `${names[i]} vs ${names[j]}`,
        ).toBeGreaterThanOrEqual(80);
  });

  it("WorldScene: xin gói áo khi thấy người NỮ mặc áo có bản vẽ, qua cùng đường wantPacks (đếm lần, đã có thì thôi)", () => {
    const scene = fs.readFileSync(new URL("../scenes/WorldScene.ts", import.meta.url), "utf8");
    expect(scene).toContain("const robePack = robePackFor(robe, gender, this.thanNamOn);");
    expect(scene).toMatch(/if \(robePack\) this\.wantPacks\(\[robePack\]\);/);
    // xin TRƯỚC khi chọn ngoại hình, và không nằm trong lần xin lúc vào phòng
    const at = scene.indexOf("const robePack = robePackFor");
    expect(at).toBeLessThan(scene.indexOf("const look = playerLook("));
    expect(scene).toMatch(
      /private wantBodyPack\(\) \{\s*this\.wantPacks\(bodyPacksWanted\(this\.thanNamOn\)\);/,
    );
  });
});
