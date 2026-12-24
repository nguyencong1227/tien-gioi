import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .js của trình duyệt không có kiểu
import { banDangHien, banMoi, daDuyetThe, khoaBan } from "./public/trang-thai.js";

const ban = (chu: string, ngay: string, them: object = {}) => ({
  chu,
  ngay,
  nguon: "tu-lam",
  co_hinh: true,
  ...them,
});
const qd = (phuong_an: string, them: object = {}) => ({
  phuong_an,
  luc: "2026-12-10T08:00:00+07:00",
  ...them,
});
const moi = (q: unknown, ds: unknown[]) => (banMoi(q, ds) as { chu: string }[]).map((p) => p.chu);

describe("trang-thai: tick cũ không tính cho bản mới (#2801)", () => {
  it("bản khác vẽ SAU ngày duyệt: chưa duyệt, kể cả khi đã chọn GIU", () => {
    const ds = [ban("T", "2026-12-11")];
    expect(moi(qd("GIU"), ds)).toEqual(["T"]);
    expect(daDuyetThe(qd("GIU"), ds)).toBe(false);
    const hai = [ban("T", "2026-12-01"), ban("U", "2026-12-11")];
    expect(moi(qd("T"), hai)).toEqual(["U"]);
  });

  it("bản vẽ TRƯỚC ngày duyệt không làm mất duyệt", () => {
    const ds = [ban("T", "2026-12-09"), ban("U", "2026-12-01")];
    expect(daDuyetThe(qd("GIU"), ds)).toBe(true);
    expect(daDuyetThe(qd("T"), ds)).toBe(true);
  });

  it("CÙNG ngày (quyết định cũ không có da_xem): bản khác tính là mới, chính bản đã chọn thì không", () => {
    const ds = [ban("T", "2026-12-10")];
    expect(moi(qd("GIU"), ds)).toEqual(["T"]);
    expect(daDuyetThe(qd("T"), ds)).toBe(true);
    // chính bản đã chọn mà vẽ lại ngày sau thì tính là mới
    expect(moi(qd("T"), [ban("T", "2026-12-11")])).toEqual(["T"]);
  });

  it("có da_xem: đã xem thì duyệt dù cùng ngày / ngày sau; bản chưa xem hoặc vẽ lại (đổi ngày) là mới", () => {
    const ds = [ban("T", "2026-12-10"), ban("U", "2026-12-12")];
    expect(daDuyetThe(qd("GIU", { da_xem: banDangHien(ds) }), ds)).toBe(true);
    expect(moi(qd("GIU", { da_xem: ["T@2026-12-10"] }), ds)).toEqual(["U"]);
    expect(moi(qd("T", { da_xem: ["T@2026-12-09", "U@2026-12-12"] }), ds)).toEqual(["T"]);
  });

  it("bỏ qua: chưa có ảnh, không phải tự làm, thiếu ngày hay thiếu luc", () => {
    const ds = [
      ban("T", "2026-12-20", { co_hinh: false }),
      ban("A", "2026-12-20", { nguon: "pack" }),
      ban("U", ""),
    ];
    expect(moi(qd("GIU"), ds)).toEqual([]);
    expect(moi({ phuong_an: "GIU" }, [ban("T", "2026-12-20")])).toEqual([]);
    expect(banDangHien(ds)).toEqual([khoaBan(ds[2])]);
  });

  it("quyết định chọn phương án không còn trên trang hay không có quyết định: chưa duyệt", () => {
    expect(daDuyetThe(qd("B"), [ban("T", "2026-12-01")])).toBe(false);
    expect(daDuyetThe(undefined, [])).toBe(false);
  });
});
