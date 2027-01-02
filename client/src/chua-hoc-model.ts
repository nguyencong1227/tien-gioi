// Mục gập "Chưa học" của bảng Công pháp kiểu mới (A giao 02/01/2027, Refs #3879): chiêu CHƯA học và kinh quyển của chúng lấy ở đâu
// (cửa hàng NPC bán, quái rơi). Lớp THUẦN (không DOM / Phaser) để test được; phần vẽ ở `panels/skills-moi.ts`, cùng chunk
// `menu-moi-cong-phap`. Chỉ ĐỌC dữ liệu `shared/` (`LEARNABLE_SKILLS`, `SHOPS`, `DROP_TABLES`): đổi bảng rơi / cửa hàng thì mục này tự đúng.
import {
  DEFAULT_MAP_ID,
  LEARNABLE_SKILLS,
  MONSTER_BY_ID,
  NPC_BY_ID,
  SHOPS,
  bookIdOf,
  elementOf,
  getMap,
  skillReqMet,
} from "@tien-gioi/shared";
import { needText } from "./skill-bar";
import { droppers, mapsSpawning, npcMapId } from "./quest-nav";
import { gradeName, skillGradeOf, skillStyleOf } from "./skill-meta";

/** Một chiêu chưa học, đủ để vẽ một hàng. */
export interface UnlearnedRow {
  id: string;
  name: string;
  /** Tên hệ ("Hỏa"), "" khi chiêu không thuộc hệ nào */
  element: string;
  elementId: string;
  grade: number;
  gradeName: string;
  style: string;
  /** Tên kinh quyển dạy chiêu (`SkillDef.bookName`) */
  book: string;
  /** Đủ cảnh giới để học + dùng ngay */
  reachable: boolean;
  /** "Cần đạt Trúc Cơ tầng 1" khi chưa đủ, không thì null */
  need: string | null;
}

/** Số nơi lấy sách ghi ra trên một hàng; còn dư gộp thành "và N nơi khác". */
export const SOURCE_SHOWN = 2;

/**
 * Chiêu học được trong game mà người chơi CHƯA học, xếp theo cảnh giới yêu cầu thấp -> cao (bậc rồi tầng): chiêu đủ cảnh giới của mình
 * (học ngay được) tự đứng đầu vì yêu cầu của chúng <= cảnh giới hiện tại; cùng yêu cầu thì phẩm thấp -> cao, cuối cùng theo tên (tiếng Việt).
 */
export function unlearnedRows(
  learned: ReadonlySet<string>,
  me: { realm: number; tier: number },
): UnlearnedRow[] {
  const out: { row: UnlearnedRow; realm: number; tier: number }[] = [];
  for (const def of LEARNABLE_SKILLS) {
    if (learned.has(def.id)) continue;
    const reachable = skillReqMet(def, me.realm, me.tier);
    const grade = skillGradeOf(def);
    out.push({
      realm: def.reqRealm,
      tier: def.reqTier,
      row: {
        id: def.id,
        name: def.name,
        element: elementOf(def.element)?.name ?? "",
        elementId: def.element,
        grade,
        gradeName: gradeName(grade),
        style: skillStyleOf(def),
        book: def.bookName,
        reachable,
        need: reachable ? null : needText(def),
      },
    });
  }
  out.sort(
    (a, b) =>
      a.realm - b.realm ||
      a.tier - b.tier ||
      a.row.grade - b.row.grade ||
      a.row.name.localeCompare(b.row.name, "vi"),
  );
  return out.map((x) => x.row);
}

const mapName = (id: string | undefined): string => (id ? (getMap(id)?.def.name ?? "") : "");

/** "Lạc Hà Trấn", hoặc "bí cảnh" khi quái không sinh ở bản đồ ngoài hoang nào (chỉ có trong bí cảnh / trận). */
function monsterWhere(monsterId: string): string {
  const names = mapsSpawning(monsterId)
    .slice(0, 2)
    .map((m) => mapName(m))
    .filter((n) => n !== "");
  return names.length > 0 ? names.join(" / ") : "bí cảnh";
}

const cache = new Map<string, readonly string[]>();

/**
 * Nơi lấy kinh quyển `bookId`, mỗi nơi một câu: cửa hàng trước ("Bán ở Dược Sư (Lạc Hà Trấn)"), rồi quái rơi theo tỉ lệ rơi giảm dần
 * ("Rơi từ Hôi Lang (Lạc Hà Trấn)"). Tra theo bản đồ nên chỉ gọi cho hàng đang hiện; kết quả nhớ lại theo id quyển.
 */
export function bookSources(bookId: string): readonly string[] {
  const hit = cache.get(bookId);
  if (hit) return hit;
  const out: string[] = [];
  for (const shop of SHOPS) {
    if (!shop.itemIds.includes(bookId)) continue;
    const npc = Object.hasOwn(NPC_BY_ID, shop.npcId) ? NPC_BY_ID[shop.npcId].name : shop.npcId;
    const where = mapName(npcMapId(shop.npcId) ?? DEFAULT_MAP_ID);
    out.push(where ? `Bán ở ${npc} (${where})` : `Bán ở ${npc}`);
  }
  for (const mon of droppers(bookId)) {
    const kind = Object.hasOwn(MONSTER_BY_ID, mon) ? MONSTER_BY_ID[mon] : undefined;
    out.push(`Rơi từ ${kind?.name ?? mon}${kind?.boss ? " (trùm)" : ""} · ${monsterWhere(mon)}`);
  }
  cache.set(bookId, out);
  return out;
}

/** Một dòng nơi lấy của chiêu `id`: hai nơi đầu + "và N nơi khác"; "" khi không tra được nơi nào (không xảy ra với dữ liệu hiện có, test giữ). */
export function sourceLine(skillId: string): string {
  const all = bookSources(bookIdOf(skillId));
  if (all.length === 0) return "";
  const shown = all.slice(0, SOURCE_SHOWN).join("; ");
  const rest = all.length - SOURCE_SHOWN;
  return rest > 0 ? `${shown}; và ${rest} nơi khác` : shown;
}
