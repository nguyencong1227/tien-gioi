// Hệ thống âm thanh (mục 111): nhạc nền + lớp môi trường dạng tệp theo bản đồ / tình huống (`am-thanh/`), tiếng dạng tệp, và tiếng tổng hợp bằng Web Audio.
// Tệp tải dần sau khi vào game, thiếu tệp thì lùi về bản tổng hợp. Tuân thủ chính sách autoplay của trình duyệt và lưu trạng thái tắt tiếng vào localStorage.

import type { SkillDef } from "@tien-gioi/shared";
import {
  MUSIC,
  SAMPLES,
  type AudioFile,
  type FileId,
  type MusicId,
  type SampleId,
} from "./am-thanh/danh-muc";
import { COMBAT_HOLD_MS, isCombat, pickMusic, type AudioScene } from "./am-thanh/chon-nhac";
import { LoopPlayer, type LoopEnv } from "./am-thanh/loop-player";
import { VoiceCap } from "./am-thanh/chong-don";
import { CastVoices, loadCastLib } from "./am-thanh/tieng-chieu";
import { WorldSounds, loadWorldData, type MonEvent } from "./am-thanh/tieng-quai";
import {
  SFX_MAX_S,
  SFX_MIN_GAP_S,
  boltSfx,
  bossSfx,
  castSfx,
  statusSfx,
  type SfxRecipe,
} from "./sfx-recipes";

/** Vừa vào thế giới thì chờ chừng này (ms) mới tải nhạc / tiếng: nhường mạng yếu cho hình bản đồ; trong lúc chờ nghe nhạc tổng hợp. */
const START_DELAY_MS = 4000;

const MUTE_KEY = "tg_muted";
const BGM_VOL_KEY = "tg_bgm_vol";
const SFX_VOL_KEY = "tg_sfx_vol";

// Ngũ cung cổ phong (C4 D4 E4 G4 A4 C5 D5 E5 G5 A5)
const TOWN_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
// Ngũ cung trầm huyền bí ngoài hoang dã (A3 C4 D4 E4 G4 A4 C5)
const WILD_NOTES = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

const TOWN_MELODY = [0, 2, 4, 5, 4, 2, 1, 2, 3, 5, 6, 4, 3, 1, 0, -1];
const WILD_MELODY = [0, 3, 2, 4, 1, 3, 0, -1, 2, 5, 4, 3, 1, 2, 0, -1];

