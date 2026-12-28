import { beforeEach, describe, expect, it } from "vitest";
import type { AudioFile } from "./danh-muc";
import { KEEP_FILES, LOOP_FADE_S, LoopPlayer, RETRY_S, SWITCH_FADE_S } from "./loop-player";

const track = (id: string, dur = 100) =>
  ({ id, code: id, label: id, gain: 0.8, url: `/${id}`, dur }) as unknown as AudioFile;

function setup() {
  const st = { now: 0, loads: [] as string[], unloaded: [] as string[], fail: false };
  const decks: Array<{
    el: {
      src: string;
      currentTime: number;
      duration: number;
      paused: boolean;
      play(): Promise<void>;
      pause(): void;
    };
    vol: number;
    fade(v: number, s: number): void;
  }> = [];
  const p = new LoopPlayer({
    makeDeck() {
      const el = {
        src: "",
        currentTime: 0,
        duration: 100,
        paused: true,
        async play() {
          el.paused = false;
        },
        pause() {
          el.paused = true;
        },
      };
      const d = { el, vol: 0, fade: (v: number) => void (d.vol = v) };
      decks.push(d);
      return d;
    },
    async load(url) {
      st.loads.push(url);
      if (st.fail) throw new Error("mạng");
      return `blob:${url}`;
    },
    unload: (u) => void st.unloaded.push(u),
    now: () => st.now,
  });
  const loud = () => decks.filter((d) => d.vol > 0 && !d.el.paused);
  return { st, decks, p, loud };
}
const settle = () => new Promise((r) => setTimeout(r));

describe("LoopPlayer", () => {
  let h: ReturnType<typeof setup>;
  beforeEach(() => void (h = setup()));

  it("đổi bản: chuyển chéo sang bàn kia rồi dừng bàn cũ", async () => {
    h.p.setTrack(track("a"));
    await settle();
    expect(h.loud().map((d) => d.el.src)).toEqual(["blob:/a"]);
    h.p.setTrack(track("b"));
    await settle();
    expect(h.loud().map((d) => d.el.src)).toEqual(["blob:/b"]);
    expect(h.decks.filter((d) => !d.el.paused)).toHaveLength(2); // bản cũ còn đang nhỏ dần
    h.st.now = SWITCH_FADE_S;
    h.p.tick();
    expect(h.decks.filter((d) => !d.el.paused)).toHaveLength(1);
  });

  it("gần hết bài thì bàn kia phát lại từ đầu (vòng lặp nối chéo), không tải lại", async () => {
    h.p.setTrack(track("a"));
    await settle();
    const first = h.loud()[0]!;
    first.el.currentTime = 100 - LOOP_FADE_S - 1;
    h.p.tick();
    expect(h.loud()[0]).toBe(first);
    first.el.currentTime = 100 - LOOP_FADE_S;
    h.p.tick();
    expect(h.loud()).toHaveLength(1);
    expect(h.loud()[0]).not.toBe(first);
    expect(h.loud()[0]!.el.currentTime).toBe(0);
    expect(h.st.loads).toEqual(["/a"]);
  });

  it("quay về bản cũ thì phát tiếp chỗ nghe dở", async () => {
    h.p.setTrack(track("a"));
    await settle();
    h.loud()[0]!.el.currentTime = 42;
    h.p.setTrack(track("b"));
    await settle();
    h.p.setTrack(track("a"));
    expect(h.loud()[0]!.el).toMatchObject({ src: "blob:/a", currentTime: 42 });
  });

  it("đổi ý trong lúc tải: bản về muộn không chen vào", async () => {
    h.p.setTrack(track("a"));
    h.p.setTrack(track("b"));
    await settle();
    expect(h.p.current()?.id).toBe("b");
    h.p.setTrack(null);
    await settle();
    expect(h.p.current()).toBeNull();
    expect(h.loud()).toHaveLength(0);
  });

  it("tải lỗi: báo failed, chờ RETRY_S mới thử lại", async () => {
    h.st.fail = true;
    const a = track("a");
    h.p.setTrack(a);
    await settle();
    expect(h.p.failed(a)).toBe(true);
    h.p.tick();
    await settle();
    expect(h.st.loads).toHaveLength(1);
    h.st.fail = false;
    h.st.now = RETRY_S;
    h.p.tick();
    await settle();
    expect(h.st.loads).toHaveLength(2);
    expect(h.p.current()?.id).toBe("a");
    expect(h.p.failed(a)).toBe(false);
  });

  it("đang phát bản cũ mà bản mới tải lỗi (mất mạng khi đổi bản đồ): dừng bản cũ để lùi về nhạc tổng hợp không chồng tiếng", async () => {
    const a = track("a");
    const b = track("b");
    h.p.setTrack(a);
    await settle();
    expect(h.p.current()?.id).toBe("a");
    expect(h.loud()).toHaveLength(1);

    h.st.fail = true;
    h.p.setTrack(b);
    await settle();
    expect(h.p.failed(b)).toBe(true);
    expect(h.p.current()).toBeNull();
    expect(h.loud()).toHaveLength(0);

    // Quay về bản a (còn trong bộ nhớ đệm) vẫn phát bình thường, sang lại bản b trong thời gian chờ thử lại cũng dừng a sạch
    h.p.setTrack(a);
    expect(h.p.current()?.id).toBe("a");
    expect(h.loud()).toHaveLength(1);
    h.p.setTrack(b);
    expect(h.p.current()).toBeNull();
    expect(h.loud()).toHaveLength(0);
  });

  it("hold: dừng mọi bàn, nhả ra thì phát tiếp", async () => {
    h.p.setTrack(track("a"));
    await settle();
    h.p.hold(true);
    expect(h.decks.every((d) => d.el.paused)).toBe(true);
    h.p.tick();
    expect(h.decks.every((d) => d.el.paused)).toBe(true);
    h.p.hold(false);
    expect(h.loud()).toHaveLength(1);
  });

  it("chỉ giữ KEEP_FILES tệp, không gỡ tệp đang phát", async () => {
    for (const id of ["a", "b", "c", "d", "e"]) {
      h.p.setTrack(track(id));
      await settle();
    }
    expect(h.st.unloaded).toHaveLength(5 - KEEP_FILES);
    expect(h.st.unloaded).not.toContain("blob:/e");
  });
});
