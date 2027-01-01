// Luật prompt ảnh AI + trang phong cách minh hoạ (docs/art/PHONG_CACH_MINH_HOA.md, KE_HOACH_DO_HOA_AI.md mục 9.1 Bước 0).
// Giữ ba thứ KHỚP NHAU: mã (`prompt-rules.mjs`), tài liệu, và nguồn thật của bảng màu (`style.css`, `MAP_STYLES`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CLOSED_MAPS, MONSTER_BY_ID, MONSTERS, NPC_BY_ID } from "@tien-gioi/shared";
import { MAP_STYLES } from "../../src/gfx/map-style";
import { BOSS_CARDS } from "../../src/boss-card";
import { MAP_CARDS, MAP_PACK_CARDS, mapCardTarget } from "../../src/map-card";
import { parsePackDir } from "../build-packs.mjs";
import { BOSS_CARD_FLUX_BATCH, MAP_CARD_FLUX_BATCH } from "./lo-flux.mjs";
import { CJK_REGEX, validateAiSource } from "../check-credits.mjs";
import {
  BANNED_PROMPT_TERMS,
  BOSS_CARD_BATCH,
  NPC_PORTRAIT_BATCH,
  MAP_CARD_BATCH,
  NEGATIVE_PROMPT,
  REQUIRED_NEGATIVE_TERMS,
  STYLE_PALETTE,
  promptViolations,
} from "./prompt-rules.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, "../../..");
const DOC = fs.readFileSync(path.join(REPO, "docs/art/PHONG_CACH_MINH_HOA.md"), "utf8");
const CSS = fs.readFileSync(path.join(REPO, "client/src/style.css"), "utf8");

const GOOD =
  "misty mountain pass at dawn, painterly ink wash landscape, muted palette, no people, no text";
const ok = (p: string, n = NEGATIVE_PROMPT) => promptViolations(p, n);
const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;