const saveData = (): boolean =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/** Hai bàn `<audio>` của một lớp (nhạc / môi trường) nối vào `out`. */
function loopEnv(ctx: AudioContext, out: AudioNode): LoopEnv {
  return {
    makeDeck() {
      const el = new Audio();
      const g = ctx.createGain();
      g.gain.value = 0;
      ctx.createMediaElementSource(el).connect(g);
      g.connect(out);
      return {
        el,
        fade(v, s) {
          const now = ctx.currentTime;
          g.gain.cancelScheduledValues(now);
          g.gain.setValueAtTime(s > 0 ? g.gain.value : v, now);
          if (s > 0) g.gain.linearRampToValueAtTime(v, now + s);
        },
      };
    },
    async load(url) {
      const r = await fetch(url);
      // máy chủ trả `index.html` cho đường dẫn lạ: không coi là nhạc
      if (!r.ok || r.headers.get("content-type")?.includes("text/html"))
        throw new Error(`HTTP ${r.status}`);
      return URL.createObjectURL(await r.blob());
    },
    unload: (u) => URL.revokeObjectURL(u),
    now: () => ctx.currentTime,
  };
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmBus: GainNode | null = null;
  private townGain: GainNode | null = null;
  private wildGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private unlocked = false;
  private muted = false;
  private bgmVolume = 0.7;
  private sfxVolume = 0.8;
  private duckGain: GainNode | null = null;
  private duckUntil = 0;
  private music: LoopPlayer | null = null;
  private amb: LoopPlayer | null = null;
  private scene: AudioScene | null = null;
  private forced: AudioFile | null = null;
  private combatUntil = 0;
  private combatTrack: MusicId | null = null;
  /** Mốc tính `START_DELAY_MS`: lúc âm thanh mở ở màn đăng nhập, rồi lúc vào thế giới */
  private enteredAt = 0;
  private joining = false;
  private paused = false;
  private synthZone = "";
  private buffers = new Map<FileId, AudioBuffer>();
  private samplesAsked: Promise<void> | null = null;
  private voices = new VoiceCap();
  private castVoices = new CastVoices<AudioBuffer>({
    load: loadCastLib,
    toBuffer: (pcm) => {
      const b = this.ctx!.createBuffer(1, pcm.length, 32000); // `RATE` của `dung-tieng.ts` (chunk nạp sau)
      b.getChannelData(0).set(pcm);
      return b;
    },
    later: (fn, ms) => void setTimeout(fn, ms),
    now: () => performance.now(),
  });
  /** Tiếng quái / trùm / nghề, lớp môi trường */
  world = new WorldSounds<AudioBuffer>(
    loadWorldData,
    (u) => this.fetchBuffer(u),
    () => performance.now(),
  );
  private stepIdx = 0;
  private bgmTimer: number | null = null;
  private lastBlipAt = 0;
  private lastWarnAt = -1;
  private lastHitAt = -1;
  /** Lần phát gần nhất (giây theo đồng hồ Web Audio) của từng loại tiếng chiến đấu M7 ("cast" của mình / "cast-other" của người khác / "bolt" / "status"): chống dồn (`SFX_MIN_GAP_S`) */
  private lastSfxAt: Record<string, number> = {};
  /** Đệm nhiễu trắng dùng chung cho các công thức có nhiễu (dựng lười một lần) */
  private noiseBuf: AudioBuffer | null = null;
  private listeners: Array<(muted: boolean) => void> = [];

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === "1";
      const bv = Number(localStorage.getItem(BGM_VOL_KEY));
      if (Number.isFinite(bv) && localStorage.getItem(BGM_VOL_KEY) !== null) {
        this.bgmVolume = Math.max(0, Math.min(1, bv));
      }
      const sv = Number(localStorage.getItem(SFX_VOL_KEY));
      if (Number.isFinite(sv) && localStorage.getItem(SFX_VOL_KEY) !== null) {
        this.sfxVolume = Math.max(0, Math.min(1, sv));
      }
    } catch {
      this.muted = false;
    }
    this.installUnlockHandlers();
  }

  private installUnlockHandlers() {
    if (typeof window === "undefined") return;
    const unlock = () => {
      this.ensureContext();
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      this.music?.unlock();
      this.amb?.unlock();
      if (this.ctx && this.ctx.state === "running") {
        this.unlocked = true;
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
        window.removeEventListener("touchstart", unlock);
        window.removeEventListener("touchend", unlock);
      }
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("touchend", unlock, { passive: true }); // Safari iOS chỉ coi `touchend` là cử chỉ được phép phát tiếng
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      this.ctx = ctx;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      // Chặn đỉnh: nhiều tiếng chồng nhau không vỡ
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;
      this.masterGain.connect(limiter);
      limiter.connect(ctx.destination);

      this.bgmBus = ctx.createGain();
      this.bgmBus.gain.value = this.bgmVolume;
      this.bgmBus.connect(this.masterGain);
      this.duckGain = ctx.createGain();
      this.duckGain.connect(this.bgmBus);
      this.music = new LoopPlayer(loopEnv(ctx, this.duckGain));
      this.amb = new LoopPlayer(loopEnv(ctx, this.duckGain));

      this.townGain = ctx.createGain();
      this.townGain.gain.value = 0;
      this.townGain.connect(this.duckGain);

      this.wildGain = ctx.createGain();
      this.wildGain.gain.value = 0;
      this.wildGain.connect(this.duckGain);

      this.sfxGain = ctx.createGain();
      this.sfxGain.gain.value = 0.55 * this.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      this.startBgmLoop();
      return ctx;
    } catch {
      return null;
    }
  }

  private ready(): boolean {
    if (this.muted) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    this.unlocked = ctx.state === "running";
    return this.unlocked;
  }

  private startBgmLoop() {
    if (this.bgmTimer !== null || typeof window === "undefined") return;
    this.bgmTimer = window.setInterval(() => {
      this.refreshMusic();
      if (!this.ctx || this.ctx.state !== "running" || this.muted) return;
      this.tickBgm();
    }, 460);
  }

  private tickBgm() {
    const ctx = this.ctx;
    if (!ctx || !this.townGain || !this.wildGain) return;
    const now = ctx.currentTime;
    const idx = this.stepIdx++ % 16;

    // Giai điệu đàn cổ tranh / tiêu trong Lạc Hà Trấn
    const tNoteIdx = TOWN_MELODY[idx];
    if (tNoteIdx >= 0 && this.townGain.gain.value > 0.01) {
      const freq = TOWN_NOTES[tNoteIdx % TOWN_NOTES.length];
      this.playPluck(freq, now, 0.85, "triangle", this.townGain, 0.35);
      if (idx % 4 === 0) {
        this.playPluck(freq * 0.5, now, 1.4, "sine", this.townGain, 0.22);
      }
    }

    // Giai điệu hoang dã u trầm ngoài Vân Mộng Sơn
    const wNoteIdx = WILD_MELODY[idx];
    if (wNoteIdx >= 0 && this.wildGain.gain.value > 0.01) {
      const freq = WILD_NOTES[wNoteIdx % WILD_NOTES.length];
      this.playPluck(freq, now, 0.45, "sine", this.wildGain, 0.32);
      if (idx % 4 === 0) {
        this.playPluck(110, now, 1.2, "triangle", this.wildGain, 0.25);
      }
    }
  }

  private playPluck(
    freq: number,
    startTime: number,
    dur: number,
    type: OscillatorType,
    dest: AudioNode,
    peak = 0.3,
  ) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peak, startTime + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  /** Cảnh chơi báo bản đồ + tình huống (~7 lần / giây): đổi bản đồ thì có tiếng dịch chuyển, nhạc và lớp môi trường tự chọn lại. */
  setScene(s: AudioScene) {
    const travelled = this.scene !== null && this.scene.mapId !== s.mapId;
    if (!this.scene) this.enteredAt = performance.now();
    this.scene = s;
    if (isCombat(s)) {
      this.combatUntil = performance.now() + COMBAT_HOLD_MS;
      this.combatTrack = pickMusic(s);
    } else if (travelled || s.limbo) this.combatUntil = 0;
    if (travelled) this.sample("teleport");
    this.refreshMusic();
  }

  /** Đang vào thế giới: nhường mạng, không bắt đầu tải nhạc màn đăng nhập (đang phát rồi thì phát tiếp). */
  setJoining(on: boolean) {
    this.joining = on;
    this.enteredAt = 0;
  }

  /** Mã bản nhạc đang phát (trang nghe thử, kiểm thử); null = im / nhạc tổng hợp */
  playingCode(): string | null {
    return this.music?.current()?.code ?? null;
  }

  /** Trang nghe thử `?nghe=1`: ép phát một bản (null = theo cảnh) */
  preview(t: AudioFile | null) {
    this.forced = t;
    this.ensureContext();
    this.refreshMusic();
  }

  /** Tắt tiếng / âm lượng 0 / tiết kiệm dữ liệu thì KHÔNG tải tệp nào (mục 111.6). */
  private refreshMusic() {
    if (!this.music || !this.amb || this.ctx?.state !== "running" || this.paused) return;
    const on = !this.muted && this.bgmVolume > 0 && (this.forced !== null || !saveData());
    this.enteredAt ||= performance.now();
    const early = performance.now() - this.enteredAt < START_DELAY_MS;
    const s = early ? null : this.scene;
    const title =
      !s && (this.music.current()?.id === "title" || !(early || this.joining || this.scene));
    const want = !on
      ? null
      : (this.forced ??
        (s
          ? MUSIC[pickMusic(s, performance.now() < this.combatUntil ? this.combatTrack : null)]
          : title
            ? MUSIC.title
            : null));
    const amb = on && !this.forced && s ? this.world.amb(s) : null;
    this.music.setTrack(want);
    this.amb.setTrack(amb);
    this.music.hold(this.muted);
    this.amb.hold(this.muted);
    this.music.tick();
    this.amb.tick();
    // Nhạc tổng hợp (`tickBgm`) chỉ còn cho lúc không có tệp: màn đăng nhập, tiết kiệm dữ liệu, tải lỗi
    const synth = on || saveData() ? !want || this.music.failed(want) : false;
    const zone = !synth ? "" : s && !s.inTown ? "wild" : "town";
    if (zone !== this.synthZone) {
      this.synthZone = zone;
      const now = this.ctx.currentTime;
      this.townGain?.gain.setTargetAtTime(zone === "town" ? 0.22 : 0, now, 0.4);
      this.wildGain?.gain.setTargetAtTime(zone === "wild" ? 0.22 : 0, now, 0.4);
    }
    if (s && !this.muted) {
      this.world.load();
      if (this.sfxVolume > 0) void this.loadSamples();
    }
  }

  private loadSamples(): Promise<void> {
    return (this.samplesAsked ??= this.fetchSamples());
  }

  private async fetchSamples() {
    for (const f of Object.values(SAMPLES)) {
      try {
        this.buffers.set(f.id, await this.fetchBuffer(f.url));
      } catch {
        // thiếu tệp nào thì tiếng đó dùng bản tổng hợp
      }
    }
  }

  private async fetchBuffer(url: string): Promise<AudioBuffer> {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return this.ctx!.decodeAudioData(await r.arrayBuffer());
  }

  /** Quái vào tầm nhìn: tải sẵn tiếng của loài. */
  prepareMon(kind: string, boss = false) {
    if (!this.muted && this.sfxVolume > 0 && this.ctx)
      for (const e of ["danh", "guc", ...(boss ? (["gam"] as const) : [])] as const)
        this.world.mon(kind, e);
  }

  /** Quái ra đòn / gục, trùm gầm; `far` 0..1 theo khoảng cách. Trả false khi chưa có tiếng. */
  mon(kind: unknown, ev: MonEvent, far = 1): boolean {
    if (typeof kind !== "string" || !this.ready()) return false;
    const h = this.world.mon(kind, ev);
    if (!h) return false;
    const now = this.ctx!.currentTime;
    // bầy quái cùng cắn: mỗi loại sự kiện tối đa ~7 tiếng / giây
    if (now - (this.lastSfxAt[ev] ?? -1) < 0.14) return true;
    const minor = ev !== "gam";
    if (!this.voices.take(now, h.buf.duration / h.rate, minor)) return true;
    this.lastSfxAt[ev] = now;
    if (!minor) this.duck(1.5, 0.5);
    this.playBuffer(h.buf, far * (minor ? 0.5 : 0.9), h.rate);
    return true;
  }

  /** Một tiếng trong `tieng-quai.json` theo id (tiếng nghề...); false khi chưa tải xong. */
  playWorld(id: string): boolean {
    const b = this.ready() && this.world.get(id);
    if (!b) return false;
    this.playBuffer(b, 0.8);
    return true;
  }

  /** Trang nghe thử: tải các tiếng nếu chưa có rồi phát. */
  async playFile(id: SampleId) {
    this.ensureContext();
    await this.loadSamples();
    this.sample(id);
  }

  /** Phát một tiếng dạng tệp; trả false khi chưa tải / không phát được để nơi gọi dùng tiếng tổng hợp. */
  sample(id: SampleId, volume = 1): boolean {
    const buf = this.buffers.get(id);
    if (!buf || !this.ready() || !this.ctx || !this.sfxGain) return false;
    if (!this.voices.take(this.ctx.currentTime, buf.duration)) return true;
    this.playBuffer(buf, SAMPLES[id].gain * volume);
    return true;
  }

  private playBuffer(buf: AudioBuffer, volume: number, rate = 1) {
    const src = this.ctx!.createBufferSource();
    const g = this.ctx!.createGain();
    src.buffer = buf;
    src.playbackRate.value = rate;
    g.gain.value = volume;
    src.connect(g);
    g.connect(this.sfxGain!);
    src.start();
  }

  /** Hạ nhạc nền còn `to` trong `s` giây rồi trả lại: tiếng lớn (trùm, đột phá) không bị nhạc che. */
  private duck(s: number, to = 0.35) {
    if (!this.ctx || !this.duckGain) return;
    const now = this.ctx.currentTime;
    const g = this.duckGain.gain;
    this.duckUntil = Math.max(this.duckUntil, now + s);
    g.cancelScheduledValues(now);
    g.setTargetAtTime(to, now, 0.06);
    g.setTargetAtTime(1, this.duckUntil, 0.5);
  }

  /** Trùm gục */
  bossDown() {
    if (this.sample("kill")) this.duck(0.8);
  }

  duelEnd(won: boolean) {
    this.duck(1.5);
    if (this.sample(won ? "win" : "lose")) return;
    if (won) this.questDone();
    else this.hit();
  }

  click() {
    this.sample("click");
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(m: boolean) {
    this.muted = m;
    try {
      localStorage.setItem(MUTE_KEY, m ? "1" : "0");
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(m ? 0 : 0.75, now);
    }
    this.refreshMusic();
    for (const fn of this.listeners) fn(this.muted);
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) this.pickup();
    return this.muted;
  }

  onChange(fn: (muted: boolean) => void) {
    this.listeners.push(fn);
  }

  getBgmVolume(): number {
    return this.bgmVolume;
  }

  setBgmVolume(v: number) {
    this.bgmVolume = Math.max(0, Math.min(1, v));
    try {
      localStorage.setItem(BGM_VOL_KEY, this.bgmVolume.toFixed(2));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
    if (this.ctx && this.bgmBus) {
      this.bgmBus.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
    }
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  setSfxVolume(v: number) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    try {
      localStorage.setItem(SFX_VOL_KEY, this.sfxVolume.toFixed(2));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setValueAtTime(0.55 * this.sfxVolume, this.ctx.currentTime);
    }
  }

  // ---------------- Hiệu ứng âm thanh (SFX) ----------------

  /** Tiếng búa nện đe sắt khi rèn trang bị */
  forge() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playPluck(320, now, 0.12, "triangle", this.sfxGain, 0.35);
    this.playPluck(640, now + 0.04, 0.28, "sine", this.sfxGain, 0.32);
    this.playPluck(960, now + 0.1, 0.42, "sine", this.sfxGain, 0.38);
  }

  /** Tiếng mặc / tháo trang bị */
  equip() {
    if (this.sample("equip")) return;
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playPluck(440, now, 0.14, "triangle", this.sfxGain, 0.28);
    this.playPluck(659.25, now + 0.05, 0.22, "sine", this.sfxGain, 0.3);
  }

  /** Tiếng vung kiếm chém */
  slash() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Tiếng phóng kiếm khí */
  sword() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.24);
    g.gain.setValueAtTime(0.36, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  /** Tiếng trúng đòn (bạo kích có thêm âm kim khí cao) */
  hit(crit = false) {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    if (!crit && now - this.lastHitAt < 0.04) return; // đòn quét trúng cả bầy: một tiếng là đủ
    if (!this.voices.take(now, 0.14, !crit)) return;
    this.lastHitAt = now;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = crit ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(crit ? 310 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.11);
    g.gain.setValueAtTime(crit ? 0.38 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /**
   * Tiếng báo "bạn đang đứng trong vùng báo trước đòn của quái" (M7.7, #508): hai nhịp ngắn hạ giọng (730 -> 520 Hz, sóng tam giác), đủ nổi giữa tiếng chém nhưng ngắn
   * (0,3 giây). Chống dồn: nhiều vùng cùng bao lấy mình trong 0,25 giây chỉ kêu một lần.
   */
  warn() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    if (this.lastWarnAt >= 0 && now - this.lastWarnAt < 0.25) return;
    this.lastWarnAt = now;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.13;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(730, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.11);
    }
  }

  /**
   * Phát một công thức âm tổng hợp (`sfx-recipes.ts`, #508 (a)): vài dao động trượt tần số + một đợt nhiễu lọc, mỗi cái có đường biên độ lên nhanh xuống mũ. `kind` gom
   * chống dồn (hai tiếng cùng loại cách nhau < `SFX_MIN_GAP_S` thì bỏ tiếng sau); `volume` 0..1 nhân thêm (tiếng của người khác nhỏ hơn của mình).
   */
  private playSfx(r: SfxRecipe, kind: string, volume: number) {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const last = this.lastSfxAt[kind];
    if (last !== undefined && now - last < SFX_MIN_GAP_S) return;
    if (!this.voices.take(now, SFX_MAX_S, kind === "cast-other" || kind === "bolt")) return;
    this.lastSfxAt[kind] = now;
    const vol = Math.max(0, Math.min(1, volume));
    for (const q of r.partials) {
      const t = now + q.at;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = q.wave;
      osc.frequency.setValueAtTime(q.f0, t);
      osc.frequency.exponentialRampToValueAtTime(q.f1, t + q.dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, q.vol * vol),
        t + Math.min(0.012, q.dur / 3),
      );
      g.gain.exponentialRampToValueAtTime(0.0001, t + q.dur);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + q.dur + 0.02);
    }
    if (r.noise) {
      if (!this.noiseBuf) {
        const len = Math.floor(ctx.sampleRate * 0.6);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noiseBuf = buf;
      }
      const t = now + r.noise.at;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(r.noise.lp, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, r.noise.vol * vol),
        t + Math.min(0.012, r.noise.dur / 3),
      );
      g.gain.exponentialRampToValueAtTime(0.0001, t + r.noise.dur);
      src.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
      src.stop(t + r.noise.dur + 0.02);
    }
  }

  /**
   * Tiếng RIÊNG của chiêu (`am-thanh/tieng-chieu.json`), chưa dựng xong thì dùng tiếng chung theo hệ + hình (`castSfx`); `mine` = chiêu của chính mình (to), người khác trong tầm nhìn nhỏ hơn và nhỏ dần theo khoảng cách (`far` 0..1).
   * Chiêu từ Hóa Thần trở lên của mình thì nhạc nền lùi xuống.
   */
  cast(def: Pick<SkillDef, "id" | "element" | "shape" | "reqRealm">, mine: boolean, far = 1) {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    // khoá chống dồn TÁCH: một người khác ra chiêu trong 50 ms TRƯỚC chiêu của mình không được làm mất tiếng của mình (phản hồi cho chính hành động của mình là tiếng quan trọng nhất; A, review #699)
    const kind = mine ? "cast" : "cast-other";
    const volume = mine ? 1 : 0.4 * far;
    const buf = this.castVoices.get(def.id, def.reqRealm);
    if (!buf) return this.playSfx(castSfx(def.element, def.shape), kind, volume);
    const now = this.ctx.currentTime;
    const last = this.lastSfxAt[kind];
    if (last !== undefined && now - last < SFX_MIN_GAP_S) return;
    if (!this.voices.take(now, buf.duration, !mine)) return;
    this.lastSfxAt[kind] = now;
    this.playBuffer(buf, volume);
    if (mine && def.reqRealm >= 5) this.duck(buf.duration * 0.6, 0.45);
  }

  /** Trang nghe thử: chờ dựng xong (tối đa 3 giây) rồi phát. */
  async previewCast(def: Parameters<SoundEngine["cast"]>[0]) {
    this.ensureContext();
    for (let i = 0; i < 60 && !this.castVoices.get(def.id, def.reqRealm); i++)
      await new Promise((r) => setTimeout(r, 50));
    this.cast(def, true);
  }

  /** Dựng sẵn tiếng các chiêu mình đã học, để lần dùng đầu đã đúng tiếng. */
  prepareCasts(defs: ReadonlyArray<Pick<SkillDef, "id" | "reqRealm">>) {
    if (this.muted || this.sfxVolume <= 0 || !this.ctx) return;
    for (const d of defs) this.castVoices.want(d.id, d.reqRealm);
  }

  /** Tiếng đạn tầm xa của quái bắn ra (`boltSfx`, hệ của đạn nếu có). */
  bolt(element?: unknown, volume = 1) {
    this.playSfx(boltSfx(element), "bolt", 0.8 * volume);
  }

  /**
   * Tiếng của TRÙM (`bossSfx`): `kind` = gồng / đòn rơi / đổi giai đoạn / cuồng nộ, sắc theo `element` của chiêu. Chống dồn riêng từng loại (`playSfx`); loại lạ thì im.
   * `volume` 0..1 nhân thêm (trùm ở rìa tầm nhìn nhỏ hơn).
   */
  boss(kind: unknown, element?: unknown, volume = 1) {
    const r = bossSfx(kind, element);
    if (!r) return;
    this.playSfx(r, `boss-${String(kind)}`, volume);
    if (kind === "phase" || kind === "enrage") this.duck(1.2);
    else if (kind === "strike") this.duck(0.35, 0.6);
  }

  /** Tiếng khi MÌNH dính một trạng thái mới (`statusSfx`); loại lạ thì im. */
  status(kind: unknown, harmful: boolean) {
    if (kind === "stun" && this.sample("control")) return;
    if (kind === "shield" && this.sample("shield")) return;
    if (kind === "regen" && this.sample("heal")) return;
    const r = statusSfx(kind, harmful);
    if (r) this.playSfx(r, "status", 0.9);
  }

  /** Tiếng nhặt linh vật / đan dược */
  pickup() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playPluck(587.33, now, 0.18, "sine", this.sfxGain, 0.3);
    this.playPluck(880.0, now + 0.06, 0.26, "sine", this.sfxGain, 0.34);
  }

  /** Tiếng lên tầng hoặc đột phá cảnh giới */
  levelup(major: boolean) {
    if (major) {
      this.duck(5, 0.2);
      if (this.sample("breakthrough")) return;
    }
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const notes = major ? [261.63, 329.63, 392.0, 523.25, 659.25] : [329.63, 392.0, 523.25];
    notes.forEach((f, i) => {
      this.playPluck(f, now + i * 0.08, major ? 0.65 : 0.38, "triangle", this.sfxGain!, 0.36);
    });
  }

  /** Tiếng đột phá thất bại */
  breakfail() {
    if (this.playWorld("lo_no")) return;
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playPluck(180, now, 0.35, "sawtooth", this.sfxGain, 0.28);
    this.playPluck(130, now + 0.14, 0.45, "sawtooth", this.sfxGain, 0.3);
  }

  /** Tiếng mở hộp thoại / hoàn thành nhiệm vụ */
  questDone() {
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [392.0, 440.0, 523.25, 659.25].forEach((f, i) => {
      this.playPluck(f, now + i * 0.07, 0.4, "sine", this.sfxGain!, 0.32);
    });
  }

  /** Tiếng gõ chữ nhẹ khi chạy chữ hộp thoại */
  typeBlip() {
    const t = performance.now();
    if (t - this.lastBlipAt < 55) return;
    this.lastBlipAt = t;
    if (!this.ready() || !this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.playPluck(480, now, 0.04, "sine", this.sfxGain, 0.08);
  }

  /** Tạm dừng AudioContext khi ứng dụng xuống nền (M4.2b). */
  suspend() {
    this.paused = true;
    this.music?.hold(true);
    this.amb?.hold(true);
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
  }

  /** Phục hồi AudioContext khi ứng dụng quay lại tiền cảnh (M4.2b). */
  resume() {
    this.paused = false;
    if (this.ctx && this.ctx.state === "suspended" && this.unlocked) {
      void this.ctx.resume();
    }
  }
}

export const sound = new SoundEngine();
