// World giả và các hàm dựng tình huống cho test đơn vị của system (không cần server Colyseus).
import type { DongPhuView } from "@tien-gioi/shared";
import { legacyIdentity } from "../identity";
import {
  MONSTER_BY_ID,
  DEFAULT_MAP_ID,
  emptyInventory,
  getMap,
  newSoul,
  type FxMsg,
  type DmgMsg,
  type GameMap,
  type InvMsg,
  type QuestsMsg,
  type QuestRewardMsg,
  type WalletMsg,
  type DialogMsg,
  type WaypointListMsg,
  type FlyNotice,
  type ToastMsg,
  type RecoveryMsg,
  type ChatOut,
  type PartyMsg,
  type PartyInvitedMsg,
  type LimboMsg,
  type SoulMsg,
  type RebornMsg,
  type DungeonInviteMsg,
  type DungeonEndMsg,
  type DungeonFallenMsg,
  type TowerStateMsg,
  type DungeonStateMsg,
  type SectInvitedMsg,
  type SectHallMsg,
  type SectVaultMsg,
  type NetShieldMsg,
  type AmbushOfferMsg,
  type AmbushEndMsg,
  type AmbushStateMsg,
  KyNgoOfferMsg,
  ThanThucSyncMsg,
  TheCucMsg,
  TranDeltaMsg,
  type TranZonesMsg,
  type WorldBossMsg,
  type FinalChoiceStateMsg,
  type WardrobeMsg,
  type LifeInfo,
  defaultLook,
  encodeLook,
  type SectMsg,
  type SectPresenceMsg,
  type DuelInvitedMsg,
  type DuelStateMsg,
  type DuelEndMsg,
  type SkillsMsg,
  type StatusMsg,
  emptySkillBook,
  originMult,
} from "@tien-gioi/shared";
import { emptyLife } from "../store";
import { WorldState, Player, Monster } from "../schema";
import { World, type PlayerCtrl } from "../world";
import type { Hub } from "../hub";
import { applyStats } from "./progression";
import { syncPublicPos } from "./movement";

