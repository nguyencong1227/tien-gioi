// `npm run check:content` — gom MỌI bộ kiểm dữ liệu nội dung (cấu trúc) hiện có thành MỘT lệnh, báo lỗi gọn
// theo "nhóm · tệp · id" (issue #1200, QUYET_DINH_M3 mục 61.2). Chạy trước mọi PR nội dung, đỏ khi dữ liệu sai.
//
// Nguyên tắc (theo issue): KHÔNG viết lại bộ kiểm cũ, chỉ GỌI các hàm kiểm thuần đã có trong `shared/` với dữ
// liệu mặc định (bảng thật). Mỗi hàm trả danh sách chuỗi lỗi; in ra kèm tên nhóm + tệp nguồn để biết lỗi ở đâu.
//
// PHÂN LOẠI (issue #1200):
//   Phần 1 (ở đây): các hàm `*Violations` thuần trong `shared/` — kiểm cấu trúc / khung dữ liệu, gọi với bảng thật.
//   Phần 2 (ở đây): kiểm CHÉO giữa các bảng — `itemSourceViolations` (nguồn vật phẩm: mồ côi / nguyên liệu chết /
//                   tham chiếu trỏ vật phẩm CÓ THẬT). Các kiểm chéo khác (id trùng chéo bảng, sách trỏ chiêu...)
//                   bổ sung sau vào đây.
//   Phần 3 (sau):   kiểm THUẬT NGỮ theo từ điển (`glossary.ts` / `glossary-banned.ts` của E / G) — thêm khi hai
//                   tệp đó vào main (khi thêm, mỗi bộ kiểm là một mục CHECKS; `runChecks` đã bắt gọn hàm ném
//                   nên một phần chưa sẵn KHÔNG chặn các phần khác — KHÔNG có khung riêng cho Phần 3).
//   Các bộ kiểm KHÔNG gom vào đây (lý do kèm, xem docs/RA_SOAT_NOI_DUNG.md): chạy dưới dạng test trong `npm test`
//   (ngôn ngữ `ngon-ngu.test.ts` / `no-cjk.test.ts`, cân bằng `balance/*.test.ts`, ...), KHÔNG có bảng thật để gọi
//   (`tiledViolations`, `privatePackViolations`), hoặc KHÔNG bắt buộc từng PR (`ambushCoverageViolations`).
//   Mọi hàm `*Violations` trong `shared/src` PHẢI nằm trong CHECKS hoặc EXCLUDED_VIOLATION_FUNCS — test
//   `check-content.test.ts` quét và khẳng định điều đó (chống mục nát danh sách).
//   Liệt kê đầy đủ ở docs/RA_SOAT_NOI_DUNG.md.

import process from "node:process";
import { fileURLToPath } from "node:url";
import {
  achievementViolations,
  ambushViolations,
  bossViolations,
  cosmeticViolations,
  DOAT_XA_EVENTS,
  doatXaViolations,
  itemSourceViolations,
  ITEMS,
  KY_NGO_EVENTS,
  kyNgoViolations,
  LE_HOI_SHOPS,
  leHoiShopViolations,
  LINH_DUOC,
  linhDuocViolations,
  LINH_THU,
  linhThuViolations,
  TRAN_PHAP,
  tranPhapViolations,
  MAPS,
  THE_CUC_EVENTS,
  theCucViolations,
  monsterArtViolations,
  noiDungCheoViolations,
  portalLinkViolations,
  questSideCapViolations,
  sectQuestViolations,
  sectShopViolations,
  skillViolations,
  titleViolations,
  towerViolations,
  worldBossViolations,
} from "@tien-gioi/shared";

interface Check {
  /** Tên hàm kiểm `*Violations` trong `shared/` — test chống mục nát đối chiếu với mọi hàm export ở shared/src. */
  func: string;
  /** Tên nhóm in ra (để biết lỗi thuộc bảng nào). */
  name: string;
  /** Tệp nguồn của hàm kiểm (in kèm lỗi). */
  file: string;
  /** Hàm kiểm; trả danh sách chuỗi lỗi (rỗng = sạch). Không được ném. */
  run: () => string[];
}

