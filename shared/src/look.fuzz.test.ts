// Fuzz thuộc tính (hạt cố định, mulberry32) cho ngoại hình / ngoại trang (mục 81, docs/THIET_KE_NGOAI_HINH.md; #2033).
// Bổ sung cho `look.test.ts` (các ca tay): ở đây chạy HÀNG NGHÌN đầu vào NGẪU NHIÊN CÓ HẠT (kể cả rác độc) qua MỌI hàm thuần
// của hợp đồng ngoài hình và khẳng định các BẤT BIẾN (không ném lỗi, đầu ra luôn "sạch", ô ngoài chế độ luôn giữ nguyên,
// vòng khứ hồi ổn định, kho không bao giờ phình / không đổi gì khi đã có). Sạch = kịch bản lặp lại được, KHÔNG dùng Math.random.
//
// Bất biến kiểm (đủ răng để đột biến mã thật đỏ — đã xác minh bằng cách phá từng hàm):
//  - decodeLook / displayLook / sanitizeLook / encodeLook KHÔNG BAO GIỜ ném lỗi với đầu vào bất kỳ.
//  - decodeLook: đầu ra là Look (mọi ô LOOK_KEYS số nguyên >= 0) — KHÔNG đòi sạch tuyệt đối (hợp đồng "KHÔNG kiểm khoảng"; rác -> khởi đầu).
//  - displayLook: đầu ra "vẽ được" — mọi ô số nguyên >= 0; ô bảng màu trong LOOK_PALETTE_MAX; mã lạ -> 0 (face/hair -> khởi đầu); mặt / tóc không bao giờ 0.
//  - sanitizeLook: ô NGOÀI mode luôn giữ nguyên `prev`; KHÔNG sửa `prev` (kể cả prev đóng băng); mặt / tóc >= 1; đầu ra là điểm bất động (sanitize lại với prev = đầu ra → giống hệt).
//  - encodeLook -> decodeLook vòng khứ hồi ổn định với mọi giá trị <= 46655; encode luôn <= LOOK_STR_MAX và mỗi ô <= 3 ký tự hệ 36.
//  - sanitizeWardrobe: chỉ trả id đúng văn phạm, không trùng, <= WARDROBE_MAX; rác -> undefined.
//  - wardrobeWith: id lạ -> unknown; đã có / mục start -> added:false, kho KHÔNG đổi; thêm -> cộng đúng; đầy -> full, KHÔNG gỡ mục nào; KHÔNG sửa đối số.
// Chạy sâu: `FUZZ_ITERS=2000 npx vitest run shared/src/look.fuzz.test.ts`.
import { describe, expect, it } from "vitest";
import {
  COSMETIC_ID_RE,
  COSMETICS,
  LOOK_KEYS,
  LOOK_MODE_KEYS,
  LOOK_NPC_ID_RE,
  LOOK_PALETTE_MAX,
  LOOK_STR_MAX,
  PALETTE_LOOK_KEYS,
  WARDROBE_MAX,
  cosmeticAt,
  decodeLook,
  defaultLook,
  displayLook,
  encodeLook,
  LOOK_SALON_FEE,
  parseLookBuy,
  parseLookSalon,
  parseLookSet,
  parseWardrobeMsg,
  sanitizeLook,
  sanitizeWardrobe,
  wardrobeWith,
  type CosmeticDef,
  type CosmeticSlot,
  type Gender,
  type Look,
  type LookKey,
  type LookMode,
  type PaletteLookKey,
} from "./index";

