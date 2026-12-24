// Thêm thẻ trang duyệt cho TRÙM MỚI: `npx tsx client/scripts/art/them-the-trum.ts`. Mỗi trùm trong `MONSTERS` cần đúng một thẻ `T-nn` ở `docs/art/huong-moi/duyet.json` (test `duyet-json.test.ts`);
// trùm chưa có mã nhận số ở CUỐI bảng `ma-co-dinh.json` (mã đã giao người dùng không bao giờ đổi nghĩa, dù trùm mới chèn ở đâu trong `MONSTERS`).
// Quái thường, NPC, vật phẩm, chiêu mới KHÔNG cần thẻ ở đây: Dev I cấp mã lúc vẽ và khai ở `docs/art/tu-lam/manifest.json`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MONSTERS } from "../../../shared/src/index";

export interface HinhHienTai {
  nguon: string;
  ten_nguon: string;
  giay_phep: string;
  rieng: boolean;
  goc_nhin: string;
  chu_thich: string;
  co_hinh: boolean;
  anh: string | null;
  co_goc: number[] | null;
  so_khung: number;
}
export interface The {
  ma: string;
  doi_tuong: string;
  moi: boolean;
  hien_tai: HinhHienTai;
}
export interface DuyetJson {
  phien_ban: number;
  ghi_chu: string;
  nhom: { id: string; kieu: string; tieu_de: string; ma: The[] }[];
}
export interface MaTable {
  _ghi_chu: string;
  dong_bang: {
    commit: string;
    vp_toi_da: number;
    hu_toi_da: number;
    t_toi_da: number;
    q_toi_da: number;
    n_toi_da: number;
  };
  mo_coi: Record<string, string>;
  vp: Record<string, number>;
  hu: Record<string, number>;
  t: Record<string, number>;
  q: Record<string, number>;
  n: Record<string, number>;
}

/** Ghi danh mục: mỗi mã MỘT dòng gọn để diff dễ đọc (tệp nằm trong `.prettierignore`). */
export function dongDuyet(d: DuyetJson): string {
  const nhom = d.nhom.map(({ ma, ...g }) => {
    const the = ma.map((m) => JSON.stringify(m)).join(",\n");
    return `${JSON.stringify(g).slice(0, -1)},"ma":[\n${the}\n]}`;
  });
  return `{\n"phien_ban":${d.phien_ban},\n"ghi_chu":${JSON.stringify(d.ghi_chu)},\n"nhom":[\n${nhom.join(",\n")}\n]\n}\n`;
}

/** Bản mới của danh mục + bảng mã sau khi thêm thẻ cho mọi trùm chưa có (không sửa bản gốc); `them` = các mã vừa thêm. */
export function themTheTrum(
  duyet: DuyetJson,
  bang: MaTable,
  monsters: readonly { id: string; name: string; boss?: boolean }[],
) {
  const moi = structuredClone(duyet);
  const t = { ...bang.t };
  const nhom = moi.nhom.find((g) => g.kieu === "T");
  if (!nhom) throw new Error("duyet.json: thiếu nhóm trùm (kieu T)");
  const them: string[] = [];
  for (const m of monsters) {
    if (!m.boss) continue;
    t[m.id] ??= Math.max(0, ...Object.values(t)) + 1;
    const ma = `T-${String(t[m.id]).padStart(2, "0")}`;
    if (nhom.ma.some((x) => x.ma === ma)) continue;
    them.push(ma);
    nhom.ma.push({
      ma,
      doi_tuong: m.name,
      moi: true,
      hien_tai: {
        nguon: "cur",
        ten_nguon: "Hiện tại",
        giay_phep: "của nhóm (vẽ bằng mã)",
        rieng: false,
        goc_nhin: "top-down 4 hướng",
        chu_thich: "hiện tại (thân) + thẻ ảnh AI",
        co_hinh: false,
        anh: null,
        co_goc: null,
        so_khung: 0,
      },
    });
  }
  return { duyet: moi, bang: { ...bang, t }, them };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../../docs/art/huong-moi",
  );
  const [fd, fm] = [path.join(dir, "duyet.json"), path.join(dir, "ma-co-dinh.json")];
  const doc = (f: string) => JSON.parse(fs.readFileSync(f, "utf8"));
  const r = themTheTrum(doc(fd) as DuyetJson, doc(fm) as MaTable, MONSTERS);
  if (r.them.length > 0) {
    fs.writeFileSync(fd, dongDuyet(r.duyet));
    fs.writeFileSync(fm, `${JSON.stringify(r.bang, null, 2)}\n`);
  }
  console.log(r.them.length > 0 ? `Đã thêm thẻ: ${r.them.join(", ")}` : "Không có trùm mới.");
}
