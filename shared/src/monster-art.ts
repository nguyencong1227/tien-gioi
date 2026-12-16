// Quái dùng lại hình có sẵn (QUYET_DINH_M3 mục 83 / 82, `docs/COT_TRUYEN.md` mục 11.5 A4): bộ kiểm cấu trúc của `MonsterKind.art`, nối `npm run check:content`.
// Trả danh sách chuỗi lỗi (rỗng = sạch), KHÔNG ném; nhận bảng làm tham số (mặc định bảng thật) để test thay bảng hỏng.
import { MONSTERS, type MonsterKind } from "./game";

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

export function monsterArtViolations(table: readonly MonsterKind[] = MONSTERS): string[] {
  const errs: string[] = [];
  const byId = new Map<string, MonsterKind>();
  for (const m of table) if (m && typeof m.id === "string" && !byId.has(m.id)) byId.set(m.id, m);
  for (const m of table) {
    if (m === null || typeof m !== "object" || !hasOwn(m, "art") || m.art === undefined) continue;
    const where = `quái ${String(m.id)}.art`;
    const art = m.art as unknown;
    if (art === null || typeof art !== "object" || Array.isArray(art)) {
      errs.push(`${where}: phải là đối tượng { like, tint? }`);
      continue;
    }
    const { like, tint } = art as { like?: unknown; tint?: unknown };
    if (typeof like !== "string" || like.length === 0) {
      errs.push(`${where}.like: phải là id quái`);
    } else if (like === m.id) {
      errs.push(`${where}.like: không được tự mượn chính mình`);
    } else {
      const target = byId.get(like);
      if (!target) errs.push(`${where}.like: quái "${like}" không có`);
      else if (target.art !== undefined)
        errs.push(
          `${where}.like: "${like}" cũng đang mượn hình (không chuỗi mượn: chỉ mượn quái có tranh thật)`,
        );
    }
    if (
      tint !== undefined &&
      !(typeof tint === "number" && Number.isInteger(tint) && tint >= 0 && tint <= 0xffffff)
    )
      errs.push(`${where}.tint: phải là số nguyên 0..0xffffff`);
  }
  return errs;
}
