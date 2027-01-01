// Một tick của thế giới (TICK_MS). WorldRoom gọi mỗi tick; benchmark (server/src/perf) gọi y hệt.
import { tickFlight } from "./flight";
import type { World } from "../world";
import { INPUT_BACKLOG_WARN, POS_SYNC_EVERY_TICKS, applyInputs, syncPublicPos } from "./movement";
import { tickRespawn } from "./combat";
import { tickMonsters } from "./monsters";
import { tickRecovery } from "./progression";
import { tickLinhThu } from "./linh-thu";
import { tickLoot } from "./loot";
import { tickParty } from "./party";
import { tickDungeonRun, tickDungeons } from "./dungeon";
import { tickTowerRun } from "./tower";
import { tickDuels } from "./duel";
import { tickSect } from "./sect";
import { tickStatuses } from "./status";
import { tickBolts } from "./bolt";
import { tickPBolts } from "./pbolt";
import { tickObjects } from "./objects";
import { tickWindup } from "./windup";
import { tickTreasure } from "./treasure";
import { tickNetGuard } from "./net-guard";
import { tickAmbush, trackAmbushWalk } from "./ambush";
import { tickKyNgo } from "./ky-ngo";
import { discoverWaypoints } from "./waypoint";
import { tickArena } from "./arena";
import { tickWorldBoss } from "./world-boss";
import { tickTranPhap } from "./tran-phap";
import { tickTheCuc } from "./the-cuc";
import { tickHiddenZones } from "./hidden-zone";
import { lifeAges, sendLifeIfChanged } from "./tho-nguyen-msg";
import { ageFromMy, greyLevelOf, thoMinutesPerYear } from "@tien-gioi/shared";

