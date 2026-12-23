/* global process */
// Sinh nền / thẻ tự làm (lô 2 của 137 mã GIU, mục 89, #2379) ra TRANG DUYỆT: `node client/scripts/nen/gen-nen.mjs --tu-lam [thư mục]`
// (mặc định `docs/art/tu-lam`): mỗi mã ghi `<mã>/T.png` + một phương án T trong `manifest.json`, giữ nguyên mọi mã khác, khoá sắp theo mã
// (cùng định dạng với `gen-assets.mjs --tu-lam`). `--xem <thư mục>`: thêm bản phóng x4 để xem. KHÔNG vào game: chưa tick T thì hình đang dùng giữ nguyên.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { dangNhap } from "./dang-nhap.mjs";
import { dauTruong } from "./dau-truong.mjs";
import { dinhSet } from "./dinh-set.mjs";
import { hoangTuyen } from "./hoang-tuyen.mjs";
import { theAmSuong } from "./the-am-suong.mjs";
import { theHacGiao } from "./the-hac-giao.mjs";
import { theHacPhong } from "./the-hac-phong.mjs";
import { theHanVan } from "./the-han-van.mjs";
import { theHanVuong } from "./the-han-vuong.mjs";
import { theLacHa } from "./the-lac-ha.mjs";
import { theLinhHu } from "./the-linh-hu.mjs";
import { theXichMang } from "./the-xich-mang.mjs";
import { theYeuVuong } from "./the-yeu-vuong.mjs";

/** Các nền tự làm: mã trang duyệt -> hàm vẽ + chú thích + ngày. Mã đã có thẻ ở `duyet.json` (hình hiện tại ở đó) nên chỉ thêm phương án T. */
export const NEN_TU_LAM = {
  "NEN-01": {
    ve: dangNhap,
    chu_thich:
      "màn đăng nhập 180x180 vẽ bằng mã: bình minh trên đỉnh núi, mặt trời ló sau núi xa, biển mây ba lớp, lầu gỗ hai tầng mái cong và cây thông cổ trên vách đá, hạc bay xa",
    ngay: "2026-12-21",
  },
  "NEN-02": {
    ve: theLacHa,
    chu_thich:
      "thẻ Lạc Hà Trấn 270x180 vẽ bằng mã: chiều xuân ấm, thị trấn nhà gỗ mái ngói bên kia sông, thuyền nhỏ có đèn, nước phản chiếu, hai cây đào hồng, núi xa có sương",
    ngay: "2026-12-21",
  },
  "NEN-03": {
    ve: theHacPhong,
    chu_thich:
      "thẻ Hắc Phong Cốc 270x180 vẽ bằng mã: hẻm núi xám lam trời u ám, vách đá phân tầng hai bên, lối mòn uốn vào sâu, tháp canh đá đổ nát trên mỏm vách, gió tro, quạ",
    ngay: "2026-12-21",
  },
  "NEN-04": {
    ve: theLinhHu,
    chu_thich:
      "thẻ Linh Hư Bí Cảnh 270x180 vẽ bằng mã: lòng hang lam ngọc, cột sáng từ khe trời, cụm tinh thể ngọc phát sáng, nấm sáng, hồ tĩnh phản chiếu, nhũ đá, đốm linh quang",
    ngay: "2026-12-21",
  },
  "NEN-05": {
    ve: theAmSuong,
    chu_thich:
      "thẻ Âm Sương Trạch 270x180 vẽ bằng mã: đầm lầy lục rêu chìm trong sương nhiều lớp, cây chết trơ cành có rêu rủ, gò rêu, lau sậy, nước tù phản chiếu, lửa ma lục",
    ngay: "2026-12-21",
  },
  "NEN-06": {
    ve: theHanVan,
    chu_thich:
      "thẻ Hàn Vân Lĩnh 270x180 vẽ bằng mã: băng nguyên lam trắng, núi tuyết răng cưa, hồ đóng băng có vệt nứt, bờ tuyết, đá phủ tuyết, thông phủ tuyết, tuyết rơi",
    ngay: "2026-12-21",
  },
  "NEN-07": {
    ve: theXichMang,
    chu_thich:
      "thẻ trùm Xích Mãng 180x180 vẽ bằng mã: trăn đỏ khổng lồ vằn sẫm cuộn khúc trên tảng đá rêu, cổ ngẩng cao lè lưỡi, cành đào hồng hai góc trên, núi đá đỏ nhọn sau sương chiều",
    ngay: "2026-12-21",
  },
  "NEN-08": {
    ve: theHacGiao,
    chu_thich:
      "thẻ trùm Hắc Giao 180x180 vẽ bằng mã: giao long đen vây gai sống lưng vồng mình trên bãi bùn rêu giữa đầm sương, cổ vươn cao há miệng nhe nanh, cây chết hai bên, nước phản chiếu",
    ngay: "2026-12-21",
  },
  "NEN-09": {
    ve: theHanVuong,
    chu_thich:
      "thẻ trùm Thiên Hàn Vương 180x180 vẽ bằng mã: người khổng lồ bằng băng cắt mặt như tinh thể, vương miện gai, mắt và lõi ngực sáng lam, viền sẫm + quầng hàn khí tách khỏi đêm bão tuyết, đứng giữa hồ băng, vách núi hai bên",
    ngay: "2026-12-21",
  },
  "NEN-10": {
    ve: theYeuVuong,
    chu_thich:
      "thẻ trùm Linh Hư Yêu Vương 180x180 vẽ bằng mã: hươu lông lam sẫm đứng nghiêng trên gờ đá trong hang ngọc, gạc ngọc phát sáng nhiều nhánh, bờm sáng ở cổ, tinh thể ngọc và nấm sáng hai bên",
    ngay: "2026-12-21",
  },
  "NEN-12": {
    ve: dauTruong,
    chu_thich:
      "nền đấu trường chặn đường 320x180 vẽ bằng mã: đèo núi hoang lúc hoàng hôn, đường đất uốn vào khe núi, bãi trống giữa, cờ đỏ rách trên cột nghiêng, cột đá mốc, xe hàng lật bánh gãy, cây khô, quạ",
    ngay: "2026-12-21",
  },
  "NEN-13": {
    ve: dinhSet,
    chu_thich:
      "nền trùm thế giới 320x180 vẽ bằng mã: đỉnh sét thiên kiếp, đêm bão tím, mắt mây kiếp xoáy có lõi sáng, sét giáng xuống đỉnh núi đá, hai nhánh sét phụ, đá vụn lơ lửng, nền đá cháy nứt sáng, mưa xiên",
    ngay: "2026-12-23",
  },
  "NEN-11": {
    ve: hoangTuyen,
    chu_thich:
      "Hoàng Tuyền 320x180 vẽ bằng mã: đêm tím, trăng quầng đỏ, cầu Nại Hà vòm đá qua sông Vong Xuyên, Quỷ Môn bên trái, điện Diêm La mờ bên phải, bỉ ngạn đỏ ven bờ, đèn hồn lam ngọc",
    ngay: "2026-12-21",
  },
};

