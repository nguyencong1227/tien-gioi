// Thân NPC từ gói riêng Wuxia (`gfx/private-npc.ts`, NPC-02 / 05 / 08): phần thuần, bộ nạp bằng cảnh giả, bảng khớp lưới chibi thật, và CHỐT CHẶN "không tệp của gói riêng trong kho mã".
// Mọi ca chạy ở `npm test` mặc định KHÔNG cần tệp thật của gói (CI không có).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { NPCS, NPC_BY_ID } from "@tien-gioi/shared";
import {
  PRIVATE_ART,
  PRIVATE_ART_FALLBACK_GRID,
  PRIVATE_MAP_PACKS,
  PRIVATE_NPC_FRAME,
  PRIVATE_NPC_IDS,
  PRIVATE_NPC_PACK,
  PRIVATE_NPC_RETIRED,
  privateArtViolations,
  type PrivateArtEntry,
} from "./private-art";
import {
  hasPrivateNpcArt,
  loadPrivateNpcTexture,
  npcTextureKey,
  privateNpcTextureKey,
  privateNpcUrl,
  type NpcLoaderScene,
} from "./private-npc";

const root = path.resolve(__dirname, "../../..");

describe("bảng PRIVATE_ART: thân NPC Wuxia ĐÃ GỠ từ mục 81 (#2016)", () => {
  it("ba NPC cũ (Hà lão, Mạc Thông, Phó Quang) là NPC có thật, nằm trong danh sách GỠ; không NPC nào còn đè thân riêng", () => {
    expect([...PRIVATE_NPC_RETIRED].sort()).toEqual(["duoc_su", "lai_buon", "lai_buon_suong"]);
    expect(NPC_BY_ID.duoc_su.name).toBe("Hà lão");
    expect(NPC_BY_ID.lai_buon.name).toBe("Mạc Thông");
    expect(NPC_BY_ID.lai_buon_suong.name).toBe("Phó Quang");
    expect(PRIVATE_NPC_IDS).toEqual([]);
    expect(PRIVATE_ART).toEqual({});
    expect(PRIVATE_NPC_RETIRED.filter((id) => PRIVATE_NPC_IDS.includes(id))).toEqual([]);
  });

  it("bảng rỗng vẫn khớp lưới hình thay thế (bộ kiểm cấu trúc không đỏ); hình dùng thật của ba NPC là khung chibi `npc-<id>` 36 x 42 trong atlas chính", () => {
    expect(privateArtViolations(PRIVATE_ART, PRIVATE_ART_FALLBACK_GRID)).toEqual([]);
    expect(Object.keys(PRIVATE_ART_FALLBACK_GRID).filter((k) => k.startsWith("npc-"))).toEqual([]);
    const atlas = JSON.parse(
      fs.readFileSync(path.join(root, "client/public/assets/atlas.json"), "utf8"),
    ) as { frames: Record<string, { frame: { w: number; h: number } }> };
    for (const id of PRIVATE_NPC_RETIRED) {
      const f = atlas.frames[`npc-${id}`];
      expect(f, `atlas thiếu khung npc-${id}`).toBeDefined();
      expect([f!.frame.w, f!.frame.h]).toEqual([...PRIVATE_NPC_FRAME]);
    }
  });

  it("gói NPC KHÔNG chặn màn chuyển cảnh: PRIVATE_MAP_PACKS không nhắc tới nó", () => {
    expect(Object.values(PRIVATE_MAP_PACKS).flat()).not.toContain(PRIVATE_NPC_PACK);
  });
});

