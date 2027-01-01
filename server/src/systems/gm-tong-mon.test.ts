// Cách ly nhân vật GM ở MỌI cổng tông môn (QUYET_DINH_M3 mục 141 điểm 3, #3708 điểm 2). Góp Linh thạch có tệp riêng (`gm-sect-contribution.test.ts`, Dev F);
// tệp này canh mười cổng còn lại của `systems/sect.ts`. Mỗi cổng chạy HAI lần trên cùng cách dựng: người thường phải làm được (đối chứng: đầu vào hợp lệ, không xanh rỗng),
// GM thì không gì đổi (ví, túi, sổ nhiệm vụ, tu vi, mọi bản ghi tông môn, lời mời, audit) và chỉ nhận một câu báo. Hai dấu GM (`gmUsed`, `gmListed`) đều chặn.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { SECT_DUNGEON_CH, addToInventory } from "@tien-gioi/shared";
import { Hub } from "../hub";
import { FileSectStore, emptySectVault } from "../sect-store";
import { SectService } from "../sect-service";
import { makeSect } from "../store-contract";
import { onMonsterKilled } from "./quests";
import {
  sectAnswer,
  sectCreate,
  sectDungeonBonus,
  sectInvite,
  sectOnJoin,
  sectQuestAccept,
  sectQuestTurnIn,
  sectShopBuy,
  sectVaultDeposit,
  sectVaultWithdraw,
  sectWithdraw,
} from "./sect";
import { installSectQuestFixture, installSectShopFixture } from "./sect-fixtures";
import { addPlayer, makeWorld } from "./test-helpers";

const root = mkdtempSync(path.join(tmpdir(), "tien-gioi-gm-tong-mon-"));
const restore = [installSectQuestFixture(), installSectShopFixture()]; // bảng cố định, không phụ thuộc dữ liệu thật
afterAll(() => {
  for (const r of restore.reverse()) r();
  rmSync(root, { recursive: true, force: true });
});

const DAY = 86_400_000;
const NOW = 1_700_000_000_000;
const ME = "Alpha"; // người thực hiện (Tông chủ của t1); lượt sau mang dấu GM
const MATE = "Bravo"; // đồng môn
const MATE2 = "Charlie"; // đồng môn
const OUT = "Delta"; // chưa có tông môn
const LANG = "st_tru_lang.t0"; // hạ 10 Hôi Lang
const DAN = "tu_khi_dan";
const HP = "hoi_huyet_dan";
const BAO_GM = "Nhân vật GM không dùng được việc này.";
const keyOf = (s: string) => s.toLowerCase();

let n = 0;
let lh: ReturnType<typeof makeWorld>;
let store: FileSectStore;
let audit: string[];

/** Tông môn t1: ME Tông chủ (có sẵn cống hiến để mua), MATE và MATE2 Đệ tử; kho có Linh thạch và một ô đồ. */
async function seedSect() {
  const joinedAt = NOW - 2 * DAY;
  const vault = emptySectVault();
  vault.slots[0] = { itemId: DAN, qty: 5 };
  await store.create(
    makeSect("t1", {
      name: "Thanh Van",
      tag: "TV",
      leader: keyOf(ME),
      points: 1500,
      coin: 5000,
      vault,
      members: [
        { soulKey: keyOf(ME), name: ME, rank: "chu", joinedAt, contrib: 1000, merit: 1000 },
        { soulKey: keyOf(MATE), name: MATE, rank: "de_tu", joinedAt },
        { soulKey: keyOf(MATE2), name: MATE2, rank: "de_tu", joinedAt },
      ],
    }),
  );
  for (const who of [ME, MATE, MATE2]) await sectOnJoin(lh.w, who);
}

/** Mọi thứ một việc tông môn có thể đổi: của chính người đó, của kho tông môn và lời mời. */
async function chup(who: string) {
  const c = lh.w.ctrl.get(who)!;
  const p = lh.w.state.players.get(who)!;
  return JSON.stringify({
    coin: c.coin,
    inv: c.inv,
    quests: c.quests,
    tu: [p.realm, p.tier, p.exp],
    sect: p.sect,
    sects: await store.all(),
    moi: lh.sectInviteds,
    audit,
  });
}

type Dau = "gmUsed" | "gmListed";
const danhDau = (who: string, dau: Dau) => {
  lh.w.ctrl.get(who)!.save[dau] = true;
};
const toastsOf = (who: string) => lh.toasts.filter((t) => t.sid === who).map((t) => t.msg.text);

interface Cong {
  ten: string;
  /** Người làm việc này (mặc định ME) */
  ai?: string;
  /** Chuẩn bị bằng nhân vật THƯỜNG, trước khi đánh dấu GM */
  dung?: () => Promise<void> | void;
  lam: () => Promise<void>;
}

