import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import config from "../vite.config";
import {
  NATIVE_STRIPPED_DIRS,
  isNativeBuild,
  removeNativeStrippedDirs,
  stripNativeMusic,
} from "./strip-native-music";

interface PluginLike {
  name?: string;
  configResolved?: (cfg: { root: string; build: { outDir: string } }) => void;
  closeBundle?: () => void;
}
type Alias = { find: RegExp; replacement: string };
type ConfigFn = (env: { mode: string; command: string }) => {
  plugins?: PluginLike[];
  resolve?: { alias?: Alias[] };
};
const configOf = (mode: string) => (config as unknown as ConfigFn)({ mode, command: "build" });

const tmpRoot = mkdtempSync(path.join(tmpdir(), "tg-strip-native-music-"));
afterAll(() => rmSync(tmpRoot, { recursive: true, force: true }));

function makeFakeDist(name: string): string {
  const dist = path.join(tmpRoot, name);
  mkdirSync(path.join(dist, "packs/nhac/ai"), { recursive: true });
  mkdirSync(path.join(dist, "packs/nhac/vktt"), { recursive: true });
  mkdirSync(path.join(dist, "packs/tieng/vktt"), { recursive: true });
  mkdirSync(path.join(dist, "packs/moi-truong/ai"), { recursive: true });
  writeFileSync(path.join(dist, "packs/nhac/ai/title.mp3"), "mp3-nhac");
  writeFileSync(path.join(dist, "packs/nhac/vktt/town.mp3"), "mp3-vktt");
  writeFileSync(path.join(dist, "packs/tieng/vktt/click.wav"), "wav-tieng");
  writeFileSync(path.join(dist, "packs/moi-truong/ai/cho.mp3"), "mp3-mt");
  return dist;
}

describe("strip-native-music (loại packs/nhac khỏi bản dựng APK, #3201)", () => {
  it("isNativeBuild nhận đúng chế độ native hoặc cờ VITE_NATIVE", () => {
    expect(isNativeBuild("native", undefined)).toBe(true);
    expect(isNativeBuild("production", "1")).toBe(true);
    expect(isNativeBuild("production", "true")).toBe(true);
    expect(isNativeBuild("production", undefined)).toBe(false);
    expect(isNativeBuild("production", "0")).toBe(false);
    expect(isNativeBuild("development", "")).toBe(false);
  });

  it("removeNativeStrippedDirs chỉ xoá packs/nhac, giữ nguyên packs/tieng và packs/moi-truong", () => {
    expect([...NATIVE_STRIPPED_DIRS]).toEqual(["packs/nhac"]);
    const dist = makeFakeDist("remove-only-nhac");
    const removed = removeNativeStrippedDirs(dist);
    expect(removed).toEqual(["packs/nhac"]);
    expect(existsSync(path.join(dist, "packs/nhac"))).toBe(false);
    expect(existsSync(path.join(dist, "packs/tieng/vktt/click.wav"))).toBe(true);
    expect(existsSync(path.join(dist, "packs/moi-truong/ai/cho.mp3"))).toBe(true);
    // Gọi lần hai không lỗi (idempotent)
    expect(removeNativeStrippedDirs(dist)).toEqual([]);
  });

  it("vite.config.ts ở chế độ native gắn plugin thật và xoá sạch packs/nhac khỏi outDir", () => {
    const dist = makeFakeDist("vite-native");
    const plugin = configOf("native").plugins?.find(
      (p) => p?.name === "tien-gioi:strip-native-music",
    );
    expect(plugin, "thiếu plugin strip-native-music trong vite.config.ts").toBeDefined();
    plugin!.configResolved?.({ root: tmpRoot, build: { outDir: "vite-native" } });
    plugin!.closeBundle?.();
    expect(existsSync(path.join(dist, "packs/nhac"))).toBe(false);
    expect(existsSync(path.join(dist, "packs/tieng/vktt/click.wav"))).toBe(true);
    expect(existsSync(path.join(dist, "packs/moi-truong/ai/cho.mp3"))).toBe(true);
  });

  it("vite.config.ts ở chế độ production (web) GIỮ NGUYÊN packs/nhac để máy chủ phục vụ", () => {
    const dist = makeFakeDist("vite-prod");
    const plugin = configOf("production").plugins?.find(
      (p) => p?.name === "tien-gioi:strip-native-music",
    );
    expect(plugin).toBeDefined();
    plugin!.configResolved?.({ root: tmpRoot, build: { outDir: "vite-prod" } });
    plugin!.closeBundle?.();
    expect(existsSync(path.join(dist, "packs/nhac/ai/title.mp3"))).toBe(true);
    expect(existsSync(path.join(dist, "packs/nhac/vktt/town.mp3"))).toBe(true);
  });

  it("vite.config.ts ở chế độ native (command=build) vẫn gắn alias Phaser/Colyseus ESM để build:native không gãy ở colyseusNoH3", () => {
    const alias = configOf("native").resolve?.alias ?? [];
    expect(alias.some((a) => a.find.test("colyseus.js"))).toBe(true);
    expect(alias.some((a) => a.find.test("phaser"))).toBe(true);
  });

  it("plugin trực tiếp: bật thì xoá, tắt thì giữ", () => {
    const offDist = makeFakeDist("direct-off");
    const off = stripNativeMusic(false) as unknown as PluginLike;
    off.configResolved?.({ root: tmpRoot, build: { outDir: "direct-off" } });
    off.closeBundle?.();
    expect(existsSync(path.join(offDist, "packs/nhac/ai/title.mp3"))).toBe(true);

    const onDist = makeFakeDist("direct-on");
    const on = stripNativeMusic(true) as unknown as PluginLike;
    on.configResolved?.({ root: tmpRoot, build: { outDir: "direct-on" } });
    on.closeBundle?.();
    expect(existsSync(path.join(onDist, "packs/nhac"))).toBe(false);
  });
});
