/** Kiểm bố cục khu dân cư trên địa hình THẬT của bản đồ (mục 114 điểm 7). Trả danh sách lỗi, rỗng là đạt. */
import { getMap, NPCS, PLAYER_RADIUS, T, TILE } from "@tien-gioi/shared";
import { chanCua, DUOI_NUOC, LAN_DA, NOI, PHU_DA } from "./do-lac-ha-rong";
import { BAC_NUOC, chanDo, nenMoi, trong, type BoCuc, type Hop } from "./bo-cuc";

/** Lưới dò (px) và khung tên NPC (px), cùng số với ca "nhãn NPC" của `ky-canh.test.ts`. */
const L = 8;
const NHAN = { w: 88, h: 40 };

/** Lưới chỗ đứng được: ô mới + phần chặn của nhà; cầu và sàn gỗ bắc trên nước thì đi được. */
export function luoiDi(bc: BoCuc, cu = false) {
  const map = getMap(bc.map)!;
  const { w, h } = map.def;
  const o = cu ? map.tiles : nenMoi(bc, map);
  const cau = cu ? [] : bc.nha.filter((c) => BAC_NUOC.includes(c.v)).map((c) => c.o);
  const chan = cu ? [] : bc.nha.flatMap((c) => c.chan ?? []);
  const oChan = new Uint8Array(w * h);
  // đồ to và đồ cảnh ngoài trấn: chặn người đi, nhưng không tính vào `oChan` (ở đó chỉ có địa hình và nhà)
  const doTo = new Uint8Array(w * h);
  if (!cu)
    for (const c of [...chanDo(bc), ...(bc.ngoai ?? []).flatMap(chanCua)])
      for (let y = c[1]; y < c[1] + c[3]; y++) doTo.fill(1, y * w + c[0], y * w + c[0] + c[2]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const t = o[y * w + x];
      const tac = t === T.Water || t === T.Tree || t === T.Rock;
      oChan[y * w + x] =
        (tac && !cau.some((c) => trong(c, x, y))) || chan.some((c) => trong(c, x, y)) ? 1 : 0;
    }
  const dung = (px: number, py: number) => {
    for (const a of [-PLAYER_RADIUS, PLAYER_RADIUS])
      for (const b of [-PLAYER_RADIUS, PLAYER_RADIUS]) {
        const x = Math.floor((px + a) / TILE);
        const y = Math.floor((py + b) / TILE);
        if (x < 0 || y < 0 || x >= w || y >= h || oChan[y * w + x]) return false;
        if (doTo[y * w + x]) return false;
      }
    return true;
  };
  const gw = (w * TILE) / L;
  const gh = (h * TILE) / L;
  const toi = new Uint8Array(gw * gh);
  const i0 = ((map.townPx.y / L) | 0) * gw + ((map.townPx.x / L) | 0);
  const q = [i0];
  toi[i0] = 1;
  while (q.length) {
    const i = q.pop()!;
    for (const k of [i - 1, i + 1, i - gw, i + gw]) {
      if (k < 0 || k >= toi.length || toi[k]) continue;
      if (!dung((k % gw) * L, Math.floor(k / gw) * L)) continue;
      toi[k] = 1;
      q.push(k);
    }
  }
  /** Từ tâm trấn đi bộ tới được chỗ này (sai số một bước lưới). */
  const denDuoc = (px: number, py: number) => {
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++)
        if (toi[(Math.round(py / L) + b) * gw + Math.round(px / L) + a]) return true;
    return false;
  };
  return { map, w, h, oChan, dung, denDuoc };
}