describe("promptViolations: luật từ khoá cấm / bắt buộc", () => {
  it("prompt chuẩn hợp lệ; prompt thật của ảnh đầu tiên (login_bg) cũng hợp lệ", () => {
    expect(ok(GOOD)).toEqual([]);
    const j = JSON.parse(
      fs.readFileSync(path.join(REPO, "docs/art/nguon/login_bg.json"), "utf8"),
    ) as { prompt: string; negativePrompt: string };
    expect(promptViolations(j.prompt, j.negativePrompt, "flux")).toEqual([]);
    // Chỉ cụm "cultivation fantasy game" được phép; "game" đứng chỗ khác vẫn bị bắt
    expect(promptViolations(`${j.prompt} Like a mobile game.`, "", "flux").join()).toContain(
      "game",
    );
  });

  it("MỌI từ cấm bị bắt khi đứng riêng trong một mệnh đề (đối chứng: không từ nào bị bỏ sót vì lỗi so khớp)", () => {
    let n = 0;
    for (const [group, terms] of Object.entries(BANNED_PROMPT_TERMS)) {
      for (const t of terms) {
        const v = ok(`${GOOD}, a lake with ${t} nearby`);
        expect(v.join(" | "), `${group}: ${t}`).toContain(`từ cấm "${t}"`);
        // Hoa thường / hoa: không phân biệt
        expect(ok(`${GOOD}, ${t.toUpperCase()}`).join(" | "), `HOA ${t}`).toContain(
          `từ cấm "${t}"`,
        );
        n++;
      }
    }
    expect(n).toBeGreaterThan(50);
  });

  it("so khớp theo TỪ NGUYÊN VẸN: 'context', 'gamer', 'sealed', 'runestone'... không bị coi là từ cấm", () => {
    expect(ok(`${GOOD}, a contextual haze`)).toEqual([]); // chứa "text"
    expect(ok(`${GOOD}, sealed gate`)).toEqual([]); // "seal"
    expect(ok(`${GOOD}, gamerless valley`)).toEqual([]); // "game"
    expect(ok(`${GOOD}, mushroom glow`)).toEqual([]);
  });

  it("mệnh đề phủ định (no / without / avoid) KHÔNG bị quét; từ cấm ở mệnh đề dương thì bị bắt", () => {
    expect(ok(`${GOOD}, no letters, without calligraphy, avoid anime`)).toEqual([]);
    expect(ok(`${GOOD}, letters on a banner`).join()).toContain('"letters"');
    // Chữ "no" ở GIỮA mệnh đề không che từ cấm: chỉ mệnh đề BẮT ĐẦU bằng no / without / avoid mới là phủ định
    expect(ok(`${GOOD}, a gate with no gap and text`).join()).toContain('"text"');
  });

  it("bắt buộc: thiếu 'no text' / thiếu neo phong cách / prompt trống / không phải chuỗi => lỗi", () => {
    expect(ok("misty mountain pass at dawn, painterly landscape, no people").join()).toContain(
      '"no text"',
    );
    expect(ok("misty mountain pass at dawn, no people, no text").join()).toContain(
      "neo phong cách",
    );
    expect(promptViolations("", NEGATIVE_PROMPT)).toEqual(["prompt trống"]);
    expect(promptViolations(undefined, NEGATIVE_PROMPT)).toEqual(["prompt trống"]);
    expect(promptViolations(42, NEGATIVE_PROMPT)).toEqual(["prompt trống"]);
  });

  it("prompt âm phải đủ từng từ bắt buộc; thiếu một từ là lỗi đúng từ đó", () => {
    for (const t of REQUIRED_NEGATIVE_TERMS) {
      const neg = NEGATIVE_PROMPT.split(", ")
        .filter((x) => x !== t)
        .join(", ");
      expect(promptViolations(GOOD, neg).join(" | "), t).toContain(`negativePrompt thiếu "${t}"`);
    }
    expect(promptViolations(GOOD, undefined).length).toBe(REQUIRED_NEGATIVE_TERMS.length);
    expect(promptViolations(GOOD, "").length).toBe(REQUIRED_NEGATIVE_TERMS.length);
  });

  it("validateAiSource (nguồn của `check:credits`) dùng luật này: prompt vi phạm làm tệp nguồn đỏ", () => {
    const base = (over: Record<string, unknown>) =>
      validateAiSource({
        asset: "client/public/assets/ai/x.webp",
        finalSha256: "a".repeat(64),
        rawSha256: "b".repeat(64),
        model: {
          name: "sd_xl_base_1.0.safetensors",
          sha256: "31e35c80fc4829d14f90153f4c74cd59c90b779f6afe05a74cd6120b893f7e5b",
        },
        lora: [],
        comfyui: { comfyui: "0.43.2" },
        workflow: { path: "w.json", sha256: "c".repeat(64) },
        prompt: GOOD,
        negativePrompt: NEGATIVE_PROMPT,
        seed: 1,
        postProcess: [{ script: "client/scripts/art/hau-ky-webp.py" }],
        reviewed: { by: "b", date: "2026-11-17", noText: true, noOtherGameLikeness: true },
        date: "2026-11-17",
        ...over,
      });
    expect(base({})).toEqual([]);
    expect(base({ prompt: `${GOOD}, xianxia temple` }).join()).toContain('từ cấm "xianxia"');
    expect(base({ negativePrompt: "blurry" }).join()).toContain("negativePrompt thiếu");
  });
});

describe("luật được GHIM bằng chữ (xoá nhầm một từ khỏi danh sách thì đỏ)", () => {
  it("từ bắt buộc ở prompt âm và các từ cấm chủ chốt", () => {
    expect([...REQUIRED_NEGATIVE_TERMS]).toEqual([
      "text",
      "letters",
      "watermark",
      "signature",
      "logo",
      "cjk",
      "chinese characters",
    ]);
    const all = Object.values(BANNED_PROMPT_TERMS).flat() as string[];
    for (const t of [
      "genshin",
      "tolkien",
      "skyrim",
      "witcher",
      "zelda",
      "game of thrones",
      "warcraft",
      "greg rutkowski",
      "in the style of",
      "text",
      "calligraphy",
      "hanzi",
      "chinese",
      "xianxia",
      "wuxia",
      "anime",
      "game",
      "photorealistic",
      "portrait of",
    ])
      expect(all, t).toContain(t);
    expect(Object.keys(BANNED_PROMPT_TERMS)).toHaveLength(5);
  });
});