/** Hạt cố định: kịch bản lặp lại được (KHÔNG dùng Math.random). */
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const PER = Number(process.env.FUZZ_ITERS) || 400; // mỗi hạt -> ~PER vòng/function (~3200/function)

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(rand: () => number, xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!;
const randInt = (rand: () => number, min: number, max: number): number =>
  min + Math.floor(rand() * (max - min + 1));

const GENDERS: Gender[] = ["nam", "nu"];
const MODES: LookMode[] = ["create", "salon", "wear"];
const isPalette = (k: LookKey): k is PaletteLookKey =>
  (PALETTE_LOOK_KEYS as readonly LookKey[]).includes(k);

/** Bảng thử: đủ nguồn (start/shop/achievement/duyen/boss/sect_level/event), cả hai giới, và mục đã gỡ. */
const TABLE: readonly CosmeticDef[] = [
  {
    id: "face_a",
    slot: "face",
    code: 1,
    name: "Mặt A",
    desc: "Mặt khởi đầu A.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "face_nu",
    slot: "face",
    code: 2,
    name: "Mặt nữ",
    desc: "Mặt riêng nữ.",
    for: "nu",
    source: { kind: "start" },
  },
  {
    id: "face_shop",
    slot: "face",
    code: 3,
    name: "Mặt bán",
    desc: "Mặt bán ở tiệm.",
    for: "chung",
    source: { kind: "shop", price: 500 },
  },
  {
    id: "face_ach",
    slot: "face",
    code: 4,
    name: "Mặt thành tựu",
    desc: "Mặt của thành tựu.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_2" },
  },
  {
    id: "face_gone",
    slot: "face",
    code: 5,
    name: "Mặt đã gỡ",
    desc: "Đã gỡ.",
    for: "chung",
    source: { kind: "start" },
    retired: true,
  },
  {
    id: "hair_a",
    slot: "hair",
    code: 1,
    name: "Tóc A",
    desc: "Tóc khởi đầu A.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "hair_nam",
    slot: "hair",
    code: 2,
    name: "Tóc nam",
    desc: "Tóc riêng nam.",
    for: "nam",
    source: { kind: "start" },
  },
  {
    id: "outfit_start",
    slot: "outfit",
    code: 1,
    name: "Áo khởi đầu",
    desc: "Ai cũng có.",
    for: "chung",
    source: { kind: "start" },
  },
  {
    id: "outfit_shop",
    slot: "outfit",
    code: 2,
    name: "Áo bán",
    desc: "Bán ở tiệm.",
    for: "chung",
    source: { kind: "shop", price: 900 },
  },
  {
    id: "outfit_nu",
    slot: "outfit",
    code: 3,
    name: "Váy nữ",
    desc: "Riêng nữ.",
    for: "nu",
    source: { kind: "shop", price: 900 },
  },
  {
    id: "outfit_gone",
    slot: "outfit",
    code: 4,
    name: "Áo đã gỡ",
    desc: "Không còn.",
    for: "chung",
    source: { kind: "shop", price: 900 },
    retired: true,
  },
  {
    id: "hat_ach",
    slot: "hat",
    code: 1,
    name: "Mũ thành tựu",
    desc: "Mũ của thành tựu.",
    for: "chung",
    source: { kind: "achievement", id: "kiep_2" },
  },
  {
    id: "cloak_duy",
    slot: "cloak",
    code: 1,
    name: "Choàng Duyên",
    desc: "Mua bằng Duyên.",
    for: "chung",
    source: { kind: "duyen", cost: 5 },
  },
  {
    id: "boots_boss",
    slot: "boots",
    code: 1,
    name: "Hài trùm",
    desc: "Phần thưởng trùm.",
    for: "chung",
    source: { kind: "boss", id: "tron_bo" },
  },
  {
    id: "acc_sect",
    slot: "accessory",
    code: 1,
    name: "Phụ tông môn",
    desc: "Cấp tông môn.",
    for: "chung",
    source: { kind: "sect_level", level: 3 },
  },
  {
    id: "wpn_evt",
    slot: "weaponSkin",
    code: 1,
    name: "Vũ khí sự kiện",
    desc: "Sự kiện tay có.",
    for: "chung",
    source: { kind: "event", tag: "nam_moi" },
  },
];
const OWNED_POOL = [
  "outfit_shop",
  "outfit_nu",
  "hat_ach",
  "cloak_duy",
  "boots_boss",
  "acc_sect",
  "wpn_evt",
  "face_ach",
];

const MAX_DEPTH = 4; // giới hạn đệ quy của bộ sinh rác (tránh tràn stack harness, KHÔNG liên quan mã game)

/** Sinh một giá trị RÁC / ĐỘC (đủ loại: undefined, số lạ, chuỗi độc, mảng, hàm, BigInt, Symbol, prototype pollution...). */
function garbage(rand: () => number, depth = 0): unknown {
  const leaf = depth >= MAX_DEPTH;
  return pick(rand, [
    undefined,
    null,
    true,
    false,
    0,
    1,
    -1,
    7,
    1.5,
    NaN,
    Infinity,
    -Infinity,
    1e21,
    2 ** 32,
    2 ** 53,
    2 ** 53 + 1,
    46655,
    46656,
    65535,
    1e9,
    garbageString(rand, depth),
    leaf ? "leaf" : [garbage(rand, depth + 1), pick(rand, OWNED_POOL), garbageString(rand, depth)],
    {},
    [],
    new Date(0),
    () => 1,
    10n,
    Symbol("x"),
    "constructor",
    "__proto__",
    "toString",
    "x".repeat(randInt(rand, 100, 5000)),
    garbageObject(rand, depth),
    Object.create({ [pick(rand, ["outfit", "skin", "face"])]: randInt(rand, 0, 99999) }),
    JSON.parse('{"__proto__": {"outfit": 3}, "constructor": 1}'),
  ]);
}

