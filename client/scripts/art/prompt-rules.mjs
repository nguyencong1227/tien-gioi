/**
 * Luật cho PROMPT sinh ảnh AI (ComfyUI + SDXL base; `docs/art/PHONG_CACH_MINH_HOA.md`, `docs/KE_HOACH_DO_HOA_AI.md` mục 9.1 "Bước 0").
 *
 * Một nguồn duy nhất cho: bảng màu của "phong cách minh hoạ", danh sách từ khoá CẤM / BẮT BUỘC và lô ảnh đầu tiên (thẻ bản đồ).
 * `check-credits.mjs` (`validateAiSource`) gọi `promptViolations` cho MỌI `docs/art/nguon/*.json`, nên prompt vi phạm không vào được game;
 * `prompt-rules.test.ts` giữ bảng màu khớp `MAP_STYLES` / `style.css` thật và giữ tài liệu khớp mã (đổi một bên thì test đỏ).
 *
 * Mọi chuỗi ở đây là tiếng Anh vì SDXL đọc tiếng Anh; chú thích tiếng Việt.
 */

/**
 * Bảng màu 23 màu của phong cách minh hoạ: 5 màu của giao diện (`client/src/style.css`) + 18 màu môi trường của mười tám bản đồ
 * (`MAP_STYLES[mapId].ambient.color`). `from` nói màu lấy ở đâu để test đối chiếu với nguồn thật (tránh bảng màu trôi khỏi mã).
 * @type {ReadonlyArray<{ id: string, hex: string, role: string, from: { css: string } | { map: string } }>}
 */
export const STYLE_PALETTE = [
  { id: "ink", hex: "#1d1a16", role: "nền tối, bóng đổ, nét mực", from: { css: "--ink" } },
  { id: "paper", hex: "#f3ecda", role: "vùng sáng, giấy, mây sương", from: { css: "--paper" } },
  { id: "gold", hex: "#c9a24a", role: "điểm nhấn ấm, ánh linh khí", from: { css: "--gold" } },
  { id: "red", hex: "#a31d1d", role: "điểm nhấn nguy hiểm, rất ít", from: { css: "--red" } },
  { id: "mp", hex: "#3f7fa6", role: "điểm nhấn lạnh, linh lực", from: { css: "--mp" } },
  { id: "lac_ha", hex: "#ffe2b0", role: "Lạc Hà: ấm, hoa đào", from: { map: "lac_ha" } },
  { id: "hac_phong", hex: "#8c93a6", role: "Hắc Phong: xám lam, tro", from: { map: "hac_phong" } },
  {
    id: "bi_canh_linh_hu",
    hex: "#7fe3d4",
    role: "Linh Hư: lam ngọc",
    from: { map: "bi_canh_linh_hu" },
  },
  { id: "am_suong", hex: "#7c9a76", role: "Âm Sương: xanh rêu, sương", from: { map: "am_suong" } },
  { id: "han_van", hex: "#bcd6f2", role: "Hàn Vân: băng, tuyết", from: { map: "han_van" } },
  {
    id: "lang_hoang",
    hex: "#d8c9a0",
    role: "Lang Hoang: vàng rơm, thảo nguyên khô",
    from: { map: "lang_hoang" },
  },
  { id: "uy_van", hex: "#4a1830", role: "Uy Vân: đỏ tím sẫm, huyết trận", from: { map: "uy_van" } },
  {
    id: "trieu_khu",
    hex: "#3f6a6e",
    role: "Triều Khư: lục xám lạnh, bãi ngập sương mặn",
    from: { map: "trieu_khu" },
  },
  {
    id: "u_hon_dien",
    hex: "#232a55",
    role: "U Hồn Điện: xanh đêm tím nhạt, sa mạc",
    from: { map: "u_hon_dien" },
  },
  {
    id: "kiem_trach",
    hex: "#3a4452",
    role: "Kiếm Trạch: xám thép lạnh, mưa tro",
    from: { map: "kiem_trach" },
  },
  {
    id: "thien_mon_ha",
    hex: "#a9b8dc",
    role: "Thiên Môn Hạ: trắng ngà băng, hào quang",
    from: { map: "thien_mon_ha" },
  },
  {
    id: "ho_lam_hai",
    hex: "#a8c98a",
    role: "Hồ Lâm Hải: lục rêu sáng, rừng đom đóm",
    from: { map: "ho_lam_hai" },
  },
  {
    id: "ma_xa_hoang",
    hex: "#c2c07a",
    role: "Ma Xà Hoang: vàng úa pha lục độc, chướng khí",
    from: { map: "ma_xa_hoang" },
  },
  {
    id: "u_hung_linh",
    hex: "#bccbd6",
    role: "U Hùng Lĩnh: sơn mạch tuyết, gió tuyết xanh xám",
    from: { map: "u_hung_linh" },
  },
  {
    id: "han_giao_linh",
    hex: "#b4cad8",
    role: "Hàn Giao Lĩnh: lam xám lạnh, hồ băng sương muối",
    from: { map: "han_giao_linh" },
  },
  {
    id: "me_hat_hoang",
    hex: "#f2c68e",
    role: "Mê Hạt Hoang: cam cát son, hoang mạc ban ngày",
    from: { map: "me_hat_hoang" },
  },
  {
    id: "liet_ho_hoang",
    hex: "#e2c27c",
    role: "Liệt Hổ Hoang: vàng cam khô, rừng cỏ sắc",
    from: { map: "liet_ho_hoang" },
  },
  {
    id: "linh_vien_son",
    hex: "#b8d8c4",
    role: "Linh Viên Sơn: xanh ngọc rêu, sơn mạch chùa, khói hương",
    from: { map: "linh_vien_son" },
  },
];