export function makeWorld(map: GameMap = getMap(DEFAULT_MAP_ID)!, hub?: Hub) {
  const fx: FxMsg[] = [];
  const waypointMsgs: { sid: string; msg: WaypointListMsg }[] = [];
  const toasts: { sid: string; msg: ToastMsg }[] = [];
  const flies: { sid: string; msg: FlyNotice }[] = [];
  const recoveries: { sid: string; msg: RecoveryMsg }[] = [];
  const sys: string[] = [];
  const theCucs: { sid: string | null; msg: TheCucMsg }[] = [];
  const tranZones: { sid: string; msg: TranZonesMsg }[] = [];
  const tranDeltas: TranDeltaMsg[] = [];
  const chats: { from: string; text: string; titleId?: string }[] = [];
  const invs: { sid: string; msg: InvMsg }[] = [];
  const quests: { sid: string; msg: QuestsMsg }[] = [];
  const questRewards: { sid: string; msg: QuestRewardMsg }[] = [];
  const skillMsgs: { sid: string; msg: SkillsMsg }[] = [];
  const statusMsgs: { sid: string; msg: StatusMsg }[] = [];
  const wallets: { sid: string; msg: WalletMsg }[] = [];
  const dialogs: { sid: string; msg: DialogMsg }[] = [];
  const parties: { sid: string; msg: PartyMsg }[] = [];
  const invited: { sid: string; msg: PartyInvitedMsg }[] = [];
  const chatsTo: { sid: string; msg: ChatOut }[] = [];
  const limbos: { sid: string; msg: LimboMsg }[] = [];
  const souls: { sid: string; msg: SoulMsg }[] = [];
  const reborns: { sid: string; msg: RebornMsg }[] = [];
  const dungeonInvites: { sid: string; msg: DungeonInviteMsg }[] = [];
  const dungeonEnds: { sid: string; msg: DungeonEndMsg }[] = [];
  const dungeonStates: { sid: string; msg: DungeonStateMsg }[] = [];
  const dungeonFallens: { sid: string; msg: DungeonFallenMsg }[] = [];
  const towerStates: { sid: string; msg: TowerStateMsg }[] = [];
  const duelInvites: { sid: string; msg: DuelInvitedMsg }[] = [];
  const duelStates: { sid: string; msg: DuelStateMsg }[] = [];
  const duelEnds: { sid: string; msg: DuelEndMsg }[] = [];
  const sects: { sid: string; msg: SectMsg }[] = [];
  const sectPresences: { sid: string; msg: SectPresenceMsg }[] = [];
  const sectInviteds: { sid: string; msg: SectInvitedMsg }[] = [];
  const sectVaults: { sid: string; msg: SectVaultMsg }[] = [];
  const sectHalls: { sid: string; msg: SectHallMsg }[] = [];
  const netShields: { sid: string; msg: NetShieldMsg }[] = [];
  const ambushOffers: { sid: string; msg: AmbushOfferMsg }[] = [];
  const ambushEnds: { sid: string; msg: AmbushEndMsg }[] = [];
  const ambushStates: { sid: string; msg: AmbushStateMsg }[] = [];
  const kyNgoOffers: { sid: string; msg: KyNgoOfferMsg }[] = [];
  const thanThucs: { sid: string; msg: ThanThucSyncMsg }[] = [];
  const dongPhus: { sid: string; msg: DongPhuView }[] = [];
  const linhThus: { sid: string; msg: unknown }[] = [];
  const worldBosses: { sid: string; msg: WorldBossMsg }[] = [];
  const finalChoiceStates: { sid: string; msg: FinalChoiceStateMsg }[] = [];
  const wardrobes: { sid: string; msg: WardrobeMsg }[] = [];
  const lifes: { sid: string; msg: LifeInfo }[] = [];
  const dmgs: DmgMsg[] = [];
  /** Số sát thương gửi RIÊNG cho chủ (sát thương theo giây): tách khỏi `dmgs` (gửi gần). */
  const dmgsTo: { sid: string; msg: DmgMsg }[] = [];
  const w = new World(
    new WorldState(),
    {
      fx: (m) => fx.push(m),
      dmg: (m) => dmgs.push(m),
      dmgTo: (sid, msg) => dmgsTo.push({ sid, msg }),
      sys: (t) => sys.push(t),
      theCuc: (sid, msg) => theCucs.push({ sid, msg }),
      tranZones: (sid, msg) => tranZones.push({ sid, msg }),
      tranDelta: (msg) => tranDeltas.push(msg),
      chat: (from, text, titleId) =>
        chats.push(titleId === undefined ? { from, text } : { from, text, titleId }),
      toast: (sid, msg) => toasts.push({ sid, msg }),
      fly: (sid, msg) => flies.push({ sid, msg }),
      recovery: (sid, msg) => recoveries.push({ sid, msg }),
      waypoints: (sid, msg) => waypointMsgs.push({ sid, msg }),
      inv: (sid, msg) => invs.push({ sid, msg }),
      quests: (sid, msg) => quests.push({ sid, msg }),
      questReward: (sid, msg) => questRewards.push({ sid, msg }),
      skills: (sid, msg) => skillMsgs.push({ sid, msg }),
      status: (sid, msg) => statusMsgs.push({ sid, msg }),
      wallet: (sid, msg) => wallets.push({ sid, msg }),
      dialog: (sid, msg) => dialogs.push({ sid, msg }),
      party: (sid, msg) => parties.push({ sid, msg }),
      partyInvited: (sid, msg) => invited.push({ sid, msg }),
      chatTo: (sid, msg) => chatsTo.push({ sid, msg }),
      limbo: (sid, msg) => limbos.push({ sid, msg }),
      soul: (sid, msg) => souls.push({ sid, msg }),
      reborn: (sid, msg) => reborns.push({ sid, msg }),
      dungeonInvite: (sid, msg) => dungeonInvites.push({ sid, msg }),
      dungeonEnd: (sid, msg) => dungeonEnds.push({ sid, msg }),
      dungeonState: (sid, msg) => dungeonStates.push({ sid, msg }),
      dungeonFallen: (sid, msg) => dungeonFallens.push({ sid, msg }),
      towerState: (sid, msg) => towerStates.push({ sid, msg }),
      duelInvited: (sid, msg) => duelInvites.push({ sid, msg }),
      duelState: (sid, msg) => duelStates.push({ sid, msg }),
      duelEnd: (sid, msg) => duelEnds.push({ sid, msg }),
      sect: (sid, msg) => sects.push({ sid, msg }),
      sectPresence: (sid, msg) => sectPresences.push({ sid, msg }),
      sectInvited: (sid, msg) => sectInviteds.push({ sid, msg }),
      sectVault: (sid, msg) => sectVaults.push({ sid, msg }),
      sectHall: (sid, msg) => sectHalls.push({ sid, msg }),
      netShield: (sid, msg) => netShields.push({ sid, msg }),
      ambushOffer: (sid, msg) => ambushOffers.push({ sid, msg }),
      ambushEnd: (sid, msg) => ambushEnds.push({ sid, msg }),
      ambushState: (sid, msg) => ambushStates.push({ sid, msg }),
      kyNgoOffer: (sid, msg) => kyNgoOffers.push({ sid, msg }),
      thanThuc: (sid, msg) => thanThucs.push({ sid, msg }),
      dongPhu: (sid, msg) => dongPhus.push({ sid, msg }),
      linhThu: (sid, msg) => linhThus.push({ sid, msg }),
      worldBoss: (sid, msg) => worldBosses.push({ sid, msg }),
      finalChoiceState: (sid, msg) => finalChoiceStates.push({ sid, msg }),
      wardrobe: (sid, msg) => wardrobes.push({ sid, msg }),
      life: (sid, msg) => lifes.push({ sid, msg }), // thọ nguyên: tin riêng cho chủ (mục 2.5)
    },
    map,
    hub,
  );
  return {
    waypointMsgs,
    w,
    fx,
    toasts,
    flies,
    recoveries,
    sys,
    theCucs,
    tranZones,
    tranDeltas,
    chats,
    invs,
    quests,
    questRewards,
    skillMsgs,
    statusMsgs,
    wallets,
    dialogs,
    parties,
    invited,
    chatsTo,
    limbos,
    souls,
    reborns,
    dungeonInvites,
    dungeonEnds,
    dungeonStates,
    dungeonFallens,
    towerStates,
    duelInvites,
    duelStates,
    duelEnds,
    sects,
    sectPresences,
    sectInviteds,
    sectVaults,
    sectHalls,
    netShields,
    ambushOffers,
    ambushEnds,
    ambushStates,
    kyNgoOffers,
    thanThucs,
    dongPhus,
    linhThus,
    worldBosses,
    finalChoiceStates,
    wardrobes,
    lifes,
    dmgs,
    dmgsTo,
  };
}