/** Chuỗi rác: rỗng, dấu chấm lộn xộn, chữ HOA, âm, siêu dài, unicode lạ... */
function garbageString(rand: () => number, depth = 0): string {
  const kind = randInt(rand, 0, 10);
  switch (kind) {
    case 0:
      return "";
    case 1:
      return ".";
    case 2:
      return "...";
    case 3:
      return "A.B";
    case 4:
      return "-1.-1";
    case 5:
      return "1..2";
    case 6:
      return "é ẚ ź".repeat(randInt(rand, 1, 40));
    case 7:
      return "z".repeat(randInt(rand, 1, LOOK_STR_MAX + 50));
    case 8:
      return Array.from({ length: randInt(rand, 1, 30) }, () => randInt(rand, 0, 99999)).join(".");
    case 9:
      return "zzz.zzz.zzz.zzz.zzz.zzz.zzz";
    default:
      return depth >= MAX_DEPTH
        ? "leaf"
        : `${randInt(rand, 0, 5)}${garbageString(rand, depth + 1)}`;
  }
}

/** Đối tượng rác: thuộc tính thừa kế, prototype pollution, giá trị lạ, khoá `constructor` / `__proto__`. */
function garbageObject(rand: () => number, depth = 0): Record<string, unknown> {
  if (depth >= MAX_DEPTH) return {};
  const roll = rand();
  if (roll < 0.34)
    return {
      __proto__: { outfit: randInt(rand, 0, 99999) },
      constructor: garbage(rand, depth + 1),
    };
  if (roll < 0.67) return Object.create({ outfit: randInt(rand, 0, 99999) });
  const o: Record<string, unknown> = {};
  for (const k of pick(rand, [LOOK_KEYS, LOOK_MODE_KEYS.salon, LOOK_MODE_KEYS.wear]))
    o[k] = garbage(rand, depth + 1);
  return o;
}

/** Look với mọi giá trị trong tầm VẼ ĐƯỢC (palette trong max, mã <= 46655): để kiểm vòng khứ hồi encode/decode. */
function cleanLook(rand: () => number): Look {
  const l = {} as Look;
  for (const k of LOOK_KEYS) {
    if (isPalette(k)) l[k] = randInt(rand, 0, LOOK_PALETTE_MAX[k]);
    else l[k] = randInt(rand, 0, 46655);
  }
  return l;
}

/** Look với giá trị CÓ THỂ NGOÀI TẦM (palette dư 3, mã ngẫu nhiên tới triệu): để kiểm mọi hàm không ném / luôn sạch. */
function hostileLook(rand: () => number): Look {
  const l = {} as Look;
  for (const k of LOOK_KEYS) {
    if (isPalette(k)) l[k] = randInt(rand, 0, LOOK_PALETTE_MAX[k] + 3);
    else l[k] = randInt(rand, 0, 1_000_000);
  }
  return l;
}

/** Chuỗi công khai hợp lệ (encode của cleanLook) HOẶC chuỗi rác — để fuzz đầu vào dạng chuỗi. */
function lookString(rand: () => number): string {
  return rand() < 0.5 ? encodeLook(cleanLook(rand)) : garbageString(rand);
}

const NONE = new Set<string>();
/** id đã sở hữu (nguồn shop/achievement/duyen/boss/sect/event, chung hoặc đúng giới): để fuzz nhánh "có trong kho". */
const OWNED_SET = new Set(OWNED_POOL);
/** id MỚI có thể thêm (nguồn không phải start, chưa trong OWNED_POOL): để fuzz nhánh "added" và "full". */
const ADDABLE = ["face_shop", "face_ach"];

/** Sinh `owned` ngẫu nhiên (tập con của pool). */
function partialOwned(rand: () => number): Set<string> {
  const s = new Set<string>();
  for (const id of OWNED_POOL) if (rand() < 0.5) s.add(id);
  return s;
}

