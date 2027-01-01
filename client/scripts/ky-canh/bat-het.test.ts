// Bật HẾT kỳ cảnh + đồ trấn, kể cả thẻ người dùng chưa duyệt (#3117): ngân sách phải tính sẵn, để có tick là bật được ngay.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { KY_CANH_APPROVED, KY_CANH_MAPS } from "../../src/gfx/ky-canh/ky-canh-gate";
import {
  checkPerfBudget,
  critterBytesByMap,
  mapOnlyBytes,
  motionVramByMap,
  MON_FX_MAPS_FILE,
  NPC_DT_MAPS_FILE,
  readMotionPackList,
  readPngDimensions,
} from "../check-perf-budget.mjs";

const ASSETS = fileURLToPath(new URL("../../public/assets", import.meta.url));
const MB = 1024 * 1024;
const to = (id: string, duoi: string) => path.join(ASSETS, "ky-canh", `${id}.${duoi}`);
const banDo = (id: string) => id.replace(/-tran$/, "");
const BAN_DO = [...new Set(KY_CANH_MAPS.map(banDo))];
const byteTep = (tep: string) => {
  const d = readPngDimensions(fs.readFileSync(tep))!;
  return d.width * d.height * 4;
};
const byteAnh = (id: string) => byteTep(to(id, "png"));
/** Hai tờ khu dân cư (#3175) của bản đồ, 0 nếu chưa có. */
const byteKhu = (m: string) =>
  [`${m}.png`, `${m}-dong.png`]
    .map((t) => path.join(ASSETS, "khu-dan-cu", t))
    .reduce((n, t) => n + (fs.existsSync(t) ? byteTep(t) : 0), 0);
const toCua = (m: string) => KY_CANH_MAPS.filter((id) => banDo(id) === m);

/** VRAM (MB) của từng bản đồ ở hai bậc khi mọi tờ đều bật: ca xấu nhất của `check:budget`, đổi phần riêng của bản đồ nặng nhất sang bản đồ đang xét.
 * Đọc mọi tệp hình một lần rồi tính cả hai bậc: đọc lại cho từng bậc từng làm ca kiểm quá 15 giây trên CI. */
function vramTungBanDo(): Record<"mid" | "high", Record<string, number>> {
  const distDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-bat-het-")); // CI chạy test khi chưa build
  fs.mkdirSync(path.join(distDir, "assets"));
  fs.writeFileSync(path.join(distDir, "assets/index-a.js"), "1");
  const res = checkPerfBudget({ distDir });
  fs.rmSync(distDir, { recursive: true, force: true });
  const goi = res.packs.packs;
  const dong = motionVramByMap(goi, readMotionPackList());
  const them = mapOnlyBytes(ASSETS);
  const sinhVat = critterBytesByMap();
  const rieng = (m: string, tier: "mid" | "high") =>
    (goi.find((p) => p.id === `map:${m}`)?.vramBytes ??
      Math.max(...goi.filter((p) => p.kind === "map").map((p) => p.vramBytes ?? 0))) +
    (dong.byMap.get(m) ?? 0) +
    (them[m]?.[tier] ?? 0) +
    (sinhVat[m] ?? 0);
  const tinh = (tier: "mid" | "high") => {
    const w = res.worstCaseTexture.tiers[tier]!;
    return Object.fromEntries(
      BAN_DO.map((m) => [m, w.totalMb + (rieng(m, tier) - rieng(w.mapId!, tier)) / MB]),
    );
  };
  return { mid: tinh("mid"), high: tinh("high") };
}

describe("bật hết kỳ cảnh và đồ trấn (#3117)", () => {
  it("`check:budget` cộng MỌI tờ của công tắc vào bản đồ của nó, không bỏ tờ chưa duyệt", () => {
    expect(KY_CANH_MAPS.some((id) => !KY_CANH_APPROVED.includes(id))).toBe(true);
    const them = mapOnlyBytes(ASSETS);
    const donQuai = JSON.parse(fs.readFileSync(MON_FX_MAPS_FILE, "utf8")) as Record<
      string,
      { full: number }
    >;
    const npc = JSON.parse(fs.readFileSync(NPC_DT_MAPS_FILE, "utf8")) as Record<string, number>; // NPC nhiều khung (#3114)
    for (const m of BAN_DO) {
      const ky = toCua(m).reduce((n, id) => n + byteAnh(id), 0);
      const cua = m === "lac_ha" ? byteTep(path.join(ASSETS, "cua/vt-07.png")) : 0;
      const khac = (donQuai[m]?.full ?? 0) + (npc[m] ?? 0) + cua + byteKhu(m);
      expect(them[m]!.mid! - khac, m).toBe(ky);
      expect(them[m]!.high! - khac, m).toBe(ky);
    }
  });

  it("từng bản đồ: bậc Vừa <= 80 MB, bậc Cao <= 256 MB", () => {
    const vram = vramTungBanDo();
    for (const [tier, tran] of [
      ["mid", 80],
      ["high", 256],
    ] as const) {
      for (const m of BAN_DO) expect(vram[tier][m], `${m} ${tier}`).toBeLessThanOrEqual(tran);
    }
  }, 60_000); // lần gọi `checkPerfBudget` đầu tiên giải mã cả gói ngoại hình (hàng trăm tờ): runner CI chậm vượt hạn chung 15 giây

  it("vào một bản đồ tải thêm <= 160 KB và <= 2 MB bộ nhớ hình cho cả kỳ cảnh lẫn đồ trấn", () => {
    for (const m of BAN_DO) {
      const tai = toCua(m).reduce(
        (n, id) => n + fs.statSync(to(id, "png")).size + fs.statSync(to(id, "json")).size,
        0,
      );
      const hinh = toCua(m).reduce((n, id) => n + byteAnh(id), 0);
      expect(tai, m).toBeLessThanOrEqual(160 * 1024);
      expect(hinh, m).toBeLessThanOrEqual(2 * MB);
    }
  });
});
