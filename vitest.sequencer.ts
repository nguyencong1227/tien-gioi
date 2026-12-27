// Sequencer tuỳ biến của Vitest: phân chia shard theo thời lượng (Bin-packing LPT)
// để cân bằng các shard CI mà vẫn bảo đảm bất biến: mỗi tệp test đúng một shard,
// không thiếu, không trùng, tệp mới tự động rơi vào đúng một shard (Issue #1380).
//
// ============================================================================
// HƯỚNG DẪN LÀM TƯƠI TEST_WEIGHTS KHI CÓ TEST MỚI NẶNG:
// 1. Khi nào cần làm tươi:
//    - Khi thêm tệp test mới có thời gian chạy nặng (> 5-10 giây, ví dụ test stress,
//      test cân bằng mô phỏng, WorldRoom integration...).
//    - Hoặc khi thấy thời lượng các shard CI bị lệch (1 shard chạy lâu hơn các shard khác > 20s).
// 2. Cách đo thời lượng tệp test:
//    - Đọc từ log CI GitHub Actions: mỗi shard in ra thời gian chạy của từng tệp test.
//    - Hoặc chạy cục bộ:
//      `npx vitest run --reporter=verbose` hoặc `npx vitest run --reporter=json`
//      để lấy thời lượng thực tế (tính theo giây).
// 3. Cách cập nhật bảng TEST_WEIGHTS:
//    - Thêm/cập nhật đường dẫn tương đối (chuẩn hoá dấu gạch `/`, tính từ gốc repo)
//      và thời lượng ước tính (giây, làm tròn) vào đối tượng TEST_WEIGHTS bên dưới.
//    - Các tệp test nhỏ (< 5s) KHÔNG CẦN thêm vào danh sách; hệ thống tự động gán
//      trọng số mặc định 0.6s và phân bổ đều bằng SHA-1 hash.
// 4. Kiểm tra sau khi cập nhật:
//    - Chạy `npm test vitest.sequencer.test.ts` để xác nhận:
//      + Mọi bất biến phân chia (hợp đủ, không trùng, không sót) được giữ vững.
//      + Độ chênh lệch giữa các shard dự kiến <= 10s.
// ============================================================================
import crypto from "node:crypto";
import path from "node:path";
import { BaseSequencer } from "vitest/node";

/**
 * Trọng số thời lượng đo được (giây) của các tệp test nặng nhất.
 * Tệp không có trong danh sách được gán trọng số mặc định 0.6 giây và sắp xếp bằng SHA-1.
 */
