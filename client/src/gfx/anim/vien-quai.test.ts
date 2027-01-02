import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID } from "@tien-gioi/shared";
import {
  CO_BONG_VE_SAN,
  QUAI_CHIM_NEN,
  VIEN_ALPHA,
  VIEN_ALPHA_BONG,
  VIEN_LECH,
  VienQuai,
} from "./vien-quai";

const scene = readFileSync(new URL("../../scenes/WorldScene.ts", import.meta.url), "utf8");

function dung(kind = "ho_au") {
  const tao = () => {
    const o: any = { visible: true, doiTexture: 0, rotation: 0 };
    const gan =
      (f: (...a: any[]) => void) =>
      (...a: any[]) => (f(...a), o);
    o.setTintFill = gan((c) => (o.mau = c));
    o.setAlpha = gan((a) => (o.alpha = a));
    o.setVisible = gan((v) => (o.visible = v));
    o.setTexture = gan((k, f) => ((o.frame = khung[`${k}/${f}`]), o.doiTexture++));
    o.setOrigin = gan((x, y) => ([o.originX, o.originY] = [x, y]));
    o.setPosition = gan((x, y) => ([o.x, o.y] = [x, y]));
    o.setScale = gan((x, y) => ([o.scaleX, o.scaleY] = [x, y]));
    o.setFlipX = gan((v) => (o.flipX = v));
    return o;
  };
  const khung: Record<string, object> = { "a/1": { name: "1" }, "a/2": { name: "2" } };
  const s: any = { texture: { key: "a" }, frame: khung["a/1"], x: 3, y: -4, rotation: 0.2 };
  Object.assign(s, { originX: 0.5, originY: 0.8, scaleX: 1.1, scaleY: 0.9, flipX: true });
  const list: any[] = [{ bong: true }, s, { thanhMau: true }];
  const root: any = {
    getIndex: (o: any) => list.indexOf(o),
    addAt: (os: any[], i: number) => list.splice(i, 0, ...os),
  };
  const canh: any = {
    add: {
      image: (_x: number, _y: number, k: string, f: string) =>
        Object.assign(tao(), { frame: khung[`${k}/${f}`] }),
    },
  };
  const v = new VienQuai(canh, root, s, kind);
  return { v, s, list, khung, ban: list.slice(1, list.indexOf(s)) };
}

describe("viền tối của quái cùng màu nền (#3919)", () => {
  it("chỉ gồm loài có thật, không phải trùm", () => {
    for (const id of QUAI_CHIM_NEN) {
      expect(MONSTER_BY_ID[id], id).toBeDefined();
      expect(MONSTER_BY_ID[id]!.boss, id).toBeFalsy();
    }
  });
  it("bốn bản sao nằm giữa bóng và sprite, chép đủ biến đổi của sprite", () => {
    const { v, s, list, ban } = dung();
    expect(list.indexOf(s)).toBe(5);
    v.sync(true);
    expect(ban.map((o) => [Math.round(o.x - s.x), Math.round(o.y - s.y)])).toEqual(VIEN_LECH);
    for (const o of ban)
      expect(o).toMatchObject({
        originX: 0.5,
        originY: 0.8,
        scaleX: 1.1,
        scaleY: 0.9,
        flipX: true,
        rotation: 0.2,
      });
  });
  it("loài có bóng vẽ sẵn: bỏ bản lệch xuống và nhạt hơn, để bóng không thành mảng đen", () => {
    for (const k of CO_BONG_VE_SAN) expect(QUAI_CHIM_NEN.has(k), k).toBe(true);
    const { v, s, ban } = dung("xa_tram");
    v.sync(true);
    expect(ban).toHaveLength(3);
    expect(ban.some((o) => o.y > s.y)).toBe(false);
    expect(ban.every((o) => o.alpha === VIEN_ALPHA_BONG)).toBe(true);
    expect(dung().ban.every((o) => o.alpha === VIEN_ALPHA)).toBe(true);
  });
  it("chỉ đổi texture khi khung hình đổi", () => {
    const { v, s, khung, ban } = dung();
    v.sync(true);
    expect(ban[0].doiTexture).toBe(0);
    s.frame = khung["a/2"];
    v.sync(true);
    v.sync(true);
    expect(ban.every((o) => o.frame === s.frame && o.doiTexture === 1)).toBe(true);
  });
  it("tắt thì ẩn cả bốn, bật lại thì hiện", () => {
    const { v, ban } = dung();
    v.sync(false);
    expect(ban.some((o) => o.visible)).toBe(false);
    v.sync(true);
    expect(ban.every((o) => o.visible)).toBe(true);
  });
  it("canh nối mã: bật theo cờ bóng (bậc Thấp không có), tắt lúc gục", () => {
    expect(scene).toContain("e.vien?.sync(!!e.shadowOn);");
    expect(scene).toContain("e.vien?.sync(false);");
  });
});