/**
 * Từ khoá CẤM trong prompt DƯƠNG (nhóm -> danh sách; so khớp không phân biệt hoa thường, theo từ nguyên vẹn).
 * Mục đích: không tên game / truyện / nghệ sĩ khác, không gợi chữ (SDXL hay vẽ ký tự giả), không kéo ảnh về ảnh chụp hay người thật.
 * Mệnh đề phủ định ("no text", "without people") được bỏ qua khi quét (xem `promptViolations`).
 * @type {Readonly<Record<string, readonly string[]>>}
 */
export const BANNED_PROMPT_TERMS = {
  "tên game / truyện / thương hiệu khác": [
    "genshin",
    "honkai",
    "warcraft",
    "diablo",
    "league of legends",
    "dota",
    "perfect world",
    "jade dynasty",
    "zhu xian",
    "tru tien",
    "van kiep",
    "path of exile",
    "elden ring",
    "dark souls",
    "sekiro",
    "black myth",
    "wukong",
    "final fantasy",
    "pokemon",
    "maplestory",
    "ragnarok",
    "lineage",
    "disney",
    "marvel",
    "ghibli",
    "tolkien",
    "middle earth",
    "lord of the rings",
    "game of thrones",
    "skyrim",
    "witcher",
    "zelda",
  ],
  "nghệ sĩ / phong cách của một người": [
    "greg rutkowski",
    "artgerm",
    "wlop",
    "ruan jia",
    "makoto shinkai",
    "miyazaki",
    "thomas kinkade",
    "craig mullins",
    "in the style of",
    "style of",
    "inspired by",
    "reminiscent of",
    "fan art",
    "fanart",
  ],
  "gợi chữ / ký tự (SDXL vẽ chữ giả)": [
    "text",
    "letters",
    "calligraphy",
    "inscription",
    "signboard",
    "sign board",
    "banner with",
    "scroll with",
    "writing",
    "poem",
    "seal",
    "stamp",
    "hanzi",
    "kanji",
    "glyph",
    "rune",
    "runes",
    "symbols",
  ],
  "thể loại kéo ảnh về kiểu game khác": [
    "chinese",
    "xianxia",
    "wuxia",
    "xuanhuan",
    "anime",
    "manga",
    "chibi",
    "video game",
    "game art",
    "game",
    "screenshot",
    "trending on",
    "artstation",
    "pixiv",
    "deviantart",
    "unreal engine",
    "octane",
  ],
  "ảnh chụp / người thật": [
    "photorealistic",
    "photo realistic",
    "photograph",
    "photo of",
    "real person",
    "celebrity",
    "portrait of",
  ],
};

