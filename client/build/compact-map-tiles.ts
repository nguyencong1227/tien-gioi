// Lớp ô của `shared/maps/*.logic.json` vào gói client dưới dạng CHUỖI chữ số ("6661...") thay cho mảng `[6,6,6,1,...]`: chunk `map-files` nhỏ đi ~5 KiB gzip.
// Lúc chạy giải ra ĐÚNG mảng số cũ nên `shared/` không phải biết. Chỉ `vite build`; dev, test và máy chủ đọc thẳng tệp JSON.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

const DUOI = ".logic.json";
/** Mã ảo không được kết thúc bằng `.json`, kẻo plugin JSON của Vite đọc mã JS này như JSON. */
const TRUOC = "\0ban-do-gon:";

interface Lop {
  data?: unknown;
}

/** Mô-đun JS tương đương `export default <json>`. Lớp có ô không phải một chữ số (0..9) giữ nguyên mảng. */
export function compactMapModule(json: string): string {
  const m = JSON.parse(json) as { layers?: Lop[] };
  const giai: string[] = [];
  m.layers?.forEach((l, i) => {
    if (!Array.isArray(l.data) || !l.data.length) return;
    if (!l.data.every((v) => Number.isInteger(v) && v >= 0 && v <= 9)) return;
    giai.push(`m.layers[${i}].data = Array.from("${l.data.join("")}", Number);`);
    l.data = 0; // giữ chỗ để thứ tự khoá không đổi
  });
  return `const m = ${JSON.stringify(m)};\n${giai.join("\n")}\nexport default m;\n`;
}

export function compactMapTiles(): Plugin {
  let so = 0;
  return {
    name: "compact-map-tiles",
    apply: "build",
    enforce: "pre",
    resolveId(source, importer) {
      if (!source.endsWith(DUOI) || !source.startsWith(".") || !importer) return null;
      return `${TRUOC}${path.resolve(path.dirname(importer), source)}.js`;
    },
    load(id) {
      if (!id.startsWith(TRUOC)) return null;
      const file = id.slice(TRUOC.length, -".js".length);
      this.addWatchFile(file);
      so++;
      return { code: compactMapModule(readFileSync(file, "utf8")), map: null };
    },
    buildEnd(err) {
      if (!err && so === 0)
        this.error("compact-map-tiles: không gặp tệp `.logic.json` nào (đổi cách nhập bản đồ?)");
    },
  };
}