export function ghiTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  for (const [ma, v] of Object.entries(NEN_TU_LAM)) {
    const s = v.ve();
    fs.mkdirSync(path.join(dir, ma), { recursive: true });
    fs.writeFileSync(path.join(dir, ma, "T.png"), s.toPNG());
    manifest.ma[ma] = {
      phuong_an: [
        {
          chu: "T",
          ten: "tự làm v1",
          anh: `${ma}/T.png`,
          chu_thich: v.chu_thich,
          co_goc: [s.w, s.h],
          so_khung: 1,
          ngay: v.ngay,
        },
      ],
    };
  }
  manifest.ma = Object.fromEntries(
    Object.entries(manifest.ma).sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  const text = JSON.stringify(manifest, null, 2).replace(
    /\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g,
    "[$1, $2]",
  );
  fs.writeFileSync(file, `${text}\n`);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const arg = (k) => {
    const i = process.argv.indexOf(k);
    return i < 0
      ? null
      : process.argv[i + 1] && !process.argv[i + 1].startsWith("--")
        ? process.argv[i + 1]
        : "";
  };
  const tuLam = arg("--tu-lam");
  if (tuLam !== null)
    ghiTuLam(
      path.resolve(tuLam || fileURLToPath(new URL("../../../docs/art/tu-lam", import.meta.url))),
    );
  const xem = arg("--xem");
  if (xem) {
    fs.mkdirSync(xem, { recursive: true });
    for (const [ma, v] of Object.entries(NEN_TU_LAM))
      fs.writeFileSync(path.join(xem, `${ma}-x4.png`), v.ve().scale(4).toPNG());
  }
}
