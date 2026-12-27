import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { LEARNABLE_SKILLS, SKILL_BY_ID } from "@tien-gioi/shared";
import table from "./tieng-chieu.json";
import { CHUNK, PEAK, RATE, parseRecipe, render, renderSteps } from "./dung-tieng";
import { CastVoices, KEEP } from "./tieng-chieu";

const T = table as Record<string, string>;
const ids = Object.keys(T);

/** Dấu vân của tiếng: năng lượng (log) theo 8 dải tần x 8 đoạn thời gian */
function print(b: Float32Array): number[] {
  const total = b.reduce((a, x) => a + x * x, 0);
  return [60, 120, 250, 500, 1000, 2000, 4000, 6000].flatMap((hz) => {
    const g = 2 * Math.sin((Math.PI * hz) / RATE);
    let lo = 0;
    let band = 0;
    const seg = new Array<number>(8).fill(0);
    for (let i = 0; i < b.length; i++) {
      band += g * (b[i]! - lo - band);
      lo += g * band;
      seg[Math.floor((i * 8) / b.length)]! += band * band;
    }
    return seg.map((e) => Math.log10(1e-4 + e / total));
  });
}

const sounds = ids.map((id) => {
  const pcm = render(T[id]!, SKILL_BY_ID[id]!.reqRealm);
  let peak = 0;
  let sum = 0;
  for (const x of pcm) {
    peak = Math.max(peak, Math.abs(x));
    sum += x * x;
  }
  return {
    id,
    realm: SKILL_BY_ID[id]!.reqRealm,
    sec: pcm.length / RATE,
    peak,
    rms: Math.sqrt(sum / pcm.length),
    end: Math.abs(pcm[pcm.length - 1]!),
    layers: parseRecipe(T[id]!).length,
    print: print(pcm),
  };
});

describe("tiếng riêng từng chiêu (#3171)", () => {
  it("mọi chiêu học được đều có đúng một dòng", () => {
    expect([...ids].sort()).toEqual(LEARNABLE_SKILLS.map((s) => s.id).sort());
  });

  it("không vỡ, không quá nhỏ, tắt êm ở cuối", () => {
    for (const s of sounds) {
      expect(s.peak, s.id).toBeLessThanOrEqual(PEAK);
      expect(s.rms, s.id).toBeGreaterThan(0.06); // NaN cũng đỏ ở đây
      expect(s.end, s.id).toBeLessThan(0.001);
    }
  });

  it("không hai chiêu nào nghe giống nhau", () => {
    let min = Infinity;
    let pair = "";
    for (let i = 0; i < sounds.length; i++)
      for (let j = 0; j < i; j++) {
        const a = sounds[i]!.print;
        const b = sounds[j]!.print;
        const d = Math.sqrt(a.reduce((acc, x, k) => acc + (x - b[k]!) ** 2, 0) / a.length);
        if (d < min) [min, pair] = [d, `${sounds[j]!.id} ~ ${sounds[i]!.id}`];
      }
    expect(min, pair).toBeGreaterThan(0.1);
  });

  it("cảnh giới càng cao càng hoành tráng: dài hơn và nhiều lớp hơn", () => {
    const avg = (r: number, k: "sec" | "layers") => {
      const g = sounds.filter((s) => s.realm === r);
      return g.reduce((a, s) => a + s[k], 0) / g.length;
    };
    for (let r = 2; r <= 9; r++)
      expect(avg(r, "sec"), `bậc ${r}`).toBeGreaterThan(avg(r - 1, "sec"));
    for (const [lo, hi] of [
      [1, 3],
      [3, 5],
      [5, 8],
    ] as const)
      expect(avg(hi, "layers")).toBeGreaterThan(avg(lo, "layers"));
    for (const s of sounds) expect(s.sec, s.id).toBeLessThan(4.5);
  });

  it("mỗi bước dựng chỉ tính một mẩu ngắn, không trộn trọn một lớp dài trong một nhịp", () => {
    const sine = vi.spyOn(Math, "sin");
    try {
      // lớp sin gọi Math.sin đúng một lần mỗi mẫu: đếm được số mẫu tính trong từng bước
      const it = renderSteps("s200~3000", 5);
      let most = 0;
      let total = 0;
      let steps = 0;
      for (let done = false; !done; steps++) {
        sine.mockClear();
        done = it.next().done === true;
        most = Math.max(most, sine.mock.calls.length);
        total += sine.mock.calls.length;
      }
      expect(total).toBe(3 * RATE);
      expect(most).toBeLessThanOrEqual(CHUNK);
      // phần dư của lớp + sáu đường vang + khử DC + chuẩn độ to: mỗi lượt quét cả tiếng một bước riêng
      expect(steps).toBe(Math.floor((3 * RATE) / CHUNK) + 9);
    } finally {
      sine.mockRestore();
    }
  });

  it("công thức sai cú pháp thì ném lỗi", () => {
    expect(() => parseRecipe("x100")).toThrow();
    expect(() => parseRecipe("s100~abc")).toThrow();
    expect(parseRecipe("m100/3+50^2").map((l) => [l.f0, l.at])).toEqual([
      [100, 0],
      [200, 0.05],
      [400, 0.1],
    ]);
  });

  it("mã AT của từng chiêu có trong docs/audio/DANH_MUC.md, đúng thứ tự bảng", async () => {
    vi.stubGlobal("navigator", {});
    const { castEntries } = await import("./nghe");
    const doc = fs.readFileSync(path.resolve(__dirname, "../../../docs/audio/DANH_MUC.md"), "utf8");
    const list = castEntries(ids);
    expect(list).toHaveLength(ids.length);
    for (const c of list) expect(doc).toContain(`| ${c.code} | ${c.label} |`);
  });
});

