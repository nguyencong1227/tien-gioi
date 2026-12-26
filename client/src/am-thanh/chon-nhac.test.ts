import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { MUSIC } from "./danh-muc";
import { pickAmbience, pickMusic, type AudioScene } from "./chon-nhac";
import { MAX_VOICES, MINOR_VOICES, VoiceCap, distanceVolume } from "./chong-don";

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
    ["trấn chưa có bản riêng", { mapId: "han_van", inTown: true }, "town"],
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
    ["vùng ẩn", { kind: "hidden" }, "sect"],
  ])("%s", (_n, s, want) => expect(pickMusic({ ...S, ...s })).toBe(want));

  it("mọi bản nhạc riêng của bản đồ đều trỏ tới bản đồ có thật", () => {
    for (const id of Object.keys(MUSIC)) {
      const m = /^(?:town|map)_(.+)$/.exec(id);
      if (m) expect(getMap(m[1]!), id).toBeDefined();
    }
  });

  it("vừa hết trận thì còn giữ nhạc giao chiến, trừ khi đã xuống Hoàng Tuyền", () => {
    expect(pickMusic(S, "boss")).toBe("boss");
    expect(pickMusic({ ...S, limbo: true }, "boss")).toBe("limbo");
  });

  it("tiếng đêm: chỉ ngoài trấn, bản đồ khai báo phải có thật", () => {
    for (const mapId of ["am_suong", "u_hon_dien", "ho_lam_hai", "ma_xa_hoang", "u_hung_linh"]) {
      expect(getMap(mapId), mapId).toBeDefined();
      expect(pickAmbience({ ...S, mapId })).toBe("night");
      expect(pickAmbience({ ...S, mapId, inTown: true })).toBeNull();
    }
    expect(pickAmbience(S)).toBeNull();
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