/**
 * Từ khoá BẮT BUỘC.
 * - Dương: ít nhất MỘT neo phong cách (tranh, không phải ảnh chụp) và đúng một mệnh đề "no text".
 * - Âm: đủ các từ dưới (chặn chữ, chữ ký, logo, ký tự Hán).
 */
export const STYLE_ANCHORS = [
  "painterly",
  "painting",
  "ink wash",
  "gouache",
  "watercolor",
  "watercolour",
  "matte painting",
];
export const REQUIRED_POSITIVE_CLAUSE = "no text";
export const REQUIRED_NEGATIVE_TERMS = [
  "text",
  "letters",
  "watermark",
  "signature",
  "logo",
  "cjk",
  "chinese characters",
];

/** Prompt âm chuẩn của mọi lô (đã gồm các từ bắt buộc). */
export const NEGATIVE_PROMPT =
  "text, letters, words, calligraphy, watermark, signature, logo, cjk, chinese characters, frame, border, blurry, lowres, distorted, modern, futuristic, photorealistic, human face, western fantasy, anime, 3d render";

/** Riêng FLUX.3 Klein (QUYET_DINH_M3 mục 109): neo phong cách thêm và cụm từ được phép dù chứa từ cấm của SDXL. */
export const FLUX_STYLE_ANCHORS = ["pixel art"];
export const FLUX_ALLOWED_PHRASES = [
  "ancient chinese fantasy setting",
  "calligraphy brush",
  "cultivation fantasy game",
];

/** Chuẩn hoá để so khớp: chữ thường, gộp khoảng trắng. */
const norm = (s) => String(s).toLowerCase().replace(/\s+/g, " ").trim();

/** Tách thành mệnh đề (theo dấu phẩy / chấm phẩy / chấm / xuống dòng) đã chuẩn hoá, bỏ mệnh đề rỗng. */
const clauses = (s) =>
  String(s)
    .split(/[,;.\n]/)
    .map(norm)
    .filter(Boolean);

/** Mệnh đề phủ định ("no people", "without text", "avoid ..."): không quét từ cấm bên trong. */
const isNegation = (c) => /^(no|without|avoid)\b/.test(c);

/** Từ `term` có xuất hiện nguyên vẹn (không dính vào chữ cái khác) trong `clause` không. */
function hasTerm(clause, term) {
  let from = 0;
  for (;;) {
    const i = clause.indexOf(term, from);
    if (i < 0) return false;
    const before = i === 0 ? "" : clause[i - 1];
    const after = clause[i + term.length] ?? "";
    if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return true;
    from = i + 1;
  }
}

/**
 * Kiểm một cặp prompt (dương, âm). Trả danh sách vấn đề tiếng Việt (rỗng = hợp lệ).
 * `kieu: "flux"`: FLUX.3 Klein chạy cfg 1 nên KHÔNG có prompt âm (phải rỗng); được nêu bối cảnh "Ancient Chinese fantasy", cây "calligraphy brush" và neo "pixel art". Các từ cấm khác giữ nguyên.
 * @param {unknown} prompt
 * @param {unknown} negativePrompt
 * @param {"sdxl" | "flux"} [kieu]
 * @returns {string[]}
 */
