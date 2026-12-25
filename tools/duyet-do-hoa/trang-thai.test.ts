import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .js của trình duyệt không có kiểu
import { banDangHien, banMoi, daDuyetThe, khoaBan, trangDen } from "./public/trang-thai.js";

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

describe("trangDen: ô nhập số trang của thanh phân trang (#2841, mục 101)", () => {
  // trangDen(chuỗi gõ, chỉ số trang đang xem (từ 0), tổng số trang) -> chỉ số trang đích (từ 0)
  const den = (gt: unknown, hienTai: number, tong: number) => trangDen(gt, hienTai, tong) as number;

  it("số trong 1…tổng: đi đúng trang đó (hiển thị từ 1, chỉ số từ 0)", () => {
    expect(den("1", 5, 10)).toBe(0);
    expect(den("7", 0, 10)).toBe(6);
    expect(den("10", 0, 10)).toBe(9);
    expect(den(" 4 ", 0, 10)).toBe(3); // bỏ khoảng trắng hai đầu
    expect(den("+3", 0, 10)).toBe(2);
    expect(den("007", 0, 10)).toBe(6);
  });

  it("số ngoài khoảng thì KẸP vào 1…tổng", () => {
    expect(den("0", 4, 10)).toBe(0);
    expect(den("-5", 4, 10)).toBe(0);
    expect(den("11", 4, 10)).toBe(9);
    expect(den("999999", 4, 10)).toBe(9);
    expect(den("9".repeat(400), 4, 10)).toBe(9); // dài tới mức thành Infinity vẫn kẹp được
    expect(den("-" + "9".repeat(400), 4, 10)).toBe(0);
  });

  it("ô trống hoặc không phải số thì GIỮ trang đang xem", () => {
    for (const gt of [
      "",
      "   ",
      "abc",
      "1a",
      "a1",
      "1 2",
      "--3",
      "3-",
      "1e2",
      "0x10",
      ".",
      "٣",
      "１",
    ])
      expect(den(gt, 4, 10), JSON.stringify(gt)).toBe(4);
    for (const gt of [undefined, null, 5, {}, []]) expect(den(gt, 4, 10)).toBe(4);
  });

  it("số thập phân bị cắt phần lẻ rồi kẹp", () => {
    expect(den("3.7", 0, 10)).toBe(2);
    expect(den("0.9", 4, 10)).toBe(0);
    expect(den("10.5", 0, 10)).toBe(9);
  });

  it("một trang duy nhất / tổng hoặc trang hiện tại hỏng: luôn ra trang 0", () => {
    expect(den("5", 0, 1)).toBe(0);
    expect(den("", 0, 1)).toBe(0);
    expect(den("3", 0, 0)).toBe(0); // tổng 0 (danh sách rỗng) coi là 1 trang
    expect(den("abc", Number.NaN, 10)).toBe(0);
    expect(den("abc", 99, 10)).toBe(9); // trang hiện tại ngoài khoảng cũng được kẹp
    expect(den("abc", -3, 10)).toBe(0);
  });
});
