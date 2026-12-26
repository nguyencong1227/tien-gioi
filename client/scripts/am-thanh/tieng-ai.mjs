/* global console, process */
/**
 * Chọn + nén tiếng AI (Stable Audio 3 SFX) theo bảng `docs/audio/TIENG_AI.md`: `node client/scripts/am-thanh/tieng-ai.mjs [mã...]`.
 * Tiếng ngắn: chọn seed gọn và rõ nhất, cắt lặng đầu / đuôi, mờ đuôi, cùng độ to, mono 64 kbps. Môi trường: chọn seed đều nhất (không có tiếng nổi bật lặp đi lặp lại mỗi vòng), stereo 64 kbps.
 * Ghi `packs/{tieng,moi-truong}/ai/<tệp>.mp3`, `tieng-quai.json` (mã, tên, băm), `tep-do.json` (số đo), `docs/audio/nguon/<mã>.json`, bảng ở `DANH_MUC.md` và `CREDITS.md`.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const GOC = "/mnt/data/am-thanh/goc/tieng";
const RATE = 22050;
const LUFS_TIENG = -17;
const LUFS_NEN = -27;
const W = Math.round(RATE * 0.02); // khung 20 ms
const p = (x) => path.join(REPO, x);
const BANG = p("client/src/am-thanh/tieng-quai.json");
const SO_DO = p("client/src/am-thanh/tep-do.json");

const ff = (args) => {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostdin", "-nostats", "-y", ...args], {
    maxBuffer: 1 << 28,
  });
  if (r.status !== 0) throw new Error(`ffmpeg lỗi: ${String(r.stderr).slice(-500)}`);
  return r;
};
const trungVi = (a) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;

/** Độ to (dB) từng khung 20 ms, bỏ rung dưới 50 Hz */
function duongTo(file) {
  const raw = ff([
    "-i",
    file,
    "-af",
    "highpass=f=50",
    "-ac",
    "1",
    "-ar",
    `${RATE}`,
    "-f",
    "f32le",
    "-",
  ]).stdout;
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  const db = [];
  for (let i = 0; i + W <= x.length; i += W) {
    let e = 0;
    for (let k = 0; k < W; k++) e += x[i + k] ** 2;
    db.push(10 * Math.log10(e / W + 1e-10));
  }
  return db;
}

/** Tiếng ngắn: đoạn từ lúc bật tiếng tới khi tụt hẳn; điểm cao = bật nhanh, nổi hẳn trên nền, độ dài vừa. */
export function chamTieng(db, dai) {
  const max = Math.max(...db);
  if (max < -45) return null;
  const a = db.findIndex((x) => x > max - 26);
  let b = db.length - 1;
  while (b > a && db[b] < max - 32) b--;
  const giay = (b - a + 1) * 0.02;
  const bat = (db.findIndex((x) => x > max - 3) - a) * 0.02;
  const diem = 1 - 0.4 * bat - 0.5 * Math.max(0, 0.35 - giay) - 0.3 * Math.max(0, giay - dai * 0.8);
  return { diem, tu: Math.max(0, a * 0.02 - 0.01), giay: Math.min(giay + 0.05, dai) };
}

/** Môi trường: càng đều càng tốt (tiếng nổi bật sẽ bị nhận ra khi lặp mỗi nửa phút), không có khoảng lặng. */
export function chamNen(db) {
  const giay = [];
  for (let i = 0; i + 50 <= db.length; i += 50)
    giay.push(db.slice(i, i + 50).reduce((s, x) => s + x, 0) / 50);
  const giua = trungVi(giay);
  let a = giay.findIndex((x) => x > giua - 6);
  let b = giay.length - 1;
  while (b > a && giay[b] < giua - 6) b--;
  const v = giay.slice(a, b + 1);
  if (giua < -55 || v.length < 15) return null;
  const lech = v.reduce((s, x) => s + Math.abs(x - giua), 0) / v.length;
  const hut = v.filter((x) => x < giua - 12).length;
  return { diem: v.length / 30 - 0.08 * lech - 0.2 * hut, tu: a, giay: v.length };
}

const docBang = () =>
  fs
    .readFileSync(p("docs/audio/TIENG_AI.md"), "utf8")
    .split("\n")
    .flatMap((l) => {
      const m = /^\| ((?:AT|MT)-\d+) \| (\w+) \| (.*?) \| (\d+) \| (.*?) \|$/.exec(l);
      return m ? [{ ma: m[1], id: m[2], ten: m[3], dai: Number(m[4]), nen: m[1][0] === "M" }] : [];
    });

const doTo = (f, loc = "") => {
  const e = String(ff(["-i", f, "-af", `${loc}ebur128=peak=true`, "-f", "null", "-"]).stderr);
  const cuoi = e.slice(e.lastIndexOf("Summary:"));
  return {
    lufs: Number(/I:\s+(-?[\d.]+) LUFS/.exec(cuoi)?.[1]),
    dinh: Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(cuoi)?.[1]),
  };
};

