/** Cổng server lúc dev, lấy từ PORT trong .env.local ở gốc repo (vite.config.ts). */
declare const __SERVER_PORT__: string;
/** Số phiên bản của bản dựng (package.json gốc), vite `define`; hiện ở Cài đặt */
declare const __APP_VERSION__: string;

interface Window {
  /** Chế độ giả lập Hoàng Tuyền (`?debug`, `window.__debugLimbo`): các lựa chọn đầu thai đã gửi, để script kiểm đọc (`engrave` vắng = giữ nguyên chiêu đã khắc) */
  __rebirthChoices?: import("@tien-gioi/shared").RebirthChoice[];
}

declare module "*check-credits.mjs" {
  export const CONTENT_SOURCE_FILE: string;
  export const CJK_REGEX: RegExp;
  export const VALID_CONTENT_TYPES: Set<string>;
  export const VALID_IMAGE_CJK_APPROVALS: Set<string>;

  export interface ContentSourceEntry {
    type: string;
    source: string;
    inRepo: string;
    date: string;
    pr: string;
    cjkChecked: string;
    notes: string;
    lineNum: number;
  }

  export function scanFiles(dir: string, baseDir?: string): string[];
  export function matchExactToken(content: string, token: string): boolean;
  export function isAssetCredited(filePath: string, creditsContent: string): boolean;
  export function isUnderVktt(filePath: string): boolean;
  export function normalizePublicPath(p: string): string;

  export function auditAssets(
    creditsPath?: string,
    targetDirs?: string[],
  ): { scanned: string[]; missing: string[] };

  export function sha256File(file: string): string;

  export function auditHashes(
    creditsPath?: string,
    hashDirs?: string[],
  ): { hashed: string[]; wrongHash: string[] };

  export function parseContentSourceTable(contentSourcePath?: string): ContentSourceEntry[];

  export function checkImageFileCjk(fullPath: string): { hasCjk: boolean; match?: string };

  // Ảnh do AI sinh (M7.12 #513, docs/KE_HOACH_DO_HOA_AI.md mục 9.4)
  export const AI_ASSET_DIR: string;
  export const AI_SOURCE_DIR: string;
  export const AI_ALLOWED_EXT: Set<string>;
  export const AI_CREDITS_HEADING_RE: RegExp;
  export const SDXL_BASE_SHA256: Set<string>;
  export const PNG_FORBIDDEN_CHUNKS: Set<string>;
  export const WEBP_FORBIDDEN_CHUNKS: Set<string>;
  export function pngChunks(buf: Uint8Array): string[];
  export function webpChunks(buf: Uint8Array): string[];
  export function auditImageMetadata(
    buf: Uint8Array,
    ext: string,
  ): { chunks: string[]; forbidden: string[]; error: string | null };
  export function validateAiSource(j: unknown): string[];
  export interface AiAuditError {
    kind: string;
    file: string;
    detail: string;
  }
  export const PACKS_DIR: string;
  export function aiAssetDirs(packsDir?: string, aiDir?: string): string[];
  export function auditAiImages(opts?: {
    aiDir?: string;
    aiDirs?: string[];
    packsDir?: string;
    sourceDir?: string;
    creditsPath?: string;
    rootDir?: string;
  }): { files: string[]; sources: string[]; errors: AiAuditError[] };

  export function auditContentSources(
    contentSourcePath?: string,
    creditsPath?: string,
    rootDir?: string,
  ): {
    entries: ContentSourceEntry[];
    missingInCredits: string[];
    missingFiles: string[];
    notInVkttDir: string[];
    missingCjkCheck: string[];
    cjkDetectedInFile: Array<{ file: string; char?: string }>;
    unrecordedVkttFiles: string[];
    unrecordedCreditsVktt: string[];
  };
}

declare module "*gen-notices.mjs" {
  export const ROOT: string;
  export const NOTICES_FILE: string;
  export interface RuntimePackage {
    name: string;
    version: string;
    license: string;
    dir: string;
    text: string;
  }
  export function runtimeClosure(root?: string): RuntimePackage[];
  export const PHASER_EMBEDDED: Array<{
    file: string;
    name: string;
    license: string;
    start: string;
  }>;
  export function embeddedNotice(
    root: string,
    spec: { file: string; name: string; license: string; start: string },
  ): string;
  export function buildNotices(root?: string): string;
}