export const CHECKS: readonly Check[] = [
  {
    func: "theCucViolations",
    name: "thế cục (THE_CUC_EVENTS)",
    file: "shared/src/the-cuc-data.ts",
    run: () =>
      theCucViolations(
        THE_CUC_EVENTS,
        MAPS.map((m) => m.id),
      ),
  },
  {
    func: "skillViolations",
    name: "chiêu thức (LEARNABLE_SKILLS)",
    file: "shared/src/skill-violations.ts",
    run: () => skillViolations(),
  },
  {
    func: "bossViolations",
    name: "trùm (BOSSES)",
    file: "shared/src/bosses.ts",
    run: () => bossViolations(),
  },
  {
    func: "ambushViolations",
    name: "chặn đường cảnh + bầy (AMBUSH_SCENES / AMBUSH_FOES)",
    file: "shared/src/ambush-data.ts",
    run: () => ambushViolations(),
  },
  {
    func: "sectQuestViolations",
    name: "nhiệm vụ tông (SECT_QUESTS)",
    file: "shared/src/sect-depth.ts",
    run: () => sectQuestViolations(),
  },
  {
    func: "sectShopViolations",
    name: "cửa hàng tông môn (SECT_SHOP)",
    file: "shared/src/sect-depth.ts",
    run: () => sectShopViolations(),
  },
  {
    func: "portalLinkViolations",
    name: "cổng giữa các bản đồ (MAPS)",
    file: "shared/src/map-checks.ts",
    run: () => portalLinkViolations(MAPS),
  },
  {
    func: "worldBossViolations",
    name: "trùm thế giới (WORLD_BOSS_SCHEDULE)",
    file: "shared/src/social-world-boss.ts",
    run: () => worldBossViolations(),
  },
  {
    func: "achievementViolations",
    name: "thành tựu (ACHIEVEMENTS)",
    file: "shared/src/social-achievements.ts",
    run: () => achievementViolations(),
  },
  {
    func: "monsterArtViolations",
    name: "quái dùng lại hình có sẵn (MonsterKind.art)",
    file: "shared/src/monster-art.ts",
    run: () => monsterArtViolations(),
  },
  {
    func: "cosmeticViolations",
    name: "ngoại trang (COSMETICS)",
    file: "shared/src/cosmetic-violations.ts",
    run: () => cosmeticViolations(),
  },
  {
    func: "titleViolations",
    name: "danh hiệu (TITLES)",
    file: "shared/src/social-achievements.ts",
    run: () => titleViolations(),
  },
  {
    func: "towerViolations",
    name: "Vô Nhai Uyên (TOWER_FLOOR_NAMES / TOWER_PLAN / TOWER_POOLS / TOWER_REWARD)",
    file: "shared/src/tower-rules.ts",
    run: () => towerViolations(),
  },
  {
    // Phần 2 #1200: kiểm CHÉO — nguồn vật phẩm (mồ côi / nguyên liệu chết / tham chiếu trỏ thật).
    func: "itemSourceViolations",
    name: "nguồn vật phẩm (ITEMS / DROP_TABLES / SHOPS / RECIPES / QUESTS / TRADES / DUNGEONS / SECT_*)",
    file: "shared/src/item-sources.ts",
    run: () => itemSourceViolations(),
  },
  {
    // Phần 2 #1200 (issue #2040): kiểm CHÉO NPC ↔ nhiệm vụ — giver / bước talk trỏ NPC thật, NPC có hội thoại.
    func: "noiDungCheoViolations",
    name: "chéo NPC ↔ nhiệm vụ (NPCS ↔ QUESTS — giver / bước talk / dialog)",
    file: "shared/src/noi-dung-cheo.ts",
    run: () => noiDungCheoViolations(),
  },
  {
    func: "questSideCapViolations",
    name: "trần thưởng việc phụ theo cảnh giới (QUESTS)",
    file: "shared/src/quest-caps.ts",
    run: () => questSideCapViolations(),
  },
  {
    // Phần 1 #1200 (B1 lát 4, #3429): khung kỳ ngộ dọc đường — luật cứng (KHÔNG mất kiếp / tụt cảnh giới / lấy đồ).
    func: "kyNgoViolations",
    name: "kỳ ngộ dọc đường (KY_NGO_EVENTS)",
    file: "shared/src/ky-ngo-data.ts",
    run: () => kyNgoViolations(KY_NGO_EVENTS),
  },
  {
    // Đoạt xá lát X4 (#3407): bảng sự kiện DX-1 + DX-3 — dùng chung khung kỳ ngộ (luật cứng KHÔNG mất kiếp).
    func: "doatXaViolations",
    name: "đoạt xá (DOAT_XA_EVENTS)",
    file: "shared/src/doat-xa-data.ts",
    run: () => doatXaViolations(DOAT_XA_EVENTS),
  },
  {
    // Động phủ B3 lát 2 (#3560): khung linh dược — vật phẩm thật, giá hạt trong khung, giờ chín / số thu hợp lệ.
    func: "linhDuocViolations",
    name: "linh dược Động phủ (LINH_DUOC)",
    file: "shared/src/dong-phu-data.ts",
    run: () =>
      linhDuocViolations(
        LINH_DUOC,
        ITEMS.map((i) => i.id),
      ),
  },
  {
    func: "leHoiShopViolations",
    name: "quầy lễ hội (LE_HOI_SHOPS)",
    file: "shared/src/le-hoi.ts",
    run: () => leHoiShopViolations(LE_HOI_SHOPS, THE_CUC_EVENTS),
  },
  {
    func: "tranPhapViolations",
    name: "trận pháp (TRAN_PHAP)",
    file: "shared/src/tran-phap.ts",
    run: () =>
      tranPhapViolations(
        TRAN_PHAP,
        ITEMS.map((i) => i.id),
      ),
  },
  {
    func: "linhThuViolations",
    name: "linh thú (LINH_THU)",
    file: "shared/src/linh-thu.ts",
    run: () =>
      linhThuViolations(
        LINH_THU,
        ITEMS.map((i) => i.id),
      ),
  },
];

