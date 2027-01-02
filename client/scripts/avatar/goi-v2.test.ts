// Gói hình phiên bản 2 (mục 108, #2987): tờ trong repo đúng bằng bản sinh, và GHÉP LẠI TỪ TỜ + bảng neo (đúng việc client sẽ làm) ra trùng từng điểm ảnh với bộ vẽ,
// ở mọi động tác, mọi khung, năm hướng. Hàm `ghep` dưới đây là bản tham chiếu của hợp đồng cho bộ ghép của client.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { parseAnchors } from "../../src/gfx/avatar/anchors";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC, lechVet } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { LEN_LE, vetLen } from "./fx-len.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { paintFx } from "./fx-slash.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as V from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG, Surface } from "./surface.mjs";

const S = SIZES.S;
const DIR = new URL("../../../docs/art/ngoai-hinh/thu-v2/40x52/", import.meta.url);
type Hinh = { w: number; h: number; data: Uint8Array };
type Neo = {
  head: [number, number];
  hairPose: number;
  facePose: number;
  weapon: { x: number; y: number; ang: number; z: string };
  doi?: [number, number, number, number];
  huong?: string;
  lat?: boolean;
  vet?: [string, number, number, number];
};
const doc = (ten: string): Hinh => decodePNG(fs.readFileSync(new URL(ten, DIR)));
const A = JSON.parse(fs.readFileSync(new URL("anchors.json", DIR), "utf8")) as {
  hoat_anh: Record<string, number>;
  nhom: Record<string, string[]>;
  cot: Record<string, number>;
  huong_ve: string[];
  o_dau: { rong: number; cao: number; tam: [number, number] };
  o_vu_khi: { canh: number; tam: [number, number] };
  thu_tu_lop: Record<string, string[]>;
  khung_hinh: Record<string, Record<string, Neo[]>>;
};
const NHOM_CUA = Object.fromEntries(
  Object.entries(A.nhom).flatMap(([n, ds]) => ds.map((a) => [a, n])),
);
const to: Record<string, Hinh> = {};
const lay = (ten: string) => (to[ten] ??= doc(ten));

/** Cắt ô (sx, sy, w, h) của tờ. */
const cat = (im: Hinh, sx: number, sy: number, w: number, h: number) => {
  const o = new Surface(w, h);
  for (let y = 0; y < h; y++)
    o.data.set(im.data.subarray(((sy + y) * im.w + sx) * 4, ((sy + y) * im.w + sx + w) * 4), y * w * 4); // prettier-ignore
  return o;
};
/** Ghép MỘT khung chỉ từ tờ + bảng neo. Ô thân đọc ở hàng của ĐỘNG TÁC (`dir`); ô đầu và thứ tự lớp theo hướng của KHUNG (`huong`). */
function ghep(anim: string, f: number, dir: string) {
  const n = A.khung_hinh[dir]![anim]![f]!;
  const huong = n.huong ?? dir;
  const nhom = NHOM_CUA[anim]!;
  const than = (t: string) =>
    cat(lay(V.tenTo(t, nhom)), (A.cot[anim]! + f) * S.W, A.huong_ve.indexOf(dir) * S.H, S.W, S.H);
  const T = A.o_dau;
  const dau = (t: string, c: number) =>
    cat(lay(`${t}.png`), c * T.rong, A.huong_ve.indexOf(huong) * T.cao, T.rong, T.cao);
  const o = new Surface(S.W, S.H);
  const kiem = () => {
    const c = A.o_vu_khi.canh;
    o.blit(cat(lay("weapon-1.png"), n.weapon.ang * c, 0, c, c), n.weapon.x - A.o_vu_khi.tam[0], n.weapon.y - A.o_vu_khi.tam[1]); // prettier-ignore
  };
  if (n.weapon.z === "back") kiem();
  const [hx, hy] = [n.head[0] - T.tam[0], n.head[1] - T.tam[1]];
  for (const l of A.thu_tu_lop[huong]!) {
    if (l === "body") o.blit(than("body-nam"), 0, 0);
    if (l === "boots") o.blit(than("boots-1-nam"), 0, 0);
    if (l === "outfit") o.blit(than("outfit-dao_bao-nam"), 0, 0);
    if (l === "hairBack") o.blit(dau("hair-1-back", n.hairPose), hx, hy);
    if (l === "hairFront") o.blit(dau("hair-1-front", 0), hx, hy);
    if (l === "face") o.blit(dau("face-1", n.facePose), hx, hy);
  }
  if (n.weapon.z === "front") kiem();
  return n.lat ? o.flipX() : o;
}
/** Cùng khung đó từ bộ vẽ, màu quy ước như trong tờ. */
function goc(anim: string, f: number, dir: string) {
  const { P, ve, lat } = V.khungCua(anim, f, dir);
  const { parts, order } = frameLayers(S, V.LOOK_THU, ve, anim, f, P);
  const o = new Surface(S.W, S.H);
  // tay không (kiếm đã phóng ra làm phi kiếm): không vẽ kiếm trong tay
  for (const l of order)
    if (l !== "weapon" || !P.tayKhong) o.blit(parts[l].layer.paint(), parts[l].x, parts[l].y);
  return lat ? o.flipX() : o;
}
const moiKhung = (fn: (a: string, f: number, d: string, n: Neo) => void) => {
  for (const [d, m] of Object.entries(A.khung_hinh))
    for (const [a, ds] of Object.entries(m)) ds.forEach((n, f) => fn(a, f, d, n));
};

