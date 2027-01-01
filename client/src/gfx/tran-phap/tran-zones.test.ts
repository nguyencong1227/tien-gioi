import { applyTranDelta, TRAN_ZONES_MAX, type TranZoneView } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { PHA } from "../../../scripts/tran-phap/tran-phap.mjs";
import {
  TRAN_DAT_MS,
  TRAN_KHUNG,
  TRAN_SAP_HET_MS,
  TRAN_SONG_MS,
  TRAN_TAN_MS,
  TRAN_VAO_PHONG_MS,
  TranZones,
  tranKhung,
} from "./tran-zones";

const z = (o: object = {}) => ({ loai: "tu_linh", owner: "an", x: 100, y: 200, ms: 60_000, ...o });
const VAO = 1000;
const SAU = VAO + TRAN_VAO_PHONG_MS;
const ds = (s: TranZones, now: number) => [...s.conHan(now)];

describe("sổ trận pháp ở client", () => {
  it("số khung khớp bộ vẽ", () => expect(TRAN_KHUNG).toEqual(PHA));

  it("trận có sẵn lúc vào phòng không chạy cảnh đặt, trận đặt sau thì có", () => {
    const s = new TranZones(VAO);
    s.nhan({ zones: [z()] }, VAO + 50);
    s.nhan({ zones: [z(), z({ owner: "binh" })] }, SAU);
    expect(ds(s, SAU).map((t) => t.datLuc)).toEqual([null, SAU]);
  });

  it("ảnh chụp sau của cùng một trận: chỉnh hạn, không chạy lại cảnh đặt", () => {
    const s = new TranZones(VAO);
    s.nhan({ zones: [z()] }, SAU);
    s.nhan({ zones: [z({ ms: 50_000 })] }, SAU + 9000);
    expect(ds(s, SAU + 9000)).toMatchObject([{ datLuc: SAU, het: SAU + 59_000 }]);
  });

  it("đặt lại chỗ khác là trận mới, trận cũ biến mất; mảng rỗng thì sạch", () => {
    const s = new TranZones(VAO);
    s.nhan({ zones: [z()] }, SAU);
    s.nhan({ zones: [z({ x: 300 })] }, SAU + 500);
    expect(ds(s, SAU + 500)).toMatchObject([{ x: 300, datLuc: SAU + 500 }]);
    s.nhan({ zones: [] }, SAU + 600);
    expect(ds(s, SAU + 600)).toEqual([]);
  });

  it("tin thay đổi: thêm trận mới có cảnh đặt (kể cả vừa vào phòng), giữ nguyên trận khác", () => {
    const s = new TranZones(VAO);
    s.nhan({ zones: [z()] }, VAO + 50);
    s.nhanDoi({ add: [z({ owner: "binh" })], remove: [] }, VAO + 100);
    expect(ds(s, VAO + 100)).toMatchObject([
      { owner: "an", datLuc: null, het: VAO + 60_050 },
      { owner: "binh", datLuc: VAO + 100, het: VAO + 60_100 },
    ]);
  });

  it("tin thay đổi: bỏ theo chủ; đặt lại đúng chỗ cũ là trận mới; tin hỏng giữ sổ cũ", () => {
    const s = new TranZones(VAO);
    s.nhan({ zones: [z(), z({ owner: "binh" })] }, VAO);
    s.nhanDoi({ add: [], remove: ["an", "la"] }, SAU);
    expect(ds(s, SAU).map((t) => t.owner)).toEqual(["binh"]);
    s.nhanDoi({ add: [z({ owner: "binh" })], remove: [] }, SAU + 10);
    expect(ds(s, SAU + 10)).toMatchObject([{ owner: "binh", datLuc: SAU + 10 }]);
    for (const xau of [null, 3, {}, { zones: [] }]) s.nhanDoi(xau, SAU + 20);
    expect(ds(s, SAU + 20)).toHaveLength(1);
  });

  it("tin thay đổi cho cùng kết quả với `applyTranDelta` của shared, kể cả khi quá trần", () => {
    let mau = Array.from({ length: TRAN_ZONES_MAX }, (_, i) => z({ owner: `p${i}` })) as TranZoneView[]; // prettier-ignore
    const s = new TranZones(VAO);
    s.nhan({ zones: mau }, SAU);
    for (const d of [
      { add: [z({ owner: "moi" })], remove: [] },
      { add: [z({ owner: "p5", x: 7 })], remove: ["p3"] },
      { add: [z({ owner: "a" }), z({ owner: "b" })], remove: ["moi"] },
    ] as { add: TranZoneView[]; remove: string[] }[]) {
      s.nhanDoi(d, SAU);
      mau = applyTranDelta(mau, d);
      expect(ds(s, SAU).map((t) => [t.owner, t.x])).toEqual(mau.map((t) => [t.owner, t.x]));
    }
  });

  it("hết giờ thì tự gỡ dù chưa có tin", () => {
    const s = new TranZones(VAO);
    s.nhan({ zones: [z()] }, SAU);
    expect(ds(s, SAU + 59_999)).toHaveLength(1);
    expect(ds(s, SAU + 60_000)).toEqual([]);
  });

  it("tin hỏng giữ sổ cũ; đổi phòng thì bỏ hết và tính lại mốc vào", () => {
    const s = new TranZones(VAO);
    s.nhan({ zones: [z()] }, SAU);
    for (const xau of [null, 3, {}, { zones: "x" }]) s.nhan(xau, SAU + 10);
    expect(ds(s, SAU + 10)).toHaveLength(1);
    s.reset(SAU + 20);
    expect(ds(s, SAU + 20)).toEqual([]);
    s.nhan({ zones: [z()] }, SAU + 30);
    expect(ds(s, SAU + 30)[0]?.datLuc).toBeNull();
  });
});

describe("chọn khung", () => {
  const t0 = 100_000;
  const t = { datLuc: t0, het: t0 + 60_000 };
  it("đặt chạy một lượt đủ khung rồi sang nhịp sống", () => {
    const k = [0, 1, 2, 3].map((i) => tranKhung(t, t0 + i * TRAN_DAT_MS));
    expect(k).toEqual([0, 1, 2, 3].map((i) => ({ pha: "dat", k: i })));
    expect(tranKhung(t, t0 + 4 * TRAN_DAT_MS).pha).toBe("song");
    expect(tranKhung({ ...t, datLuc: null }, t0).pha).toBe("song");
  });

  it("sắp hết hạn thì sang pha tàn; mọi khung nằm trong tờ và đều được dùng", () => {
    expect(tranKhung(t, t.het - TRAN_SAP_HET_MS - 1).pha).toBe("song");
    expect(tranKhung(t, t.het - TRAN_SAP_HET_MS).pha).toBe("tan");
    const thay = (tu: number, buoc: number) =>
      new Set(Array.from({ length: 16 }, (_, i) => tranKhung(t, tu + i * buoc).k));
    expect([...thay(t0 + 1000, TRAN_SONG_MS)].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect([...thay(t.het - TRAN_SAP_HET_MS, TRAN_TAN_MS)].sort()).toEqual([0, 1, 2, 3]);
  });

  it("giảm chuyển động: đứng yên, vẫn báo sắp hết hạn", () => {
    for (let i = 0; i < 20; i++)
      expect(tranKhung(t, t0 + i * 97, true)).toEqual({ pha: "song", k: 0 });
    for (let i = 0; i < 20; i++)
      expect(tranKhung(t, t.het - 5000 + i * 97, true)).toEqual({ pha: "tan", k: 0 });
  });
});
