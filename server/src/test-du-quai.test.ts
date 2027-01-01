import { describe, expect, it } from "vitest";
import { LANG_HOANG_ID, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { spawnInitial, topUpMonsters } from "./systems/monsters";
import { addMonster, makeWorld } from "./systems/test-helpers";
import { THIEU_LUC_MO, kiemDuQuai } from "./test-du-quai";

adoptTiledMapFiles(); // phòng thật nhận tệp Tiled ở `defineRooms`

/** Phòng Lang Hoang đã đủ quái, rồi bỏ bớt `bot` con cùng loài (như `spawnMonster` hết lượt thử). */
function phong(bot: number) {
  const map = getMap(LANG_HOANG_ID)!;
  const tong = Object.values(map.def.monsterCap ?? {}).reduce((a, n) => a + n, 0);
  const { w } = makeWorld(map);
  spawnInitial(w);
  while (w.state.monsters.size < tong) topUpMonsters(w);
  const soi = [...w.state.monsters].filter(([, m]) => m.kind === "ngan_nguyet_lang");
  for (const [id] of soi.slice(0, bot)) {
    w.state.monsters.delete(id);
    w.mctrl.delete(id);
  }
  expect(w.state.monsters.size).toBe(tong - bot);
  return { w, tong };
}

describe("kiemDuQuai", () => {
  it("đủ sẵn, hoặc thiếu vài con lúc mở phòng: bù cho đủ rồi qua", async () => {
    for (let bot = 0; bot <= THIEU_LUC_MO; bot++) {
      const { w, tong } = phong(bot);
      await kiemDuQuai(w, tong);
      expect(w.state.monsters.size).toBe(tong);
    }
  });

  it("thiếu nhiều hơn mức cho phép thì đỏ, không lặng lẽ bù", async () => {
    const { w, tong } = phong(THIEU_LUC_MO + 1);
    await expect(kiemDuQuai(w, tong)).rejects.toThrow("mở ra có");
  });

  it("thừa quái thì đỏ", async () => {
    const { w, tong } = phong(0);
    addMonster(w, "tho", 500, 500);
    await expect(kiemDuQuai(w, tong)).rejects.toThrow("mở ra có");
  });

  it("mong nhiều hơn `monsterCap` thì bù mãi không đủ: đỏ", async () => {
    const { w, tong } = phong(0);
    await expect(kiemDuQuai(w, tong + 1)).rejects.toThrow("bù quái xong");
  });
});