function lam(t) {
  const seeds = fs.readdirSync(GOC).filter((f) => f.startsWith(`${t.ma}-`) && f.endsWith(".flac"));
  const xep = seeds
    .flatMap((f) => {
      const c = (t.nen ? chamNen : chamTieng)(duongTo(path.join(GOC, f)), t.dai);
      return c ? [{ f, ...c }] : [];
    })
    .sort((x, y) => y.diem - x.diem);
  if (!xep.length) return null;
  const { f, tu, giay, diem } = xep[0];
  const src = path.join(GOC, f);
  const rel = t.nen ? `moi-truong/ai/${t.id}.mp3` : `tieng/ai/${t.id}.mp3`;
  const out = p(`client/public/packs/${rel}`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const cat = `atrim=${tu.toFixed(2)}:${(tu + giay).toFixed(2)},asetpts=PTS-STARTPTS,highpass=f=${t.nen ? 40 : 50}`;
  const mo = Math.min(0.25, giay / 4);
  const dich = t.nen ? LUFS_NEN : LUFS_TIENG;
  // trộn về mono TRƯỚC khi chặn đỉnh; đệm lặng để đo được LUFS của tiếng dưới 0,4 giây (khoảng lặng bị bộ đo bỏ qua)
  const loc = (gain) =>
    [
      cat,
      `aformat=sample_rates=44100:channel_layouts=${t.nen ? "stereo" : "mono"}`,
      ...(t.nen
        ? []
        : ["afade=t=in:d=0.005", `afade=t=out:st=${(giay - mo).toFixed(2)}:d=${mo.toFixed(2)}`]),
      `volume=${gain.toFixed(2)}dB`,
      "alimiter=level=0:limit=0.63:attack=1:release=40",
    ].join(",");
  // bộ chặn đỉnh ăn bớt độ to nên phải chỉnh vài vòng; chặn quá 16 dB thì tiếng bẹp, chịu nhỏ hơn
  let gain = 0;
  const goc0 = doTo(src, `${loc(0)},apad=pad_dur=0.6,`);
  for (let k = 0, d = goc0; k < 4; k++) {
    gain = Math.min(gain + dich - d.lufs, 16 - 4 - goc0.dinh);
    d = doTo(src, `${loc(gain)},apad=pad_dur=0.6,`);
  }
  ff([
    "-i",
    src,
    "-map_metadata",
    "-1",
    "-af",
    loc(gain),
    "-c:a",
    "libmp3lame",
    "-b:a",
    "64k",
    "-fflags",
    "+bitexact",
    "-flags:a",
    "+bitexact",
    out,
  ]);
  const buf = fs.readFileSync(out);
  const sha = crypto.createHash("sha256").update(buf).digest("hex");
  const s = doTo(out, "apad=pad_dur=0.6,");
  const goc = JSON.parse(fs.readFileSync(src.replace(/flac$/, "json"), "utf8"));
  const so = (x) => Number(x.toFixed(2));
  fs.writeFileSync(
    p(`docs/audio/nguon/${t.ma}.json`),
    JSON.stringify(
      { ma: t.ma, id: t.id, ...goc, cat: { tu_giay: so(tu), dai_giay: so(giay), diem: so(diem) } },
      null,
      2,
    ) + "\n",
  );
  return {
    ...t,
    rel,
    v: sha.slice(0, 12),
    sha,
    dur: so(giay),
    bytes: buf.length,
    ...s,
    seed: goc.seed,
    diem,
  };
}

const doc = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const ghi = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 2) + "\n");

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const loc = process.argv.slice(2);
  const bang = docBang();
  const data = doc(BANG);
  const soDo = doc(SO_DO);
  for (const t of bang) {
    if (loc.length && !loc.includes(t.ma)) continue;
    const r = lam(t);
    if (!r) {
      console.log(`${t.ma} ${t.id}: chưa có bản đạt`);
      continue;
    }
    if (t.nen) data.mt[t.id] = { ma: t.ma, ten: t.ten, path: r.rel, v: r.v, dur: r.dur };
    else data.tep[t.id] = { ma: t.ma, ten: t.ten, v: r.v };
    soDo[t.id] = { bytes: r.bytes, lufs: r.lufs, dinh: r.dinh };
    console.log(
      `${t.ma} ${t.id} seed ${r.seed} điểm ${r.diem.toFixed(2)} ${r.dur} s ${(r.bytes / 1024).toFixed(0)} KB lufs ${r.lufs} đỉnh ${r.dinh}`,
    );
  }
  ghi(BANG, data);
  ghi(SO_DO, soDo);
  const co = bang.filter((t) => (t.nen ? data.mt : data.tep)[t.id]);
  // bảng trong tài liệu: thay phần nằm giữa hai dòng mốc
  const thay = (file, dong) => {
    const s = fs.readFileSync(p(file), "utf8");
    const [a, b] = ["<!-- tieng-ai:dau -->", "<!-- tieng-ai:cuoi -->"];
    const i = s.indexOf(a);
    const j = s.indexOf(b);
    if (i < 0 || j < i) throw new Error(`${file}: thiếu dòng mốc ${a}`);
    fs.writeFileSync(p(file), `${s.slice(0, i + a.length)}\n\n${dong.join("\n")}\n\n${s.slice(j)}`);
  };
  const tepCua = (t) => `client/public/packs/${t.nen ? "moi-truong" : "tieng"}/ai/${t.id}.mp3`;
  thay("docs/audio/DANH_MUC.md", [
    "| Mã | Tên | KB |",
    "|---|---|---|",
    ...co.map((t) => `| ${t.ma} | ${t.ten} | ${(soDo[t.id].bytes / 1024).toFixed(1)} |`),
  ]);
  thay("CREDITS.md", [
    "| Tệp | Mã | SHA-256 |",
    "|---|---|---|",
    ...co.map(
      (t) =>
        `| \`${tepCua(t)}\` | ${t.ma} ${t.ten} | \`${crypto
          .createHash("sha256")
          .update(fs.readFileSync(p(tepCua(t))))
          .digest("hex")}\` |`,
    ),
  ]);
}
