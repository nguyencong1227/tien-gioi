import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MAPS, MONSTER_BY_ID } from "@tien-gioi/shared";
import type { AudioScene } from "./chon-nhac";
import tepDo from "./tep-do.json";
import raw from "./tieng-quai.json";
import { KEEP_BUFS, WorldSounds, type WorldSoundData } from "./tieng-quai";

const data = raw as unknown as WorldSoundData;
const REPO = path.resolve(__dirname, "../../..");
const FILES = [
  ...Object.entries(data.tep).map(([id, t]) => ({ id, ...t, path: `tieng/ai/${id}.mp3` })),
  ...Object.entries(data.mt).map(([id, t]) => ({ id, ...t })),
];
const S: AudioScene = {
  mapId: "han_van",
  inTown: false,
  boss: false,
  duel: false,
  tower: false,
  limbo: false,
  sect: false,
};
const tick = () => new Promise((r) => setTimeout(r, 0));

describe("tieng-quai.json", () => {
  it("mọi quái có họ; mỗi họ đủ tiếng ra đòn và gục, họ có trùm đủ tiếng gầm", () => {
    for (const m of Object.values(MONSTER_BY_ID)) {
      const q = data.quai[m.id];
      expect(q, `${m.id} thiếu dòng ở tieng-quai.json`).toBeDefined();
      for (const ev of ["danh", "guc", ...(m.boss ? ["gam"] : [])])
        expect(data.tep[`${q![0]}_${ev}`], `${m.id} ${ev}`).toBeDefined();
      expect(q![1]).toBeGreaterThanOrEqual(0.6);
      expect(q![1]).toBeLessThanOrEqual(1.5);
    }
    for (const id of Object.keys(data.quai)) expect(MONSTER_BY_ID[id], id).toBeDefined();
  });

  it("trong một họ, trùm luôn trầm hơn quái thường", () => {
    const thuong = new Map<string, number>();
    for (const [id, [ho, r]] of Object.entries(data.quai))
      if (!MONSTER_BY_ID[id]!.boss) thuong.set(ho, Math.min(thuong.get(ho) ?? 9, r));
    for (const [id, [ho, r]] of Object.entries(data.quai))
      if (MONSTER_BY_ID[id]!.boss && thuong.has(ho)) expect(r, id).toBeLessThan(thuong.get(ho)!);
  });

  it("mọi bản đồ có lớp môi trường, nơi nào cũng trỏ tới tệp có thật", () => {
    for (const m of MAPS) expect(data.noi[m.id], m.id).toBeDefined();
    for (const [k, v] of Object.entries(data.noi)) expect(data.mt[v], k).toBeDefined();
  });

  it("độ to đồng đều trong nhóm: môi trường quanh -27 LUFS, tiếng quái / nghề quanh -17", () => {
    const lufs = (id: string) => (tepDo as Record<string, { lufs?: number }>)[id]!.lufs!;
    for (const id of Object.keys(data.mt)) expect(Math.abs(lufs(id) + 27.4), id).toBeLessThan(1);
    // tiếng va chạm ngắn (đá vỡ, rắn quật) bị trần chặn đỉnh giữ lại nên được nhỏ hơn tới 4 dB
    for (const id of Object.keys(data.tep)) {
      expect(lufs(id), id).toBeGreaterThan(-21.5);
      expect(lufs(id), id).toBeLessThan(-16);
    }
  });

  it("tệp khớp băm, đủ mã trong DANH_MUC.md, không vỡ đỉnh, tổng tiếng ngắn <= 1 MB", () => {
    const doc = fs.readFileSync(path.join(REPO, "docs/audio/DANH_MUC.md"), "utf8");
    let tong = 0;
    for (const f of FILES) {
      const buf = fs.readFileSync(path.join(REPO, "client/public/packs", f.path));
      expect(createHash("sha256").update(buf).digest("hex").slice(0, 12), f.id).toBe(f.v);
      expect(doc).toContain(`| ${f.ma} | ${f.ten} |`);
      expect((tepDo as Record<string, { dinh: number }>)[f.id]!.dinh, f.id).toBeLessThanOrEqual(-1);
      if (f.path.startsWith("tieng/")) tong += buf.length;
      if (f.path.includes("/ai/")) {
        const n = JSON.parse(
          fs.readFileSync(path.join(REPO, `docs/audio/nguon/${f.ma}.json`), "utf8"),
        );
        expect([n.id, Number.isInteger(n.seed)], f.ma).toEqual([f.id, true]);
      }
    }
    expect(new Set(FILES.map((f) => f.ma)).size).toBe(FILES.length);
    expect(tong).toBeLessThan(1024 * 1024);
  });
});

describe("WorldSounds", () => {
  const make = (json = async () => data) => {
    const asked: string[] = [];
    let t = 0;
    const w = new WorldSounds<string>(
      json,
      async (u) => (asked.push(u), u),
      () => t,
    );
    return { w, asked, tua: (ms: number) => (t += ms) };
  };

  it("chưa có bảng thì im; lần đầu gặp loài thì tải, lần sau phát ở cao độ của loài", async () => {
    const { w, asked } = make();
    expect(w.mon("lang", "danh")).toBeNull();
    expect(w.amb(S)).toBeNull();
    w.load();
    await tick();
    asked.length = 0;
    expect(w.mon("lang_vuong", "gam")).toBeNull();
    expect(w.mon("lang_vuong", "gam")).toBeNull();
    await tick();
    expect(asked).toEqual([`/packs/tieng/ai/lang_gam.mp3?v=${data.tep.lang_gam!.v}`]);
    expect(w.mon("lang_vuong", "gam")).toEqual({ buf: asked[0], rate: data.quai.lang_vuong![1] });
    expect(w.mon("constructor", "danh")).toBeNull();
  });

  it("bảng tải lỗi: chờ 30 giây mới xin lại, không xin mỗi nhịp", async () => {
    let n = 0;
    const { w, tua } = make(() => (n++, Promise.reject(new Error("mạng"))));
    for (let i = 0; i < 5; i++) w.load();
    await tick();
    w.load();
    expect(n).toBe(1);
    tua(30_001);
    w.load();
    expect(n).toBe(2);
  });

  it("giữ có trần, bỏ tiếng lâu không dùng nhất", async () => {
    const { w, asked } = make();
    w.load();
    await tick();
    const ids = Object.keys(data.tep).slice(0, KEEP_BUFS + 1);
    for (const id of ids) w.get(id);
    await tick();
    asked.length = 0;
    expect(w.get(ids.at(-1)!)).not.toBeNull();
    expect(w.get(ids[0]!)).toBeNull();
    expect(asked).toHaveLength(1);
  });

  it("lớp môi trường theo nơi đứng; đấu trường / bản đồ lạ thì im", async () => {
    const { w } = make();
    w.load();
    await tick();
    const ma = (x: Partial<AudioScene>) => w.amb({ ...S, ...x })?.id ?? null;
    expect(ma({})).toBe("tuyet");
    expect(ma({ inTown: true })).toBe("cho");
    expect(ma({ tower: true })).toBe("hang");
    expect(ma({ limbo: true, inTown: true })).toBe("u_hon");
    expect(ma({ mapId: "constructor" })).toBeNull();
  });
});