/** Bộ ctx cho sanitizeLook với `owned` lấy từ pool, `prev` là Look đã làm sạch. */
function makeCtx(
  rand: () => number,
  table: readonly CosmeticDef[],
): {
  gender: Gender;
  owned: ReadonlySet<string>;
  prev: Look;
  mode: LookMode;
  table: readonly CosmeticDef[];
} {
  const gender = pick(rand, GENDERS);
  // đôi khi rỗng, đôi khi đầy, đôi khi tập con
  const owned = pick(rand, [NONE, OWNED_SET, partialOwned(rand)]);
  const prev = sanitizeLook(cleanLook(rand), {
    gender,
    owned,
    prev: defaultLook(gender, table),
    mode: "create",
    table,
  });
  return { gender, owned, prev, mode: pick(rand, MODES), table };
}

/**
 * Đầu ra Look "sạch" (một lệnh trả boolean, KHÔNG format tin nhắn trong vòng nóng): mọi ô số nguyên >= 0; ô bảng màu trong max;
 * mặt / tóc không 0; mã khác 0 phải là mã có thật trong bảng (sanitizeLook / displayLook chỉ bao giờ tạo mã thật hoặc 0).
 */
function cleanOk(out: Look, table: readonly CosmeticDef[]): boolean {
  for (const k of LOOK_KEYS) {
    if (!Number.isInteger(out[k]) || out[k] < 0) return false;
    if (isPalette(k)) {
      if (out[k] > LOOK_PALETTE_MAX[k]) return false;
    } else if (out[k] === 0) {
      if (k === "face" || k === "hair") return false;
    } else if (!cosmeticAt(k as unknown as CosmeticSlot, out[k], table)) {
      return false;
    }
  }
  return true;
}

/** Ô NGOÀI mode có giữ nguyên `prev` không. */
function outsideOk(out: Look, prev: Look, mode: LookMode): boolean {
  for (const k of LOOK_KEYS)
    if (!LOOK_MODE_KEYS[mode].includes(k) && out[k] !== prev[k]) return false;
  return true;
}

/** Giống `outsideOk`: khẳng định sanitizeLook KHÔNG đổi ô NGOÀI mode (=> KHÔNG sửa `prev`). */
function sameLook(out: Look, prev: Look, mode: LookMode): boolean {
  return outsideOk(out, prev, mode);
}

/**
 * Bất biến YẾU cho `decodeLook`: mọi ô LOOK_KEYS là số nguyên >= 0. `decodeLook` KHÔNG kiểm khoảng / mã thật
 * (hợp đồng: "KHÔNG kiểm khoảng"; rác -> về khởi đầu, mã lạ giữ nguyên để `displayLook` chuẩn hoá) nên KHÔNG đòi sạch tuyệt đối.
 */
function intLookOk(out: Look): boolean {
  for (const k of LOOK_KEYS) if (!Number.isInteger(out[k]) || out[k] < 0) return false;
  return true;
}

