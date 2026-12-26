/* global console, process */
/**
 * Nén âm thanh vào `client/public/packs/{nhac,moi-truong,tieng}/` và ghi danh mục `client/src/am-thanh/tep.json` (mã băm, dung lượng, độ dài, độ to).
 * Chạy: `node client/scripts/am-thanh/nen.mjs [id ...]` (không id = tất cả). Cần `ffmpeg` / `ffprobe` trong PATH. Bảng nguồn ở `NGUON` bên dưới.
 *
 * - Nhạc: đưa về -20 LUFS bằng MỘT hệ số (không nén động), đỉnh thật giữ <= -1,5 dBTP, cắt bằng `ss` / `t`, MP3 vì là định dạng chắc chắn giải mã được ở mọi Chrome Android và Safari iOS.
 *   Vòng lặp do client nối chéo (`loop-player.ts`) nên không cần tệp cắt khít.
 * - Tiếng ngắn: đưa ĐỈNH về -3 dBFS (LUFS không đo được tiếng dưới 0,4 giây); độ to từng tiếng chỉnh ở `danh-muc.ts`.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PACKS = path.join(REPO, "client/public/packs");
const TEP = path.join(REPO, "client/src/am-thanh/tep.json");
const VKTT = path.join(os.homedir(), "TT/van-kiep-tu-tien-clone/site/audio");

export const LUFS_DICH = -20;
export const DINH_NHAC_DB = -1.5;
export const DINH_TIENG_DB = -3;

/** id -> { src, out (dưới `packs/`), loai, ss, t, kbps } */
const NGUON = {
  town: { src: "bgm/town.mp3", out: "nhac/vktt/town.mp3", loai: "nhac", kbps: 96 },
  combat: { src: "bgm/combat.mp3", out: "nhac/vktt/combat.mp3", loai: "nhac", t: 188, kbps: 80 },
  sect: { src: "bgm/sect.mp3", out: "nhac/vktt/sect.mp3", loai: "nhac", t: 178, kbps: 80 },
  wild: { src: "bgm/wild.mp3", out: "nhac/vktt/wild.mp3", loai: "nhac", t: 200, kbps: 80 },
  abyss: {
    src: "bgm/abyss.mp3",
    out: "nhac/vktt/abyss.mp3",
    loai: "nhac",
    ss: 0.93,
    t: 200,
    kbps: 80,
  },
  night: { src: "amb/night.mp3", out: "moi-truong/vktt/night.mp3", loai: "moi-truong", kbps: 80 },
  breakthrough: { src: "sfx/breakthrough.mp3", out: "tieng/vktt/breakthrough.mp3", loai: "tieng" },
  teleport: { src: "sfx/teleport.mp3", out: "tieng/vktt/teleport.mp3", loai: "tieng" },
  win: { src: "sfx/combat-win.mp3", out: "tieng/vktt/combat-win.mp3", loai: "tieng" },
  lose: { src: "sfx/combat-lose.mp3", out: "tieng/vktt/combat-lose.mp3", loai: "tieng" },
  shield: { src: "sfx/combat-shield.mp3", out: "tieng/vktt/combat-shield.mp3", loai: "tieng" },
  control: { src: "sfx/combat-control.mp3", out: "tieng/vktt/combat-control.mp3", loai: "tieng" },
  heal: { src: "sfx/combat-heal.mp3", out: "tieng/vktt/combat-heal.mp3", loai: "tieng" },
  kill: { src: "sfx/combat-kill.wav", out: "tieng/vktt/combat-kill.mp3", loai: "tieng" },
  equip: { src: "sfx/equip.wav", out: "tieng/vktt/equip.mp3", loai: "tieng" },
  // 11 mili giây: để WAV (MP3 thêm ~50 ms đệm đầu tệp, dài hơn cả tiếng)
  click: { src: "sfx/click.wav", out: "tieng/vktt/click.wav", loai: "tieng" },
};

const ff = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-nostats", "-y", ...args], {
    encoding: "utf8",
    maxBuffer: 1 << 26,
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`ffmpeg lỗi: ${r.stderr.slice(-600)}`);
  return r.stderr;
};

/** Đo độ to tích hợp (LUFS) và đỉnh thật (dBTP) của một đoạn. */
export function doTo(file, cut = []) {
  const err = ff([...cut, "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const tail = err.slice(err.lastIndexOf("Summary:"));
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(tail)?.[1]);
  const dinh = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(tail)?.[1]);
  return { lufs, dinh };
}

function nen(id) {
  const n = NGUON[id];
  const src = path.join(VKTT, n.src);
  const out = path.join(PACKS, n.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const cut = [...(n.ss ? ["-ss", String(n.ss)] : []), ...(n.t ? ["-t", String(n.t)] : [])];
  const m = doTo(src, cut);
  const gain =
    n.loai === "tieng"
      ? DINH_TIENG_DB - m.dinh
      : Math.min(LUFS_DICH - m.lufs, DINH_NHAC_DB - m.dinh);
  const codec = out.endsWith(".wav")
    ? ["-c:a", "pcm_s16le", "-ac", "1"]
    : n.loai === "tieng"
      ? ["-c:a", "libmp3lame", "-b:a", "64k", "-ac", "1", "-ar", "44100"]
      : ["-c:a", "libmp3lame", "-b:a", `${n.kbps}k`, "-joint_stereo", "1", "-ar", "44100"];
  // `-bitexact` + bỏ siêu dữ liệu: cùng đầu vào thì cùng byte (mã băm ổn định)
  ff([
    ...cut,
    "-i",
    src,
    "-map",
    "0:a:0",
    "-map_metadata",
    "-1",
    "-af",
    `volume=${gain.toFixed(2)}dB`,
    ...codec,
    "-fflags",
    "+bitexact",
    "-flags:a",
    "+bitexact",
    out,
  ]);
  const buf = fs.readFileSync(out);
  const dur = Number(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out],
      { encoding: "utf8" },
    ),
  );
  const sau = doTo(out);
  return {
    path: n.out,
    v: crypto.createHash("sha256").update(buf).digest("hex").slice(0, 12),
    bytes: buf.length,
    dur: Number(dur.toFixed(2)),
    // dưới 0,4 giây thì bộ đo trả -70: không có nghĩa
    ...(sau.lufs > -69 ? { lufs: sau.lufs } : {}),
    dinh: sau.dinh,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(NGUON);
  const tep = fs.existsSync(TEP) ? JSON.parse(fs.readFileSync(TEP, "utf8")) : {};
  for (const id of ids) {
    if (!NGUON[id]) throw new Error(`không có nguồn '${id}'`);
    tep[id] = nen(id);
    console.log(id, JSON.stringify(tep[id]));
  }
  fs.writeFileSync(TEP, JSON.stringify(tep, null, 2) + "\n");
}