describe("bảng màu khớp nguồn thật (style.css + MAP_STYLES)", () => {
  it("22 màu, không trùng id / màu; mỗi màu bằng ĐÚNG giá trị ở nguồn của nó", () => {
    expect(STYLE_PALETTE).toHaveLength(22);
    expect(new Set(STYLE_PALETTE.map((c) => c.id)).size).toBe(22);
    expect(new Set(STYLE_PALETTE.map((c) => c.hex)).size).toBe(22);
    for (const c of STYLE_PALETTE) {
      expect(c.hex, c.id).toMatch(/^#[0-9a-f]{6}$/);
      if ("css" in c.from) {
        const m = new RegExp(`${c.from.css}:\\s*(#[0-9a-fA-F]{6})\\b`).exec(CSS);
        expect(m, `${c.id}: không thấy ${c.from.css} trong style.css`).not.toBeNull();
        expect(m![1].toLowerCase(), c.id).toBe(c.hex);
      } else {
        const s = MAP_STYLES[c.from.map];
        expect(s, `${c.id}: bản đồ ${c.from.map} không có kiểu`).toBeDefined();
        expect(hex(s.ambient.color), c.id).toBe(c.hex);
      }
    }
  });

  it("mỗi bản đồ có kiểu riêng trong MAP_STYLES đều có màu trong bảng (thêm bản đồ mới thì phải thêm màu)", () => {
    const mapIds = new Set(STYLE_PALETTE.flatMap((c) => ("map" in c.from ? [c.from.map] : [])));
    for (const id of Object.keys(MAP_STYLES)) expect(mapIds.has(id), id).toBe(true);
  });
});

describe("lô 1 (thẻ bản đồ) và tài liệu khớp mã", () => {
  it("mỗi thẻ: bản đồ có thật, ba hạt giống riêng, prompt hợp lệ; ngân sách <= trần gói tải", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.join(REPO, "client/perf-budget.json"), "utf8"),
    ) as { static: { aiAssets: { maxFileKb: number; totalKb: number } } };
    const { items, final, raw } = MAP_CARD_BATCH;
    const seeds = items.flatMap((i: { seeds: number[] }) => i.seeds);
    expect(items).toHaveLength(5);
    expect(new Set(seeds).size).toBe(15);
    expect(new Set(items.map((i: { id: string }) => i.id)).size).toBe(5);
    for (const it of items as Array<{ id: string; mapId: string; prompt: string }>) {
      expect(MAP_STYLES[it.mapId], it.id).toBeDefined();
      expect(promptViolations(it.prompt, NEGATIVE_PROMPT), it.id).toEqual([]);
    }
    // Cỡ thô là cỡ SDXL (bội số của 64), ảnh cuối đúng 3:2 và nhỏ hơn thô
    // Thô ~3:2 (1216x832 là cỡ gốc gần nhất của SDXL, tỉ lệ 1,46): B cắt nhẹ rồi đổi cỡ về ĐÚNG 3:2
    expect(Math.abs(raw.w / raw.h - 1.5)).toBeLessThan(0.05);
    expect(final.w * 2).toBe(final.h * 3);
    expect(raw.w % 64).toBe(0);
    expect(raw.h % 64).toBe(0);
    expect(final.w).toBeLessThan(raw.w);
    // Cỡ THẬT của login_bg + 5 thẻ <= tổng; mỗi thẻ <= trần của lô, trần của lô <= trần mỗi ảnh
    const kb = (id: string) =>
      fs.statSync(path.join(REPO, `client/public/assets/ai/${id}.webp`)).size / 1024;
    expect(final.maxKb).toBeLessThanOrEqual(budget.static.aiAssets.maxFileKb);
    let total = kb("login_bg");
    for (const it of items as Array<{ id: string }>) {
      expect(kb(it.id), it.id).toBeLessThanOrEqual(final.maxKb);
      total += kb(it.id);
    }
    expect(total).toBeLessThanOrEqual(budget.static.aiAssets.totalKb);
  });

  it("tài liệu liệt kê ĐỦ: mọi màu, mọi từ cấm, mọi từ bắt buộc, prompt âm, prompt + hạt giống của từng thẻ", () => {
    for (const c of STYLE_PALETTE) expect(DOC, `màu ${c.id}`).toContain(`\`${c.hex}\``);
    for (const terms of Object.values(BANNED_PROMPT_TERMS))
      for (const t of terms as string[]) expect(DOC, `từ cấm ${t}`).toContain(`\`${t}\``);
    for (const t of REQUIRED_NEGATIVE_TERMS) expect(DOC, `bắt buộc ${t}`).toContain(`\`${t}\``);
    expect(DOC).toContain(NEGATIVE_PROMPT);
    for (const it of MAP_CARD_BATCH.items as Array<{
      id: string;
      prompt: string;
      seeds: number[];
    }>) {
      expect(DOC, `prompt ${it.id}`).toContain(it.prompt);
      for (const s of it.seeds) expect(DOC, `seed ${s}`).toContain(`\`${s}\``);
      expect(DOC, `mục ${it.id}`).toContain(`### \`${it.id}\``);
    }
    expect(DOC).toContain(`${MAP_CARD_BATCH.raw.w}x${MAP_CARD_BATCH.raw.h}`);
    expect(DOC).toContain(`${MAP_CARD_BATCH.final.w}x${MAP_CARD_BATCH.final.h}`);
  });

  it("tài liệu không chứa chữ Hán", () => {
    expect(CJK_REGEX.test(DOC)).toBe(false);
  });
});