describe("hàm thuần", () => {
  const ready = {
    state: (id: string) => (id === `private:${PRIVATE_NPC_PACK}` ? "ready" : "idle"),
    fileUrl: (_id: string, f: string) => `/assets-private/${PRIVATE_NPC_PACK}/${f}?v=abc`,
  } as const;
  const fakeTable: Record<string, PrivateArtEntry> = Object.fromEntries(
    PRIVATE_NPC_RETIRED.map((id) => [
      `npc-${id}`,
      { pack: PRIVATE_NPC_PACK, path: `${id}.png`, frameWidth: 36, frameHeight: 42 },
    ]),
  );

  it("MẶC ĐỊNH không NPC nào có ảnh riêng: ba NPC cũ cũng không, dù gói `ready` và có tệp (luôn dùng `npc-<id>` của atlas chính)", () => {
    for (const id of [
      ...PRIVATE_NPC_RETIRED,
      "tho_ren",
      "truong_tran",
      "constructor",
      "__proto__",
      "",
    ]) {
      expect(hasPrivateNpcArt(id), id).toBe(false);
      expect(privateNpcUrl(ready as never, id), id).toBeNull();
      // cả khi bảng có tệp của họ (kho gói riêng còn nguyên trên máy): vẫn null
      expect(privateNpcUrl(ready as never, id, fakeTable), id).toBeNull();
    }
    // không NPC nào của game bị đè (kể cả NPC thêm sau này)
    expect(Object.values(NPCS).filter((n) => hasPrivateNpcArt(n.id))).toEqual([]);
  });

  it("khoá texture riêng khác khoá chibi (bộ máy còn nguyên cho gói riêng về sau)", () => {
    expect(privateNpcTextureKey("duoc_su")).toBe("npc-private-duoc_su");
    expect(hasPrivateNpcArt("duoc_su", ["duoc_su"])).toBe(true);
    for (const k of ["tho_ren", "truong_tran", "constructor", "__proto__", "", "npc-duoc_su"])
      expect(hasPrivateNpcArt(k, ["duoc_su"]), k).toBe(false);
  });

  it("privateNpcUrl (bộ máy, với danh sách thử): chỉ khi gói `ready` VÀ NPC có ảnh; gói chưa sẵn sàng / NPC khác => null", () => {
    const ids = ["duoc_su", "lai_buon"];
    expect(privateNpcUrl(ready as never, "duoc_su", fakeTable, ids)).toBe(
      `/assets-private/${PRIVATE_NPC_PACK}/duoc_su.png?v=abc`,
    );
    expect(privateNpcUrl(ready as never, "tho_ren", fakeTable, ids)).toBeNull();
    expect(privateNpcUrl(ready as never, "constructor", fakeTable, ids)).toBeNull();
    expect(privateNpcUrl(ready as never, "lai_buon_suong", fakeTable, ids)).toBeNull(); // trong bảng nhưng không trong danh sách
    const idle = { state: () => "idle", fileUrl: () => "x" } as const;
    expect(privateNpcUrl(idle as never, "duoc_su", fakeTable, ids)).toBeNull();
    const failed = { state: () => "failed", fileUrl: () => null } as const;
    expect(privateNpcUrl(failed as never, "lai_buon", fakeTable, ids)).toBeNull();
  });

  it("npcTextureKey: thân riêng nếu ĐÃ nạp, không thì chibi; ba NPC cũ (chưa từng nạp thân riêng) ra chibi", () => {
    for (const id of PRIVATE_NPC_RETIRED) expect(npcTextureKey(id, () => false)).toBe(`npc-${id}`);
    expect(npcTextureKey("duoc_su", (k) => k === "npc-private-duoc_su")).toBe(
      "npc-private-duoc_su",
    );
    expect(npcTextureKey("tho_ren", () => true)).toBe("npc-private-tho_ren"); // hàm thuần: có texture riêng thì dùng (chỉ nạp cho NPC trong bảng)
  });
});

function fakeScene(
  size: { width: number; height: number } | null,
  opts: { throwOnLoad?: boolean } = {},
) {
  const textures = new Map<string, { width: number; height: number }>();
  const listeners = new Set<() => void>();
  const scene: NpcLoaderScene & { fire: (withTexture: boolean) => void } = {
    textures: {
      exists: (k) => textures.has(k),
      remove: vi.fn((k: string) => textures.delete(k)),
      get: (k) => ({
        getSourceImage: () => {
          const s = textures.get(k);
          if (!s) throw new Error("không có");
          return s;
        },
      }),
    },
    load: {
      image: vi.fn(() => {
        if (opts.throwOnLoad) throw new Error("mạng lỗi");
      }),
      once: (_e, fn) => listeners.add(fn as () => void),
      off: (_e, fn) => listeners.delete(fn as () => void),
      start: vi.fn(),
    },
    fire(withTexture) {
      if (withTexture && size) textures.set("npc-private-duoc_su", size);
      for (const fn of [...listeners]) fn();
    },
  };
  return { scene, textures };
}

