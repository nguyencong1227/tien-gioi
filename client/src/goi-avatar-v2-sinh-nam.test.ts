// Gói nhân vật phiên bản 2: mỗi tờ phần "nam" đúng là hình mã vẽ sinh ra, không thiếu không thừa (#2985). Nửa 1 theo nhóm động tác (`NUA_1` ở `kiem-goi-v2.mjs`): cả phần một tệp thì quá 60 giây ở máy CI.
import { expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { kiemPhan } from "../scripts/avatar/kiem-goi-v2.mjs";

it("mỗi tờ phần nam, nửa 1 của gói v2 khớp mã vẽ, không thiếu không thừa tờ nào", () => {
  const r = kiemPhan("nam", 1) as { lech: string[]; thieu: string[]; so: number };
  expect(r).toMatchObject({ lech: [], thieu: [] });
  expect(r.so).toBeGreaterThan(100);
}, 60_000);
