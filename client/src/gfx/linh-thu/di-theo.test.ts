import { describe, expect, it } from "vitest";
import { BEN_X, BEN_Y, buocThu, khungThu, NHAY_PX, THEO_PX, thuMoi, type Thu } from "./di-theo";

const trong = (_x: number, _y: number) => false;
const DT = 1000 / 60;
/** Chủ chạy từ chỗ đang đứng với vận tốc (vx, vy) px/giây trong `ms`; trả giờ mới. */
function chay(t: Thu, tu: number, ms: number, vx = 0, vy = 0, chan = trong, moi?: () => void) {
  let [x, y, now] = [t.chuX, t.chuY, tu];
  for (; now < tu + ms;) {
    now += DT;
    x += (vx * DT) / 1000;
    y += (vy * DT) / 1000;
    buocThu(t, x, y, now, DT, chan);
    moi?.();
  }
  return now;
}
const xa = (t: Thu) => Math.hypot(t.x - t.chuX, t.y - t.chuY);

describe("linh thú chạy theo chủ", () => {
  it("chủ đi thì bám phía sau, quay đúng hướng; dừng thì ra đứng cạnh và quay mặt ra", () => {
    const huong = [
      [150, 0, "ngang", false],
      [-150, 0, "ngang", true],
      [0, 150, "down"],
      [0, -150, "up"],
    ] as const;
    for (const [vx, vy, h, trai] of huong) {
      const t = thuMoi(500, 500, 0, trong);
      let now = chay(t, 0, 2000, vx, vy);
      expect([t.di, t.huong]).toEqual([true, h]);
      if (trai !== undefined) expect(t.trai).toBe(trai);
      expect(xa(t)).toBeGreaterThan(THEO_PX - 1);
      expect(xa(t)).toBeLessThan(60);
      // ở phía sau, không chạy trước mặt
      expect((t.x - t.chuX) * vx + (t.y - t.chuY) * vy).toBeLessThan(0);
      now = chay(t, now, 2500);
      expect([t.di, t.huong]).toEqual([false, "down"]);
      expect(Math.abs(Math.abs(t.x - t.chuX) - BEN_X)).toBeLessThan(2);
      expect(Math.abs(t.y - t.chuY - BEN_Y)).toBeLessThan(2);
      if (vx) expect(Math.sign(t.x - t.chuX)).toBe(-Math.sign(vx)); // dừng thì ở luôn bên đang chạy tới, không vòng qua người
      const dung = [t.x, t.y];
      chay(t, now, 1000);
      expect([t.x, t.y]).toEqual(dung); // đã đứng thì đứng hẳn
    }
  });

  it("vị trí người khác chỉ đổi ~10 lần mỗi giây: vẫn chạy liền, không khựng ra đứng cạnh", () => {
    const t = thuMoi(0, 0, 0, trong);
    let khung = 0;
    let dung = 0;
    for (let now = DT; now < 3000; now += DT) {
      buocThu(t, Math.floor(now / 100) * 15, 0, now, DT, trong);
      if (now < 1000) continue;
      khung++;
      if (t.huong !== "ngang" || t.trai || Math.abs(t.y) > 0.5) dung++;
    }
    expect(khung).toBeGreaterThan(100);
    expect(dung).toBe(0);
  });

  it("đứng nghỉ ở bên không vướng; hai bên đều vướng thì ở yên phía sau", () => {
    const trai = (x: number) => x < 500;
    expect(thuMoi(500, 500, 0, trai).x).toBe(500 + BEN_X);
    const t = thuMoi(500, 500, 0, trong);
    expect(t.x).toBe(500 - BEN_X);
    chay(t, 0, 2000, 0, 0, trai);
    expect(t.x).toBeGreaterThan(500 + BEN_X - 2);
    const k = thuMoi(500, 500, 0, trong);
    const now = chay(k, 0, 1000, 150);
    chay(k, now, 1500, 0, 0, () => true);
    expect(k.x).toBeLessThan(k.chuX);
    expect(k.di).toBe(false);
  });

  it("chủ dịch chuyển xa thì hiện ngay cạnh, không chạy ngang màn hình", () => {
    const t = thuMoi(0, 0, 0, trong);
    buocThu(t, NHAY_PX + 50, 0, DT, DT, trong);
    expect([Math.abs(t.x - t.chuX), t.di]).toEqual([BEN_X, false]);
  });

  it("chạy chéo không đổi hướng qua lại", () => {
    const t = thuMoi(0, 0, 0, trong);
    const now = chay(t, 0, 600, 110, 105);
    let doi = 0;
    let truoc = t.huong;
    chay(t, now, 1500, 105, 108, trong, () => {
      if (t.huong !== truoc) doi++;
      truoc = t.huong;
    });
    expect(doi).toBe(0);
  });

  it("chọn khung: đủ tám khung khi đi, tờ nửa chỉ khung chẵn và đứng im khi nghỉ, giảm chuyển động thì đứng im", () => {
    const t = thuMoi(0, 0, 0, trong);
    const [du, nua] = [new Set<number>(), new Set<number>()];
    let truoc = t.quang;
    let nhanh = 0;
    chay(t, 0, 3000, 300, 0, trong, () => {
      if (t.di) {
        expect(khungThu(t, 0, false, false)[0]).toBe("di");
        du.add(khungThu(t, 0, false, false)[1]);
        nua.add(khungThu(t, 0, true, false)[1]);
      }
      nhanh = Math.max(nhanh, t.quang - truoc);
      truoc = t.quang;
    });
    expect([...du].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect([...nua].sort()).toEqual([0, 2, 4, 6]);
    expect(nhanh / 4.2 / (DT / 1000)).toBeLessThanOrEqual(16.01); // chạy nhanh mấy cũng không quá 16 khung mỗi giây
    t.di = false;
    const nghi = (yen: boolean, nua = false) => new Set([0, 260, 520, 780, 1040].map((n) => khungThu(t, n, nua, yen).join()));
    expect(nghi(false).size).toBe(4);
    expect([...nghi(true)]).toEqual(["nghi,0"]);
    expect([...nghi(false, true)]).toEqual(["nghi,0"]);
  }); // prettier-ignore
});