export function addPlayer(w: World, sid: string, realm = 0, tier = 0) {
  const p = new Player();
  p.name = sid;
  p.look = encodeLook(defaultLook("nam")); // như `onJoin`: người chơi thật luôn có ngoại hình (đo băng thông đúng)
  p.realm = realm;
  p.tier = tier;
  p.x = w.map.townPx.x + w.map.townPx.r + 400;
  p.y = w.map.townPx.y;
  applyStats(p, true);
  syncPublicPos(p);
  const c: PlayerCtrl = {
    save: { name: sid, secretHash: "", realm, tier, exp: 0, createdAt: "", updatedAt: "" },
    identity: legacyIdentity(sid),
    inputs: [],
    moveBudget: 4,
    posPhase: 0,
    nextSlash: 0,
    nextSword: 0,
    nextBreak: 0,
    nextChat: 0,
    lastHitAt: 0,
    deadAt: 0,
    inv: emptyInventory(),
    locked: [],
    itemCd: new Map(),
    quests: { active: [], done: [], daily: {} },
    skills: emptySkillBook(),
    skillCd: [0, 0, 0, 0],
    origin: "pham_gia",
    mult: originMult("pham_gia"),
    lifeId: `life-${sid}`,
    life: emptyLife(),
    soul: newSoul(sid.toLowerCase(), "t"),
    coin: 0,
    frac: { hp: 0, mp: 0, exp: 0, expAt: 0, sit: 0 },
  };
  w.state.players.set(sid, p);
  w.ctrl.set(sid, c);
  return { p, c };
}

export function addMonster(w: World, kind: string, x: number, y: number) {
  const def = MONSTER_BY_ID[kind];
  const id = `m${++w.monsterSeq}`;
  const m = new Monster();
  m.kind = kind;
  m.x = x;
  m.y = y;
  m.hp = def.hp;
  m.maxHp = def.hp;
  w.state.monsters.set(id, m);
  w.mctrl.set(id, {
    def,
    homeX: x,
    homeY: y,
    target: null,
    nextAttack: 0,
    wanderX: x,
    wanderY: y,
    nextWander: 0,
    damageBy: new Map(),
    hpFrac: 0,
    strideLeft: 0,
  });
  return { id, m, mc: w.mctrl.get(id)! };
}