// Làm tươi 27/12 theo CI run 52042599051 (ba shard Test của #3294): mọi tệp >= 5 s.
export const TEST_WEIGHTS: Record<string, number> = {
  "server/src/balance/can-bang-sync.test.ts": 138,
  "server/src/rooms/WorldRoom.test.ts": 129,
  "server/scripts/quest-walk-kit.test.ts": 111,
  "client/src/hu-tu-lam.test.ts": 90,
  "client/src/hu-rieng.test.ts": 84,
  "client/scripts/avatar/avatar.test.ts": 71,
  "server/scripts/red-team.test.ts": 59,
  "server/src/balance/trum.test.ts": 58,
  "client/scripts/canh-quan/to-canh-quan.test.ts": 56,
  "server/scripts/multi-room-load.test.ts": 50,
  "client/src/ct-rieng.test.ts": 43,
  "client/scripts/avatar/khac-nhau-choang.test.ts": 42,
  "client/src/dia-hinh-tu-lam.test.ts": 42,
  "client/scripts/avatar/ben-mon.test.ts": 39,
  "client/scripts/avatar/goc-cheo-mon.test.ts": 38,
  "server/src/rooms/WorldRoom.arena.test.ts": 36,
  "client/src/goi-avatar-v2-sinh-nam.test.ts": 26,
  "client/src/goi-avatar-v2-sinh-nam-2.test.ts": 20,
  "client/scripts/avatar/khac-nhau-y-phuc.test.ts": 30,
  "server/scripts/dungeon-stress.test.ts": 28,
  "server/src/balance/chan-duong.test.ts": 28,
  "client/src/gfx/avatar/compose.test.ts": 27,
  "client/src/quai-tu-lam.test.ts": 27,
  "client/src/thang-bac.test.ts": 26,
  "client/src/cay-tu-lam.test.ts": 24,
  "client/src/goi-avatar-v2-sinh-nu.test.ts": 34,
  "client/src/goi-avatar-v2-sinh-nu-2.test.ts": 26,
  "client/scripts/avatar/phu-kien-mep.test.ts": 23,
  "client/scripts/avatar/trang-phuc-2.test.ts": 20,
  "client/scripts/avatar/lo-44.test.ts": 19,
  "client/src/npc-tu-lam.test.ts": 19,
  "server/src/rooms/WorldRoom.dungeon.test.ts": 19,
  "client/scripts/avatar/ao-choang-khep.test.ts": 18,
  "client/scripts/avatar/lo-40.test.ts": 18,
  "client/src/vat-pham-tu-lam.test.ts": 18,
  "client/scripts/avatar/lo-41.test.ts": 17,
  "client/src/gfx/avatar/compose-pad.test.ts": 17,
  "client/src/ho-toc-tu-lam.test.ts": 17,
  "client/src/hung-toc-tu-lam.test.ts": 17,
  "client/src/hat-toc-tu-lam.test.ts": 16,
  "client/src/ho-ly-toc-tu-lam.test.ts": 16,
  "client/src/khoanh-khac-trum.test.ts": 16,
  "client/src/quai-khung.test.ts": 16,
  "client/scripts/avatar/trang-phuc-6.test.ts": 15,
  "client/src/vien-toc-tu-lam.test.ts": 15,
  "server/src/balance/search-check.test.ts": 15,
  "server/src/rooms/WorldRoom.ambush.test.ts": 15,
  "server/src/systems/nav-real-maps.test.ts": 15,
  "client/src/nhan-vat-tu-lam.test.ts": 14,
  "client/src/quai-con-tu-lam.test.ts": 14,
  "client/src/xa-toc-tu-lam.test.ts": 14,
  "server/src/rooms/WorldRoom.sect-shop-data.test.ts": 14,
  "client/scripts/avatar/dong-tac.test.ts": 13,
  "client/scripts/avatar/trang-phuc-5.test.ts": 13,
  "client/src/gfx/scenery/scenery-place.test.ts": 13,
  "client/src/nhan-vat-nu-tu-lam.test.ts": 13,
  "server/src/rooms/WorldRoom.ambush-hoa-than.test.ts": 13,
  "server/src/rooms/WorldRoom.tower-run.test.ts": 13,
  "server/src/systems/boss-data-dodge.test.ts": 13,
  "client/scripts/avatar/trang-phuc-10.test.ts": 12,
  "client/scripts/avatar/trang-phuc-4.test.ts": 12,
  "client/src/giao-toc-tu-lam.test.ts": 12,
  "client/src/kiem-khi-tu-lam.test.ts": 12,
  "server/src/rooms/WorldRoom.hidden.test.ts": 12,
  "client/scripts/avatar/lo-38.test.ts": 11,
  "client/scripts/avatar/lo-39.test.ts": 11,
  "client/scripts/chrome-launch.test.ts": 11,
  "client/src/map-overview.test.ts": 11,
  "client/src/trum-tu-lam.test.ts": 11,
  "client/src/vat-the-tu-lam.test.ts": 11,
  "server/scripts/portal-stress.test.ts": 11,
  "client/scripts/avatar/lo-37.test.ts": 10,
  "client/scripts/avatar/lo-42.test.ts": 10,
  "client/scripts/avatar/lo-43.test.ts": 10,
  "client/scripts/avatar/lo-35.test.ts": 9,
  "client/scripts/avatar/lo-36.test.ts": 9,
  "client/scripts/avatar/trang-phuc-3.test.ts": 9,
  "client/scripts/avatar/trang-phuc-7.test.ts": 9,
  "client/scripts/avatar/trang-phuc-9.test.ts": 9,
  "client/src/gfx/fx/hat-tu-lam.test.ts": 9,
  "client/src/hat-tu-lam.test.ts": 9,
  "client/src/vet-chem-tu-lam.test.ts": 9,
  "server/scripts/duel-stress.test.ts": 9,
  "server/scripts/kiem-mat-ket-noi.test.ts": 9,
  "server/src/rooms/WorldRoom.ambush-rush.test.ts": 9,
  "client/scripts/avatar/do-khoi-dau.test.ts": 8,
  "client/scripts/avatar/lo-22.test.ts": 8,
  "client/scripts/avatar/lo-29.test.ts": 8,
  "client/scripts/avatar/lo-30.test.ts": 8,
  "client/scripts/avatar/lo-31.test.ts": 8,
  "client/scripts/avatar/lo-34.test.ts": 8,
  "client/scripts/avatar/trang-phuc-18.test.ts": 8,
  "client/scripts/avatar/trang-phuc-19.test.ts": 8,
  "client/scripts/avatar/trang-phuc-20.test.ts": 8,
  "client/scripts/avatar/trang-phuc-23.test.ts": 8,
  "client/scripts/avatar/trang-phuc-27.test.ts": 8,
  "client/scripts/avatar/trang-phuc-29.test.ts": 8,
  "client/scripts/avatar/trang-phuc-42.test.ts": 8,
  "client/src/gfx/fx/vet-chem.test.ts": 8,
  "client/src/goi-avatar-v2-game.test.ts": 8,
  "client/src/nen-tu-lam.test.ts": 8,
  "server/src/rooms/WorldRoom.movement.test.ts": 8,
  "server/src/systems/perf.test.ts": 8,
  "client/build/strip-server-fields.test.ts": 7,
  "client/scripts/avatar/lo-19.test.ts": 7,
  "client/scripts/avatar/lo-23.test.ts": 7,
  "client/scripts/avatar/lo-24.test.ts": 7,
  "client/scripts/avatar/lo-25.test.ts": 7,
  "client/scripts/avatar/lo-27.test.ts": 7,
  "client/scripts/avatar/lo-28.test.ts": 7,
  "client/scripts/avatar/trang-phuc-12.test.ts": 7,
  "client/scripts/avatar/trang-phuc-13.test.ts": 7,
  "client/scripts/avatar/trang-phuc-14.test.ts": 7,
  "client/scripts/avatar/trang-phuc-15.test.ts": 7,
  "client/scripts/avatar/trang-phuc-16.test.ts": 7,
  "client/scripts/avatar/trang-phuc-17.test.ts": 7,
  "client/scripts/avatar/trang-phuc-21.test.ts": 7,
  "client/scripts/avatar/trang-phuc-24.test.ts": 7,
  "client/scripts/avatar/trang-phuc-26.test.ts": 7,
  "client/scripts/avatar/trang-phuc-35.test.ts": 7,
  "client/scripts/avatar/trang-phuc-36.test.ts": 7,
  "client/scripts/avatar/trang-phuc-39.test.ts": 7,
  "client/scripts/avatar/trang-phuc-40.test.ts": 7,
  "client/scripts/avatar/trang-phuc-41.test.ts": 7,
  "client/scripts/avatar/trang-phuc-43.test.ts": 7,
  "server/scripts/deploy-guard.test.ts": 7,
  "server/src/rooms/WorldRoom.achievements.test.ts": 7,
  "server/src/rooms/WorldRoom.boss.test.ts": 7,
  "server/src/systems/boss-fuzz.test.ts": 7,
  "server/src/systems/economy-fuzz.test.ts": 7,
  "client/scripts/avatar/dong-goi-ao.test.ts": 6,
  "client/scripts/avatar/lo-18.test.ts": 6,
  "client/scripts/avatar/lo-21.test.ts": 6,
  "client/scripts/avatar/lo-32.test.ts": 6,
  "client/scripts/avatar/lo-33.test.ts": 6,
  "client/scripts/avatar/lo-6.test.ts": 6,
  "client/scripts/avatar/trang-phuc-11.test.ts": 6,
  "client/scripts/avatar/trang-phuc-8.test.ts": 6,
  "client/scripts/dung-canh-quan-to.test.ts": 6,
  "client/scripts/dung-canh-quan.test.ts": 6,
  "client/scripts/motion-budget.test.ts": 6,
  "client/src/gfx/scenery/scenery-free.test.ts": 6,
  "server/src/balance/trum-the-gioi.test.ts": 6,
  "server/src/store-fuzz.test.ts": 6,
  "server/src/systems/boss-escape-zone.test.ts": 6,
  "server/src/systems/movement-fuzz.test.ts": 6,
  "client/scripts/avatar/lo-14.test.ts": 5,
  "client/scripts/avatar/lo-17.test.ts": 5,
  "client/scripts/avatar/lo-20.test.ts": 5,
  "client/scripts/avatar/lo-7.test.ts": 5,
  "client/src/gfx/body-pack.test.ts": 5,
  "server/src/rooms/WorldRoom.account.test.ts": 5,
  "server/src/rooms/WorldRoom.duel.test.ts": 5,
  "shared/src/look.fuzz.test.ts": 5,
};

