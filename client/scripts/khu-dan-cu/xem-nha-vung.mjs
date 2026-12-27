// Tờ xem nhà theo vùng, đứng cạnh nhân vật thật để so cỡ (x2, đúng cỡ trong game).
// `node client/scripts/khu-dan-cu/xem-nha-vung.mjs [tệp png]`
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath, URL } from "node:url";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";
import { leuDa, nhaSan, nhaTuyet, nhaVan, raoCoc, thuyenQuan } from "./nha-vung.mjs";
import { leuQuy, nhaAi, nhaKiem, tuongKiem } from "./nha-vung-2.mjs";
import { congAi, leuLinh, soaiPhu, vongLauAi } from "./nha-ai.mjs";
import { nhaBang, nhaCao, nhaGau, nhaHo, nhaRan, nhaVuon } from "./nha-vung-3.mjs";
import { congTroi, dinhBang, dinhBia, kiemDuong, kiemLu, nhaDo, vanCac } from "./nha-vung-4.mjs";
import { dienTrai, hoiChai, tramNui } from "./nha-vung-5.mjs";
import { dienCao, hoLo, lauTrong, sanhGau, thapRan } from "./nha-vung-6.mjs";

const HANG = [
  [
    0x7f9a90,
    [nhaSan("am_suong", { rong: 4 }), nhaSan("am_suong", { rong: 5, do: "luoi", hat: 4 })],
  ],
  [
    0x5f7f86,
    [
      nhaSan("trieu_khu", { rong: 4, do: "luoi" }),
      nhaSan("trieu_khu", { rong: 5, hat: 3 }),
      thuyenQuan(),
    ],
  ],
  [0xd5e2ec, [nhaTuyet({ rong: 4 }), nhaTuyet({ rong: 5, hat: 3 }), nhaTuyet({ rong: 6, hat: 5 })]],
  [0x9a9468, [leuDa({ rong: 4 }), leuDa({ rong: 5, hat: 3 }), nhaVan(), raoCoc(3)]],
  [0xb8b8a0, [nhaAi({ rong: 4 }), nhaAi({ rong: 5, hat: 3 }), nhaAi({ rong: 4, tang: 2 })]],
  [
    0xb8b8a0,
    [
      leuLinh(),
      leuLinh({ mau: "lam", hat: 2 }),
      leuLinh({ rong: 4 }),
      leuLinh({ rong: 4, mau: "xam", mo: false, hat: 3 }),
    ],
  ],
  [0xb8b8a0, [soaiPhu(), congAi()]],
  [0xb8b8a0, [vongLauAi(), vongLauAi({ chuong: false, hat: 2 }), nhaAi({ rong: 5 })]],
  [
    0x4a4a60,
    [
      leuQuy({ rong: 3 }),
      leuQuy({ rong: 4, mau: "cham", hang: "mat_na", hat: 2 }),
      leuQuy({ rong: 5, mau: "huyet", hang: "sach", hat: 3 }),
    ],
  ],
  [0x8c9ca0, [kiemDuong(), kiemLu(), dinhBia()]],
  [0xb4d0e4, [congTroi(), dinhBang(), nhaDo()]],
  [0xb4d0e4, [vanCac(), nhaBang({ rong: 4 })]],
  [0x8c9ca0, [nhaKiem({ rong: 4 }), nhaKiem({ rong: 5, hat: 2 }), tuongKiem(6)]],
  [
    0x86a878,
    [nhaCao({ rong: 4 }), nhaCao({ rong: 5, hat: 2 }), nhaRan({ rong: 4 }), nhaRan({ rong: 3 })],
  ],
  [0x9c9a70, [nhaGau({ rong: 4 }), nhaGau({ rong: 5, hat: 2 }), nhaHo({ rong: 5 })]],
  [0xd5e2ec, [tramNui(), dienTrai()]],
  [0x7f9a90, [hoiChai(), thapRan()]],
  [0x86a878, [dienCao(), sanhGau()]],
  [0x9c9a70, [lauTrong(), hoLo()]],
  [0xb8d0dc, [nhaVuon({ rong: 4 }), nhaVuon({ rong: 5, hat: 2 }), nhaBang({ rong: 5 })]],
];
const [W, H] = [720, 360];
const to = new Surface(W, H * HANG.length);
HANG.forEach(([nen, ds], j) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) to.set(x, j * H + y, nen);
  let x = 12;
  for (const t of ds) {
    to.blit(t.s.scale(2), x, H * (j + 1) - 24 - t.h * 2);
    x += t.w * 2 + 16;
  }
  to.blit(
    composeFrame(SIZES.S, LOOKS[j % 2 ? "nu" : "nam"], "down", "idle", 0),
    100,
    H * (j + 1) - 56,
  );
});
const ra = process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/tu-lam/khu-dan-cu-nha-vung.png", import.meta.url)); // prettier-ignore
fs.writeFileSync(ra, to.toPNG());