const CONG: Cong[] = [
  {
    ten: "lập tông môn",
    ai: OUT,
    lam: () => sectCreate(lh.w, OUT, { name: "Van Kiem", tag: "VK" }),
  },
  { ten: "mời người vào tông", lam: () => sectInvite(lh.w, ME, { name: OUT }) },
  {
    ten: "nhận lời mời vào tông",
    ai: OUT,
    dung: () => sectInvite(lh.w, ME, { name: OUT }),
    lam: () => sectAnswer(lh.w, OUT, { from: ME }, true),
  },
  { ten: "rút Linh thạch từ kho", lam: () => sectWithdraw(lh.w, ME, { amount: 500 }) },
  {
    ten: "góp đồ vào kho",
    dung: () => void addToInventory(lh.w.ctrl.get(ME)!.inv, DAN, 3),
    lam: () =>
      sectVaultDeposit(lh.w, ME, {
        slot: lh.w.ctrl.get(ME)!.inv.findIndex((s) => s?.itemId === DAN),
        qty: 3,
      }),
  },
  {
    ten: "rút đồ từ kho",
    lam: () => sectVaultWithdraw(lh.w, ME, { slot: 0, itemId: DAN, qty: 1 }),
  },
  {
    ten: "nhận nhiệm vụ tông",
    lam: () => sectQuestAccept(lh.w, ME, { questId: LANG }),
  },
  {
    ten: "trả nhiệm vụ tông",
    dung: async () => {
      await sectQuestAccept(lh.w, ME, { questId: LANG });
      for (let i = 0; i < 10; i++) onMonsterKilled(lh.w, ME, "lang");
    },
    lam: () => sectQuestTurnIn(lh.w, ME, { questId: LANG }),
  },
  {
    ten: "mua ở cửa hàng tông",
    lam: () => sectShopBuy(lh.w, ME, { itemId: HP, qty: 1 }),
  },
];

beforeEach(async () => {
  lh = makeWorld(undefined, new Hub());
  store = new FileSectStore(path.join(root, `s${++n}`), () => NOW);
  lh.w.now = NOW;
  lh.w.sectService = new SectService(store, () => NOW);
  lh.w.onSaveNow = async () => true;
  audit = [];
  lh.w.audit = (ev) => void audit.push(ev);
  for (const who of [ME, MATE, MATE2, OUT]) {
    addPlayer(lh.w, who, 1, 8);
    lh.w.ctrl.get(who)!.coin = 100_000;
  }
  await seedSect();
});

describe.each(CONG)("cổng tông môn: $ten", ({ ai = ME, dung, lam }) => {
  it("đối chứng: người thường làm được", async () => {
    await dung?.();
    const truoc = await chup(ai);
    await lam();
    expect(await chup(ai)).not.toBe(truoc);
    expect(toastsOf(ai)).not.toContain(BAO_GM);
  });

  it.each<Dau>(["gmUsed", "gmListed"])("nhân vật có dấu %s bị chặn, không gì đổi", async (dau) => {
    await dung?.();
    danhDau(ai, dau);
    const truoc = await chup(ai);
    const soToast = toastsOf(ai).length;
    await lam();
    expect(await chup(ai)).toBe(truoc);
    expect(toastsOf(ai).slice(soToast)).toEqual([BAO_GM]);
  });
});

describe("thưởng bí cảnh cho đồng môn", () => {
  const congHien = async () =>
    Object.fromEntries(
      (await store.get("t1"))!.members.map((m) => [m.name, m.contrib ?? 0]),
    ) as Record<string, number>;
  const diem = async () => (await store.get("t1"))!.points;

  it("đối chứng: ba đồng môn thường đều được cộng", async () => {
    await sectDungeonBonus(lh.w, [ME, MATE, MATE2]);
    expect(await congHien()).toEqual({
      [ME]: 1000 + SECT_DUNGEON_CH,
      [MATE]: SECT_DUNGEON_CH,
      [MATE2]: SECT_DUNGEON_CH,
    });
    expect(await diem()).toBe(1500 + 3 * SECT_DUNGEON_CH);
  });

  it.each<Dau>(["gmUsed", "gmListed"])(
    "GM (%s) đi cùng hai đồng môn: hai người kia vẫn được, GM không được, điểm tông chỉ tính hai người",
    async (dau) => {
      danhDau(ME, dau);
      await sectDungeonBonus(lh.w, [ME, MATE, MATE2]);
      expect(await congHien()).toEqual({
        [ME]: 1000,
        [MATE]: SECT_DUNGEON_CH,
        [MATE2]: SECT_DUNGEON_CH,
      });
      expect(await diem()).toBe(1500 + 2 * SECT_DUNGEON_CH);
    },
  );

  it("GM không được tính là đồng môn: một người đi với GM thì coi như đi một mình, không ai được cộng", async () => {
    danhDau(ME, "gmUsed");
    await sectDungeonBonus(lh.w, [ME, MATE]);
    expect(await congHien()).toEqual({ [ME]: 1000, [MATE]: 0, [MATE2]: 0 });
    expect(await diem()).toBe(1500);
  });
});