export function promptViolations(prompt, negativePrompt, kieu = "sdxl") {
  const bad = [];
  if (typeof prompt !== "string" || prompt.trim() === "") return ["prompt trống"];
  const flux = kieu === "flux";
  const pos = clauses(prompt)
    .filter((c) => !isNegation(c))
    .map((c) => (flux ? FLUX_ALLOWED_PHRASES.reduce((s, p) => s.replaceAll(p, " "), c) : c));
  const anchors = flux ? [...STYLE_ANCHORS, ...FLUX_STYLE_ANCHORS] : STYLE_ANCHORS;
  for (const [group, terms] of Object.entries(BANNED_PROMPT_TERMS)) {
    for (const t of terms) {
      if (pos.some((c) => hasTerm(c, t))) bad.push(`prompt có từ cấm "${t}" (${group})`);
    }
  }
  if (!pos.some((c) => anchors.some((a) => hasTerm(c, a))))
    bad.push(`prompt thiếu neo phong cách tranh (một trong: ${anchors.join(", ")})`);
  if (!clauses(prompt).includes(REQUIRED_POSITIVE_CLAUSE))
    bad.push(`prompt thiếu mệnh đề "${REQUIRED_POSITIVE_CLAUSE}"`);
  if (flux) {
    if (negativePrompt !== "") bad.push("FLUX chạy cfg 1: `negativePrompt` phải là chuỗi rỗng");
    return bad;
  }
  const neg = clauses(typeof negativePrompt === "string" ? negativePrompt : "");
  for (const t of REQUIRED_NEGATIVE_TERMS) {
    if (!neg.some((c) => c === t || hasTerm(c, t))) bad.push(`negativePrompt thiếu "${t}"`);
  }
  return bad;
}

/** Dựng prompt dương chuẩn từ chủ đề + màu / ánh sáng (đủ neo phong cách và "no text"). */
function buildPrompt(subject, mood) {
  return `${subject}, ${mood}, painterly soft ink wash and gouache landscape, muted colors, misty depth, wide panoramic composition, eastern mountain cultivation fantasy, no people, no text`;
}

/**
 * Lô 1: THẺ BẢN ĐỒ (mỗi bản đồ một ảnh minh hoạ, tỉ lệ 3:2). Thô 1216x832 (cỡ gốc gần 3:2 nhất của SDXL, tỉ lệ 1,46: B cắt nhẹ), cuối 624x416 (đúng 3:2) WebP <= 40 KB.
 * Ngân sách: `login_bg.webp` 114 KB + 5 thẻ 28-39 KB = 291 KB <= trần 300 KB (`client/perf-budget.json` `static.aiAssets.totalKb`).
 * `seeds`: ba hạt giống mỗi bản đồ để B chọn một; tên tệp thô `<id>_raw_<n>_00001_.png`.
 */
export const MAP_CARD_BATCH = {
  class: "the-ban-do",
  aspect: "3:2",
  raw: { w: 1216, h: 832 },
  final: { w: 624, h: 416, maxKb: 40 },
  items: [
    {
      id: "the_lac_ha",
      mapId: "lac_ha",
      seeds: [2026111711, 2026111712, 2026111713],
      prompt: buildPrompt(
        "small mountain town of timber houses below a sacred misty peak, a river winding past peach blossom trees, falling pink petals",
        "warm peach and amber light, soft rose and cream haze",
      ),
    },
    {
      id: "the_hac_phong",
      mapId: "hac_phong",
      seeds: [2026111721, 2026111722, 2026111723],
      prompt: buildPrompt(
        "windswept dark canyon with thorny shrubs and twisted pines, ash drifting in the wind, a ruined stone watchtower far away",
        "slate grey and cold blue shadows, pale grey haze, dim overcast light",
      ),
    },
    {
      id: "the_linh_hu",
      mapId: "bi_canh_linh_hu",
      seeds: [2026111731, 2026111732, 2026111733],
      prompt: buildPrompt(
        "hidden spirit realm cavern with glowing lotus pools and luminous mushrooms, floating motes of light, crystal rock arches",
        "jade teal and cyan glow against deep blue-black shadows",
      ),
    },
    {
      id: "the_am_suong",
      mapId: "am_suong",
      seeds: [2026111741, 2026111742, 2026111743],
      prompt: buildPrompt(
        "foggy swamp of dead trees and still black water, faint wisps of pale lantern light, rotting wooden walkway",
        "moss green and grey-green mist, dim sickly glow, heavy fog",
      ),
    },
    {
      id: "the_han_van",
      mapId: "han_van",
      seeds: [2026111751, 2026111752, 2026111753],
      prompt: buildPrompt(
        "icy highland with drifting snow, frozen lake and sheer ice cliffs under a pale dawn, thin clouds on the ridges",
        "pale ice blue and white haze, cold silver light",
      ),
    },
  ],
};

