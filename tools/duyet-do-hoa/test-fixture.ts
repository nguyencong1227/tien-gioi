// Dữ liệu và công cụ dùng chung cho test của trang duyệt đồ hoạ (KHÔNG chứa ảnh gói riêng: ảnh giả dựng lúc chạy test trong thư mục tạm).
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
// @ts-expect-error mô-đun .mjs không có kiểu
import { buildCatalog } from "./catalog.mjs";

const variant = (chu: string, co_hinh = true) => ({
  nguon: "ninja",
  ten_nguon: "Ninja Adventure",
  giay_phep: "CC0",
  rieng: false,
  goc_nhin: "top-down",
  chu_thich: `mẫu ${chu}`,
  co_hinh,
  anh: co_hinh ? `duyet/NV-01/${chu}.png` : null,
  co_goc: [16, 16],
  so_khung: 1,
  chu,
});

/** `duyet.json` rút gọn: hai nhóm cùng `id` (như dữ liệu thật), ba mã, mã thứ ba có phương án C không có hình. */
export function fixtureJson() {
  return {
    phien_ban: "1",
    nguon: { ninja: { ten: "Ninja Adventure" } },
    nhom: [
      {
        id: "14",
        kieu: "NV",
        tieu_de: "Nhóm A",
        to_cong_khai: "docs/art/huong-moi/10-nguoi-choi.png",
        ma: [
          {
            ma: "NV-01",
            doi_tuong: "Người chơi (nam)",
            moi: false,
            khuyen_nghi: "A",
            hien_tai: {
              ...variant("A"),
              nguon: "cur",
              ten_nguon: "Hiện tại",
              anh: "duyet/NV-01/hien-tai.png",
            },
            phuong_an: [variant("A"), variant("B"), variant("C")],
          },
          {
            ma: "NV-02",
            doi_tuong: "Người chơi (nữ)",
            moi: true,
            khuyen_nghi: "",
            hien_tai: { ...variant("A"), anh: "duyet/NV-02/hien-tai.png" },
            phuong_an: [variant("A"), variant("B"), variant("C")],
          },
        ],
      },
      {
        id: "14",
        kieu: "VP",
        tieu_de: "Nhóm B",
        to_cong_khai: "",
        ma: [
          {
            ma: "VP-01",
            doi_tuong: "Kiếm sắt",
            moi: false,
            khuyen_nghi: "",
            hien_tai: { ...variant("A"), anh: "duyet/VP-01/hien-tai.png" },
            phuong_an: [variant("A"), variant("B"), variant("C", false)],
          },
        ],
      },
    ],
  };
}

export function fixtureCatalog() {
  return buildCatalog(fixtureJson());
}

/** Thư mục tạm riêng cho một test (tự dọn bằng `cleanup`). */
export async function tmpDir(prefix = "duyet-test-") {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  return { dir, cleanup: () => fs.rm(dir, { recursive: true, force: true }) };
}

/** 8 byte chữ ký PNG + vài byte: đủ để máy chủ phục vụ như ảnh (test không giải mã). */
export const FAKE_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