export function kiemBoCuc(bc: BoCuc): string[] {
  const loi: string[] = [];
  const g = luoiDi(bc);
  const { map, w, oChan } = g;
  const trongVung = (x: number, y: number) => bc.vung.some((v) => trong(v, x, y));
  if (!g.dung(map.townPx.x, map.townPx.y)) loi.push("điểm hồi sinh bị chặn");
  if (!trongVung(map.def.town.cx, map.def.town.cy)) loi.push("điểm hồi sinh ngoài vùng an toàn");
  // đường
  for (const d of bc.duong) {
    if (Math.min(d[2], d[3]) < 3) loi.push(`đường ${d} hẹp hơn 3 ô`);
    for (let y = d[1]; y < d[1] + d[3]; y++)
      for (let x = d[0]; x < d[0] + d[2]; x++)
        if (oChan[y * w + x]) loi.push(`đường ${d} bị chặn ở ô ${x},${y}`);
    if (!g.denDuoc((d[0] + d[2] / 2) * TILE, (d[1] + d[3] / 2) * TILE))
      loi.push(`đường ${d} không nối với trấn`);
  }
  // cổng dịch chuyển
  for (const p of map.portals) {
    const hr = bc.hienRa?.[p.id];
    const s = hr ? { x: hr[0] * TILE, y: hr[1] * TILE } : p.spawn;
    const kc = Math.hypot(s.x - p.x, s.y - p.y);
    if (kc <= p.r || kc > p.safeR)
      loi.push(`cổng ${p.id}: chỗ hiện ra cách tâm ${Math.round(kc)} px`);
    if (!g.dung(s.x, s.y) || !g.denDuoc(s.x, s.y))
      loi.push(`cổng ${p.id}: chỗ hiện ra không tới được trấn`);
    if (!g.denDuoc(p.x, p.y)) loi.push(`cổng ${p.id}: không đi tới được`);
  }
  // NPC
  const cua = NPCS.filter((n) => (n.mapId ?? "lac_ha") === bc.map).map((n) => n.id);
  for (const id of cua) if (!bc.npc[id]) loi.push(`NPC ${id} chưa có chỗ`);
  const ds = Object.entries(bc.npc);
  ds.forEach(([id, [x, y]], i) => {
    if (!cua.includes(id)) loi.push(`NPC lạ ${id}`);
    if (!trongVung(x, y)) loi.push(`NPC ${id} ngoài vùng an toàn`);
    if (!g.dung(x * TILE, y * TILE) || !g.denDuoc(x * TILE, y * TILE))
      loi.push(`NPC ${id} đứng chỗ không tới được`);
    if (Math.hypot(x * TILE - map.townPx.x, y * TILE - map.townPx.y) < 48)
      loi.push(`NPC ${id} đứng trên điểm hồi sinh`);
    for (const [id2, [a, b]] of ds.slice(i + 1)) {
      // cùng ngưỡng với `data-integrity.test.ts`: bấm nói chuyện không nhầm người
      if (Math.hypot(x - a, y - b) * TILE <= 64) loi.push(`${id} đứng sát ${id2}`);
      if (Math.abs(x - a) * TILE < NHAN.w && Math.abs(y - b) * TILE < NHAN.h)
        loi.push(`tên ${id} chồng tên ${id2}`);
    }
  });
  // nhà không đè nhau
  const khoi = bc.nha.flatMap((c) => (c.chan ?? []).map((r) => [c.ten, r] as const));
  khoi.forEach(([ten, a], i) => {
    for (const [ten2, b] of khoi.slice(i + 1))
      if (ten !== "tường" && ten2 !== "tường" && giao(a, b)) loi.push(`${ten} đè ${ten2}`);
  });
  // gốc cây, chân đồ đứng trên đất: không dưới nước, không trong nhà hay tường
  // (cây rừng mọc liền phía sau một gốc cây trồng thì không sao; đồ nổi như sen, thuyền thì ở dưới nước)
  const noi = (bc.ngoai ?? []).filter(
    ([v]) => ![NOI, PHU_DA, DUOI_NUOC, LAN_DA].some((l) => l.includes(v)),
  );
  const dat = (x: number, y: number) => Math.floor(y - 0.1) * w + Math.floor(x);
  for (const [ten, x, y] of [
    ...bc.cay.filter(([, x, y]) => map.tiles[dat(x, y)] !== T.Tree),
    ...bc.do,
    ...noi,
  ])
    if (oChan[dat(x, y)]) loi.push(`${ten} ở ${x},${y} không đứng trên đất`);
  for (const [ten, x, y] of bc.ngoai ?? []) {
    if (ten === "kc_thac") continue; // tựa vách đá, chân lấn xuống vũng nước: `dat-do-rong.test.ts` canh
    const nuoc = map.tiles[dat(x, y)] === T.Water;
    if (DUOI_NUOC.includes(ten) !== nuoc && (nuoc ? LAN_DA : DUOI_NUOC).includes(ten))
      loi.push(`${ten} ở ${x},${y} ${nuoc ? "rơi xuống" : "không ở dưới"} nước`);
    if (PHU_DA.includes(ten) && map.tiles[dat(x, y)] !== T.Rock)
      loi.push(`${ten} ở ${x},${y} không phủ lên ô đá`);
  }
  // ranh giới kín ngoài các cửa đã khai
  for (const [vx, vy, vw, vh] of bc.ngo ? [] : bc.vung)
    for (let y = vy; y < vy + vh; y++)
      for (let x = vx; x < vx + vw; x++) {
        if (oChan[y * w + x] || bc.cua.some((c) => trong(c, x, y))) continue;
        for (const [a, b] of [
          [x - 1, y],
          [x + 1, y],
          [x, y - 1],
          [x, y + 1],
        ] as const)
          if (
            !trongVung(a, b) &&
            !oChan[b * w + a] &&
            g.denDuoc((a + 0.5) * TILE, (b + 0.5) * TILE)
          )
            loi.push(`ranh giới hở ở ô ${x},${y}`);
      }
  return loi;
}
const giao = (a: Hop, b: Hop) =>
  a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

/**
 * Số ô săn quái (đi tới được, ngoài mọi khu an toàn và đệm 5 ô của `spawnMonster`), chia theo độ nguy hiểm: < 0,15 / < 0,3 / còn lại.
 * `giu` giữ công thức `dangerAt` cũ (đo từ tâm trấn); `mep` đo từ MÉP vùng mới với cùng độ dốc, nên vành săn cấp thấp dời ra ngoài thay vì bị trấn nuốt.
 */
export function baiSan(bc: BoCuc) {
  const map = getMap(bc.map)!;
  const { town, w, h } = map.def;
  const doc = Math.min(w, h) / 2 - town.r;
  const kc = (x: number, y: number) =>
    Math.min(
      ...bc.vung.map(([a, b, c, d]) =>
        Math.hypot(Math.max(a - x, 0, x - a - c), Math.max(b - y, 0, y - b - d)),
      ),
    );
  const dem = (cu: boolean, mep: boolean) => {
    const g = luoiDi(bc, cu);
    const n: [number, number, number] = [0, 0, 0];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [px, py] = [(x + 0.5) * TILE, (y + 0.5) * TILE];
        if (g.oChan[y * w + x] || !g.denDuoc(px, py) || map.inSafe(px, py, 160)) continue;
        const d = kc(x + 0.5, y + 0.5);
        if (!cu && d < 5) continue;
        const v = mep ? Math.min(1, d / doc) : map.dangerAt(px, py);
        n[v < 0.15 ? 0 : v < 0.3 ? 1 : 2]++;
      }
    return n;
  };
  return { truoc: dem(true, false), giu: dem(false, false), mep: dem(false, true) };
}