/** Dựng prompt dương chuẩn cho THẺ TRÙM (một con vật khổng lồ ở giữa khung, thấy trọn thân, không người, không mặt người). */
function buildBossPrompt(subject, mood) {
  return `${subject}, ${mood}, painterly soft ink wash and gouache creature illustration, single creature centered, full body visible, muted colors, misty depth, eastern mountain cultivation fantasy, no people, no text`;
}

/**
 * Lô 2: THẺ TRÙM (mỗi trùm một ảnh vuông, vào gói tải theo nhu cầu `art:trum`, `client/public/packs/art-trum/`; mục 4b của trang).
 * Thô 1024x1024 (cỡ gốc của SDXL), cuối 384x384 WebP <= 30 KB. Bốn hạt giống mỗi trùm (lô 1 cho thấy 4 / 15 ảnh có chữ ký giả ở góc, nên dư
 * một ảnh để còn chọn). Tên tệp thô `<id>_raw_<n>_00001_.png`. Màu và ánh sáng lấy theo bản đồ của trùm (bảng màu mục 2). `bossId` là id
 * trong `MONSTERS` của `shared/` (test bắt id sai); không mặt người: trùm là thú / khối băng để khỏi giống nhân vật của game khác.
 */
export const BOSS_CARD_BATCH = {
  class: "the-trum",
  aspect: "1:1",
  pack: "art:trum",
  dir: "client/public/packs/art-trum",
  raw: { w: 1024, h: 1024 },
  final: { w: 384, h: 384, maxKb: 30 },
  items: [
    {
      id: "the_xich_mang",
      bossId: "mang",
      seeds: [2026111801, 2026111802, 2026111803, 2026111804],
      prompt: buildBossPrompt(
        "colossal crimson python coiled around mossy boulders beneath blossoming peach branches, glossy blood-red scales",
        "warm amber evening light, soft rose and cream haze",
      ),
    },
    {
      id: "the_hac_giao",
      bossId: "hac_giao",
      seeds: [2026111811, 2026111812, 2026111813, 2026111814],
      prompt: buildBossPrompt(
        "enormous black river dragon-serpent rising from dark swamp water, wet obsidian scales with a pale green sheen, dead trees around it",
        "moss green and grey-green mist, faint wisps of pale lantern light, heavy fog",
      ),
    },
    {
      id: "the_thien_han_vuong",
      bossId: "thien_han_vuong",
      seeds: [2026111821, 2026111822, 2026111823, 2026111824],
      prompt: buildBossPrompt(
        "towering colossus of living glacier ice standing on a frozen lake, armor-like plates of blue ice, a jagged crown of icicles, no face",
        "pale ice blue and white haze, cold silver light",
      ),
    },
    {
      id: "the_yeu_vuong",
      bossId: "yeu_vuong",
      seeds: [2026111831, 2026111832, 2026111833, 2026111834],
      prompt: buildBossPrompt(
        "ancient spirit beast lord with huge branching luminous antlers and long fur drifting like mist, standing in a crystal cavern with glowing mushrooms",
        "jade teal and cyan glow with deep violet accents against blue-black shadows",
      ),
    },
  ],
};

/**
 * Lô 3: CHÂN DUNG NPC vẽ bằng FLUX.3 Klein (QUYET_DINH_M3 mục 109, 113; vào gói tải theo nhu cầu `art:npc`, `client/public/packs/art-npc/`).
 * Mặt người vẽ TỰ NHIÊN: luật cũ "mặt khuất bóng" đã bỏ (mục 109 điểm 7), lô 12 ảnh SDXL cũ chưa từng sinh. Thô 1024x1024, cuối 256x256 nền trong, WebP <= 20 KB.
 * Prompt và hạt giống của từng ảnh nằm ở `docs/art/nguon/<id>.json`. `npcId` là id trong `NPCS` của `shared/`, `ma` là mã thẻ duyệt.
 */