describe("loadPrivateNpcTexture: không bao giờ ném lỗi", () => {
  const ok = { width: PRIVATE_NPC_FRAME[0], height: PRIVATE_NPC_FRAME[1] };

  it("đã có texture: xong ngay, không nạp lại", () => {
    const { scene, textures } = fakeScene(ok);
    textures.set("npc-private-duoc_su", ok);
    const done = vi.fn();
    loadPrivateNpcTexture(scene, "duoc_su", "/u.png", done);
    expect(done).toHaveBeenCalledWith(true);
    expect(scene.load.image).not.toHaveBeenCalled();
  });

  it("nạp xong đúng 36 x 42: true, đúng một lần", () => {
    const { scene } = fakeScene(ok);
    const done = vi.fn();
    loadPrivateNpcTexture(scene, "duoc_su", "/u.png?v=1", done);
    expect(scene.load.image).toHaveBeenCalledWith("npc-private-duoc_su", "/u.png?v=1");
    scene.fire(true);
    scene.fire(true);
    expect(done).toHaveBeenCalledOnce();
    expect(done).toHaveBeenCalledWith(true);
  });

  it("SAI cỡ (bảng sai / ảnh thay lạ): xoá texture và báo false => NPC giữ chibi (không vỡ bố cục)", () => {
    const { scene, textures } = fakeScene({ width: 128, height: 160 });
    const done = vi.fn();
    loadPrivateNpcTexture(scene, "duoc_su", "/u.png", done);
    scene.fire(true);
    expect(done).toHaveBeenCalledWith(false);
    expect(scene.textures.remove).toHaveBeenCalledWith("npc-private-duoc_su");
    expect(textures.has("npc-private-duoc_su")).toBe(false);
  });

  it("tệp lỗi (không ra texture) hoặc `load.image` ném: false, không ném ra ngoài", () => {
    const a = fakeScene(ok);
    const doneA = vi.fn();
    loadPrivateNpcTexture(a.scene, "duoc_su", "/u.png", doneA);
    a.scene.fire(false);
    expect(doneA).toHaveBeenCalledWith(false);
    const b = fakeScene(ok, { throwOnLoad: true });
    const doneB = vi.fn();
    expect(() => loadPrivateNpcTexture(b.scene, "duoc_su", "/u.png", doneB)).not.toThrow();
    expect(doneB).toHaveBeenCalledWith(false);
  });
});

describe("nối dây ở WorldScene (canh mã nguồn; hành vi thật: client/scripts/check-npc-wuxia.mjs)", () => {
  const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");

  it("NPC dựng bằng npcTextureKey (thân riêng nếu đã nạp, không thì chibi) và gói được xin ở vào cảnh / đổi bản đồ / khi gói riêng sẵn sàng", () => {
    expect(scene).toContain("npcTextureKey(npc.id, (k) => this.textures.exists(k))");
    expect([...scene.matchAll(/this\.refreshPrivateNpcs\(\);/g)].length).toBeGreaterThanOrEqual(3);
    const hook = scene.indexOf("isPrivatePackDefId(id)");
    expect(scene.indexOf("this.refreshPrivateNpcs();", hook)).toBeGreaterThan(hook);
  });

  it("chỉ nạp NPC của bản đồ HIỆN TẠI có ảnh riêng; sai cỡ / lỗi không ném; không nằm trong PRIVATE_MAP_PACKS", () => {
    const at = scene.indexOf("private refreshPrivateNpcs()");
    const body = scene.slice(at, scene.indexOf("\n  }\n", at));
    expect(body).toContain("npcsOfMap(this.map.def.id).filter((n) => hasPrivateNpcArt(n.id))");
    expect(body).toContain("privatePackDefId(PRIVATE_NPC_PACK)");
    expect(body).toContain("loadPrivateNpcTexture(this, npc.id, url");
  });

  it("danh sách rỗng (mục 81): `refreshPrivateNpcs` thoát TRƯỚC khi xin gói riêng nên máy có gói cũng không tải thân Wuxia", () => {
    const at = scene.indexOf("private refreshPrivateNpcs()");
    const body = scene.slice(at, scene.indexOf("\n  }\n", at));
    const guard = body.indexOf("if (mine.length === 0) return;");
    expect(guard).toBeGreaterThan(-1);
    expect(body.indexOf("p.ensure(")).toBeGreaterThan(guard);
    expect(body.indexOf("loadPrivateNpcTexture(")).toBeGreaterThan(guard);
  });
});

describe("CHỐT CHẶN: tệp của gói riêng KHÔNG nằm trong kho mã (mục 63)", () => {
  it("git ls-files không có ảnh / âm thanh nào mang dấu vết gói riêng (assets-private, wuxia_npc, Wuxia_RTS) hay ảnh NPC Wuxia dựng ra", () => {
    let files: string[];
    try {
      files = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n");
    } catch {
      return; // bản sao không phải kho git (gói nguồn): không có gì để quét
    }
    const media = /\.(png|webp|jpe?g|gif|ogg|mp3|wav|zip)$/i;
    const traces = /assets-private|wuxia_npc|Wuxia_RTS|wuxia-rts/i;
    const bad = files.filter((f) => media.test(f) && traces.test(f));
    expect(bad, `tệp gói riêng nằm trong kho: ${bad.join(", ")}`).toEqual([]);
    // ảnh thân NPC (tên theo id NPC) cũng không được nằm dưới client/public
    for (const id of [...PRIVATE_NPC_IDS, ...PRIVATE_NPC_RETIRED]) {
      expect(
        files.filter((f) => f.startsWith("client/public/") && f.endsWith(`/${id}.png`)),
        id,
      ).toEqual([]);
    }
  });
});
