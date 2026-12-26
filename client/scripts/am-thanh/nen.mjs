/* global console, process */
/**
 * Nén âm thanh vào `client/public/packs/{nhac,moi-truong,tieng}/` và ghi danh mục `client/src/am-thanh/tep.json` (đường dẫn, mã băm, độ dài; số đo ở `tep-do.json`).
 * Chạy: `node client/scripts/am-thanh/nen.mjs [id ...]` (không id = tất cả của Vạn Kiếp). Cần `ffmpeg` / `ffprobe` trong PATH. Bảng nguồn ở `NGUON` bên dưới.
 * Nhạc AI: `node client/scripts/am-thanh/nen.mjs --ai NH-11 ...`: chọn bản gốc tốt nhất (`cat-nhac.mjs`), chỉ nhận khi đạt `DAT`, ghi nguồn vào `docs/audio/nguon/<mã>.json` rồi nén.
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
import { GOC, xepHang } from "./cat-nhac.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const PACKS = path.join(REPO, "client/public/packs");
const TEP = path.join(REPO, "client/src/am-thanh/tep.json");
/** Số đo chỉ cho test và tài liệu, không vào gói client */
const QUAI = path.join(REPO, "client/src/am-thanh/tieng-quai.json");
const SO_DO = path.join(REPO, "client/src/am-thanh/tep-do.json");
const VKTT = path.join(os.homedir(), "TT/van-kiep-tu-tien-clone/site/audio");

export const LUFS_DICH = -20;
export const DINH_NHAC_DB = -1.5;
export const DINH_TIENG_DB = -3;

/** id -> { src, out (dưới `packs/`), loai, ss, t, kbps } */
const NGUON = {
  town: { src: "bgm/town.mp3", out: "nhac/vktt/town.mp3", loai: "nhac", kbps: 96 },
  wild: { src: "bgm/wild.mp3", out: "nhac/vktt/wild.mp3", loai: "nhac", t: 200, kbps: 80 },
  night: {
    src: "amb/night.mp3",
    out: "moi-truong/vktt/night.mp3",
    loai: "moi-truong",
    lufs: -27,
    kbps: 80,
  },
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

/** Mã nhạc AI -> id. `map_<bản đồ>` là nhạc ngoài trấn của bản đồ đó (`chon-nhac.ts`). */
const AI = {
  "NH-10": "title",
  "NH-11": "town_lac_ha",
  "NH-12": "map_lac_ha",
  "NH-13": "map_hac_phong",
  "NH-14": "map_am_suong",
  "NH-15": "map_han_van",
  "NH-16": "map_lang_hoang",
  "NH-17": "map_uy_van",
  "NH-18": "map_trieu_khu",
  "NH-19": "map_u_hon_dien",
  "NH-20": "map_kiem_trach",
  "NH-21": "map_thien_mon_ha",
  "NH-22": "map_ho_lam_hai",
  "NH-23": "map_ma_xa_hoang",
  "NH-24": "map_u_hung_linh",
  "NH-25": "map_liet_ho_hoang",
  "NH-26": "map_linh_vien_son",
  "NH-27": "sect",
  "NH-28": "tower",
  "NH-29": "dungeon",
  "NH-30": "duel",
  "NH-31": "boss",
  "NH-32": "boss_late",
  "NH-33": "limbo",
  "NH-34": "tribulation",
  "NH-35": "town_hac_phong",
  "NH-36": "town_am_suong",
  "NH-37": "town_han_van",
  "NH-38": "town_lang_hoang",
  "NH-39": "town_uy_van",
  "NH-40": "town_trieu_khu",
  "NH-41": "town_u_hon_dien",
  "NH-42": "town_kiem_trach",
  "NH-43": "town_thien_mon_ha",
  "NH-44": "town_ho_lam_hai",
  "NH-45": "town_ma_xa_hoang",
  "NH-46": "town_u_hung_linh",
  "NH-47": "town_liet_ho_hoang",
  "NH-48": "town_linh_vien_son",
};
const NGUON_AI = path.join(REPO, "docs/audio/nguon");
/** Ngưỡng nhận một bản AI: điểm chọn, tổng số giây tụt sâu */
export const DAT = { chon: 0.9, hut: 0.6 };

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
export function doTo(file, cut = [], loc = "") {
  const err = ff([...cut, "-i", file, "-af", `${loc}ebur128=peak=true`, "-f", "null", "-"]);
  const tail = err.slice(err.lastIndexOf("Summary:"));
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(tail)?.[1]);
  const dinh = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(tail)?.[1]);
  return { lufs, dinh };
}

