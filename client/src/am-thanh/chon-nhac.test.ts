import { describe, expect, it } from "vitest";
import { GameMap, TILE, getMap } from "@tien-gioi/shared";
import tep from "./tep.json";
import { TOWN_LEAVE_PX, heardTown, pickMusic, type AudioScene } from "./chon-nhac";
import { MAX_VOICES, MINOR_VOICES, VoiceCap, distanceVolume } from "./chong-don";

const has = (id: string) => Object.hasOwn(tep.nhac, id);

const S: AudioScene = {
  mapId: "lac_ha",
  inTown: false,
  boss: false,
  duel: false,
  tower: false,
  limbo: false,
  sect: false,
};

describe("chọn nhạc", () => {
  it.each<[string, Partial<AudioScene>, string]>([
    ["trấn", { inTown: true }, "town_lac_ha"],
    ["hoang dã", {}, "map_lac_ha"],
    ["trạm có bản riêng", { mapId: "han_van", inTown: true }, "town_han_van"],
    ["trấn chưa có bản riêng", { mapId: "chua_co", inTown: true }, "town"],
    ["bản đồ chưa có bản riêng", { mapId: "chua_co" }, "wild"],
    ["id lạ", { mapId: "constructor" }, "wild"],
    ["trùm", { boss: true }, "boss"],
    ["quyết đấu trong trấn", { duel: true, inTown: true }, "duel"],
    ["chặn đường", { kind: "arena" }, "duel"],
    ["bí cảnh", { kind: "dungeon", inTown: true }, "dungeon"],
    ["trùm trong bí cảnh", { kind: "dungeon", boss: true }, "boss"],
    ["tháp", { tower: true }, "tower"],
    ["trùm giai đoạn cuối", { boss: true, bossLate: true }, "boss_late"],
    ["Hoàng Tuyền che mọi thứ", { limbo: true, boss: true }, "limbo"],
    ["bảng tông môn", { sect: true, inTown: true }, "sect"],
    ["đột phá", { tribulation: true, inTown: true, sect: true }, "tribulation"],
    ["đột phá lúc có trùm", { tribulation: true, boss: true }, "boss"],
    ["vùng ẩn", { kind: "hidden" }, "sect"],
  ])("%s", (_n, s, want) => expect(pickMusic({ ...S, ...s }, has)).toBe(want));

  it("mọi bản nhạc riêng của bản đồ đều trỏ tới bản đồ có thật", () => {
    for (const id of Object.keys(tep.nhac)) {
      const m = /^(?:town|map)_(.+)$/.exec(id);
      if (m) expect(getMap(m[1]!), id).toBeDefined();
    }
  });

  it("vừa hết trận thì còn giữ nhạc giao chiến, trừ khi đã xuống Hoàng Tuyền", () => {
    expect(pickMusic(S, has, "boss")).toBe("boss");
    expect(pickMusic({ ...S, limbo: true }, has, "boss")).toBe("limbo");
    expect(pickMusic({ ...S, tribulation: true }, has, "boss")).toBe("tribulation");
  });
});

describe("mép trấn", () => {
  // ba khối so le như dãy nhà: mép trên gấp khúc 2 ô
  const lacHa = getMap("lac_ha")!.def;
  const zone = [
    { x: 20, y: 20, w: 10, h: 12 },
    { x: 30, y: 22, w: 10, h: 10 },
    { x: 40, y: 20, w: 10, h: 12 },
  ];
  const map = new GameMap({ ...lacHa, town: { cx: 35, cy: 28, r: 7, zone } });

  it("đi dọc mép gấp khúc: vào trấn một lần rồi thôi, không đổi qua đổi lại", () => {
    let was = "";
    let raw = false;
    let doi = 0;
    let doiThat = 0;
    for (let x = 18 * TILE; x < 49 * TILE; x += 8) {
      const y = 21 * TILE + Math.sin(x / 40) * 1.5 * TILE;
      const now = heardTown(map, x, y, was);
      if (now !== was) doi++;
      if (map.inTown(x, y) !== raw) doiThat++;
      was = now;
      raw = map.inTown(x, y);
    }
    expect(doiThat).toBeGreaterThan(3);
    expect(doi).toBe(1);
  });

  it("vào đổi ngay ở mép, ra khỏi mép TOWN_LEAVE_PX thì đổi; trấn của bản đồ trước không tính", () => {
    const x = 25 * TILE;
    const y = 20 * TILE;
    expect(heardTown(map, x, y - 1, "")).toBe("");
    expect(heardTown(map, x, y + 1, "")).toBe("lac_ha");
    expect(heardTown(map, x, y - TOWN_LEAVE_PX + 1, "lac_ha")).toBe("lac_ha");
    expect(heardTown(map, x, y - TOWN_LEAVE_PX - 1, "lac_ha")).toBe("");
    expect(heardTown(map, x, y - 1, "han_van")).toBe("");
  });
});

describe("chống dồn tiếng", () => {
  it("tiếng phụ dừng ở trần thấp, tiếng chính còn chỗ; hết tiếng thì có chỗ lại", () => {
    const c = new VoiceCap();
    for (let i = 0; i < MINOR_VOICES; i++) expect(c.take(0, 1, true)).toBe(true);
    expect(c.take(0, 1, true)).toBe(false);
    for (let i = MINOR_VOICES; i < MAX_VOICES; i++) expect(c.take(0, 1)).toBe(true);
    expect(c.take(0.5, 1)).toBe(false);
    expect(c.take(1.01, 1, true)).toBe(true);
  });

  it("âm lượng nhỏ dần theo khoảng cách, không tăng lại", () => {
    expect(distanceVolume(0)).toBe(1);
    expect(distanceVolume(600)).toBeLessThan(distanceVolume(400));
    expect(distanceVolume(5000)).toBe(0.25);
    expect(distanceVolume(NaN)).toBe(1);
  });
});
