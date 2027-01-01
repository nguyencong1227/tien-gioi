// GM cách ly — cống hiến tông môn (QUYET_DINH_M3 mục 141 điểm 2, issue #3708): nhân vật GM KHÔNG được cống hiến sang tông môn thật.
// Tái hiện lỗ hổng: nếu `sectDeposit` (systems/sect.ts) KHÔNG chặn GM, GM góp Linh thạch rồi cống hiến lọt vào `Sect.points`,
// lạm nâng CẤP TÔNG (lãnh địa/tôn danh) của GM. Fix (commit 2bb453f75) chặn ĐẦY ĐỦ bằng `gmBlocked(w, sid)` ở đầu `sectDeposit`
// (và các nguồn cống hiến khác: góp đồ / bí cảnh): ví GM KHÔNG trừ, kho KHÔNG nhận, cống hiến KHÔNG lọt. Test XANH với mã thật; đột biến bỏ `gmBlocked` -> ĐỎ.
// Test-only, KHÔNG sửa mã trò chơi. Dựng tông môn qua luồng thật (store.create + sectOnJoin) để bản ghi hợp lệ, giống sect-earn.test.ts.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DEFAULT_MAP } from "@tien-gioi/shared";
import { Hub } from "../hub";
import { FileSectStore } from "../sect-store";
import { SectService } from "../sect-service";
import { makeSect } from "../store-contract";
import { sectDeposit, sectOnJoin } from "./sect";
import { addPlayer, makeWorld } from "./test-helpers";

const root = mkdtempSync(path.join(tmpdir(), "tien-gioi-gm-sect-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const DAY = 86_400_000;
const GM = "GMTester"; // ID GIẢ, KHÔNG phải tài khoản thật (đạo hiệu hợp lệ `cleanName`: KHÔNG dấu `_`)
const VET = "VetPlayer";
const keyOf = (s: string) => s.toLowerCase();

let now = 1_700_000_000_000;
let world: ReturnType<typeof makeWorld>;
let store: FileSectStore;
let svc: SectService;
let audit: { ev: string; f: Record<string, unknown> }[];
const sectId = "t1";

/** Dựng tông môn "t1" (GM Tông chủ, VET Đệ tử) đã tồn tại từ `joinedAgo` ms trước. */
async function seed(joinedAgo: number) {
  const joined = now - joinedAgo;
  await store.create(
    makeSect(sectId, {
      name: "Thanh Van",
      tag: "TV",
      leader: keyOf(GM),
      // `name` = đạo hiệu (hợp lệ `cleanName`); trùng với `actor.name` nên `refreshName` trả về sớm, KHÔNG ghi lại
      members: [
        { soulKey: keyOf(GM), name: GM, rank: "chu", joinedAt: joined },
        { soulKey: keyOf(VET), name: VET, rank: "de_tu", joinedAt: joined },
      ],
    }),
  );
}
const lastToast = (who: string) => world.toasts.filter((t) => t.sid === who).at(-1)?.msg.text;
const earnEvents = () => audit.filter((e) => e.ev === "sect.earn");

beforeEach(async () => {
  now = 1_700_000_000_000;
  world = makeWorld(DEFAULT_MAP, new Hub());
  store = new FileSectStore(path.join(root, `s${++n}`), () => now);
  svc = new SectService(store, () => now);
  world.w.now = now;
  world.w.sectService = svc;
  world.w.onSaveNow = async () => true;
  audit = [];
  world.w.audit = (ev, f) => void audit.push({ ev, f: f ?? {} });
  addPlayer(world.w, GM, 3, 4);
  addPlayer(world.w, VET, 1, 2);
  world.w.ctrl.get(GM)!.coin = 100_000;
  world.w.ctrl.get(VET)!.coin = 100_000;
  // GM: đang trong GM_ACCOUNTS + đã dùng lệnh GM (dính vĩnh viễn trong hồ sơ) -> `isGmTainted` = true
  world.w.ctrl.get(GM)!.save.gmUsed = true;
  world.w.ctrl.get(GM)!.save.gmListed = true;
  // Dựng tông môn thật: GM lập "Thanh Van" [TV] làm Tông chủ, VET là Đệ tử; cả hai vào tông từ TRƯỚC hôm nay -> đủ điều kiện kiếm cống hiến
  await seed(2 * DAY);
  await sectOnJoin(world.w, GM);
  await sectOnJoin(world.w, VET);
});

describe("GM cách ly — cống hiến tông môn (#3708)", () => {
  it("GM góp Linh thạch bị chặn ĐẦY ĐỦ: ví KHÔNG trừ, kho KHÔNG nhận, cống hiến KHÔNG lọt (cấp tông KHÔNG tăng), không audit sect.earn, không toast cống hiến", async () => {
    expect((await store.get(sectId))!.points ?? 0).toBe(0); // cấp tông 1 ban đầu
    const coinBefore = world.w.ctrl.get(GM)!.coin;
    await sectDeposit(world.w, GM, { amount: 1000 });
    const sect = await store.get(sectId);
    expect(world.w.ctrl.get(GM)!.coin).toBe(coinBefore); // ví GM KHÔNG bị trừ (góp bị chặn từ đầu, trước khi trừ ví)
    expect(sect!.coin).toBe(0); // Kho KHÔNG nhận Linh thạch của GM (cách ly đầy đủ, không cho lạm lãnh địa)
    expect(sect!.points ?? 0).toBe(0); // cống hiến KHÔNG lọt -> cấp tông KHÔNG tăng (lãnh địa/tôn danh của GM không bị lạm)
    expect((await sect!.members.find((m) => m.soulKey === keyOf(GM)))!.contrib).toBeUndefined();
    expect(lastToast(GM) ?? "").not.toContain("cống hiến"); // chỉ toast "không dùng được việc này", KHÔNG phải toast cống hiến
    expect(earnEvents()).toEqual([]);
  });
});