function nen(id) {
  const n = NGUON[id];
  const src = path.resolve(VKTT, n.src);
  const out = path.join(PACKS, n.out);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const cut = [...(n.ss ? ["-ss", String(n.ss)] : []), ...(n.t ? ["-t", String(n.t)] : [])];
  // nhạc AI có rung dưới 40 Hz và lệch DC
  const loc = n.loc ? `${n.loc},` : "";
  const m = doTo(src, cut, loc);
  const gain =
    n.loai === "tieng"
      ? DINH_TIENG_DB - m.dinh
      : Math.min((n.lufs ?? LUFS_DICH) - m.lufs, DINH_NHAC_DB - m.dinh);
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
    `${loc}volume=${gain.toFixed(2)}dB`,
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

/** Chọn bản gốc cho một mã, ghi nguồn; null nếu chưa bản nào đạt. */
function chonAi(ma) {
  const r = xepHang(ma).find((x) => x.chon >= DAT.chon && x.hut <= DAT.hut);
  if (!r) return null;
  const goc = JSON.parse(fs.readFileSync(path.join(GOC, r.tep.replace(/flac$/, "json")), "utf8"));
  const so = (x) => Number(x.toFixed(2));
  const cat = { tu_giay: so(r.ss), dai_giay: so(r.t), o_nhip: r.oNhip, diem: so(r.chon) };
  fs.mkdirSync(NGUON_AI, { recursive: true });
  fs.writeFileSync(
    path.join(NGUON_AI, `${ma}.json`),
    JSON.stringify({ ma, id: AI[ma], ...goc, cat }, null, 2) + "\n",
  );
  NGUON[AI[ma]] = {
    src: path.join(GOC, r.tep),
    out: `nhac/ai/${AI[ma]}.mp3`,
    loai: "nhac",
    ss: cat.tu_giay,
    t: cat.dai_giay,
    kbps: 96,
    loc: "highpass=f=40",
  };
  return AI[ma];
}

const doc = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let ids = process.argv.slice(2);
  if (ids[0] === "--ai") {
    ids = (ids.length > 1 ? ids.slice(1) : Object.keys(AI)).flatMap((ma) => {
      const id = chonAi(ma);
      if (!id) console.log(`${ma}: chưa có bản đạt`);
      return id ?? [];
    });
  } else if (!ids.length) ids = Object.keys(NGUON);
  const tep = doc(TEP); // { nhac, tieng }: mã và hệ số âm lượng (`ma`, `gain`) giữ nguyên, bản AI mới thì tự điền
  const sodo = doc(SO_DO);
  for (const id of ids) {
    if (!NGUON[id]) throw new Error(`không có nguồn '${id}'`);
    const { path: p, v, dur, ...rest } = nen(id);
    sodo[id] = rest;
    if (NGUON[id].loai === "moi-truong") {
      // lớp môi trường nằm ở bảng của `tieng-quai.json`
      const q = doc(QUAI);
      Object.assign(q.mt[id], { path: p, v, dur });
      fs.writeFileSync(QUAI, JSON.stringify(q, null, 2) + "\n");
      console.log(id, JSON.stringify({ ...q.mt[id], ...rest }));
      continue;
    }
    const bang = tep[NGUON[id].loai];
    const ma = Object.keys(AI).find((k) => AI[k] === id);
    bang[id] = { ma, gain: 0.8, ...bang[id], path: p, v, dur };
    if (!bang[id].ma) throw new Error(`'${id}' chưa có mã: thêm dòng vào tep.json trước`);
    console.log(id, JSON.stringify({ ...bang[id], ...rest }));
  }
  fs.writeFileSync(TEP, JSON.stringify(tep, null, 2) + "\n");
  fs.writeFileSync(SO_DO, JSON.stringify(sodo, null, 2) + "\n");
}