describe("CastVoices: dựng dần", () => {
  function rig(fail = false) {
    const timers: Array<() => void> = [];
    let clock = 0;
    const load = vi.fn(async () => {
      if (fail) throw new Error("mạng");
      return { table: T, renderSteps };
    });
    const v = new CastVoices<Float32Array>({
      load,
      toBuffer: (p) => p,
      later: (fn) => void timers.push(fn),
      now: () => clock++, // mỗi lần hỏi giờ trôi 1 ms
    });
    const run = async (max = 5000) => {
      let n = 0;
      for (; n < max; n++) {
        await Promise.resolve();
        await Promise.resolve();
        const t = timers.shift();
        if (!t) break;
        t();
      }
      return n;
    };
    return { v, run, load };
  }

  it("lần đầu null, dựng xong thì trả tiếng; tiếng dài trải qua nhiều nhịp", async () => {
    const { v, run } = rig();
    expect(v.get("loi_kiep_giang_the", 9)).toBeNull();
    expect(await run()).toBeGreaterThan(3);
    expect(v.get("loi_kiep_giang_the", 9)!.length).toBeGreaterThan(RATE * 3);
  });

  it("chiêu lạ (kể cả 'constructor') không làm kẹt hàng dựng", async () => {
    const { v, run } = rig();
    v.get("constructor", 1);
    v.get("khong_co", 1);
    v.want("xich_viem", 1);
    await run();
    expect(v.get("constructor", 1)).toBeNull();
    expect(v.get("xich_viem", 1)).not.toBeNull();
  });

  it("giữ tối đa KEEP tiếng, bỏ tiếng lâu không dùng", async () => {
    const { v, run } = rig();
    for (const id of ids.slice(0, KEEP)) v.want(id, 1);
    await run();
    v.get(ids[0]!, 1);
    v.want(ids[KEEP]!, 1);
    await run();
    expect(v.get(ids[0]!, 1)).not.toBeNull();
    expect(v.get(ids[KEEP]!, 1)).not.toBeNull();
    expect(v.get(ids[1]!, 1)).toBeNull();
  });

  it("tải bảng lỗi: vẫn null, chờ rồi mới thử lại", async () => {
    const { v, run, load } = rig(true);
    v.get("xich_viem", 1);
    await Promise.resolve();
    v.get("xich_viem", 1);
    expect(load).toHaveBeenCalledTimes(1);
    await run();
    v.get("xich_viem", 1);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