describe("lô 2 (thẻ trùm) khớp trò chơi, luật prompt, ngân sách gói art và tài liệu", () => {
  const { items, raw, final } = BOSS_CARD_BATCH;
  const budget = JSON.parse(
    fs.readFileSync(path.join(REPO, "client/perf-budget.json"), "utf8"),
  ) as {
    packs: { art: { maxKb: number; maxFileKb: number } };
  };

  it("bốn trùm THẬT của shared (có boss: true), mỗi trùm một thẻ, bốn hạt giống không trùng với bất kỳ ảnh nào của hai lô", () => {
    expect(items.map((i: { bossId: string }) => i.bossId).sort()).toEqual(
      ["hac_giao", "mang", "thien_han_vuong", "yeu_vuong"].sort(),
    );
    for (const it of items as Array<{
      id: string;
      bossId: string;
      seeds: number[];
      prompt: string;
    }>) {
      const boss = MONSTER_BY_ID[it.bossId];
      expect(boss, `${it.id}: trùm ${it.bossId} không có trong shared`).toBeDefined();
      expect(boss!.boss, `${it.bossId} phải là trùm`).toBe(true);
      expect(it.seeds).toHaveLength(4);
      expect(promptViolations(it.prompt, NEGATIVE_PROMPT), it.id).toEqual([]);
      expect(it.id, "tên tệp = tên JSON nguồn").toMatch(/^the_[a-z_]+$/);
    }
    const all = [
      ...MAP_CARD_BATCH.items.flatMap((i: { seeds: number[] }) => i.seeds),
      ...items.flatMap((i: { seeds: number[] }) => i.seeds),
    ];
    expect(new Set(all).size).toBe(all.length);
    const ids = [...MAP_CARD_BATCH.items, ...items].map((i: { id: string }) => i.id);
    expect(new Set(ids).size).toBe(ids.length); // tên tệp không trùng giữa lô 1 và lô 2
  });

  it("thẻ vuông, cỡ thô SDXL (bội số của 64), nằm trong gói `art:trum` đúng thư mục và trong ngân sách `packs.art`", () => {
    expect(raw.w).toBe(raw.h);
    expect(final.w).toBe(final.h);
    expect(raw.w % 64).toBe(0);
    expect(final.w).toBeLessThan(raw.w);
    expect(BOSS_CARD_BATCH.pack).toBe("art:trum");
    expect(parsePackDir(path.basename(BOSS_CARD_BATCH.dir))).toEqual({
      id: "art:trum",
      kind: "art",
    });
    expect(final.maxKb).toBeLessThanOrEqual(budget.packs.art.maxFileKb);
    expect(items.length * final.maxKb).toBeLessThanOrEqual(budget.packs.art.maxKb);
  });

  it("trùm KHÔNG mặt người / người: mọi prompt có 'no people' và không có từ chỉ người", () => {
    for (const it of items as Array<{ id: string; prompt: string }>) {
      expect(it.prompt, it.id).toContain("no people");
      expect(
        /\b(man|woman|person|human|king|queen|warrior|girl|boy)\b/i.test(it.prompt),
        it.id,
      ).toBe(false);
    }
  });

  it("tài liệu (mục 5b) liệt kê ĐỦ prompt, hạt giống, cỡ và gói của lô 2", () => {
    for (const it of items as Array<{
      id: string;
      bossId: string;
      seeds: number[];
      prompt: string;
    }>) {
      expect(DOC, `prompt ${it.id}`).toContain(it.prompt);
      expect(DOC, `mục ${it.id}`).toContain(`### \`${it.id}\` (trùm \`${it.bossId}\``);
      for (const s of it.seeds) expect(DOC, `seed ${s}`).toContain(`\`${s}\``);
    }
    expect(DOC).toContain(`${raw.w}x${raw.h}`);
    expect(DOC).toContain(`${final.w}x${final.h}`);
    expect(DOC).toContain("## 5b. LÔ 2");
    expect(DOC).toContain(BOSS_CARD_BATCH.dir);
  });
});

