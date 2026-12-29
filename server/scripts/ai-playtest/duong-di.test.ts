// Bot chơi thử phải tới được mọi NPC bằng phím WASD, kể cả khi nhà chắn giữa (mục 114). Mô phỏng đúng vòng lặp của `walkToPoint`:
// mỗi nhịp 80 ms chọn điểm, chọn phím, đi một bước bằng `moveWithCollision` thật.
import { describe, expect, it } from "vitest";
import { GameMap, MAPS, PLAYER_RADIUS, TILE, getMap, npcsOfMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "../../../shared/src/map-files";
import { safeSpot } from "../../src/systems/movement";
import { diemKeTiep } from "./duong-di";
import { LECH_BO_QUA, NHIP_DI, walkKeysToward } from "./play";

adoptTiledMapFiles();

/** Quãng đi trong một nhịp 80 ms của người mới (150 px/giây) */
const BUOC = 12;
const GAN = 26; // `nearPx` mặc định của `walkToPoint`

type Diem = { x: number; y: number };

/** Số giây tới nơi (Infinity: hết 20 giây mà chưa tới) */
function di(map: GameMap, tu: Diem, dich: Diem, chon = diemKeTiep): number {
  let p = { x: tu.x, y: tu.y };
  for (let nhip = 0; nhip < 250; nhip++) {
    if (Math.hypot(dich.x - p.x, dich.y - p.y) < GAN) return nhip * 0.08;
    const d = chon(map, p, dich);
    const phim = walkKeysToward(d.x - p.x, d.y - p.y, LECH_BO_QUA).map((k) => k.code);
    const dx = Number(phim.includes("KeyD")) - Number(phim.includes("KeyA"));
    const dy = Number(phim.includes("KeyS")) - Number(phim.includes("KeyW"));
    const n = Math.hypot(dx, dy) || 1;
    p = map.moveWithCollision(p.x, p.y, (dx / n) * BUOC, (dy / n) * BUOC, PLAYER_RADIUS);
  }
  return Infinity;
}

/**
 * Mô phỏng `walkToPoint` CÙNG trễ phím `tre` nhịp (máy chủ bước 50 ms, bot đổi phím theo `NHIP_DI`, phím tới
 * sau `tre` bước) với mã điều hướng GỐC của `walkToPoint`: mỗi nhịp tính lại `diemKeTiep` từ vị trí mới (KHÔNG
 * hysteresis — l306 đã quét chứng minh mọi biến thể "giữ waypoint" đều kẹt NHIỀU HƠN mã gốc).
 * Trả true nếu tới `dich` trong hạn. Gương đúng vòng lặp của `walkToPoint` (play.ts) để răng bảo vệ mã thật.
 */
function diTre(map: GameMap, tu: Diem, dich: Diem, tre: number): boolean {
  let p = { x: tu.x, y: tu.y };
  let luot = 0,
    ke = 0;
  const cho: (readonly string[])[] = [];
  let bam: readonly string[] = [];
  let giu: readonly string[] = [];
  for (let t = 0; t < 400; t++) {
    if (Math.hypot(dich.x - p.x, dich.y - p.y) < GAN) return true;
    if (t * 50 >= ke) {
      ke += NHIP_DI[luot++ % NHIP_DI.length]!;
      // mã GỐC của walkToPoint: tính lại diemKeTiep MỌI nhịp đổi phím (KHÔNG hysteresis — l306 chứng minh
      // biến thể "giữ waypoint" là REGRESSION, kẹt NHIỀU HƠN; đó là đột biến chứng minh răng test này).
      const d = diemKeTiep(map, p, dich);
      bam = walkKeysToward(d.x - p.x, d.y - p.y, LECH_BO_QUA).map((k) => k.code);
    }
    cho.push(bam);
    if (cho.length > tre) giu = cho.shift()!;
    const dx = Number(giu.includes("KeyD")) - Number(giu.includes("KeyA"));
    const dy = Number(giu.includes("KeyS")) - Number(giu.includes("KeyW"));
    const n = Math.hypot(dx, dy) || 1;
    p = map.moveWithCollision(p.x, p.y, (dx / n) * 7.5, (dy / n) * 7.5, PLAYER_RADIUS);
  }
  return false;
}

/**
 * Các ca kẹt ĐÃ PHÂN LOẠI — giới hạn đã biết của heuristic `diemKeTiep` ở góc đường, KHÔNG phải lỗi dữ liệu trấn
 * (hành lang rộng, có đường thật, trễ=0 tới được) KHÔNG phải lỗi game (`diemKeTiep` chỉ dùng trong playtest tool).
 * l306 quét mọi cặp NPC × trễ {0,2,4} (~1413 ca) với mã gốc: CHỈ những ca này kẹt, tất cả ở bản đồ `uy_van`, do
 * `diemKeTiep` dao động giữa ô lên KHÔNG tới được và ô cùng hàng tại một góc (trễ phím khóa thành dao động ổn định).
 * Key = `${mapId}:${nguon}->${dich}:tre${tre}` — GẮN NGUỒN (C l307): nếu về sau ai sửa làm THÊM nguồn (TAM hay NPC
 * khác) đi tới 3 NPC góc này mà kẹt, cặp mới (khác nguồn) vẫn đỏ, KHÔNG bị lọt như key chỉ kèm đích.
 */
const KET_DA_PHAN_LOAI = new Set([
  "uy_van:dam_ba->tho_ren_uy_van:tre2",
  "uy_van:dam_ba->tho_ren_uy_van:tre4",
  "uy_van:tho_ren_uy_van->dam_ba:tre4",
  "uy_van:tho_ren_uy_van->dao_co_do_tin:tre2",
  "uy_van:tho_ren_uy_van->dao_co_do_tin:tre4",
]);

describe("diemKeTiep: bot chơi thử đi vòng qua nhà", () => {
  it("từ tâm trấn tới được MỌI NPC của mọi bản đồ, và từ NPC này sang NPC kia", () => {
    const hong: string[] = [];
    let so = 0;
    for (const { id } of MAPS) {
      const map = getMap(id)!;
      let tu: Diem = safeSpot(map, map.townPx.x, map.townPx.y);
      for (const n of npcsOfMap(id)) {
        const dich = { x: n.x, y: n.y + 20 };
        // NPC ngoài trấn (đường xa): bot không đi bộ tới, bỏ qua
        if (!map.inTown(n.x, n.y)) continue;
        so++;
        if (!Number.isFinite(di(map, tu, dich))) hong.push(`${id}: tới ${n.id}`);
        tu = safeSpot(map, dich.x, dich.y);
      }
    }
    expect(hong).toEqual([]);
    expect(so).toBeGreaterThan(20);
  });

  it("Trưởng trấn -> Hà lão: xuất phát lệch chỗ nào, phím tới trễ bao nhiêu cũng không kẹt ở góc nhà", () => {
    const map = getMap("lac_ha")!;
    const viTri = (id: string): Diem => npcsOfMap("lac_ha").find((n) => n.id === id)!;
    const tu = viTri("truong_tran");
    const den = viTri("duoc_su");
    const dich = { x: den.x, y: den.y + 20 };
    const ket: string[] = [];
    let so = 0;
    for (const tre of [0, 1, 2, 3, 4, 6])
      for (let ax = -24; ax <= 24; ax += 6)
        for (let ay = -24; ay <= 24; ay += 6) {
          let p = { x: tu.x + ax, y: tu.y + 20 + ay };
          if (Math.hypot(ax, ay) > GAN || map.circleBlocked(p.x, p.y, PLAYER_RADIUS)) continue;
          so++;
          // máy chủ đi từng bước 50 ms, bot đổi phím theo `NHIP_DI`, phím tới sau `tre` bước
          let luot = 0;
          let ke = 0;
          const cho: (readonly string[])[] = [];
          let bam: readonly string[] = [];
          let giu: readonly string[] = [];
          let toi = false;
          for (let t = 0; t < 400 && !toi; t++) {
            if (t * 50 >= ke) {
              ke += NHIP_DI[luot++ % NHIP_DI.length]!;
              const d = diemKeTiep(map, p, dich);
              bam = walkKeysToward(d.x - p.x, d.y - p.y, LECH_BO_QUA).map((k) => k.code);
            }
            cho.push(bam);
            if (cho.length > tre) giu = cho.shift()!;
            const dx = Number(giu.includes("KeyD")) - Number(giu.includes("KeyA"));
            const dy = Number(giu.includes("KeyS")) - Number(giu.includes("KeyW"));
            const n = Math.hypot(dx, dy) || 1;
            p = map.moveWithCollision(p.x, p.y, (dx / n) * 7.5, (dy / n) * 7.5, PLAYER_RADIUS);
            toi = Math.hypot(dich.x - p.x, dich.y - p.y) < GAN;
          }
          if (!toi) ket.push(`trễ ${tre}, lệch ${ax},${ay}: kẹt ở ${p.x | 0},${p.y | 0}`);
        }
    expect(so).toBeGreaterThan(100);
    expect(ket).toEqual([]);
  });

  it("mọi cặp NPC trễ phím: ca kẹt CHỈ giới hạn ở danh sách đã phân loại (#3177)", () => {
    // #3177: mô phỏng đi MỌI cặp NPC (nguồn = tâm trấn + mọi NPC) × NPC đích × trễ phím {0,2,4} (~1413 ca) với mã
    // điều hướng GỐC của walkToPoint. Răng: nếu ai đổi điều hướng làm THÊM ca kẹt mới (khác nguồn hoặc khác đích,
    // không có trong KET_DA_PHAN_LOAI) -> đỏ (đột biến ví dụ: thêm hysteresis "giữ waypoint" làm ~29 ca kẹt -> đỏ).
    //
    // Kết quả l306: CHỈ 5 ca kẹt, TẤT CẢ ở `uy_van`, là giới hạn đã PHÂN LOẠI của heuristic diemKeTiep ở góc đường
    // (KHÔNG phải dữ liệu trấn — hành lang rộng 7 ô, có đường thật, trễ=0 tới được; KHÔNG phải lỗi game). Đứng yên
    // trước khi thêm ca mới vào KET_DA_PHAN_LOAI — mỗi ca phải kèm bằng chứng phân loại như comment của set đó.
    const ket: string[] = [];
    let so = 0;
    for (const { id } of MAPS) {
      const map = getMap(id)!;
      const npcs = npcsOfMap(id).filter((n) => map.inTown(n.x, n.y));
      // nguồn: tâm trấn (gán "TAM") + mọi NPC (gán n.id) — gắn nhãn để key ca kẹt kèm nguồn, tránh lọt hồi quy cùng đích
      const nguon: ({ ten: string } & Diem)[] = [
        { ten: "TAM", ...safeSpot(map, map.townPx.x, map.townPx.y) },
        ...npcs.map((n) => ({ ten: n.id, ...safeSpot(map, n.x, n.y) })),
      ];
      for (const tu of nguon) {
        if (map.circleBlocked(tu.x, tu.y, PLAYER_RADIUS)) continue;
        for (const n of npcs) {
          const dich = { x: n.x, y: n.y + 20 };
          if (Math.hypot(tu.x - dich.x, tu.y - dich.y) < GAN) continue; // bỏ cặp trùng/kề
          for (const tre of [0, 2, 4]) {
            so++;
            if (!diTre(map, tu, dich, tre)) ket.push(`${id}:${tu.ten}->${n.id}:tre${tre}`);
          }
        }
      }
    }
    expect(so).toBeGreaterThan(1000);
    // ca kẹt KHÔNG được vượt quá danh sách đã phân loại; in ra để dễ thấy ca mới nếu có
    const moi = ket.filter((k) => !KET_DA_PHAN_LOAI.has(k));
    if (moi.length) console.error("[#3177] ca kẹt MỚI chưa phân loại: " + moi.join(", "));
    expect(moi).toEqual([]);
  });

  it("nhà chắn giữa: đi thẳng thì kẹt, đi vòng thì tới", () => {
    const goc = MAPS[0]!;
    const cx = goc.town.cx;
    const cy = goc.town.cy;
    // bức tường ngang dài 7 ô, ngay phía bắc tâm trấn 2 ô, hai đầu gập xuống (giữ phím thẳng thì chui vào túi)
    const map = new GameMap({
      ...goc,
      id: "thu_duong_di",
      walls: [
        { x: cx - 3, y: cy - 3, w: 7, h: 1 },
        { x: cx - 3, y: cy - 2, w: 1, h: 2 },
        { x: cx + 3, y: cy - 2, w: 1, h: 2 },
      ],
    });
    const tu = { x: map.townPx.x, y: map.townPx.y };
    const dich = { x: tu.x, y: tu.y - 5 * TILE };
    expect(di(map, tu, dich, (_m, _t, d) => d)).toBe(Infinity);
    expect(di(map, tu, dich)).toBeLessThan(8);
  });

  it("đường thông thì trả đúng đích", () => {
    const map = getMap(MAPS[0]!.id)!;
    const tu = { x: map.townPx.x, y: map.townPx.y };
    const dich = { x: tu.x + 10, y: tu.y };
    expect(diemKeTiep(map, tu, dich)).toEqual(dich);
  });
});
