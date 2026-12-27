/**
 * Dựng tiếng chiêu từ một dòng công thức (mục 111.3: mỗi chiêu một tiếng riêng, tổng hợp bằng code). Lớp THUẦN: ra mảng mẫu, không Web Audio, nên test đo được.
 *
 * Một công thức là nhiều LỚP cách nhau dấu cách, mỗi lớp: `<nhạc cụ><f0>[>f1][@trễ][~dài][*to][:x][/lần+cách^tỉ lệ]`
 *   - tần số Hz (trượt theo hàm mũ f0 -> f1), thời gian ms, độ to theo %; mặc định f1 = f0, @0, ~300, *50;
 *   - `/n+g^r`: lặp n lần, mỗi lần trễ thêm g ms và nhân tần số với r (vd `m1800~250/8+60^1.06` = tám tiếng kiếm cao dần).
 * Nhạc cụ: s t q w = sin / tam giác / vuông / răng cưa; g = dây gảy; b = chuông; m = kim loại ngân; d = trống; n = nhiễu thông thấp; h = nhiễu dải hẹp (gió);
 *   k = nổ lách tách (`:x` = số tiếng mỗi giây); v = giọng ma (`:x` = độ rung %); z = gầm FM (`:x` = độ gắt); c = hợp xướng nền.
 */
export const RATE = 32000;
export const MAX_LAYERS = 40;

export interface Layer {
  inst: string;
  f0: number;
  f1: number;
  at: number;
  dur: number;
  vol: number;
  x: number;
}

const RE =
  /^([stqwgbmdnhkvzc])([\d.]+)(?:>([\d.]+))?(?:@(\d+))?(?:~(\d+))?(?:\*(\d+))?(?::([\d.]+))?(?:\/(\d+)\+(\d+)(?:\^([\d.]+))?)?$/;

/** Đọc công thức; sai cú pháp thì ném lỗi (test đọc mọi dòng của bảng). */
export function parseRecipe(src: string): Layer[] {
  const out: Layer[] = [];
  for (const tok of src.trim().split(/\s+/)) {
    const m = RE.exec(tok);
    if (!m) throw new Error(`Công thức tiếng sai: "${tok}"`);
    const f0 = Number(m[2]);
    const f1 = m[3] ? Number(m[3]) : f0;
    const n = m[8] ? Number(m[8]) : 1;
    const ratio = m[10] ? Number(m[10]) : 1;
    for (let i = 0; i < n; i++) {
      const k = ratio ** i;
      out.push({
        inst: m[1]!,
        f0: f0 * k,
        f1: f1 * k,
        at: (Number(m[4] ?? 0) + i * Number(m[9] ?? 0)) / 1000,
        dur: Number(m[5] ?? 300) / 1000,
        vol: Number(m[6] ?? 50) / 100,
        x: m[7] ? Number(m[7]) : 0,
      });
    }
  }
  if (out.length > MAX_LAYERS) throw new Error(`Công thức quá ${MAX_LAYERS} lớp`);
  return out;
}

/** Bộ sinh số giả ngẫu nhiên có hạt giống: cùng một chiêu luôn ra đúng một tiếng */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

const TAU = Math.PI * 2;
/** Họa âm của chuông / kim loại: [tỉ lệ tần số, độ to, tốc độ tắt] */
const BELL = [
  [0.5, 0.35, 0.8],
  [1, 0.6, 1],
  [1.19, 0.3, 1.3],
  [2, 0.3, 1.8],
  [2.74, 0.22, 2.6],
  [5.4, 0.1, 5],
] as const;
const METAL = [
  [1, 0.4, 1],
  [1.47, 0.35, 1.2],
  [2.09, 0.3, 1.6],
  [2.56, 0.25, 2],
  [3.39, 0.15, 3],
] as const;

/** Số mẫu tính trong một bước: một lớp dài tính liền một mạch mất tới 25 ms trên máy bàn, điện thoại thì khựng thấy rõ. */
export const CHUNK = 1024;