describe("lô 3 (chân dung NPC, FLUX.3 Klein) khớp trò chơi, luật prompt, ngân sách gói art và tài liệu", () => {
  const { items, raw, final } = NPC_PORTRAIT_BATCH;
  const list = items as { id: string; npcId: string; ma: string }[];
  const nguon = (id: string) =>
    JSON.parse(fs.readFileSync(path.join(REPO, `docs/art/nguon/${id}.json`), "utf8"));

  it("27 NPC THẬT của shared (không có cao_thi: bảng cáo thị), mã CD-01..27 theo thứ tự, tên tệp = npc_<id>", () => {
    expect(list.map((i) => i.ma)).toEqual(
      Array.from({ length: 27 }, (_, i) => `CD-${String(i + 1).padStart(2, "0")}`),
    );
    expect(new Set(list.map((i) => i.npcId)).size).toBe(27);
    for (const it of list) {
      expect(NPC_BY_ID[it.npcId], `${it.id}: NPC ${it.npcId} không có trong shared`).toBeDefined();
      expect(it.npcId).not.toBe("cao_thi");
      expect(it.id).toBe(`npc_${it.npcId}`);
    }
  });

  it("tệp nguồn từng ảnh: model FLUX.3 Klein, lược đồ sạch, ảnh thô không trùng nhau, không còn mệnh đề mặt khuất bóng", () => {
    const raws = new Set<string>();
    for (const it of list) {
      const j = nguon(it.id);
      expect(j.model.name, it.id).toMatch(/^flux3-image-klein/);
      expect(validateAiSource(j), it.id).toEqual([]);
      expect(j.prompt, it.id).not.toContain("face hidden in shadow");
      raws.add(j.rawSha256);
    }
    expect(raws.size).toBe(list.length);
  });

  it("luật prompt của FLUX: chỉ nới đúng hai cụm và neo pixel art, không có prompt âm; SDXL giữ luật cũ", () => {
    const ok =
      "Detailed pixel art character portrait. Ancient Chinese fantasy setting. No text, no frame. A scholar with a calligraphy brush.";
    expect(promptViolations(ok, "", "flux")).toEqual([]);
    expect(promptViolations(ok, "", "sdxl").join()).toContain('"chinese"');
    expect(promptViolations(ok, "text", "flux").join()).toContain("cfg 1");
    expect(promptViolations(`${ok} Chinese calligraphy on a wall.`, "", "flux").join()).toMatch(
      /"calligraphy".*"chinese"/,
    );
    expect(promptViolations(`${ok} Like genshin.`, "", "flux").join()).toContain("genshin");
    expect(promptViolations(ok.replace("No text, ", ""), "", "flux").join()).toContain("no text");
    expect(promptViolations(ok.replace("pixel art ", ""), "", "flux").join()).toContain("neo");
  });

  it("ảnh vuông, nằm trong gói `art:npc` đúng thư mục; từng ảnh trong trần của lô, cả gói trong ngân sách `packs.art`", () => {
    const budget = JSON.parse(
      fs.readFileSync(path.join(REPO, "client/perf-budget.json"), "utf8"),
    ) as { packs: { art: { maxKb: number; maxFileKb: number } } };
    expect(raw.w).toBe(raw.h);
    expect([final.w, final.h]).toEqual([256, 256]);
    expect(NPC_PORTRAIT_BATCH.pack).toBe("art:npc");
    expect(parsePackDir(path.basename(NPC_PORTRAIT_BATCH.dir))).toEqual({
      id: "art:npc",
      kind: "art",
    });
    expect(final.maxKb).toBeLessThanOrEqual(budget.packs.art.maxFileKb);
    let tong = 0;
    for (const it of list) {
      const { size } = fs.statSync(path.join(REPO, NPC_PORTRAIT_BATCH.dir, `${it.id}.webp`));
      expect(size, it.id).toBeLessThanOrEqual(final.maxKb * 1024);
      tong += size;
    }
    expect(tong).toBeLessThanOrEqual(budget.packs.art.maxKb * 1024);
  });

  it("tài liệu (mục 5c) liệt kê ĐỦ ảnh, NPC, mã thẻ, cỡ và gói của lô 3", () => {
    for (const it of list) {
      expect(DOC, it.id).toContain(
        `| \`${it.id}\` | \`${it.npcId}\` (${NPC_BY_ID[it.npcId].name}) | ${it.ma} |`,
      );
    }
    expect(DOC).toContain("## 5c. LÔ 3");
    expect(DOC).toContain(NPC_PORTRAIT_BATCH.dir);
    expect(DOC).toContain(`${final.w}x${final.h}`);
  });
});