describe("fuzzNgoaiHinh", () => {
  const t0 = Date.now();
  const total: Record<string, number> = {};
  const tick = (name: string) => (total[name] = (total[name] ?? 0) + 1);

  // -------------------------------------------------------------------------------------------------
  // encodeLook: KHÔNG ném với Look rác; đầu ra luôn <= LOOK_STR_MAX, mỗi ô <= 3 ký tự hệ 36, đúng số ô.
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("encodeLook: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const l = hostileLook(rand);
      let s = "";
      expect(() => (s = encodeLook(l)), `hạt ${seed} it${i}`).not.toThrow();
      const parts = s.split(".");
      // một lệnh: đúng số ô, mọi ô là 1-3 ký tự hệ 36, chuỗi trong trần
      const ok =
        parts.length === LOOK_KEYS.length &&
        s.length <= LOOK_STR_MAX &&
        parts.every((p) => /^[0-9a-z]{1,3}$/.test(p));
      expect(ok, `hạt ${seed} it${i}: đầu ra encode không hợp lệ`).toBe(true);
      tick("encodeLook");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // decodeLook: KHÔNG ném với đầu vào bất kỳ; đầu ra luôn sạch; chuỗi rác thuần -> về bộ khởi đầu.
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("decodeLook: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const g = pick(rand, GENDERS);
      const input = i % 3 === 0 ? garbage(rand) : lookString(rand);
      let out!: Look;
      expect(() => (out = decodeLook(input, g, TABLE)), `hạt ${seed} it${i}`).not.toThrow();
      expect(intLookOk(out), `hạt ${seed} it${i}: decodeLook không phải Look nguyên >= 0`).toBe(
        true,
      );
      // chuỗi KHÔNG có phần base36 hợp lệ nào -> không có thông tin -> giống hệt bộ khởi đầu
      // (chuỗi chỉ hồi từng ô: có phần hợp lệ thì ô đó được giải mã, KHÔNG về khởi đầu — nên bỏ qua ca đó).
      if (typeof input === "string" && !input.split(".").some((p) => /^[0-9a-z]{1,3}$/.test(p)))
        expect(decodeLook(input, g, TABLE), `hạt ${seed}: rác về khởi đầu`).toEqual(
          defaultLook(g, TABLE),
        );
      tick("decodeLook");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // Vòng khứ hồi encode -> decode ổn định với mọi giá trị <= 46655 (giá trị lớn hơn bị cap ở encode).
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("encode/decode vòng khứ hồi: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const g = pick(rand, GENDERS);
      const l = cleanLook(rand);
      const s = encodeLook(l);
      expect(decodeLook(s, g, TABLE), `hạt ${seed} it${i}: khứ hồi`).toEqual(l);
      expect(encodeLook(decodeLook(s, g, TABLE)), `hạt ${seed} it${i}: ổn định`).toBe(s);
      tick("roundtrip");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // displayLook: KHÔNG ném; đầu ra luôn sạch; mặt/tóc không bao giờ 0 (bảng thử luôn có khởi đầu).
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("displayLook: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const g = pick(rand, GENDERS);
      const input = i % 2 === 0 ? hostileLook(rand) : lookString(rand);
      let out!: Look;
      expect(() => (out = displayLook(input, g, TABLE)), `hạt ${seed} it${i}`).not.toThrow();
      expect(cleanOk(out, TABLE), `hạt ${seed} it${i}: displayLook không sạch`).toBe(true);
      expect(out.face > 0 && out.hair > 0, `hạt ${seed} it${i}: mặt/tóc = 0`).toBe(true);
      tick("displayLook");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // sanitizeLook: KHÔNG ném; đầu ra sạch; ô NGOÀI mode giữ nguyên prev; KHÔNG sửa prev; là điểm bất động.
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("sanitizeLook: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const table = rand() < 0.15 ? COSMETICS : TABLE; // đôi khi dùng bảng thật
      const ctx = makeCtx(rand, table);
      const raw =
        i % 3 === 0 ? garbage(rand) : i % 3 === 1 ? lookString(rand) : rawObject(rand, ctx);
      let out!: Look;
      expect(() => (out = sanitizeLook(raw, ctx)), `hạt ${seed} it${i}`).not.toThrow();
      expect(cleanOk(out, table), `hạt ${seed} it${i}: sanitizeLook không sạch`).toBe(true);
      // ô ngoài mode LUÔN giữ nguyên prev (ctx.prev đã là Look sạch nên base == prev)
      expect(outsideOk(out, ctx.prev, ctx.mode), `hạt ${seed} it${i}: ô ngoài mode đổi`).toBe(true);
      // KHÔNG sửa prev (đối chiếu từng ô; prev là object mới mỗi lần nên không cần deep snapshot)
      expect(sameLook(out, ctx.prev, ctx.mode), `hạt ${seed} it${i}: prev bị sửa`).toBe(true);
      // điểm bất động: sanitize lại với prev = out cho kết quả giống hệt
      expect(
        sanitizeLook(raw, { ...ctx, prev: out }),
        `hạt ${seed} it${i}: không bất động`,
      ).toEqual(out);
      tick("sanitizeLook");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // sanitizeLook: mục KHÔNG phải `start` và KHÔNG sở hữu thì KHÔNG được lọt vào ô mã (mode `wear`).
  // (Có răng bắt "bỏ kiểm sở hữu": nếu bỏ `cosmeticAvailable`, mục mua/thành tựu/trùm... sẽ đeo được dù không có trong kho.
  //  KHÔNG dùng "owned rỗng → không mã mới": mục `start` luôn miễn phí, `cosmeticAvailable` trả true dù không sở hữu.)
  it.each(SEEDS)("sanitizeLook: mục KHÔNG sở hữu (không start) KHÔNG lọt: %i", (seed) => {
    const rand = rng(seed);
    const NONSTART_WEAR = TABLE.filter(
      (d) =>
        d.source.kind !== "start" && (LOOK_MODE_KEYS.wear as readonly LookKey[]).includes(d.slot),
    );
    for (let i = 0; i < PER; i++) {
      const g = pick(rand, GENDERS);
      const d = pick(rand, NONSTART_WEAR);
      // owned KHÔNG chứa d.id; prev là bộ khởi đầu (ô mã non-start = 0, không có mã này).
      const owned = new Set(OWNED_POOL.filter((id) => id !== d.id && rand() < 0.5));
      const prev = defaultLook(g, TABLE);
      const out = sanitizeLook(
        { [d.slot]: d.code },
        { gender: g, owned, prev, mode: "wear", table: TABLE },
      );
      expect(
        out[d.slot] !== d.code,
        `hạt ${seed} it${i}: mục ${d.id} (không sở hữu) lọt vào ô ${d.slot}`,
      ).toBe(true);
      tick("sanitizeUnownedRejected");
    }
  });

  // prev ĐÓNG BĂNG không bị sửa, và prev hỏng (tệp lưu sửa tay) được làm sạch kiểu số.
  it("sanitizeLook: prev đóng băng / prev rác đều không ném, không sửa prev", () => {
    for (const seed of SEEDS) {
      const rand = rng(seed);
      for (let i = 0; i < PER; i++) {
        const g = pick(rand, GENDERS);
        const broken = hostileLook(rand) as unknown as Look; // giá trị ngoài tầm / NaN / lẻ
        const frozen = Object.freeze(broken);
        let out!: Look;
        expect(
          () =>
            (out = sanitizeLook(garbage(rand), {
              gender: g,
              owned: NONE,
              prev: frozen,
              mode: pick(rand, MODES),
              table: TABLE,
            })),
          `hạt ${seed} it${i}`,
        ).not.toThrow();
        // prev rác (ngoài tầm / NaN / lẻ) -> sanitizeLook KHÔNG ném; mặt/tóc luôn >= 1 (kéo về khởi đầu nếu 0).
        // KHÔNG đòi đầu ra "sạch tuyệt đối": prev hỏng hợp đồng chỉ được GIỮ nguyên / làm sạch kiểu số, không chuẩn hoá mã.
        expect(out.face > 0 && out.hair > 0, `hạt ${seed} it${i}: mặt/tóc = 0`).toBe(true);
        // prev đóng băng vẫn đóng băng và không đổi giá trị
        expect(Object.isFrozen(frozen), `hạt ${seed} it${i}: prev mất đóng băng`).toBe(true);
        expect(sameLook(frozen, broken, "wear"), `hạt ${seed} it${i}: prev đóng băng đổi`).toBe(
          true,
        );
        tick("sanitizeFrozen");
      }
    }
  });

  // -------------------------------------------------------------------------------------------------
  // sanitizeWardrobe: chỉ trả id đúng văn phạm, không trùng, <= WARDROBE_MAX; rác -> undefined; rỗng -> undefined.
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("sanitizeWardrobe: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const raw = i % 4 === 0 ? garbage(rand) : randomWardrobeRaw(rand);
      let out: { owned: string[] } | undefined;
      expect(() => (out = sanitizeWardrobe(raw)), `hạt ${seed} it${i}`).not.toThrow();
      if (out === undefined) {
        tick("sanitizeWardrobe-undef");
        continue;
      }
      // một lệnh: owned là mảng, <= trần, mọi id đúng văn phạm và không trùng, không rỗng
      const seen = new Set<string>();
      let ok = Array.isArray(out.owned) && out.owned.length > 0 && out.owned.length <= WARDROBE_MAX;
      for (const id of out.owned) {
        if (!COSMETIC_ID_RE.test(id) || seen.has(id)) {
          ok = false;
          break;
        }
        seen.add(id);
      }
      expect(ok, `hạt ${seed} it${i}: sanitizeWardrobe trả bộ không hợp lệ`).toBe(true);
      tick("sanitizeWardrobe");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // wardrobeWith: id lạ -> unknown; đã có / start -> added:false KHÔNG đổi kho; thêm -> cộng đúng; đầy -> full KHÔNG gỡ.
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("wardrobeWith: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const owned = partialOwned(rand);
      const w: { owned: string[] } = { owned: [...owned] };
      // đôi khi đẩy kho tới đầy để kiểm nhánh "full" (HIẾM, và sau khi chụp `before`)
      if (rand() < 0.03)
        for (let k = 0; k < WARDROBE_MAX - w.owned.length; k++) w.owned.push(`x${k}`);
      const before = [...w.owned];
      const idRoll = rand();
      // garbage -> unknown; đã sở hữu -> added:false; ADDABLE (mới) -> added (hoặc full khi kho đầy)
      const id =
        idRoll < 0.35
          ? garbage(rand)
          : idRoll < 0.65
            ? pick(rand, OWNED_POOL)
            : pick(rand, ADDABLE);
      let r: ReturnType<typeof wardrobeWith> | undefined;
      expect(() => (r = wardrobeWith(w, id, TABLE)), `hạt ${seed} it${i}`).not.toThrow();
      const grant = r!; // wardrobeWith là hàm thuần, luôn trả kết quả (KHÔNG undefined)
      // KHÔNG sửa đối số
      expect(w.owned, `hạt ${seed} it${i}: đối số đổi`).toEqual(before);
      if (!grant.ok) {
        expect(
          grant.reason === "unknown" || grant.reason === "full",
          `hạt ${seed} it${i}: lý do`,
        ).toBe(true);
        expect(w.owned, `hạt ${seed} it${i}: full/unknown gỡ mục`).toEqual(before);
      } else {
        expect(w.owned, `hạt ${seed} it${i}: thêm đổi kho gốc`).toEqual(before);
        if (grant.added) {
          expect(grant.wardrobe.owned, `hạt ${seed} it${i}: thêm thiếu id`).toEqual([
            ...before,
            id,
          ]);
          expect(grant.wardrobe.owned.length <= WARDROBE_MAX, `hạt ${seed} it${i}: thêm tràn`).toBe(
            true,
          );
        } else {
          // đã có / start -> KHÔNG thêm
          expect(grant.wardrobe.owned, `hạt ${seed} it${i}: added:false đổi kho`).toEqual(before);
        }
      }
      tick("wardrobeWith");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // parseLookSet / parseLookSalon / parseLookBuy / parseWardrobeMsg: KHÔNG ném; trả undefined HOẶC đúng kiểu; rác -> undefined.
  // -------------------------------------------------------------------------------------------------
  it.each(SEEDS)("parseLookSet: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const raw = i % 3 === 0 ? garbage(rand) : { look: lookString(rand) };
      let out: ReturnType<typeof parseLookSet>;
      expect(() => (out = parseLookSet(raw)), `hạt ${seed} it${i}`).not.toThrow();
      if (out === undefined) continue;
      expect(
        typeof out.look === "string" && out.look.length > 0 && out.look.length <= LOOK_STR_MAX,
        `hạt ${seed} it${i}`,
      ).toBe(true);
      tick("parseLookSet");
    }
  });

  it.each(SEEDS)("parseLookSalon: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const raw = i % 3 === 0 ? garbage(rand) : { npcId: npcId(rand), look: lookString(rand) };
      let out: ReturnType<typeof parseLookSalon>;
      expect(() => (out = parseLookSalon(raw)), `hạt ${seed} it${i}`).not.toThrow();
      if (out === undefined) continue;
      expect(LOOK_NPC_ID_RE.test(out.npcId), `hạt ${seed} it${i}: npcId`).toBe(true);
      expect(
        typeof out.look === "string" && out.look.length > 0 && out.look.length <= LOOK_STR_MAX,
        `hạt ${seed} it${i}`,
      ).toBe(true);
      tick("parseLookSalon");
    }
  });

  it.each(SEEDS)("parseLookBuy: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const raw = i % 3 === 0 ? garbage(rand) : { npcId: npcId(rand), id: cosmeticId(rand) };
      let out: ReturnType<typeof parseLookBuy>;
      expect(() => (out = parseLookBuy(raw)), `hạt ${seed} it${i}`).not.toThrow();
      if (out === undefined) continue;
      expect(LOOK_NPC_ID_RE.test(out.npcId), `hạt ${seed} it${i}: npcId`).toBe(true);
      expect(COSMETIC_ID_RE.test(out.id), `hạt ${seed} it${i}: id`).toBe(true);
      tick("parseLookBuy");
    }
  });

  it.each(SEEDS)("parseWardrobeMsg: %i", (seed) => {
    const rand = rng(seed);
    for (let i = 0; i < PER; i++) {
      const raw = i % 3 === 0 ? garbage(rand) : wardrobeMsgRaw(rand);
      let out: ReturnType<typeof parseWardrobeMsg>;
      expect(() => (out = parseWardrobeMsg(raw)), `hạt ${seed} it${i}`).not.toThrow();
      if (out === undefined) continue;
      expect(Array.isArray(out.owned), `hạt ${seed} it${i}: owned`).toBe(true);
      expect(out.owned.length <= WARDROBE_MAX, `hạt ${seed} it${i}: trần`).toBe(true);
      const seen = new Set<string>();
      for (const id of out.owned) {
        expect(COSMETIC_ID_RE.test(id), `hạt ${seed} it${i}: id`).toBe(true);
        expect(seen.has(id), `hạt ${seed} it${i}: trùng`).toBe(false);
        seen.add(id);
      }
      expect(typeof out.salonFree === "boolean", `hạt ${seed} it${i}: salonFree`).toBe(true);
      expect(
        Number.isInteger(out.salonFee) && out.salonFee >= 0,
        `hạt ${seed} it${i}: salonFee`,
      ).toBe(true);
      tick("parseWardrobeMsg");
    }
  });

  // -------------------------------------------------------------------------------------------------
  // Tổng kết: báo cáo số vòng mỗi hàm + tổng thời gian (mục tiêu < 2s trên máy thường).
  // -------------------------------------------------------------------------------------------------
  it("tổng kết fuzz (số vòng + thời gian)", () => {
    const ms = Date.now() - t0;
    console.log(
      `[look.fuzz] ${Object.entries(total)
        .map(([k, v]) => `${k}=${v}`)
        .join("  ")}  ${ms}ms`,
    );
    // ràng buộc lỏng (chỉ chặn blowup thuật toán O(n^2) do đột biến): thời gian thực thường < 2s
    expect(ms, `look.fuzz quá chậm: ${ms}ms`).toBeLessThan(30_000);
  });
});

/** Đối tượng raw cho sanitizeLook: ô trong mode có giá trị ngẫu nhiên (hợp lệ / rác), ô ngoài mode tuỳ ý. */
function rawObject(rand: () => number, ctx: { mode: LookMode }): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const k of LOOK_MODE_KEYS[ctx.mode]) o[k] = garbage(rand);
  // đôi khi thêm một chuỗi công khai thay vì đối tượng
  if (rand() < 0.3) return lookString(rand) as unknown as Record<string, unknown>;
  return o;
}