/** Trộn MỘT lớp vào `buf`, nghỉ sau mỗi `CHUNK` mẫu. */
function* mix(buf: Float32Array, l: Layer, seed: number): Generator<undefined, void> {
  const start = Math.floor(l.at * RATE);
  const n = Math.min(buf.length - start, Math.floor(l.dur * RATE));
  if (n <= 0) return;
  const rand = rng(seed);
  const slide = (l.f1 / l.f0) ** (1 / n);
  const release = Math.min(n, Math.floor(0.012 * RATE));
  let f = l.f0;
  let ph = 0;
  let ph2 = 0;
  // trạng thái bộ lọc
  let lo = 0;
  let band = 0;
  let lo2 = 0;
  let band2 = 0;
  // dây gảy
  const string =
    l.inst === "g" ? new Float32Array(Math.max(2, Math.round(RATE / l.f0))) : undefined;
  if (string) for (let i = 0; i < string.length; i++) string[i] = rand() * 2 - 1;
  let click = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const u = i / n;
    ph += (TAU * f) / RATE;
    let v = 0;
    let env = Math.min(1, t / 0.004) * (1 - u) ** 2;
    switch (l.inst) {
      case "s":
        v = Math.sin(ph);
        break;
      case "t":
        v = (2 / Math.PI) * Math.asin(Math.sin(ph)) * 1.2;
        break;
      case "q":
        v = Math.tanh(Math.sin(ph) * 4) * 0.6;
        break;
      case "w":
        // răng cưa cộng họa âm: không vỡ tiếng ở nốt cao
        for (let k = 1; k <= 7 && f * k < RATE / 2.2; k++) v += Math.sin(ph * k) / k;
        v *= 0.55;
        break;
      case "g": {
        const j = i % string!.length;
        const next = string![(j + 1) % string!.length]!;
        v = string![j]!;
        string![j] = (v + next) * 0.4985;
        env = 1 - u;
        break;
      }
      case "b":
        for (const [r, a, d] of BELL)
          if (f * r < RATE / 2.2) v += a * Math.sin(ph * r) * Math.exp(-4.2 * d * u);
        env = Math.min(1, t / 0.003);
        break;
      case "m":
        for (const [r, a, d] of METAL)
          if (f * r < RATE / 2.2) v += a * Math.sin(ph * r) * Math.exp(-4.6 * d * u);
        env = Math.min(1, t / 0.001);
        break;
      case "d":
        ph2 += (TAU * f * (1 + 2.2 * Math.exp(-t * 38))) / RATE;
        v = Math.sin(ph2) + (rand() * 2 - 1) * 0.5 * Math.exp(-t * 220);
        env = Math.min(1, t / 0.002) * Math.exp(-4.5 * u);
        break;
      case "n":
      case "h": {
        // bộ lọc chạy hai bước mỗi mẫu để còn đúng tới ~9 kHz
        const g = Math.min(0.9, (Math.PI * f) / RATE);
        const q = l.inst === "h" ? 0.28 : 1.1;
        const x = (rand() * 2 - 1) * 0.9;
        for (let k = 0; k < 2; k++) {
          band += g * (x - lo - q * band);
          lo += g * band;
        }
        v = l.inst === "h" ? band * 0.9 : lo * 1.4;
        env = Math.min(1, u / 0.25) * (1 - u) ** 1.4;
        break;
      }
      case "k": {
        if (rand() < (l.x || 40) / RATE) click = (rand() < 0.5 ? -1 : 1) * (0.4 + rand() * 0.6);
        const g = Math.min(0.9, (Math.PI * f) / RATE);
        for (let k = 0; k < 2; k++) {
          band += g * (click * 6 - lo - 0.35 * band);
          lo += g * band;
        }
        click *= 0.72;
        v = band * 0.8;
        env = (1 - u) ** 1.2;
        break;
      }
      case "v": {
        ph2 += (TAU * 5.5) / RATE;
        ph += ((TAU * f) / RATE) * ((l.x || 3) / 100) * Math.sin(ph2);
        let src = 0;
        for (let k = 1; k <= 9; k++) src += Math.sin(ph * k) / k;
        src += (rand() * 2 - 1) * 0.25;
        // hai khuôn âm "u" -> "a"
        const g1 = (TAU * (380 + 420 * u)) / RATE;
        const g2 = (TAU * (900 + 500 * u)) / RATE;
        band += g1 * (src - lo - 0.18 * band);
        lo += g1 * band;
        band2 += g2 * (src - lo2 - 0.18 * band2);
        lo2 += g2 * band2;
        v = band * 0.28 + band2 * 0.2;
        env = Math.min(1, u / 0.2) * Math.min(1, (1 - u) / 0.4);
        break;
      }
      case "z":
        ph2 += (TAU * f * 0.503) / RATE;
        v = Math.tanh(1.6 * Math.sin(ph + (l.x || 3) * (1 - 0.5 * u) * Math.sin(ph2)));
        env = Math.min(1, u / 0.12) * (1 - u) ** 1.2;
        break;
      case "c":
        for (const [r, a] of [
          [1, 0.4],
          [1.006, 0.35],
          [0.994, 0.35],
          [2.003, 0.18],
          [1.5, 0.14],
        ] as const)
          v += a * Math.sin(ph * r);
        env = Math.min(1, u / 0.35) * Math.min(1, (1 - u) / 0.45);
        break;
    }
    if (i > n - release) env *= (n - i) / release;
    buf[start + i]! += v * env * l.vol;
    f *= slide;
    if (i % CHUNK === CHUNK - 1) yield undefined;
  }
}