/**
 * Trọng số mặc định cho tệp CHƯA có trong bảng. Đồ hoạ avatar mỗi đợt thêm một tệp vài giây (đo trung vị ~7 s): để 0.6 s thì hàng chục tệp đó
 * bị chia như tệp nhẹ, một shard vượt hạn 15 phút (#3292, 27/12).
 */
export function weightOf(relPath: string, weights: Record<string, number> = TEST_WEIGHTS): number {
  return weights[relPath] ?? (relPath.startsWith("client/scripts/avatar/") ? 7 : 0.6);
}

export function normalizeRelPath(moduleId: string, rootDir: string): string {
  const normModule = moduleId.replace(/\\/g, "/");
  const normRoot = rootDir.replace(/\\/g, "/").replace(/\/+$/, "");
  if (normModule.startsWith(normRoot)) {
    return normModule.slice(normRoot.length).replace(/^\/+/, "");
  }
  return path.relative(rootDir, moduleId).replace(/\\/g, "/");
}

/**
 * Phân chia danh sách tệp vào `count` shard theo thuật toán Longest Processing Time first (LPT).
 * @param items Danh sách tệp cần phân chia
 * @param count Số lượng shard (ví dụ 3)
 * @param weights Bảng trọng số thời lượng
 */
export function partitionFiles<T>(
  items: { spec: T; relPath: string }[],
  count: number,
  weights: Record<string, number> = TEST_WEIGHTS,
): T[][] {
  if (count <= 1) return [items.map((i) => i.spec)];

  // Sắp xếp:
  // 1. Tệp nặng xếp trước theo trọng số giảm dần
  // 2. Tệp bằng trọng số (hoặc tệp mặc định 0.6s) sắp xếp theo SHA-1 của đường dẫn để đảm bảo ổn định 100%
  const decorated = items
    .map((item) => {
      const w = weightOf(item.relPath, weights);
      const h = crypto.createHash("sha1").update(item.relPath).digest("hex");
      return { ...item, weight: w, hash: h };
    })
    .sort((a, b) => {
      if (b.weight !== a.weight) return b.weight - a.weight;
      return a.hash < b.hash ? -1 : a.hash > b.hash ? 1 : 0;
    });

  const buckets: { files: T[]; totalWeight: number }[] = Array.from({ length: count }, () => ({
    files: [],
    totalWeight: 0,
  }));

  for (const item of decorated) {
    // Đưa vào bucket có tổng trọng số nhỏ nhất hiện tại
    let minIdx = 0;
    for (let i = 1; i < count; i++) {
      if (buckets[i].totalWeight < buckets[minIdx].totalWeight) {
        minIdx = i;
      }
    }
    buckets[minIdx].files.push(item.spec);
    buckets[minIdx].totalWeight += item.weight;
  }

  return buckets.map((b) => b.files);
}

export class WeightedSequencer extends BaseSequencer {
  override async shard(files: any[]): Promise<any[]> {
    const { config } = this.ctx;
    if (!config.shard) return files;

    const { index, count } = config.shard;
    if (count <= 1) return files;

    const items = files.map((spec) => ({
      spec,
      relPath: normalizeRelPath(spec.moduleId, config.root),
    }));

    const partitioned = partitionFiles(items, count);
    return partitioned[index - 1] ?? [];
  }

  override async sort(files: any[]): Promise<any[]> {
    const root = this.ctx.config.root;
    const w = (s: any) => weightOf(normalizeRelPath(s.moduleId, root));
    return [...files].sort(
      (a, b) => w(b) - w(a) || (a.moduleId < b.moduleId ? -1 : a.moduleId > b.moduleId ? 1 : 0),
    );
  }
}

export default WeightedSequencer;
