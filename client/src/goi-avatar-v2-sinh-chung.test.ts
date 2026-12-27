// Gói nhân vật phiên bản 2: mỗi tờ phần "chung" đúng là hình mã vẽ sinh ra, không thiếu không thừa (#2985). Nam, nữ ở tệp riêng để chạy song song.
import { expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { kiemPhan } from "../scripts/avatar/kiem-goi-v2.mjs";

it("mỗi tờ phần chung của gói v2 khớp mã vẽ, không thiếu không thừa tờ nào", () => {
  const r = kiemPhan("chung") as { lech: string[]; thieu: string[]; so: number };
  expect(r).toMatchObject({ lech: [], thieu: [] });
  expect(r.so).toBeGreaterThan(40);
}, 60_000);