export function tickWorld(w: World, dtMs: number) {
  const dt = dtMs / 1000;
  w.state.players.forEach((p, sid) => {
    const c = w.ctrl.get(sid);
    if (!c) return;
    if (c.windup !== undefined) tickWindup(w, sid, p, c); // chiêu vận (CT5): huỷ / đáp TRƯỚC các return sớm (chết, Hoàng Tuyền, hồn lìa xác vẫn phải huỷ vận)
    if (c.beatMs !== undefined || c.shieldUntil !== undefined) tickNetGuard(w, sid, c); // mục 33: im lặng -> hồn lìa xác, hết hạn hộ thể (client cũ không tốn gì)
    if (w.kyNgo !== null) tickKyNgo(w, sid, p, c); // kỳ ngộ (mục 121 B1); trước các return sớm: chết / Hoàng Tuyền phải đóng hộp
    if (c.limbo) return; // ở Hoàng Tuyền: không hồi sinh theo đồng hồ, chỉ đầu thai khi người chơi chọn
    if (p.dead) return tickRespawn(w, p, c);
    if (w.ghosts.size > 0 && w.ghosts.has(sid)) return; // hồn lìa xác: đứng yên, không hồi phục, không tu luyện
    c.life.playMs += dtMs; // thời gian chơi thật của kiếp (không tính chết, hồn lìa xác)
    // Thọ nguyên (mục 118, lát 2): tuổi trôi CHỈ khi cờ bật VÀ ở NGOÀI trấn (không trong trấn / đệm cổng, `inSafe`).
    // `ageMy` cộng phần nghìn năm theo `thoMinutesPerYear` cảnh giới; `outMs` ghi ms ngoài trấn theo cảnh giới để đo đợt 1 + chỉnh tốc độ (mục 2.3).
    // Luyện Hư trở lên (`thoMinutesPerYear` undefined): không thọ tối đa → không già, bỏ qua. Cờ `off` thì không tốn gì.
    const ages = w.thoNguyen !== "off" && lifeAges(w, c);
    if (ages) {
      const perYear = thoMinutesPerYear(p.realm);
      if (perYear !== undefined && perYear > 0 && !w.map.inSafe(p.x, p.y)) {
        c.life.ageMy = (c.life.ageMy ?? 0) + dtMs / (60 * perYear);
        if (c.life.outMs) c.life.outMs[p.realm] += dtMs;
      }
    }
    sendLifeIfChanged(w, sid, p, c); // thọ nguyên: gửi tuổi / thọ / tóc cho CHỦ khi đổi (cờ off thì thoát ngay, không tốn gì)
    // Thọ nguyên: mức tóc bạc CÔNG KHAI (Player.grey uint8 0..3) — người khác nhận qua state chung. Ghi CHỈ khi ĐỔI (hiếm: tuổi trôi qua
    // ngưỡng 60/75/90% thọ, hoặc lên cảnh giới làm tỉ số giảm → tóc đen lại). Cờ off → luôn 0. Không phụ thuộc inSafe: lên cảnh giới trong trấn cũng cập nhật.
    if (w.thoNguyen !== "off") {
      // Không già được (cờ `gm`, người thường hoặc GM đã trả bản chụp) thì tóc đen
      const stage = ages ? greyLevelOf(ageFromMy(c.life.ageMy ?? 0), p.realm) : 0;
      if (p.grey !== stage) p.grey = stage;
    }
    if (w.flight !== undefined) tickFlight(w, sid, p, c);
    w.inputStats.dropped += applyInputs(w.map, p, c, dtMs); // ngân sách bước theo thời gian thật (`dtMs` đồng hồ phòng), không +1 mỗi tick; input cũ vượt backlog bị bỏ (mục 41)
    if (w.map.waypoints.length > 0 && !p.fly) discoverWaypoints(w, sid, p, c); // mục 131: tới gần thì mở điểm dịch chuyển
    if (w.ambush !== null && !p.fly) trackAmbushWalk(w, sid, p, c); // chặn đường (mục 52): cộng quãng đi THẬT sau khi áp input; tính năng tắt thì không tốn gì
    if (c.inputs.length >= INPUT_BACKLOG_WARN) w.inputStats.backlogTicks++;
    if ((w.tick + c.posPhase) % POS_SYNC_EVERY_TICKS === 0) syncPublicPos(p);
    if (!w.duels.has(sid)) tickRecovery(w, sid, p, c, dt); // trong trận thách đấu: không hồi khí huyết / linh lực, không đả tọa
    // Pháp bảo (M7.4): khiên tự dựng, hồi khi đứng yên; không mặc thì không tốn gì. Trong trận thách đấu: KHÔNG chạy (cùng nguyên tắc khoá hồi phục của `tickRecovery`;
    // review B ở #594: Định Tâm Chung từng hồi máu giữa trận). Sau trận khiên dựng lại ngay (`nextShieldAt` đã qua).
    if ((p.treasure || c.treasure) && !w.duels.has(sid)) tickTreasure(w, sid, p, c, dt);
  });
  tickStatuses(w, dt); // trước quái: quái chết vì sát thương theo giây thì không còn bị cập nhật
  tickMonsters(w, dt);
  tickBolts(w, dt); // đạn của quái tầm xa (M7.3): sau quái (quái vừa bắn thì đạn bay ngay tick sau)
  tickObjects(w); // vật thể bền của người chơi (CT4): vùng / bẫy / hào quang / tượng, tới nhịp thì tác dụng quái; không có thì thoát ngay
  tickPBolts(w); // đạn của người chơi (CT3): sau quái (quái đã đi / chết trong tick này thì đạn tới nơi tính theo đó)
  tickLoot(w);
  tickLinhThu(w); // cờ tắt thì về ngay
  tickParty(w);
  tickDungeons(w);
  tickDungeonRun(w);
  tickTowerRun(w); // Vô Nhai Uyên (T2.2): hạn / thắng / thua theo từng tầng của run tháp; phòng thường và bí cảnh thoát ngay
  tickDuels(w);
  tickSect(w);
  tickArena(w, dtMs); // đấu trường chặn đường (mục 52): chỉ phòng đấu trường, phòng thường thoát ngay
  tickWorldBoss(w); // trùm thế giới theo giờ (M9.4): mọi phòng gọi, sổ chỉ cho một lần mỗi nhịp làm việc; không có lịch thì thoát ngay
  tickTheCuc(w); // thế cục (mục 121 B2): cờ tắt thì thoát ngay
  tickTranPhap(w); // trận pháp (mục 121 B5): gỡ trận hết hạn
  tickAmbush(w, dtMs); // hộp thoại chặn đường: hết giờ / huỷ / đóng băng khi hồn lìa xác (không có hộp thoại nào thì thoát ngay)
  tickHiddenZones(w); // vùng ẩn: phòng không có vùng thì thoát ngay
  w.interest.update(w); // sau cùng: dựa trên vị trí mới của tick này
  w.tick++;
}