/** Hai lô thẻ FLUX (`client/scripts/art/lo-flux.mjs`, #3222). */
declare module "*/art/lo-flux.mjs" {
  interface LoFlux<K extends string> {
    raw: { w: number; h: number };
    final: { w: number; h: number; maxKb: number };
    items: Array<{ id: string; prompt: string; seeds: number[] } & Record<K, string>>;
  }
  export const MAP_CARD_FLUX_BATCH: LoFlux<"mapId"> & { packPrefix: string };
  export const BOSS_CARD_FLUX_BATCH: LoFlux<"bossId"> & { pack: string; choAnh: string[] };
}
/** Luật prompt ảnh AI (`client/scripts/art/prompt-rules.mjs`, docs/art/PHONG_CACH_MINH_HOA.md). */
declare module "*prompt-rules.mjs" {
  export interface StylePaletteEntry {
    id: string;
    hex: string;
    role: string;
    from: { css: string } | { map: string };
  }
  export interface MapCardItem {
    id: string;
    mapId: string;
    seeds: number[];
    prompt: string;
  }
  export const STYLE_PALETTE: readonly StylePaletteEntry[];
  export const BANNED_PROMPT_TERMS: Readonly<Record<string, readonly string[]>>;
  export const STYLE_ANCHORS: readonly string[];
  export const REQUIRED_POSITIVE_CLAUSE: string;
  export const REQUIRED_NEGATIVE_TERMS: readonly string[];
  export const NEGATIVE_PROMPT: string;
  export const MAP_CARD_BATCH: {
    class: string;
    aspect: string;
    raw: { w: number; h: number };
    final: { w: number; h: number; maxKb: number };
    items: MapCardItem[];
  };
  export interface BossCardItem {
    id: string;
    bossId: string;
    seeds: number[];
    prompt: string;
  }
  export const BOSS_CARD_BATCH: {
    class: string;
    aspect: string;
    pack: string;
    dir: string;
    raw: { w: number; h: number };
    final: { w: number; h: number; maxKb: number };
    items: BossCardItem[];
  };
  export interface NpcPortraitItem {
    id: string;
    npcId: string;
    ma: string;
  }
  export const NPC_PORTRAIT_BATCH: {
    class: string;
    aspect: string;
    pack: string;
    dir: string;
    raw: { w: number; h: number };
    final: { w: number; h: number; maxKb: number };
    items: NpcPortraitItem[];
  };
  export function promptViolations(
    prompt: unknown,
    negativePrompt: unknown,
    kieu?: "sdxl" | "flux",
  ): string[];
  export const FLUX_STYLE_ANCHORS: readonly string[];
  export const FLUX_ALLOWED_PHRASES: readonly string[];
}

declare module "*sync-asset-docs.mjs" {
  export interface AssetStats {
    itemFiles: string[];
    itemCount: number;
    aiCount: number;
    assetsCount: number;
    iconsCount: number;
    fontsCount: number;
    totalScanned: number;
    totalAtlasFrames: number;
    itemAtlasFrames: number;
  }

  export function scanFiles(dir: string): string[];
  export function resolveTheirsContent(
    direct: unknown,
    fileEnvKey?: string,
    strEnvKey?: string,
  ): string;
  export function replaceMarker(content: string, markerName: string, newInner: string): string;
  export function extractMarker(content: string, markerName: string): string | null;
  export function collectAssetStats(): AssetStats;
  export function generateRaSoatItemRows(
    orderedItems: string[],
    currentRaSoatContent: string,
    extraRaSoatContent?: string,
  ): string;
  export function syncAssetDocs(options?: {
    checkOnly?: boolean;
    extraCreditsContent?: string;
    extraRaSoatContent?: string;
    creditsPath?: string;
    raSoatPath?: string;
  }): {
    changed: boolean;
    errors: string[];
    stats: AssetStats;
  };
}