/** Vang: bốn đường trễ hồi tiếp + hai đường tán; `wet` 0..1. Nghỉ sau mỗi đường. */
function* reverb(buf: Float32Array, wet: number): Generator<undefined, void> {
  if (wet <= 0) return;
  const out = new Float32Array(buf.length);
  for (const ms of [29.7, 37.1, 41.1, 43.7]) {
    const line = new Float32Array(Math.floor((ms / 1000) * RATE));
    let damp = 0;
    for (let i = 0, j = 0; i < buf.length; i++) {
      const y = line[j]!;
      damp += 0.45 * (y - damp);
      line[j] = buf[i]! + damp * 0.86;
      out[i]! += y * 0.25;
      if (++j === line.length) j = 0;
    }
    yield undefined;
  }
  for (const ms of [5, 1.7]) {
    const line = new Float32Array(Math.floor((ms / 1000) * RATE));
    for (let i = 0, j = 0; i < out.length; i++) {
      const y = line[j]!;
      const x = out[i]! + y * 0.6;
      line[j] = x;
      out[i] = y - 0.6 * x;
      if (++j === line.length) j = 0;
    }
    yield undefined;
  }
  for (let i = 0; i < buf.length; i++) buf[i]! += out[i]! * wet;
}

/** Độ hoành tráng theo cảnh giới học của chiêu (0..9): đuôi vang dài hơn, vang dày hơn, to hơn một chút. */
export const grandeur = (realm: number) => {
  const r = Math.max(0, Math.min(9, Number.isFinite(realm) ? realm : 0));
  return {
    tail: r < 2 ? 0.05 : 0.12 * (r - 1),
    wet: r < 2 ? 0 : 0.08 + 0.045 * (r - 2),
    rms: 0.1 + 0.006 * r,
  };
};

export const PEAK = 0.8;

/**
 * Dựng từng bước: mỗi lần `next()` tính không quá `CHUNK` mẫu của một lớp hoặc một lượt vang, để điện thoại không khựng khung hình khi dựng tiếng dài; bước cuối trả mảng mẫu.
 * Bỏ rung dưới 35 Hz và lệch DC, chuẩn độ to theo cảnh giới, nén mềm để đỉnh không quá `PEAK`.
 */
export function* renderSteps(src: string, realm: number): Generator<undefined, Float32Array> {
  const layers = parseRecipe(src);
  const g = grandeur(realm);
  const len = Math.max(...layers.map((l) => l.at + l.dur)) + g.tail;
  const buf = new Float32Array(Math.ceil(len * RATE));
  for (const [i, l] of layers.entries()) {
    yield* mix(buf, l, 7919 * (i + 1) + Math.round(l.f0));
    yield undefined;
  }
  yield* reverb(buf, g.wet);
  const a = Math.exp((-TAU * 35) / RATE);
  let px = 0;
  let py = 0;
  let sum = 0;
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i]!;
    py = a * (py + x - px);
    px = x;
    buf[i] = py;
    sum += py * py;
  }
  yield undefined;
  // độ to tính trên đoạn có tiếng (bỏ đuôi vang), kẻo tiếng dài bị đẩy to lên
  const rms = Math.sqrt(sum / Math.max(1, buf.length - g.tail * RATE));
  const k = g.rms / Math.max(1e-6, rms) / PEAK;
  const fade = Math.floor(0.03 * RATE);
  // nén mềm: gai của tiếng sét / băng nứt bị ép lại thay vì kéo cả tiếng nhỏ xuống
  for (let i = 0; i < buf.length; i++)
    buf[i] = PEAK * Math.tanh(buf[i]! * k) * Math.min(1, (buf.length - 1 - i) / fade);
  return buf;
}

export function render(src: string, realm: number): Float32Array {
  const it = renderSteps(src, realm);
  for (;;) {
    const r = it.next();
    if (r.done) return r.value;
  }
}