describe("gói hình phiên bản 2", () => {
  it("sinh lại không lệch: mọi tệp trong repo đúng bằng bản sinh, không thừa tệp", () => {
    const g = V.goiThu() as Record<string, string | Buffer>;
    const co = (fs.readdirSync(DIR, { recursive: true }) as string[]).filter((t) => /\./.test(t));
    expect(co.sort()).toEqual(Object.keys(g).sort());
    for (const [ten, noi] of Object.entries(g))
      expect(Buffer.from(noi).equals(fs.readFileSync(new URL(ten, DIR))), ten).toBe(true);
  });

  it("ghép lại từ tờ + bảng neo trùng TỪNG ĐIỂM ẢNH với bộ vẽ, mọi động tác x khung x năm hướng", () => {
    const lech: string[] = [];
    let so = 0;
    moiKhung((a, f, d) => {
      so++;
      if (!Buffer.from(ghep(a, f, d).data).equals(Buffer.from(goc(a, f, d).data))) lech.push(`${a} ${f} ${d}`); // prettier-ignore
    });
    expect(so).toBe(5 * 203);
    expect(lech).toEqual([]);
  });

  it("nhóm tờ phủ đủ động tác, mỗi nhóm đếm cột từ 0 liền nhau, bề ngang tờ vừa đủ", () => {
    expect(Object.values(A.nhom).flat().sort()).toEqual(Object.keys(DONG_TAC).sort());
    for (const [n, ds] of Object.entries(A.nhom)) {
      let c = 0;
      for (const a of ds) {
        expect(A.cot[a], a).toBe(c);
        c += A.hoat_anh[a]!;
      }
      for (const t of Object.keys(V.TO_THAN))
        expect([lay(V.tenTo(t, n)).w, lay(V.tenTo(t, n)).h]).toEqual([c * S.W, 5 * S.H]);
      expect(c * S.W, "một cạnh texture").toBeLessThanOrEqual(4096);
    }
  });

  it("bảng neo dùng chung hai giới", () => {
    moiKhung((a, f, d, n) =>
      expect(V.neoKhung(a, f, d, "nu").weapon, `${a} ${f} ${d}`).toEqual(n.weapon),
    );
    moiKhung((a, f, d, n) => expect(V.neoKhung(a, f, d, "nu").head).toEqual(n.head));
  });

  it("dời người: khung cuối của mọi đòn về sát chỗ đứng (tối đa 4 px), chỉ chiêu bậc cao rời đất, đứng / đi / chạy không dời", () => {
    moiKhung((a, f, d, n) => {
      if (NHOM_CUA[a] === "co_ban") expect(n.doi, a).toBeUndefined();
      if (NHOM_CUA[a] !== "co_ban" && f === A.hoat_anh[a]! - 1)
        for (const v of (n.doi ?? [0, 0]).slice(0, 2))
          expect(Math.abs(v), `${a} ${d}`).toBeLessThanOrEqual(4); // khung kế là đứng yên
    });
    const cao = (a: string) => Math.max(...A.khung_hinh.right![a]!.map((n) => n.doi?.[2] ?? 0));
    for (const a of A.nhom.chieu_cao!) expect(cao(a), a).toBeGreaterThan(6);
    expect(cao("slash")).toBe(0);
  });

  it("quét bậc cao xoay ĐỦ một vòng ở cả năm hướng; động tác khác không đổi hướng nhìn", () => {
    for (const d of A.huong_ve) {
      const h = A.khung_hinh[d]!.cast_sweep_cao!.map((n) => `${n.huong ?? d}${n.lat ? "*" : ""}`);
      expect(new Set(h).size, d).toBe(4);
    }
    moiKhung((a, _f, _d, n) => {
      if (a !== "cast_sweep_cao") expect([n.huong, n.lat], a).toEqual([undefined, undefined]);
    });
  });

  it("vệt: chỉ ở khung ra đòn, không ở khung đang xoay; tờ vòng đầu + độ lệch ra đúng cung vẽ theo tâm đầu của khung", () => {
    const [w, h] = [S.W + 2 * LEN_LE[0], S.H + 2 * LEN_LE[1]];
    let [len, cheo] = [0, 0];
    moiKhung((a, f, d, n) => {
      if (!n.vet) return;
      expect(NHOM_CUA[a]).not.toBe("co_ban");
      expect([n.huong, n.lat], `${a} ${f} ${d}`).toEqual([undefined, undefined]);
      const [t, c, x, y] = n.vet;
      expect(c).toBe(lechVet(a, f, d).cu);
      if (t.endsWith("-cheo")) {
        cheo++;
        return void expect(d.includes("_")).toBe(true);
      }
      if (!t.endsWith("-len")) return void expect(d.includes("_")).toBe(false);
      len++;
      const nen = () => new Surface(w + 40, h + 40);
      const o = cat(lay(`fx/${t}.png`), c * w, V.HUONG_LEN.indexOf(d) * h, w, h);
      const that = paintFx(vetLen(S, t.replace("-len", ""), c, { x: n.head[0], y: n.head[1] }, d));
      // so ở vùng khung thân: phần ô lệch ra ngoài lề của nhau thì không có gì để so
      const [p, q] = [nen().blit(o, 20 + x, 20 + y), nen().blit(that, 20, 20)];
      let khac = 0;
      for (let v = 0; v < S.H; v++)
        for (let u = 0; u < S.W; u++) {
          const i = ((v + 20 + LEN_LE[1]) * p.w + u + 20 + LEN_LE[0]) * 4;
          if (p.data[i + 3] !== q.data[i + 3] || p.data[i] !== q.data[i]) khac++;
        }
      // sắc mờ nhất chấm xen kẽ theo ô chẵn lẻ: độ lệch lẻ chỉ được đổi chỗ vài chấm đó
      expect(khac, `${a} ${f} ${d}`).toBeLessThanOrEqual((x + y) % 2 === 0 ? 0 : 24);
    });
    // chém 3 khung vệt, quét thường + cao mỗi bậc 2 khung, ba hướng
    expect(len).toBe((3 + 2 + 2) * 3);
    // bốn đòn còn lại: hai bậc, hai khung, hai góc chéo
    expect(cheo).toBe(4 * 2 * 2 * 2);
  });

  it("kết ấn quay lưng không có quầng (tay khuất trước ngực, quầng thành đốm giữa gáy); bốn hướng vẽ còn lại vẫn đủ hai khung (#3924)", () => {
    for (const anim of ["cast_channel", "cast_channel_cao"])
      for (const h of Object.keys(A.khung_hinh)) {
        const co = A.khung_hinh[h][anim].filter((k: { vet?: unknown }) => k.vet).length;
        expect(co, `${h} ${anim}`).toBe(h === "up" ? 0 : 2);
      }
  });

  it("client bản 1 TỪ CHỐI gọn bảng phiên bản 2 (không ném lỗi, không vẽ sai)", () => {
    const r = parseAnchors(A);
    if (!r.ok) expect(r.error).toContain("phien_ban 2");
    else expect(r.anchors.version).toBe(2); // khi client đã hiểu phiên bản 2
  });
});
