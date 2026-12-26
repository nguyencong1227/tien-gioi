/* global console, process */
/**
 * Chọn bản và điểm cắt cho nhạc AI (QUYET_DINH_M3 mục 111.5, tự duyệt bằng số đo).
 * Chạy: `node client/scripts/am-thanh/cat-nhac.mjs NH-11 [NH-10 ...]`: đọc mọi `<mã>-<seed>.flac` ở `/mnt/data/am-thanh/goc/nhac`, in số đo từng seed, bản tốt nhất đứng đầu.
 *
 * Client lặp bằng cách nối chéo `LOOP_FADE_S` giây cuối với đầu bài (`loop-player.ts`), nên đoạn [cuối - 3 giây, cuối] phải khớp đoạn [đầu, đầu + 3 giây]:
 * độ dài trừ 3 giây là số NGUYÊN ô nhịp, và âm sắc + độ to hai đoạn giống nhau nhất.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const GOC = "/mnt/data/am-thanh/goc/nhac";
const FADE = 3;
const RATE = 11025;
const N = 1024;
const HOP = 256;
const DT = HOP / RATE;

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(a * k);
        const s = Math.sin(a * k);
        const p = i + k + len / 2;
        const x = re[p] * c - im[p] * s;
        const y = re[p] * s + im[p] * c;
        re[p] = re[i + k] - x;
        im[p] = im[i + k] - y;
        re[i + k] += x;
        im[i + k] += y;
      }
  }
}

/** Mỗi khung: 12 bậc nốt (chroma, chuẩn hoá) và độ to (dB) */
export function phanTich(pcm) {
  const khung = [];
  for (let s = 0; s + N <= pcm.length; s += HOP) {
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    let e = 0;
    for (let i = 0; i < N; i++) {
      const x = pcm[s + i];
      e += x * x;
      re[i] = x * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    }
    fft(re, im);
    const c = new Array(12).fill(0);
    for (let k = 10; k < N / 2; k++) {
      const hz = (k * RATE) / N;
      if (hz > 2500) break;
      c[((Math.round(12 * Math.log2(hz / 440)) % 12) + 12) % 12] += Math.hypot(re[k], im[k]);
    }
    const m = Math.hypot(...c) || 1;
    khung.push({ c: c.map((x) => x / m), db: 10 * Math.log10(e / N + 1e-9) });
  }
  return khung;
}

const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];

/** Bài ngắn nhất chấp nhận (giây): né khúc ngắt quãng mà không lặp quá dày */
const NGAN_NHAT = 45;

/** Tìm đoạn [ss, ss + t] nối vòng tốt nhất: đầu / cuối khớp nhau, ít khoảng tụt (kể cả khoảng lặng) và càng dài càng tốt. */
export function timVong(khung, bpm, nhip = 4) {
  // độ to trung bình 1 giây: bỏ đầu / đuôi nhỏ hơn mức giữa 9 dB
  const w = Math.round(1 / DT);
  const env = khung.map((_, i) => {
    const s = khung.slice(Math.max(0, i - (w >> 1)), i + (w >> 1) + 1);
    return s.reduce((a, k) => a + k.db, 0) / s.length;
  });
  const muc = median(env);
  let a = env.findIndex((x) => x > muc - 9);
  let b = env.length - 1;
  while (b > a && env[b] < muc - 9) b--;
  const bar = (nhip * 60) / bpm;
  const f = Math.round(FADE / DT);
  // số khung tụt sâu, cộng dồn: hỏi nhanh một đoạn bất kỳ có bao nhiêu
  const tut = [0];
  for (const x of env) tut.push(tut[tut.length - 1] + (x < muc - 12 ? 1 : 0));
  let best = null;
  const max = Math.floor(((b - a) * DT - FADE) / bar);
  const min = Math.ceil((NGAN_NHAT - FADE) / bar);
  const buoc = Math.max(2, Math.round(bar / 8 / DT));
  for (let s = a; s < b; s += buoc) {
    for (let n = min; n <= max; n++) {
      const e = s + Math.round((n * bar) / DT);
      if (e + f > b) break;
      const hut = (tut[e + f] - tut[s]) * DT;
      let sim = 0;
      let lech = 0;
      for (let i = 0; i < f; i += 6) {
        const p = khung[s + i];
        const q = khung[e + i];
        for (let k = 0; k < 12; k++) sim += p.c[k] * q.c[k];
        lech += Math.abs(p.db - q.db);
      }
      const dem = Math.ceil(f / 6);
      const khop = sim / dem - 0.02 * (lech / dem);
      const diem = khop + 0.2 * (n / max) - 0.1 * hut;
      if (!best || diem > best.diem)
        best = { diem, khop, hut, i: s, j: e + f, ss: s * DT, t: (e - s) * DT + FADE, oNhip: n };
    }
  }
  if (!best) return null;
  const trong = env.slice(best.i, best.j).sort((x, y) => x - y);
  const { diem, khop, hut, ss, t, oNhip } = best;
  // `bien`: chênh độ to giữa chỗ to và chỗ nhỏ của đoạn chọn (dB, 10%..90%)
  return {
    diem,
    khop,
    hut,
    ss,
    t,
    oNhip,
    muc,
    doi: doDoi(khung, best.i, best.j),
    bien: trong[Math.floor(trong.length * 0.9)] - trong[Math.floor(trong.length * 0.1)],
  };
}

