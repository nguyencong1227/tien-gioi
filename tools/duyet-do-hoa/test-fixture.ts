// Dữ liệu và công cụ dùng chung cho test của trang duyệt đồ hoạ (KHÔNG chứa ảnh gói riêng: ảnh giả dựng lúc chạy test trong thư mục tạm).
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
// @ts-expect-error mô-đun .mjs không có kiểu
import { buildCatalog } from "./catalog.mjs";

const variant = (chu: string, co_hinh = true) => ({
  nguon: "tu-lam",
  ten_nguon: "Tự làm",
  giay_phep: "tự làm",
  rieng: false,
  goc_nhin: "top-down",
  chu_thich: `mẫu ${chu}`,
  co_hinh,
  anh: co_hinh ? `duyet/NV-01/${chu}.png` : null,
  co_goc: [16, 16],
  so_khung: 1,
  chu,
});

const HIEN_TAI = {
  nguon: "cur",
  ten_nguon: "Hiện tại",
  giay_phep: "của nhóm",
  rieng: false,
  goc_nhin: "top-down",
  chu_thich: "hiện tại",
  co_hinh: true,
  co_goc: [16, 16],
  so_khung: 1,
};

/** `duyet.json` rút gọn: hai nhóm cùng `id` (như dữ liệu thật), ba mã, chỉ có hình hiện tại. */
export function fixtureJson() {
  return {
    phien_ban: "1",
    nhom: [
      {
        id: "14",
        kieu: "NV",
        tieu_de: "Nhóm A",
        ma: [
          {
            ma: "NV-01",
            doi_tuong: "Người chơi (nam)",
            moi: false,
            hien_tai: { ...HIEN_TAI, anh: "duyet/NV-01/hien-tai.png" },
          },
          {
            ma: "NV-02",
            doi_tuong: "Người chơi (nữ)",
            moi: true,
            hien_tai: { ...HIEN_TAI, anh: "duyet/NV-02/hien-tai.png" },
          },
        ],
      },
      {
        id: "14",
        kieu: "VP",
        tieu_de: "Nhóm B",
        ma: [
          {
            ma: "VP-01",
            doi_tuong: "Kiếm sắt",
            moi: false,
            hien_tai: { ...HIEN_TAI, anh: "duyet/VP-01/hien-tai.png" },
          },
        ],
      },
    ],
  };
}

/** Danh mục gốc, chưa gộp bản tự làm nào. */
export function baseCatalog() {
  return buildCatalog(fixtureJson());
}

/** Danh mục như SAU khi gộp bản tự làm: mỗi mã ba phương án X / Y / Z, riêng VP-01 phương án Z không có hình. */
export function fixtureCatalog() {
  const c = baseCatalog();
  for (const the of c.codes.values())
    the.phuong_an = [variant("X"), variant("Y"), variant("Z", the.ma !== "VP-01")];
  return c;
}

/** Thư mục tạm riêng cho một test (tự dọn bằng `cleanup`). */
export async function tmpDir(prefix = "duyet-test-") {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  return { dir, cleanup: () => fs.rm(dir, { recursive: true, force: true }) };
}

/** 8 byte chữ ký PNG + vài byte: đủ để máy chủ phục vụ như ảnh (test không giải mã). */
export const FAKE_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