describe("hai lô FLUX (#3222): 11 thẻ bản đồ và 25 thẻ trùm", () => {
  type Item = { id: string; mapId?: string; bossId?: string; prompt: string; seeds: number[] };
  const maps = MAP_CARD_FLUX_BATCH.items as Item[];
  const bosses = BOSS_CARD_FLUX_BATCH.items as Item[];
  const art = (
    JSON.parse(fs.readFileSync(path.join(REPO, "client/perf-budget.json"), "utf8")) as {
      packs: { art: { maxKb: number; maxFileKb: number } };
    }
  ).packs.art;

  it("cộng với thẻ đang có thì phủ ĐỦ mọi bản đồ ĐÃ MỞ có kiểu riêng và mọi trùm", () => {
    const has = (o: object, ids: (string | undefined)[]) => new Set([...Object.keys(o), ...ids]);
    const m = has(
      { ...MAP_CARDS, ...MAP_PACK_CARDS },
      maps.map((i) => i.mapId),
    );
    // Bản đồ còn đóng (`CLOSED_MAPS`) chưa vào được nên chưa cần thẻ; gỡ khỏi danh sách đó là ca này đòi thẻ ngay.
    const closed = new Set(CLOSED_MAPS.map((c) => c.id));
    expect([...m].filter((id) => !closed.has(id!)).sort()).toEqual(
      Object.keys(MAP_STYLES)
        .filter((id) => !closed.has(id))
        .sort(),
    );
    const b = has(
      BOSS_CARDS,
      bosses.map((i) => i.bossId),
    );
    expect([...b].sort()).toEqual(
      MONSTERS.filter((k) => k.boss)
        .map((k) => k.id)
        .sort(),
    );
  });

  it("lời nhắc qua luật FLUX, không trùng nhau; tên tệp không trùng thẻ đã có", () => {
    const all = [...maps, ...bosses];
    for (const it of all) {
      expect(promptViolations(it.prompt, "", "flux"), it.id).toEqual([]);
      expect(it.id).toMatch(/^the_[a-z_]+$/);
      expect(new Set(it.seeds).size, it.id).toBe(2);
    }
    expect(new Set(all.map((i) => i.prompt)).size).toBe(all.length);
    const ids = [...all, ...MAP_CARD_BATCH.items, ...BOSS_CARD_BATCH.items].map(
      (i: { id: string }) => i.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
    for (const it of maps) expect(it.prompt, it.id).toContain("No people");
  });

  it("thẻ trùm chờ ảnh (`choAnh`): có lời nhắc, chưa có ảnh, tệp nguồn hay dòng `BOSS_CARDS`; mọi trùm khác đều có thẻ", () => {
    const cho = BOSS_CARD_FLUX_BATCH.choAnh;
    expect(new Set(cho).size).toBe(cho.length);
    for (const kind of cho) {
      const it = bosses.find((i) => i.bossId === kind);
      expect(it, `${kind} chưa có lời nhắc trong lô`).toBeDefined();
      for (const f of [`docs/art/nguon/${it!.id}.json`, `${BOSS_CARD_BATCH.dir}/${it!.id}.webp`])
        expect(fs.existsSync(path.join(REPO, f)), `có ${f} rồi: gỡ ${kind} khỏi choAnh`).toBe(
          false,
        );
    }
    expect(
      MONSTERS.filter((k) => k.boss && !(k.id in BOSS_CARDS))
        .map((k) => k.id)
        .sort(),
    ).toEqual([...cho].sort());
  });

  it("ảnh đã vào game: lời nhắc, hạt giống ở tệp nguồn khớp lô; đúng cỡ, trong trần mỗi ảnh", () => {
    for (const [lo, list] of [
      [MAP_CARD_FLUX_BATCH, maps],
      [BOSS_CARD_FLUX_BATCH, bosses],
    ] as const)
      for (const it of list) {
        if (it.bossId && BOSS_CARD_FLUX_BATCH.choAnh.includes(it.bossId)) continue;
        const j = JSON.parse(
          fs.readFileSync(path.join(REPO, `docs/art/nguon/${it.id}.json`), "utf8"),
        );
        expect(validateAiSource(j), it.id).toEqual([]);
        expect(j.prompt, it.id).toBe(it.prompt);
        expect(it.seeds, it.id).toContain(j.seed);
        expect(j.postProcess[0].params.size, it.id).toEqual([lo.final.w, lo.final.h]);
        const kb = fs.statSync(path.join(REPO, j.asset)).size / 1024;
        expect(kb, it.id).toBeLessThanOrEqual(lo.final.maxKb);
      }
  });

  it("vừa trần gói `art` mà không nâng; mã gói bản đồ khớp `mapCardTarget` và tên thư mục", () => {
    const { final: f } = MAP_CARD_FLUX_BATCH;
    expect(f.w * 2).toBe(f.h * 3);
    expect(f.maxKb).toBeLessThanOrEqual(art.maxFileKb);
    const dir = path.join(REPO, BOSS_CARD_BATCH.dir);
    const now = fs.readdirSync(dir).reduce((s, n) => s + fs.statSync(path.join(dir, n)).size, 0);
    const missing = bosses.filter((i) => !(i.bossId! in BOSS_CARDS)).length;
    expect(now / 1024 + missing * BOSS_CARD_FLUX_BATCH.final.maxKb).toBeLessThanOrEqual(art.maxKb);
    const t = mapCardTarget("uy_van", { uy_van: "the_uy_van.webp" })!;
    expect(t.packId).toBe(`art:${MAP_CARD_FLUX_BATCH.packPrefix}uy_van`);
    expect(parsePackDir(path.dirname(t.file))).toEqual({ id: t.packId, kind: "art" });
  });
});