export function docPcm(file) {
  const r = spawnSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      file,
      "-af",
      "highpass=f=40",
      "-ac",
      "1",
      "-ar",
      String(RATE),
      "-f",
      "f32le",
      "-",
    ],
    { maxBuffer: 1 << 28 },
  );
  if (r.status !== 0) throw new Error(`ffmpeg lỗi: ${r.stderr}`);
  return new Float32Array(
    r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length),
  );
}

/** Giai điệu thay đổi nhiều ít: 1 - độ giống trung bình giữa các nốt (chroma) của từng nửa giây trong đoạn. Tiếng rền đứng yên gần 0. */
export function doDoi(khung, i, j) {
  const w = Math.round(0.5 / DT);
  const v = [];
  for (let s = i; s + w <= j; s += w) {
    const c = new Array(12).fill(0);
    for (let k = s; k < s + w; k++) for (let n = 0; n < 12; n++) c[n] += khung[k].c[n];
    const m = Math.hypot(...c) || 1;
    v.push(c.map((x) => x / m));
  }
  let tong = 0;
  let dem = 0;
  for (let a = 0; a < v.length; a++)
    for (let b = a + 1; b < v.length; b++, dem++)
      for (let n = 0; n < 12; n++) tong += v[a][n] * v[b][n];
  return dem ? 1 - tong / dem : 0;
}

const doTB = (cut, file, loc) => {
  const r = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-nostats",
      ...cut,
      "-i",
      file,
      "-af",
      `${loc}volumedetect`,
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" },
  );
  return Number(/mean_volume: (\S+)/.exec(r.stderr)?.[1]);
};

/**
 * Hai lỗi mà bước tìm vòng (chỉ nghe tới 5,5 kHz) không thấy:
 * `rit`: dải trên 10 kHz so với cả bài (dB; nhạc cụ thật khoảng -20 trở xuống, gần 0 là tạp âm rít);
 * `vo`: số mẫu bị xén đỉnh mỗi giây (hai mẫu liền cùng kênh nằm sát trần).
 */
export function chatLuong(file, ss, t) {
  const cut = ["-ss", String(ss), "-t", String(t)];
  const rit = doTB(cut, file, "highpass=f=10000,highpass=f=10000,") - doTB(cut, file, "");
  const r = spawnSync(
    "ffmpeg",
    ["-v", "error", ...cut, "-i", file, "-ac", "2", "-ar", "48000", "-f", "s16le", "-"],
    { maxBuffer: 1 << 28 },
  );
  const x = new Int16Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 1);
  let n = 0;
  for (let i = 2; i < x.length; i++) if (Math.abs(x[i]) >= 32700 && x[i] === x[i - 2]) n++;
  return { rit, vo: n / t };
}

export function xepHang(ma) {
  return fs
    .readdirSync(GOC)
    .filter((f) => new RegExp(`^${ma}-\\d+\\.flac$`).test(f))
    .flatMap((f) => {
      const src = JSON.parse(fs.readFileSync(path.join(GOC, f.replace(/flac$/, "json")), "utf8"));
      const v = timVong(phanTich(docPcm(path.join(GOC, f))), src.bpm, Number(src.nhip));
      // gần như im lặng / quá ngắn: bỏ
      if (!v || v.muc < -50) return [];
      const q = chatLuong(path.join(GOC, f), v.ss, v.t);
      const chon =
        v.diem -
        0.02 * Math.max(0, v.bien - 8) -
        0.001 * q.vo -
        0.1 * Math.max(0, q.rit + 16) -
        // tiếng rền đứng yên khớp vòng hoàn hảo nhưng không phải nhạc
        3 * Math.max(0, 0.15 - v.doi);
      return [{ ma, seed: src.seed, tep: f, ...v, ...q, chon }];
    })
    .sort((x, y) => y.chon - x.chon);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  for (const ma of process.argv.slice(2))
    for (const r of xepHang(ma))
      console.log(
        `${r.tep} chọn ${r.chon.toFixed(3)} khớp ${r.khop.toFixed(3)} từ ${r.ss.toFixed(2)} dài ${r.t.toFixed(2)} (${r.oNhip} ô nhịp) tụt ${r.hut.toFixed(1)} s, biên ${r.bien.toFixed(1)} dB, rít ${r.rit.toFixed(0)} dB, vỡ ${r.vo.toFixed(0)}/s, đổi ${r.doi.toFixed(2)}`,
      );
