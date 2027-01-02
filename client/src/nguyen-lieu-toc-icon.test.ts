// Icon tự làm CHỜ người dùng tick: 18 nguyên liệu của năm tộc yêu (#3848), 26 món hài / ngọc bội / pháp bảo (#3861): đúng vật phẩm, viền kín, khác nhau ở dáng, thẻ duyệt khớp mã, game vẫn giữ hình cũ.
import fs from "node:fs";
import { ITEMS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";

const nap = (f: string) => import(new URL(f, import.meta.url).href);
interface Hinh {
  w: number;
  data: Uint8Array;
}
type Bo = Record<string, { ma: string; ten: string; muc: number; chu_thich: string }>;
type Ve = (s: Hinh, id: string) => Hinh;
const { NGUYEN_LIEU_TOC, veNguyenLieuToc } = (await nap(
  "../scripts/vat-pham-tu-lam/nguyen-lieu-toc.mjs",
)) as { NGUYEN_LIEU_TOC: Bo; veNguyenLieuToc: Ve };
const { DO_RIENG, veDoRieng } = (await nap("../scripts/vat-pham-tu-lam/do-rieng.mjs")) as {
  DO_RIENG: Bo;
  veDoRieng: Ve;
};
const { Surface, decodePNG } = (await nap("../scripts/avatar/surface.mjs")) as {
  Surface: new (w: number, h: number) => Hinh;
  decodePNG: (b: Buffer) => Hinh;
};
const tep = (f: string) => fs.readFileSync(new URL(f, import.meta.url));
const mau = (d: Uint8Array, k: number) => (d[k]! << 16) | (d[k + 1]! << 8) | d[k + 2]!;
/** Mặt nạ nét đặc; cho `vien` thì bỏ các điểm màu viền. */
const mat = (d: Uint8Array, vien = -1) =>
  Array.from({ length: 576 }, (_, i) => d[i * 4 + 3] === 255 && mau(d, i * 4) !== vien);

/** Id của ba ô đồ riêng trong game: thêm món mới mà quên vẽ thì đỏ. */
const O_RIENG = ITEMS.filter((t) => ["boots", "jade", "treasure"].includes(t.equip?.slot ?? "")).map((t) => t.id); // prettier-ignore

describe.each([
  {
    nhom: "nguyên liệu năm tộc yêu",
    bo: NGUYEN_LIEU_TOC,
    ve: veNguyenLieuToc,
    type: "material",
    so: 18,
    chu: "T",
    dangDung: "hien-tai",
  },
  {
    nhom: "hài, ngọc bội, pháp bảo",
    bo: DO_RIENG,
    ve: veDoRieng,
    type: "equip",
    so: 26,
    chu: "U",
    dangDung: "T",
  },
])("icon $nhom", ({ bo, ve, type, so, chu, dangDung }) => {
  const IDS = Object.keys(bo);
  const hinh = (id: string) => ve(new Surface(24, 24), id).data;

  it("đủ món, đúng tên vật phẩm trong game, mã thẻ khớp bảng mã ổn định", () => {
    expect(IDS).toHaveLength(so);
    if (type === "equip") expect([...IDS].sort()).toEqual([...O_RIENG].sort());
    const bang = JSON.parse(tep("../../docs/art/huong-moi/ma-co-dinh.json").toString());
    const so_ma = Object.assign({}, ...Object.values(bang).filter((v) => typeof v === "object"));
    for (const id of IDS) {
      const v = bo[id]!;
      expect(ITEMS.find((t) => t.id === id)).toMatchObject({ name: v.ten, type });
      expect(v.ma).toBe(`VP-${String(so_ma[id]).padStart(3, "0")}`);
    }
  });

  it.each(IDS)("%s: mép ngoài toàn màu viền, đủ to để đọc trong ô túi", (id) => {
    const d = hinh(id);
    const m = mat(d);
    const dac = (x: number, y: number) => x >= 0 && y >= 0 && x < 24 && y < 24 && m[y * 24 + x]!;
    const ho: string[] = [];
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        if (!dac(x, y)) continue;
        if (dac(x - 1, y) && dac(x + 1, y) && dac(x, y - 1) && dac(x, y + 1)) continue;
        if (mau(d, (y * 24 + x) * 4) !== bo[id]!.muc) ho.push(`${x},${y}`);
      }
    expect(ho).toEqual([]);
    expect(m.filter(Boolean).length).toBeGreaterThan(150);
  });

  it("phân biệt được bằng DÁNG: hai món bất kỳ lệch nhau nhiều (bốn túi mật, ba tấm da từng gần như một hình)", () => {
    // phần ruột, không tính viền (viền lấp khe hẹp, làm bông tuyết thành hình tròn); icon cũ trong game chạm 0,90 (túi mật) và 1,00 (hai ấn)
    const m = IDS.map((id) => mat(hinh(id), bo[id]!.muc));
    for (let i = 0; i < m.length; i++)
      for (let j = 0; j < i; j++) {
        const hop = m[i]!.filter((a, k) => a || m[j]![k]).length;
        const giao = m[i]!.filter((a, k) => a && m[j]![k]).length;
        expect(giao / hop, `${IDS[i]} / ${IDS[j]}`).toBeLessThan(0.87);
      }
  });

  it("thẻ duyệt trong repo khớp bộ vẽ; ô `đang dùng` là đúng hình game đang dùng (chưa tick thì game chưa đổi)", () => {
    const mf = JSON.parse(tep("../../docs/art/tu-lam/manifest.json").toString());
    for (const id of IDS) {
      const { ma, chu_thich } = bo[id]!;
      const pa = mf.ma[ma].phuong_an.find((p: { chu: string }) => p.chu === chu);
      expect(pa, id).toMatchObject({ chu_thich, anh: `${ma}/${chu}.png` });
      const the = (f: string) => Buffer.from(decodePNG(tep(f)).data);
      expect(the(`../../docs/art/tu-lam/${ma}/${chu}.png`).equals(Buffer.from(hinh(id))), id).toBe(
        true,
      );
      expect(
        the(`../../docs/art/tu-lam/${ma}/${dangDung}.png`).equals(the(`../public/assets/items/${id}.png`)), // prettier-ignore
        id,
      ).toBe(true);
    }
  });
});