/** Sinh npcId: đôi khi hợp lệ, đôi khi rác. */
function npcId(rand: () => number): string {
  return rand() < 0.5 ? `npc_${randInt(rand, 0, 999)}` : garbageString(rand);
}

/** Sinh cosmetic id: đôi khi hợp lệ (theo văn phạm), đôi khi rác. */
function cosmeticId(rand: () => number): string {
  const roll = rand();
  if (roll < 0.5) return `id_${randInt(rand, 0, 999)}`;
  if (roll < 0.7) return pick(rand, OWNED_POOL);
  return garbageString(rand);
}

/** Raw cho sanitizeWardrobe: object {owned: [...]} với hỗn hợp id hợp lệ / rác / trùng. */
function randomWardrobeRaw(rand: () => number): unknown {
  const roll = rand();
  if (roll < 0.25) return garbage(rand);
  if (roll < 0.4) return { owned: [] }; // rỗng -> undefined
  const list: unknown[] = [];
  for (let k = 0; k < randInt(rand, 0, WARDROBE_MAX + 5); k++) {
    const r = rand();
    list.push(
      r < 0.6 ? `id_${randInt(rand, 0, 999)}` : r < 0.8 ? pick(rand, OWNED_POOL) : garbage(rand),
    );
  }
  return { owned: list };
}

/** Raw cho parseWardrobeMsg: object {owned, salonFree, salonFee} với hỗn hợp. */
function wardrobeMsgRaw(rand: () => number): unknown {
  const roll = rand();
  if (roll < 0.25) return garbage(rand);
  const owned: unknown[] = [];
  for (let k = 0; k < randInt(rand, 0, WARDROBE_MAX + 5); k++) {
    const r = rand();
    owned.push(
      r < 0.6 ? `id_${randInt(rand, 0, 999)}` : r < 0.8 ? pick(rand, OWNED_POOL) : garbage(rand),
    );
  }
  return {
    owned,
    salonFree: pick(rand, [true, false, undefined, "yes", 1]),
    salonFee: pick(rand, [LOOK_SALON_FEE, 0, randInt(rand, 0, 9999), -5, 1.5, undefined, "x"]),
  };
}