/**
 * Mọi hàm `*Violations` trong `shared/src` KHÔNG gọi được trong `check:content`, kèm lý do. Test
 * `check-content.test.ts` quét `export function \w+Violations` ở `shared/src/*.ts` (trừ `*.test.ts`) và khẳng
 * định mỗi tên hoặc ở `CHECKS` hoặc ở đây — để hàm kiểm mới của D / E / G KHÔNG lọt khỏi `check:content` mà không ai biết.
 */
export const EXCLUDED_VIOLATION_FUNCS: ReadonlyArray<{ func: string; why: string }> = [
  {
    func: "ambushCoverageViolations",
    why: "độ phủ chặn đường KHÔNG bắt buộc từng PR (hộp thoại chưa dựng được là lỗ hổng nội dung, KHÔNG phải lỗi dữ liệu); dữ liệu hiện còn lac_ha/leader chưa phủ; giữ trong shared/src/ambush-data.test.ts",
  },
  {
    func: "privatePackViolations",
    why: "manifest gói tài nguyên riêng KHÔNG ở trong repo (ở /mnt/data/assets-private/, đọc từ đĩa lúc chạy); kiểm ở server runtime server/src/private-packs.ts, không có bản manifest tĩnh để gọi",
  },
  {
    func: "tiledViolations",
    why: "nhận JSON Tiled thô (json: unknown), KHÔNG có bảng dữ liệu game thật để gọi; kiểm tệp Tiled ở server/scripts/map-build.ts + map-check.ts (lát cắt S2) và shared/src/tiled.ts",
  },
  {
    func: "glossaryViolations",
    why: "nhận MỘT chuỗi văn bản (text: string), KHÔNG có bảng dữ liệu cố định để gọi; quét chữ hiển thị toàn bộ nội dung là Phần 3 #1200 (cần hàm gom chữ từ mọi bảng display, thêm vào CHECKS khi có); hiện chỉ test shared/src/glossary.test.ts gọi với chữ thoại/hiển thị chọn lọc",
  },
  {
    func: "bannedViolations",
    why: "nhận MỘT chuỗi văn bản (text: string — từ cấm: tên riêng truyện khác + từ hiện đại), KHÔNG có bảng dữ liệu cố định để gọi; Phạm vi áp DỤNG chỉ chữ hiển thị GAME (KHÔNG docs/test/credits — tránh dương tính giả), nên quét toàn bộ nội dung là Phần 3 #1200 do Dev F nối (cần hàm gom chữ hiển thị); hiện chỉ test shared/src/glossary-banned.test.ts gọi với chữ thoại/mô tả chọn lọc + chéo dữ liệu thật",
  },
];

export interface CheckResult {
  /** Mã thoát: 0 = sạch, 1 = có lỗi. */
  code: number;
  /** Các dòng đã in (để test khẳng định đúng nhóm / tệp / id được báo). */
  lines: string[];
}

/**
 * Chạy mọi bộ kiểm trong `CHECKS`, thu kết quả. THUẦN (KHÔNG in, KHÔNG `process.exit`) để test mã thoát + dòng báo.
 * Một hàm kiểm ném (dữ liệu sai kiểu nghiêm trọng) cũng là lỗi: báo gọn, không đổ stack.
 */
export function runChecks(checks: readonly Check[] = CHECKS): CheckResult {
  const lines: string[] = [];
  let total = 0;
  const failed: string[] = [];
  for (const c of checks) {
    let errs: string[];
    try {
      errs = c.run();
    } catch (e) {
      errs = [`hàm kiểm BỊ NÉM: ${(e as Error).message}`];
    }
    if (errs.length === 0) continue;
    total += errs.length;
    failed.push(c.name);
    lines.push(`✗ ${c.name} — ${c.file} (${errs.length} lỗi):`);
    for (const line of errs) lines.push(`    · ${line}`);
  }
  if (total === 0) {
    lines.push(`✓ check:content: ${checks.length} bộ kiểm dữ liệu cấu trúc đều sạch.`);
    return { code: 0, lines };
  }
  lines.push(
    `\n✗ check:content: ${total} lỗi ở ${failed.length}/${checks.length} bộ kiểm (${failed.join(", ")}).`,
  );
  return { code: 1, lines };
}

function main(): number {
  const { code, lines } = runChecks();
  for (const line of lines) (code === 0 ? console.log : console.error)(line);
  return code;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