export const NPC_PORTRAIT_BATCH = {
  class: "chan-dung-npc",
  aspect: "1:1",
  pack: "art:npc",
  dir: "client/public/packs/art-npc",
  raw: { w: 1024, h: 1024 },
  final: { w: 256, h: 256, maxKb: 20 },
  items: [
    { id: "npc_truong_tran", npcId: "truong_tran", ma: "CD-01" }, // Lâm Thanh Tùng
    { id: "npc_duoc_su", npcId: "duoc_su", ma: "CD-02" }, // Hà lão
    { id: "npc_tho_ren", npcId: "tho_ren", ma: "CD-03" }, // Thiết Ngưu
    { id: "npc_lai_buon", npcId: "lai_buon", ma: "CD-04" }, // Mạc Thông
    { id: "npc_tran_uy", npcId: "tran_uy", ma: "CD-05" }, // Lôi Báo
    { id: "npc_tram_truong", npcId: "tram_truong", ma: "CD-06" }, // Tống Vân Hạc
    { id: "npc_lai_buon_suong", npcId: "lai_buon_suong", ma: "CD-07" }, // Phó Quang
    { id: "npc_tho_ren_suong", npcId: "tho_ren_suong", ma: "CD-08" }, // Hồ Thiết
    { id: "npc_tram_truong_han", npcId: "tram_truong_han", ma: "CD-09" }, // Thôi Tuyết Phong
    { id: "npc_lai_buon_han", npcId: "lai_buon_han", ma: "CD-10" }, // Kỳ Thiên Lộc
    { id: "npc_tho_ren_han", npcId: "tho_ren_han", ma: "CD-11" }, // Lô Băng Thiết
    { id: "npc_thu_mon", npcId: "thu_mon", ma: "CD-12" }, // Huyền Cơ
    { id: "npc_lao_dan", npcId: "lao_dan", ma: "CD-13" }, // Mộc Diên
    { id: "npc_lao_phu", npcId: "lao_phu", ma: "CD-14" }, // Tô Linh Ấn
    { id: "npc_tho_ren_tuyet_dao", npcId: "tho_ren_tuyet_dao", ma: "CD-15" }, // Đồng Lão Thiết
    { id: "npc_quan_uy_tuyet_dao", npcId: "quan_uy_tuyet_dao", ma: "CD-16" }, // Ngô Cự
    { id: "npc_lai_buon_tuyet_dao", npcId: "lai_buon_tuyet_dao", ma: "CD-17" }, // Chu Bách Lượng
    { id: "npc_do_thap_tam_nuong", npcId: "do_thap_tam_nuong", ma: "CD-18" }, // Đỗ Thập Tam Nương
    { id: "npc_doan_moc_thu", npcId: "doan_moc_thu", ma: "CD-19" }, // Đoan Mộc Thu
    { id: "npc_lac_thanh_son", npcId: "lac_thanh_son", ma: "CD-20" }, // Lạc Thanh Sơn
    { id: "npc_do_uy_uy_van", npcId: "do_uy_uy_van", ma: "CD-21" }, // Lỗ Trọng
    { id: "npc_dam_ba", npcId: "dam_ba", ma: "CD-22" }, // Đàm bà
    { id: "npc_co_tan", npcId: "co_tan", ma: "CD-23" }, // Cố Tẫn
    { id: "npc_dao_co_do_tin", npcId: "dao_co_do_tin", ma: "CD-24" }, // Thanh Tố
    { id: "npc_phong_chu", npcId: "phong_chu", ma: "CD-25" }, // Tạ Hoài Chu
    { id: "npc_tho_ren_uy_van", npcId: "tho_ren_uy_van", ma: "CD-26" }, // Mặc Lão Thiết
    { id: "npc_tho_ren_ben_vong_xuyen", npcId: "tho_ren_ben_vong_xuyen", ma: "CD-27" }, // Hải Lão Thiết
  ],
};
