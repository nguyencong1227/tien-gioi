import { getDisplay } from "../gfx/display";
import { welcomeText } from "../welcome";
import { createFxSystem, type FxSystem } from "../gfx/fx/fx";
import { fxLayerDepth } from "../gfx/fx/fx-depth";
import { planCastFx } from "../gfx/fx/cast-fx";
import { spectacleOf } from "../gfx/fx/spectacle";
import { AuraLayer, dapPlanOf, flashPlanOf } from "../gfx/fx/aura";
import { shakeCamera } from "../gfx/fx/shake";
import { fxTuLam } from "../gfx/fx/fx-variant";
import { veVetChemGoc, veVetChemTuLam } from "../gfx/fx/vet-chem";
import { KyNgoBox } from "../ky-ngo-ui";
import { resetTheCuc, setTheCuc, theCucNow } from "../the-cuc-state";
import { veBieu } from "../the-cuc-bieu";
import type { TheCucCanh } from "../gfx/the-cuc/the-cuc-canh";
import { TranZones } from "../gfx/tran-phap/tran-zones";
import type { TranLayer } from "../gfx/tran-phap/tran-layer";
import { DongPhuPanel } from "../dong-phu-ui";
import { setTranLive } from "../tran-phap-state";
import { TilePoolLayer } from "../gfx/map-pool/tile-pool";
import { tilePoolWanted } from "../gfx/map-pool/tile-window";
import { TranChip, type ChipTran } from "../tran-phap-ui";
import { LinhThuPanel } from "../linh-thu-ui";
import {
  PIP_ROW_Y,
  PIP_ROW_Y_BOSS,
  drawPips,
  MARK_ICON_R,
  markRow,
  monsterHeadR,
  PIP_R,
  pipRowTop,
  pipsLabel,
  pipsOf,
  targetLabelRise,
} from "../monster-status";
import { parseChainPts, planChainFx, planComboBurst } from "../gfx/fx/ct2-fx";
import { TelegraphLayer } from "../gfx/fx/telegraph-layer";
import { loadWarnArt, makeWarnImage } from "../gfx/fx/warn-art";
import { WARN_MAX_MS } from "../gfx/fx/telegraph";
import { PBoltLayer } from "../gfx/fx/pbolt-layer";
import { WindupLayer, type WindupWatchResult } from "../gfx/fx/windup-layer";
import { PersistLayer, type PersistAnchor } from "../gfx/fx/persist-layer";
import { browserHuIoDeps, createHuTextureIo } from "../gfx/fx/hu-io";
import { CtLayer } from "../gfx/fx/ct-layer";
import { CtTextures } from "../gfx/fx/ct-textures";
import { mauVienChieu } from "../gfx/fx/hu-vien";
import { HuLayer } from "../gfx/fx/hu-layer";
import { NpcDtLayer } from "../gfx/npc/npc-dt-layer";
import { DAU_CHU_Y, netChu, NHAN_HIEU_Y, NHAN_TEN_Y, QUEST_MARK_Y } from "../gfx/npc/npc-nhan";
import { HuTextures } from "../gfx/fx/hu-textures";
import { TrLayer, type TrOwn, type TrSceneLike } from "../gfx/fx/tr-layer";
import { TrTextures } from "../gfx/fx/tr-textures";
import { parsePersist, parsePersistEnd, persistPlan, planPersistPop } from "../gfx/fx/persist-fx";
import { planWindup, type WindupPlan } from "../gfx/fx/windup-fx";
import { parsePBolt, pboltEnd, pboltPlan, planPBoltEnd } from "../gfx/fx/pbolt-fx";
import { recipeIds } from "../gfx/fx/recipes";
import {
  planSlashEdges,
  planSwordBeam,
  QI_HALF_LEN,
  qiPointsFor,
  slashEdgesFor,
  type FxPoint,
} from "../gfx/fx/skill-fx";
import { motePriority, nextMoteAt, planBreakFail, planLevelUp } from "../gfx/fx/cultivation-fx";
import {
  PORTAL_SWIRL_INTERVAL_MS,
  glintIntervalMs,
  lootGlints,
  nextDueAt,
  planLootDrop,
  planLootPickup,
  portalSwirlPoints,
  rarityTint,
} from "../gfx/fx/world-fx";
import {
  healAmount,
  healNumber,
  isMonsterDeath,
  isMyHit,
  planHitFx,
  planHitNumber,
  PLAYER_NUMBER_DY,
  planMonsterDeath,
  type HitInput,
  type MyAttack,
} from "../gfx/fx/combat-fx";
import { PORTAL_ANCHOR, PORTAL_FRAME, depthByPortal, portalPlace } from "../gfx/portal/portal-art";
import { loadPortalSheet } from "../gfx/portal/portal-sheet";
import { DungeonGate } from "../gfx/dungeon-gate/dungeon-gate";
import type { BossMoments } from "../gfx/boss-moment/boss-moments";
import type { PlayerMoment, PlayerMoments } from "../gfx/player-moment/player-moments";
import {
  MomentQueue,
  PICKUP_WINDOW_MS,
  QUEST_DONE_DELAY_MS,
  pickupMoment,
} from "../gfx/player-moment/moment-queue";
import { MON_SLASH_SCALE, monSlash } from "../gfx/mon-fx/frames";
import { MonFx } from "../gfx/mon-fx/mon-fx-gate";
import { GATE_MAP, GATE_NPC } from "../gfx/dungeon-gate/gate-art";
import { HALO_Y, haloArt, QUEST_ART, type MarkArt } from "../gfx/mark/mark-art";
import { loadMarkSheets, markKey, wearMark } from "../gfx/mark/mark-sheet";
import { nuaKhung } from "../gfx/strip-sheet";
import { getQuality, onQualityChange } from "../gfx/quality";
import { QUAI_CHIM_NEN, VienQuai } from "../gfx/anim/vien-quai";
import { MonMotionTracker, monFrameName, type MonMotionDef } from "../gfx/anim/mon-motion";
import {
  MOTION,
  loadMotionPack,
  motionPacksToRelease,
  motionTierAllowed,
  releaseMotionTextures,
  type MotionPack,
} from "../gfx/anim/mon-motion-pack";
import {
  getRendererKind,
  overlayFlags,
  rendererKindOf,
  setRendererKind,
} from "../gfx/renderer-kind";
import { registerPerfStat } from "../gfx/perf-overlay";
import {
  OCCLUDER_CELL_PX,
  OccluderGrid,
  OcclusionFader,
  occluderMinTiles,
  type OccSubject,
  type Occluder,
} from "../gfx/scenery/occlusion";
import { LootDepth, chonNhan, laNguonBaoDon, nguoiTruocQuai } from "../gfx/scenery/loot-depth";
import { CatKhung, datSau } from "../gfx/scenery/cat-khung";
import { SceneryJob } from "../gfx/scenery/scenery-job";
import { sceneryFromPackJson, sceneryPackPath } from "../gfx/scenery/scenery-pack";
import { npcSpotsOf } from "../gfx/scenery/scenery-place";
import {
  nudgeTiles,
  planFloorTiles,
  planRocks,
  planTallTiles,
  spriteObjects,
  tileGridOf,
  type GridTile,
  type TileGrid,
} from "../gfx/scenery/scenery-tile";
import { sceneryMode, tempCatalog, type TempLook } from "../gfx/scenery/scenery-temp";
import { planSceneryFx, sceneryFxEnabled, type FxEmitter } from "../gfx/scenery/scenery-fx";
import { hash01 } from "../gfx/map-decor";
import { sceneryAwaitingApproval } from "../gfx/scenery/scenery-approval";
import {
  TreeSpriteCache,
  treeJitter,
  blockingScenes,
  frameInsideImage,
  occluderOfImage,
  spriteOriginX,
} from "../gfx/scenery/scenery-sprite";
import type {
  PlacedScenery,
  SceneryCatalog,
  SceneryFrame,
  ScenerySet,
} from "../gfx/scenery/scenery-types";
import { buildDecorGrid } from "../gfx/map-decor";
import { hiddenMapArt } from "../gfx/hidden-map-art";
import {
  DRESS_FLOOR_DEPTH,
  planMapProps,
  propPackId,
  propPackPaths,
  propSheetFromJson,
  propTextureKey,
  type PropSheet,
} from "../gfx/map-props";
import {
  VISUAL_TILE,
  fetchVisualJson,
  loadVisualTexture,
  mapVisualEnabled,
  onMapVisualPref,
  sanitizeVisualMap,
  visualImageFits,
  visualPackPaths,
  visualFadePlan,
  visualOverDepth,
  visualTreeSpots,
  visualWithoutTreeTiles,
  VISUAL_TREE_FRAME,
  VISUAL_TREE_FRAME_NAME,
  visualRows,
  visualTextureKey,
  type VisualMap,
} from "../gfx/map-visual";
import {
  isPrivatePackDefId,
  mapArtId,
  mapPackId,
  mapsNearPortals,
  neighborMapIds,
  packs,
  privatePackDefId,
} from "../gfx/packs";
import { PRIVATE_MAP_PACKS } from "../gfx/private-art";
import {
  PRIVATE_TILESET_KEY,
  loadPrivateTilesetTexture,
  privateTilesetUrl,
  tilesetKeyFor,
} from "../gfx/private-tileset";
import { groundHalf, groundWanted, wavesWanted } from "../gfx/ground/ground-gate";
import type { GroundLayer } from "../gfx/ground/ground-layer";
import type { NgoaiBien } from "../gfx/ngoai-bien/ngoai-bien";
import { khuDanCuWanted, taiLai } from "../gfx/khu-dan-cu/khu-dan-cu-gate";
import type { KhuDanCuLayer } from "../gfx/khu-dan-cu/khu-dan-cu-layer";
import { kyCanhWanted } from "../gfx/ky-canh/ky-canh-gate";
import { skyCells, skyPatches, skyTiles } from "../gfx/ky-canh/sky-flat";
import type { KyCanhLayer } from "../gfx/ky-canh/ky-canh-layer";
import { CritterHost } from "../gfx/critters/critter-gate";
import { LinhThuCanh } from "../gfx/linh-thu/linh-thu-canh";
import { WeatherArt } from "../gfx/weather-art/weather-gate";
import { arenaSceneryCatalog, buildsVisualInPlace, visualFromTiles } from "../gfx/arena-visual";
import { planTileTint, styleIdFor, styleKeyOf, styleOf } from "../gfx/map-style";
import { lairLabel, townSubLabel } from "../gfx/map-labels";
import { decorTilesetKey, ensureDecorTileset } from "../gfx/decor-tileset";
import { ambientEnabledByUrl, planWeather, weatherEnabledByUrl } from "../gfx/map-weather";
import {
  NO_WATER,
  WATER_KEY,
  WATER_STEP_MS,
  drawShimmer,
  ensureWaterTexture,
  shimmerPhaseKey,
  waterGrid,
} from "../gfx/map-water";
import {
  FOG_KEY,
  advanceU,
  ensureFogTexture,
  fogPatchLayout,
  fogRect,
  planFog,
  type FogPatch,
} from "../gfx/map-fog";
import {
  LIGHT_WHITE_KEY,
  VIGNETTE_KEY,
  ensureLightTextures,
  lightRect,
  planLight,
} from "../gfx/map-light";
import {
  NO_INSETS,
  cameraBoundsFor,
  fitZoom,
  hudInsets,
  toCssPoint,
  type HudBox,
  type Insets,
} from "../gfx/scale";
import { readHudBoxes } from "../hud-boxes";
import { dimPanelsOver } from "../hud-mo";
import { refuseButton } from "../cham-nut";
import { bindHoldSlot, noteSkillUsed, readRecentSkills, recentFirst } from "../giu-o";
import { clearReach, coveredByHud, NAV_REACH } from "../nhan-nhiem-vu";
import Phaser from "phaser";
import type { Room } from "colyseus.js";
import {
  ATTACK_LIFT,
  attackOrigin,
  TILE,
  TICK_MS,
  PLAYER_RADIUS,
  SKILLS,
  MONSTER_BY_ID,
  ITEM_BY_ID,
  RARITY_COLORS,
  PICKUP_RANGE,
  NPC_BY_ID,
  NPC_RANGE,
  npcsOfMap,
  questDefAny,
  npcMarker,
  questReady,
  statsFor,
  realmLabel,
  GameMap,
  getMap,
  DEFAULT_MAP_ID,
  type InputMsg,
  type MonsterKind,
  type StatusMsg,
  SKILL_MSG,
  INV_LOCK_MSG,
  type CastMsg,
  type SkillDef,
  skillOf,
  skillDamageMult,
  displayLook,
  statusMask,
  statusOf,
  type SkillSlot,
  type SkillsMsg,
  type FxMsg,
  type DmgMsg,
  NET_MSG,
  type ChatOut,
  type ToastMsg,
  type InvMsg,
  type LootView,
  type QuestsMsg,
  type DialogMsg,
  type PartyMsg,
  type PartyInvitedMsg,
  type WalletMsg,
  type PortalDef,
  type TravelMsg,
  type LimboMsg,
  type SoulMsg,
  type RebornMsg,
  type SoulBuyMsg,
  type RebirthMsg,
  type RebirthChoice,
  DUNGEON_MSG,
  TOWER_MSG,
  TOWER_NPCS,
  LOOK_MSG,
  DUNGEON_FALL_EXIT_MS,
  LINH_HU_MAP_ID,
  type DungeonFallenMsg,
  type DungeonInviteMsg,
  type DungeonStateMsg,
  type DungeonEndMsg,
  DUEL_MSG,
  AMBUSH_MSG,
  KY_NGO_MSG,
  GM_MSG,
  DONG_PHU_MSG,
  FLY_MSG,
  parseFlyNotice,
  TRAN_PHAP_DELTA_MSG,
  TRAN_PHAP_MSG,
  LINH_THU_MSG,
  THE_CUC_MSG,
  TRAN_PHAP_ZONES_MSG,
  FINAL_CHOICE_MSG,
  type FinalChoiceId,
  type FinalChoiceMsg,
  DUEL_KO_MS,
  isDungeonMap,
  type DuelInvitedMsg,
  type DuelStateMsg,
  type DuelEndMsg,
  type DuelChallengeCheck,
  SECT_MSG,
  SOCIAL_MSG,
  type SectMsg,
  type SectVaultMsg,
  type SectHallMsg,
  type SectPresenceMsg,
  type SectInvitedMsg,
  T,
  type AvatarDir,
  type Element as SkillElement, // tên khác để không che kiểu `Element` của DOM dùng ở nơi khác trong tệp
  avatarAnimOf,
  type AvatarState,
  castStateOf,
  WAYPOINT_MSG,
  type WaypointDef,
  type WaypointListMsg,
  THAN_THUC_MSG,
  slotOpen,
  skillReqMet,
} from "@tien-gioi/shared";
import { preloadAssets, makeTextures, dirFromAngle, TILESET_KEY, ATLAS_KEY } from "../textures";
import { mapHint } from "../map-hint";
import { ui } from "../ui";
import { playerLabelText } from "../player-label";
import { genderOfPlayer, playerLook } from "../gender-pick";
import { avatar8On, avatarLayersOn } from "../gfx/avatar/avatar-flag";
import { isCosShopNpc } from "../cosshop-npc";
import { isSalonNpc } from "../salon-npc";
import { AvatarSystem } from "../gfx/avatar/avatar-system";
import { greyStageOf } from "../gfx/avatar/grey-hair";
import { frameShiftInto, type FrameShift } from "../gfx/avatar/anchors";
import { sharedLayerStore, sharedV2 } from "../gfx/avatar/shared-store";
import { decodePngUrl, fetchJsonUrl } from "../gfx/avatar/layer-store";
import { AVATAR_ART_L0 } from "../gfx/avatar/look-assets";
import {
  FX_ANIM_LIST,
  FX_PACK_BASE_URL,
  FxTrailStore,
  fxFrameOf,
  fxTextureKey,
  fxTrailAllowed,
  tintedFxImage,
} from "../gfx/avatar/fx-trail";
import {
  avatarWantedState,
  breakAnimActive,
  breakFxDue,
  breakFxStale,
  carryStride,
  markBreakShown,
  newBreakAnim,
  type BreakAnim,
  newSpeedTrack,
  nextRunning,
  stepSpeedTrack,
  type CastInfo,
  type SpeedTrack,
} from "../gfx/avatar/avatar-state";
import { castPoseOf } from "../gfx/avatar/cast-pose";
import {
  flyStateOf,
  isFlyState,
  newTakeoff,
  stepFlyAnim,
  type FlyAnim,
} from "../gfx/avatar/fly-anim";
import { FlySwords } from "../gfx/avatar/fly-sword";
import { avatarDirFor, type Dir8 } from "../gfx/avatar/dir8";
import {
  VET_V2_BASE_URL,
  VetPlainStore,
  vetFrameV2,
  type VetFrame,
  type VetReady,
} from "../gfx/avatar/vet-v2";
import {
  AVATAR_PAGE_KEY_PREFIX,
  type AvatarControllerScene,
  type AvatarUser,
} from "../gfx/avatar/avatar-controller";
import { NO_PAD } from "../gfx/avatar/compose";
import { PLAYER_BAR_Y, PLAYER_LABEL_Y, occlusionSize } from "../gfx/avatar/avatar-offsets";
import {
  BODY_FOOT_Y,
  bodyOffsets,
  bodyPacksWanted,
  robePackFor,
  loadBodyAtlas,
  packOfPersona,
  registerBodyAnimations,
  xianxiaMaleEnabled,
  type BodyPack,
} from "../gfx/body-pack";
import { PRIVATE_NPC_PACK } from "../gfx/private-art";
import {
  hasPrivateNpcArt,
  loadPrivateNpcTexture,
  npcTextureKey,
  privateNpcTextureKey,
  privateNpcUrl,
} from "../gfx/private-npc";
import { socialEnabled } from "../social-tabs";
import { RecoveryHint } from "../recovery-hint";
import { StatusTracker } from "../status-track";
import {
  BAR_SLOTS,
  SkillTracker,
  aimMode,
  blockedToast,
  elementColor,
  slotView,
} from "../skill-bar";
import { skillIconSvg } from "../skill-icon";
import { SkillBarDom } from "../skill-bar-dom";
import { StatusBadgesDom, badgeViews } from "../status-badges";
import { craftBuffNames, travelConfirmText, useSuccessText } from "../craft-buff";
import { useRequest } from "../item-use";
import { breakthroughPlan, samePlan } from "../act-confirm";
import { shouldCloseModalsWhileDead } from "../dead-modals";
import {
  ELITE_STYLE,
  EliteHintGate,
  eliteAuraDims,
  eliteAuraPulse,
  eliteBarWidth,
  eliteName,
  eliteSightText,
  isElite,
} from "../elite";
import { buildSkillsPanel, slotMessage } from "../skills-panel";
import {
  buildMockThuMonDialog,
  dungeonFallenDeathText,
  dungeonFallenSubText,
  isMockDungeonEnabled,
  MOCK_DUNGEON_SAMPLES,
} from "../dungeon";
import { towerFallenDeathText } from "../tower";
import { MOCK_SESSION_ID } from "../mock-map";
import { respawnDeathText } from "../death-text";
import {
  dropSourceIn,
  hopLabel,
  navLabelText,
  nextHop,
  questGoal,
  type NavHop,
} from "../quest-nav";
import { npcMarkerStyle, type NpcMarkerKind } from "../npc-marker";
import { clientCanChallenge } from "../duel";
import { replayEarlyMessages } from "../early-messages";
import { sound } from "../audio";
import { TRIBULATION_HOLD_MS, heardTown } from "../am-thanh/chon-nhac";
import { Strides } from "../am-thanh/buoc-chan";
import { distanceVolume } from "../am-thanh/chong-don";
import { joystick, setupJoystick } from "../joystick";
import { keepLock, pickNextPlayer, pickNextTarget } from "../target-lock";
import {
  ENGAGED_MS,
  cycleTarget,
  escapeTarget,
  otherAimMode,
  stepTarget,
  type AimMode,
  type AutoCandidate,
  type TargetState,
} from "../auto-target";
import {
  chooseAim,
  cursorFromPointer,
  cursorOnScene,
  type AimKind,
  type CursorPos,
} from "../aim-order";
import { ShieldTimer, parseNetShield, shieldLabel } from "../net-shield";
import {
  ACTION_BY_ID,
  actionOfEvent,
  getKeymap,
  getLookup,
  isMoveAction,
  keyLabels,
  moveDirOf,
  onKeymapChange,
  primaryKeyLabel,
  type ActionId,
} from "../keybinds";
import { getMapOverview, mapGraph, type MapOverview } from "../map-overview";
import { waypointChoices, waypointHere } from "../waypoint-menu";
import type { TruLayer } from "../gfx/dich-chuyen/tru-layer";
import { hasTown, huntPoint } from "../map-town";
import { MapCameraControl, attachMapInput } from "../map-input";
import {
  COMPACT_CANVAS_CSS_PX,
  MAP_COLORS,
  cameraView,
  canvasPixelSize,
  drawDiamond,
  drawTargetMark,
  drawDot,
  drawHaloText,
  drawMapBase,
  drawMarkerMe,
  fitView,
} from "../map-render";
import { moveVector } from "../move-input";
import {
  BOSS_SFX_VIEW,
  BossFxTracker,
  bossAbilityElement,
  pickBossForBar,
  type BossCand,
} from "../boss-bar";
import { warnShownMs } from "../net-latency";
import {
  BOSS_STRIKE_MS,
  NEUTRAL_POSE,
  bossCastPose,
  bossGlowStep,
  bossGlowTint,
  composeTween,
  type BossCastPose,
} from "../boss-cast-anim";
import { BossBarDom } from "../boss-bar-ui";
import { MoveKeys } from "../move-keys";
import { StopBurst } from "../move-stop";
import { FLY_LIFT_PX, FlightClient, predictStep } from "../flight-client";
import { absorbJump, decayCorr } from "../move-smooth";
import { IME_HINT_TEXT, ImeSniffer } from "../ime-hint";
import { isTypingElement, isReducedMotion } from "../a11y";
import { describeStep } from "../ui-quest-tracker";
import { perfFrameMs, perfPercentile } from "../perf-frame";
import {
  markMonAttack,
  markMonHurt,
  monAnimKey,
  monAnimMs,
  monAnimState,
  newMonAnimClock,
  quayTrai,
  type MonAnimClock,
  type MonAnimState,
} from "../gfx/anim/mon-anim";
import {
  ALL_ATLAS_PACKS,
  loadMonsterAtlas,
  monAtlasKey,
  packOfKind,
  packsOfMap,
  registerMonsterAnimations,
  releaseMonsterAtlas,
  type MonsterAtlasPack,
} from "../gfx/atlas-overlay";
import {
  FAR_ANIM_DIST,
  SHADOW_ALPHA,
  SHADOW_KEY,
  animUpdateDue,
  ensureShadowTexture,
  labelVisible,
  monsterShadow,
  playerShadow,
  type ShadowDims,
} from "../gfx/anim/entity-lod";
import {
  HURT_PULSE_MS,
  NEUTRAL_TWEEN,
  WALK_BOB_PERIOD_MS,
  footPlant,
  sinceStart,
  spriteTween,
  tweenEnabled,
} from "../gfx/anim/tween";
import {
  PLAYER_DIE_FRAMES,
  actAngle,
  animReducedMotion,
  deadAlpha,
  markPlayerHurt,
  newPlayerAnimClock,
  playerAnimKey,
  playerAnimMs,
  playerAnimState,
  type PlayerAct,
  type PlayerAnimClock,
  type PlayerAnimState,
} from "../gfx/anim/player-anim";

interface Entity {
  root: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite;
  bar: Phaser.GameObjects.Graphics;
  /** Xác quái đang chơi hoạt ảnh gục: các tween giữ `root` sống thêm một lúc (xem `trackDying`). */
  dyingTweens?: Phaser.Tweens.Tween[];
  label?: Phaser.GameObjects.Text;
  /** Khung riêng của tên, chỉ nhân vật của mình (`tachNhanMinh`). */
  nhan?: Phaser.GameObjects.Container;
  aura?: Phaser.GameObjects.Ellipse;
  talismanRing?: Phaser.GameObjects.Arc;
  weaponVisual?: Phaser.GameObjects.Graphics;
  animPrefix?: string;
  /** Id người chơi trong state (khoá `state.players`): để làm mới ngoại hình ngay khi đổi giữa hình ghép / bản dựng sẵn (`setAvatarShown`). */
  pid?: string;
  /** Ngoại hình theo lớp (mục 81, L2; chỉ khi cờ `?avatar=lop` bật): hàng đang giữ, khoá ngoại hình, và có đang hiện bằng hình ghép không. */
  avatarUser?: AvatarUser;
  avatarLook?: string;
  avatarShown?: boolean;
  /** Hướng tám phía lần trước của hình ghép (chỉ khi gói có hàng chéo): chỉ để tính độ trễ ở ranh giới hướng (`avatarDirFor`). */
  dir8?: Dir8;
  /** Vệt chiêu bám neo của thân ghép theo lớp (#2365 PR 3; chỉ khi cờ `?avatar=lop` bật): ảnh con của `root`, ngay trên `sprite`; dựng lười lần đầu có vệt. */
  fxTrail?: Phaser.GameObjects.Image;
  /** Tư thế niệm chiêu đang diễn ra (#2365 PR 4; chỉ khi cờ `?avatar=lop` bật): đặt ở `castVisuals`, hết ở `castUntil`; `castElement` = hệ của chiêu, để nhuộm vệt. */
  cast?: CastInfo;
  castElement?: SkillElement;
  /** Lượt hoạt ảnh đột phá đang chờ hình / đang phát (chỉ hình ghép theo lớp); đi, đánh, niệm chiêu, trúng đòn thì bỏ. */
  breakAnim?: BreakAnim;
  /** Khoảnh khắc gục / sống lại (#2895): lần trước thấy đang gục hay không, và lúc cuối còn trong trận thách đấu. */
  wasDead?: boolean;
  duelAt?: number;
  lastEquipKey?: string;
  /** Phần cao thêm trên đầu khi người chơi dùng thân Xianxia cao hơn chibi (`gfx/body-pack.ts`): thanh máu dời lên chừng này. 0 / thiếu = chibi. */
  bodyExtraH?: number;
  lastBarKey?: number;
  /** Tinh anh (M7.3 bước 6, `Monster.elite`): cờ đã áp dụng + vầng sáng dưới chân (dựng lười một lần, `elite.ts`) */
  elite?: boolean;
  eliteAura?: Phaser.GameObjects.Ellipse;
  /** Nét sáng bên trong vầng của tinh anh, cùng nhịp với `eliteAura`. */
  eliteRing?: Phaser.GameObjects.Ellipse;
  /** Vầng giáp của TRÙM đang có giáp (`bossArmor`, T4 #873): vòng tròn bao quanh thân, dựng lười, ẩn khi giáp hết */
  armorAura?: Phaser.GameObjects.Arc;
  /** Huy hiệu trạng thái có hại trên đầu quái (M7.7 bước 3b, #508): Graphics dựng lười, mặt nạ `Monster.fx` đã vẽ và số chấm */
  statusG?: Phaser.GameObjects.Graphics;
  lastFx?: number;
  /** Dấu hệ (`Monster.mark` 1-9) cuối cùng còn thấy trên quái này và lúc thấy (`time.now`): màu vụ nổ khi `dmg.combo` tới sau khi máy chủ đã gỡ dấu */
  lastMark?: number;
  lastMarkAt?: number;
  pipCount?: number;
  /** Mép trên của hàng chấm (px phía trên tâm quái; 0 = không có chấm): nhãn mục tiêu khoá nâng lên trên đó (`targetLabelRise`) */
  pipTop?: number;
  /** Quái nhiều khung: mốc xếp thanh máu / tên / hàng chấm trên đầu (`monsterHeadR`); không có thì theo bán kính. */
  headR?: number;
  pipText?: string;
  /** Số lần vẽ lại hàng chấm (script kiểm: chỉ tăng khi mặt nạ đổi) */
  pipDraws?: number;
  tx: number; // vị trí đích (từ server) để nội suy
  ty: number;
  lastLabel?: string;
  slashUntil?: number;
  /** Đòn đánh / niệm gần nhất: hướng và mốc hết động tác của thân. */
  act?: PlayerAct;
  /** Trạng thái hình ghép đang phát (nối bước chân khi đổi hướng). */
  avatarState?: AvatarState;
  /** Hoạt ảnh yêu thú (M5.2 #328): loại quái, cờ thời gian đánh / bị đánh, trạng thái đang phát. */
  monKind?: string;
  monAnim?: MonAnimClock;
  monAnimState?: MonAnimState;
  /** Quái NHIỀU KHUNG (#2659 lát 2): bộ chọn động tác theo tốc độ đo / tin đánh / trúng / chết, và tên khung đang hiện (chỉ gọi `setFrame` khi đổi). Vắng = đường cũ (`monAnim`). */
  motion?: MonMotionTracker;
  motionFrame?: string;
  /** Hoạt ảnh người chơi (M5.2 #328 phần 2): cờ bị đánh và trạng thái đang phát. */
  playerAnim?: PlayerAnimClock;
  playerAnimState?: PlayerAnimState;
  /** Bộ đo vận tốc (hình ghép, `?avatar=lop`): chọn thân `run` khi chạy nhanh >= 1,25 lần tốc độ cơ bản (`avatar-state.ts`). */
  speedTrack?: SpeedTrack;
  /** Mốc phát đốm sáng thiền định kế tiếp (ms, đồng hồ cảnh; M5.2 #329). */
  nextMoteAt?: number;
  /** Lần cập nhật trạng thái hoạt ảnh gần nhất (ms): thực thể ở xa chỉ cập nhật theo `farAnimHz` (M5.2 #328 2b). */
  lastAnimAt?: number;
  /** Bóng đốm dưới chân (hiện theo `blobShadows` của hồ sơ chất lượng) và trạng thái đã áp dụng. */
  shadow?: Phaser.GameObjects.Image;
  shadowOn?: boolean;
  /** Viền tối của quái cùng màu nền (#3919); chỉ loài trong `QUAI_CHIM_NEN` có. */
  vien?: VienQuai;
  /** Tween nhẹ (M5.2 #328 2b đợt 3): vị trí dọc gốc của sprite, lệch pha nhịp nảy riêng, đang áp tween (để trả về trung tính đúng một lần). */
  spriteBaseY?: number;
  /** Độ nhấc khi ngự kiếm (px, âm là lên): chỉ khi hình KHÔNG tự có độ cao (bản dựng sẵn, giảm chuyển động, tờ bay chưa tải xong). */
  flyLift?: number;
  /** `Player.fly` lần cập nhật gần nhất. */
  flying?: boolean;
  /** Pha động tác ngự kiếm đang phát. */
  flyAnim?: FlyAnim;
  /** Hàng đang phát tự có độ cao trong bảng neo (`doi`). */
  flyRow?: boolean;
  flySword?: Phaser.GameObjects.Image;
  flyWind?: Phaser.GameObjects.Image;
  tweenPhase?: number;
  tweenActive?: boolean;
  /** Độ dời hình theo khung của gói v2 (`doi`, `frameShiftInto`) ĐANG áp lên sprite (x, y) và bóng (x, y), px: mỗi khung chỉ áp phần chênh; hết động tác thì về 0 đúng một lần. */
  doiX?: number;
  doiY?: number;
  doiBX?: number;
  doiBY?: number;
  /** Bậc ánh đỏ cam đang áp lên sprite trùm khi vận chiêu (0 = không; `boss-cast-anim.ts`), để chỉ gọi `setTint` khi đổi bậc */
  bossGlow?: number;
  /** Quái đang gồng đòn tới lúc này (`time.now`, #2938): không để cây che. */
  warnUntil?: number;
  /** Khoảng cách tới nhân vật của mình (px) do `animDue` tính ở khung này; `stepTween` dùng lại (không tính `Math.hypot` lần nữa). */
  distMe?: number;
}

/** Thời lượng đòn đánh của người chơi (ms): `slashUntil = now + SLASH_MS` (hoạt ảnh Chém và tween co giãn dùng chung). */
const SLASH_MS = 220;

/** Ngân sách mỗi khung cho việc rải cảnh quan (ms; chia lát, `docs/THIET_KE_CANH_DA_DANG.md` mục 6.4) và độ trễ tối thiểu tới lúc thay cây (qua tween làm mờ chuyển bản đồ). */
const SCENERY_BUDGET_MS = 1.5;
const SCENERY_APPLY_DELAY_MS = 600;
/** Số sprite cây mặc định huỷ mỗi khung sau khi cảnh quan thay cây (~1,5 ms ở CPU 4x). */
const SCENERY_RETIRE_PER_FRAME = 120;
/** Số ô thảm ghi vào lớp `decor` mỗi khung (~2 us mỗi ô ở CPU 4x => ~2 ms): thảm nhiều nghìn ô (Hàn Vân 2881) ghi một lúc mất ~7 ms; thảm hiện dần qua vài khung thì mắt không thấy. Đá KHÔNG chia lô (phải đổi cùng khung với sprite đá tảng). */
const SCENERY_TILES_PER_FRAME = 800;

interface SlashFxItem {
  g: Phaser.GameObjects.Graphics;
  start: number;
}

interface SwordFxItem {
  img: Phaser.GameObjects.Image;
  x0: number;
  y0: number;
  dx: number;
  dy: number;
  start: number;
}

interface LootEntity {
  root: Phaser.GameObjects.Container;
  /** Vòng màu độ hiếm: khi chưa có tờ quầng, và cho đồ từ lam trở lên ở bậc Thấp (bậc này không nạp quầng). */
  ring: Phaser.GameObjects.Arc;
  /** Quầng nhiều khung theo độ hiếm (VT-10..14); có nó thì `ring` ẩn. */
  halo?: Phaser.GameObjects.Sprite;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  itemId: string;
  qty: number;
  /** Độ hiếm 0..4. */
  bac: number;
  /** Mốc lấp lánh kế tiếp (ms, đồng hồ cảnh) cho đồ từ lam trở lên (M5.2 #329). */
  nextGlintAt?: number;
  /** Độ sâu đã tính cho chỗ (`zx`, `zy`) với bộ vật che `zOf` (`LootDepth`): cây đứng yên nên không tính lại mỗi khung. */
  z?: number;
  zx?: number;
  zy?: number;
  zOf?: LootDepth;
}

interface NpcEntity {
  id: string;
  root: Phaser.GameObjects.Container;
  /** Tên, chức danh và dấu nhiệm vụ: tách khỏi thân để nổi lên trên mái cổng, quầy hàng đứng trước (#3363). */
  nhan: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite;
  nameLabel: Phaser.GameObjects.Text;
  titleLabel: Phaser.GameObjects.Text;
  markerText: Phaser.GameObjects.Text;
  markerAura: Phaser.GameObjects.Arc;
  /** Dấu nhiệm vụ nhiều khung (VT-08, VT-09); hiện thì chữ và vòng tròn ẩn. */
  mark?: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
}

const LERP_RATE = 14; // nội suy vị trí người khác / quái

/** `localStorage` hoặc `null` khi trình duyệt chặn (chế độ riêng tư, iframe): không bao giờ ném lỗi. */
function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Mầm cho động tác riêng của một quái: băm id quái (ổn định, không `Math.random`: hai quái cùng loài không tru cùng lúc). */
function motionSeedOf(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) | 0;
  return h;
}

interface PortalView {
  readonly p: PortalDef;
  readonly spr: Phaser.GameObjects.Sprite;
  readonly label: Phaser.GameObjects.Text;
}

export class WorldScene extends Phaser.Scene {
  private players = new Map<string, Entity>();
  private monsters = new Map<string, Entity>();
  /** Xác quái đã ra khỏi `monsters` nhưng `root` còn sống nhờ tween gục (`trackDying`): `clearEntities` PHẢI huỷ chúng, trước khi gỡ texture của gói chuyển động (A, review #2757: vẽ khung bằng texture đã gỡ làm đứng cả vòng lặp game). */
  private dying = new Set<Entity>();
  private loots = new Map<string, LootEntity>();
  /** Chưa phát hiệu ứng "đồ xuất hiện" trước mốc này (vào phòng / đổi bản đồ: đồ có sẵn không nổ hạt cùng lúc). */
  private lootFxFrom = 0;
  /** Lần nhặt gần nhất của chính mình: đồ biến mất ngay sau đó thì mới nổ hiệu ứng nhặt. */
  private lastPickup: { id: string; at: number } | null = null;
  /** Lúc bấm nhặt gần nhất (giờ cảnh): tin túi đồ tới ngay sau đó là đồ nhặt dưới đất. */
  private pickedAt = -Infinity;
  /** Nhiệm vụ vừa bấm nhận, chờ sổ của máy chủ xác nhận. */
  private questAsked: string | null = null;
  /** Khoảnh khắc của mình đợi lúc không còn gì che (#2895). */
  private readonly momentQueue = new MomentQueue();
  private portalFxAt = new Map<string, number>();
  private npcs = new Map<string, NpcEntity>();
  /** Phím di chuyển theo `event.code` (không theo `keyCode` của Phaser: bộ gõ tiếng Việt làm `keyCode` = 229, mục 25) */
  /** Phím di chuyển do người chơi đổi được (`move.*` trong `keybinds.ts`): tra hướng theo bảng phím hiện tại mỗi lần. */
  private moveKeys = new MoveKeys((code) => moveDirOf(code));

  /** Trùm (mục 42, T4 #873): trạng thái theo `fx` (`bossCast` / `bossPhase` / `bossEnrage`) + thanh máu trùm (DOM, `boss-bar-ui.ts`), cập nhật ~10 lần / giây */
  private bossFx = new BossFxTracker();
  private bossBar = new BossBarDom(document);
  /** Có trùm trên thanh trùm: nhạc giao chiến (`syncAudioZone`) */
  private bossNear = false;
  private bossLate = false;
  /** Nhạc đột phá: hộp hỏi đột phá đang mở, hoặc còn trong hạn (`performance.now()`) */
  private breakAsk = false;
  private breakMusicUntil = 0;
  /** `heardTown` */
  private townHeard = "";
  private strides = new Strides();
  private nextBossBarAt = 0;

  // Đoán trước di chuyển của chính mình
  private seq = 0;
  private pending: InputMsg[] = [];
  /** Trạng thái của CHÍNH MÌNH (M7.2b): hệ số tốc độ để đoán trước di chuyển như server, và choáng (không đoán trước / không gửi input) */
  private status = new StatusTracker();
  /** Sổ chiêu + hồi chiêu của CHÍNH MÌNH (M7.6, #507): thanh chiêu L U I O vẽ từ đây; client không đoán trước kết quả `cast` */
  private skills = new SkillTracker();
  private skillBar = new SkillBarDom(document);
  /** Huy hiệu trạng thái của mình ở HUD (M7.7 bước 3a, #508) */
  private statusBadges = new StatusBadgesDom<HTMLElement>(
    document.getElementById("hud-status") as HTMLElement,
    document,
  );
  private nextSkillBarAt = 0;
  private recoveryHint = new RecoveryHint(document.getElementById("hud-recovery"));
  /** Khoá (cảnh giới|bậc|linh lực tối đa) của lần dựng bảng Công pháp gần nhất: đổi lúc bảng đang mở thì dựng lại */
  private skillsPanelKey = "";
  private slotKeys: Record<SkillSlot, string[]> = { 2: [], 3: [], 4: [], 5: [] };
  /** Con trỏ CHUỘT đang ở trong canvas (chạm / bút thì không): chiêu nhắm theo con trỏ khi đúng */
  /** Con trỏ CHUỘT gần nhất (toạ độ cửa sổ); `null` = chưa có / rời cửa sổ / vừa chạm. Hợp lệ hay không do `cursorAngle()` kiểm LÚC BẤM (mục 29). */
  private cursorPos: CursorPos | null = null;
  private predX = 0;
  private predY = 0;
  /**
   * Độ lệch bù để VẼ mượt (QUYET_DINH_M3 mục 41.3, `move-smooth.ts`): vị trí vẽ của mình = `pred` + `corr`. `reconcile` làm `pred` nhảy thì `corr` bù đúng đoạn nhảy rồi
   * tan dần (~120 ms); lệch lớn thì dịch chuyển tức thì (`snapMe`). Logic chơi (nhắm, nhặt, chạm cổng) vẫn dùng `pred` thật.
   */
  private corrX = 0;
  private corrY = 0;
  /** `reconcile` vừa thấy lệch quá lớn: lần vẽ kế tiếp đặt thẳng nhân vật vào `pred` (không trượt) */
  private snapMe = false;
  /** Tin DỪNG khi nhả phím (mục 41.2, `move-stop.ts`): gửi ngay ở khung vẽ đầu tiên rồi lặp ở các bước kế */
  private stopBurst = new StopBurst();
  /** Ngự kiếm (mục 138): công khai cho kịch bản kiểm. */
  flight = new FlightClient();
  private flyButtonKey = "";
  private hasMe = false;
  private acc = 0;
  private facing = Math.PI / 2;
  private moving = false;
  private isReconnecting = false;
  /** Cờ `?social=1` (M9, đến khi phát hành): bật thì hiện danh hiệu cạnh đạo hiệu. Đọc MỘT lần (đổi cờ phải tải lại trang). */
  private readonly socialOn =
    typeof window !== "undefined" && socialEnabled(window.location.search);
  private duelKoUntil = 0;
  private dungeonFallUntil = 0;

  private nextSlash = 0;
  /** Khoá mục tiêu (#327): id quái đang khoá (null = tự ngắm quái gần nhất như cũ) và vòng đánh dấu. */
  private lockedTargetId: string | null = null;
  /** Mục tiêu CHỌN TAY (Tab / nút) lúc đang ở chế độ Tự động: giữ tới khi nó mất / ra khỏi màn hình hoặc bấm Esc, rồi quay lại tự động (mục 26). */
  private targetPinned = false;
  /** Chế độ nhắm ở khung trước (phát hiện đổi chế độ giữa chừng để bỏ ghim) */
  private lastAimMode: AimMode | null = null;
  private nextAutoTargetAt = 0;
  /** Mốc trúng đòn gần nhất của từng quái (`time.now`): "đang bị đánh dở" chỉ để phân thắng bại khi khoảng cách gần bằng nhau (`DmgMsg` không nêu người đánh). */
  private recentHit = new Map<string, number>();
  /** Tên + khí huyết nhỏ của mục tiêu hiện tại, ngay trên vòng đánh dấu */
  private targetInfo?: Phaser.GameObjects.Text;
  private targetInfoKey = "";
  /** Hộ thể sau khi nối lại / có tin lại / được tha chết vì mạng (mục 33): máy chủ gửi `netShield`, client đếm ngược theo đồng hồ của mình và vẽ vầng sáng + chữ. */
  private shield = new ShieldTimer();
  private shieldRing?: Phaser.GameObjects.Arc;
  private shieldText?: Phaser.GameObjects.Text;
  private shieldLabelKey = "";
  private targetRing?: Phaser.GameObjects.Arc;
  /** Nút Mục tiêu mờ đi khi không có quái trong tầm khoá (kiểm mỗi 200 ms, chỉ ghi DOM khi đổi). */
  private targetIdleAt = 0;
  private targetBtnIdle?: boolean;
  private nextSword = 0;
  private nearestLootId: string | null = null;
  /** Có đồ mới, mất hay đổi số lượng: chọn lại tên nào được hiện. */
  private lootDirty = false;
  private closestNpcId: string | null = null;
  public lastCombatAt = 0;
  private prevHp = 0;
  /** Đòn gần nhất của chính mình (suy "đòn trúng này của mình" cho hiệu ứng; xem gfx/fx/combat-fx.ts). */
  private lastAttack: MyAttack | null = null;

  /** Đánh dấu người chơi vừa tham gia giao tranh (tấn công hoặc bị tấn công) */
  public recordCombat() {
    this.lastCombatAt = Date.now();
  }

  /** Kiểm tra xem người chơi có đang trong giao tranh (8 giây gần nhất) hay không */
  public isInCombat(): boolean {
    return Date.now() - this.lastCombatAt < 8000;
  }

  // Mũi tên chỉ đường nhiệm vụ
  private navArrow!: Phaser.GameObjects.Container;
  /** Chữ cạnh mũi tên khi đang chỉ tới CỔNG (đích ở bản đồ khác), vd "Qua Vọng Trạch Quan" */
  private navLabel!: Phaser.GameObjects.Text;
  private navLabelText = "";
  private lastMapDraw = 0;
  /** Camera của bản đồ lớn (phóng / kéo, bám theo mình) và các cờ vẽ lại */
  private readonly mapCtl = new MapCameraControl();
  private mapWasOpen = false;
  private lastBigMeX = 0;
  private lastBigMeY = 0;
  /** Bản đồ đang XEM ở bản đồ lớn (`null` = bản đồ mình đang đứng); chọn ở sơ đồ nối */
  private mapViewId: string | null = null;
  private mapRedrawPending = false;

  // Tái sử dụng Set và hồ đối tượng (object pool) để giảm cấp phát mỗi frame (#71)
  private seenIds = new Set<string>();
  private auraWave = 0;
  /** Gợi ý "nên đi đội" một lần mỗi loài tinh anh trong phiên (mục 22.2, `elite.ts`) */
  private readonly eliteHints = new EliteHintGate();
  private talismanWave = 0;
  private lootWave = 0;
  private lastAuxSync = 0;
  private slashPool: Phaser.GameObjects.Graphics[] = [];
  private activeSlashes: SlashFxItem[] = [];
  private swordPool: Phaser.GameObjects.Image[] = [];
  private activeSwords: SwordFxItem[] = [];
  /** Lõi hiệu ứng M5.2 (#325): chữ bay, hạt có ngân sách; B thêm công thức ở #329. */
  fx!: FxSystem;
  /** Ngoại hình nhân vật theo lớp (L2): chỉ có khi cờ `?avatar=lop` bật; thiếu thì mọi đường đi cũ giữ nguyên. */
  private avatar?: AvatarSystem;
  /** Kho tờ vệt chiêu bám neo (#2365 PR 3): cùng điều kiện với `avatar` (cờ `?avatar=lop`). */
  private fxStore?: FxTrailStore;
  private flySwords?: FlySwords;
  /** Kho tờ vệt MỚI của gói v2 (`<đòn>-len` / `<đòn>-cheo`, chỉ PNG): chỉ dựng khi `?avatar8=1` bật (`vetFrameV2`). */
  private vetStore?: VetPlainStore;
  /** Những người đang hiện vệt (để đếm trần `FX_TRAIL_MAX`). Thực thể bị gỡ / huỷ phải RA khỏi tập này ngay (`syncPlayers`, `clearEntities`); vòng đếm vẫn lọc `root.active` cho chắc. */
  private readonly fxShown = new Set<Entity>();
  /** Báo trước đòn + đạn tầm xa của quái (M7.7, #508): Graphics từ pool, không tốn ngân sách hạt */
  telegraphs!: TelegraphLayer;
  /** Đạn bay của người chơi (`fx` `pbolt`, CT11b bước 2): vẽ theo từng đoạn máy chủ gửi, không mô phỏng */
  pbolts!: PBoltLayer;
  /** Hình đòn của quái thường (#2942), phần nặng nạp lười; đạn vẽ ở `telegraphs`. Công khai cho kịch bản kiểm. */
  monFx!: MonFx;
  /** Hình đòn quái đang nạp theo bộ của bậc Thấp */
  private monFxLow = false;
  /** Xuất hiện / chuyển pha / gục của trùm (#2900): mô-đun nạp lười ở bản đồ có trùm; chưa có thì giữ hiệu ứng cũ. */
  bossMoments?: BossMoments;
  /** Khoảnh khắc của nhân vật (#2895), nạp lười; vắng thì giữ hạt cũ. */
  playerMoments?: PlayerMoments;
  /** `lifeMoment` của `gfx/player-moment`, có khi mô-đun đã nạp. */
  private lifeMomentOf?: (typeof import("../gfx/player-moment/player-moments"))["lifeMoment"];
  /** Mốc vào phòng / sống lại gần nhất: ngay sau đó mọi trùm ở gần đều "vừa vào state" nên không coi là vừa sinh ra. */
  private momentsFrom = 0;
  /** Vòng tụ khí của chiêu vận (`SkillDef.windupMs`, CT11b bước 3): hiệu ứng đáp hoãn tới hết `windupMs`, bỏ nếu người vận bị huỷ */
  windups!: WindupLayer;
  /** Vật thể bền `zone` / `trap` / `totem` / `aura` (`fx` + `fxEnd`, CT11b bước 3b): vẽ theo tin máy chủ, tự tắt khi hết `ms` hoặc khi có `fxEnd` */
  persists!: PersistLayer;
  /** Hình chiêu vẽ riêng (HU, #2869 L2a): kho tờ + lớp phát sprite; chiêu chưa có tờ vẫn chỉ phát hạt */
  private huTex!: HuTextures;
  private hu!: HuLayer;
  /** Quầng chân + vành của thang hào nhoáng (#2842 lát 3a). */
  private auras!: AuraLayer;
  /** Dấu hiệu trạng thái TR-01..07 bám thân quái (#2987 lát 2): kho tờ + lớp vẽ; bậc Thấp / tờ chưa nạp giữ chấm cũ */
  private trTex!: TrTextures;
  /** NPC nhiều khung (#3114): đổi texture sprite NPC sang dải đứng thở / động tác theo nghề, nạp lười theo bản đồ */
  private npcDt!: NpcDtLayer;
  /** Hình chiêu TRÙM CT-xx (#2987): kho tờ + lớp vẽ, nối `fx` `bossCast` / `warn` */
  private ctTex!: CtTextures;
  private ctLayer!: CtLayer;
  private trLayer!: TrLayer;
  /** Số tiếng báo "đang trong vùng nguy hiểm" đã phát (script kiểm `?debug`) */
  dangerCues = 0;
  /**
   * Nguồn RTT (ms, trung vị vài pong gần nhất; `null` = chưa biết) cho độ bù vùng cảnh báo (`net-latency.ts`, #873). `main.ts` nối vào `HeartbeatController.lastRttMs`
   * (đổi theo phòng đang nối); mặc định `null` = không bù (chế độ mock, test). Script `?debug` đặt được để thử các mức RTT.
   */
  rttSource: () => number | null = () => null;
  /** RTT hiện tại (ms) hoặc `null`; ĐỘC NHẤT một chỗ đọc, vùng báo (`warn`) và thanh gồng (`bossCast`) dùng chung nên không bao giờ lệch nhau. */
  private rttMs(): number | null {
    return this.rttSource();
  }

  // Bảng đo hiệu năng (?perf=1, #71)
  private perfEnabled = false;
  /** Mốc `time` thô của lần `update` trước (chỉ khi ?perf=1): khoảng giữa hai lần `update` là thời gian khung THẬT, không bị Phaser kẹp 16,67 ms trong 120 khung đầu (`perf-frame.ts`). */
  private perfLastT: number | undefined;
  private perfRing = new Float64Array(360);
  private perfRingIdx = 0;
  private perfRingCount = 0;
  private perfSortBuf: number[] = [];
  private lastPerfDraw = 0;
  private perfFrameHistory: number[] = [];
  private perfUpdateHistory: number[] = [];
  private perfTweenSum = 0;
  private perfTweenMax = 0;
  private perfPlayersSum = 0;
  private perfMonstersSum = 0;
  private perfLootsSum = 0;

  public map: GameMap;
  private mapTilemap?: Phaser.Tilemaps.Tilemap;
  private mapLayer?: Phaser.Tilemaps.TilemapLayer;
  /** Màu phủ nền của kiểu bản đồ (`MapStyle.tileTint`); chỉ có khi kiểu khai báo. Công khai cho script kiểm `?debug`. */
  groundWash?: Phaser.GameObjects.Rectangle;
  private styleMemo?: { mapId: string; id: string };
  /** Lớp trang trí tất định (M5.3 #332): tilemap thứ hai, tileset vẽ bằng mã theo kiểu bản đồ. */
  private decorTilemap?: Phaser.Tilemaps.Tilemap;
  decorLayer?: Phaser.Tilemaps.TilemapLayer;
  /**
   * Lớp HÌNH Tiled (S3b, #1206 / #1330 mục 67.1): `visual.json` của gói `map:<id>` đã qua kiểm + ảnh tileset hình đã nạp. `undefined` = vẽ cách cũ (lớp ô + trang trí + nước).
   * Ba tilemap (ground / decor / over) công khai cho script kiểm `?debug`; `visualSeq` chống đua (kết quả của lần xin cũ bị bỏ).
   */
  private visualMap?: VisualMap;
  private visualMapId = "";
  visualLayers: (Phaser.Tilemaps.TilemapLayer | TilePoolLayer)[] = [];
  /** Các lớp ô CẮT MẢNH (bản thử `?tilepool=1`, chỉ bản đồ > 192x168; mặc định tắt, mọi bản đồ hiện có dùng lớp đầy đủ): cảnh cuộn chúng mỗi khung trong `stepTilePool`. */
  private tilePools: TilePoolLayer[] = [];
  private tilePoolPrefilled = false;
  private visualTilemaps: Phaser.Tilemaps.Tilemap[] = [];
  /** Nền tự nhiên (mục 100, `?diahinh=1` tới khi được duyệt): các mảnh vẽ bằng mã phủ trên lớp ô nền; công khai cho script chụp. */
  ground?: GroundLayer;
  /** Chống đua: chunk nền về sau khi đã gỡ / đổi bản đồ thì bị bỏ. */
  private groundSeq = 0;
  /** Phần lộ ra ngoài biên bản đồ (mục 149.2): cây, đá soi gương và sương; công khai cho script chụp. */
  ngoaiBien?: NgoaiBien;
  private ngoaiBienSeq = 0;
  /** Kỳ cảnh (đảo bay... mục 104.3; `?kycanh=1` tới khi được duyệt); công khai cho script chụp. */
  kyCanh?: KyCanhLayer;
  /** Đồ trấn (#2943) của vùng đã có kỳ cảnh: tờ riêng `<vùng>-tran`. */
  doTran?: KyCanhLayer;
  /** Sinh vật nền (#2901, `?sinhvat=0` để tắt): tự tải, tự dựng lại khi đổi bản đồ. */
  critters = new CritterHost(window.location.search);
  /** Linh thú đi theo người chơi (#3504). */
  linhThuCanh = new LinhThuCanh(this);
  private readonly petCua = (id: string): unknown => this.state.players.get(id)?.pet;
  private readonly thuChan = (x: number, y: number): boolean => this.map.circleBlocked(x, y, 6);
  /** Hạt thời tiết tự làm + mưa (#2901, `?thoitiet=0` về hình cũ, `mua` xem mưa). */
  private weatherArt = new WeatherArt(window.location.search);
  /** Cây nguyên khối của lớp hình Tiled (mục 73): mỗi ô thân cây là một sprite neo ở gốc, xếp lớp theo y */
  private visualTrees: Phaser.GameObjects.Image[] = [];
  private readonly catKhung = new CatKhung();
  /** Hình vật đặt tay (`MapDef.props`, #2663): sống tới khi đổi bản đồ, không dựng lại cùng nền. */
  private propImages: { im: Phaser.GameObjects.Image; standing: boolean }[] = [];
  private propsSeq = 0;
  private propSheet?: PropSheet;
  /** Khu dân cư (mục 114; `?khudancu=1` tới khi được duyệt): sống tới khi đổi bản đồ như vật đặt tay, không phụ thuộc cờ cảnh kiểu mới; công khai cho script chụp. */
  khuDanCu?: KhuDanCuLayer;
  /** Trận pháp đang đứng trong phòng (mục 121 B5): sổ theo tin của máy chủ; lớp vẽ nạp lười ở lần đầu có trận. */
  readonly tranZones = new TranZones(0);
  tranLayer?: TranLayer;
  private tranDangNap = false;
  /** Nền nhà vẽ tạm theo `MapDef.walls` khi tờ khu dân cư tải hỏng: chỗ chặn đường không bao giờ vô hình. */
  private nenNha?: Phaser.GameObjects.Graphics;
  private khuSeq = 0;
  /** Mờ khi che người (L3 của #2146, `gfx/scenery/occlusion.ts`): chỉ có khi có sprite cao >= ngưỡng (mặc định 3 ô; hiện chưa có vật nào, nên không tốn gì). */
  private occ?: { fader: OcclusionFader };
  /** Độ sâu đồ rơi: món nằm sau cây / đá được vẽ trên vật che (#2777). */
  private lootDepth?: LootDepth;
  private readonly occSubjects: OccSubject[] = [];
  /** Sprite cây mặc định đã bị thay (ẩn), chờ huỷ dần mỗi khung. */
  private retiringTrees: Phaser.GameObjects.Image[] = [];
  /** Thảm chờ ghi vào lớp `decor` (lát 3b-2): `stepScenery` ghi `SCENERY_TILES_PER_FRAME` ô mỗi khung. Bỏ khi dựng lại / đổi bản đồ (lớp ô cũ đã huỷ). */
  private pendingGridTiles: GridTile[] = [];
  /** Số thứ tự lần xin `scenery.json`: tăng khi dựng lại / rời bản đồ để lần tải dở về muộn bị bỏ. */
  private scenerySeq = 0;
  /** Cảnh quan (L2 của #2146, sau cờ `?scenery=1` mặc định TẮT): việc rải đang chạy theo lát (mỗi khung <= `SCENERY_BUDGET_MS`) và hình tạm theo loại. */
  private sceneryRun?: {
    job: SceneryJob;
    looks: ReadonlyMap<string, TempLook>;
    /** Khung của catalog (khung thật của tờ cảnh quan nếu gói có, L4). */
    frames: ReadonlyMap<string, SceneryFrame>;
    /** Phần thêm của bản đồ vẽ riêng (mục 96): khóm cỏ cao và xê dịch cây. */
    extra: { tall?: readonly string[]; jitter: boolean; noFlip?: boolean };
    mapId: string;
    startedAt: number;
  };
  /**
   * Hiệu ứng thêm của gói cảnh quan (#2628, cờ `?sceneryfx`, mặc định BẬT, `=0` tắt): các bộ hạt `WeatherKind` thêm theo bậc (`planSceneryFx`), mỗi bộ có mốc phát riêng (`nextAt`);
   * `null` khi cờ tắt / gói không có `fx` hợp lệ / bậc Thấp. Phát cạnh thời tiết gốc ở `emitWeather` (cùng `weatherPaused` và hồ sơ `weather`); bỏ khi dựng lại / đổi bản đồ.
   */
  private sceneryFx: { emitters: readonly FxEmitter[]; nextAt: (number | undefined)[] } | null =
    null;
  /** Số liệu cảnh quan cho E2E / chẩn đoán (`window.__scene.scenery`); `undefined` khi cờ tắt. `state` `done` = đã thay cây, `kept` = phủ chưa đủ nên giữ cây mặc định. */
  scenery?: {
    state: "running" | "done" | "kept";
    /** Catalog lấy từ đâu: `temp` (hình tạm của L2, gói chưa có `scenery.json`), `pack` (`scenery.json` của gói `map:<id>`), `temp-fallback` (gói có tệp nhưng hỏng / rỗng nên dùng catalog tạm), `none` (chế độ `?scenery=auto`: gói thiếu / hỏng / chưa đủ khung thật nên BỎ HẲN, giữ cây mặc định). */
    source: "temp" | "pack" | "temp-fallback" | "none";
    /** Lý do bỏ việc khi rải / thay cây ném lỗi (cây mặc định được giữ). */
    error?: string;
    steps: number;
    ms: number;
    /** Lần gọi bộ rải LÂU NHẤT trong một khung (ms): phần việc riêng của cảnh quan, không lẫn nhịp khung của cả trang. */
    maxStepMs: number;
    applyMs: number;
    objects: number;
    big: number;
    covered: number;
    treeCells: number;
    /** Cảnh chặn (đá, lát 3a của L4): số ô `T.Rock` của bản đồ, số ô các khuôn cảnh chặn phủ, số sprite đã vẽ (0 khi gói chưa có khung thật cho đá), trạng thái (`none` = gói không có cảnh chặn vẽ được; `kept` = phủ chưa đủ nên giữ ô đá mặc định). */
    rockCells?: number;
    rockCovered?: number;
    rocks?: number;
    /** Trong `rocks`: số VẬT đá vẽ bằng Ô của lớp `decor` (đá 1x1 lát 3b, đá tảng nhiều ô lát 3b-3; không thêm draw call); phần còn lại (`rocks - rockTiles`) là sprite `Image`. */
    rockTiles?: number;
    /** Số Ô của lớp `decor` mà các vật đá vẽ bằng ô chiếm (đá 1x1 một ô, đá tảng 2x2 bốn ô). */
    rockTileCells?: number;
    rockState?: "none" | "done" | "kept";
    /** Số sprite cây VÀ cảnh vẽ bằng khung THẬT của tờ cảnh quan (L4); phần còn lại là hình tạm. 0 khi gói chưa có tờ. */
    realFrames?: number;
    fingerprint: string;
    /** Chia nhỏ thời gian thay cây (ms): tạo sprite mới / huỷ cây mặc định. */
    createMs?: number;
    destroyMs?: number;
    /** Riêng thời gian ghi ô (ms): `putGridTiles` cho đá 1x1 + thảm vào lớp `decor` (đã nằm trong `destroyMs`). */
    putMs?: number;
    /** Thảm (lát 3b-2): số thảm vẽ bằng Ô của lớp `decor`; số bỏ vì ô nguồn đã có gì (cỏ cao / đá / thân cây / thảm khác); số bỏ vì không vẽ được bằng ô (khung ngoài lưới, chân khác 1x1). */
    thamTiles?: number;
    /** Thảm còn chờ ghi vào lớp `decor` (giảm dần mỗi khung; 0 = đã ghi hết). */
    thamPending?: number;
    thamOccupied?: number;
    thamUndrawable?: number;
    /** Bản đồ vẽ riêng (mục 96): số cảnh không chặn vẽ bằng sprite, số ô cỏ cao đã đổi hình. */
    free?: number;
    tallTiles?: number;
    /** Hiệu ứng thêm (#2628, `?sceneryfx`, mặc định BẬT): các bộ hạt đang chạy và số lần đã phát (vắng khi cờ tắt). */
    fx?: { emitters: readonly FxEmitter[]; played: number };
  };
  private visualSeq = 0;
  /** Atlas quái (các gói `atlas:hoa_than`, `atlas:luyen_hu`..., `gfx/atlas-overlay.ts`): gói đang xin / số lần đã xin trong scene này (gói lỗi thì xin lại ở lần quái thuộc gói sinh sau, tối đa 3 lần MỖI gói). */
  private monPackAsking = new Set<string>();
  /** Gói chuyển động quái (#2659 lát 2): loài -> manifest + khoá texture của gói (chỉ loài ĐỦ khung); gói đang xin / số lần thử. */
  private motionOf = new Map<string, { def: MonMotionDef; key: string }>();
  private motionAsking = new Set<string>();
  private motionTries = new Map<string, number>();
  /** Thân NPC từ gói riêng (Wuxia, `gfx/private-npc.ts`): NPC đang nạp ảnh. */
  private privateNpcBusy = new Set<string>();
  private monPackTries = new Map<string, number>();
  /** Gói thân Xianxia (`gfx/body-pack.ts`): đang xin / số lần đã xin MỖI gói trong scene này (lỗi thì xin lại ở lần đổi bản đồ sau, tối đa 3). */
  private bodyPackAsking = new Set<string>();
  private bodyPackTries = new Map<string, number>();
  /** Cờ `?than_nam=1` (lát 2, NV-01; MẶC ĐỊNH TẮT tới khi người dùng đồng ý): bật thì người chơi nam cũng dùng thân Xianxia. Đọc MỘT lần (đổi cờ phải tải lại trang). */
  private readonly thanNamOn =
    typeof window !== "undefined" && xianxiaMaleEnabled(window.location.search);
  /** Số lần đã làm mờ chuyển từ nền cũ sang lớp hình (công khai cho script kiểm `?debug`). */
  visualFades = 0;
  /** Ánh sáng môi trường + vignette (M5.3 #332 bước 2b): hai ảnh phủ cố định theo màn hình, hiện theo hồ sơ chất lượng. */
  lightAmbient?: Phaser.GameObjects.Image;
  lightVignette?: Phaser.GameObjects.Image;
  private lightLayoutKey = "";
  /**
   * Thời tiết bằng hạt (M5.3 #332 bước 2c). Tắt khi `?debug` (trừ `?weather=1`) để các script đo hạt / điểm ảnh có cảnh sạch;
   * e2e bật / tắt lúc chạy bằng thuộc tính này.
   */
  weatherPaused = false;
  /** Mặt nước lấp lánh (M5.3 #332 bước 2e): MỘT lớp tilemap chỉ gồm ô nước, tileset canvas nhỏ vẽ lại ~4 lần/giây. */
  private waterTilemap?: Phaser.Tilemaps.Tilemap;
  waterLayer?: Phaser.Tilemaps.TilemapLayer;
  private waterPhaseKey = -1;
  /** Đốm nước đứng yên khi `?debug` (trừ `?water=1`): cảnh tĩnh để các script điểm ảnh có ảnh đối chứng không nhiễu. */
  waterPaused = false;
  /** Sương trôi (M5.3 #332 bước 2d): các ảnh mảng sương (cố định theo màn hình) + bố cục theo tỉ lệ khung nhìn. */
  fogImages: Phaser.GameObjects.Image[] = [];
  private fogPatches: FogPatch[] = [];
  private fogSpeed = 0;
  private fogLastNow = 0;
  /** Sương đứng yên khi `?debug` (trừ `?fog=1`): cảnh tĩnh để các script điểm ảnh có ảnh đối chứng không nhiễu. */
  fogPaused = false;
  private weatherNextAt: number | undefined;
  private townVisuals: Phaser.GameObjects.GameObject[] = [];
  private portalVisuals: Phaser.GameObjects.GameObject[] = [];
  /** Khoá tờ cổng đang vẽ (`gfx/portal`); rỗng = hình tròn cũ. Công khai cho kịch bản kiểm. */
  portalArt = "";
  private portalSeq = 0;
  /** Cửa bí cảnh cạnh Thủ môn (VT-07), chỉ ở Lạc Hà. Công khai cho kịch bản kiểm. */
  dungeonGate?: DungeonGate;
  private nearPortal: PortalDef | null = null;
  /** Điểm dịch chuyển đã mở ở bản đồ này (tin riêng từ máy chủ) và điểm đang đứng cạnh (mục 131) */
  private waypointIds: readonly string[] = [];
  private nearWaypoint: WaypointDef | null = null;
  /** Trụ dịch chuyển của bản đồ đang đứng; bản đồ không có điểm thì không nạp gì. Công khai cho script chụp. */
  truLayer?: TruLayer;
  private truSeq = 0;
  /** Lúc (ms, performance.now) bấm Dùng vật phẩm gần nhất: chip chế phẩm mới hiện ngay sau đó thì báo thành công (`useSuccessText`, #514) */
  private lastUseAt: number | null = null;

  constructor(
    private room: Room,
    map?: GameMap,
  ) {
    super("world");
    this.map = map ?? getMap(DEFAULT_MAP_ID)!;
  }

  private get state(): any {
    return this.room.state;
  }
  private get sid() {
    return this.room.sessionId;
  }

  preload() {
    preloadAssets(this);
  }

  create() {
    this.detectRenderer(); // TRƯỚC mọi lớp phủ: Canvas2D không có `setTint` (#2149)
    makeTextures(this);

    // cắt cây ngoài khung nhìn ngay trước khi Phaser lọc danh sách vẽ: lúc này camera đã chốt khung nhìn nên không trễ khung nào, kể cả khi dịch chuyển (#4016)
    const cams = this.cameras;
    const loc = Object.getPrototypeOf(cams).getVisibleChildren as typeof cams.getVisibleChildren;
    cams.getVisibleChildren = (ds, cam) => {
      if (cam === cams.main) this.catKhung.step(this.visualTrees, cam.worldView, cam.id);
      return loc.call(cams, ds, cam);
    };

    // NPC nhiều khung (#3114): dựng TRƯỚC `buildMapVisuals()` (nó dựng NPC của bản đồ và `spawnNpcs` gọi `npcDt.bind`)
    this.npcDt = new NpcDtLayer({
      io: createHuTextureIo(browserHuIoDeps(this.textures, () => undefined)),
      tier: () => getQuality().tier,
      reduced: () => getQuality().reducedMotion,
      now: () => this.time.now,
      inView: (x, y, pad) => this.inView(x, y, pad),
    });
    this.dropMapProps(); // cảnh khởi động lại: hình của lượt trước đã huỷ cùng cảnh
    this.buildMapVisuals();
    ui.setCurrentMapId(this.map.def.id);
    this.prefetchPacks();
    // Bản đồ có gói quái vẽ riêng (Hóa Thần, Luyện Hư...): xin gói ngay (thiếu thì quái dùng hình mượn ở atlas chính, không treo)
    for (const pack of packsOfMap(this.map.def.id)) this.wantMonsterPack(pack);
    for (const pack of MOTION.packsOfMap(this.map.def.id)) this.wantMotionPack(pack);
    // Thân người chơi Xianxia (thân nữ): xin MỘT lần lúc vào phòng bất kể giới tính của mình (thiếu gói thì mọi người giữ dáng chibi, không treo)
    this.wantBodyPack();
    // Nền từ gói riêng (mục 63): xin gói, nạp dải ô khi sẵn sàng (kể cả về muộn) rồi dựng lại nền MỘT lần; không có gói thì không làm gì
    this.refreshPrivateTileset();
    this.refreshPrivateNpcs(); // thân NPC từ gói riêng (Wuxia): xin gói + nạp ảnh; không có gói thì NPC giữ chibi
    // Lớp hình Tiled (S3b): gói `map:<id>` có `visual.json` + ảnh tileset thì vẽ thay lớp ô cũ; về muộn thì dựng lại MỘT lần
    this.refreshMapVisual();
    this.refreshMapProps();
    this.startKhuDanCu();
    this.startTru();
    // Người chơi bật / tắt "Cảnh bản đồ kiểu mới" ở Cài đặt: dựng lại nền ngay
    const offVisualPref = onMapVisualPref(() => this.applyMapVisualPref());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, offVisualPref);
    const offPrivateReady = packs().onReady((id) => {
      if (isPrivatePackDefId(id)) this.refreshPrivateTileset();
      if (isPrivatePackDefId(id)) this.refreshPrivateNpcs(); // gói riêng về muộn: thân NPC (Wuxia) đổi ngay
      if (id === mapPackId(this.map.def.id)) this.refreshMapVisual();
      if (id === propPackId(this.map.def.id)) this.refreshMapProps();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, offPrivateReady);

    // Lõi hiệu ứng (#325): ngân sách theo hồ sơ chất lượng; đóng cảnh thì giải phóng sạch
    if (avatarLayersOn())
      this.avatar = new AvatarSystem({
        scene: this as unknown as AvatarControllerScene,
        tier: getQuality().tier,
        store: sharedLayerStore(), // dùng chung kho ảnh với màn tạo nhân vật: gói hình chỉ giải mã một lần cho cả phiên
        v2: avatar8On() ? { shared: sharedV2 } : undefined, // gói tám hướng cho ngoại hình đủ tờ (mặc định BẬT, `?avatar8=0` tắt)
      });
    if (this.avatar && avatar8On()) this.flySwords = new FlySwords(this);
    // `?fx=goc` (mục 94.4): quay về hiệu ứng cũ thì KHÔNG dựng kho vệt (không tải, không vẽ); hình nhân vật theo lớp vẫn giữ
    if (this.avatar && fxTuLam())
      this.fxStore = new FxTrailStore({
        baseUrl: FX_PACK_BASE_URL,
        size: AVATAR_ART_L0.size,
        fetchJson: fetchJsonUrl,
        decode: decodePngUrl,
      });
    if (this.avatar && this.fxStore && avatar8On())
      this.vetStore = new VetPlainStore({
        baseUrl: VET_V2_BASE_URL,
        size: AVATAR_ART_L0.size,
        decode: decodePngUrl,
      });
    for (const anim of FX_ANIM_LIST) this.fxStore?.get(anim); // tải sẵn sáu tờ vệt (đòn đánh + năm tư thế niệm, mỗi tờ hai tệp nhỏ ~1,5 KB) để đòn / chiêu ĐẦU TIÊN đã có vệt
    this.fx = createFxSystem(this, { getProfile: getQuality, depth: () => this.map.worldH });
    this.monFx = new MonFx(this, {
      low: () => getQuality().tier === "low",
      reduced: () => getQuality().reducedMotion,
    });
    this.monFxLow = getQuality().tier === "low";
    this.momentsFrom = this.time.now;
    this.startBossMoments();
    this.startPlayerMoments();
    this.telegraphs = new TelegraphLayer(this, {
      boltSkin: (m) => this.monFx.bolt(this.monsters.get(m.by ?? "")?.monKind, m.element),
      warnImage: () => makeWarnImage(this),
      emitterBudget: () => getQuality().emitterBudget,
      reduced: () => getQuality().reducedMotion,
      inView: (x, y, pad) => this.inView(x, y, pad),
      isBlocked: (x, y) => this.map.isBlockedPx(x, y), // đạn cắt tầm ở ô chặn như máy chủ
      canopyDepth: (x, y, r) =>
        this.lootDepth?.phu(x, y, r) ? visualOverDepth(this.map.worldH) + 0.005 : null,
      // Mình đứng trong vùng báo trước đòn: viền trắng dày + một tiếng báo cho vùng đó (nhìn vị trí đoán trước, đúng chỗ thân mình đang hiện)
      player: () => (this.hasMe ? { x: this.predX, y: this.predY, r: PLAYER_RADIUS } : null),
      onDanger: () => {
        this.dangerCues++;
        sound.warn();
      },
    });
    if (getQuality().tier !== "low") loadWarnArt(this);
    this.pbolts = new PBoltLayer(this, {
      emitterBudget: () => getQuality().emitterBudget,
      reduced: () => getQuality().reducedMotion,
      inView: (x, y, pad) => this.inView(x, y, pad),
    });
    this.windups = new WindupLayer(this, {
      emitterBudget: () => getQuality().emitterBudget,
      reduced: () => getQuality().reducedMotion,
      inView: (x, y, pad) => this.inView(x, y, pad),
      watch: (by, mine) => this.windupWatch(by, mine),
      onRelease: (plan, x, y) => this.onWindupRelease(plan, x, y),
    });
    this.persists = new PersistLayer(this, {
      emitterBudget: () => getQuality().emitterBudget,
      reduced: () => getQuality().reducedMotion,
      inView: (x, y, pad) => this.inView(x, y, pad),
      anchor: (by, mine) => this.persistAnchor(by, mine),
      huOn: (id) => this.hu.persistActive(id),
      huDrop: (id) => this.hu.dropPersist(id),
      huMove: (id, x, y) => this.hu.movePersist(id, x, y),
      huEnd: (id, now) => this.hu.endPersist(id, "gone", now),
    });
    this.huTex = new HuTextures({
      io: createHuTextureIo(browserHuIoDeps(this.textures, (key) => this.hu?.dropKey(key))),
      tier: () => getQuality().tier,
      now: () => this.time.now,
    });
    this.trTex = new TrTextures({
      io: createHuTextureIo(browserHuIoDeps(this.textures, (key) => this.trLayer?.dropKey(key))),
      tier: () => getQuality().tier,
      now: () => this.time.now,
    });
    this.trLayer = new TrLayer(this as unknown as TrSceneLike, {
      textures: this.trTex,
      tier: () => getQuality().tier,
      reduced: () => getQuality().reducedMotion,
      now: () => this.time.now,
    });
    this.hu = new HuLayer(this, {
      textures: this.huTex,
      tier: () => getQuality().tier,
      reduced: () => getQuality().reducedMotion,
      alive: (key) => this.textures.exists(key),
      vien: (skill) => mauVienChieu(skill, this.map.def.id),
    });
    this.ctTex = new CtTextures({
      io: createHuTextureIo(browserHuIoDeps(this.textures, (key) => this.ctLayer?.dropKey(key))),
      tier: () => getQuality().tier,
      now: () => this.time.now,
    });
    this.ctLayer = new CtLayer(this, {
      textures: this.ctTex,
      tier: () => getQuality().tier,
      reduced: () => getQuality().reducedMotion,
      alive: (key) => this.textures.exists(key),
      anchor: (by) => {
        const r = this.monsters.get(by)?.root;
        return r ? { x: r.x, y: r.y, depth: r.depth } : undefined;
      },
    });
    this.auras = new AuraLayer(this, {
      tier: () => getQuality().tier,
      anchor: (by, mine) => this.persistAnchor(by, mine),
    });
    ensureShadowTexture(this);
    this.weatherPaused =
      typeof window !== "undefined" && !weatherEnabledByUrl(window.location.search);
    this.waterPaused =
      typeof window !== "undefined" && !ambientEnabledByUrl(window.location.search, "water");
    this.fogPaused =
      typeof window !== "undefined" && !ambientEnabledByUrl(window.location.search, "fog");
    const offQuality = onQualityChange(() => {
      this.applyLight();
      this.applyFog();
      this.syncMotionTier();
      this.syncMonFxTier();
      this.ground?.setHalf(groundHalf(getQuality().tier));
      this.syncKyCanh();
      this.syncDoTran();
      // Đổi bậc lúc đang chơi: gỡ tờ TR dư theo trần mới (về Thấp thì gỡ hết, chấm cũ quay lại). `TrLayer.sync` ở bậc Thấp trả về sớm nên không tới `get()` để tự gỡ (A, review #3066)
      this.trTex?.syncTier();
      this.npcDt?.syncTier(); // NPC nhiều khung (#3114): về Thấp thì trả hình đứng + gỡ dải
      this.ctTex?.syncTier(); // CT (#2987): về Thấp thì gỡ hết tờ, hình báo trước cũ vẫn còn
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", this.applyCameraFrame, this);
      offQuality();
      this.tranChip.hide();
      this.critters.destroy();
      this.linhThuCanh.destroy();
      this.theCucCanh?.destroy();
      this.theCucCanh = undefined;
      this.tranLayer?.destroy();
      this.tranLayer = undefined;
      this.dropTru();
      this.unregisterRendererStat?.();
      this.unregisterRendererStat = undefined;
      this.gmClosed = true;
      this.gmPanel?.reset();
      this.gmPanel = undefined;
      this.avatar?.destroy();
      this.avatar = undefined;
      this.fxStore = undefined;
      this.vetStore = undefined;
      this.flySwords?.destroy();
      this.flySwords = undefined;
      this.fx.destroy();
      this.bossMoments?.clear(true);
      this.bossMoments = undefined;
      this.playerMoments?.clear();
      this.playerMoments = undefined;
      this.telegraphs.destroy();
      this.pbolts.destroy();
      this.windups.destroy();
      this.persists.destroy();
      this.hu.destroy();
      this.huTex.clear();
      this.trTex.clear();
      this.npcDt.destroy();
      this.ctLayer.destroy();
      this.ctTex.clear();
    });

    // Mũi tên chỉ hướng nhiệm vụ xoay quanh người chơi
    this.createNavArrow();

    this.hudNextAt = 0;
    this.hudSnap = true;
    this.applyCameraFrame();
    this.scale.on("resize", this.applyCameraFrame, this);

    ui.init({
      onUse: (slot, itemId) => {
        if (this.isReconnecting) return;
        this.lastUseAt = performance.now();
        const req = useRequest(slot, itemId);
        this.room.send(req.type, req.payload);
      },
      onEquip: (slot) => !this.isReconnecting && this.room.send("equip", { slot }),
      onUnequip: (slot) => !this.isReconnecting && this.room.send("unequip", { slot }),
      onCraft: (recipeId) => !this.isReconnecting && this.room.send("craft", { recipeId }),
      onDrop: (slot, qty) =>
        !this.isReconnecting &&
        this.room.send("dropItem", qty !== undefined ? { slot, qty } : { slot }),
      onPickup: () => !this.isReconnecting && this.pickupNearest(),
      // Esc khi không còn bảng nào để đóng: bỏ chọn mục tiêu (QUYET_DINH_M3 mục 13, #463)
      onClearTarget: () => {
        const r = escapeTarget(ui.getAimMode(), this.targetState());
        if (!r.handled) return false; // chế độ Tự động mà không ghim tay: Esc không làm gì (bỏ ra là chọn lại ngay)
        this.applyTargetState(r.state);
        return true;
      },
      onTalk: () => !this.isReconnecting && this.talkClosestNpc(),
      // Bảng Công pháp (M7.6): gắn / gỡ chiêu; KHÔNG đoán trước kết quả, máy chủ trả `skills` (sổ đúng) hoặc toast khi từ chối
      onSkillSlot: (slot, skillId) =>
        !this.isReconnecting && this.room.send(SKILL_MSG.slot, slotMessage(slot, skillId)),
      onSkillsOpen: () => this.refreshSkillsPanel(),
      // Túi đồ kiểu mới: khoá / mở khoá một loại món (`invLock`); máy chủ kiểm id + trần + giới hạn tần suất rồi trả `inv` kèm cả danh sách khoá
      onInvLock: (itemId, locked) =>
        !this.isReconnecting && this.room.send(INV_LOCK_MSG, { itemId, locked }),
      isFighting: () => this.isFighting(),
      inCombat: () => this.isInCombat(),
      // Bảng Công pháp kiểu mới (`?menu=moi`, #3879): khung xem trước chiêu. `import()` PHẢI nằm ở đây (đầu `xem-truoc-chieu.ts` giải thích), chunk chỉ nạp lúc người chơi chọn xem một chiêu
      onSkillPreview: (host, skillId, level) => this.mountSkillPreview(host, skillId, level),
      onDialogAction: (action) => {
        if (this.isReconnecting) return;
        if (action.kind === "accept") {
          this.questAsked = action.questId;
          this.room.send("questAccept", { questId: action.questId });
        } else if (action.kind === "turnIn")
          this.room.send("questTurnIn", { questId: action.questId });
        else if (action.kind === "trade") this.room.send("trade", { tradeId: action.tradeId });
        else if (action.kind === "dungeon") {
          if (isMockDungeonEnabled()) {
            ui.onDungeonInvite(MOCK_DUNGEON_SAMPLES.invite(this.me()?.name || "Tô Vân Hạc"));
          } else {
            this.room.send(DUNGEON_MSG.open, { dungeonId: action.dungeonId });
          }
        }
      },
      onTrackQuest: (id) => this.showQuestNav(id),
      drawQuestAim: (canvas, art) => this.drawQuestAim(canvas, art),
      onPartyLeave: () => !this.isReconnecting && this.room.send("partyLeave"),
      onPartyKick: (name) => !this.isReconnecting && this.room.send("partyKick", { name }),
      onPartyInvite: (name) => !this.isReconnecting && this.room.send("partyInvite", { name }),
      onPartyAccept: (from) => !this.isReconnecting && this.room.send("partyAccept", { from }),
      onPartyDecline: (from) => !this.isReconnecting && this.room.send("partyDecline", { from }),
      onBuy: (npcId, itemId, qty) =>
        !this.isReconnecting && this.room.send("buy", { npcId, itemId, qty }),
      onSell: (npcId, slot, qty) =>
        !this.isReconnecting && this.room.send("sell", { npcId, slot, qty }),
      onDungeonEnter: (runId) => {
        if (this.isReconnecting) return;
        if (isMockDungeonEnabled()) {
          const dMap = getMap(LINH_HU_MAP_ID)!;
          this.changeMap(this.room, dMap);
          this.predX = dMap.townPx.x;
          this.predY = dMap.townPx.y;
          ui.onDungeonState(MOCK_DUNGEON_SAMPLES.stateBossFight());
        } else {
          this.room.send(DUNGEON_MSG.enter, { runId });
        }
      },
      onDungeonDecline: (runId) => {
        if (this.isReconnecting) return;
        if (!isMockDungeonEnabled()) {
          this.room.send(DUNGEON_MSG.decline, { runId });
        }
      },
      onDungeonLeave: () => {
        if (this.isReconnecting) return;
        if (isMockDungeonEnabled()) {
          const wMap = getMap(DEFAULT_MAP_ID)!;
          this.changeMap(this.room, wMap);
          this.predX = wMap.townPx.x;
          this.predY = wMap.townPx.y;
        } else {
          this.room.send(DUNGEON_MSG.leave, {});
        }
      },
      // Vô Nhai Uyên (T5): chỉ đội trưởng thấy nút Lên tầng kế (máy chủ kiểm lại); rời tháp dùng `towerLeave` (cùng đường rời bí cảnh ở máy chủ)
      onTowerNext: () => !this.isReconnecting && this.room.send(TOWER_MSG.next, {}),
      onTowerLeave: () => !this.isReconnecting && this.room.send(TOWER_MSG.leave, {}),
      // Hộp chọn tầng ở Thủ Môn (T5 lát 3): tin đã qua `parseTowerEnter` ở `ui.ts`; máy chủ kiểm lại mọi điều kiện (đội trưởng, cỡ đội, cảnh giới, tầng mở của TỪNG người)
      onTowerEnter: (msg) => !this.isReconnecting && this.room.send(TOWER_MSG.enter, msg),
      // Bảng Ngoại trang (#2000 lát 3b, `?avatar=lop`): máy chủ làm sạch `look` theo luật `wear` và gửi lại `wardrobe` (kể cả khi từ chối)
      onLookSet: (msg) => !this.isReconnecting && this.room.send(LOOK_MSG.set, msg),
      // Hộp thoại Thợ Tóc (#2000 L5 phần 3): máy chủ kiểm tầm NPC + vai `salon` + phí, làm sạch `look` theo luật `salon`, rồi gửi lại `wardrobe` (kể cả khi từ chối)
      onLookSalon: (msg) => !this.isReconnecting && this.room.send(LOOK_MSG.salon, msg),
      // Hộp thoại cửa hàng phục sức (#2658 d): máy chủ kiểm tầm NPC + vai `shop` + mục bán + ví (trừ ví -> lưu -> cấp kho), rồi gửi toast + `wardrobe` + ví mới
      onLookBuy: (msg) => !this.isReconnecting && this.room.send(LOOK_MSG.buy, msg),
      // vị trí ĐOÁN TRƯỚC (cùng cái cảnh dùng để vẽ); máy chủ vẫn kiểm tầm NPC bằng vị trí THẬT của nó
      getMyPos: () => ({ x: this.predX, y: this.predY, mapId: this.map.def.id }),
      getMyAppearance: () => {
        const me = this.me();
        return me
          ? { look: me.look, gender: me.gender, robe: me.robe, weapon: me.weapon }
          : undefined;
      },
      onDuelChallenge: (name) =>
        !this.isReconnecting && this.room.send(DUEL_MSG.challenge, { name }),
      onDuelAccept: (from) => !this.isReconnecting && this.room.send(DUEL_MSG.accept, { from }),
      onDuelDecline: (from) => !this.isReconnecting && this.room.send(DUEL_MSG.decline, { from }),
      onDuelYield: () => !this.isReconnecting && this.room.send(DUEL_MSG.yield, {}),
      onSectCreate: (name, tag) =>
        !this.isReconnecting && this.room.send(SECT_MSG.create, { name, tag }),
      onSectInvite: (name) => !this.isReconnecting && this.room.send(SECT_MSG.invite, { name }),
      onSectAccept: (from) => !this.isReconnecting && this.room.send(SECT_MSG.accept, { from }),
      onSectDecline: (from) => !this.isReconnecting && this.room.send(SECT_MSG.decline, { from }),
      onSectLeave: () => !this.isReconnecting && this.room.send(SECT_MSG.leave, {}),
      onSectKick: (name) => !this.isReconnecting && this.room.send(SECT_MSG.kick, { name }),
      onSectRank: (name, rank) =>
        !this.isReconnecting && this.room.send(SECT_MSG.rank, { name, rank }),
      onSectTransfer: (name) => !this.isReconnecting && this.room.send(SECT_MSG.transfer, { name }),
      onSectDisband: () => !this.isReconnecting && this.room.send(SECT_MSG.disband, {}),
      onSectMotd: (motd) => !this.isReconnecting && this.room.send(SECT_MSG.motd, { motd }),
      onSectDeposit: (amount) =>
        !this.isReconnecting && this.room.send(SECT_MSG.deposit, { amount }),
      onSectWithdraw: (amount) =>
        !this.isReconnecting && this.room.send(SECT_MSG.withdraw, { amount }),
      onSectVaultDeposit: (msg) =>
        !this.isReconnecting && this.room.send(SECT_MSG.vaultDeposit, msg),
      onSectVaultWithdraw: (msg) =>
        !this.isReconnecting && this.room.send(SECT_MSG.vaultWithdraw, msg),
      onSectVaultPolicy: (drawPerDay) =>
        !this.isReconnecting && this.room.send(SECT_MSG.vaultPolicy, { drawPerDay }),
      onSectHallGet: () => !this.isReconnecting && this.room.send(SECT_MSG.hallGet, {}),
      onBoardsGet: (board) =>
        !this.isReconnecting && this.room.send(SOCIAL_MSG.boardsGet, { board }),
      onWorldBossGet: () => !this.isReconnecting && this.room.send(SOCIAL_MSG.worldBossGet, {}),
      // Gặp chặn đường (mục 52): trả `true` chỉ khi tin thật sự đi (đang nối lại thì không gửi, hộp thoại thử lại sau)
      onAmbushSeen: (m) => this.sendAmbush(AMBUSH_MSG.seen, m),
      onAmbushChoose: (m) => this.sendAmbush(AMBUSH_MSG.choose, m),
      onFinalChoice: (choice) => this.sendFinalChoice(choice),
      onAmbushFlee: (m) => this.sendAmbush(AMBUSH_MSG.flee, m),
      onAchievementsGet: () =>
        !this.isReconnecting && this.room.send(SOCIAL_MSG.achievementsGet, {}),
      onTitleSet: (id) => !this.isReconnecting && this.room.send(SOCIAL_MSG.titleSet, { id }),
      onSectQuestAccept: (questId) =>
        !this.isReconnecting && this.room.send(SECT_MSG.questAccept, { questId }),
      onSectQuestTurnIn: (questId) =>
        !this.isReconnecting && this.room.send(SECT_MSG.questTurnIn, { questId }),
      onSectShopBuy: (itemId, qty) =>
        !this.isReconnecting && this.room.send(SECT_MSG.shopBuy, { itemId, qty: qty ?? 1 }),
      isSectDown: () => Boolean(this.me()?.dead) || ui.isLimboOpen(),
    });

    this.setupInput();
    setupJoystick();
    this.setupNetwork();
    this.setupPerfProbe();
    if (
      typeof window !== "undefined" &&
      (import.meta.env.DEV || new URLSearchParams(location.search).has("debug"))
    ) {
      (window as any).__game = this.game;
      (window as any).__scene = this;
      (window as any).__fx = this.fx;
      // Cho `check-boss-bar.mjs`: bắt lời gọi `sound.boss` (headless không có âm thanh thật) để kiểm tiếng trùm đúng lúc, đúng hệ
      (window as any).__sound = sound;
      // Cho `leak:test`: danh sách mọi công thức hạt đã đăng ký, để khởi động phát MỖI công thức một lần (mỗi công thức tạo MỘT emitter ở lần phát đầu, `fx.ts` emitterFor)
      (window as any).__fxRecipeIds = recipeIds;
      // Cho `leak:test` (client/scripts/leak-test.mjs) dựng lại hình ảnh của từng bản đồ ngay trong trang (#408 bước 4)
      (window as any).__getMap = getMap;
    }
  }

  /** Id kiểu thị giác đang dùng: `mapId`, hoặc kiểu xem trước `?debug&style=<id>` (`styleIdFor`). Chốt MỘT lần cho mỗi bản đồ: được gọi mỗi khung (thời tiết, nước), không tạo đối tượng. */
  private styleId(): string {
    const mapId = this.map.def.id;
    if (this.styleMemo?.mapId !== mapId)
      this.styleMemo = {
        mapId,
        // đấu trường chặn đường mượn kiểu của vùng gốc (`styleKeyOf`, #1136); xem trước `?debug&style=` vẫn thắng
        id: styleIdFor(
          styleKeyOf(this.map.def),
          typeof window === "undefined" ? "" : window.location.search,
        ),
      };
    return this.styleMemo.id;
  }

  /** Gỡ dòng "renderer" của lớp phủ `?perf=1` (đăng ký ở `detectRenderer`). */
  private unregisterRendererStat?: () => void;

  /**
   * Đọc loại bộ dựng THẬT (#2149): `game.renderer.type`. Canvas2D (không WebGL) KHÔNG hỗ trợ `Image.setTint()` nên ba lớp phủ nhuộm bằng `setTint` (ánh sáng chung, vignette, sương) vẽ trắng xoá:
   * `overlayFlags` tắt chúng cho loại này (`gfx/renderer-kind.ts`). Báo MỘT lần ra console và hiện ở lớp phủ `?perf=1` để người đo biết số liệu là của Canvas2D.
   */
  private detectRenderer() {
    const kind = rendererKindOf(this.sys.game.renderer?.type, {
      canvas: Phaser.CANVAS,
      webgl: Phaser.WEBGL,
    });
    setRendererKind(kind);
    if (kind === "canvas")
      console.warn(
        "Tiên Giới: trình duyệt không có WebGL, đang vẽ bằng Canvas2D; tắt ánh sáng / vignette / sương (Canvas2D không có setTint).",
      );
    this.unregisterRendererStat?.();
    this.unregisterRendererStat = registerPerfStat("renderer", () =>
      kind === "canvas" ? "Canvas2D (không WebGL)" : kind === "webgl" ? "WebGL" : "?",
    );
  }

  /** Dựng / cập nhật hai ảnh phủ ánh sáng theo kiểu bản đồ hiện tại và hồ sơ chất lượng (gọi lại khi đổi bản đồ / chất lượng). */
  private applyLight() {
    ensureLightTextures(this);
    const depth = this.map.worldH + 200; // trên mọi thực thể và hạt, dưới HUD (DOM)
    if (!this.lightAmbient)
      this.lightAmbient = this.add
        .image(0, 0, LIGHT_WHITE_KEY)
        .setScrollFactor(0)
        .setOrigin(0.5)
        .setVisible(false);
    if (!this.lightVignette)
      this.lightVignette = this.add
        .image(0, 0, VIGNETTE_KEY)
        .setScrollFactor(0)
        .setOrigin(0.5)
        .setVisible(false);
    this.lightAmbient.setDepth(depth);
    this.lightVignette.setDepth(depth + 1);
    const plan = planLight(styleOf(this.styleId()), overlayFlags(getQuality(), getRendererKind()));
    if (plan.ambient)
      this.lightAmbient.setTint(plan.ambient.color).setAlpha(plan.ambient.alpha).setVisible(true);
    else this.lightAmbient.setVisible(false);
    if (plan.vignette)
      this.lightVignette
        .setTint(plan.vignette.color)
        .setAlpha(plan.vignette.alpha)
        .setVisible(true);
    else this.lightVignette.setVisible(false);
    this.lightLayoutKey = ""; // đặt lại kích thước ở khung kế
  }

  /** Hình thế cục (#3495): nạp khi có tin đầu tiên của phòng. */
  private theCucCanh?: TheCucCanh;
  private theCucDangNap = false;
  private vaoPhongLuc = 0;
  private napTheCucCanh() {
    if (this.theCucCanh || this.theCucDangNap || !theCucNow()) return;
    this.theCucDangNap = true;
    import("../gfx/the-cuc/the-cuc-canh")
      .then(({ TheCucCanh }) => {
        if (this.sys.isActive()) this.theCucCanh = new TheCucCanh(this, this.vaoPhongLuc);
      })
      .catch(() => {})
      .finally(() => (this.theCucDangNap = false));
  }

  private stepTheCucCanh(deltaMs: number) {
    if (!this.theCucCanh) return;
    const q = getQuality();
    this.theCucCanh.step({
      msg: theCucNow(),
      mapId: this.map.def.id,
      now: this.time.now,
      deltaMs,
      depth: this.map.worldH + 198,
      thap: q.tier === "low",
      itDong: q.reducedMotion,
      nhuom: getRendererKind() !== "canvas",
      quai: this.monsters.values(),
    });
  }

  /** Dựng lại các mảng sương theo kiểu bản đồ + hồ sơ chất lượng (số mảng 0 / không sương thì chỉ dọn). */
  private applyFog() {
    for (const im of this.fogImages) im.destroy();
    this.fogImages = [];
    this.fogPatches = [];
    const plan = planFog(
      styleOf(this.styleId()).fog,
      overlayFlags(getQuality(), getRendererKind()),
    );
    if (!plan) return;
    ensureFogTexture(this);
    this.fogPatches = fogPatchLayout(plan.count, this.map.def.seed);
    this.fogSpeed = plan.speed;
    for (let i = 0; i < plan.count; i++)
      this.fogImages.push(
        this.add
          .image(0, 0, FOG_KEY)
          .setScrollFactor(0)
          .setOrigin(0.5)
          .setDepth(this.map.worldH + 150) // trên thực thể và hạt, dưới ánh sáng + vignette (+200)
          .setTint(plan.color)
          .setAlpha(plan.alpha),
      );
    this.fogLastNow = 0;
    this.stepFog(this.time.now); // đặt chỗ NGAY: không để mảng sương nằm ở (0, 0) với cỡ gốc một khung nào
  }

  /** Mỗi khung: trôi các mảng sương (đứng yên khi giảm chuyển động) và đặt chỗ theo khung nhìn hiện tại. */
  private stepFog(now: number) {
    if (this.fogImages.length === 0) return;
    const cam = this.cameras.main;
    const dt = this.fogLastNow ? Math.min(100, now - this.fogLastNow) : 0;
    this.fogLastNow = now;
    const still = getQuality().reducedMotion || this.fogPaused;
    for (let i = 0; i < this.fogImages.length; i++) {
      const p = this.fogPatches[i];
      if (!still) p.u = advanceU(p.u, dt, this.fogSpeed, p.speed, cam.displayWidth, p.size);
      const r = fogRect(p, cam.width, cam.height, cam.displayWidth, cam.displayHeight);
      if (r) this.fogImages[i].setPosition(r.x, r.y).setDisplaySize(r.w, r.h);
    }
  }

  /** Đốm sáng mặt nước: vẽ lại mỗi `WATER_STEP_MS` (giảm chuyển động hoặc bậc Thấp: một khung tĩnh, không vẽ lại). */
  private stepWater(now: number) {
    if (!this.waterLayer) return;
    const prof = getQuality();
    const still = prof.reducedMotion || prof.tier === "low" || this.waterPaused;
    const key = shimmerPhaseKey(now, still);
    if (key === this.waterPhaseKey) return;
    this.waterPhaseKey = key;
    drawShimmer(ensureWaterTexture(this), styleOf(this.styleId()), still ? 0 : key * WATER_STEP_MS);
  }

  /** Thời tiết: mỗi nhịp một lần phát phủ khung nhìn (kế hoạch thuần ở gfx/map-weather.ts; hồ sơ chất lượng quyết định tốc độ). */
  private emitWeather(now: number) {
    if (this.weatherPaused) return;
    const prof = getQuality();
    const view = this.cameras.main.worldView;
    if (this.weatherArt.step(this, this.fx, this.map.def.id, prof, view, now)) return;
    const plan = planWeather(
      styleOf(this.styleId()).weather,
      prof.weather,
      prof.reducedMotion,
      view,
      now,
      this.weatherNextAt,
    );
    if (plan) {
      this.weatherNextAt = plan.nextAt;
      this.fx.play(plan.recipe, plan.x, plan.y, { area: plan.area });
    }
    this.emitSceneryFx(now, prof);
  }

  /**
   * Hiệu ứng thêm của gói cảnh quan (#2628, `?sceneryfx`, mặc định BẬT): MỖI emitter đi đúng đường `planWeather` + `fx.play` của thời tiết gốc (cùng hồ sơ `weather` / giảm chuyển động), nhịp riêng.
   * Không có `sceneryFx` (cờ tắt / bậc Thấp / gói không có `fx`) thì không làm gì và không cấp phát.
   */
  private emitSceneryFx(now: number, prof: ReturnType<typeof getQuality>) {
    const s = this.sceneryFx;
    if (!s) return;
    const view = this.cameras.main.worldView;
    for (let i = 0; i < s.emitters.length; i++) {
      const plan = planWeather(
        s.emitters[i]!,
        prof.weather,
        prof.reducedMotion,
        view,
        now,
        s.nextAt[i],
      );
      if (!plan) continue;
      s.nextAt[i] = plan.nextAt;
      this.fx.play(plan.recipe, plan.x, plan.y, { area: plan.area });
      if (this.scenery?.fx) this.scenery.fx.played++;
    }
  }

  /** Giữ hai ảnh phủ che đủ khung nhìn khi camera đổi cỡ / thu phóng (so sánh vài con số mỗi khung, không cấp phát). */
  private layoutLight() {
    const cam = this.cameras.main;
    const k = `${cam.width}|${cam.height}|${cam.zoom}`;
    if (k === this.lightLayoutKey) return;
    const r = lightRect(cam.width, cam.height, cam.displayWidth, cam.displayHeight);
    if (!r) return;
    this.lightLayoutKey = k;
    this.lightAmbient?.setPosition(r.x, r.y).setDisplaySize(r.w, r.h);
    this.lightVignette?.setPosition(r.x, r.y).setDisplaySize(r.w, r.h);
  }

  private privateTilesetBusy = false;

  /**
   * Nền từ gói riêng (mục 63, `gfx/private-tileset.ts`): xin các gói riêng của bản đồ hiện tại (`PRIVATE_MAP_PACKS`), và khi dải ô `tileset` đã sẵn sàng thì nạp texture
   * rồi dựng lại nền MỘT lần. Bảng rỗng / gói thiếu / tệp lỗi / sai cỡ thì không làm gì (giữ hình thay thế `tileset.png`).
   */
  /**
   * Thân NPC từ gói riêng (Wuxia RTS Pixel Lite; NPC-02 / 05 / 08): xin gói, nạp ảnh của các NPC thuộc bản đồ HIỆN TẠI khi gói sẵn sàng (kể cả về muộn: gọi lại ở `onReady`), rồi đổi sprite NPC đang đứng sang
   * thân riêng. Gói thiếu / lỗi / sai cỡ thì NPC giữ chibi (không ném lỗi, không toast). KHÔNG chặn màn chuyển cảnh (không nằm trong `PRIVATE_MAP_PACKS`).
   */
  private refreshPrivateNpcs() {
    const mine = npcsOfMap(this.map.def.id).filter((n) => hasPrivateNpcArt(n.id));
    if (mine.length === 0) return;
    const p = packs();
    void p.ensure(privatePackDefId(PRIVATE_NPC_PACK));
    for (const npc of mine) {
      if (this.privateNpcBusy.has(npc.id)) continue;
      if (this.textures.exists(privateNpcTextureKey(npc.id))) {
        this.applyPrivateNpc(npc.id);
        continue;
      }
      const url = privateNpcUrl(p, npc.id);
      if (!url) continue;
      this.privateNpcBusy.add(npc.id);
      loadPrivateNpcTexture(this, npc.id, url, (ok) => {
        this.privateNpcBusy.delete(npc.id);
        if (ok && this.sys.isActive()) this.applyPrivateNpc(npc.id);
      });
    }
  }

  /** Đổi sprite của NPC đang đứng sang thân riêng (cùng cỡ 36 x 42 nên vị trí / tên không dời). */
  private applyPrivateNpc(npcId: string) {
    const ne = this.npcs.get(npcId);
    const key = privateNpcTextureKey(npcId);
    if (ne && this.textures.exists(key) && ne.sprite.texture.key !== key) ne.sprite.setTexture(key);
  }

  private refreshPrivateTileset() {
    const p = packs();
    const own = Object.prototype.hasOwnProperty.call(PRIVATE_MAP_PACKS, this.map.def.id)
      ? PRIVATE_MAP_PACKS[this.map.def.id]!
      : [];
    for (const id of own) void p.ensure(privatePackDefId(id));
    if (this.privateTilesetBusy || this.textures.exists(PRIVATE_TILESET_KEY)) return;
    const url = privateTilesetUrl(p);
    if (!url) return;
    this.privateTilesetBusy = true;
    loadPrivateTilesetTexture(this, url, (ok) => {
      this.privateTilesetBusy = false;
      if (ok && this.sys.isActive()) this.buildMapVisuals();
    });
  }

  /**
   * Áp lựa chọn "Cảnh bản đồ kiểu mới" của người chơi NGAY (không cần tải lại): tắt -> quên lớp hình, dựng lại nền cũ; bật -> dùng lớp hình đã nạp (làm mờ chuyển) hoặc xin gói nếu chưa có.
   */
  private applyMapVisualPref() {
    const on = mapVisualEnabled(window.location.search, safeLocalStorage());
    if (!on) {
      this.visualSeq++; // vô hiệu mọi lần xin đang chạy
      if (this.visualMap) {
        this.visualMap = undefined;
        this.visualMapId = "";
        this.buildMapVisuals();
      }
      return;
    }
    if (this.visualMap && this.visualMapId === this.map.def.id) this.buildMapVisuals(true);
    else this.refreshMapVisual();
  }

  /** Huỷ ba lớp hình Tiled (nếu có). */
  /** Lớp ô cắt mảnh mỗi khung (không có thì thoát ngay): lần đầu nạp hết mảnh quanh khung nhìn, sau đó cuộn theo ngân sách chung cho ba lớp. */
  private stepTilePool(): void {
    if (this.tilePools.length === 0) return;
    const view = this.cameras.main.worldView;
    if (!this.tilePoolPrefilled) {
      this.tilePoolPrefilled = true;
      for (const p of this.tilePools) p.prefill(view);
      return;
    }
    const share = 1 / this.tilePools.length;
    for (const p of this.tilePools) p.step(view, share);
  }

  private destroyTiledVisual() {
    this.groundSeq++;
    this.ground?.destroy();
    this.ground = undefined;
    this.ngoaiBienSeq++;
    this.ngoaiBien?.destroy();
    this.ngoaiBien = undefined;
    this.kyCanh?.destroy();
    this.kyCanh = undefined;
    this.doTran?.destroy();
    this.doTran = undefined;
    for (const l of this.visualLayers) l.destroy();
    for (const t of this.visualTilemaps) t.destroy();
    this.occ?.fader.reset(); // vật đặt tay và nhà sống tiếp: không để kẹt ở mức mờ
    for (const tr of this.visualTrees) tr.destroy();
    this.occ = undefined; // sprite vật che đã bị huỷ cùng `visualTrees`
    this.lootDepth = undefined;
    for (const tr of this.retiringTrees) tr.destroy(); // cây mặc định đã thay mà chưa kịp huỷ
    this.retiringTrees = [];
    this.pendingGridTiles = []; // thảm chờ ghi thuộc lớp ô vừa huỷ
    this.sceneryRun = undefined; // việc rải dở dang thuộc nền vừa gỡ
    this.scenerySeq++; // lần tải `scenery.json` dở dang của bản đồ cũ về muộn thì bị bỏ
    this.scenery = undefined;
    this.sceneryFx = null; // hiệu ứng thêm thuộc bản đồ vừa gỡ
    this.visualLayers = [];
    this.visualTilemaps = [];
    this.tilePools = [];
    this.tilePoolPrefilled = false;
    this.visualTrees = [];
  }

  /**
   * Bỏ lớp hình của bản đồ vừa rời: huỷ lớp, quên `visual.json`, vô hiệu mọi lần xin đang chạy. `keepTexture`: bản đồ mới dùng CHUNG hình (đấu trường <-> vùng gốc) nên giữ texture;
   * không thì xoá (gói đã giải phóng).
   */
  private dropMapVisual(keepTexture: boolean) {
    this.visualSeq++;
    this.destroyTiledVisual();
    this.dropMapProps();
    const key = visualTextureKey(mapArtId(this.map.def.id));
    if (!keepTexture && this.textures.exists(key)) this.textures.remove(key);
    this.visualMap = undefined;
    this.visualMapId = "";
  }

  /**
   * Xin lớp hình Tiled của bản đồ hiện tại: cần cờ bật (`mapVisualEnabled`), gói `map:<id>` đã `ready` và CÓ ảnh tileset trong manifest (gói chưa có ảnh thì không làm gì,
   * vẽ cách cũ). Tải `visual.json` -> kiểm (`sanitizeVisualMap`, sai là bỏ) -> nạp ảnh (đúng rộng, đủ cao) -> dựng lại nền MỘT lần. Không bao giờ ném lỗi.
   */
  private refreshMapVisual() {
    const id = this.map.def.id;
    if (this.visualMap && this.visualMapId === id) return;
    if (!mapVisualEnabled(window.location.search, safeLocalStorage())) return;
    const p = packs();
    const pid = mapPackId(id);
    const st = p.state(pid);
    if (st === "idle" || st === "failed") {
      // Bản đồ đầu tiên sau đăng nhập chưa ai xin gói (`takeMapWait` chỉ chạy khi qua cổng): xin ở đây; về xong thì `onReady` gọi lại hàm này
      void p.ensure(pid);
      return;
    }
    if (st !== "ready") return;
    const artId = mapArtId(id); // đấu trường: ảnh của vùng gốc
    const jsonPath = visualPackPaths(artId, "tileset_world.png");
    const jsonUrl = jsonPath ? p.fileUrl(pid, jsonPath.json) : null;
    if (!jsonPath || !jsonUrl || !p.fileUrl(pid, jsonPath.image)) return; // gói chưa có ảnh tileset: vẽ cách cũ
    const seq = ++this.visualSeq;
    const stale = () => seq !== this.visualSeq || !this.sys.isActive() || this.map.def.id !== id;
    // Đấu trường không có `visual.json` riêng: dựng tại chỗ từ lưới ô, cùng luật với `map:build` (#1136)
    const { w, h, kind } = this.map.def;
    const loaded = buildsVisualInPlace(kind)
      ? Promise.resolve(visualFromTiles(this.map.tiles, w, h))
      : fetchVisualJson(jsonUrl, fetch.bind(globalThis)).then((raw) =>
          sanitizeVisualMap(raw, w, h),
        );
    void loaded.then((vm) => {
      if (stale() || !vm) return;
      const paths = visualPackPaths(artId, vm.tileset.image);
      const imageUrl = paths ? p.fileUrl(pid, paths.image) : null;
      if (!imageUrl) return;
      loadVisualTexture(
        this,
        visualTextureKey(artId),
        imageUrl,
        (img) => visualImageFits(vm, img),
        (ok) => {
          if (!ok || stale()) return;
          this.visualMap = vm;
          this.visualMapId = id;
          this.buildMapVisuals(true); // về muộn sau khi nền cũ đã hiện: làm mờ chuyển, không nháy
        },
      );
    });
  }

  /**
   * Vẽ vật đặt tay của bản đồ (`MapDef.props`, #2663) khi gói `map:<id>` có tờ hình (vùng ẩn: gói RIÊNG, khác gói nền đang mượn). Không phụ thuộc cờ cảnh kiểu mới: vật chặn đường thì phải thấy được. Thiếu tờ thì không vẽ gì.
   */
  private refreshMapProps() {
    const { id, props } = this.map.def;
    if (!props?.length || this.propImages.length > 0) return;
    const p = packs();
    const pid = propPackId(id);
    const st = p.state(pid);
    if (st === "idle" || st === "failed") void p.ensure(pid);
    if (st !== "ready") return;
    const paths = propPackPaths(id);
    const jsonUrl = paths && p.fileUrl(pid, paths.json);
    const imageUrl = paths && p.fileUrl(pid, paths.image);
    if (!jsonUrl || !imageUrl) return;
    const seq = ++this.propsSeq;
    const stale = () => seq !== this.propsSeq || !this.sys.isActive();
    const key = propTextureKey(id);
    void fetchVisualJson(jsonUrl, fetch.bind(globalThis)).then((raw) => {
      const sheet = propSheetFromJson(raw);
      if (stale() || sheet.kinds.size === 0) return;
      loadVisualTexture(
        this,
        key,
        imageUrl,
        () => true,
        (ok) => {
          if (!ok || stale()) return;
          const tex = this.textures.get(key);
          const src = tex.source[0]!;
          for (const s of planMapProps(props, sheet, src)) {
            if (!tex.has(s.name)) tex.add(s.name, 0, s.rect.x, s.rect.y, s.rect.w, s.rect.h);
            const im = this.add
              .image(s.x, s.y, key, s.name)
              .setOrigin(0.5, s.originY)
              .setScale(s.scale)
              .setDepth(s.depth);
            this.propImages.push({ im, standing: s.standing });
          }
          this.propSheet = sheet;
          this.buildOccluders();
          this.applyDressing();
        },
      );
    });
  }

  /**
   * Thay cây / đá mặc định của vùng ẩn bằng cảnh xếp riêng (`dress` của `props.json`). Chạy khi có đủ CẢ lớp hình lẫn tờ vật, cái nào về sau thì gọi; thiếu hình thì giữ cảnh mặc định.
   */
  private applyDressing() {
    const dress = this.propSheet?.dress;
    const decor = this.visualLayers[1];
    if (!dress || !decor) return;
    const key = propTextureKey(this.map.def.id);
    const tex = this.textures.get(key);
    const src = tex.source[0]!;
    // thiếu dù một hình thì không thay gì: ô chặn không được trống hình
    if (!dress.rects.every((r) => frameInsideImage(r, src.width, src.height))) return;
    dress.rects.forEach((r, i) => {
      if (!tex.has(`dress:${i}`)) tex.add(`dress:${i}`, 0, r.x, r.y, r.w, r.h);
    });
    for (const tr of this.visualTrees) tr.destroy();
    this.visualTrees = dress.at.map(([i, x, y, tint, cx, cy, cw, cd]) => {
      for (let k = 0; k < cw! * cd!; k++)
        decor.removeTileAt(cx! + (k % cw!), cy! + Math.floor(k / cw!), true, false);
      return this.add
        .image(x!, y!, key, `dress:${i}`)
        .setOrigin(0.5, 1)
        .setScale(TILE / VISUAL_TILE)
        .setDepth(dress.rects[i!]!.flat ? DRESS_FLOOR_DEPTH : y!)
        .setTint(tint);
    });
    this.buildOccluders();
  }

  /** Khu dân cư (mục 114): nạp lười chunk + tờ hình ở MỌI bậc đồ hoạ, vì nhà chặn đường thì phải thấy được. Đổi bản đồ lúc đang tải thì `con()` sai và lần tải bị bỏ. */
  private startKhuDanCu() {
    const { id } = this.map.def;
    if (!khuDanCuWanted(window.location.search, id)) return;
    const seq = ++this.khuSeq;
    const con = () => seq === this.khuSeq && this.sys.isActive();
    void taiLai(
      () =>
        import("../gfx/khu-dan-cu/khu-dan-cu-layer").then(({ taiKhuDanCu }) =>
          taiKhuDanCu(this, id, con),
        ),
      con,
      () => this.veNenNha(),
    ).then((l) => {
      if (!l) return;
      this.nenNha?.destroy();
      this.nenNha = undefined;
      this.khuDanCu = l;
      this.buildOccluders();
    });
  }

  /** Lớp vẽ trận pháp: nạp chunk ở tin đầu tiên. Lỗi mạng thì thử lại ở tin sau. */
  private napTranLayer() {
    if (this.tranLayer || this.tranDangNap) return;
    this.tranDangNap = true;
    import("../gfx/tran-phap/tran-layer")
      .then(({ TranLayer }) => {
        if (this.sys.isActive()) this.tranLayer = new TranLayer(this, this.tranZones);
      })
      .catch(() => {})
      .finally(() => (this.tranDangNap = false));
  }

  /** Mỗi căn nhà, đoạn tường là một nền phẳng đúng các ô nó chặn; nằm sát đất, dưới mọi bóng. */
  private veNenNha() {
    const { walls } = this.map.def;
    if (!walls?.length || this.nenNha) return;
    const g = this.add.graphics().setDepth(-7.5);
    g.fillStyle(0x6b4a3a).lineStyle(4, 0x3a2620);
    for (const q of walls) {
      g.fillRect(q.x * TILE, q.y * TILE, q.w * TILE, q.h * TILE);
      g.strokeRect(q.x * TILE + 2, q.y * TILE + 2, q.w * TILE - 4, q.h * TILE - 4);
    }
    this.nenNha = g;
  }

  /** Bỏ hình vật đặt tay của bản đồ vừa rời, kể cả lần tải đang dở. */
  private dropMapProps() {
    this.propsSeq++;
    this.propSheet = undefined;
    for (const p of this.propImages) p.im.destroy();
    this.propImages = [];
    this.khuSeq++;
    this.khuDanCu?.destroy();
    this.khuDanCu = undefined;
    this.nenNha?.destroy();
    this.nenNha = undefined;
    const { id } = this.map.def;
    const key = propTextureKey(id);
    if (this.textures.exists(key)) this.textures.remove(key);
    if (propPackId(id) !== mapPackId(id)) packs().release(propPackId(id)); // gói nền do `changeMap` giải phóng
  }

  /**
   * Dựng ba lớp hình Tiled từ `visualMap` (đã kiểm) + texture đã nạp: ground (-10), decor (-9, thân cây / đá / bụi dưới chân), over (tán cây PHỦ TRÊN đầu nhân vật: thực thể xếp độ sâu theo `y` <= `worldH`,
   * tán ở `worldH - 0.01` NGAY DƯỚI hiệu ứng chung / vòng chọn (`worldH`) để chúng không bị tán che; nhãn / báo ở `worldH + 1` trở lên). Ô nguồn 16 px phóng `TILE / 16` lần. Trả `false` (không dựng gì) khi chưa đủ điều kiện: khi đó lớp ô cũ vẽ như trước.
   */
  private buildTiledVisual(): boolean {
    const vm = this.visualMap;
    const id = this.map.def.id;
    if (!vm || this.visualMapId !== id) return false;
    const key = visualTextureKey(mapArtId(id));
    if (!this.textures.exists(key)) return false;
    const ts = vm.tileset;
    // Bản đồ rất lớn (> 192x168 ô) VÀ `?tilepool=1`: lớp cắt mảnh (heap cố định thay vì tỉ lệ với số ô); mọi bản đồ hiện có (<= 128x128) và mọi lần không có cờ đi đường đầy đủ bên dưới
    const pooled = tilePoolWanted(window.location.search, vm.width, vm.height);
    const mk = (data: Uint16Array, depth: number) => {
      if (pooled) {
        const pool = new TilePoolLayer(
          this,
          { key, margin: ts.margin, spacing: ts.spacing, firstgid: ts.firstgid },
          data,
          vm.width,
          vm.height,
          { depth, tile: TILE, vtile: VISUAL_TILE },
        );
        this.tilePools.push(pool);
        this.visualLayers.push(pool);
        return true;
      }
      const tm = this.make.tilemap({
        data: visualRows(data, vm.width, vm.height),
        insertNull: true, // ô trống không dựng `Tile` (heap, danh sách vẽ): xem `visualRows`
        tileWidth: VISUAL_TILE,
        tileHeight: VISUAL_TILE,
      });
      const set = tm.addTilesetImage(
        "world",
        key,
        VISUAL_TILE,
        VISUAL_TILE,
        ts.margin,
        ts.spacing,
        ts.firstgid,
      );
      const layer = set ? tm.createLayer(0, set, 0, 0) : null;
      if (!layer) {
        tm.destroy();
        return false;
      }
      layer.setScale(TILE / VISUAL_TILE).setDepth(depth);
      this.visualTilemaps.push(tm);
      this.visualLayers.push(layer);
      return true;
    };
    // Cây vẽ bằng sprite nguyên khối (mục 73): bỏ ô thân (decor) + ô tán (over) khỏi hai lớp ô
    const ok =
      mk(vm.ground, -10) &&
      mk(visualWithoutTreeTiles(vm.decor), -9) &&
      mk(visualWithoutTreeTiles(vm.over), visualOverDepth(this.map.worldH));
    if (!ok) {
      this.destroyTiledVisual();
      return false;
    }
    const tex = this.textures.get(key);
    const f = VISUAL_TREE_FRAME;
    if (!tex.has(VISUAL_TREE_FRAME_NAME)) tex.add(VISUAL_TREE_FRAME_NAME, 0, f.x, f.y, f.w, f.h);
    for (const s of visualTreeSpots(vm.decor, vm.width, vm.height, TILE)) {
      // gốc ở giữa đáy khung; độ sâu = y của gốc như mọi thực thể (đứng sau cây bị tán che, đứng trước che rễ)
      this.visualTrees.push(
        this.add
          .image(s.x, s.y, key, VISUAL_TREE_FRAME_NAME)
          .setOrigin(0.5, 1)
          .setScale(TILE / VISUAL_TILE)
          .setFlipX(s.flip)
          .setDepth(s.y),
      );
    }
    this.paintSkyIsland(false);
    this.startGround(mapArtId(id), id);
    this.startKyCanh(id);
    this.syncDoTran();
    this.buildOccluders();
    this.startScenery();
    return true;
  }

  /** Nền tự nhiên (mục 100): tải chunk vẽ nền khi vùng này dùng, rồi dựng lớp mảnh. Tải lỗi / vùng chưa có bảng màu thì giữ lớp ô nền như cũ. */
  private startGround(groundId: string, mapId: string) {
    if (!groundWanted(window.location.search, groundId, mapId)) return;
    const seq = ++this.groundSeq;
    void import("../gfx/ground/ground-pack")
      .then(({ createGround }) => {
        if (seq !== this.groundSeq || !this.sys.isActive()) return;
        this.ground =
          createGround(this, this.skyGroundMap(), groundId, groundHalf(getQuality().tier)) ??
          undefined;
      })
      .catch(() => {});
  }

  /** Ngoài biên bản đồ (mục 149.2): nạp lười, dựng lại theo từng lần dựng nền (cả nền kiểu cũ). */
  private startNgoaiBien() {
    const seq = ++this.ngoaiBienSeq;
    void import("../gfx/ngoai-bien/ngoai-bien")
      .then(({ NgoaiBien }) => {
        if (seq !== this.ngoaiBienSeq || !this.sys.isActive()) return;
        this.ngoaiBien = new NgoaiBien(this, this.map, styleOf(this.styleId()).fog.color);
      })
      .catch(() => {});
  }

  private stepNgoaiBien() {
    if (!this.ngoaiBien) return;
    const [nen, decor] = this.visualLayers as Phaser.Tilemaps.TilemapLayer[];
    this.ngoaiBien.step(
      this.cameras.main.worldView,
      {
        trees: this.visualTrees,
        decor: decor ?? this.decorLayer,
        ground: this.ground ? undefined : (nen ?? this.mapLayer),
      },
      // đổi khi cảnh quan ghi thêm ô, nền tự nhiên về, kỳ cảnh xin tỉa cây
      `${this.pendingGridTiles.length}|${!!this.ground}|${!!this.kyCanh}|${this.scenery?.state}`,
    );
  }

  /** Đổi bậc đồ hoạ giữa chừng: xuống bậc Thấp thì gỡ kỳ cảnh ngay (bộ nhớ hình bậc này sát trần), lên lại thì dựng. */
  private syncKyCanh() {
    const id = this.map.def.id;
    const muon =
      this.visualLayers.length > 0 && kyCanhWanted(window.location.search, id, getQuality().tier);
    if (!muon) {
      this.kyCanh?.destroy();
      if (!this.kyCanh) return;
      this.kyCanh = undefined;
      this.redrawSkyIsland(); // gỡ ảnh đảo thì vẽ phẳng lại ngay, kẻo ô đứng được thành vô hình
      this.tiaCayKyCanh();
    } else if (!this.kyCanh) this.startKyCanh(id);
  }

  /** Kỳ cảnh vừa hiện / vừa gỡ, hoặc cảnh quan vừa rải xong: ẩn / hiện lại cây trong vùng kỳ cảnh xin tỉa (mục 108.1). Chỉ đụng gốc ở ô CÂY, va chạm không đổi. */
  private tiaCayKyCanh() {
    const w = this.map.def.w;
    for (const im of this.visualTrees) {
      // gốc ở giữa đáy khuôn chân; lùi nửa ô để rơi vào trong ô gốc dù cây có xê dịch
      const x = Math.floor(im.x / TILE);
      const y = Math.floor((im.y - TILE / 2) / TILE);
      if (this.map.tiles[y * w + x] !== T.Tree) continue;
      im.setVisible(!this.kyCanh?.tiaCay(x, y));
    }
  }

  /** Kỳ cảnh (#2964): nạp lười chunk + ảnh khi bản đồ có và được xem; lỗi thì bản đồ như cũ. */
  private startKyCanh(id: string) {
    if (!kyCanhWanted(window.location.search, id, getQuality().tier)) return;
    const seq = this.groundSeq;
    const con = () =>
      seq === this.groundSeq &&
      this.sys.isActive() &&
      this.map.def.id === id &&
      !this.kyCanh && // đổi bậc qua lại lúc đang tải: chỉ giữ lớp đầu tiên
      kyCanhWanted(window.location.search, id, getQuality().tier);
    void import("../gfx/ky-canh/ky-canh-layer")
      .then(({ taiKyCanh }) => taiKyCanh(this, id, con))
      .then((l) => {
        if (!con()) return l?.destroy();
        this.kyCanh = l ?? undefined;
        if (!l) return;
        this.redrawSkyIsland(); // ảnh đảo đã hiện: ô đảo dưới nó vẽ thành nước (đảo bay #2989)
        this.tiaCayKyCanh();
      })
      .catch(() => {});
  }

  /** Dựng / gỡ đồ trấn theo công tắc và bậc đồ hoạ; chỉ là hình, không dính tới đảo bay hay tỉa cây. */
  private syncDoTran() {
    const to = `${this.map.def.id}-tran`;
    const muon = () =>
      this.visualLayers.length > 0 && kyCanhWanted(window.location.search, to, getQuality().tier);
    if (!muon()) {
      this.doTran?.destroy();
      this.doTran = undefined;
      return;
    }
    if (this.doTran) return;
    const seq = this.groundSeq;
    const con = () => seq === this.groundSeq && this.sys.isActive() && !this.doTran && muon();
    void import("../gfx/ky-canh/ky-canh-layer")
      .then(({ taiKyCanh }) => taiKyCanh(this, to, con))
      .then((l) => {
        if (con()) this.doTran = l ?? undefined;
        else l?.destroy();
      })
      .catch(() => {});
  }

  /** Đảo bay (#2989): vẽ lại ô đảo theo việc ảnh đảo đang hiện hay không; bản đồ có đảo thì nền tự nhiên đã dựng cũng dựng lại. */
  private redrawSkyIsland() {
    this.paintSkyIsland(this.kyCanh !== undefined);
    const { id } = this.map.def;
    if (!this.ground || skyCells(id).length === 0) return;
    this.ground.destroy();
    this.ground = undefined;
    this.startGround(mapArtId(id), id);
  }

  /** Đảo bay (#2989): ghi lại ô đảo trên hai lớp hình Tiled; `art` = ảnh đảo đang hiện (vẽ nước) hay chưa (vẽ phẳng mặt đảo). Không đổi `map.tiles`. */
  private paintSkyIsland(art: boolean) {
    const [ground, decor] = this.visualLayers;
    if (!ground || !decor) return;
    const { id, w, h } = this.map.def;
    for (const p of skyPatches(this.map.tiles, id, w, h, art)) {
      ground.putTileAt(p.ground, p.x, p.y);
      if (p.decor === -1) decor.removeTileAt(p.x, p.y);
      else if (p.decor !== undefined) decor.putTileAt(p.decor, p.x, p.y);
    }
  }

  /** Bản đồ đưa cho bộ vẽ nền tự nhiên: cùng bản đồ, chỉ khác lưới ô ở chỗ đảo bay. */
  private skyGroundMap() {
    const { id, w } = this.map.def;
    const tiles = skyTiles(this.map.tiles, id, w, this.kyCanh !== undefined);
    return tiles === this.map.tiles
      ? this.map
      : (Object.create(this.map, { tiles: { value: tiles } }) as typeof this.map);
  }

  /**
   * Cảnh quan đa dạng (L2 của #2146, `docs/THIET_KE_CANH_DA_DANG.md`), BẬT mặc định trừ khi `?scenery=0` (L5 PR3; `?scenery=1` = tường minh, cho phép hình TẠM): bắt đầu việc rải (`SceneryJob`, chia lát) bằng catalog + hình TẠM (`scenery-temp.ts`: khung `tg-tree` đổi màu / cỡ). Cây mặc định
   * vẫn hiện trong lúc chờ; xong thì `applyScenery` thay MỘT lần.
   */
  private startScenery() {
    this.sceneryRun = undefined;
    this.pendingGridTiles = [];
    this.scenery = undefined;
    this.sceneryFx = null;
    if (hiddenMapArt(this.map.def.id)) {
      this.applyDressing();
      return;
    }
    const seq = ++this.scenerySeq;
    const mode = typeof window === "undefined" ? "off" : sceneryMode(window.location.search);
    if (mode === "off") return;
    const explicit = mode === "explicit";
    const id = this.map.def.id;
    const artId = mapArtId(id); // đấu trường: cây / đá / bụi của vùng gốc, kể cả luật "chờ duyệt" của vùng đó
    this.scenery = {
      state: "running",
      source: "temp",
      steps: 0,
      ms: 0,
      maxStepMs: 0,
      applyMs: 0,
      objects: 0,
      big: 0,
      covered: 0,
      treeCells: 0,
      fingerprint: "",
    };
    // L1b: gói `map:<id>` có `scenery.json` trong manifest thì rải bằng catalog của gói (qua bộ chuyển đổi mỏng, KHÔNG kiểm sâu: tệp đã kiểm ở test);
    // thiếu / hỏng / rỗng thì dùng catalog tạm như L2 (CHỈ `?scenery=1` tường minh); chế độ `auto` (đường người chơi) KHÔNG BAO GIỜ dùng hình tạm: chỉ nhận gói THẬT (mọi cây có khung thật: `looks` rỗng),
    // ngược lại bỏ hẳn (`state: "kept"`, `source: "none"`) và giữ cây mặc định. Mọi lỗi đều giữ cây mặc định, không ném ra vòng cập nhật.
    const drop = (why: string) => {
      const st = this.scenery;
      if (!st) return;
      st.state = "kept";
      st.source = "none";
      st.error = why;
    };
    // #2612: hình chưa được người dùng duyệt thì đường người chơi giữ cây mặc định; `?scenery=1` vẫn xem được
    if (!explicit && sceneryAwaitingApproval(artId)) {
      drop("cảnh quan chờ người dùng duyệt");
      return;
    }
    const url = packs().fileUrl(mapPackId(id), sceneryPackPath(artId));
    if (!url) {
      if (explicit) this.beginScenery(id, tempCatalog(id), "temp");
      else drop("thiếu gói scenery.json");
      return;
    }
    void fetchVisualJson(url, fetch.bind(globalThis)).then((raw) => {
      if (seq !== this.scenerySeq || !this.sys.isActive() || this.map.def.id !== id) return; // đã dựng lại / đổi bản đồ
      const data = raw === null ? null : sceneryFromPackJson(raw, artId);
      if (data && data.catalog.kinds.length > 0 && (explicit || data.looks.size === 0))
        this.beginScenery(id, data, "pack");
      else if (explicit) this.beginScenery(id, tempCatalog(id), "temp-fallback");
      else
        drop(data ? "gói rỗng hoặc chưa đủ khung thật cho mọi cây" : "gói hỏng / không tải được");
    });
  }

  /** Bắt đầu việc rải (`SceneryJob`, chia lát) bằng `tc` (catalog + hình tạm theo loại). */
  private beginScenery(
    id: string,
    tc: { catalog: SceneryCatalog; looks: ReadonlyMap<string, TempLook> },
    source: "temp" | "pack" | "temp-fallback",
  ) {
    if (this.scenery) this.scenery.source = source;
    const catalog = buildsVisualInPlace(this.map.def.kind)
      ? arenaSceneryCatalog(tc.catalog, mapArtId(id) === id)
      : tc.catalog;
    this.sceneryRun = {
      job: new SceneryJob(this.map, catalog, getQuality().tier, npcSpotsOf(id), () =>
        performance.now(),
      ),
      looks: tc.looks,
      frames: tc.catalog.frames,
      extra: {
        tall: tc.catalog.tall,
        jitter: tc.catalog.jitter === true,
        noFlip: tc.catalog.noFlip,
      },
      mapId: id,
      startedAt: this.time.now,
    };
  }

  /** Mỗi khung: chạy việc rải tối đa `SCENERY_BUDGET_MS`; xong (và qua tween làm mờ chuyển bản đồ) thì thay cây. Không có việc: không tốn gì. */
  private stepScenery() {
    if (this.retiringTrees.length > 0) {
      // huỷ dần cây mặc định đã thay (lô cố định mỗi khung, không đột biến thời gian khung)
      const n = Math.min(SCENERY_RETIRE_PER_FRAME, this.retiringTrees.length);
      for (const tr of this.retiringTrees.splice(this.retiringTrees.length - n, n)) tr.destroy();
    }
    if (this.pendingGridTiles.length > 0) {
      // thảm ghi dần vào lớp `decor` (lô cố định mỗi khung, không đột biến thời gian khung)
      const t = performance.now();
      const n = Math.min(SCENERY_TILES_PER_FRAME, this.pendingGridTiles.length);
      this.putGridTiles(this.pendingGridTiles.splice(this.pendingGridTiles.length - n, n));
      const sc = this.scenery;
      if (sc) {
        sc.putMs = (sc.putMs ?? 0) + (performance.now() - t);
        sc.thamPending = this.pendingGridTiles.length;
      }
    }
    const run = this.sceneryRun;
    if (!run) return;
    const st = this.scenery!;
    const r = run.job.tryStep(SCENERY_BUDGET_MS);
    st.steps = run.job.steps;
    st.ms = run.job.ms;
    st.maxStepMs = run.job.maxMs;
    if (r === "failed") {
      // dữ liệu lạ làm bộ rải ném lỗi: bỏ việc, GIỮ cây mặc định (không bao giờ để lỗi lọt ra vòng cập nhật)
      this.sceneryRun = undefined;
      st.state = "kept";
      st.error = run.job.error ?? "lỗi không rõ";
      return;
    }
    if (r === "running") return;
    if (this.time.now - run.startedAt < SCENERY_APPLY_DELAY_MS) return; // sau tween làm mờ chuyển bản đồ (đang chạy trên cây mặc định)
    this.sceneryRun = undefined;
    if (this.map.def.id !== run.mapId || !this.visualMap) return;
    this.applyScenery(run.job.result!, run.looks, run.frames, run.job, run.extra);
  }

  /** Dựng các bộ hạt thêm từ `set.fx` (#2628): trừ khi `?sceneryfx=0`; số bộ theo bậc (`planSceneryFx`: Thấp 0, Vừa 1, Cao / Rất cao 2). Rỗng thì để `sceneryFx = null`. */
  private startSceneryFx(set: ScenerySet, st: NonNullable<WorldScene["scenery"]>) {
    this.sceneryFx = null;
    if (typeof window === "undefined" || !sceneryFxEnabled(window.location.search)) return;
    const emitters = planSceneryFx(set.fx, getQuality().tier);
    st.fx = { emitters, played: 0 };
    if (emitters.length > 0) this.sceneryFx = { emitters, nextAt: emitters.map(() => undefined) };
  }

  /**
   * Thay các sprite cây MẶC ĐỊNH bằng vật chặn do bộ rải chọn (hình tạm). CHỈ thay khi các khuôn phủ ĐÚNG số ô `T.Tree` của bản đồ (không thiếu: ô chặn không được trống hình; không thừa); ngược lại
   * giữ cây mặc định (`state: "kept"`). Đá, thảm, cảnh chưa có hình tạm nên không đụng. Va chạm không đổi (chỉ đọc `map.tiles`).
   */
  private applyScenery(
    set: ScenerySet,
    looks: ReadonlyMap<string, TempLook>,
    frames: ReadonlyMap<string, SceneryFrame>,
    job: SceneryJob,
    extra: { tall?: readonly string[]; jitter: boolean; noFlip?: boolean },
  ) {
    const t0 = performance.now();
    const key = visualTextureKey(mapArtId(this.map.def.id));
    const st = this.scenery!;
    this.startSceneryFx(set, st);
    st.steps = job.steps;
    st.ms = job.ms;
    st.maxStepMs = job.maxMs;
    st.fingerprint = set.fingerprint;
    let treeCells = 0;
    let rockCells = 0;
    for (const t of this.map.tiles) {
      if (t === T.Tree) treeCells++;
      else if (t === T.Rock) rockCells++;
    }
    let covered = 0;
    let big = 0;
    let drawn = 0;
    for (const p of set.objects) {
      if (p.kind.group !== "cay") continue; // chỉ cây có hình (thảm / cảnh chờ hình thật, L4)
      covered += p.kind.w * p.kind.d;
      drawn++;
      if (p.kind.w > 1) big++;
    }
    st.objects = drawn;
    st.big = big;
    st.covered = covered;
    st.treeCells = treeCells;
    // Cảnh chặn (lát 3a): thay ô đá CHỈ khi các khuôn phủ ĐÚNG số ô `T.Rock` (như cây); lệch thì giữ ô đá mặc định, cây vẫn thay. Cây lệch thì giữ CẢ HAI (catalog không đáng tin).
    const rocks = blockingScenes(set);
    let rockCovered = 0;
    for (const p of rocks) rockCovered += p.kind.w * p.kind.d;
    st.rockCells = rockCells;
    st.rockCovered = rockCovered;
    st.rocks = 0;
    st.rockTiles = 0;
    st.rockTileCells = 0;
    st.thamTiles = 0;
    st.thamPending = 0;
    st.thamOccupied = 0;
    st.thamUndrawable = 0;
    const rocksOk = rocks.length > 0 && rockCovered === rockCells;
    st.rockState = rocks.length === 0 ? "none" : rocksOk ? "done" : "kept";
    if (covered !== treeCells || !this.textures.exists(key)) {
      st.state = "kept";
      st.rockState = rocks.length === 0 ? "none" : "kept";
      return;
    }
    const fresh: Phaser.GameObjects.Image[] = [];
    // Đá 1x1 có khung trên lưới tileset, và đá nhiều ô (đá tảng 2x2) có `cells` mà MỌI ô che là ô chặn, vẽ bằng Ô của lớp `decor` (cùng một lô với nền, không vỡ lô như sprite xen theo `y`); khung ngoài lưới / thiếu `cells` / ô che không chặn vẫn là `Image`
    const grid = this.tileGrid(key);
    const plan = planRocks(rocksOk ? rocks : [], frames, grid, (x, y) =>
      this.map.tileBlocked(x, y),
    );
    // Thảm 16x16 (lát 3b-2) cũng là Ô của lớp `decor`, CHỈ ở ô nguồn TRỐNG của `visual.json` (không đè cỏ cao / đá / thân cây): sát đất nên không vi phạm quy tắc "Ô hay Image"
    const vm = this.visualMap!;
    const tham = planFloorTiles(
      set.floor.filter((p) => p.kind.group === "tham"),
      frames,
      grid,
      (x, y) => vm.decor[y * vm.width + x] === 0,
    );
    try {
      const made = this.createSceneryTrees(
        set,
        looks,
        frames,
        key,
        fresh,
        plan.images,
        extra.jitter,
      );
      st.realFrames = made.real;
      st.free = made.free;
      st.rocks = made.rocks + plan.tiledRocks;
      st.rockTiles = plan.tiledRocks;
      st.rockTileCells = plan.tiles.length;
    } catch (e) {
      // dựng sprite ném lỗi giữa chừng: huỷ phần đã tạo, giữ cây mặc định (chưa ẩn cây nào)
      for (const im of fresh) im.destroy();
      st.state = "kept";
      st.rockState = rocks.length === 0 ? "none" : "kept";
      st.rocks = 0;
      st.rockTiles = 0;
      st.rockTileCells = 0;
      st.thamTiles = 0;
      st.thamPending = 0;
      st.thamOccupied = 0;
      st.thamUndrawable = 0;
      st.error = e instanceof Error ? e.message : String(e);
      return;
    }
    const t1 = performance.now();
    // Cây mặc định: ẨN ngay, HUỶ dần theo lô mỗi khung (`stepRetire`): huỷ 2300 sprite một lúc mất ~23 ms ở CPU 4x (`DisplayList.remove` là O(n) mỗi cái)
    for (const tr of this.visualTrees) {
      tr.setVisible(false);
      this.retiringTrees.push(tr);
    }
    // Ô đá mặc định (GID 622 ở lớp `decor`, đúng một ô nhìn mỗi ô `T.Rock`): gỡ SAU KHI sprite cảnh đã dựng xong (lỗi ở bước trên thì chưa gỡ gì); đá vẽ bằng ô thì ĐỔI gid tại chỗ
    const tp = performance.now();
    if (rocksOk) {
      this.removeRockTiles(plan.images);
      this.putGridTiles(plan.tiles);
    }
    st.putMs = performance.now() - tp; // riêng thời gian ghi ô ĐÁ (A hỏi ở #2261: không để `putTileAt` từng ô ăn thời gian khung đầu); thảm ghi dần ở `stepScenery`
    // Khóm cỏ cao (mục 96): thay HÌNH bụi mặc định ở ô cỏ cao, ô logic không đổi; ghi dần cùng thảm
    const seed = this.map.def.seed | 0;
    const tall = planTallTiles(
      extra.tall,
      frames,
      grid,
      vm.width,
      vm.height,
      (x, y) => {
        const i = y * vm.width + x;
        return this.map.tiles[i] === T.TallGrass && vm.decor[i] !== 0;
      },
      (x, y) => hash01(seed, x, y, 0x72),
      extra.noFlip,
    );
    st.tallTiles = tall.length;
    const land = (x: number, y: number) => {
      const t =
        x < 0 || y < 0 || x >= vm.width || y >= vm.height ? -1 : this.map.tiles[y * vm.width + x];
      return t === T.TallGrass ? T.Grass : t;
    };
    const soft = [...tham.tiles, ...tall];
    this.pendingGridTiles = extra.jitter
      ? nudgeTiles(
          soft,
          (x, y, nx, ny) => land(x, y) === land(nx, ny),
          (x, y, k) => hash01(seed, x, y, 0x74 + k),
        )
      : soft;
    st.thamPending = this.pendingGridTiles.length;
    st.thamTiles = tham.tiles.length;
    st.thamOccupied = tham.occupied;
    st.thamUndrawable = tham.undrawable;
    const t2 = performance.now();
    this.visualTrees = fresh; // gồm cả sprite cảnh chặn (cùng độ sâu theo `y`, không vào bộ mờ vì thấp hơn 3 ô)
    this.tiaCayKyCanh();
    this.buildOccluders(); // cổ thụ cao >= 3 ô vào bộ mờ che người (L3)
    st.state = "done";
    const t3 = performance.now();
    st.applyMs = t3 - t0;
    st.createMs = t1 - t0;
    st.destroyMs = t2 - t1;
  }

  /** Tileset của lớp `decor` + cỡ ảnh texture thật cho `planRocks` / `planFloorTiles`; `null` (mọi đá vẽ bằng `Image`, không thảm) khi thiếu bản đồ hình hoặc texture. */
  private tileGrid(key: string): TileGrid | null {
    const ts = this.visualMap?.tileset;
    const src = this.textures.exists(key) ? this.textures.get(key).source[0] : undefined;
    if (!ts || !src) return null;
    return tileGridOf(ts, src.width, src.height);
  }

  /** Ghi gid đá / thảm vào lớp `decor` (đá: thay GID 622 tại chỗ; thảm: vào ô trống; lật ngang nếu khuôn lật). Không đổi `map.tiles` (va chạm). */
  private putGridTiles(tiles: readonly GridTile[]) {
    const decor = this.visualLayers[1];
    if (!decor) return;
    for (const t of tiles) {
      const tile = decor.putTileAt(t.gid, t.x, t.y, false);
      if (!tile) continue;
      if (t.flip) tile.setFlip(true, false);
      // bộ vẽ lớp ô lấy chỗ vẽ từ `pixelX` / `pixelY`: dịch ở đây thì hình lệch khỏi lưới mà vẫn chung một lô
      tile.pixelX = tile.x * tile.baseWidth + (t.dx ?? 0);
      tile.pixelY = tile.y * tile.baseHeight + (t.dy ?? 0);
    }
  }

  /** Gỡ ô đá mặc định ở mọi ô các khuôn cảnh chặn phủ (lưới nhìn 1:1 với lưới logic: ô logic (x, y) = ô nhìn (x, y) của lớp `decor`, `visualLayers[1]`). Không đổi `map.tiles` (va chạm). */
  private removeRockTiles(rocks: readonly PlacedScenery[]) {
    const decor = this.visualLayers[1];
    if (!decor) return;
    for (const p of rocks)
      for (let j = 0; j < p.kind.d; j++)
        for (let i = 0; i < p.kind.w; i++) decor.removeTileAt(p.x + i, p.y + j, true, false);
  }

  /**
   * Tạo sprite cho các vật `cay` của `set` (và cảnh chặn `rocks`, lát 3a), đẩy vào `out` NGAY khi tạo để bên gọi huỷ được nếu ném lỗi giữa chừng. Khung THẬT của tờ cảnh quan (L4,
   * `scenery-sprite.ts`): đăng ký vào texture khi gặp lần đầu (phải nằm TRỌN trong ảnh, không thì ném lỗi -> giữ hình mặc định), neo theo `ax` / `ay` (bù khi lật), không nhuộm; hình tạm
   * (chỉ cây): khung `tg-tree` nhuộm + phóng theo `looks`. Cây lùi gốc 3 px, cảnh neo đúng đáy ô. Trả số sprite dùng khung thật và số sprite cảnh chặn.
   */
  private createSceneryTrees(
    set: ScenerySet,
    looks: ReadonlyMap<string, TempLook>,
    frames: ReadonlyMap<string, SceneryFrame>,
    key: string,
    out: Phaser.GameObjects.Image[],
    rocks: readonly PlacedScenery[],
    jitter: boolean,
  ): { real: number; rocks: number; free: number } {
    const tex = this.textures.get(key);
    const src = tex.source[0];
    const specs = new TreeSpriteCache(frames, looks);
    let real = 0;
    const make = (p: PlacedScenery) => {
      const sp = specs.get(p);
      let frame = VISUAL_TREE_FRAME_NAME;
      if (sp.real) {
        frame = sp.real.key;
        if (!tex.has(frame)) {
          const r = sp.real.rect;
          if (!src || !frameInsideImage(r, src.width, src.height))
            throw new Error(`khung ${frame} nằm ngoài ảnh ${src?.width}x${src?.height}`);
          tex.add(frame, 0, r.x, r.y, r.w, r.h);
        }
        real++;
      }
      // gốc ở giữa đáy khuôn chân; độ sâu = y của gốc như mọi thực thể
      const x = (p.x + p.kind.w / 2) * TILE;
      const y = (p.y + p.kind.d) * TILE - sp.baseInset;
      // bản đồ vẽ riêng: xê dịch cây (bội của 2 px để giữ lưới điểm ảnh của hình phóng x2) cho rừng khỏi thẳng hàng; va chạm vẫn theo ô
      const [dx, dy] = jitter ? treeJitter(p) : [0, 0];
      // cảnh không chặn nằm sát đất (cầu, cây đổ): trên lớp ô và lớp nước lấp lánh (-8: đốm nước không chạy trên ván cầu), DƯỚI mọi thực thể
      const flat = !p.kind.blocks && p.kind.height < 2;
      const im = this.add
        .image(x + dx, y + dy, key, frame)
        .setOrigin(spriteOriginX(sp.originX, p.flip), sp.originY)
        .setScale((TILE / VISUAL_TILE) * sp.scale)
        .setFlipX(p.flip);
      const left = im.x - im.displayWidth * im.originX;
      const top = im.y - im.displayHeight * im.originY;
      im.setDepth(
        flat
          ? -7.9
          : depthByPortal({ left, right: left + im.displayWidth, top, y: im.y }, this.map.portals),
      );
      out.push(im);
      if (sp.tint !== undefined) im.setTint(sp.tint);
    };
    let free = 0;
    for (const p of spriteObjects(set, rocks)) {
      make(p);
      if (p.kind.free === true) free++;
    }
    return { real, rocks: rocks.length, free };
  }

  /**
   * Vật che cho mờ khi che người (L3 của #2146): các sprite `visualTrees` đủ cao (>= `occluderMinTiles` ô; mặc định 3, `?occ=N` hạ ngưỡng để kiểm thử, `?occ=0` tắt). Hiện cây cao 2 ô nên mặc định
   * KHÔNG có vật che nào (không lập lưới, không tốn mỗi khung); vật cao >= 3 ô (cổ thụ, lát L2) tự vào đây.
   */
  private buildOccluders() {
    // độ sâu âm = nằm trên đất (sàn, thảm): không che ai
    const standing = this.visualTrees.filter((t) => t.depth > 0);
    for (const p of this.propImages) if (p.standing) standing.push(p.im);
    const nha = this.khuDanCu?.che ?? [];
    this.lootDepth = new LootDepth(
      [...standing.map(occluderOfImage), ...nha.map((c) => c.o)],
      this.map.worldW,
    );
    this.xepNhanNpc();
    this.occ?.fader.reset(); // hình còn sống mà đang mờ dở thì trả về rõ, kẻo bộ mới không biết mà mờ mãi
    this.occ = undefined;
    const minTiles = occluderMinTiles(typeof window === "undefined" ? "" : window.location.search);
    if (minTiles === null) return;
    const images: Phaser.GameObjects.Image[] = [];
    const occluders: Occluder[] = [];
    for (const im of standing) {
      if (im.displayHeight < minTiles * TILE) continue;
      images.push(im);
      // (x, y) là điểm neo = gốc thân (hình tạm: giữa đáy; khung thật có thể neo lệch giữa); độ sâu = y
      occluders.push(occluderOfImage(im));
    }
    for (const c of nha) {
      if (!c.mo) continue;
      images.push(c.im);
      occluders.push(c.o);
    }
    if (images.length === 0) return;
    const grid = new OccluderGrid(occluders, OCCLUDER_CELL_PX, this.map.worldW);
    this.occ = { fader: new OcclusionFader(occluders, grid, (i, a) => images[i]?.setAlpha(a)) };
  }

  /**
   * Mỗi khung: các thực thể CẦN THẤY (người chơi của mình, mục tiêu khoá là người, MỌI quái; KHÔNG người chơi khác: đông người sẽ nháy, D8 của A ở #2155) đứng sau một vật che cao thì vật đó mờ.
   * Mảng subject dùng lại (không cấp phát mỗi khung).
   */
  private stepOcclusion(deltaMs: number) {
    const occ = this.occ;
    if (!occ) return;
    const subs = this.occSubjects;
    let n = 0;
    const add = (e: Entity | undefined) => {
      if (!e || !e.root.visible) return;
      const s = (subs[n] ??= { x: 0, y: 0, w: 0, h: 0 });
      // hình của thực thể phủ phía trên chân: sprite đặt ở y = -12 so với gốc, nên cao hiệu dụng = 12 + nửa chiều cao sprite
      s.x = e.root.x;
      s.y = e.root.y;
      // hình ghép của gói v2 nằm trong ô có LỀ trong suốt: bù lề để cây không mờ sớm hơn thân thật (hình dựng sẵn / bản 1: không lề, kết quả như cũ)
      const sp = e.sprite;
      const pad = sp.texture.key.startsWith(AVATAR_PAGE_KEY_PREFIX)
        ? (this.avatar?.cellPad() ?? NO_PAD)
        : NO_PAD;
      const t = occlusionSize(sp.displayWidth, sp.displayHeight, sp.scaleX, sp.scaleY, pad);
      s.w = t.w;
      s.h = 12 + t.halfH;
      n++;
    };
    add(this.players.get(this.sid));
    const lockId = this.lockedTargetId;
    if (lockId !== null && lockId.startsWith(WorldScene.PLAYER_TARGET))
      add(this.targetEntity(lockId)); // người bị khoá; quái đã nằm trong vòng dưới
    for (const m of this.monsters.values()) add(m);
    occ.fader.update(this.time.now, deltaMs, subs, n, getQuality().reducedMotion);
  }

  /** Tháo mọi đối tượng của cách vẽ nền CŨ (lớp ô, trang trí, nước, màu phủ) ra khỏi trạng thái cảnh và trả về để gỡ ngay hoặc gỡ sau khi làm mờ. */
  private detachLegacyVisual(): { destroy(): void }[] {
    const out: { destroy(): void }[] = [];
    const take = <T extends { destroy(): void }>(o: T | undefined) => {
      if (o) out.push(o);
    };
    take(this.groundWash);
    take(this.mapLayer);
    take(this.mapTilemap);
    take(this.waterLayer);
    take(this.waterTilemap);
    take(this.decorLayer);
    take(this.decorTilemap);
    this.groundWash = undefined;
    this.mapLayer = undefined;
    this.mapTilemap = undefined;
    this.waterLayer = undefined;
    this.waterTilemap = undefined;
    this.decorLayer = undefined;
    this.decorTilemap = undefined;
    return out;
  }

  /**
   * Dựng nền của bản đồ hiện tại. `fade`: gọi lúc gói + ảnh lớp hình về MUỘN (nền cũ đã hiện): lớp hình mới hiện dần từ trong suốt, nền cũ gỡ sau khi xong (`visualFadePlan`:
   * bỏ qua khi giảm chuyển động). Các lần gọi khác (vào cảnh, qua cổng) thay ngay.
   */
  private buildMapVisuals(fade = false) {
    this.destroyTiledVisual();
    // 1. Tháo nền cũ; còn dùng được cho cách vẽ cũ thì DỰNG LẠI từ đầu bên dưới (như trước), còn lớp hình sẵn sàng thì gỡ (ngay hoặc sau khi mờ xong)
    const legacy = this.detachLegacyVisual();
    const tiled = this.buildTiledVisual();
    // `destroyTiledVisual` vừa bỏ bộ mờ; cảnh kiểu cũ không dựng lại, mà vật đặt tay thì vẫn đứng đó
    if (!tiled && this.propImages.length > 0) this.buildOccluders();
    const plan = visualFadePlan(legacy.length > 0, getQuality().reducedMotion);
    if (tiled && fade && plan.fade) {
      this.visualFades++;
      const fresh = [...this.visualLayers, ...this.visualTrees]; // bản sao: nếu dựng lại giữa chừng thì tween chạy trên lớp đã gỡ (vô hại)
      for (const l of fresh) l.setAlpha(0);
      this.tweens.add({
        targets: fresh,
        alpha: 1,
        duration: plan.ms,
        onComplete: () => {
          this.occ?.fader.reapply(); // tween vừa đặt alpha 1 lên mọi cây: trả lại alpha của vật đang mờ
          for (const o of legacy) {
            try {
              o.destroy();
            } catch {
              // đã bị gỡ cùng cảnh
            }
          }
        },
      });
    } else {
      for (const o of legacy) o.destroy();
    }

    // 2. Dựng nền: lớp hình Tiled nếu đã sẵn sàng (S3b), ngược lại cách cũ (lớp ô + trang trí + nước)
    if (!tiled) {
      if (this.khuDanCu) this.buildOccluders(); // nhà vẫn còn khi tắt cảnh kiểu mới
      // 2a. Dựng tilemap mới
      const data: number[][] = [];
      const mw = this.map.def.w;
      const mh = this.map.def.h;
      const nen = skyTiles(this.map.tiles, this.map.def.id, mw, false);
      for (let y = 0; y < mh; y++) data.push(Array.from(nen.subarray(y * mw, (y + 1) * mw)));
      this.mapTilemap = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
      // Nền từ gói riêng (mục 63) nếu đã nạp xong, ngược lại hình thay thế `tileset.png` (`gfx/private-tileset.ts`)
      const tilesetKey = tilesetKeyFor((k) => this.textures.exists(k), TILESET_KEY);
      const ts = this.mapTilemap.addTilesetImage("tiles", tilesetKey, TILE, TILE, 0, 0)!;
      this.mapLayer = this.mapTilemap.createLayer(0, ts, 0, 0)!;
      this.mapLayer.setDepth(-10);
      // 1b. Màu phủ nền theo kiểu bản đồ (tuyết phủ ở Hàn Vân Lĩnh): một hình chữ nhật phủ cả bản đồ NGAY TRÊN lớp ô, dưới trang trí / nước / thực thể
      const wash = planTileTint(styleOf(this.styleId()));
      if (wash)
        this.groundWash = this.add
          .rectangle(0, 0, this.map.worldW, this.map.worldH, wash.color, wash.alpha)
          .setOrigin(0, 0)
          .setDepth(-9.8);

      // 2b. Lớp trang trí tất định (cỏ, hoa, đá, nấm, bụi): thuần thị giác, sinh từ seed + mapId nên mọi người thấy giống nhau
      const style = styleOf(this.styleId());
      const decorGrid = buildDecorGrid(this.map, style);
      const decorRows: number[][] = [];
      for (let y = 0; y < mh; y++)
        decorRows.push(Array.from(decorGrid.subarray(y * mw, (y + 1) * mw)));
      this.decorTilemap = this.make.tilemap({ data: decorRows, tileWidth: TILE, tileHeight: TILE });
      const decorKey = ensureDecorTileset(this, this.map.def.id, style);
      const decorTs = this.decorTilemap.addTilesetImage(
        decorTilesetKey(this.map.def.id),
        decorKey,
        TILE,
        TILE,
        0,
        0,
      )!;
      this.decorLayer = this.decorTilemap.createLayer(0, decorTs, 0, 0)!;
      this.decorLayer.setDepth(-9);

      // 2b'. Mặt nước lấp lánh: một lớp chỉ gồm các ô nước, đốm sáng trôi (vẽ lại ở stepWater)
      const waterCells = waterGrid(this.map);
      if (waterCells.some((v) => v !== NO_WATER)) {
        const waterRows: number[][] = [];
        for (let y = 0; y < mh; y++)
          waterRows.push(Array.from(waterCells.subarray(y * mw, (y + 1) * mw)));
        this.waterTilemap = this.make.tilemap({
          data: waterRows,
          tileWidth: TILE,
          tileHeight: TILE,
        });
        const waterTex = ensureWaterTexture(this);
        drawShimmer(waterTex, style, 0);
        this.waterPhaseKey = 0;
        const waterTs = this.waterTilemap.addTilesetImage(WATER_KEY, WATER_KEY, TILE, TILE, 0, 0)!;
        this.waterLayer = this.waterTilemap.createLayer(0, waterTs, 0, 0)!;
        this.waterLayer.setDepth(-8);
      }
    }

    this.startNgoaiBien();

    // 2c. Ánh sáng môi trường + vignette theo kiểu bản đồ (hiện theo hồ sơ chất lượng)
    this.applyLight();
    this.applyFog();
    this.weatherNextAt = undefined; // đổi bản đồ: thời tiết của bản đồ mới phát ngay

    // 3. Dựng nhãn và vòng an toàn của trấn / trạm (nếu có trấn)
    for (const obj of this.townVisuals) obj.destroy();
    this.townVisuals = [];
    // Trấn có hình riêng (`town.zone`, mục 114): ranh giới là tường, cổng, bờ nước, không vẽ vòng tròn và tên trên đất (HUD đã hiện tên)
    if (hasTown(this.map) && !this.map.def.town.zone) {
      // Tên trấn bằng tiếng Việt (không chữ Hán, QUYET_DINH_M3 mục 12); Lạc Hà Trấn lấy từ `MapDef.townName` như mọi bản đồ
      const townLabel = this.map.townName;
      const t1 = this.add
        .text(this.map.townPx.x, this.map.townPx.y - 40, townLabel, {
          fontFamily: '"Noto Serif", Georgia, serif',
          fontSize: this.map.def.id === DEFAULT_MAP_ID ? "56px" : "36px",
          color: "#7a3b2e",
        })
        .setOrigin(0.5)
        .setAlpha(0.35)
        .setDepth(-5);

      const t2 = this.add
        .text(
          this.map.townPx.x,
          this.map.townPx.y + 14,
          townSubLabel(this.map.def, this.map.townName),
          {
            fontFamily: '"Noto Serif", Georgia, serif',
            fontSize: "16px",
            color: "#5a4030",
          },
        )
        .setOrigin(0.5)
        .setAlpha(0.6)
        .setDepth(-5);

      const c = this.add
        .circle(this.map.townPx.x, this.map.townPx.y, this.map.townPx.r, 0, 0)
        .setStrokeStyle(2, 0xa31d1d, 0.25)
        .setDepth(-5);

      this.townVisuals.push(t1, t2, c);
    }

    // 3b. Dựng hang trùm (nếu bản đồ có lairPx như trong bí cảnh)
    if (this.map.lairPx) {
      const lx = this.map.lairPx.x;
      const ly = this.map.lairPx.y;
      const lr = this.map.lairPx.r;
      const lairCircle = this.add
        .circle(lx, ly, lr, 0x581c87, 0.14)
        .setStrokeStyle(2, 0xa855f7, 0.45)
        .setDepth(-5);
      const lairTitle = this.add
        .text(lx, ly - 24, lairLabel(this.map.def), {
          fontFamily: '"Noto Serif", Georgia, serif',
          fontSize: "20px",
          fontStyle: "bold",
          color: "#d8b4fe",
        })
        .setOrigin(0.5)
        .setAlpha(0.65)
        .setDepth(-5);
      this.townVisuals.push(lairCircle, lairTitle);
    }

    // 4. Dựng các cổng truyền tống của bản đồ
    for (const obj of this.portalVisuals) obj.destroy();
    this.portalVisuals = [];
    const gates: PortalView[] = [];
    for (const p of this.map.portals) {
      const safeCircle = this.add
        .circle(p.x, p.y, p.safeR, 0, 0)
        .setStrokeStyle(2, 0x4a90e2, 0.25)
        .setDepth(-5);

      const spr = this.add.sprite(p.x, p.y, "portal").setDepth(p.y);
      if (!isReducedMotion()) {
        this.tweens.add({
          targets: spr,
          angle: 360,
          duration: 6000,
          repeat: -1,
        });
      }

      const label = this.add
        .text(p.x, p.y - 32, p.name, {
          fontFamily: '"Noto Serif", Georgia, serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#a8ff78",
          stroke: "#1d1a16",
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(this.map.worldH + 1); // trên mọi cây / vật cảnh (sâu theo y): cây đứng trước cổng không che tên cổng

      this.portalVisuals.push(safeCircle, spr, label);
      gates.push({ p, spr, label });
    }
    this.startPortalArt(gates);
    this.startDungeonGate();
    const nua = nuaKhung(getQuality().tier);
    void loadMarkSheets(this, ui.isLowFx(), () => this.sys.isActive(), nua);

    // 5. Khởi tạo / cập nhật lại các NPC của bản đồ hiện tại
    this.spawnNpcs();

    // 6. Camera bounds (bản đồ mới có thể hẹp / rộng khác bản đồ cũ)
    if (this.cameras?.main) this.applyCameraFrame();
  }

  /**
   * Zoom + giới hạn cuộn của camera chính. Luật zoom theo ĐƠN VỊ CSS (gfx/scale.fitZoom: giữ vùng nhìn trong bán kính
   * StateView 1100 px) nhân renderScale: canvas lớn gấp renderScale lần nên camera zoom cũng nhân lên, vùng nhìn trong
   * thế giới KHÔNG đổi (#324). Giới hạn cuộn theo `cameraBoundsFor`: bản đồ hẹp hơn vùng nhìn (đấu trường chặn đường...)
   * nằm GIỮA màn hình thay vì dính mép trái và hở dải nền bên phải. Gọi lại khi đổi cỡ cửa sổ và khi đổi bản đồ.
   */
  private applyCameraFrame(): void {
    const cam = this.cameras.main;
    const d = getDisplay();
    const zoom = fitZoom(d.cssW, d.cssH);
    cam.setZoom(zoom * d.renderScale);
    this.netNhanNpc();
    const size = `${d.cssW}x${d.cssH}`;
    if (size !== this.hudSize) {
      // xoay máy / đổi cỡ: đo lại ngay, không trượt từ lề của cỡ cũ
      this.hudSize = size;
      this.hudSnap = true;
      this.hudNextAt = 0;
    }
    const h = this.hudPad;
    const b = cameraBoundsFor(
      this.map.worldW,
      this.map.worldH,
      cam.displayWidth,
      cam.displayHeight,
      { top: h.top / zoom, right: h.right / zoom, bottom: h.bottom / zoom, left: h.left / zoom },
    );
    cam.setBounds(b.x, b.y, b.width, b.height);
  }

  /** Lề camera theo HUD thật (CSS px, mục 149): giá trị đang dùng, đích vừa đo, lúc đo kế, và cỡ màn lúc đo. */
  private hudPad: Insets = { ...NO_INSETS };
  private hudGoal: Insets = { ...NO_INSETS };
  private hudNextAt = 0;
  private hudSnap = true;
  private hudSize = "";
  private hudKey = "";

  /** Hộp trên màn (CSS px) của mục tiêu đang nhắm, trùm đang thấy và vật phẩm sắp nhặt: bảng HUD nằm trên chúng sẽ mờ đi (mục 149.4). */
  private aimedBoxes(): HudBox[] {
    const cam = this.cameras.main;
    const view = cam.worldView;
    const out: HudBox[] = [];
    const add = (x: number, y: number, r: number, up: number) => {
      const at = (wx: number, wy: number) =>
        toCssPoint((wx - view.x) * cam.zoom, (wy - view.y) * cam.zoom, this.scale.displayScale);
      const a = at(x - r, y - up);
      const b = at(x + r, y + r);
      out.push({ left: a.x, top: a.y, right: b.x, bottom: b.y });
    };
    const aimed = this.lockedTargetId ? this.targetEntity(this.lockedTargetId) : undefined;
    const addEntity = (e: Entity) => {
      const r = MONSTER_BY_ID[e.monKind ?? ""]?.radius ?? 16;
      add(e.root.x, e.root.y, r, Math.max(r, e.headR ?? 0));
    };
    if (aimed) addEntity(aimed);
    for (const e of this.monsters.values())
      if (e !== aimed && e.root.visible && MONSTER_BY_ID[e.monKind ?? ""]?.boss) addEntity(e);
    const loot = this.nearestLootId ? this.loots.get(this.nearestLootId) : undefined;
    if (loot) add(loot.root.x, loot.root.y, 12, 16);
    return out;
  }

  /** Đo hộp HUD 4 lần/giây (mở / thu bảng, hiện nút), rồi trượt lề về đích để camera không giật. */
  private stepHudPad(now: number, deltaMs: number): void {
    if (typeof document === "undefined") return;
    if (now >= this.hudNextAt) {
      this.hudNextAt = now + 250;
      const d = getDisplay();
      const boxes = readHudBoxes(document, d.cssW, d.cssH);
      const key = `${d.cssW}x${d.cssH}:${JSON.stringify(boxes)}`;
      if (key !== this.hudKey) {
        this.hudKey = key;
        this.hudGoal = hudInsets(d.cssW, d.cssH, boxes);
      }
      dimPanelsOver(document, this.aimedBoxes());
    }
    const k = this.hudSnap ? 1 : 1 - Math.exp(-8 * (deltaMs / 1000));
    this.hudSnap = false;
    let changed = false;
    for (const side of ["top", "right", "bottom", "left"] as const) {
      const gap = this.hudGoal[side] - this.hudPad[side];
      if (gap === 0) continue;
      this.hudPad[side] =
        Math.abs(gap * (1 - k)) < 0.5 ? this.hudGoal[side] : this.hudPad[side] + gap * k;
      changed = true;
    }
    if (changed) this.applyCameraFrame();
  }

  private spawnNpcs() {
    for (const [, ne] of this.npcs) {
      ne.root.destroy();
      ne.nhan.destroy();
    }
    this.npcs.clear();
    this.closestNpcId = null;

    const mapNpcs = npcsOfMap(this.map.def.id);
    for (const npc of mapNpcs) {
      const root = this.add.container(npc.x, npc.y).setDepth(npc.y);
      // thân riêng (Wuxia) nếu ĐÃ nạp, không thì chibi `npc-<id>` của atlas chính
      const texKey = npcTextureKey(npc.id, (k) => this.textures.exists(k));
      const hasTex = this.textures.exists(texKey);
      const sprite = hasTex
        ? this.add.sprite(0, -12, texKey)
        : this.add.sprite(0, -12, "dot").setTint(npc.color);

      const nameLabel = this.add
        .text(0, NHAN_TEN_Y, npc.name, {
          fontFamily: '"Noto Serif", Georgia, serif',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#ffe08a",
          stroke: "#1d1a16",
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      const titleLabel = this.add
        .text(0, NHAN_HIEU_Y, npc.title, {
          fontFamily: '"Noto Serif", Georgia, serif',
          fontSize: "10px",
          color: "#f3ecda",
          stroke: "#1d1a16",
          strokeThickness: 2,
        })
        .setOrigin(0.5);

      const markerAura = this.add
        .circle(0, DAU_CHU_Y, 12, 0xffd700, 0.25)
        .setStrokeStyle(1.6, 0xffd700, 0.9)
        .setVisible(false);

      const markerText = this.add
        .text(0, DAU_CHU_Y, "!", {
          fontFamily: '"Noto Serif", Georgia, serif',
          fontSize: "17px",
          fontStyle: "bold",
          color: "#ffe08a",
          stroke: "#1d1a16",
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setVisible(false);

      root.add(sprite);
      const nhan = this.add
        .container(npc.x, npc.y, [nameLabel, titleLabel, markerAura, markerText])
        .setDepth(npc.y);

      if (!isReducedMotion()) {
        this.tweens.add({
          targets: [markerAura, markerText],
          y: "-=6",
          yoyo: true,
          repeat: -1,
          duration: 700,
          ease: "Sine.easeInOut",
        });
      }

      this.npcs.set(npc.id, {
        id: npc.id,
        root,
        nhan,
        sprite,
        nameLabel,
        titleLabel,
        markerText,
        markerAura,
        x: npc.x,
        y: npc.y,
      });
    }
    this.xepNhanNpc();
    this.netNhanNpc();
    // NPC nhiều khung (#3114): chỉ NPC đang dùng hình đứng `npc-<id>` của atlas chính (thân riêng / chấm màu thì giữ nguyên)
    this.npcDt.bind(
      mapNpcs.flatMap((n) => {
        const ne = this.npcs.get(n.id);
        return ne && ne.sprite.texture.key === `npc-${n.id}` && !hasPrivateNpcArt(n.id)
          ? [{ id: n.id, sprite: ne.sprite, staticKey: `npc-${n.id}`, x: n.x, y: n.y }]
          : [];
      }),
    );
  }

  /** Vẽ lại chữ trên đầu NPC theo zoom hiện tại; zoom không đổi thì thôi (`applyCameraFrame` chạy mỗi khung khi lề HUD trượt). */
  private netNhanNpc() {
    const net = netChu(this.cameras?.main?.zoom ?? 1);
    for (const ne of this.npcs.values())
      if (ne.nameLabel.style.resolution !== net)
        for (const t of [ne.nameLabel, ne.titleLabel, ne.markerText]) t.setResolution(net);
  }

  /** Đưa nhãn NPC lên trên cảnh đứng trước nó. Cảnh tải sau NPC nên gọi lại mỗi lần dựng lại danh sách vật che. */
  private xepNhanNpc() {
    for (const ne of this.npcs.values())
      ne.nhan.setDepth(
        this.lootDepth?.nhan(ne.x, ne.y, Math.max(ne.nameLabel.width, ne.titleLabel.width) / 2) ??
          ne.y,
      );
  }

  private createNavArrow() {
    this.navArrow = this.add
      .container(0, 0)
      .setDepth(this.map.worldH + 5)
      .setVisible(false);
    const arrowG = this.add.graphics();
    arrowG.fillStyle(0xffd74a, 0.9);
    arrowG.fillTriangle(14, 0, -8, -7, -8, 7);
    arrowG.lineStyle(1.5, 0x1d1a16, 0.9);
    arrowG.strokeTriangle(14, 0, -8, -7, -8, 7);

    const aura = this.add.circle(0, 0, 16, 0xffd74a, 0.25);
    if (!isReducedMotion()) {
      this.tweens.add({
        targets: aura,
        scale: 1.35,
        alpha: 0.1,
        yoyo: true,
        repeat: -1,
        duration: 650,
      });
    }

    this.navArrow.add([aura, arrowG]);
    this.navLabel = this.add
      .text(0, 0, "", {
        fontFamily: '"Noto Serif", Georgia, serif',
        fontSize: "13px",
        color: "#ffe08a",
        stroke: "#1d1a16",
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(this.map.worldH + 5)
      .setVisible(false);
  }

  private hideNav() {
    this.navArrow.setVisible(false);
    this.navLabel.setVisible(false);
  }

  // ---------------- Input ----------------

  private setupInput() {
    // Phím DI CHUYỂN theo VỊ TRÍ phím (`event.code`, `move-keys.ts`), không qua `keyCode` của Phaser: bộ gõ tiếng Việt (Telex / VNI) gửi W A S D với `key` = "Process",
    // `keyCode` = 229 nên Phaser không thấy phím nào ("liệt nút", QUYET_DINH_M3 mục 25). Nghe ở pha BẮT (capture) để không bị `stopPropagation` / `defaultPrevented`
    // của nút hay bảng che mất keyup. Mọi phím HÀNH ĐỘNG đi qua bảng phím `keybinds.ts` (đổi được, HUD đọc nhãn từ đó) ở `onKeyDown`.
    const mk = this.moveKeys;
    // Gợi ý MỘT lần khi bộ gõ kiểu hook (Unikey / EVKey Telex) chèn Backspace / chữ có dấu hay nuốt keydown (`ime-hint.ts`): trình duyệt không nhận được phím thì client không cứu được
    const ime = new ImeSniffer((code) => moveDirOf(code));
    const kd = (e: KeyboardEvent) => {
      const typing = isTypingElement(e.target as Element | null);
      mk.keyDown(e, typing);
      if (
        ime.feed({
          type: "down",
          code: e.code,
          key: e.key,
          keyCode: e.keyCode,
          typing,
          at: performance.now(),
        })
      )
        ui.toast({ text: IME_HINT_TEXT, tone: "info" });
    };
    const ku = (e: KeyboardEvent) => {
      const wasHeld = mk.keyUp(e);
      if (
        ime.feed({
          type: "up",
          code: e.code,
          typing: isTypingElement(e.target as Element | null),
          wasHeld,
          at: performance.now(),
        })
      )
        ui.toast({ text: IME_HINT_TEXT, tone: "info" });
    };
    // keyup có thể KHÔNG BAO GIỜ tới (Alt-Tab, đổi tab, menu chuột phải, vào ô chat): quên hết phím đang giữ để không kẹt
    const forget = () => mk.clear();
    const onVisibility = () => {
      if (document.hidden) mk.clear();
    };
    const onFocusIn = (e: FocusEvent) => {
      if (isTypingElement(e.target as Element | null)) mk.clear();
    };
    window.addEventListener("keydown", kd, true);
    window.addEventListener("keyup", ku, true);
    window.addEventListener("blur", forget);
    window.addEventListener("pagehide", forget);
    window.addEventListener("contextmenu", forget);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("focusin", onFocusIn, true);
    window.addEventListener("keydown", this.onKeyDown);
    // Con trỏ CHUỘT (chiêu nhắm theo con trỏ, mục 29): ghi toạ độ cửa sổ ở pha bắt trên window (chạm / bút xoá). Có hợp lệ hay không (con trỏ đang ở trên canvas màn chơi,
    // không phải trên minimap / bản đồ lớn / chat / thanh chiêu / bảng) do `cursorAngle()` kiểm LÚC BẤM theo phần tử dưới con trỏ: một bảng mở ra dưới con chuột đứng yên
    // (phím M) không gửi sự kiện nào nên không thể chỉ dựa vào `pointerleave` của canvas.
    const onPointer = (e: PointerEvent) => {
      this.cursorPos = cursorFromPointer(e);
    };
    const onCursorGone = () => {
      this.cursorPos = null;
    };
    window.addEventListener("pointermove", onPointer, true);
    window.addEventListener("pointerdown", onPointer, true);
    document.documentElement.addEventListener("mouseleave", onCursorGone);
    window.addEventListener("blur", onCursorGone);
    this.syncSlotKeys();
    const offKeymap = onKeymapChange(() => {
      this.syncSlotKeys();
      mk.clear(); // đổi phím (kể cả phím di chuyển) giữa lúc đang giữ: quên phím cũ, khỏi kẹt hướng
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener("keydown", this.onKeyDown);
      window.removeEventListener("keydown", kd, true);
      window.removeEventListener("keyup", ku, true);
      window.removeEventListener("blur", forget);
      window.removeEventListener("pagehide", forget);
      window.removeEventListener("contextmenu", forget);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("focusin", onFocusIn, true);
      window.removeEventListener("pointermove", onPointer, true);
      window.removeEventListener("pointerdown", onPointer, true);
      document.documentElement.removeEventListener("mouseleave", onCursorGone);
      window.removeEventListener("blur", onCursorGone);
      offKeymap();
    });
    // Esc do `ui.ts` xử lý ở `window` (một chỗ duy nhất, kể cả bỏ chọn mục tiêu qua `onClearTarget`): đăng ký thêm ở đây làm MỖI lần Esc chạy hai lần

    // Chuột / chạm: bấm vào người chơi khác để mở menu tổ đội, hoặc chém về phía con trỏ
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (
        ui.isCharModalOpen() ||
        ui.isForgeModalOpen() ||
        ui.isShopModalOpen() ||
        ui.isInventoryOpen() ||
        ui.isQuestModalOpen() ||
        ui.isMapModalOpen() ||
        ui.isSettingsModalOpen() ||
        ui.isSkillsModalOpen() ||
        ui.isSocialModalOpen() ||
        ui.isTowerGateOpen() ||
        ui.isSalonOpen() ||
        ui.isCosShopOpen() ||
        ui.isDialogOpen()
      )
        return;

      if (this.tryClickPlayer(p)) return;

      if (ui.isPlayerMenuOpen()) {
        ui.closePlayerMenu();
      }

      if (p.wasTouch || !p.leftButtonDown()) return;
      this.slash(Math.atan2(p.worldY - this.predY, p.worldX - this.predX));
    });

    const bind = (id: string, fn: () => void) =>
      document.getElementById(id)!.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        fn();
      });
    bind("sk-slash", () => this.slash());
    bind("btn-target", () => this.toggleLockTarget());
    bind("sk-sword", () => this.sword());
    bind("sk-med", () => this.toggleMeditate());
    bind("sk-fly", () => this.toggleFly());
    bind("sk-break", () => this.requestBreakthrough(document.getElementById("sk-break")));
    for (const n of BAR_SLOTS) this.setupSlotHold(n);
    for (const n of [2, 3, 4, 5] as const)
      bind(`sk-slot${n}`, () => this.runAction(`skill.slot${n}`));

    // Bản đồ lớn: phóng / thu / kéo (chuột, cảm ứng, bàn phím, nút); mỗi thay đổi vẽ lại ngay (gộp theo khung hình)
    const worldmap = document.getElementById("worldmap") as HTMLCanvasElement | null;
    if (worldmap) {
      this.mapCtl.onChange = () => this.redrawBigMap();
      // "Về chỗ mình" khi đang xem bản đồ khác: quay về bản đồ mình đứng
      this.mapCtl.onRecenter = () => {
        if (this.mapViewId === null) return false;
        this.setMapView(null);
        return true;
      };
      this.buildMapGraphNav();
      attachMapInput(this.mapCtl, {
        canvas: worldmap,
        zoomIn: document.getElementById("map-zoom-in"),
        zoomOut: document.getElementById("map-zoom-out"),
        recenter: document.getElementById("map-recenter"),
      });
    }

    const chatForm = document.getElementById("chat-form") as HTMLFormElement;
    const chatInput = document.getElementById("chat-input") as HTMLInputElement;
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (text && !this.isReconnecting) this.room.send("chat", { text });
      chatInput.value = "";
      chatInput.blur();
    });
  }

  /**
   * Phím HÀNH ĐỘNG của máy tính (QUYET_DINH_M3 mục 13, #463). Phím đã bị nút / bảng xử lý (`preventDefault`) thì bỏ qua như Phaser trước đây;
   * đang gõ chữ thì bỏ qua; hành động của THẾ GIỚI (đánh, kỹ năng, đan, mục tiêu, tương tác, mở chat) không chạy khi bảng / hộp thoại
   * đang mở (phím thuộc về bảng); mở / đóng bảng và bật / tắt âm thanh vẫn chạy.
   */
  private onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || isTypingElement(document.activeElement)) return;
    const action = actionOfEvent(e, getLookup());
    if (!action) return;
    // phím di chuyển (`move.*`) do `MoveKeys` xử lý (keydown / keyup ở pha bắt, `setupInput`): ở đây không chặn mặc định, không chạy hành động
    if (isMoveAction(action)) return;
    const def = ACTION_BY_ID[action];
    if (def.world && ui.isKeyboardCaptured()) return;
    // phím đã nhận: chặn hành vi mặc định (Tab đổi focus, Space cuộn / bấm nút...) kể cả khi giữ phím lặp
    e.preventDefault();
    if (e.repeat && !def.repeat) return;
    this.runAction(action);
  };

  private runAction(action: ActionId) {
    switch (action) {
      case "attack":
        if (this.cursorAngle() === null) this.autoLockNearest();
        this.slash();
        break;
      case "skill.sword":
        if (this.cursorAngle() === null) this.autoLockNearest();
        this.sword();
        break;
      case "skill.slot2":
      case "skill.slot3":
      case "skill.slot4":
      case "skill.slot5":
        this.castSlot(Number(action.slice(-1)) as SkillSlot);
        break;
      case "skill.meditate":
        this.toggleMeditate();
        break;
      case "skill.fly":
        this.toggleFly();
        break;
      case "skill.breakthrough":
        this.requestBreakthrough(null);
        break;
      case "quick.1":
        ui.useQuick(1);
        break;
      case "quick.2":
        ui.useQuick(2);
        break;
      case "interact":
        this.interactOrPickup();
        break;
      case "target.next":
        this.toggleLockTarget(1, true);
        break;
      case "target.prev":
        this.toggleLockTarget(-1, true);
        break;
      case "target.mode":
        ui.setAimMode(otherAimMode(ui.getAimMode()), true);
        break;
      case "prompt.yes":
        ui.answerPrompt("yes");
        break;
      case "prompt.no":
        ui.answerPrompt("no");
        break;
      case "exit.fight":
        ui.askLeaveFight();
        break;
      case "player.menu":
        this.openNearestPlayerMenu();
        break;
      case "panel.inventory":
        ui.toggleInventory();
        break;
      case "panel.char":
        ui.toggleCharModal();
        break;
      case "panel.quest":
        ui.toggleQuestModal();
        break;
      case "panel.sect":
        ui.toggleSectModal();
        break;
      case "panel.social":
        ui.toggleSocialModal();
        break;
      case "panel.skills":
        ui.toggleSkillsModal();
        break;
      case "panel.map":
        ui.toggleMapModal();
        break;
      case "panel.minimap":
        ui.toggleMinimap();
        break;
      case "panel.settings":
        ui.toggleSettingsModal();
        break;
      case "sound.mute":
        sound.toggleMute();
        break;
      case "ui.toggle":
        ui.toggleHidden();
        break;
      case "chat.open":
        // setTimeout để phím Enter vừa bấm không rơi vào ô chat vừa lấy focus
        setTimeout(() => ui.focusChat(), 0); // chat thu gọn: hiện ô nhập tạm rồi đưa con trỏ vào (ui.focusChat)
        break;
    }
  }

  /**
   * Bấm đánh bằng bàn phím mà chưa có mục tiêu: tự khoá con quái gần nhất trong tầm (vòng đánh dấu hiện ra, kỹ năng quay về phía nó). Chế độ Tự động (mục 26): mục tiêu
   * luôn do `tickAutoTarget` giữ, ở đây chỉ chạy một nhịp NGAY (không chờ 100 ms) để đòn đầu tiên cũng theo mục tiêu.
   */
  private autoLockNearest() {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead) return;
    if (ui.getAimMode() === "auto") {
      this.tickAutoTarget(true);
      return;
    }
    if (this.lockedTargetId !== null) return;
    const id = pickNextTarget(this.targetCandidates(true), null);
    if (id) this.setLockedTarget(id);
  }

  /** Trạng thái mục tiêu hiện tại (cho `auto-target.ts`). */
  private targetState(): TargetState {
    return { id: this.lockedTargetId, pinned: this.targetPinned };
  }

  private applyTargetState(s: TargetState) {
    if (s.id !== this.lockedTargetId) this.setLockedTarget(s.id);
    this.targetPinned = s.id === null ? false : s.pinned;
  }

  /** Id ứng viên của người chơi (đối thủ PK) mang tiền tố này để không trùng id quái. */
  private static readonly PLAYER_TARGET = "p:";

  /** Thực thể của mục tiêu (quái, hoặc đối thủ PK có tiền tố `p:`); `undefined` nếu không còn. */
  private targetEntity(id: string): Entity | undefined {
    return id.startsWith(WorldScene.PLAYER_TARGET)
      ? this.players.get(id.slice(WorldScene.PLAYER_TARGET.length))
      : this.monsters.get(id);
  }

  /** Đối thủ trong trận PK thách đấu đang đánh (theo đạo hiệu ở `DuelStateMsg.opponent`), `null` nếu không có / không thấy. */
  private duelOpponent(): { sid: string; e: Entity } | null {
    if (!ui.isDuelActive()) return null;
    const name = ui.getDuelOpponent();
    if (!name) return null;
    let found: { sid: string; e: Entity } | null = null;
    this.state.players.forEach((p: any, sid: string) => {
      if (found || sid === this.sid || p.name !== name) return;
      const e = this.players.get(sid);
      if (e) found = { sid, e };
    });
    return found;
  }

  /**
   * Ứng viên nhắm mục tiêu. `onScreenOnly` (bàn phím, góp ý của A ở #465): chỉ quái ĐANG THẤY trên màn hình (trong khung camera), không phải cả
   * tầm khoá 520 px (khung máy tính cao chỉ ~640 px nên quái ở 450 px phía trên nằm ngoài màn hình). Nút cảm ứng giữ nguyên (mọi quái trong tầm).
   * Trong trận PK thách đấu chỉ có ĐỐI THỦ (mục 26). Quái vừa trúng đòn được gắn `engaged` (chỉ phân thắng bại khi gần bằng nhau).
   */
  private targetCandidates(onScreenOnly: boolean): AutoCandidate[] {
    const view = this.cameras.main.worldView;
    const cands: AutoCandidate[] = [];
    const opp = this.duelOpponent();
    if (opp) {
      if (!onScreenOnly || view.contains(opp.e.tx, opp.e.ty))
        cands.push({
          id: WorldScene.PLAYER_TARGET + opp.sid,
          dist: Math.hypot(opp.e.tx - this.predX, opp.e.ty - this.predY),
        });
      return cands;
    }
    const now = this.time.now;
    if (this.recentHit.size > 64)
      for (const [id, t] of this.recentHit) if (now - t > ENGAGED_MS) this.recentHit.delete(id);
    this.monsters.forEach((m, id) => {
      if (onScreenOnly && !view.contains(m.tx, m.ty)) return;
      const t = this.recentHit.get(id);
      cands.push({
        id,
        dist: Math.hypot(m.tx - this.predX, m.ty - this.predY),
        engaged: t !== undefined && now - t < ENGAGED_MS,
      });
    });
    return cands;
  }

  /**
   * Chế độ Tự động (mục 26, mặc định): mỗi ~100 ms chọn lại mục tiêu theo `stepTarget` (gần nhất, chống nhảy, mất mục tiêu thì chọn ngay; mục tiêu chọn tay giữ tới khi
   * mất). Chế độ Thủ công không làm gì ở đây (khoá tay như cũ). Đổi chế độ giữa chừng: bỏ ghim, giữ mục tiêu đang có. `force` = chạy ngay, không chờ nhịp.
   */
  private tickAutoTarget(force = false) {
    const mode = ui.getAimMode();
    if (mode !== this.lastAimMode) {
      this.lastAimMode = mode;
      this.targetPinned = false;
    }
    if (mode !== "auto" || this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead) return;
    const now = this.time.now;
    if (!force && now < this.nextAutoTargetAt) return;
    this.nextAutoTargetAt = now + 100;
    this.applyTargetState(stepTarget("auto", this.targetState(), this.targetCandidates(true)));
  }

  /** Gửi tin chặn đường; `false` (không gửi) khi đang nối lại. */
  /** Hộp kỳ ngộ dọc đường (mục 121 B1). */
  private kyNgoBox = new KyNgoBox((m) => this.sendAmbush(KY_NGO_MSG.choose, m));
  /**
   * Bảng nút GM (mục 141, #3707): mã nằm ở chunk nạp THEO NHU CẦU (`gm-panel-ui`, khai ở `static.lazyOnDemand`): người thường KHÔNG BAO GIỜ tải nó; chỉ nạp khi máy chủ gửi `gmState` đầu tiên.
   * Lệnh đi qua `sendAmbush` (không gửi khi đang nối lại). `gmLatest` giữ tin mới nhất nhận trước khi chunk về để áp lại ngay khi bảng dựng xong.
   */
  /** Hộp "Gắn vào ô nào" đang mở hoặc đang đợi đánh xong */
  private askingSlot = false;
  private gmPanel?: InstanceType<(typeof import("../gm-panel-ui"))["GmPanel"]>;
  private gmLoading = false;
  private gmClosed = false;
  private gmLatest: { state?: unknown; result?: unknown } = {};

  private onGm(kind: "state" | "result", m: unknown): void {
    this.gmLatest[kind] = m;
    if (this.gmPanel) {
      if (kind === "state") this.gmPanel.onState(m);
      else this.gmPanel.onResult(m);
      return;
    }
    if (kind !== "state" || this.gmLoading) return; // chỉ `gmState` (tin báo là GM) kéo chunk về
    this.gmLoading = true;
    void import("../gm-panel-ui")
      .then(({ GmPanel }) => {
        if (this.gmClosed) return; // cảnh đã đóng trong lúc chunk về
        this.gmPanel = new GmPanel((cmd) => this.sendAmbush(GM_MSG.cmd, cmd));
        if (this.gmLatest.state !== undefined) this.gmPanel.onState(this.gmLatest.state);
        if (this.gmLatest.result !== undefined) this.gmPanel.onResult(this.gmLatest.result);
      })
      .catch(() => {
        this.gmLoading = false; // chunk lỗi mạng: gmState kế tiếp thử lại
      });
  }

  private dongPhu = new DongPhuPanel((m) => this.sendAmbush(DONG_PHU_MSG, m));
  private linhThu = new LinhThuPanel((m) => this.sendAmbush(LINH_THU_MSG, m));
  /** Chip "Thu" của trận MÌNH (mục 121 B5): sổ trận (`tranZones`) và lớp vẽ (`tranLayer`) là của M (#3670); chip chỉ đọc sổ đó. */
  private tranChip = new TranChip((m) => this.sendAmbush(TRAN_PHAP_MSG, m));

  private sendAmbush(type: string, msg: unknown): boolean {
    if (this.isReconnecting) return false;
    this.room.send(type, msg);
    return true;
  }

  /** Ba lựa chọn cuối (#1703 lát 10-E): gửi `finalChoice { choice }`; `false` khi đang nối lại (giao diện không coi là đã gửi, cho bấm lại). */
  private sendFinalChoice(choice: FinalChoiceId): boolean {
    if (this.isReconnecting) return false;
    const msg: FinalChoiceMsg = { choice };
    this.room.send(FINAL_CHOICE_MSG.choose, msg);
    return true;
  }

  private moveDir() {
    // hộp thoại chặn đường đang mở: nhân vật đứng yên (máy chủ cũng tiêu thụ input mà không đi); cần điều khiển ảo cũng không đi, để không đoán trước sai
    if (ui.isAmbushOpen()) return { dx: 0, dy: 0 };
    // chỉ ô NHẬP CHỮ chặn đi bộ (trước đây mọi `<input>`, kể cả ô đánh dấu / thanh trượt còn giữ focus sau khi đóng bảng, làm nhân vật đứng im)
    if (isTypingElement(document.activeElement)) return { dx: 0, dy: 0 };
    const k = this.moveKeys.state();
    return moveVector({
      left: k.left,
      right: k.right,
      up: k.up,
      down: k.down,
      // bảng / hộp thoại đang mở: mũi tên điều hướng bảng, BÀN PHÍM không đi (#463); cần điều khiển ảo giữ nguyên hành vi cảm ứng
      keyboardBlocked: ui.isKeyboardCaptured(),
      joystick,
    });
  }

  /** Hướng tới mục tiêu đang khoá (còn trong tầm khoá); `null` nếu không khoá hoặc mục tiêu đã mất / quá xa. */
  private lockedTargetAngle(): number | null {
    const locked = this.lockedTargetId ? this.targetEntity(this.lockedTargetId) : undefined;
    if (!locked) return null;
    const d = Math.hypot(locked.tx - this.predX, locked.ty - this.predY);
    return keepLock(d) ? Math.atan2(locked.ty - this.predY, locked.tx - this.predX) : null;
  }

  /** Hướng tới mục tiêu: con quái đang khoá, không có thì con quái gần nhất trong `range` (tự ngắm); `null` nếu không có con nào. */
  private targetAngle(range: number): number | null {
    const locked = this.lockedTargetAngle();
    if (locked !== null) return locked;
    let best = range,
      angle: number | null = null;
    this.monsters.forEach((m) => {
      const d = Math.hypot(m.tx - this.predX, m.ty - this.predY);
      if (d < best) {
        best = d;
        angle = Math.atan2(m.ty - this.predY, m.tx - this.predX);
      }
    });
    return angle;
  }

  /**
   * Hướng đánh theo thứ tự của mục 29 (`aim-order.ts`): con trỏ chuột hợp lệ -> mục tiêu (khoá, hoặc quái gần nhất trong tầm) -> hướng nhìn; dash: phím hướng đang giữ
   * đi trước; "Ưu tiên mục tiêu hơn chuột" đổi chỗ con trỏ và mục tiêu. `lockedOnly`: chỉ mục tiêu ĐÃ KHOÁ (dash không tự lao vào quái gần nhất).
   */
  private pickAim(kind: AimKind, range: number, lockedOnly = false): number {
    let move: number | null = null;
    if (kind === "move") {
      const { dx, dy } = this.moveDir();
      if (dx !== 0 || dy !== 0) move = Math.atan2(dy, dx);
    }
    return chooseAim(
      kind,
      {
        move,
        cursor: this.cursorAngle(),
        target: lockedOnly ? this.lockedTargetAngle() : this.targetAngle(range),
        facing: this.facing,
      },
      ui.isPreferTarget(),
    ).angle;
  }

  /**
   * Bấm nút / phím Tab hoặc T: khoá con quái gần nhất, bấm tiếp chuyển sang con xa hơn, hết vòng hoặc chỉ còn một con thì nhả khoá.
   * `step` = -1 (Shift+Tab): đi ngược xa -> gần. `onScreenOnly`: chỉ quái đang thấy trên màn hình (phím Tab; xem `targetCandidates`).
   */
  private toggleLockTarget(step: 1 | -1 = 1, onScreenOnly = false) {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const mode = ui.getAimMode();
    // Tự động: chỉ chọn trong quái ĐANG THẤY (cùng tập với `tickAutoTarget`), nếu không mục tiêu chọn tay ở ngoài màn hình bị bỏ ghim ngay khung sau
    const next = cycleTarget(
      mode,
      this.targetState(),
      this.targetCandidates(onScreenOnly || mode === "auto"),
      step,
    );
    this.applyTargetState(next);
  }

  private setLockedTarget(id: string | null) {
    this.lockedTargetId = id;
    if (id === null) this.targetPinned = false;
    const btn = document.getElementById("btn-target");
    if (btn) {
      btn.classList.toggle("locked", id !== null);
      btn.setAttribute("aria-pressed", String(id !== null));
      const label = document.getElementById("btn-target-label");
      if (label) label.textContent = id ? this.targetName(id) : "Mục tiêu";
    }
    if (id === null) {
      this.targetRing?.setVisible(false);
      this.targetInfo?.setVisible(false);
    }
  }

  /** Tên hiển thị của mục tiêu: quái (kèm dấu tinh anh) hoặc đạo hiệu đối thủ PK; "Mục tiêu" nếu chưa rõ. */
  private targetName(id: string): string {
    if (id.startsWith(WorldScene.PLAYER_TARGET)) {
      const p: any = this.state.players.get(id.slice(WorldScene.PLAYER_TARGET.length));
      return p?.name || "Đối thủ";
    }
    const mon = this.monsters.get(id);
    const kind = mon?.monKind;
    return kind && MONSTER_BY_ID[kind]
      ? eliteName(MONSTER_BY_ID[kind].name, !!mon?.elite)
      : "Mục tiêu";
  }

  /**
   * Nút Mục tiêu mờ đi (class `idle`, `aria-disabled`) khi chưa khoá và KHÔNG có quái nào trong tầm khoá: bấm cũng không làm gì
   * (nit của A ở #344: hiện cả ở trấn). Vẫn bấm được (không `disabled`) để bố cục / chạm không đổi.
   */
  private syncTargetBtnIdle() {
    const now = this.time.now;
    if (now - this.targetIdleAt < 200) return;
    this.targetIdleAt = now;
    let any = this.lockedTargetId !== null;
    if (!any) any = this.targetCandidates(false).some((c) => keepLock(c.dist));
    const idle = !any;
    if (idle === this.targetBtnIdle) return;
    this.targetBtnIdle = idle;
    const btn = document.getElementById("btn-target");
    if (btn) {
      btn.classList.toggle("idle", idle);
      btn.setAttribute("aria-disabled", String(idle));
    }
  }

  /** Mỗi khung: vòng đánh dấu bám theo mục tiêu khoá; mất mục tiêu (chết / ra xa / rời vùng) thì tự nhả khoá. */
  private syncTargetLock() {
    const id = this.lockedTargetId;
    if (!id) return;
    const e = this.targetEntity(id);
    const d = e ? Math.hypot(e.tx - this.predX, e.ty - this.predY) : null;
    // đối thủ PK chỉ là mục tiêu trong trận: hết trận thì nhả (kể cả chế độ Thủ công)
    const duelOver = id.startsWith(WorldScene.PLAYER_TARGET) && !ui.isDuelActive();
    if (!e || !keepLock(d) || duelOver) {
      this.setLockedTarget(null);
      return;
    }
    if (!this.targetRing) {
      this.targetRing = this.add
        .circle(0, 0, 26, 0xff6b5e, 0)
        .setStrokeStyle(3, 0xff6b5e, 0.95)
        .setDepth(this.map.worldH);
    }
    const r = (MONSTER_BY_ID[e.monKind ?? ""]?.radius ?? 16) + 12;
    // Nhịp thở nhẹ của vòng; giảm chuyển động thì đứng yên
    const pulse = isReducedMotion() ? 1 : 1 + 0.08 * Math.sin(this.time.now / 160);
    this.targetRing
      .setPosition(e.root.x, e.root.y)
      .setRadius(r * pulse)
      .setVisible(true);
    this.syncTargetInfo(id, e, r);
  }

  /** Tên nhỏ ngay trên vòng đánh dấu: người chơi thấy rõ mình đang nhắm ai. Máu xem ở thanh máu, luôn hiện khi đang nhắm (mục 124). Chỉ vẽ lại chữ khi nội dung đổi. */
  private syncTargetInfo(id: string, e: Entity, ringR: number) {
    const isPlayer = id.startsWith(WorldScene.PLAYER_TARGET);
    // Trùm đã có tên cố định đúng chỗ này: thêm nhãn nữa là hai tên đè nhau
    if (!isPlayer && e.label) {
      this.targetInfo?.setVisible(false);
      return;
    }
    if (!this.targetInfo) {
      this.targetInfo = this.add
        .text(0, 0, "", {
          fontFamily: "'Noto Serif', serif",
          fontSize: "12px",
          color: "#ffe3de",
          stroke: "#2a0d0a",
          strokeThickness: 3,
        })
        .setOrigin(0.5, 1)
        .setDepth(this.map.worldH + 1);
    }
    // Tinh anh cũng chỉ ghi tên loài: dấu hiệu là vòng sáng dưới chân (mục 125)
    const name = isPlayer
      ? this.targetName(id)
      : (MONSTER_BY_ID[e.monKind ?? ""]?.name ?? "Mục tiêu");
    if (name !== this.targetInfoKey) {
      this.targetInfoKey = name;
      this.targetInfo.setText(name);
    }
    const barTop = isPlayer ? PLAYER_BAR_Y + (e.bodyExtraH ?? 0) : (e.headR ?? 0) + 10;
    this.targetInfo
      .setPosition(e.root.x, e.root.y - targetLabelRise(ringR, e.pipTop ?? 0, barTop))
      .setVisible(true);
  }

  /** Tin `netShield` của máy chủ (chỉ gửi chủ): bắt đầu đếm ngược hộ thể theo đồng hồ client. Tin hỏng bị bỏ. */
  public onNetShield(raw: unknown) {
    const m = parseNetShield(raw);
    if (!m) return;
    this.shield.start(m, performance.now());
  }

  /** Mỗi khung: vầng sáng quanh nhân vật MÌNH + chữ "Hộ thể 2,4s" đếm ngược khi đang hộ thể; hết thì ẩn. Giảm chuyển động: không nhịp thở. */
  private syncShield() {
    const now = performance.now();
    if (!this.shield.active(now)) {
      if (this.shieldRing?.visible) this.shieldRing.setVisible(false);
      if (this.shieldText?.visible) this.shieldText.setVisible(false);
      this.shieldLabelKey = "";
      return;
    }
    const mine = this.players.get(this.sid);
    const x = mine?.root.x ?? this.predX;
    const y = mine?.root.y ?? this.predY;
    if (!this.shieldRing) {
      this.shieldRing = this.add
        .circle(0, 0, 36, 0xfff1b8, 0.16)
        .setStrokeStyle(3, 0xffd666, 0.95)
        .setDepth(this.map.worldH + 2);
    }
    if (!this.shieldText) {
      this.shieldText = this.add
        .text(0, 0, "", {
          fontFamily: "'Noto Serif', serif",
          fontSize: "14px",
          color: "#fff7d6",
          stroke: "#5a3b00",
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0)
        .setDepth(this.map.worldH + 3);
    }
    const pulse = isReducedMotion() ? 1 : 1 + 0.07 * Math.sin(this.time.now / 140);
    this.shieldRing
      .setPosition(x, y)
      .setRadius(36 * pulse)
      .setVisible(true);
    const label = shieldLabel(this.shield.remaining(now)) ?? "";
    if (label !== this.shieldLabelKey) {
      this.shieldLabelKey = label;
      this.shieldText.setText(label);
    }
    // dưới chân vầng sáng: trên đầu đã có tên + cảnh giới của nhân vật
    this.shieldText.setPosition(x, y + 44).setVisible(true);
  }

  /** Bấm/chạm trúng người chơi khác thì mở menu tương tác (mời tổ đội). */
  private tryClickPlayer(pointer: Phaser.Input.Pointer): boolean {
    // Nếu con trỏ ở gần quái vật sống thì ưu tiên đánh quái, không mở menu
    let nearMonster = false;
    this.monsters.forEach((m) => {
      if (nearMonster) return;
      if (Math.hypot(pointer.worldX - m.root.x, pointer.worldY - m.root.y) <= 48) {
        nearMonster = true;
      }
    });
    if (nearMonster) return false;

    let closestId: string | null = null;
    let closestDist = 28;
    this.players.forEach((e, id) => {
      if (id === this.sid) return;
      const d = Math.hypot(pointer.worldX - e.root.x, pointer.worldY - e.root.y);
      if (d < closestDist) {
        closestDist = d;
        closestId = id;
      }
    });
    if (closestId) return this.openPlayerMenuFor(closestId, pointer.x, pointer.y, false);
    return false;
  }

  /**
   * Mở menu tương tác của người chơi `id` tại điểm ảnh canvas (`canvasX`, `canvasY`). `byKeyboard`: focus nhảy vào nút hành động đầu tiên dùng được
   * (phím Enter chọn luôn) thay vì nút Đóng. Dùng chung cho bấm chuột / chạm (`tryClickPlayer`) và phím `player.menu`.
   */
  private openPlayerMenuFor(
    id: string,
    canvasX: number,
    canvasY: number,
    byKeyboard: boolean,
  ): boolean {
    const sp = this.state.players.get(id);
    if (!sp) return false;
    const me = this.me();
    let challengeCheck: DuelChallengeCheck | undefined;
    if (me) {
      const spX = sp.px ?? sp.x;
      const spY = sp.py ?? sp.y;
      challengeCheck = clientCanChallenge(
        { name: me.name, dead: me.dead, duel: Boolean((me as any).duel) },
        { x: me.x, y: me.y },
        { name: sp.name, dead: sp.dead, duel: Boolean((sp as any).duel) },
        { x: spX, y: spY },
        this.map,
        isDungeonMap(this.map.def.id),
      );
    }
    // Menu là phần tử DOM: toạ độ CSS px, KHÔNG phải điểm ảnh canvas (lệch gấp renderScale lần khi renderScale > 1)
    const menuAt = toCssPoint(canvasX, canvasY, this.scale.displayScale);
    ui.openPlayerMenu(
      sp.name,
      sp.realm,
      sp.tier,
      menuAt.x,
      menuAt.y,
      challengeCheck,
      (sp as any).sect,
      byKeyboard,
    );
    return true;
  }

  /** Người chơi vừa mở menu bằng phím (để bấm tiếp thì sang người kế). */
  private lastMenuPlayerId: string | null = null;

  /**
   * Phím `player.menu` (#463): mở menu của đồng đạo GẦN nhất đang thấy trên màn hình (khung camera); sau khi Esc, bấm tiếp đi sang người xa hơn rồi vòng
   * lại (`pickNextPlayer`). Không ai trong tầm nhìn thì báo bằng toast. Menu đặt cạnh người đó trên màn hình.
   */
  private openNearestPlayerMenu() {
    if (this.isReconnecting || ui.isLimboOpen() || !this.me()) return;
    const cam = this.cameras.main;
    const view = cam.worldView;
    const cands: Array<{ id: string; dist: number }> = [];
    this.players.forEach((e, id) => {
      if (id === this.sid || !view.contains(e.root.x, e.root.y)) return;
      cands.push({ id, dist: Math.hypot(e.root.x - this.predX, e.root.y - this.predY) });
    });
    const id = pickNextPlayer(cands, this.lastMenuPlayerId);
    const e = id ? this.players.get(id) : undefined;
    // `players` (hình vẽ) có thể còn giữ người vừa rời tầm nhìn (đồng đội luôn được giữ, hình đang trượt) trong khi state đã bỏ: coi như không có ai
    if (!id || !e || !this.state.players.get(id)) {
      this.lastMenuPlayerId = null;
      ui.toast({ text: "Không có đồng đạo nào trong tầm nhìn.", tone: "bad" });
      return;
    }
    this.lastMenuPlayerId = id;
    this.openPlayerMenuFor(
      id,
      (e.root.x - view.x) * cam.zoom,
      (e.root.y - view.y) * cam.zoom,
      true,
    );
  }

  public me() {
    return this.state?.players?.get(this.sid);
  }

  private weaponColorFor(p: any, fallback: number): number {
    const wId = p?.weapon ?? "";
    if (!wId) return fallback;
    return ITEM_BY_ID[wId]?.color ?? fallback;
  }

  /** Đang ngự kiếm (hoặc vận / khựng): `true` = đừng làm hành động này. */
  private airBlocked(): boolean {
    const text = this.flight.refusal(!!this.me()?.fly, performance.now());
    if (text) ui.toast({ text, tone: "info" });
    return text !== null;
  }

  private slash(angle?: number) {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead || this.time.now < this.nextSlash || this.airBlocked()) return;
    this.recordCombat();
    this.nextSlash = this.time.now + SKILLS.slash.cooldown;
    this.lastAttack = { at: this.time.now, range: SKILLS.slash.range };
    const a = angle ?? this.pickAim("basic", SKILLS.slash.range + 60);
    this.facing = a;
    this.markAttack(this.players.get(this.sid), a);
    this.room.send("attack", { angle: a });
    sound.slash();
    this.fxSlash(this.predX, this.predY, a, this.weaponColorFor(me, 0xffffff), 1, true);
  }

  private sword() {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead) return;
    if (this.time.now < this.nextSword) {
      // chỉ cảm ứng: giữ phím K thì lặp liên tục
      if (getDisplay().touch) refuseButton(document.getElementById("sk-sword"), true);
      return;
    }
    if (this.airBlocked()) return;
    if (me.mp < SKILLS.sword.mp) {
      refuseButton(document.getElementById("sk-sword"), getDisplay().touch);
      return ui.toast({ text: "Linh lực không đủ.", tone: "bad" });
    }
    this.recordCombat();
    this.nextSword = this.time.now + SKILLS.sword.cooldown;
    this.lastAttack = { at: this.time.now, range: SKILLS.sword.range };
    const a = this.pickAim("basic", SKILLS.sword.range);
    this.facing = a;
    this.markAttack(this.players.get(this.sid), a);
    this.room.send("skill", { id: "sword", angle: a });
    sound.sword();
    this.fxSword(
      this.predX,
      this.predY,
      a,
      SKILLS.sword.range,
      this.weaponColorFor(me, 0xffffff),
      true,
    );
  }

  private toggleFly() {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead || !this.flight.offered(me.realm)) return;
    // đang vận cất cánh thì bấm lại là huỷ
    const on = !me.fly && !this.flight.holding(performance.now());
    this.room.send(FLY_MSG, { on });
  }

  /** Nút ngự kiếm: chỉ ghi DOM khi đổi. */
  private syncFlyButton(realm: number, flying: boolean) {
    const key = `${this.flight.offered(realm)}|${flying}`;
    if (key === this.flyButtonKey) return;
    this.flyButtonKey = key;
    const btn = document.getElementById("sk-fly");
    if (!btn) return;
    btn.hidden = !this.flight.offered(realm);
    btn.classList.toggle("on", flying);
  }

  /** Người đang bay vẽ nhấc lên, bóng ở lại đất; hàng ngự kiếm của gói hình đã có độ cao thì thôi. */
  private setFlyLift(e: Entity, flying: boolean) {
    e.flying = flying;
    const lift = flying && !e.flyRow ? -FLY_LIFT_PX : 0;
    const old = e.flyLift ?? 0;
    if (lift === old) return;
    e.sprite.y += lift - old;
    e.flyLift = lift;
  }

  private toggleMeditate() {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead || this.airBlocked()) return;
    this.room.send("meditate", { on: !me.meditating });
  }

  private pickupNearest() {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead || !this.nearestLootId || this.airBlocked()) return;
    this.lastPickup = { id: this.nearestLootId, at: this.time.now };
    this.pickedAt = this.time.now;
    this.room.send("pickup", { lootId: this.nearestLootId });
  }

  private talkClosestNpc() {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead || !this.closestNpcId || this.airBlocked()) return;
    if (isMockDungeonEnabled() && this.closestNpcId === "thu_mon") {
      ui.onDialog(buildMockThuMonDialog({ canOpen: true }));
      return;
    }
    // Thủ Môn Vô Nhai Uyên (`TOWER_NPCS`, dữ liệu của E): hộp chọn tầng riêng thay hộp thoại thường (T5 lát 3)
    if (TOWER_NPCS.includes(this.closestNpcId)) {
      ui.openTowerGate(this.closestNpcId);
      return;
    }
    // Thợ Tóc (`COSMETIC_NPCS` vai `salon`, dữ liệu của E): hộp đổi diện mạo thay hộp thoại thường (#2000 L5 phần 3 lát 3). CHỈ khi bật `?avatar=lop`: cờ tắt thì đổi mặt / tóc không thấy gì, nên NPC nói chuyện như thường.
    if (avatarLayersOn() && isSalonNpc(this.closestNpcId)) {
      ui.openSalon(this.closestNpcId);
      return;
    }
    // Người bán phục sức (`COSMETIC_NPCS` vai `shop`): hộp mặc thử + mua thay hộp thoại thường (#2658 d); cùng điều kiện `?avatar=lop` với Thợ Tóc (cờ tắt thì không có lớp để mặc thử)
    if (avatarLayersOn() && isCosShopNpc(this.closestNpcId)) {
      ui.openCosShop(this.closestNpcId);
      return;
    }
    this.room.send("talk", { npcId: this.closestNpcId });
  }

  private interactOrPickup() {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    if (this.nearPortal) {
      this.travelPortal(this.nearPortal.id);
    } else if (this.closestNpcId) {
      this.talkClosestNpc();
    } else if (this.nearestLootId) {
      this.pickupNearest();
    } else if (this.nearWaypoint) {
      this.openWaypoints();
    }
  }

  /**
   * Đột phá (nút HUD và phím tắt): khi ĐỦ điều kiện thử thì HỎI trước (thất bại mất tu vi + nửa khí huyết, thành công không hoàn tác; hộp nêu xác suất kể cả
   * đan hộ đạo), lúc xác nhận so lại kế hoạch rồi mới gửi `breakthrough`. Chưa đủ điều kiện thì gửi luôn: máy chủ từ chối KHÔNG mất gì và báo lý do.
   */
  private requestBreakthrough(opener: HTMLElement | null) {
    if (this.isReconnecting || this.airBlocked()) return;
    const planNow = () => {
      const me = this.me();
      return me
        ? breakthroughPlan(
            me.realm,
            me.tier,
            me.exp,
            me.expMax,
            this.status.active(performance.now()),
          )
        : null;
    };
    const plan = planNow();
    if (!plan) {
      this.room.send("breakthrough");
      return;
    }
    this.breakAsk = true;
    ui.askConfirm(
      plan.spec,
      () => {
        if (this.isReconnecting) return;
        if (!samePlan(plan, planNow())) {
          ui.toast({ text: "Điều kiện đột phá vừa đổi, chưa đột phá. Hãy thử lại.", tone: "info" });
          return;
        }
        this.breakMusicUntil = performance.now() + 3000; // chờ kết quả: nhạc không nhảy về nhạc vùng rồi quay lại
        this.room.send("breakthrough");
      },
      opener,
    );
  }

  public travelPortal(portalId: string) {
    if (this.isReconnecting) return;
    // Qua cổng XOÁ hiệu lực đan / phù (máy chủ, test #767): đang có thì hỏi trước (buff của chiêu thì không hỏi). "Đi" mới gửi `travel`.
    const warn = travelConfirmText(craftBuffNames(this.status.active(performance.now())));
    if (warn !== null) {
      ui.askTravelConfirm(warn, () => this.sendTravel(portalId));
      return;
    }
    this.sendTravel(portalId);
  }

  private sendTravel(portalId: string) {
    if (this.isReconnecting) return;
    // Bắt đầu tải gói bản đồ đích NGAY khi gửi `travel`: chạy song song với màn chuyển cảnh và việc vào phòng mới (main.ts `travelTo`),
    // không nối đuôi sau chúng. Cổng lạ thì không có gì để tải; server vẫn là bên quyết định có cho đi không.
    const dest = this.map.portals.find((p) => p.id === portalId);
    if (dest) packs().startMapWait(dest.toMap);
    this.room.send("travel", { portalId } satisfies TravelMsg);
  }

  /**
   * Xin atlas quái của gói `pack` (`atlas:hoa_than`, `atlas:luyen_hu`...) khi vào bản đồ của gói hoặc khi có quái thuộc gói xuất hiện. Không chặn gì: thiếu gói thì quái giữ khung bí danh ở atlas chính.
   * Mỗi gói một lần xin tại một thời điểm; lỗi thì lần quái thuộc gói sinh sau xin lại (tối đa 3 lần mỗi gói, `packs.ts` cũng giới hạn số lần tải); đã có texture thì thôi.
   */
  private wantMonsterPack(pack: MonsterAtlasPack) {
    if (pack.lowOnly && motionTierAllowed(getQuality().tier)) return; // bậc khác vẽ bằng gói nhiều khung
    const tries = this.monPackTries.get(pack.name) ?? 0;
    if (this.monPackAsking.has(pack.name) || tries >= 3 || this.textures.exists(pack.key)) return;
    this.monPackAsking.add(pack.name);
    this.monPackTries.set(pack.name, tries + 1);
    void packs()
      .ensure(pack.packId)
      .then((res) => {
        this.monPackAsking.delete(pack.name);
        if (!this.sys.isActive()) return;
        if (res === "loaded" || res === "cached") this.applyMonsterPack(pack);
      });
  }

  /** Gói đã sẵn sàng: nạp texture atlas, dựng lại hoạt ảnh các loài trong gói, đổi sprite đang sống sang khung riêng (hoạt ảnh phát lại ở lần cập nhật kế). */
  private applyMonsterPack(pack: MonsterAtlasPack) {
    const p = packs();
    const imageUrl = p.fileUrl(pack.packId, pack.image);
    const jsonUrl = p.fileUrl(pack.packId, pack.json);
    if (!imageUrl || !jsonUrl) return;
    loadMonsterAtlas(this, pack, imageUrl, jsonUrl, (ok) => {
      if (!ok || !this.sys.isActive()) return;
      // gói về MUỘN sau khi đã sang bản đồ không cần nó: gỡ ngay, không thì nằm lại tới lần đổi bản đồ sau
      if (this.releaseMonsterPacks([pack])) return;
      registerMonsterAnimations(this.anims, this.textures, pack);
      for (const e of this.monsters.values()) {
        const kind = e.monKind;
        if (!kind || packOfKind(kind) !== pack) continue;
        if (e.motion) continue; // đang vẽ bằng gói nhiều khung: đè khung cũ lên thì chế độ giảm chuyển động (khung không đổi nữa) kẹt ở hình cũ
        const frame = `mon-${kind}`;
        if (!this.textures.get(pack.key).has(frame)) continue;
        e.sprite.setTexture(pack.key, frame);
        this.resetMonTint(e); // hình riêng thay hình mượn: bỏ màu nhuộm
        e.monAnimState = undefined; // `updateMonsterAnim` phát lại hoạt ảnh (đã dựng lại từ khung riêng) ở lần cập nhật kế
      }
    });
  }

  /**
   * Gỡ atlas quái KHÔNG còn cần ở bản đồ hiện tại, cùng luật với gói nhiều khung (`releaseMotionPacks`): bộ nhớ hình tính theo BẢN ĐỒ, không cộng dồn mọi bản đồ đã đi qua. Gọi SAU `clearEntities`.
   * Gói còn cần (bản đồ khai, hoặc đang có quái thuộc gói, kể cả xác đang gục) được giữ. Trả số gói đã gỡ texture.
   */
  public releaseMonsterPacks(list: readonly MonsterAtlasPack[] = ALL_ATLAS_PACKS): number {
    let n = 0;
    for (const pack of motionPacksToRelease(list, this.map.def.id, this.liveMonsterKinds())) {
      this.monPackAsking.delete(pack.name);
      this.monPackTries.delete(pack.name); // quay lại thì được xin từ đầu
      packs().release(pack.packId);
      if (releaseMonsterAtlas(this, pack, ATLAS_KEY)) n++;
    }
    return n;
  }

  /**
   * Xin gói chuyển động quái nhiều khung (#2659 lát 2; luật như `wantMonsterPack`: mỗi gói một lần tại một lúc, tối đa 3 lần). Bậc đồ hoạ THẤP giữ đường cũ hoàn toàn: KHÔNG xin gì
   * (A chốt 24/12). Không chặn gì: thiếu gói thì quái dùng hoạt ảnh cũ.
   */
  private wantMotionPack(pack: MotionPack) {
    if (!motionTierAllowed(getQuality().tier)) return;
    if (this.textures.exists(pack.key)) {
      // texture của gói còn (nạp từ lần trước / cảnh đã khởi động lại giữa lúc nạp) mà loài chưa được cài: cài lại từ texture + bộ nhớ đệm, KHÔNG xin gói nữa
      if (!pack.kinds.some((k) => this.motionOf.has(k))) this.installLoadedMotionPack(pack);
      return;
    }
    const tries = this.motionTries.get(pack.name) ?? 0;
    if (this.motionAsking.has(pack.name) || tries >= 3) return;
    this.motionAsking.add(pack.name);
    this.motionTries.set(pack.name, tries + 1);
    void packs()
      .ensure(pack.packId)
      .then((res) => {
        this.motionAsking.delete(pack.name);
        if (!this.sys.isActive()) return;
        if (res === "loaded" || res === "cached") this.applyMotionPack(pack);
      });
  }

  /** Gói chuyển động sẵn sàng: nạp atlas + `mon-motion.json`, cài các loài ĐỦ khung và gắn bộ chọn động tác cho quái đang sống. */
  private applyMotionPack(pack: MotionPack) {
    const p = packs();
    const image = p.fileUrl(pack.packId, pack.image);
    const json = p.fileUrl(pack.packId, pack.json);
    const motion = p.fileUrl(pack.packId, pack.motionJson);
    if (!image || !json || !motion) return;
    loadMotionPack(this, pack, { image, json, motion }, (defs) =>
      this.installMotionDefs(pack, defs),
    );
  }

  /** Texture + bộ nhớ đệm của gói đã có sẵn: tính lại các loài dùng được (đường "đã nạp" của `loadMotionPack`, không cần URL) rồi cài. */
  private installLoadedMotionPack(pack: MotionPack) {
    loadMotionPack(this, pack, { image: "", json: "", motion: "" }, (defs) =>
      this.installMotionDefs(pack, defs),
    );
  }

  private installMotionDefs(pack: MotionPack, defs: Map<string, MonMotionDef> | null) {
    if (!defs || !this.sys.isActive()) return;
    // Gói về MUỘN sau khi đã sang bản đồ khác (qua cổng rồi quay lại, hoặc tải chậm): không còn cần thì gỡ ngay, không cài (A, #2744: bộ nhớ ca xấu nhất theo BẢN ĐỒ)
    if (this.motionPackReleasable(pack)) {
      this.releaseMotionPacks([pack]);
      return;
    }
    for (const [kind, def] of defs) this.installMotion(kind, def, pack.key);
  }

  /** Loài quái đang SỐNG hoặc đang GỤC trong cảnh (gói của chúng còn cần dù bản đồ hiện tại không khai: trùm thế giới từ bản đồ khác tới). */
  private liveMonsterKinds(): Set<string> {
    const kinds = new Set<string>();
    for (const e of this.monsters.values()) if (e.monKind) kinds.add(e.monKind);
    for (const e of this.dying) if (e.monKind) kinds.add(e.monKind); // xác đang gục còn vẽ bằng texture của gói: chưa gỡ được
    return kinds;
  }

  private motionPackReleasable(pack: MotionPack): boolean {
    return motionPacksToRelease([pack], this.map.def.id, this.liveMonsterKinds()).length > 0;
  }

  /**
   * Gỡ gói chuyển động KHÔNG còn cần ở bản đồ hiện tại (A chốt #2744, `docs/BAO_CAO_BO_NHO_QUAI_NHIEU_KHUNG.md`): texture, manifest trong bộ nhớ đệm JSON, `motionOf` của các loài trong gói, và về `idle`
   * ở bộ quản lý gói (vào lại bản đồ cần nó thì tải lại từ bộ nhớ đệm trình duyệt). Gọi SAU `clearEntities` (quái bản đồ cũ đã huỷ sprite, không còn ai dùng texture); `packs` mặc định mọi gói đã khai
   * (kịch bản kiểm đưa danh sách giả vào qua `list`). Gói còn cần (bản đồ hiện tại khai, hoặc đang có quái thuộc gói) được giữ.
   */
  public releaseMotionPacks(list: readonly MotionPack[] = MOTION.all()) {
    const live = this.liveMonsterKinds();
    for (const pack of motionPacksToRelease(list, this.map.def.id, live)) {
      for (const kind of pack.kinds) {
        if (this.motionOf.get(kind)?.key === pack.key) this.motionOf.delete(kind);
      }
      this.motionAsking.delete(pack.name);
      this.motionTries.delete(pack.name);
      packs().release(pack.packId);
      releaseMotionTextures(this, pack);
    }
  }

  /** Cài manifest + texture của một loài và gắn cho quái đang sống cùng loài (cũng là đường cho kịch bản kiểm: `window.__scene.installMotion`). */
  public installMotion(kind: string, def: MonMotionDef, key: string) {
    if (!this.textures.exists(key)) return;
    this.motionOf.set(kind, { def, key });
    for (const [id, e] of this.monsters) if (e.monKind === kind) this.attachMotion(e, id);
  }

  /** Quái `e` có manifest + texture chuyển động thì chuyển sang đường nhiều khung (dừng hoạt ảnh Phaser cũ, đặt khung đứng). Không có thì giữ đường cũ. */
  private attachMotion(e: Entity, id: string) {
    const kind = e.monKind;
    if (!kind || e.motion) return;
    // bậc Thấp giữ đường cũ HOÀN TOÀN, kể cả quái sinh SAU khi hạ bậc lúc gói đã cài (A2)
    if (!motionTierAllowed(getQuality().tier)) return;
    const m = this.motionOf.get(kind);
    if (!m) return;
    e.motion = new MonMotionTracker(m.def, 1, motionSeedOf(id), this.time.now);
    e.sprite.anims.stop();
    this.resetMonTint(e); // hình riêng thay hình mượn: bỏ màu nhuộm
    this.setMotionFrame(e, monFrameName(kind, "idle", 0));
    const { height, frame } = e.sprite; // khung atlas đã cắt viền trống: `frame.y` = phần trống phía trên
    this.setHeadR(e, monsterHeadR(height / 2 - frame.y, MONSTER_BY_ID[kind].radius));
  }

  /** Đổi mốc trên đầu: tên dời theo, thanh máu và hàng chấm vẽ lại ở khung kế. */
  private setHeadR(e: Entity, r?: number) {
    e.headR = r;
    e.label?.setY(-(r ?? MONSTER_BY_ID[e.monKind!].radius) - 22);
    e.lastBarKey = undefined;
    e.lastFx = -1; // khác mọi khoá: hết trạng thái đúng lúc này vẫn được xoá
  }

  /** Quái `e` về đường cũ (hạ xuống bậc Thấp giữa chừng): bỏ bộ chọn động tác, trả khung / hoạt ảnh của atlas như hôm nay. */
  private detachMotion(e: Entity) {
    if (!e.motion) return;
    e.motion = undefined;
    e.motionFrame = undefined;
    e.monAnimState = undefined; // `updateMonsterAnim` phát lại hoạt ảnh cũ ở lần cập nhật kế
    const kind = e.monKind;
    if (kind) {
      const frame = `mon-${kind}`;
      e.sprite.setTexture(monAtlasKey(this.textures, ATLAS_KEY, kind, frame), frame);
    }
    this.resetMonTint(e); // sau khi đổi texture: về hình mượn thì nhuộm lại
    this.setHeadR(e);
  }

  /** Bậc đồ hoạ đổi: xuống Thấp thì mọi quái nhiều khung về đường cũ; lên lại thì quái đang sống có manifest đi đường mới. */
  private syncMotionTier() {
    const allowed = motionTierAllowed(getQuality().tier);
    for (const [id, e] of this.monsters) {
      if (allowed) this.attachMotion(e, id);
      else this.detachMotion(e);
    }
    if (allowed) return;
    // vừa xuống Thấp: gói khung tĩnh chưa được xin lúc vào bản đồ (loài sinh ra sau tự xin lúc hiện)
    for (const kind of this.liveMonsterKinds()) {
      const pack = packOfKind(kind);
      if (pack) this.wantMonsterPack(pack);
    }
  }

  private setMotionFrame(e: Entity, frame: string) {
    const key = e.monKind ? this.motionOf.get(e.monKind)?.key : undefined;
    if (!key || e.motionFrame === frame) return;
    e.motionFrame = frame;
    e.sprite.setTexture(key, frame);
  }

  /** Vẽ khung của quái nhiều khung cho khung hình này. Giảm chuyển động: đứng yên ở khung đứng đầu (không thở, không đi, không động tác riêng), như hôm nay. */
  private updateMotionFrame(e: Entity, now: number, x: number, y: number) {
    if (!e.motion || !e.monKind) return;
    if (animReducedMotion()) {
      this.setMotionFrame(e, monFrameName(e.monKind, "idle", 0));
      return;
    }
    const f = e.motion.step(now, x, y);
    this.setMotionFrame(e, monFrameName(e.monKind, f.action, f.index));
  }

  /**
   * Xin các gói thân người chơi Xianxia (`atlas:than_xianxia` luôn; `atlas:than_xianxia_nam` chỉ khi cờ `?than_nam` bật). Không chặn gì: thiếu gói thì người chơi giữ dáng chibi (`playerLook` lùi về).
   * Mỗi gói một lần xin tại một thời điểm; lỗi thì lần đổi bản đồ sau xin lại (tối đa 3 lần mỗi gói). Đã có texture thì thôi.
   */
  private wantBodyPack() {
    this.wantPacks(bodyPacksWanted(this.thanNamOn));
  }

  /** Xin một danh sách gói thân / áo (cùng luật: mỗi gói một lần tại một lúc, tối đa 3 lần, đã có texture thì thôi). */
  private wantPacks(list: readonly BodyPack[]) {
    for (const pack of list) {
      const tries = this.bodyPackTries.get(pack.name) ?? 0;
      if (this.bodyPackAsking.has(pack.name) || tries >= 3 || this.textures.exists(pack.key))
        continue;
      this.bodyPackAsking.add(pack.name);
      this.bodyPackTries.set(pack.name, tries + 1);
      void packs()
        .ensure(pack.packId)
        .then((res) => {
          this.bodyPackAsking.delete(pack.name);
          if (!this.sys.isActive()) return;
          if (res === "loaded" || res === "cached") this.applyBodyPack(pack);
        });
    }
  }

  /** Gói đã sẵn sàng: nạp texture atlas, dựng hoạt ảnh các bộ trong gói, rồi làm mới ngoại hình MỌI người chơi đang có mặt (người đã vào trước khi gói về đổi từ chibi sang thân mới). */
  private applyBodyPack(pack: BodyPack) {
    const p = packs();
    const imageUrl = p.fileUrl(pack.packId, pack.image);
    const jsonUrl = p.fileUrl(pack.packId, pack.json);
    if (!imageUrl || !jsonUrl) return;
    loadBodyAtlas(this, pack, imageUrl, jsonUrl, (ok) => {
      if (!ok || !this.sys.isActive()) return;
      registerBodyAnimations(this.anims, this.textures, pack);
      for (const e of this.players.values()) e.lastEquipKey = undefined; // `applyPlayerEquip` chọn lại ngoại hình ở lần cập nhật kế
    });
  }

  /** Lúc rảnh sau khi vào một bản đồ: tải trước gói `icons` và gói các bản đồ kề (chỉ khi mạng 4g, không tiết kiệm dữ liệu; `packs.ts`). */
  private prefetchPacks() {
    const p = packs();
    p.prefetch("icons");
    p.prefetchNeighbors(neighborMapIds(this.map.portals, this.map.def.id));
  }

  // ---------------- Mạng & Tự nối lại (#117) ----------------

  /** Chặn / mở điều khiển khi không có phòng. `traveling`: đang qua cổng (có màn chuyển cảnh riêng) nên không hiện banner mất kết nối. */
  public setReconnecting(reconnecting: boolean, traveling = false) {
    this.isReconnecting = reconnecting;
    if (reconnecting) {
      ui.closeTravelConfirm();
      ui.closeWaypointMenu();
      ui.closeActConfirm(false);
      this.moving = false;
      this.duelKoUntil = 0;
      this.dungeonFallUntil = 0;
      ui.death(null);
      ui.hideDuelHud();
      if (traveling) ui.holdControls();
      else ui.showReconnectNotice("Mất kết nối, đang nối lại...");
    } else {
      ui.hideReconnectNotice();
    }
  }

  public changeMap(room: Room, newMap: GameMap) {
    this.duelKoUntil = 0;
    this.dungeonFallUntil = 0;
    ui.death(null);
    ui.hideDuelHud();
    // Gói của bản đồ vừa rời không còn cần: giải phóng (nơi giữ texture của gói đó xoá theo `onRelease`); quay lại thì nạp lại từ bộ nhớ đệm
    // (vào / ra đấu trường là CÙNG gói với vùng gốc: giữ nguyên, không tải lại)
    const samePack = mapPackId(this.map.def.id) === mapPackId(newMap.def.id);
    if (!samePack) packs().release(mapPackId(this.map.def.id));
    this.dropMapVisual(samePack);
    // vào / ra đấu trường không qua cổng; đầu thai có cảnh riêng
    if (!samePack && !this.momentQueue.has("rebirth"))
      this.momentQueue.push("portalOut", this.time.now);
    this.map = newMap;
    // Qua cổng KHÔNG tạo lại scene: dựng lại sơ đồ nối (nút "đang đứng", ẩn trong bí cảnh) và đưa bản đồ lớn về xem bản đồ mình đứng.
    // `mapWasOpen = false` để nếu bản đồ lớn đang mở thì khung hình sau đặt lại camera / tiêu đề theo bản đồ mới.
    this.mapViewId = null;
    this.mapWasOpen = false;
    this.buildMapGraphNav();
    this.buildMapVisuals();
    ui.setCurrentMapId(newMap.def.id);
    this.refreshPrivateTileset();
    this.refreshPrivateNpcs();
    this.refreshMapVisual();
    this.refreshMapProps();
    this.startKhuDanCu();
    this.startTru();
    this.attachRoom(room);
    this.monFx.release(); // sau `clearEntities` như dòng dưới; quái của bản đồ mới tự xin lại
    this.bossMoments?.clear(true);
    this.startBossMoments();
    this.releaseMonsterPacks();
    this.releaseMotionPacks(); // sau `clearEntities` (trong `attachRoom`): gỡ gói chuyển động của bản đồ cũ, giữ gói bản đồ mới cần
    this.syncAudioZone();
    this.prefetchPacks();
    for (const pack of packsOfMap(newMap.def.id)) this.wantMonsterPack(pack);
    for (const pack of MOTION.packsOfMap(newMap.def.id)) this.wantMotionPack(pack);
    this.wantBodyPack();
  }

  public attachRoom(room: Room) {
    this.room = room;
    this.clearEntities();
    this.momentsFrom = this.time.now;
    // hasMe = false: lấy lại vị trí từ state của Room mới ở lần reconcile đầu
    this.hasMe = false;
    this.pending.length = 0;
    this.corrX = 0;
    this.corrY = 0;
    this.snapMe = false;
    this.stopBurst.reset();
    // Trạng thái của Room cũ không còn đúng (qua cổng = phòng mới; nối lại = server gửi lại danh sách ngay sau đó): xoá để không đoán trước theo hệ số cũ
    this.status.clear();
    this.statusBadges.render([]);
    this.recoveryHint.clear();
    this.skills.clear();
    this.nextSkillBarAt = 0;
    // Giữ seq tăng liên tục, không đặt lại 0: sau khi nối lại state.lastSeq vẫn là giá trị cũ
    // cho tới khi server xử lý input đầu tiên, reconcile() lọc pending bằng seq > lastSeq
    // nên seq bắt đầu lại từ 1 sẽ bị coi là đã xác nhận và nhân vật giật lùi.
    this.moving = false;
    this.setupNetwork(false);
  }

  /** Ghi nhận xác quái đang chơi hoạt ảnh gục (đã ra khỏi `monsters`): `root` còn sống tới khi tween xong, hoặc tới khi `reapDying` huỷ. */
  private trackDying(e: Entity, tweens: Phaser.Tweens.Tween[]) {
    e.dyingTweens = tweens;
    this.dying.add(e);
  }

  private endDying(e: Entity) {
    this.dying.delete(e);
    e.dyingTweens = undefined;
    e.root.destroy();
  }

  /**
   * Huỷ mọi xác đang gục: DỪNG tween (cả bộ đếm `addCounter` không nhắm vào `root`, nên `killTweensOf(root)` không bắt được) rồi `destroy()` (A, review #2757). Gọi ở `clearEntities`, tức TRƯỚC
   * `releaseMotionPacks` khi qua cổng: gỡ texture trong lúc sprite xác còn vẽ ném `Cannot read properties of null (reading 'glTexture')` và đứng hẳn vòng lặp game.
   */
  private reapDying() {
    for (const e of this.dying) {
      for (const t of e.dyingTweens ?? []) t.remove();
      e.dyingTweens = undefined;
      e.root.destroy();
    }
    this.dying.clear();
  }

  private clearEntities() {
    this.reapDying();
    for (const [, e] of this.players) {
      this.trLayer.release(e.root);
      e.root.destroy();
    }
    this.players.clear();
    this.fxShown.clear(); // cùng lý do với đường gỡ người chơi ở `syncPlayers`
    this.linhThuCanh.clear();

    for (const [, e] of this.monsters) {
      this.trLayer.release(e.root);
      e.root.destroy();
    }
    this.monsters.clear();
    this.bossFx.clear();
    this.bossNear = false;
    this.bossBar.update(null);
    this.recentHit.clear();
    this.setLockedTarget(null);

    for (const [, le] of this.loots) {
      le.root.destroy();
    }
    this.loots.clear();

    for (const it of this.activeSlashes) {
      it.g.setVisible(false);
      this.slashPool.push(it.g);
    }
    this.activeSlashes.length = 0;
    this.playerMoments?.clear();
    this.bossMoments?.clear();
    this.monFx.clear();
    this.telegraphs.clear();
    this.pbolts.clear();
    this.windups.clear();
    this.persists.clear();
    this.hu.clear();
    this.ctLayer.clear();

    for (const it of this.activeSwords) {
      it.img.setVisible(false);
      this.swordPool.push(it.img);
    }
    this.activeSwords.length = 0;

    this.fx.clear();
    this.lootFxFrom = this.time.now + 1500;
    this.portalFxAt.clear();

    this.nearestLootId = null;
    this.closestNpcId = null;
    ui.talkPrompt(null);
    ui.pickupPrompt(null);
    this.nearWaypoint = null; // phòng mới có thể không có điểm nào: `syncWaypoint` sẽ không tự tắt nút cũ
    ui.waypointPrompt(null);
    ui.closeTravelConfirm();
    ui.closeActConfirm(false);
  }

  /** Nhận danh sách trạng thái của chính mình (server gửi khi thêm / mất / làm mới, vơi khiên, nối lại). Công khai để script kiểm giả lập (`?debug`) bơm tin. */
  public onStatus(m: StatusMsg) {
    const now = performance.now();
    const before = new Set(this.status.active(now).map((e) => e[0]));
    this.status.set(m?.list, now);
    // Dùng đan / phù thành công: máy chủ không gửi toast riêng, chip chế phẩm mới hiện ngay sau lần bấm Dùng thì báo tác dụng + thời gian (#514)
    const okText = useSuccessText(before, this.status.active(now), this.lastUseAt, now);
    if (okText !== null) {
      this.lastUseAt = null;
      ui.toast({ text: okText, tone: "good" });
    }
    // tiếng khi dính trạng thái MỚI (một tiếng cho mỗi tin, ưu tiên loại có hại; làm mới trạng thái đã có thì im)
    let pick: { kind: string; harmful: boolean } | null = null;
    for (const e of this.status.active(now)) {
      if (before.has(e[0])) continue;
      const st = statusOf(e[0]);
      if (!st) continue;
      if (!pick || (st.harmful && !pick.harmful)) pick = { kind: st.kind, harmful: st.harmful };
    }
    if (pick) sound.status(pick.kind, pick.harmful);
  }

  /** Nhận sổ chiêu + hồi chiêu của chính mình (server gửi khi đổi và định kỳ). Công khai để script kiểm giả lập (`?debug`) bơm tin. */
  public onSkills(m: SkillsMsg) {
    this.skills.set(m, performance.now());
    this.nextSkillBarAt = 0; // vẽ lại ngay khung hình sau
    this.refreshSkillsPanel();
    this.askNewSkill();
  }

  /** Vừa học chiêu mà hết ô trống: hỏi gắn vào ô nào (#3884). Đang đánh thì đợi đánh xong; học nhiều quyển liền thì hỏi lần lượt. */
  private askNewSkill() {
    if (this.askingSlot || !this.skills.hasFresh) return;
    this.askingSlot = true;
    const again = () => {
      this.askingSlot = false;
      this.askNewSkill();
    };
    // `isInCombat`, không phải `isFighting`: khoá mục tiêu đứng yên thì không được đợi mãi
    if (this.isInCombat()) {
      window.setTimeout(again, 1000);
      return;
    }
    const me = this.me();
    const def = this.skills.takeUnslotted();
    const open = BAR_SLOTS.filter((n) => me && slotOpen(n, me.realm));
    if (!def || !open.length) {
      this.askingSlot = false;
      return;
    }
    import("../gan-o").then(
      (m) =>
        m.askSlot(
          def.name,
          open.map((slot) => {
            const d = skillOf(this.skills.skillAt(slot));
            return {
              slot,
              name: d?.name ?? "",
              paint: (icon: HTMLElement) => d && this.paintSkillIcon(icon, d),
            };
          }),
          () => this.isInCombat(),
          (slot) => {
            if (slot !== null && !this.isReconnecting)
              this.room.send(SKILL_MSG.slot, slotMessage(slot as SkillSlot, def.id));
            again();
          },
        ),
      again, // tải chunk lỗi: bỏ câu hỏi này, người chơi vẫn gắn được ở bảng Công pháp
    );
  }

  private paintSkillIcon(icon: HTMLElement, d: SkillDef) {
    icon.classList.add("skico");
    icon.innerHTML = skillIconSvg(d);
    icon.style.setProperty("--si-c", elementColor(d.element));
  }

  /** Dựng lại mô hình bảng Công pháp từ sổ chiêu + cảnh giới hiện tại (khi nhận `skills`, khi mở bảng, khi cảnh giới / linh lực tối đa đổi lúc đang mở). */
  /**
   * Gắn khung xem trước chiêu: nhân vật ĐANG MẶC ra chiêu vào một con quái, lặp lại. Số bay lên = công của người chơi x hệ số chiêu x hệ số tầng (chưa trừ phòng thủ quái, như số nhảy trong trận khi quái không có giáp);
   * chiêu không gây sát thương (`mult` = 0) thì không hiện số.
   */
  private mountSkillPreview(host: HTMLElement, skillId: string, level: number) {
    const me = this.me();
    if (!me) return undefined;
    const def = skillOf(skillId);
    const damage = def
      ? Math.round(statsFor(me.realm, me.tier, me).atk * def.mult * skillDamageMult(level))
      : 0;
    return import("../xem-truoc-chieu").then((m) =>
      m.mountSkillPreview(host, {
        skillId,
        // `me.look` là CHUỖI công khai (`encodeLook`); khung cần `Look` đã đưa về giá trị vẽ được, như mọi nơi vẽ người
        look: {
          look: displayLook(me.look, me.gender),
          gender: me.gender,
          robe: me.robe,
          weapon: me.weapon,
        },
        damage,
        reducedMotion: getQuality().reducedMotion,
      }),
    );
  }

  private refreshSkillsPanel() {
    const me = this.me();
    if (!me) return;
    ui.setSkillsModel(buildSkillsPanel(this.skills, me));
    this.skillsPanelKey = `${me.realm}|${me.tier}|${me.maxMp}`;
  }

  /** Vẽ bốn ô chiêu (~16 lần/giây; `SkillBarDom` chỉ ghi DOM khi dấu hiệu của ô đổi). */
  private updateSkillBar(me: { realm: number; tier: number; mp: number; maxMp: number }) {
    const now = performance.now();
    if (now < this.nextSkillBarAt) return;
    this.nextSkillBarAt = now + 60;
    if (ui.isSkillsModalOpen() && this.skillsPanelKey !== `${me.realm}|${me.tier}|${me.maxMp}`)
      this.refreshSkillsPanel();
    this.recoveryHint.render(now);
    const stunned = this.status.stunned(now);
    // Huy hiệu trạng thái: danh sách rỗng thì `render([])` chỉ so một chuỗi rỗng (không đụng DOM)
    const activeStatuses = this.status.active(now);
    this.statusBadges.render(badgeViews(activeStatuses));
    ui.setActiveStatuses(activeStatuses.map((e) => e[0])); // nút Dùng của đan / phù gắn trạng thái mờ khi còn hiệu lực (#514)
    // hiệu lực chế phẩm hết hạn trong lúc hộp hỏi qua cổng đang mở: lời "sẽ mất ..." không còn đúng, đóng hộp
    if (ui.isTravelConfirmOpen() && craftBuffNames(activeStatuses).length === 0)
      ui.closeTravelConfirm();
    let filled = 0;
    for (const slot of BAR_SLOTS) {
      const v = slotView(slot, this.skills, me, stunned, now);
      if (v.def) {
        filled++;
        this.hu.prefetch(v.def.id, v.def.shape); // tải sẵn tờ HU của chiêu trên thanh (mỗi chiêu một lần)
      }
      this.skillBar.render(v, this.slotKeys[slot]);
    }
    this.skillBar.renderGroup(filled);
  }

  /** Nhãn phím của L U I O theo bảng phím hiện tại (đổi phím thì vẽ lại ô). */
  private syncSlotKeys() {
    const map = getKeymap();
    for (const slot of BAR_SLOTS)
      this.slotKeys[slot] = keyLabels(map, `skill.slot${slot}` as ActionId);
    this.skillBar.invalidate();
    this.nextSkillBarAt = 0;
  }

  /**
   * Góc từ nhân vật tới con trỏ chuột (rad); `null` khi KHÔNG có chuột hợp lệ (mục 29): chưa có chuột, chuột rời cửa sổ, chạm / bút, hoặc phần tử dưới con trỏ KHÔNG
   * phải canvas màn chơi (bản đồ nhỏ, bản đồ lớn, thẻ nhân vật, thanh menu, thanh chiêu, Tổ đội, Nhiệm vụ, Chat, bảng đang mở). Kiểm LÚC GỌI theo toạ độ con trỏ lần cuối.
   */
  private cursorAngle(): number | null {
    const c = this.cursorPos;
    if (!c) return null;
    if (!cursorOnScene(document.elementFromPoint(c.x, c.y), this.game.canvas)) return null;
    const p = this.input.activePointer;
    if (p.wasTouch) return null;
    const w = p.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
    return Math.atan2(w.y - this.predY, w.x - this.predX);
  }

  /** Hướng đánh của chiêu theo hình (`aimMode`, A xác nhận ở #536; thứ tự ưu tiên theo mục 29, `aim-order.ts`). */
  private skillAngle(def: SkillDef): number {
    const range = (def.reach ?? 0) + def.range;
    switch (aimMode(def.shape)) {
      case "move":
        // phím hướng -> con trỏ hợp lệ -> mục tiêu ĐÃ KHOÁ (không tự lao vào quái gần nhất) -> hướng nhìn
        return this.pickAim("move", range, true);
      case "facing":
        // vòng nổ / hộ thể: quay mặt theo cùng thứ tự với chiêu có hướng trước khi tung
        return this.pickAim("facing", range);
      case "target":
        return this.pickAim("target", range);
    }
  }

  /** Bấm ô chiêu (phím L U I O hoặc chạm): chỉ gửi `cast` khi ô SẴN SÀNG; ca chắc chắn bị từ chối thì báo lý do tại chỗ, không gửi. */
  private castSlot(slot: SkillSlot) {
    if (this.isReconnecting || ui.isLimboOpen()) return;
    const me = this.me();
    if (!me || me.dead || this.airBlocked()) return;
    const now = performance.now();
    const v = slotView(slot, this.skills, me, this.status.stunned(now), now);
    if (!v.canCast || !v.def) {
      const text = blockedToast(v);
      if (text) ui.toast({ text, tone: v.kind === "noMp" ? "bad" : "info" });
      refuseButton(document.getElementById(`sk-slot${slot}`), getDisplay().touch);
      return;
    }
    // bàn phím không chuột: tự khoá quái gần nhất như Kiếm khí (vòng đánh dấu hiện ra)
    if (this.cursorAngle() === null && aimMode(v.def.shape) === "target") this.autoLockNearest();
    const angle = this.skillAngle(v.def);
    this.facing = angle;
    const msg: CastMsg = { slot, angle };
    this.room.send(SKILL_MSG.cast, msg);
    noteSkillUsed(v.def.id);
  }

  /** Đang đánh: vừa ra đòn / trúng đòn, hoặc đang khoá mục tiêu. */
  private isFighting(): boolean {
    return this.isInCombat() || this.lockedTargetId !== null;
  }

  /** Chạm ô chiêu = tung; giữ = đổi sang chiêu đã học chưa gắn, dùng gần nhất trước (#3884). Máy chủ quyết việc gắn như ở bảng Công pháp. */
  private setupSlotHold(slot: SkillSlot) {
    bindHoldSlot(document.getElementById(`sk-slot${slot}`)!, {
      fire: () => this.runAction(`skill.slot${slot}`),
      fireOnPress: () => this.isFighting(),
      choices: () => {
        const me = this.me();
        if (!me || !slotOpen(slot, me.realm)) return [];
        const worn = this.skills.equipped();
        const defs = this.skills
          .learnedList()
          .map((x) => x.def)
          .filter((d) => !worn.includes(d) && skillReqMet(d, me.realm, me.tier));
        const ids = recentFirst(
          readRecentSkills(),
          defs.map((d) => d.id),
        );
        return ids.map((id) => {
          const d = defs.find((x) => x.id === id)!;
          return {
            id,
            name: d.name,
            paint: (icon: HTMLElement) => this.paintSkillIcon(icon, d),
          };
        });
      },
      pick: (id) => {
        if (!this.isReconnecting) this.room.send(SKILL_MSG.slot, slotMessage(slot, id));
      },
      onEmpty: () => ui.toast({ text: "Chưa có chiêu nào khác để đổi vào ô này.", tone: "info" }),
    });
  }

  private onLimbo(m: LimboMsg) {
    ui.setKiep(m.soul.kiep);
    ui.resetFinalChoice(); // gục: nhiệm vụ cuối chương 10 đã xoá theo kiếp, không còn được chọn
    ui.showLimbo(m, {
      onBuy: (id: string) => {
        const msg: SoulBuyMsg = { id };
        this.room.send("soulBuy", msg);
      },
      onRebirth: (choice: RebirthChoice) => {
        // `engrave` vắng = giữ nguyên chiêu đã khắc (client chỉ gửi khi người chơi đổi tập chiêu khắc, `engrave.ts`)
        const msg: RebirthMsg = { origin: choice.origin, keep: choice.keep };
        if (choice.engrave !== undefined) msg.engrave = choice.engrave;
        this.room.send("rebirth", msg);
      },
    });
  }

  private setupNetwork(isInitial = true) {
    this.room.onStateChange(() => this.reconcile());
    // Phòng đã vào TỪ TRƯỚC khi gắn vào cảnh (qua cổng: đợi gói bản đồ tới 8 s sau khi vào phòng, main.ts `travelTo`): lần đồng bộ state đầu đã xảy ra rồi
    // và nơi đứng yên (không patch) sẽ không có lần nào nữa, nên `predX` / `predY` kẹt ở toạ độ bản đồ CŨ (camera nhìn sai chỗ, đường đi tính sai).
    // Đối chiếu ngay một lần; chưa có state / chưa có mình thì `reconcile` tự bỏ qua.
    // CẢ LẦN VÀO ĐẦU (không chỉ qua cổng): vào phòng thật rồi mới dựng cảnh (tải gói / phông / cảnh mất vài trăm ms) thì lần đồng bộ state đầu đã xảy ra TRƯỚC `onStateChange` ở trên. Phòng có quái /
    // người khác thì patch tới liên tục nên tự lành, nhưng BẢN ĐỒ TRỐNG (Lang Hoang, Uy Vân Kinh chưa quái; không ai khác) đứng yên không có patch nào: `hasMe` = false, `predX` / `predY` = (0, 0),
    // camera nhìn góc trên-trái bản đồ (núi viền) thay vì chỗ người chơi đứng tới khi cử động (đo 26/11 ở Lang Hoang: me() = (2080, 3344), pred = (0, 0), camera (-71, -40) sau 3 s). Phòng GIẢ
    // (`MOCK_SESSION_ID`) giữ nguyên: mock chỉ đồng bộ khi `?map=` (xem `mock-map.ts` `mockSyncsState`) để ảnh / số đo của các kịch bản cũ không đổi.
    if (!isInitial || this.room.sessionId !== MOCK_SESSION_ID) this.reconcile();
    // Ghi lại handler theo loại để phát lại các tin server gửi ngay lúc vào phòng (xem early-messages.ts)
    const handlers: Record<string, (msg: any) => void> = {};
    this.waypointIds = [];
    const reg = (type: string, fn: (msg: any) => void) => {
      handlers[type] = fn;
      this.room.onMessage(type, fn);
    };
    reg("fx", (m: FxMsg) => this.onFx(m));
    reg("dmg", (m: DmgMsg) => this.onDmg(m));
    reg(NET_MSG.shield, (m: unknown) => this.onNetShield(m));
    reg("chat", (m: ChatOut) => ui.chat(m));
    reg("toast", (m: ToastMsg) => ui.toast(m));
    reg("recovery", (m: unknown) => this.recoveryHint.set(m, performance.now()));
    reg(WAYPOINT_MSG.list, (m: WaypointListMsg) => (this.waypointIds = m.ids));
    reg("inv", (m: InvMsg) => {
      ui.onInv(m);
      this.linhThu.onInv(m.slots);
      if (!m.gained?.length || this.time.now - this.pickedAt > PICKUP_WINDOW_MS) return;
      const id = pickupMoment(m.gained);
      if (id) this.playPlayerMoment(id, this.sid);
    });
    reg("quests", (m: QuestsMsg) => {
      ui.onQuests(m);
      if (!m.active.some((a) => a.id === this.questAsked)) return;
      this.questAsked = null;
      this.momentQueue.push("questTake", this.time.now);
    });
    reg("questReward", (m: unknown) => {
      if (ui.onQuestReward(m))
        this.momentQueue.push("questDone", this.time.now, QUEST_DONE_DELAY_MS);
    });
    reg("dialog", (m: DialogMsg) => ui.onDialog(m));
    reg("party", (m: PartyMsg) => ui.onParty(m));
    reg("partyInvited", (m: PartyInvitedMsg) => ui.onPartyInvited(m));
    reg("wallet", (m: WalletMsg) => ui.onWallet(m));
    reg(SKILL_MSG.status, (m: StatusMsg) => this.onStatus(m));
    reg(SKILL_MSG.skills, (m: SkillsMsg) => this.onSkills(m));
    reg("limbo", (m: LimboMsg) => this.onLimbo(m));
    reg("soul", (m: SoulMsg) => {
      ui.updateSoul(m);
      ui.setKiep(m.kiep);
    });
    // Thọ nguyên (#3350 lát 3): tin riêng `{age, max, stage}` gửi chủ (lát 2, `#3349`); tên tin `"life"` là hợp đồng — máy chủ gửi đúng tên này.
    reg("life", (m: unknown) => ui.onLife(m));
    reg(THAN_THUC_MSG, (m: unknown) => ui.onThanThuc(m));
    reg("reborn", (m: RebornMsg) => {
      ui.showReborn(m.kiep);
      this.momentQueue.push("rebirth", this.time.now);
    });
    // Ba lựa chọn cuối của truyện (#1703 lát 10-E): `ui` tự làm sạch, tự mở hộp đúng MỘT lần mỗi phiên trang (qua cổng máy chủ gửi lại tin này)
    reg(FINAL_CHOICE_MSG.state, (m: unknown) => ui.onFinalChoiceState(m));
    reg(DUNGEON_MSG.invite, (m: DungeonInviteMsg) => ui.onDungeonInvite(m));
    reg(DUNGEON_MSG.state, (m: DungeonStateMsg) => ui.onDungeonState(m));
    reg(DUNGEON_MSG.end, (m: DungeonEndMsg) => ui.onDungeonEnd(m));
    // Vô Nhai Uyên (T5, #2056): `towerState` mỗi giây; `ui.onTowerState` tự làm sạch (tin sai kiểu bị bỏ, giữ bản trước)
    reg(TOWER_MSG.state, (m: unknown) => ui.onTowerState(m));
    // Tủ đồ ngoại trang (#2000 lát 3b): id đang sở hữu, gửi riêng cho chủ; `ui.onWardrobe` nhớ bản thô (làm sạch ở `readWardrobe`, panel nạp lười)
    reg(LOOK_MSG.wardrobe, (m: unknown) => ui.onWardrobe(m));
    reg(DUNGEON_MSG.fallen, (m: DungeonFallenMsg) => {
      const exitMs = Math.max(
        1000,
        Number.isFinite(m.exitInMs) ? m.exitInMs : DUNGEON_FALL_EXIT_MS,
      );
      this.dungeonFallUntil = this.time.now + exitMs;
      ui.onDungeonFallen(m);
    });
    reg(DUEL_MSG.invited, (m: DuelInvitedMsg) => ui.onDuelInvited(m));
    reg(DUEL_MSG.state, (m: DuelStateMsg) => ui.onDuelState(m));
    reg(DUEL_MSG.end, (m: DuelEndMsg) => {
      if (m.result === "lost" && m.reason === "ko") {
        this.duelKoUntil = this.time.now + DUEL_KO_MS + 400;
      }
      ui.onDuelEnd(m);
    });
    reg(SECT_MSG.snapshot, (m: SectMsg) => ui.onSect(m));
    reg(SECT_MSG.vault, (m: SectVaultMsg) => ui.onSectVault(m));
    reg(SECT_MSG.hall, (m: SectHallMsg) => ui.onSectHall(m));
    // Bảng Xã hội (M9.6): máy chủ trả bảng xếp hạng cho người hỏi; `setBoards` tự làm sạch (tin sai kiểu bị bỏ)
    reg(SOCIAL_MSG.boards, (m: unknown) => ui.setBoards(m));
    // Trùm thế giới (M9.7): thông báo trước / xuất hiện / kết thúc (mọi phòng) + cập nhật máu / đóng góp (phòng đích); `setWorldBoss` tự làm sạch + tôn trọng cờ ?social=1
    reg(SOCIAL_MSG.worldBoss, (m: unknown) => ui.setWorldBoss(m));
    // Gặp chặn đường (mục 52, CD7): hộp thoại + kết cục; gửi lại cùng `id` sau nối lại là bản CẬP NHẬT (`ui.onAmbushOffer` tự phân biệt)
    this.kyNgoBox.hide(); // phòng mới: hộp của phòng cũ không còn hiệu lực (nối lại thì máy chủ gửi lại)
    reg(KY_NGO_MSG.offer, (m: unknown) => this.kyNgoBox.on(m));
    // Bảng GM (mục 141): phòng mới thì gỡ bảng cũ; máy chủ gửi lại `gmState` lúc vào phòng nếu phiên này là GM
    this.gmPanel?.reset();
    this.gmLatest = {};
    reg(GM_MSG.state, (m: unknown) => this.onGm("state", m));
    reg(GM_MSG.result, (m: unknown) => this.onGm("result", m));
    // Động phủ (mục 121 B3): hỏi một lần khi vào phòng; cờ tắt thì máy chủ im lặng, nút không hiện
    this.dongPhu.reset();
    reg(DONG_PHU_MSG, (m: unknown) => this.dongPhu.on(m));
    this.room.send(DONG_PHU_MSG, { op: "state" });
    // Ngự kiếm: hỏi mỗi lần vào phòng; cờ tắt thì máy chủ im lặng, nút không hiện
    this.flight.reset();
    reg(FLY_MSG, (m: unknown) => {
      this.flight.onNotice(m, performance.now());
      const kind = parseFlyNotice(m)?.kind;
      const e = this.players.get(this.sid);
      if (e && kind === "takeoff" && !getQuality().reducedMotion) {
        e.flyAnim = newTakeoff(this.time.now);
        this.flySwords?.want(this.time.now);
      } else if (e && kind === "cancel") e.flyAnim = undefined;
    });
    this.room.send(FLY_MSG, { ask: true });
    // Linh thú (mục 121 B4): cũng hỏi một lần; cờ `LINH_THU` tắt thì nút không hiện
    setTranLive(false);
    this.tranChip.hide(); // phòng mới: chip của phòng cũ không còn hiệu lực (sổ trận do `tranZones` của M dọn)
    this.linhThu.reset();
    reg(LINH_THU_MSG, (m: unknown) => this.linhThu.on(m));
    this.room.send(LINH_THU_MSG, { op: "state" });
    // Thế cục (mục 121 B2): giữ tin mới nhất; cửa hàng đang mở thì vẽ lại (quầy lễ mở / đóng)
    resetTheCuc();
    veBieu(null);
    this.vaoPhongLuc = this.time.now;
    this.theCucCanh?.vao(this.time.now);
    reg(THE_CUC_MSG, (m: unknown) => {
      setTheCuc(m);
      veBieu(theCucNow());
      this.napTheCucCanh();
      ui.refreshShop();
    });
    // Trận pháp (mục 121 B5): ảnh chụp mọi trận trong phòng; phòng không có trận thì máy chủ không gửi nên phải tự xoá sổ
    this.tranZones.reset(this.time.now);
    // Danh sách rỗng (cờ bật mà chưa ai đặt) thì chưa tải lớp vẽ
    const veTran = () => {
      if (!this.tranZones.conHan(this.time.now).next().done) this.napTranLayer();
    };
    reg(TRAN_PHAP_ZONES_MSG, (m: unknown) => {
      setTranLive(true); // chỉ MỘT chỗ nghe loại tin này: `handlers` giữ một hàm mỗi loại
      this.tranZones.nhan(m, this.time.now);
      veTran();
    });
    // Ảnh chụp chỉ tới lúc vào phòng; đặt / thu / hết hạn sau đó đi bằng tin thay đổi (#3642)
    reg(TRAN_PHAP_DELTA_MSG, (m: unknown) => {
      this.tranZones.nhanDoi(m, this.time.now);
      veTran();
    });
    reg(AMBUSH_MSG.offer, (m: unknown) => ui.onAmbushOffer(m));
    reg(AMBUSH_MSG.end, (m: unknown) => ui.onAmbushEnd(m));
    reg(AMBUSH_MSG.state, (m: unknown) => ui.onAmbushState(m)); // đấu trường: mỗi giây `{ msLeft, giá giữa trận }`
    // Thành tựu + danh hiệu (M9.8): sổ (cũng là câu trả lời của `titleSet`) + thông báo mới đạt; `ui` tự làm sạch + tôn trọng cờ ?social=1
    reg(SOCIAL_MSG.achievements, (m: unknown) => ui.setAchievements(m));
    reg(SOCIAL_MSG.achievementNew, (m: unknown) => ui.onAchievementNew(m));
    reg(SECT_MSG.presence, (m: SectPresenceMsg) => ui.onSectPresence(m));
    reg(SECT_MSG.invited, (m: SectInvitedMsg) => ui.onSectInvited(m));
    replayEarlyMessages(this.room, handlers);
    if (isInitial) {
      ui.chat({
        from: "",
        text: welcomeText(getDisplay().touch, {
          interact: primaryKeyLabel("interact"),
          quest: primaryKeyLabel("panel.quest"),
          map: primaryKeyLabel("panel.map"),
        }),
        sys: true,
      });
    }
  }

  /** Lấy vị trí server làm gốc rồi chạy lại các input server chưa xử lý. */
  private reconcile() {
    const me = this.me();
    if (!me) return;
    if (!this.hasMe) {
      this.hasMe = true;
      this.predX = me.x;
      this.predY = me.y;
      this.corrX = 0;
      this.corrY = 0;
    }
    if (me.dead) {
      this.pending.length = 0;
      this.predX = me.x;
      this.predY = me.y;
      this.corrX = 0;
      this.corrY = 0;
      this.snapMe = true;
      this.momentsFrom = this.time.now;
      // Chết thường: đóng mọi bảng ở MỖI lần (cố ý). Ở Hoàng Tuyền (`dead` giữ true) thì KHÔNG đóng lặp lại: sẽ đóng cả hộp xác nhận Đầu thai (#2328, `dead-modals.ts`)
      if (shouldCloseModalsWhileDead(me.dead, ui.isLimboOpen())) ui.closeAllModals();
      return;
    }
    const oldX = this.predX;
    const oldY = this.predY;
    this.pending = this.pending.filter((i) => i.seq > me.lastSeq);
    const now = performance.now();
    // Hệ số tăng tốc / tê cóng nhân vào tốc độ y như server (`moveSpeedMul`); đang choáng thì server tiêu thụ input mà không di chuyển nên không chạy lại chúng
    const walk = statsFor(me.realm, me.tier, me).speed * this.status.speedMul(now);
    let x = me.x,
      y = me.y;
    if (!this.status.stunned(now) && !this.flight.holding(now))
      for (const i of this.pending)
        ({ x, y } = predictStep(this.map, me.fly, x, y, i.dx, i.dy, walk, TICK_MS / 1000, PLAYER_RADIUS)); // prettier-ignore
    this.predX = x;
    this.predY = y;
    // Mục 41.3: `pred` vừa nhảy (máy chủ bỏ / xoá input cũ, đụng tường khác, hệ số tốc độ lệch...): vị trí VẼ giữ nguyên rồi trượt về trong ~120 ms; lệch lớn thì dịch chuyển tức thì
    const c = absorbJump({ x: this.corrX, y: this.corrY }, x - oldX, y - oldY);
    if (c) {
      this.corrX = c.x;
      this.corrY = c.y;
    } else {
      this.corrX = 0;
      this.corrY = 0;
      this.snapMe = true;
    }
  }

  /** Gửi `n` tin DỪNG (`dx = dy = 0`, mục 41.2). Không đẩy vào `pending`: chúng không di chuyển nên không cần chạy lại khi đối chiếu. */
  private sendStops(n: number) {
    for (let i = 0; i < n; i++)
      this.room.send("input", { seq: ++this.seq, dx: 0, dy: 0 } as InputMsg);
  }

  /**
   * Mỗi KHUNG VẼ (không chờ nhịp 50 ms của `fixedStep`): hết ý định đi (nhả phím / cần điều khiển, bị choáng, mở bảng chặn phím) sau khi đã gửi input di chuyển thì gửi NGAY tin dừng
   * (mục 41.2): máy chủ có hàng input còn tồn sẽ không tiếp tục đẩy nhân vật đi sau khi người chơi đã nhả phím. Các tin lặp do `fixedStep` gửi ở các bước kế tiếp.
   */
  private stepMoveStop() {
    const me = this.me();
    if (this.isReconnecting || ui.isLimboOpen() || !me || me.dead) {
      this.stopBurst.reset();
      return;
    }
    const { dx, dy } = this.moveDir();
    const now = performance.now();
    const held = this.status.stunned(now) || this.flight.holding(now);
    const active = !held && Math.hypot(dx, dy) >= 0.05;
    if (!active) this.moving = false; // dừng cả hoạt ảnh chạy ngay, không chờ bước kế
    this.sendStops(this.stopBurst.frame(active));
  }

  private fixedStep() {
    if (this.isReconnecting || ui.isLimboOpen()) {
      this.moving = false;
      this.stopBurst.reset();
      return;
    }
    const me = this.me();
    if (!me || me.dead) {
      this.moving = false;
      this.stopBurst.reset();
      return;
    }
    const now = performance.now();
    // Choáng / vận cất cánh / khựng đáp: không đoán trước, không gửi input di chuyển (server nếu vẫn nhận thì tiêu thụ mà không di chuyển); vẫn gửi nốt các tin dừng còn nợ
    if (this.status.stunned(now) || this.flight.holding(now)) {
      this.moving = false;
      this.sendStops(this.stopBurst.tick(false));
      return;
    }
    const { dx, dy } = this.moveDir();
    if (Math.hypot(dx, dy) < 0.05) {
      this.moving = false;
      this.sendStops(this.stopBurst.tick(false));
      return;
    }
    this.moving = true;
    const msg: InputMsg = { seq: ++this.seq, dx, dy };
    this.room.send("input", msg);
    this.stopBurst.moved();
    this.pending.push(msg);
    // Hệ số tăng tốc / tê cóng: CÙNG `moveSpeedMul` với server (`applyInputs`), nên đoán trước khớp
    const walk = statsFor(me.realm, me.tier, me).speed * this.status.speedMul(now);
    const { predX: x0, predY: y0 } = this;
    ({ x: this.predX, y: this.predY } = predictStep(this.map, me.fly, x0, y0, dx, dy, walk, TICK_MS / 1000, PLAYER_RADIUS)); // prettier-ignore
    this.facing = Math.atan2(dy, dx);
    if (!me.fly && this.strides.walk(Math.hypot(this.predX - x0, this.predY - y0)))
      sound.step(
        this.map.tileAt(Math.floor(this.predX / TILE), Math.floor(this.predY / TILE)),
        this.strides.left,
      );
  }

  // ---------------- Vòng lặp vẽ ----------------

  /** Kiểm tra toạ độ (x, y) có nằm trong khung nhìn camera (cộng lề pad px) không. */
  private inView(x: number, y: number, pad = 96): boolean {
    const wv = this.cameras.main.worldView;
    if (wv.width <= 0 || wv.height <= 0) return true;
    return x >= wv.x - pad && x <= wv.right + pad && y >= wv.y - pad && y <= wv.bottom + pad;
  }

  update(_t: number, deltaMs: number) {
    if (!this.state?.players) return;
    const t0 = this.perfEnabled ? performance.now() : 0;
    this.acc = Math.min(this.acc + deltaMs, 250);
    this.stepMoveStop();
    this.stepHudPad(performance.now(), deltaMs);
    while (this.acc >= TICK_MS) {
      this.acc -= TICK_MS;
      this.fixedStep();
    }
    ({ x: this.corrX, y: this.corrY } = decayCorr({ x: this.corrX, y: this.corrY }, deltaMs));

    // Nhịp sóng dùng chung cho hào quang đả tọa, hộ phù và đồ rơi (thay cho hàng trăm tween lặp vô hạn)
    this.auraWave = 0.5 - 0.5 * Math.cos((_t * Math.PI) / 900);
    this.talismanWave = 0.5 - 0.5 * Math.cos((_t * Math.PI) / 1100);
    this.lootWave = 0.5 - 0.5 * Math.cos((_t * Math.PI) / 650);

    const k = 1 - Math.exp(-LERP_RATE * (deltaMs / 1000));
    this.syncPlayers(k, deltaMs);
    this.linhThuCanh.step(
      this.players,
      this.petCua,
      this.sid,
      this.time.now,
      deltaMs,
      getQuality(),
      this.thuChan,
    );
    this.syncMonsters(k);
    this.xepNhanMinh();
    this.stepOcclusion(deltaMs);
    this.stepScenery();
    this.stepTilePool();
    this.ground?.step();
    this.ground?.stepWaves(this.time.now, wavesWanted(window.location.search, getQuality()));
    this.stepNgoaiBien();
    this.dungeonGate?.step(this.predX, this.predY, this.time.now, getQuality().reducedMotion);
    this.kyCanh?.step(this.time.now, getQuality().reducedMotion);
    this.doTran?.step(this.time.now, getQuality().reducedMotion);
    if (this.truLayer) {
      const { tier, reducedMotion } = getQuality();
      const du = tier === "high" || tier === "ultra";
      this.truLayer.step(
        this.time.now,
        this.waypointIds,
        du,
        reducedMotion,
        this.predX,
        this.predY,
      );
    }
    if (this.khuDanCu) {
      const q = getQuality();
      this.khuDanCu.step(this.time.now, q.tier !== "low" && !q.reducedMotion);
    }
    if (this.tranLayer) {
      const q = getQuality();
      this.tranLayer.step(this.time.now, q.tier, q.reducedMotion, this.predX, this.predY);
    }
    this.critters.step(
      this,
      this.map,
      getQuality(),
      this.time.now,
      deltaMs,
      this.predX,
      this.predY,
    );
    this.stepTheCucCanh(deltaMs);
    this.syncBossBar(this.time.now);
    this.tickAutoTarget();
    this.syncShield();
    this.syncTargetLock();
    this.syncTargetBtnIdle();
    this.syncLoot();
    this.stepTransientFx(this.time.now);
    this.stepTran();
    this.npcDt.update(); // NPC nhiều khung (#3114): đổi khung theo giờ (mỗi khung: nhịp 95-190 ms, không để theo `lastAuxSync` 150 ms)
    if (this.time.now - this.lastAuxSync >= 150) {
      this.lastAuxSync = this.time.now;
      this.syncNpcs();
      this.syncPortals();
      this.syncAudioZone();
      this.syncQuestNav();
    }
    this.syncMaps();

    const me = this.me();
    if (me) {
      if (this.prevHp > 0 && me.hp < this.prevHp) {
        this.recordCombat();
      }
      const healed = healAmount(this.prevHp, me.hp, me.maxHp, me.dead, deltaMs);
      if (healed > 0) {
        // Hồi máu bằng đan dược...: chữ xanh + ánh sáng (hồi tự nhiên từng số nguyên không qua ngưỡng nên không ồn)
        const n = healNumber(healed);
        this.fx.play("heal-glow", this.predX, this.predY + 12);
        this.fx.floatNumber(n.text, this.predX, this.predY + PLAYER_NUMBER_DY, {
          ...n,
          key: this.sid,
        });
      }
      this.prevHp = me.hp;
      ui.hud(me, this.state.online ?? this.state.players.size);
      const now = this.time.now;
      ui.cooldown("sk-slash", (this.nextSlash - now) / SKILLS.slash.cooldown);
      ui.cooldown("sk-sword", (this.nextSword - now) / SKILLS.sword.cooldown);
      ui.tickItemCooldowns();
      this.updateSkillBar(me);
    }

    if (this.perfEnabled) {
      this.recordPerf(perfFrameMs(_t, this.perfLastT, deltaMs), performance.now() - t0);
      this.perfLastT = _t;
    }
  }

  private setupPerfProbe() {
    if (typeof window === "undefined") return;
    this.perfEnabled = new URLSearchParams(window.location.search).get("perf") === "1";
    if (!this.perfEnabled) return;
    (window as any).__tgPerf = {
      reset: () => {
        this.perfFrameHistory.length = 0;
        this.perfUpdateHistory.length = 0;
        this.perfTweenSum = 0;
        this.perfTweenMax = 0;
        this.perfPlayersSum = 0;
        this.perfMonstersSum = 0;
        this.perfLootsSum = 0;
      },
      snapshot: () => {
        const frames = this.perfFrameHistory.length;
        if (frames === 0) return null;
        const sortedF = [...this.perfFrameHistory].sort((a, b) => a - b);
        const sortedU = [...this.perfUpdateHistory].sort((a, b) => a - b);
        const sumF = sortedF.reduce((a, b) => a + b, 0);
        const sumU = sortedU.reduce((a, b) => a + b, 0);
        const avgF = sumF / frames;
        return {
          frames,
          durationSec: Number((sumF / 1000).toFixed(2)),
          fpsAvg: Number((1000 / avgF).toFixed(1)),
          frameAvgMs: Number(avgF.toFixed(2)),
          frameP50Ms: Number(perfPercentile(sortedF, 50).toFixed(2)),
          frameP95Ms: Number(perfPercentile(sortedF, 95).toFixed(2)),
          frameP99Ms: Number(perfPercentile(sortedF, 99).toFixed(2)),
          frameMaxMs: Number(sortedF[sortedF.length - 1].toFixed(2)),
          longFramesOver33Ms: sortedF.filter((x) => x > 33.3).length,
          longFramesOver50Ms: sortedF.filter((x) => x > 50).length,
          updateAvgMs: Number((sumU / frames).toFixed(3)),
          updateP95Ms: Number(perfPercentile(sortedU, 95).toFixed(3)),
          updateMaxMs: Number(sortedU[sortedU.length - 1].toFixed(3)),
          playersAvg: Number((this.perfPlayersSum / frames).toFixed(1)),
          monstersAvg: Number((this.perfMonstersSum / frames).toFixed(1)),
          lootsAvg: Number((this.perfLootsSum / frames).toFixed(1)),
          tweensAvg: Number((this.perfTweenSum / frames).toFixed(1)),
          tweensMax: this.perfTweenMax,
          rttMs: this.rttMs(),
        };
      },
    };
  }

  private recordPerf(deltaMs: number, updateMs: number) {
    // Bỏ qua frame nhảy vọt > 500ms khi chuyển tab
    const dt = Math.min(deltaMs, 500);
    this.perfRing[this.perfRingIdx] = dt;
    this.perfRingIdx = (this.perfRingIdx + 1) % this.perfRing.length;
    if (this.perfRingCount < this.perfRing.length) this.perfRingCount++;

    const tweensCount = (this.tweens as any).tweens?.length ?? this.tweens.getTweens().length;
    this.perfFrameHistory.push(dt);
    this.perfUpdateHistory.push(updateMs);
    this.perfTweenSum += tweensCount;
    if (tweensCount > this.perfTweenMax) this.perfTweenMax = tweensCount;
    this.perfPlayersSum += this.players.size;
    this.perfMonstersSum += this.monsters.size;
    this.perfLootsSum += this.loots.size;

    const now = performance.now();
    if (now - this.lastPerfDraw < 250 || this.perfRingCount === 0) return;
    this.lastPerfDraw = now;

    this.perfSortBuf.length = this.perfRingCount;
    let sum = 0;
    for (let i = 0; i < this.perfRingCount; i++) {
      const v = this.perfRing[i];
      this.perfSortBuf[i] = v;
      sum += v;
    }
    this.perfSortBuf.sort((a, b) => a - b);
    const frameAvgMs = sum / this.perfRingCount;
    const frameP95Ms = perfPercentile(this.perfSortBuf, 95);

    ui.updatePerf({
      fps: frameAvgMs > 0 ? 1000 / frameAvgMs : 0,
      frameAvgMs,
      frameP95Ms,
      players: this.players.size,
      monsters: this.monsters.size,
      loots: this.loots.size,
      tweens: tweensCount,
      rttMs: this.rttMs(),
    });
  }

  /** Âm lượng (0..1) của tiếng phát ra ở (x, y): xa người chơi thì nhỏ dần */
  private hearing(x: number, y: number): number {
    return distanceVolume(Math.hypot(x - this.predX, y - this.predY));
  }

  private syncAudioZone() {
    const inTown = this.map.inTown(this.predX, this.predY);
    this.townHeard = heardTown(this.map, this.predX, this.predY, this.townHeard);
    this.breakAsk &&= ui.isActConfirmOpen();
    sound.setScene({
      mapId: this.map.def.id,
      kind: this.map.def.kind,
      inTown: this.townHeard !== "",
      boss: this.bossNear,
      bossLate: this.bossLate,
      duel: ui.isDuelActive(),
      tower: ui.isTowerActive(),
      limbo: ui.isLimboOpen(),
      sect: ui.isSectOpen(),
      tribulation: this.breakAsk || performance.now() < this.breakMusicUntil,
    });
    sound.prepareCasts(this.skills.equipped());
    ui.setZoneName(inTown ? this.map.townName : this.map.wildName);
  }

  private syncPortals() {
    this.emitPortalSwirls();
    // Lại gần một cổng (~1200 px, vài giây đi bộ): tải trước gói bản đồ bên kia để qua cổng không phải chờ (chỉ khi mạng cho phép; mỗi gói một lần)
    for (const id of mapsNearPortals(this.map.portals, this.predX, this.predY))
      packs().prefetch(mapPackId(id));
    const near = this.map.portalNear(this.predX, this.predY);
    if (near) {
      this.nearPortal = near;
      this.nearWaypoint = null; // cổng dùng chung nút: rời cổng thì `syncWaypoint` bật lại
      ui.closeWaypointMenu();
      ui.portalPrompt(near.name, () => this.travelPortal(near.id));
    } else {
      if (this.nearPortal) {
        this.nearPortal = null;
        ui.portalPrompt(null);
        ui.closeTravelConfirm(); // đã rời xa cổng: hộp hỏi qua cổng không còn nghĩa
      }
      this.syncWaypoint();
    }
  }

  private syncWaypoint() {
    const here = waypointHere(this.map.waypoints, this.waypointIds, this.predX, this.predY) ?? null;
    if (here === this.nearWaypoint) return;
    this.nearWaypoint = here;
    ui.waypointPrompt(here?.name ?? null, () => this.openWaypoints());
  }

  private openWaypoints() {
    const here = this.nearWaypoint;
    if (!here) return;
    ui.openWaypointMenu(waypointChoices(this.map.waypoints, this.waypointIds, here.id), (id) => {
      this.room.send(WAYPOINT_MSG.go, { id });
      this.truLayer?.diToi(id, this.time.now);
    });
  }

  /** Dựng trụ ở các điểm dịch chuyển; gọi lại mỗi khi đổi bản đồ. */
  private startTru() {
    this.dropTru();
    const { waypoints } = this.map;
    if (waypoints.length === 0) return;
    const seq = this.truSeq;
    import("../gfx/dich-chuyen/tru-layer")
      .then(({ TruLayer }) => {
        if (seq === this.truSeq && this.sys.isActive())
          this.truLayer = new TruLayer(this, waypoints);
      })
      .catch(() => {}); // không có hình thì vẫn còn nút "Trận" và dấu trên Sơn Hà Đồ
  }

  private dropTru() {
    this.truSeq++;
    this.truLayer?.destroy();
    this.truLayer = undefined;
  }

  /** Dựng cửa bí cảnh ở bản đồ có Thủ môn; nạp lỗi thì không có cửa, vào bí cảnh vẫn như cũ. */
  private startDungeonGate() {
    this.dungeonGate?.destroy();
    this.dungeonGate = undefined;
    if (this.map.def.id !== GATE_MAP) return;
    const npc = npcsOfMap(GATE_MAP).find((n) => n.id === GATE_NPC);
    if (!npc) return;
    const seq = this.portalSeq;
    const alive = () => seq === this.portalSeq && this.sys.isActive();
    void DungeonGate.load(this, npc, ui.isLowFx(), alive)
      .then((g) => (this.dungeonGate = g ?? undefined))
      .catch(() => {});
  }

  /** Vẽ dấu nhiệm vụ bằng tờ nhiều khung; `false` khi tờ chưa về (chỗ gọi vẽ chữ trên vòng tròn). */
  private showQuestMark(ne: NpcEntity, art: MarkArt): boolean {
    const key = markKey(this, art);
    if (!key) return false;
    if (!ne.mark) {
      ne.mark = this.add.sprite(0, QUEST_MARK_Y, key);
      ne.nhan.add(ne.mark);
      wearMark(ne.mark, art, key, isReducedMotion());
    } else if (ne.mark.texture.key !== key) wearMark(ne.mark, art, key, isReducedMotion());
    ne.mark.setVisible(true);
    return true;
  }

  /** Quầng dưới món đồ khi tờ của bậc hiếm đã về; nằm dưới icon và tên. */
  private addLootHalo(le: LootEntity): void {
    const art = haloArt(ITEM_BY_ID[le.itemId]?.rarity);
    const key = markKey(this, art);
    if (!key) return;
    le.halo = this.add.sprite(0, HALO_Y, key);
    le.root.addAt(le.halo, 0);
    wearMark(le.halo, art, key, isReducedMotion());
  }

  /** Thay hình tròn bằng cổng của vùng khi tờ hình về tới; không có hình hay nạp lỗi thì hình tròn ở lại. */
  private startPortalArt(gates: readonly PortalView[]) {
    const seq = ++this.portalSeq;
    this.portalArt = "";
    const alive = () => seq === this.portalSeq && this.sys.isActive();
    void loadPortalSheet(this, this.map.def.id, nuaKhung(getQuality().tier), alive)
      .then((key) => {
        if (!key || !alive()) return;
        this.portalArt = key;
        for (const { p, spr, label } of gates) {
          const at = portalPlace(p);
          this.tweens.killTweensOf(spr);
          spr
            .setAngle(0)
            .setTexture(key, 0)
            .setOrigin(PORTAL_ANCHOR.x / PORTAL_FRAME.w, PORTAL_ANCHOR.y / PORTAL_FRAME.h)
            .setPosition(at.x, at.y)
            .setDepth(at.depth);
          if (!isReducedMotion()) spr.play(key);
          label.setY(at.labelY);
        }
      })
      .catch(() => {}); // mất mạng: giữ hình tròn
  }

  /** Đổi bậc đồ hoạ: qua lại bậc Thấp thì gỡ ngay hình đòn quái (#2942) rồi xin lại bộ của bậc mới cho quái đang có mặt. */
  private syncMonFxTier() {
    const low = getQuality().tier === "low";
    if (low !== this.monFxLow) {
      this.monFxLow = low;
      this.monFx.clear();
      this.telegraphs.dropSkins();
      this.monFx.release();
    }
    for (const e of this.monsters.values()) if (e.monKind) this.monFx.want(e.monKind);
    if (low) {
      this.bossMoments?.clear(true);
      this.playerMoments?.clear();
      return;
    }
    this.startBossMoments();
    this.startPlayerMoments();
  }

  /** Bản đồ có trùm sinh sẵn: tải trước tờ xuất hiện để lần sinh đầu tiên đã có; trùm đang có mặt thì tải đủ. */
  private startBossMoments() {
    const isBoss = (id: string) => !!MONSTER_BY_ID[id]?.boss;
    const cap = this.map.monsterCap;
    this.wantBossMoments(
      Object.keys(cap).filter((id) => cap[id]! > 0 && isBoss(id)),
      true,
    );
    const here = [...this.monsters.values()].flatMap((e) => e.monKind ?? []);
    this.wantBossMoments(here.filter(isBoss));
  }

  /** Bộ hình khoảnh khắc của nhân vật (#2895): nhẹ, dùng ở mọi bản đồ nên tải sẵn một lần khi vào cảnh. */
  private startPlayerMoments() {
    const q = getQuality();
    if (q.tier === "low" || q.reducedMotion) return;
    void import("../gfx/player-moment/player-moments")
      .then(({ PlayerMoments, lifeMoment }) => {
        if (!this.sys.isActive()) return;
        this.lifeMomentOf = lifeMoment;
        this.playerMoments ??= new PlayerMoments(this, getQuality, BODY_FOOT_Y);
        this.playerMoments.want();
      })
      .catch(() => {}); // mất mạng: giữ hiệu ứng cũ
  }

  /** Phát khoảnh khắc `id` trên người `by`; `false` (chưa có hình, người ngoài màn hình...) thì chỗ gọi giữ hạt cũ. */
  private playPlayerMoment(id: PlayerMoment, by: string): boolean {
    const e = this.players.get(by);
    if (!e?.root.visible) return false;
    const behind = () => e.breakAnim !== undefined;
    return this.playerMoments?.play(id, e.root, by === this.sid, this.time.now, behind) ?? false;
  }

  /** Màn chuyển cảnh khép vào / mở ra từ chỗ mình đứng trên màn hình. */
  private aimTransition() {
    const at = this.players.get(this.sid)?.root;
    const v = this.cameras.main.worldView;
    if (at && v.width > 0) ui.aimTransition((at.x - v.x) / v.width, (at.y - v.y) / v.height);
  }

  /** Sắp sang bản đồ `to`: người khép vào kén sáng trong lúc màn chuyển cảnh khép (`main.ts` `travelTo`). Đấu trường và đầu thai thì không. */
  public playPortalIn(to: GameMap) {
    this.aimTransition();
    if (mapPackId(this.map.def.id) === mapPackId(to.def.id)) return;
    if (this.me()?.dead || this.momentQueue.has("rebirth")) return;
    this.playPlayerMoment("portalIn", this.sid);
  }

  /** Gục -> hồn lìa xác, sống lại -> chồi non; bị hạ trong thách đấu thì không. Gọi mỗi khung cho mọi người chơi đang hiện. */
  private syncLifeMoment(e: Entity, id: string, dead: boolean, duel: boolean) {
    if (duel) e.duelAt = this.time.now;
    const recentDuel = e.duelAt !== undefined && this.time.now - e.duelAt < DUEL_KO_MS + 1000; // cờ `duel` tắt trước khi trạng thái gục tới
    const m = this.lifeMomentOf?.(e.wasDead, dead, recentDuel);
    e.wasDead = dead;
    if (m) this.playPlayerMoment(m, id);
  }

  private wantBossMoments(kinds: readonly string[], appearOnly = false) {
    const q = getQuality();
    if (kinds.length === 0 || q.tier === "low" || q.reducedMotion) return;
    void import("../gfx/boss-moment/boss-moments")
      .then(({ BossMoments }) => {
        if (!this.sys.isActive()) return;
        this.bossMoments ??= new BossMoments(this, getQuality);
        for (const kind of kinds) this.bossMoments.want(kind, appearOnly ? ["appear"] : undefined);
      })
      .catch(() => {}); // mất mạng: giữ hiệu ứng cũ
  }

  /** Cổng truyền tống xoáy: đốm sáng tím trôi lên từ hai điểm quay quanh cổng (ngân sách hiệu ứng, ưu tiên 0). */
  private emitPortalSwirls() {
    if (ui.isLowFx() || this.portalArt) return; // tờ cổng đã có xoáy riêng, đúng màu của vùng
    const now = this.time.now;
    for (const p of this.map.portals) {
      if (!this.inView(p.x, p.y, 48)) continue;
      const due = nextDueAt(
        this.portalFxAt.get(p.id),
        now,
        PORTAL_SWIRL_INTERVAL_MS,
        120,
        Math.random(),
      );
      if (due === null) continue;
      this.portalFxAt.set(p.id, due);
      for (const pt of portalSwirlPoints(p.x, p.y, now)) this.fx.play("portal-swirl", pt.x, pt.y);
    }
  }

  private syncNpcs() {
    const qLog = ui.getQuestLog();
    const qCtx = ui.getQuestContext();

    let bestNpc: NpcEntity | null = null;
    let bestDist = NPC_RANGE;

    for (const [id, ne] of this.npcs) {
      const marker = npcMarker(id, qLog, qCtx);
      const style = npcMarkerStyle(marker);
      if (style) {
        // "?" (đã đủ, về trả) VÀNG tươi và to hơn "!" (mục 66): npc-marker.ts
        const drawn = this.showQuestMark(ne, QUEST_ART[marker as NpcMarkerKind]);
        ne.markerText.setText(marker).setVisible(!drawn).setColor(style.text).setScale(style.scale);
        ne.markerAura
          .setVisible(!drawn)
          .setFillStyle(style.aura, style.auraAlpha)
          .setStrokeStyle(1.6, style.aura, 0.9)
          .setScale(style.scale);
      } else {
        ne.markerText.setVisible(false);
        ne.markerAura.setVisible(false);
        ne.mark?.setVisible(false);
      }

      const d = Math.hypot(ne.x - this.predX, ne.y - this.predY);
      if (d <= bestDist) {
        bestDist = d;
        bestNpc = ne;
      }
    }

    this.closestNpcId = bestNpc ? bestNpc.id : null;
    // đi ra khỏi tầm Thủ Môn mà hộp chọn tầng đang mở cho (hoặc sang NPC khác) thì hộp tự đóng, như bảng rèn / cửa hàng; hộp mở cho NPC không thuộc `TOWER_NPCS` (thử `?tower=mock`) thì không tự đóng
    if (
      ui.isTowerGateOpen() &&
      TOWER_NPCS.includes(ui.getTowerGateNpc()) &&
      bestNpc?.id !== ui.getTowerGateNpc()
    )
      ui.toggleTowerGate(false);
    // như Thủ Môn: rời tầm Thợ Tóc mà hộp đang mở cho (hoặc sang NPC khác) thì hộp tự đóng; hộp thử `window.__mockSalon` mở cho NPC không thuộc `COSMETIC_NPCS` không bị đóng ở khung kế
    if (ui.isSalonOpen() && isSalonNpc(ui.getSalonNpc()) && bestNpc?.id !== ui.getSalonNpc())
      ui.toggleSalon(false);
    // như Thợ Tóc: rời tầm người bán phục sức mà hộp đang mở cho (hoặc sang NPC khác) thì hộp tự đóng; hộp thử `window.__mockCosShop` mở cho NPC không thuộc `COSMETIC_NPCS` không bị đóng ở đây
    if (
      ui.isCosShopOpen() &&
      isCosShopNpc(ui.getCosShopNpc()) &&
      bestNpc?.id !== ui.getCosShopNpc()
    )
      ui.toggleCosShop(false);
    if (bestNpc) {
      const npcDef = NPC_BY_ID[bestNpc.id];
      ui.talkPrompt(npcDef?.name ?? "");
    } else {
      ui.talkPrompt(null);
      if (ui.isForgeModalOpen()) ui.toggleForgeModal(false);
      if (ui.isShopModalOpen()) ui.toggleShopModal(false);
    }
  }

  /** Tìm con quái gần nhất cùng loại trong state.monsters; nếu chưa có thì chỉ ra vòng minDanger theo hướng đang đứng. */
  private monsterTargetPos(monsterKind: string): { x: number; y: number } | null {
    let bestPos: { x: number; y: number } | null = null;
    let bestDist = Infinity;
    this.state.monsters?.forEach((m: any) => {
      if (m.kind !== monsterKind || m.hp <= 0) return;
      const d = Math.hypot(m.x - this.predX, m.y - this.predY);
      if (d < bestDist) {
        bestDist = d;
        bestPos = { x: m.x, y: m.y };
      }
    });
    if (bestPos) return bestPos;

    const def = MONSTER_BY_ID[monsterKind];
    if (!def) return null;
    const fromTownDist = Math.hypot(this.predX - this.map.townPx.x, this.predY - this.map.townPx.y);
    const dirAngle =
      fromTownDist > 16
        ? Math.atan2(this.predY - this.map.townPx.y, this.predX - this.map.townPx.x)
        : this.facing;
    return huntPoint(this.map, dirAngle, def.minDanger);
  }

  private resolveQuestTarget(questId: string): { x: number; y: number; hop?: NavHop } | null {
    const def = questDefAny(questId);
    if (!def) return null;
    const qLog = ui.getQuestLog();
    const prog = qLog.active.find((a) => a.id === questId);
    if (!prog) return null;
    const ctx = ui.getQuestContext();

    // Đích ở BẢN ĐỒ KHÁC: toạ độ của đích vô nghĩa ở bản đồ này, chỉ tới cổng kế tiếp trên đường tới đó (quest-nav.ts)
    const goal = questGoal(def, prog, ctx);
    if (goal?.kind === "maps" && !goal.mapIds.includes(this.map.def.id)) {
      const hop = nextHop(this.map.def.id, goal.mapIds);
      return hop ? { x: hop.portal.x, y: hop.portal.y, hop } : null;
    }

    // Nếu đã hoàn thành hoặc sẵn sàng trả thì chỉ tới NPC giao
    if (questReady(def, prog, ctx)) {
      const giver = NPC_BY_ID[def.giver];
      return giver ? { x: giver.x, y: giver.y } : null;
    }

    const step = def.steps[prog.step];
    if (!step) return null;

    if (step.kind === "talk") {
      const npc = NPC_BY_ID[step.npcId];
      return npc ? { x: npc.x, y: npc.y } : null;
    }

    if (step.kind === "kill") {
      return this.monsterTargetPos(step.monster);
    }

    if (step.kind === "collect") {
      // Ưu tiên chỉ tới vật phẩm rơi trên mặt đất nếu có (của mình hoặc đồng đội)
      const party = ui.getParty();
      const partyNames = new Set(party.members.map((m) => m.name));
      let nearestLoot: { x: number; y: number } | null = null;
      let nearestLootDist = Infinity;
      this.state.loot?.forEach((l: LootView) => {
        if (l.itemId !== step.itemId) return;
        const ownerPlayer = l.owner ? this.state.players.get(l.owner) : null;
        const isPartyOwned = ownerPlayer ? partyNames.has(ownerPlayer.name) : false;
        if (l.owner && l.owner !== this.sid && !isPartyOwned) return;
        const d = Math.hypot(l.x - this.predX, l.y - this.predY);
        if (d < nearestLootDist) {
          nearestLootDist = d;
          nearestLoot = { x: l.x, y: l.y };
        }
      });
      if (nearestLoot) return nearestLoot;

      // Loài quái SINH Ở BẢN ĐỒ NÀY rơi nguyên liệu (ưu tiên quái thường hơn trùm), không phải loài rơi cao nhất toàn game
      const bestMon = dropSourceIn(step.itemId, this.map.def.id);
      if (bestMon) return this.monsterTargetPos(bestMon);
    }

    // Đột phá cảnh giới: chỉ về trung tâm trấn để an toàn
    if (step.kind === "reachRealm") {
      return { x: this.map.townPx.x, y: this.map.townPx.y };
    }

    return null;
  }

  /** Người chơi chạm "chỉ đường": mũi tên hiện ngay và nảy một nhịp; không có mũi tên thì nói vì sao. Nhân vật không tự đi (mục 152). */
  private showQuestNav(questId: string | null) {
    if (!questId) return;
    this.syncQuestNav();
    if (this.navArrow.visible) {
      if (isReducedMotion()) return;
      this.tweens.killTweensOf(this.navArrow);
      this.navArrow.setScale(1);
      this.tweens.add({ targets: this.navArrow, scale: 1.7, duration: 160, yoyo: true, repeat: 1 });
      return;
    }
    const def = questDefAny(questId);
    const prog = ui.getQuestLog().active.find((a) => a.id === questId);
    if (!def || !prog) return;
    const text = this.resolveQuestTarget(questId)
      ? "Mục tiêu ở ngay gần đây"
      : describeStep(def, prog, ui.getQuestContext()).text;
    ui.toast({ text, tone: "info" });
  }

  /** Mũi tên cách người bao xa: 44 px, gần hơn khi chỗ đó nằm dưới nút / bảng (chỉ bố cục nút điện thoại mới sát người tới vậy). */
  private navReach(angle: number): number {
    if (!document.documentElement.classList.contains("hud-cung")) return NAV_REACH[0];
    const cam = this.cameras.main;
    const view = cam.worldView;
    return clearReach(NAV_REACH, (reach) => {
      const p = toCssPoint(
        (this.predX + Math.cos(angle) * reach - view.x) * cam.zoom,
        (this.predY - 8 + Math.sin(angle) * reach - view.y) * cam.zoom,
        this.scale.displayScale,
      );
      return coveredByHud(document, p.x, p.y);
    });
  }

  /** Hình mục tiêu cho nhãn Nhiệm vụ, lấy từ texture đang có (không tải thêm). */
  private drawQuestAim(canvas: HTMLCanvasElement, art: { kind: string; id: string }): boolean {
    const key =
      art.kind === "npc"
        ? npcTextureKey(art.id, (k) => this.textures.exists(k))
        : `${art.kind}-${art.id}`;
    const ctx = canvas.getContext("2d");
    if (!ctx || !this.textures.exists(key)) return false;
    const f = this.textures.getFrame(key);
    const k = Math.min(canvas.width / f.cutWidth, canvas.height / f.cutHeight);
    const w = f.cutWidth * k;
    const h = f.cutHeight * k;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      f.source.image as CanvasImageSource,
      f.cutX,
      f.cutY,
      f.cutWidth,
      f.cutHeight,
      (canvas.width - w) / 2,
      (canvas.height - h) / 2,
      w,
      h,
    );
    return true;
  }

  private syncQuestNav() {
    const trackId = ui.getTrackingQuestId();
    if (!trackId) {
      this.hideNav();
      return;
    }
    const target = this.resolveQuestTarget(trackId);
    if (!target) {
      this.hideNav();
      return;
    }

    const dx = target.x - this.predX;
    const dy = target.y - this.predY;
    const dist = Math.hypot(dx, dy);

    // Khi ở quá gần mục tiêu (dưới 95 px) thì ẩn mũi tên để không rối mắt
    if (dist <= 95) {
      this.hideNav();
      return;
    }

    const angle = Math.atan2(dy, dx);
    const reach = this.navReach(angle);
    this.navArrow.setPosition(
      this.predX + Math.cos(angle) * reach,
      this.predY - 8 + Math.sin(angle) * reach,
    );
    this.navArrow.setRotation(angle);
    this.navArrow.setVisible(true);
    // nhãn LUÔN có (mục 152.2): khoảng cách, thêm cổng phải qua khi đích ở bản đồ khác
    const text = navLabelText(target.hop, dist);
    if (text !== this.navLabelText) {
      this.navLabel.setText(text);
      this.navLabelText = text;
    }
    // Dưới mũi tên (phía trên là tên nhân vật, dễ chồng chữ)
    this.navLabel.setPosition(this.navArrow.x, this.navArrow.y + 16).setVisible(text !== "");
  }

  // ---------------- Bản đồ nhỏ & Bản đồ lớn ----------------

  private syncMaps() {
    // đã phóng và đang bám theo mình: vẽ lại bản đồ lớn NGAY khi mình đi (không chờ nhịp 250 ms, nếu không bản đồ nhảy từng đoạn lớn)
    if (
      this.mapWasOpen &&
      this.mapCtl.follow &&
      this.mapCtl.cam.zoom > 1 &&
      (this.predX !== this.lastBigMeX || this.predY !== this.lastBigMeY)
    ) {
      this.lastBigMeX = this.predX;
      this.lastBigMeY = this.predY;
      this.redrawBigMap();
    }
    const now = performance.now();
    if (now - this.lastMapDraw < 250) return;
    this.lastMapDraw = now;

    const ov = getMapOverview(this.map.def.id);
    if (!ov) return;
    if (ui.isMinimapOpen()) this.drawMapCanvas("minimap", ov, false);
    const open = ui.isMapModalOpen();
    // mỗi lần MỞ bản đồ lớn: xem bản đồ mình đứng, zoom 1, bám theo mình
    if (open && !this.mapWasOpen) this.setMapView(null, false);
    this.mapWasOpen = open;
    if (open) {
      const bigOv = getMapOverview(this.mapViewId ?? this.map.def.id);
      if (bigOv) this.drawMapCanvas("worldmap", bigOv, true);
    }
  }

  /**
   * Chọn bản đồ XEM ở bản đồ lớn (`null` hoặc chính bản đồ mình đứng = bản đồ của mình): camera về zoom 1 (bám theo mình chỉ khi xem bản đồ
   * của mình), cập nhật tiêu đề, phụ đề, nút sơ đồ nối. Bản đồ khác chỉ có địa hình, cổng, NPC, khu quái và đồng đội đang đứng ở đó (vị trí mình / người
   * khác / quái chỉ biết ở bản đồ hiện tại).
   */
  private setMapView(id: string | null, redraw = true) {
    const viewId = id === null || id === this.map.def.id ? null : id;
    const ov = getMapOverview(viewId ?? this.map.def.id);
    if (!ov) return;
    this.mapViewId = viewId;
    this.mapCtl.reset({ worldW: ov.w * TILE, worldH: ov.h * TILE }, viewId === null);
    const title = document.getElementById("map-title");
    if (title) title.textContent = `Sơn Hà Đồ · ${ov.name}`;
    ui.setMapPanelCard(viewId ?? this.map.def.id);
    const sub = document.getElementById("map-coords");
    if (sub) {
      sub.textContent =
        viewId === null
          ? mapHint(document.documentElement.dataset.input)
          : `Đang xem bản đồ khác. Đạo hữu đang đứng ở ${this.map.def.name}: bấm "Về chỗ mình" để quay lại`;
    }
    this.updateMapGraphNav();
    if (redraw) this.redrawBigMap();
  }

  /** Dựng sơ đồ nối các bản đồ (nút theo toạ độ lưới của `mapGraph()`, Bắc ở trên); ẩn khi đang ở bí cảnh (không thuộc sơ đồ). */
  private buildMapGraphNav() {
    const nav = document.getElementById("map-graph");
    if (!nav) return;
    nav.replaceChildren();
    const g = mapGraph();
    if (g.nodes.length < 2 || !g.nodes.some((n) => n.mapId === this.map.def.id)) {
      nav.hidden = true;
      return;
    }
    nav.hidden = false;
    const minX = Math.min(...g.nodes.map((n) => n.gx));
    const minY = Math.min(...g.nodes.map((n) => n.gy));
    // lưới gấp đôi: nút ở ô lẻ, nhãn cổng ở ô chẵn giữa hai nút kề nhau
    const cell = (n: { gx: number; gy: number }) => ({
      col: 2 * (n.gx - minX) + 1,
      row: 2 * (n.gy - minY) + 1,
    });
    const sorted = [...g.nodes].sort((a, b) => a.gy - b.gy || a.gx - b.gx);
    for (const n of sorted) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mg-node";
      btn.dataset.mapId = n.mapId;
      const c = cell(n);
      btn.style.gridColumn = String(c.col);
      btn.style.gridRow = String(c.row);
      btn.textContent = n.name;
      btn.title = n.name; // tên đầy đủ khi nút bị cắt bằng dấu ba chấm (điện thoại ngang, MƯỜI nút)
      if (n.mapId === this.map.def.id) {
        btn.setAttribute("aria-current", "location");
        const here = document.createElement("small");
        here.textContent = "đang đứng";
        btn.append(here);
      }
      btn.addEventListener("click", () => this.setMapView(n.mapId));
      nav.append(btn);
    }
    const seen = new Set<string>();
    for (const e of g.edges) {
      const key = [e.fromMapId, e.toMapId].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      const a = g.nodes.find((n) => n.mapId === e.fromMapId);
      const b = g.nodes.find((n) => n.mapId === e.toMapId);
      if (!a || !b) continue;
      const ca = cell(a);
      const cb = cell(b);
      if (Math.abs(ca.col - cb.col) + Math.abs(ca.row - cb.row) !== 2) continue; // chỉ nút KỀ nhau có chỗ cho nhãn
      const span = document.createElement("span");
      span.className = "mg-edge";
      span.textContent = `${e.fromPortalName} ⇄ ${e.toPortalName}`;
      span.style.gridColumn = String((ca.col + cb.col) / 2);
      span.style.gridRow = String((ca.row + cb.row) / 2);
      nav.append(span);
    }
    this.updateMapGraphNav();
  }

  /** Nút sơ đồ nối: bản đồ đang xem được đánh dấu (`aria-pressed`). */
  private updateMapGraphNav() {
    const viewed = this.mapViewId ?? this.map.def.id;
    document.querySelectorAll<HTMLElement>("#map-graph .mg-node").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.mapId === viewed));
    });
  }

  /** Vẽ lại bản đồ lớn ngay (sau phóng / kéo), gộp nhiều sự kiện trong một khung hình. */
  private redrawBigMap() {
    if (this.mapRedrawPending) return;
    this.mapRedrawPending = true;
    requestAnimationFrame(() => {
      this.mapRedrawPending = false;
      if (!ui.isMapModalOpen()) return;
      const ov = getMapOverview(this.mapViewId ?? this.map.def.id);
      if (ov) this.drawMapCanvas("worldmap", ov, true);
    });
  }

  /**
   * Vẽ một bản đồ (nhỏ `#minimap` hoặc lớn `#worldmap`): canvas được đặt ở độ phân giải thật (CSS x `devicePixelRatio`) rồi vẽ lớp nền
   * (`map-render.ts`: địa hình dựng một lần, trấn, cổng ghi tên nơi đến, NPC, khu quái) và chồng phần ĐỘNG lên: quái, người chơi khác,
   * đồng đội (cùng bản đồ), mục tiêu nhiệm vụ, và mình (mũi tên theo hướng nhìn). Canvas đang ẩn (kích thước CSS 0) thì bỏ qua.
   */
  private drawMapCanvas(id: "minimap" | "worldmap", ov: MapOverview, big: boolean) {
    const canvas = document.getElementById(id) as HTMLCanvasElement | null;
    if (!canvas || canvas.clientWidth === 0 || canvas.clientHeight === 0) return;
    // Bản đồ lớn theo TỈ LỆ bản đồ (Hắc Phong 128x96 không còn viền đen trên / dưới): chiều cao suy ra từ chiều rộng CSS (luật CSS đặt khung vuông)
    if (big) {
      const h = `${Math.round((canvas.clientWidth * ov.h) / ov.w)}px`;
      if (canvas.style.height !== h) canvas.style.height = h;
    }
    const size = canvasPixelSize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio);
    if (canvas.width !== size.w || canvas.height !== size.h) {
      canvas.width = size.w;
      canvas.height = size.h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { u } = size;
    const pad = (big ? 6 : 2) * u;
    // bản đồ đang vẽ có thể KHÁC bản đồ mình đứng (xem qua sơ đồ nối): chỉ bản đồ của mình có mình / quái / người chơi khác / mục tiêu nhiệm vụ
    const here = ov.mapId === this.map.def.id;
    const worldW = ov.w * TILE;
    const worldH = ov.h * TILE;
    let v = fitView(worldW, worldH, size.w, size.h, pad);
    let zoomedIn = false;
    if (big) {
      // bản đồ lớn có camera: bám theo mình (đã phóng thì mình ở giữa) hoặc theo tay kéo
      const box = { worldW, worldH, cw: size.w, ch: size.h, pad };
      const cam = this.mapCtl.effective(box, this.predX, this.predY);
      v = cameraView(box, cam);
      zoomedIn = cam.zoom >= 2;
    }
    const qLog = big ? ui.getQuestLog() : null;
    const qCtx = big ? ui.getQuestContext() : null;
    const myName = this.me()?.name;
    const partyMems = ui.getParty().members.filter((m) => m.name !== myName);
    const partyNames = new Set(partyMems.map((m) => m.name));
    // Đồng đội đang đứng ở bản đồ ĐANG VẼ (toạ độ của đồng đội là trong bản đồ của họ: `PartyMember.mapId`; thiếu = bản đồ của mình)
    const sameMapParty = partyMems.filter((m) => (m.mapId ? m.mapId === ov.mapId : here));
    // Nhãn nền không được đè lên mình, đồng đội và đích nhiệm vụ (chỉ bản đồ lớn có nhãn)
    const avoid: { x: number; y: number; r: number }[] = [];
    const pins: { x: number; y: number; text: string }[] = [];
    let questTarget: { x: number; y: number } | null = null;
    // đích Dẫn đường có dấu ở CẢ bản đồ nhỏ lẫn lớn (mục 152.2); ghim + nhãn chỉ ở bản đồ lớn
    const trackId = ui.getTrackingQuestId();
    const target = here && trackId ? this.resolveQuestTarget(trackId) : null;
    if (target) questTarget = target;
    if (big) {
      if (here) avoid.push({ x: this.predX, y: this.predY, r: 10 * u });
      for (const pm of sameMapParty) avoid.push({ x: pm.x, y: pm.y, r: 8 * u });
      if (target && trackId) {
        // ghim đích nhiệm vụ: ở bản đồ KHÁC thì đích là cổng kế tiếp trên đường tới đó ("Qua <cổng>")
        const name = questDefAny(trackId)?.title ?? "Nhiệm vụ";
        pins.push({ x: target.x, y: target.y, text: target.hop ? hopLabel(target.hop) : name });
      }
    }
    drawMapBase(ctx, ov, v, size.w, size.h, {
      u,
      big,
      avoid,
      pins,
      compact: big && canvas.clientWidth < COMPACT_CANVAS_CSS_PX && !zoomedIn,
      markerOf: qLog && qCtx ? (npcId) => npcMarker(npcId, qLog, qCtx) : undefined,
      openWaypoints: here ? this.waypointIds : undefined,
    });

    // Quái đang sống và người chơi khác trong tầm nhìn: chỉ biết ở bản đồ mình đang đứng
    if (here) {
      ctx.fillStyle = MAP_COLORS.monster;
      const mr = (big ? 1.5 : 1) * u;
      this.monsters.forEach((m) => {
        ctx.fillRect(v.ox + m.tx * v.scale - mr, v.oy + m.ty * v.scale - mr, 2 * mr, 2 * mr);
      });
      // Tinh anh (hiếm, tối đa vài con): thoi cam viền trắng vẽ ĐÈ lên chấm đỏ, to hơn một nấc
      this.monsters.forEach((m) => {
        if (m.elite)
          drawDiamond(
            ctx,
            v.ox + m.tx * v.scale,
            v.oy + m.ty * v.scale,
            (big ? 4.6 : 3.2) * u,
            MAP_COLORS.elite,
            "#ffffff",
            u,
          );
      });
      // Người chơi khác (chấm lam, trừ đồng đội)
      this.players.forEach((p, pid) => {
        if (pid === this.sid) return;
        const sp = this.state.players.get(pid);
        if (sp && partyNames.has(sp.name)) return;
        drawDot(
          ctx,
          v.ox + p.tx * v.scale,
          v.oy + p.ty * v.scale,
          (big ? 3.5 : 1.8) * u,
          MAP_COLORS.other,
        );
      });
    }

    // Đồng đội: chấm xanh lá viền trắng; bản đồ lớn ghi tên
    for (const pm of sameMapParty) {
      const x = v.ox + pm.x * v.scale;
      const y = v.oy + pm.y * v.scale;
      drawDot(ctx, x, y, (big ? 5 : 3.2) * u, MAP_COLORS.party, "#ffffff", u);
      if (big) drawHaloText(ctx, pm.name, x, y - 8 * u, MAP_COLORS.party, u);
    }

    // Mục tiêu nhiệm vụ đang theo dõi (bản đồ lớn): đường nét đứt từ mình tới đích (ghim đã vẽ cùng nhãn nền)
    if (big && here) {
      const t = questTarget;
      if (t) {
        ctx.strokeStyle = MAP_COLORS.npc;
        ctx.lineWidth = 1.5 * u;
        ctx.setLineDash([3 * u, 3 * u]);
        ctx.beginPath();
        ctx.moveTo(v.ox + this.predX * v.scale, v.oy + this.predY * v.scale);
        ctx.lineTo(v.ox + t.x * v.scale, v.oy + t.y * v.scale);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    // Dấu đích Dẫn đường (mục 152.2), vẽ SAU cùng để không bị chấm người / quái đè: vòng + vạch ngắm, ở bản đồ nhỏ lẫn lớn
    if (here && questTarget) {
      drawTargetMark(
        ctx,
        v.ox + questTarget.x * v.scale,
        v.oy + questTarget.y * v.scale,
        (big ? 5 : 3.6) * u,
        u,
      );
    }

    // Chính mình: mũi tên theo hướng nhìn (chỉ trên bản đồ mình đứng)
    if (here)
      drawMarkerMe(
        ctx,
        v.ox + this.predX * v.scale,
        v.oy + this.predY * v.scale,
        this.facing,
        (big ? 6 : 3.5) * u,
      );
  }

  private updatePlayerAnim(
    e: Entity,
    who: "me" | "other",
    angle: number,
    isMoving: boolean,
    dead = false,
    /** `base`: tốc độ cơ bản của người này (px / giây, `statsFor`); `meditating`: đang đả tọa. Chỉ dùng cho hình ghép. */
    ext?: { base: number; meditating: boolean },
  ) {
    angle = actAngle(e.act, this.time.now, angle);
    const dir = dirFromAngle(angle);
    // Máy trạng thái thuần (gfx/anim/player-anim.ts): gục > bị đánh > đánh > đi > đứng
    const clock = (e.playerAnim ??= newPlayerAnimClock());
    const state = playerAnimState(clock, this.time.now, {
      dead,
      slashUntil: Math.max(e.slashUntil ?? 0, e.act?.until ?? 0),
      moving: isMoving,
    });
    e.playerAnimState = state;
    // Ngoại hình theo lớp (cờ `?avatar=lop`): hàng ghép sẵn sàng thì phát nó; đang hiện bằng hình ghép mà hàng mới chưa xong thì giữ nguyên; còn lại rơi xuống đường cũ
    if (this.avatar && e.avatarLook) {
      // đang niệm chiêu thì hình ghép phát `cast_<tư thế>` (thay đòn đánh / đi / đứng, không đè gục / bị đánh); bản dựng sẵn vẫn theo `state`
      // vận tốc đo từ vị trí vẽ (làm mượt, có độ trễ vào / ra) để chọn `run` thay `walk`; không đo khi đứng yên (xoá về 0)
      const tr = (e.speedTrack ??= newSpeedTrack());
      const v = stepSpeedTrack(tr, e.root.x, e.root.y, this.time.now);
      tr.running = nextRunning(tr.running, isMoving ? v : 0, ext?.base ?? 0);
      const casting = e.cast !== undefined && this.time.now < e.cast.until;
      if (
        e.breakAnim &&
        (state !== "idle" || casting || !breakAnimActive(e.breakAnim, this.time.now))
      )
        this.dropBreakAnim(e); // bị ngắt là thôi hẳn, không phát lại từ đầu khi đứng yên
      e.flyAnim = stepFlyAnim(
        e.flyAnim,
        e.flying === true,
        isMoving,
        getQuality().reducedMotion,
        this.time.now,
      );
      const avState = avatarWantedState(state, e.cast, this.time.now, {
        fly: e.flyAnim && flyStateOf(e.flyAnim, isMoving),
        breaking: e.breakAnim !== undefined,
        meditating: ext?.meditating === true,
        running: tr.running,
      });
      // Tám phía khi gói có hàng chéo (kể cả đòn: vệt theo `vet` của bảng neo, `syncFxTrail`); bốn phía như cũ khi không (gói bản 1: hành vi KHÔNG đổi)
      const av = avatarDirFor(angle, dir, this.avatar.diagonals(e.avatarLook), e.dir8);
      e.dir8 = av.dir8;
      const f = this.avatar.frame(
        (e.avatarUser ??= {}),
        e.avatarLook,
        avState,
        av.dir,
        e.avatarShown === true,
        this.time.now,
        -(e.distMe ?? 0),
      );
      if (f.step === "use" && f.anim) {
        this.setAvatarShown(e, true);
        if (e.breakAnim) {
          if (f.state !== "dot_pha")
            this.dropBreakAnim(e); // gói không có tờ đột phá: phát hiệu ứng ngay, không chờ
          else {
            markBreakShown(e.breakAnim, this.time.now);
            if (breakFxDue(e.breakAnim, this.time.now)) {
              const fx = e.breakAnim.fx!;
              e.breakAnim.fx = undefined;
              fx();
            }
          }
        }
        const st = f.state ?? avState;
        if (e.act?.fresh && (st === "slash" || st.startsWith("cast_"))) {
          e.act.fresh = false;
          e.sprite.play(f.anim.key);
        } else if (e.sprite.anims.currentAnim?.key !== f.anim.key) {
          const n = this.anims.get(f.anim.key)?.frames.length ?? 0;
          const startFrame = carryStride(e.avatarState, st, e.sprite.anims.currentFrame?.index, n);
          e.sprite.play({ key: f.anim.key, startFrame });
        }
        e.avatarState = st;
        e.sprite.setFlipX(f.anim.flip);
        // vệt theo ĐÚNG hoạt ảnh thân đang phát (gói thiếu thân niệm chiêu thì thân lùi về `slash`, vệt cũng vậy)
        // dời hình theo khung (`doi`: lao tới, nhảy) TRƯỚC vệt: vệt đặt theo vị trí sprite đã dời nên bám theo thân
        this.syncFrameShift(e, f.state ?? avState, av.dir);
        this.syncFxTrail(e, who === "me", f.state ?? avState, dir, av.dir);
        this.syncFlight(e, f.state ?? avState, av.dir);
        return;
      }
      if (f.step === "keep") return;
      this.setAvatarShown(e, false);
      this.hideFxTrail(e);
      this.syncFlight(e, "", dir);
    }
    const prefix = e.animPrefix ?? who;
    const animKey = playerAnimKey(prefix, state, dir);
    // Giảm chuyển động: gục KHÔNG phát 4 khung đổ xuống, chỉ hiện thẳng khung xác nằm lại (nit của A ở #346)
    const deadFrame = `${prefix}-die-${PLAYER_DIE_FRAMES - 1}`;
    const deadTex = packOfPersona(prefix)?.key ?? ATLAS_KEY; // khung xác của thân Xianxia nằm trong gói của bộ đó, không ở atlas chính
    if (
      state === "die" &&
      animReducedMotion() &&
      this.textures.exists(deadTex) &&
      this.textures.get(deadTex).has(deadFrame)
    ) {
      if (e.sprite.frame.name !== deadFrame) {
        e.sprite.anims.stop();
        e.sprite.setTexture(deadTex, deadFrame);
      }
      e.sprite.setFlipX(false);
    } else if (this.anims.exists(animKey)) {
      if (e.sprite.anims.currentAnim?.key !== animKey) e.sprite.play(animKey, true);
      e.sprite.setFlipX(false);
    } else {
      e.sprite.setFlipX(Math.cos(angle) < 0);
    }
  }

  /**
   * Vệt chiêu bám neo (#2365 PR 3; chỉ khi cờ `?avatar=lop` bật): phát vệt của tờ `<state>` đúng khung thân đang phát (`anims.currentFrame`), đặt ô vệt lệch
   * `-lề` so với khung thân (tâm ô trùng tâm khung: cùng gốc quay `origin` quy đổi theo lề), lật theo hướng `left`, luôn NGAY TRÊN thân. Hiện nay chỉ `slash` có thân
   * (gói L0: idle / walk / slash); tư thế niệm chiêu tự chạy khi thân `cast_*` vào. Giảm chuyển động tắt hẳn; bậc Thấp chỉ người của mình; trần `FX_TRAIL_MAX`.
   */
  private syncFxTrail(
    e: Entity,
    isMe: boolean,
    state: string,
    dir: AvatarDir,
    /** Hướng của hình ghép (tám phía khi gói v2 có hàng chéo); thiếu thì như `dir`. */
    dirAv: AvatarDir | Dir8 = dir,
  ) {
    const store = this.fxStore;
    const idx = (e.sprite.anims.currentFrame?.index ?? 0) - 1; // chỉ số khung Phaser tính từ 1
    // Gói v2: MỖI khung bảng neo tự khai vệt (`vet`: tờ, cột, dời), tờ mới `-len` / `-cheo` cho hướng lên và hai góc chéo (`vetFrameV2`); gói bản 1: tra theo chỉ số khung thân như cũ.
    // Gói v2 mà khung không khai vệt thì KHÔNG vẽ (không lùi về cách cũ: chỉ số khung v2 không ứng với cột tờ cũ).
    let anim = "";
    let draw: VetFrame["draw"] | null = null;
    let ready: VetReady | null = null;
    let dx = 0;
    let dy = 0;
    const va = idx >= 0 && e.avatarLook ? this.avatar?.v2Anchors(e.avatarLook) : null;
    if (va) {
      const v = vetFrameV2({ old: store, plain: this.vetStore }, va, dirAv, state, idx);
      if (v) {
        anim = v.sheet;
        draw = v.draw;
        ready = v.ready;
        dx = v.dx;
        dy = v.dy;
      }
    } else if (store && idx >= 0) {
      const o = fxFrameOf(store, state, dir, idx);
      if (o) {
        anim = o.anim;
        draw = o.draw;
        ready = o.ready;
      }
    }
    // Hàm này chạy mỗi lần `updatePlayerAnim` cho MỌI người chơi: không có ô vệt thì thoát NGAY (không đếm), và đếm bằng vòng lặp (không dựng mảng mới trong vòng nóng)
    if (!draw || !ready) {
      this.hideFxTrail(e);
      return;
    }
    const q = getQuality();
    let active = 0;
    for (const o of this.fxShown) if (o !== e && o.root.active && o.fxTrail?.visible) active++;
    if (!fxTrailAllowed({ reducedMotion: q.reducedMotion, tier: q.tier, isMe, active })) {
      this.hideFxTrail(e);
      return;
    }
    const { sheet } = ready;
    // chiêu có hệ thì nhuộm ba sắc quy ước của tờ sang dải màu hệ (một texture cho mỗi cặp tờ x hệ, dựng lười MỘT lần); đòn đánh thường `slash` (và `slash-len`) giữ sắc gốc
    const element = anim === "slash" || anim.startsWith("slash-") ? undefined : e.castElement;
    const key = fxTextureKey(anim, element);
    if (!this.textures.exists(key)) {
      const image = tintedFxImage(ready, element);
      const c = document.createElement("canvas");
      c.width = image.w;
      c.height = image.h;
      c.getContext("2d")?.putImageData(
        new ImageData(new Uint8ClampedArray(image.data), image.w, image.h),
        0,
        0,
      );
      this.textures.addCanvas(key, c);
    }
    const tex = this.textures.get(key);
    const frame = `${draw.sx},${draw.sy}`;
    if (!tex.has(frame)) tex.add(frame, 0, draw.sx, draw.sy, draw.sw, draw.sh);
    const img = e.fxTrail ?? this.add.image(0, 0, key, frame);
    if (!e.fxTrail) {
      e.fxTrail = img;
      e.root.addAt(img, e.root.getIndex(e.sprite) + 1); // ngay trên thân, dưới nhãn tên / thanh máu
    } else if (img.texture.key !== key || img.frame.name !== frame) {
      img.setTexture(key, frame);
    }
    const s = e.sprite;
    img.setOrigin(
      (sheet.margin.x + s.originX * sheet.body.w) / sheet.cell.w,
      (sheet.margin.y + s.originY * sheet.body.h) / sheet.cell.h,
    );
    img
      .setPosition(s.x + dx * s.scaleX, s.y + dy * s.scaleY)
      .setScale(s.scaleX, s.scaleY)
      .setAlpha(s.alpha);
    img.setFlipX(draw.flipX).setVisible(true);
    this.fxShown.add(e);
  }

  /** Chỗ nhận độ dời khung đang tính (một đối tượng dùng lại: vòng nóng không cấp object). */
  private readonly shiftScratch: FrameShift = { x: 0, y: 0, lift: 0, bongX: 0, bongY: 0 };

  /**
   * Dời HÌNH theo khung của gói v2 (`doi` của bảng neo: chém lao tới, đâm phóng người, bậc cao nhảy lên): sprite lệch `(x, y - cao)`, bóng lệch `(dx + can, dy)` và KHÔNG theo `cao` nên người
   * rời đất còn bóng ở lại mặt đất. Chỉ là hình: vị trí thật, ô trúng đòn, nhãn / thanh máu không đổi. Giảm chuyển động hoặc gói bản 1 / khung không có `doi` thì về 0.
   */
  private syncFrameShift(e: Entity, state: string, dirAv: AvatarDir | Dir8) {
    const idx = (e.sprite.anims.currentFrame?.index ?? 0) - 1; // chỉ số khung Phaser tính từ 1
    const a = idx >= 0 && e.avatarLook ? this.avatar?.v2Anchors(e.avatarLook) : null;
    const s = this.shiftScratch;
    if (a && !getQuality().reducedMotion) frameShiftInto(s, a, dirAv, state, idx);
    else s.x = s.y = s.bongX = s.bongY = 0;
    this.applyFrameShift(e, s.x, s.y, s.bongX, s.bongY);
  }

  /** Áp độ dời mới lên sprite và bóng bằng PHẦN CHÊNH so với lần trước (đường khác như `stepTween` ghi `y` tuyệt đối đã cộng `doiY`). */
  private applyFrameShift(e: Entity, x: number, y: number, bx: number, by: number) {
    const px = e.doiX ?? 0;
    const py = e.doiY ?? 0;
    const pbx = e.doiBX ?? 0;
    const pby = e.doiBY ?? 0;
    if (x === px && y === py && bx === pbx && by === pby) return;
    e.sprite.x += x - px;
    e.sprite.y += y - py;
    if (e.shadow) {
      e.shadow.x += bx - pbx;
      e.shadow.y += by - pby;
    }
    e.doiX = x;
    e.doiY = y;
    e.doiBX = bx;
    e.doiBY = by;
  }

  /** Độ cao và phi kiếm của hàng vừa phát. Gọi SAU `syncFrameShift` (chỗ đứng dưới đất = chỗ sprite trừ độ dời khung và độ nhấc). */
  private syncFlight(e: Entity, state: string, dirAv: AvatarDir | Dir8) {
    const a = isFlyState(state) && e.avatarLook ? this.avatar?.v2Anchors(e.avatarLook) : null;
    const still = getQuality().reducedMotion; // `syncFrameShift` không dời khung: giữ độ nhấc cố định, kiếm đứng ở khung đầu
    e.flyRow = !!a && !still;
    this.setFlyLift(e, e.flying === true);
    const swords = this.flySwords;
    if (!swords) return;
    const pal = a && e.avatarLook ? this.avatar?.flySwordPalette(e.avatarLook) : null;
    if (!a || !pal) return swords.hide(e);
    const s = e.sprite;
    swords.sync(
      e,
      state,
      dirAv,
      still ? 0 : (s.anims.currentFrame?.index ?? 1) - 1,
      s.x - (e.doiX ?? 0) + a.foot[0] - s.originX * a.frame.w,
      s.y - (e.doiY ?? 0) - (e.flyLift ?? 0) + a.foot[1] - 1 - s.originY * a.frame.h,
      pal,
      this.time.now,
    );
  }

  private resetFrameShift(e: Entity) {
    if (e.doiX || e.doiY || e.doiBX || e.doiBY) this.applyFrameShift(e, 0, 0, 0, 0);
  }

  private hideFxTrail(e: Entity) {
    if (e.fxTrail?.visible) e.fxTrail.setVisible(false);
    this.fxShown.delete(e);
  }

  /** Đổi giữa hình ghép theo lớp và bản dựng sẵn: làm mới ngay độ lệch sprite / thanh máu / nhãn / màu nhuộm / thanh kiếm sau lưng (`applyPlayerEquip` đọc `avatarShown`). */
  private setAvatarShown(e: Entity, on: boolean) {
    if ((e.avatarShown === true) === on) return;
    e.avatarShown = on;
    if (!on) this.resetFrameShift(e); // bản dựng sẵn không có `doi`: trả sprite / bóng về chỗ cũ
    const p = e.pid === undefined ? undefined : this.state.players.get(e.pid);
    if (!p) return;
    e.lastEquipKey = undefined;
    this.applyPlayerEquip(e, p, e.pid === this.sid);
    e.sprite.y = e.spriteBaseY ?? -12; // `stepTween` chỉ ghi lại `y` khi đang nhấp nhô / co giãn: đứng yên thì phải đặt chỗ mới ngay (chân khớp mặt đất)
    e.sprite.y += e.flyLift ?? 0;
  }

  /**
   * Cập nhật ngoại hình nhân vật theo trang bị (weapon / robe / talisman).
   * Chỉ chạy khi khóa trang bị đổi để tránh vẽ lại mỗi frame.
   */
  private applyPlayerEquip(e: Entity, p: any, isMe: boolean) {
    const who = isMe ? "me" : "other";
    const weapon = p.weapon ?? "";
    const robe = p.robe ?? "";
    const talisman = p.talisman ?? "";
    const gender = genderOfPlayer(p); // NV-02: state công khai `Player.gender` (0 nam, 1 nữ); máy chủ cũ không gửi = nam
    const equipKey = `${weapon}|${robe}|${talisman}|${gender}`;
    const avatar = this.avatar;
    const grey = greyStageOf(p.grey); // tóc bạc theo tuổi (#3351): máy chủ cũ / cờ tắt không gửi = 0
    const fullKey = avatar ? `${equipKey}|${p.look ?? ""}|${grey}` : equipKey; // ngoại hình theo lớp đổi cả khi chỉ đổi `look` hoặc mức bạc
    if (e.lastEquipKey === fullKey) return;
    e.lastEquipKey = fullKey;
    if (avatar) e.avatarLook = avatar.lookKeyFor({ look: p.look, gender, robe, weapon, grey });
    if (avatar && isMe) ui.onMyLookChanged(); // bảng Ngoại trang đang mở: đọc lại `Player.look` vừa đổi

    // 1. Pháp bào + giới tính: ưu tiên bộ frame vẽ sẵn (robe-<id>[-nu]), không có thì thân: chibi `me` nhuộm màu pháp bào, còn thân Xianxia (`me-nu`) KHÔNG nhuộm (xoá tint bên dưới); thiếu ảnh nữ thì lùi về dáng nam
    // Áo có bản vẽ Xianxia (gói tải lười): xin khi thấy người NỮ (hoặc NAM khi cờ thân nam bật) mặc áo đó; về thì `applyBodyPack` làm mới ngoại hình
    const robePack = robePackFor(robe, gender, this.thanNamOn);
    if (robePack) this.wantPacks([robePack]);
    const look = playerLook(who, robe, gender, (k) => this.anims.exists(k), this.thanNamOn);
    e.animPrefix = look.prefix;
    // Thân Xianxia cao hơn chibi: dời sprite lên cho chân vẫn chạm bóng, thanh máu lên theo; KHÔNG nhuộm màu pháp bào (nhân màu lên thân vẽ sẵn làm tối / lệch màu; áo riêng theo NV-03 sau)
    // Đang hiện bằng hình ghép theo lớp: độ lệch theo BẢNG NEO (cỡ khung chưa chốt), nhãn tên dời lên theo phần cao thêm; không thì như cũ
    const layered = e.avatarShown ? (avatar?.offsets() ?? null) : null;
    const body = layered ?? bodyOffsets(look.prefix);
    e.spriteBaseY = body ? body.baseY : -12;
    e.bodyExtraH = body ? body.extraH : 0;
    if (avatar && e.label) e.label.y = layered ? layered.labelY : PLAYER_LABEL_Y;
    e.lastBarKey = undefined; // thanh máu vẽ lại ở vị trí mới
    if (look.bespokeRobe || body) {
      e.sprite.clearTint();
    } else {
      const robeDef = robe ? ITEM_BY_ID[robe] : undefined;
      if (robeDef) e.sprite.setTint(robeDef.color);
      else e.sprite.clearTint();
    }

    // 2. Vũ khí: vẽ thanh kiếm đeo sau lưng theo màu kiếm đang trang bị
    if (e.weaponVisual) {
      e.weaponVisual.clear();
      const wDef = weapon && !body ? ITEM_BY_ID[weapon] : undefined; // thân Xianxia đã mang kiếm trên người: không vẽ thêm thanh kiếm sau lưng
      if (wDef) {
        const bladeCol = wDef.color;
        const hiltCol = RARITY_COLORS[wDef.rarity] ?? 0xd8b868;
        e.weaponVisual.lineStyle(3, 0x1d1a16, 0.95);
        e.weaponVisual.strokeLineShape(new Phaser.Geom.Line(-11, -26, 9, -2));
        e.weaponVisual.lineStyle(2, bladeCol, 1);
        e.weaponVisual.strokeLineShape(new Phaser.Geom.Line(-10, -25, 8, -3));
        e.weaponVisual.lineStyle(2, hiltCol, 1);
        e.weaponVisual.strokeLineShape(new Phaser.Geom.Line(-13, -21, -6, -27));
        e.weaponVisual.fillStyle(hiltCol, 1);
        e.weaponVisual.fillCircle(-12, -27, 2);
        e.weaponVisual.setVisible(true);
      } else {
        e.weaponVisual.setVisible(false);
      }
    }

    // 3. Hộ phù: vòng hào quang nhỏ mang màu của hộ phù
    if (e.talismanRing) {
      const tDef = talisman ? ITEM_BY_ID[talisman] : undefined;
      if (tDef) {
        e.talismanRing
          .setFillStyle(tDef.color, 0.14)
          .setStrokeStyle(1.6, tDef.color, 0.8)
          .setVisible(!ui.isLowFx());
      } else {
        e.talismanRing.setVisible(false);
      }
    }
  }

  private syncPlayers(k: number, deltaMs: number) {
    const seen = this.seenIds;
    seen.clear();
    const lowFx = ui.isLowFx();
    const hideNames = ui.isHideNames();
    this.state.players.forEach((p: any, id: string) => {
      seen.add(id);
      const isMe = id === this.sid;
      const who = isMe ? "me" : "other";
      // Vị trí để vẽ: chính mình nhận x, y thật từ server; người khác nhận px, py (làm tròn, ~10 Hz, #80).
      // Server cũ chưa có px thì rơi về x, y: client chạy được với cả hai.
      const posX: number = isMe ? p.x : (p.px ?? p.x);
      const posY: number = isMe ? p.y : (p.py ?? p.y);
      let e = this.players.get(id);
      if (!e) {
        e = this.makeEntity(who, posX, posY, true);
        e.pid = id;
        if (isMe) {
          this.cameras.main.startFollow(e.root, true, 0.2, 0.2);
          this.tachNhanMinh(e);
        }
        this.players.set(id, e);
      }
      if (isMe) {
        // Bám sát vị trí đoán trước; làm mượt các lần chỉnh nhỏ từ server
        const kk = 1 - Math.exp(-30 * (deltaMs / 1000));
        const wantX = this.predX + this.corrX;
        const wantY = this.predY + this.corrY;
        if (this.snapMe) {
          // lệch lớn (mục 41.3): dịch chuyển tức thì, không lao ngang màn hình
          this.snapMe = false;
          e.root.x = wantX;
          e.root.y = wantY;
        } else {
          e.root.x += (wantX - e.root.x) * kk;
          e.root.y += (wantY - e.root.y) * kk;
        }
        e.root.setVisible(true);
        if (e.sprite.anims.isPaused) e.sprite.anims.resume();
        this.applyPlayerEquip(e, p, true);
        this.setFlyLift(e, p.fly);
        this.syncFlyButton(p.realm, p.fly);
        this.updatePlayerAnim(
          e,
          who,
          this.facing,
          this.moving && !p.dead && !p.meditating,
          Boolean(p.dead),
          { base: statsFor(p.realm, p.tier, p).speed, meditating: Boolean(p.meditating) },
        );
        this.stepTween(
          e,
          true,
          this.moving && !p.dead && !p.meditating,
          Boolean(p.dead),
          sinceStart(this.time.now, e.slashUntil ?? 0, SLASH_MS),
          this.playerHurtSince(e),
        );
        if (ui.isLimboOpen()) {
          ui.death(null);
        } else if (p.dead && (this.time.now < this.duelKoUntil || ui.isDuelActive())) {
          if (!this.duelKoUntil) {
            this.duelKoUntil = this.time.now + DUEL_KO_MS + 400;
          }
          const remSec = Math.max(1, Math.ceil((this.duelKoUntil - this.time.now) / 1000));
          ui.death(remSec, `Bị đánh gục, đứng dậy sau ${remSec}s`);
        } else if (
          this.time.now < this.dungeonFallUntil ||
          (p.dead && isDungeonMap(this.map.def.id))
        ) {
          if (!this.dungeonFallUntil) {
            this.dungeonFallUntil = this.time.now + DUNGEON_FALL_EXIT_MS;
          }
          const remSec = Math.max(1, Math.ceil((this.dungeonFallUntil - this.time.now) / 1000));
          ui.death(
            remSec,
            ui.isTowerActive()
              ? towerFallenDeathText(remSec, ui.getDungeonRewardsLeft())
              : dungeonFallenDeathText(remSec, ui.getDungeonRewardsLeft()),
            dungeonFallenSubText(),
          );
        } else {
          // Chết thường: nêu trấn của bản đồ HIỆN TẠI (server hồi sinh ở đó), không chép cứng tên trấn
          const left = p.dead
            ? Math.max(0, Math.ceil(5 - (this.time.now - (e as any).deadSince) / 1000))
            : null;
          ui.death(left, left === null ? undefined : respawnDeathText(this.map.townName, left));
        }
        if (p.dead && !(e as any).deadSince) (e as any).deadSince = this.time.now;
        if (!p.dead) {
          (e as any).deadSince = 0;
          // `duelEnd` và `dungeonFallen` tới TRƯỚC patch `dead = true`: khung xen giữa không được xoá mốc KO vừa đặt (chỉ xoá khi đã hết hạn)
          if (this.time.now >= this.duelKoUntil) this.duelKoUntil = 0;
          if (this.time.now >= this.dungeonFallUntil) this.dungeonFallUntil = 0;
        }
      } else {
        const dist = Math.hypot(posX - e.root.x, posY - e.root.y);
        e.tx = posX;
        e.ty = posY;
        e.root.x += (e.tx - e.root.x) * k;
        e.root.y += (e.ty - e.root.y) * k;
        if (!this.inView(e.root.x, e.root.y, 48)) {
          e.wasDead = undefined; // gục lúc khuất mắt: khi thấy lại không phát muộn
          if (e.root.visible) e.root.setVisible(false);
          if (e.sprite.anims.isPlaying) e.sprite.anims.pause();
          return;
        }
        if (!e.root.visible) e.root.setVisible(true);
        if (e.sprite.anims.isPaused) e.sprite.anims.resume();
        this.applyPlayerEquip(e, p, false);
        this.setFlyLift(e, p.fly);
        if (this.animDue(e))
          this.updatePlayerAnim(
            e,
            who,
            p.angle,
            dist > 1.5 && !p.dead && !p.meditating,
            Boolean(p.dead),
            { base: statsFor(p.realm, p.tier, p).speed, meditating: Boolean(p.meditating) },
          );
        this.stepTween(
          e,
          false,
          dist > 1.5 && !p.dead && !p.meditating,
          Boolean(p.dead),
          sinceStart(this.time.now, e.slashUntil ?? 0, SLASH_MS),
          this.playerHurtSince(e),
        );

        // Xác người khác nằm ~5 giây rồi mờ dần và ẩn (#150)
        if (p.dead) {
          if (!(e as any).deadSince) (e as any).deadSince = this.time.now;
          const deadAgeMs = this.time.now - (e as any).deadSince;
          if (deadAgeMs > 5000) {
            const fadeAlpha = Math.max(0, 0.35 * (1 - (deadAgeMs - 5000) / 1500));
            e.root.setAlpha(fadeAlpha);
            if (fadeAlpha <= 0) e.root.setVisible(false);
          } else {
            e.root.setAlpha(this.corpseAlpha(e));
          }
        } else {
          (e as any).deadSince = 0;
          e.root.setAlpha(1);
        }
      }
      // đang ngự kiếm thì bay TRÊN cây và nhà (#3969); đi bộ theo `y` như thường
      datSau(e.root, this.monsterDepth(e, e.flying === true, false));
      this.syncLifeMoment(e, id, Boolean(p.dead), Boolean(p.duel));
      const veil = isMe ? this.playerMoments?.veil(e.root) : undefined;
      if (isMe) {
        e.root.setAlpha(veil?.body ? 0 : p.dead ? this.corpseAlpha(e) : 1);
        // Dấu hiệu trạng thái của chính mình (TR, cả có lợi): máy chủ chỉ gửi danh sách cho chủ (`StatusMsg`), người khác không có `fx` công khai nên chỉ mình thấy hình.
        // Không dính gì thì `sync(..., 0)` chỉ tra một WeakMap (không cấp phát); huy hiệu DOM của mình vẫn là kênh chính, hình chỉ là dấu thêm trên thân.
        let mask = 0;
        let own: TrOwn | undefined;
        if (!this.status.empty) {
          const ids: string[] = [];
          own = { ids, sprite: e.sprite };
          for (const st of this.status.active(performance.now())) ids.push(st[0]);
          mask = statusMask(ids);
        }
        this.trLayer.sync(e.root, mask, PLAYER_RADIUS, own);
      }
      const showAura = Boolean(p.meditating && !lowFx);
      e.aura!.setVisible(showAura);
      if (showAura) {
        const s = 1 + 0.25 * this.auraWave;
        e.aura!.setScale(s, s).setAlpha(0.25 + 0.25 * this.auraWave);
        // Đốm sáng trôi lên theo ngân sách hiệu ứng (đông người đả tọa thì tự bị bỏ bớt, ưu tiên 0)
        const nextAt = nextMoteAt(e.nextMoteAt, this.time.now, Math.random());
        if (nextAt !== null) {
          e.nextMoteAt = nextAt;
          if (this.inView(e.root.x, e.root.y, 32))
            this.fx.play("meditate-mote", e.root.x, e.root.y + 10, {
              priority: motePriority(isMe),
            });
        }
      }
      if (e.talismanRing) {
        const showTalisman = Boolean(p.talisman && ITEM_BY_ID[p.talisman] && !lowFx);
        e.talismanRing.setVisible(showTalisman);
        if (showTalisman) {
          const s = 1 + 0.15 * this.talismanWave;
          e.talismanRing.setScale(s, s).setAlpha(0.14 + 0.31 * this.talismanWave);
        }
      }
      const distToMe = isMe ? 0 : Math.hypot(e.root.x - this.predX, e.root.y - this.predY);
      const showLabel =
        !veil?.label && labelVisible(isMe, hideNames, distToMe, getQuality().nameLabelRadius);
      this.syncShadow(e);
      e.label!.setVisible(showLabel);
      if (showLabel) {
        const label = playerLabelText({
          name: p.name,
          realm: realmLabel(p.realm, p.tier),
          sect: (p as any).sect,
          title: (p as any).title, // danh hiệu (M9.8, `Player.title` id ngắn); chỉ hiện khi cờ ?social=1
          duel: Boolean((p as any).duel),
          showTitle: this.socialOn,
        });
        if (label !== e.lastLabel) {
          e.label!.setText(label);
          e.lastLabel = label;
        }
      }
      this.drawBar(
        e,
        p.hp / p.maxHp,
        isMe ? 0x6ad06a : 0xd0a040,
        -PLAYER_BAR_Y - (e.bodyExtraH ?? 0),
        28,
        p.hp < p.maxHp || this.lockedTargetId === WorldScene.PLAYER_TARGET + id,
      );

      // Cập nhật máu đối thủ trong HUD quyết đấu nếu đang trong trận PK (M3.5, #218)
      if (ui.isDuelActive()) {
        const oppName = ui.getDuelOpponent();
        if (oppName && p.name.toLowerCase() === oppName.toLowerCase()) {
          ui.updateDuelOpponentHp(p.hp, p.maxHp);
        }
      }
    });
    for (const [id, e] of this.players)
      if (!seen.has(id)) {
        if (e.avatarUser) this.avatar?.unbind(e.avatarUser);
        this.fxShown.delete(e); // không giữ thực thể đã huỷ (nit của A ở #2401)
        this.trLayer.release(e.root); // hình trạng thái của mình (nếu có): huỷ + trả sổ
        e.root.destroy();
        this.players.delete(id);
      }
    this.avatar?.tick(this.time.now); // ghép các hàng đang chờ trong ngân sách + tải trang lên GPU (tối đa N trang mỗi khung)
  }

  /** Quái nằm ngay gốc vùng báo vừa nhận là con đang gồng: trong `ms` đó nó không được khuất sau cây (#2938). */
  private markWarning(m: { x: number; y: number; ms: number }) {
    const until = this.time.now + Math.min(m.ms, WARN_MAX_MS);
    for (const e of this.monsters.values())
      if (laNguonBaoDon(e.tx, e.ty, m.x, m.y)) e.warnUntil = Math.max(e.warnUntil ?? 0, until);
  }

  /** Xếp lớp theo `y`; trùm, quái đang gồng đòn (#2938) và con đang bị nhắm (#3919) thì nâng lên trên cây, nhà che nó (`LootDepth.unit`). Người đang ngự kiếm cũng đi đường này (`boss`). */
  private monsterDepth(e: Entity, boss: boolean, locked: boolean): number {
    const seeThrough = boss || locked || (e.warnUntil !== undefined && this.time.now < e.warnUntil);
    if (!seeThrough || !this.lootDepth) return e.root.y;
    // hình quái phủ phía trên chân như ở `stepOcclusion`: sprite đặt ở y = -12 so với gốc
    return this.lootDepth.unit(
      e.root.x,
      e.root.y,
      e.sprite.displayWidth / 2,
      12 + e.sprite.displayHeight / 2,
    );
  }

  /** Quái `e` vừa được nâng lên trên vật che: nhân vật của mình đứng trước nó thì nâng theo (#3919). Gọi sau `syncPlayers`, nơi đặt lại độ sâu mỗi khung. */
  private keepMeInFront(e: Entity): void {
    const q = e.root;
    if (q.depth <= q.y) return;
    const me = this.players.get(this.sid)?.root;
    if (!me) return;
    const z = nguoiTruocQuai(
      me.depth,
      me.x,
      me.y,
      { x: q.x, y: q.y, z: q.depth },
      e.sprite.displayWidth / 2,
      e.sprite.displayHeight / 2,
    );
    if (z !== me.depth) me.setDepth(z);
  }

  /** Tên của mình ra khung riêng để nổi lên trên cây, nhà chạm vào chữ (#3989): cây chếch phía trước che tên mà không che thân nên không mờ. Khung mất cùng `root`. */
  private tachNhanMinh(e: Entity): void {
    e.root.remove(e.label!);
    const nhan = this.add.container(e.root.x, e.root.y, [e.label!]);
    e.nhan = nhan;
    e.root.once("destroy", () => nhan.destroy());
  }

  /** Mỗi khung, sau khi thân mình đã có chỗ đứng và độ sâu cuối. */
  private xepNhanMinh(): void {
    const e = this.players.get(this.sid);
    if (!e?.nhan) return;
    const { x, y, alpha, depth } = e.root;
    const tren = this.lootDepth?.nhan(x, y, e.label!.width / 2) ?? y;
    datSau(e.nhan.setPosition(x, y).setAlpha(alpha), Math.max(depth, tren));
  }

  private syncMonsters(k: number) {
    const seen = this.seenIds;
    seen.clear();
    this.state.monsters.forEach((m: any, id: string) => {
      seen.add(id);
      let e = this.monsters.get(id);
      const def = MONSTER_BY_ID[m.kind];
      if (!e) {
        e = this.makeEntity(`mon-${m.kind}`, m.x, m.y, false, monsterShadow(def.radius), m.kind);
        e.monKind = m.kind;
        this.resetMonTint(e); // quái mượn hình (`MonsterKind.art.tint`): nhuộm màu riêng ngay từ lúc sinh
        this.monFx.want(m.kind);
        sound.prepareMon(m.kind, def.boss);
        if (def.boss) {
          const dist = Math.hypot(m.x - this.predX, m.y - this.predY);
          const settledMs = this.time.now - this.momentsFrom;
          this.bossMoments?.appear(
            m.kind,
            e.root,
            { dist, hp: m.hp, maxHp: m.maxHp, settledMs },
            this.time.now,
            e.shadow?.y, // bóng nằm ngang chân
          );
          this.wantBossMoments([m.kind]);
        }
        const monPack = packOfKind(m.kind);
        if (monPack) this.wantMonsterPack(monPack); // quái thuộc gói xuất hiện ở bản đồ khác (vd trùm thế giới): xin gói
        e.monAnim = newMonAnimClock();
        const motionPack = MOTION.packOfKind(m.kind);
        if (motionPack) this.wantMotionPack(motionPack); // loài có gói chuyển động ở bản đồ khác (vd trùm thế giới): xin gói
        this.attachMotion(e, id);
        if (QUAI_CHIM_NEN.has(m.kind)) e.vien = new VienQuai(this, e.root, e.sprite, m.kind);
        if (def.boss) {
          e.label = this.add
            .text(0, -(e.headR ?? def.radius) - 22, def.name, {
              fontFamily: '"Noto Serif", Georgia, serif',
              fontSize: "13px",
              color: "#ffb0a0",
              stroke: "#000",
              strokeThickness: 3,
            })
            .setOrigin(0.5);
          e.root.add(e.label);
        }
        this.monsters.set(id, e);
      }
      const headR = e.headR ?? def.radius;
      const elite = isElite(m.elite);
      if (elite !== !!e.elite) this.setMonsterElite(e, def, elite);
      const monDist = Math.hypot(m.x - e.root.x, m.y - e.root.y);
      e.tx = m.x;
      e.ty = m.y;
      e.root.x += (e.tx - e.root.x) * k;
      e.root.y += (e.ty - e.root.y) * k;
      if (!this.inView(e.root.x, e.root.y, 48)) {
        if (e.root.visible) e.root.setVisible(false);
        if (e.sprite.anims.isPlaying) e.sprite.anims.pause();
        return;
      }
      if (!e.root.visible) e.root.setVisible(true);
      if (e.sprite.anims.isPaused) e.sprite.anims.resume();
      // quái nhiều khung: chân đã chuyển động thật nên KHÔNG chạy hoạt ảnh Phaser cũ và KHÔNG nhún / co dãn thủ tục (chỉ giữ tư thế vận chiêu của trùm)
      if (e.motion) {
        if (this.animDue(e)) this.updateMotionFrame(e, this.time.now, e.root.x, e.root.y);
      } else if (this.animDue(e)) this.updateMonsterAnim(e);
      const pose = def.boss ? this.bossPose(e, id) : NEUTRAL_POSE;
      this.stepTween(
        e,
        false,
        !e.motion && monDist > 1.5,
        false,
        e.monAnim && !e.motion
          ? sinceStart(this.time.now, e.monAnim.attackUntil, monAnimMs("attack"))
          : -1,
        e.monAnim && !e.motion
          ? sinceStart(this.time.now, e.monAnim.hurtUntil, monAnimMs("hurt"))
          : -1,
        pose,
      );
      this.syncShadow(e);
      datSau(e.root, this.monsterDepth(e, !!def.boss, this.lockedTargetId === id));
      this.keepMeInFront(e);
      e.sprite.setFlipX(quayTrai(m.angle, e.sprite.flipX));
      e.vien?.sync(!!e.shadowOn); // sau mọi thay đổi của sprite; bậc Thấp tắt cùng bóng
      if (e.eliteAura) {
        // Nhịp chung của cảnh (không tween riêng từng con); giảm chuyển động thì đứng yên
        const pulse = eliteAuraPulse(this.auraWave, animReducedMotion());
        e.eliteAura.setScale(pulse.scale).setAlpha(pulse.alpha);
        e.eliteRing?.setScale(pulse.scale).setAlpha(pulse.alpha);
      }
      if (elite) this.hintEliteParty(m.kind, def.name);
      // Tinh anh: thanh máu to hơn, màu cam viền vàng, LUÔN hiện (kể cả khi đầy) để thấy từ xa
      this.drawBar(
        e,
        m.hp / m.maxHp,
        elite ? ELITE_STYLE.bar : 0xc0392b,
        -headR - 10,
        elite ? eliteBarWidth(def.radius) : Math.max(24, def.radius * 2),
        elite || m.hp < m.maxHp || this.lockedTargetId === id, // đang nhắm thì thấy thanh cả khi đầy máu (mục 124)
        elite,
      );
      // hình trạng thái (TR) thay chấm của trạng thái ĐÃ có hình; phần còn lại giữ chấm
      const trReady = this.trLayer.sync(e.root, typeof m.fx === "number" ? m.fx : 0, def.radius);
      this.syncMonsterStatus(e, m.fx, m.mark, headR, !!def.boss, trReady);
      if (def.boss) this.syncBossArmor(e, id, def.radius);
    });
    for (const [id, e] of this.monsters) {
      if (seen.has(id)) continue;
      this.trLayer.release(e.root); // hình trạng thái của quái này: huỷ + trả sổ (không để sót bản ghi khi `root` bị huỷ)
      e.vien?.sync(false); // gục: hình đổ rồi tan, không kéo theo viền
      this.stepTween(e, false, false, true, -1, -1); // gục: trả sprite về tỉ lệ gốc (nhát chí mạng đang nén dở thì không kẹt tỉ lệ lệch)
      if (e.bossGlow) {
        e.bossGlow = 0;
        this.resetMonTint(e); // trùm gục giữa lúc vận chiêu: không giữ ánh đỏ cam lên hình đổ (quái mượn hình thì về màu nhuộm riêng)
      }
      if (e.root.visible) {
        // gục: thanh máu và tên trùm ẩn ngay, không treo lơ lửng trên xác (#3970)
        e.bar.setVisible(false);
        e.label?.setVisible(false);
        // Quái biến khỏi state khi đang hiện trong màn hình = gục: tan thành điểm sáng (ngoài camera thì root ẩn, không vào đây)
        // Chỉ khi còn gần mình: quái rời vùng nhìn của server (xa hơn 1100 px) cũng biến khỏi state nhưng KHÔNG gục
        if (isMonsterDeath(Math.hypot(e.root.x - this.predX, e.root.y - this.predY))) {
          // Trùm nổ lớn hơn, quái Kim Đan đổi màu hạt, quái cũ như trước (gfx/fx/combat-fx.ts `planMonsterDeath`)
          // Trùm có tờ gục riêng (#2900) thì tờ đó thay hạt
          const death = planMonsterDeath(e.monKind);
          sound.mon(e.monKind, "guc", this.hearing(e.root.x, e.root.y));
          if (MONSTER_BY_ID[e.monKind ?? ""]?.boss) sound.bossDown();
          if (!this.bossMoments?.play(e.monKind, "fall", e.root, this.time.now, e.shadow?.y))
            this.fx.play(death.recipe, e.root.x, e.root.y - 8, {
              priority: death.priority,
              tint: death.tint,
            });
        }
        const dieKey = e.monKind ? monAnimKey(e.monKind, "die") : "";
        if (e.motion?.has("die") && !animReducedMotion()) {
          // quái nhiều khung: chơi chuỗi chết của chính loài (theo giờ, giữ khung cuối) rồi mờ dần
          const m = e.motion;
          const dieMs = m.dieMs();
          m.markDie(this.time.now);
          const draw = () => this.updateMotionFrame(e, this.time.now, e.root.x, e.root.y);
          draw();
          this.trackDying(e, [
            this.tweens.addCounter({ from: 0, to: 1, duration: dieMs, onUpdate: draw }),
            this.tweens.add({
              targets: e.root,
              alpha: 0,
              delay: dieMs,
              duration: 220,
              onComplete: () => this.endDying(e),
            }),
          ]);
        } else if (dieKey && e.monAnim && !animReducedMotion() && this.anims.exists(dieKey)) {
          // Gục: 4 khung (đổ bẹp, tan thành điểm sáng) rồi mờ dần
          e.monAnim.dying = true;
          e.monAnimState = "die";
          e.sprite.play(dieKey, true);
          this.trackDying(e, [
            this.tweens.add({
              targets: e.root,
              alpha: 0,
              delay: monAnimMs("die") - 60,
              duration: 220,
              onComplete: () => this.endDying(e),
            }),
          ]);
        } else {
          this.trackDying(e, [
            this.tweens.add({
              targets: e.root,
              alpha: 0,
              scale: 0.6,
              duration: 300,
              onComplete: () => this.endDying(e),
            }),
          ]);
        }
      } else {
        e.root.destroy();
      }
      this.monsters.delete(id);
      this.bossFx.forget(id);
      this.ctLayer.cancel(id, true); // trùm chết / bị gỡ: hình chiêu của nó (kể cả giáp đang lặp) không còn đáng vẽ
    }
  }

  /**
   * Thanh máu trùm (mục 42, T4 #873): chọn MỘT trùm (gần nhất trong tầm; bí cảnh luôn hiện trùm của run) từ state công khai rồi vẽ mô hình; không việc mỗi khung (~10 lần / giây).
   * Chỉ trùm ĐANG ĐÁNH / ở gần mới hiện thanh: 8 Hắc Giao rải bản đồ không thành 8 thanh.
   */
  private syncBossBar(now: number) {
    if (now < this.nextBossBarAt) return;
    this.nextBossBarAt = now + 100;
    const cands: BossCand[] = [];
    this.state.monsters.forEach((m: any, id: string) => {
      cands.push({ id, kind: m.kind, x: m.x, y: m.y, hp: m.hp, maxHp: m.maxHp });
    });
    const me = this.hasMe ? { x: this.predX, y: this.predY } : null;
    const pick = pickBossForBar(cands, me, { always: isDungeonMap(this.map.def.id) });
    this.bossNear = pick !== null;
    const model = pick ? this.bossFx.modelOf(pick, now) : null;
    this.bossLate = model !== null && model.phase > 0 && model.phase === model.phaseCount - 1;
    this.bossBar.update(model);
    // Hình chiêu trùm CT (#2987): trùm gần người chơi thì tải sẵn tờ của nó, để lần vận chiêu đầu tiên đã có hình
    if (pick) this.ctLayer.prefetch(pick.kind);
  }

  /** Phát hoạt ảnh theo máy trạng thái (gfx/anim/mon-anim.ts); chỉ đổi khi trạng thái đổi. */
  private updateMonsterAnim(e: Entity) {
    if (!e.monKind || !e.monAnim) return;
    const st = monAnimState(e.monAnim, this.time.now);
    if (e.monAnimState === st) return;
    e.monAnimState = st;
    const key = monAnimKey(e.monKind, st);
    if (this.anims.exists(key)) e.sprite.play(key, true);
  }

  private syncLoot() {
    if (!this.state.loot) {
      ui.pickupPrompt(null);
      return;
    }
    // Lần đồng bộ đầu tiên: đồ có sẵn trong vùng nhìn không nổ hạt "xuất hiện" cùng lúc
    if (this.lootFxFrom === 0) this.lootFxFrom = this.time.now + 1000;
    const seen = this.seenIds;
    seen.clear();
    let bestId: string | null = null;
    let bestDist = PICKUP_RANGE;
    let bestLabel: string | null = null;
    const me = this.me();
    const lowFx = ui.isLowFx();
    const party = ui.getParty();
    const partyNames = new Set(party.members.map((m) => m.name));

    this.state.loot.forEach((l: LootView, id: string) => {
      seen.add(id);
      const def = ITEM_BY_ID[l.itemId];
      const rarityColor = def ? RARITY_COLORS[def.rarity] : 0xc9c4b8;
      let le = this.loots.get(id);
      if (!le) {
        const root = this.add.container(l.x, l.y);
        const ring = this.add
          .circle(0, 2, 11, rarityColor, 0.18)
          .setStrokeStyle(1.8, rarityColor, 0.9);
        const texKey = this.textures.exists(`item-${l.itemId}`) ? `item-${l.itemId}` : "dot";
        const icon = this.add.image(0, -3, texKey);
        if (texKey === "dot" && def) icon.setTint(def.color);
        const hex = `#${rarityColor.toString(16).padStart(6, "0")}`;
        const label = this.add
          .text(0, -18, "", {
            fontFamily: '"Noto Serif", Georgia, serif',
            fontSize: "11px",
            color: hex,
            stroke: "#1d1a16",
            strokeThickness: 3,
          })
          .setOrigin(0.5);
        root.add([ring, icon, label]);
        le = { root, ring, icon, label, itemId: l.itemId, qty: 0, bac: def?.rarity ?? 0 };
        this.loots.set(id, le);
        if (this.time.now >= this.lootFxFrom && this.inView(l.x, l.y, 48)) {
          // Đồ xuất hiện: hạt màu theo độ hiếm (gfx/fx/world-fx.ts)
          const plan = planLootDrop(def?.rarity);
          this.fx.play(plan.recipe, l.x, l.y - 4, { priority: plan.priority, tint: plan.tint });
        }
      }

      const ownerPlayer = l.owner ? this.state.players.get(l.owner) : null;
      const isPartyOwned = ownerPlayer ? partyNames.has(ownerPlayer.name) : false;
      const canPickup = !l.owner || l.owner === this.sid || isPartyOwned;
      if (me && !me.dead && canPickup) {
        const d = Math.hypot(l.x - this.predX, l.y - this.predY);
        if (d <= bestDist) {
          bestDist = d;
          bestId = id;
          bestLabel = def?.name ?? "";
        }
      }

      if (!this.inView(l.x, l.y, 48)) {
        if (le.root.visible) le.root.setVisible(false);
        return;
      }
      if (!le.root.visible) le.root.setVisible(true);

      le.root.setPosition(l.x, l.y);
      if (le.z === undefined || le.zx !== l.x || le.zy !== l.y || le.zOf !== this.lootDepth) {
        le.zx = l.x;
        le.zy = l.y;
        le.zOf = this.lootDepth;
        // chồng nhau thì món hiếm hơn nằm trên
        le.z = (this.lootDepth?.at(l.x, l.y) ?? l.y - 2) + 2 * le.bac;
      }
      datSau(le.root, le.z);
      if (!le.halo && !lowFx) this.addLootHalo(le);
      le.halo?.setVisible(!lowFx);
      le.ring.setVisible(lowFx ? le.bac > 1 : !le.halo);
      le.icon.y = -3 - 3 * this.lootWave;
      if (!lowFx && def && lootGlints(def.rarity)) {
        const due = nextDueAt(
          le.nextGlintAt,
          this.time.now,
          glintIntervalMs(def.rarity),
          400,
          Math.random(),
        );
        if (due !== null) {
          le.nextGlintAt = due;
          this.fx.play("loot-glint", l.x + Phaser.Math.Between(-9, 9), l.y - 6, {
            tint: rarityTint(def.rarity),
          });
        }
      }
      if (le.qty !== l.qty) {
        le.qty = l.qty;
        const name = def?.name ?? l.itemId;
        le.label.setText(l.qty > 1 ? `${name} ×${l.qty}` : name);
        this.lootDirty = true;
      }
      // Đồ của người khác (trong 30 giây đầu) hiện mờ đi; đồ của mình hoặc đồng đội hiện rõ
      le.root.setAlpha(canPickup ? 1 : 0.35);
    });

    for (const [id, le] of this.loots) {
      if (seen.has(id)) continue;
      if (this.lastPickup?.id === id && this.time.now - this.lastPickup.at < 1200) {
        // Mình vừa nhặt món này: đốm màu độ hiếm bay lên
        const plan = planLootPickup(ITEM_BY_ID[le.itemId]?.rarity);
        this.fx.play(plan.recipe, le.root.x, le.root.y - 4, {
          priority: plan.priority,
          tint: plan.tint,
        });
        this.lastPickup = null;
      }
      le.root.destroy();
      this.loots.delete(id);
      this.lootDirty = true;
    }

    if (this.lootDirty || bestId !== this.nearestLootId) {
      this.lootDirty = false;
      chonNhan(this.loots.values(), bestId ? this.loots.get(bestId) : undefined);
    }
    this.nearestLootId = bestId;
    ui.pickupPrompt(bestLabel);
  }

  /** Áp cờ `blobShadows` của hồ sơ chất lượng cho bóng của thực thể (chỉ chạm tới đối tượng khi cờ đổi). */
  private syncShadow(e: Entity) {
    const on = getQuality().blobShadows;
    if (e.shadowOn === on) return;
    e.shadowOn = on;
    e.shadow?.setVisible(on);
  }

  /**
   * Vầng GIÁP của trùm `id` (`bossArmor`, T4 #873): vòng tròn xanh bao quanh thân suốt thời gian giáp, mờ dần khi sắp hết, nhịp chung của cảnh (`auraWave`); giảm chuyển động thì đứng yên.
   * Dựng lười MỘT lần, giáp hết thì ẩn. Hình tròn có viền (không chỉ màu) nên người mù màu vẫn thấy; chữ "Có giáp" trên thanh trùm là kênh chính.
   */
  private syncBossArmor(e: Entity, id: string, radius: number) {
    const a = this.bossFx.armorOf(id, this.time.now);
    if (!a) {
      if (e.armorAura?.visible) e.armorAura.setVisible(false);
      return;
    }
    if (!e.armorAura) {
      e.armorAura = this.add
        .circle(0, -radius * 0.35, radius + 16, 0x7fc4ff, 0.16)
        .setStrokeStyle(3, 0xdff2ff, 0.9);
      e.root.add(e.armorAura); // trên sprite: là vầng bao quanh, không phải bóng dưới chân
    }
    const pulse = animReducedMotion() ? 0.5 : this.auraWave;
    e.armorAura
      .setVisible(true)
      .setScale(1 + 0.05 * pulse)
      .setAlpha(Math.min(1, 0.35 + 0.65 * Math.min(1, a.frac * 3)) * (0.75 + 0.25 * pulse));
  }

  /** Trả màu của sprite quái về MÀU GỐC của nó: quái mượn hình có `art.tint` thì nhuộm lại màu đó, còn lại bỏ nhuộm. Quái đang vẽ bằng gói (nhiều khung, hoặc khung tĩnh của bậc Thấp) có hình RIÊNG đúng màu nên không nhuộm. */
  private resetMonTint(e: Entity): void {
    const tint =
      e.monKind && !e.motion && e.sprite.texture.key === ATLAS_KEY
        ? MONSTER_BY_ID[e.monKind]?.art?.tint
        : undefined;
    if (tint === undefined) e.sprite.clearTint();
    else e.sprite.setTint(tint);
  }

  /**
   * Tư thế gồng / đáp của trùm `id` lúc này (`boss-cast-anim.ts`) và áp ánh đỏ cam lên sprite (chỉ gọi `setTint` khi đổi bậc). Không vận chiêu: trung tính, trả sprite về màu gốc đúng một lần.
   */
  private bossPose(e: Entity, id: string): Readonly<BossCastPose> {
    const tm = this.bossFx.castTiming(id, this.time.now, BOSS_STRIKE_MS);
    const pose = tm ? bossCastPose(tm.elapsedMs, tm.castMs, animReducedMotion()) : NEUTRAL_POSE;
    const step = bossGlowStep(pose.glow);
    if (step !== (e.bossGlow ?? 0)) {
      e.bossGlow = step;
      if (step === 0) this.resetMonTint(e);
      else e.sprite.setTint(bossGlowTint(step));
    }
    return pose;
  }

  /**
   * Tween nhẹ mỗi khung (gfx/anim/tween.ts): nhấp nhô khi đi, co giãn khi đánh / bị đánh. Tắt khi giảm chuyển động, bậc Thấp, ở xa
   * (`tweenEnabled`); lúc tắt trả sprite về vị trí / tỉ lệ gốc đúng MỘT lần rồi không ghi gì nữa (không tốn mỗi khung).
   */
  private stepTween(
    e: Entity,
    me: boolean,
    moving: boolean,
    dead: boolean,
    strikeSince: number,
    hurtSince: number,
    pose: Readonly<BossCastPose> = NEUTRAL_POSE,
  ) {
    const near = me || (e.distMe ?? Number.POSITIVE_INFINITY) < FAR_ANIM_DIST;
    const base = spriteTween({
      enabled: tweenEnabled(getQuality(), near),
      nowMs: this.time.now,
      moving: moving && !e.flyAnim, // đứng trên kiếm: không nhún theo bước chân
      dead,
      strikeSince,
      hurtSince,
      phaseMs: (e.tweenPhase ??= Math.random() * WALK_BOB_PERIOD_MS),
    });
    // Trùm đang vận chiêu: gồng / đáp nhân lên tween nền (kể cả bậc Thấp / ở xa: đây là tín hiệu chiến đấu, không phải trang trí)
    const t = composeTween(base, pose);
    if (t === NEUTRAL_TWEEN) {
      if (!e.tweenActive) return;
      e.tweenActive = false;
    } else e.tweenActive = true;
    e.sprite.setScale(t.sx, t.sy);
    e.sprite.y = (e.spriteBaseY ?? 0) + t.dy + footPlant(e.sprite.height, t.sy) + (e.doiY ?? 0);
    e.sprite.y += e.flyLift ?? 0;
  }

  /** Độ đục của người đang gục (mình và người khác), theo mốc `deadSince`. */
  private corpseAlpha(e: Entity): number {
    return deadAlpha(this.time.now - ((e as any).deadSince || this.time.now), animReducedMotion());
  }

  /** Đã bao lâu kể từ lúc người chơi bắt đầu bị đánh (tween), -1 nếu không (mốc 0 = chưa từng, không tính từ đầu cảnh). */
  private playerHurtSince(e: Entity): number {
    const c = e.playerAnim;
    return c && c.pulseFrom > 0
      ? sinceStart(this.time.now, c.pulseFrom + HURT_PULSE_MS, HURT_PULSE_MS)
      : -1;
  }

  /** Thực thể ở xa (không phải mình) chỉ cập nhật trạng thái hoạt ảnh theo `farAnimHz` (gfx/anim/entity-lod.ts). */
  private animDue(e: Entity): boolean {
    const dme = Math.hypot(e.root.x - this.predX, e.root.y - this.predY);
    e.distMe = dme;
    const now = this.time.now;
    if (!animUpdateDue(now, e.lastAnimAt ?? -1e9, dme, getQuality().farAnimHz)) return false;
    e.lastAnimAt = now;
    return true;
  }

  private makeEntity(
    texture: string,
    x: number,
    y: number,
    isPlayer: boolean,
    shadowDims: ShadowDims = playerShadow(),
    monKind?: string,
  ): Entity {
    const root = this.add.container(x, y);
    // Quái thuộc atlas Hóa Thần: khung riêng nếu gói đã nạp, không thì khung bí danh ở atlas chính (`gfx/atlas-overlay.ts`)
    const atlasKey =
      monKind === undefined ? ATLAS_KEY : monAtlasKey(this.textures, ATLAS_KEY, monKind, texture);
    const hasAtlas = this.textures.exists(atlasKey) && this.textures.get(atlasKey).has(texture);
    const sprite = hasAtlas
      ? this.add.sprite(0, isPlayer ? -12 : 0, atlasKey, texture)
      : this.add.sprite(0, isPlayer ? -12 : 0, texture);
    const bar = this.add.graphics();
    const e: Entity = { root, sprite, bar, tx: x, ty: y, spriteBaseY: isPlayer ? -12 : 0 };
    // Bóng đốm dưới chân, vẽ DƯỚI mọi thứ khác của thực thể; hiện / ẩn theo hồ sơ chất lượng (syncShadow)
    e.shadow = this.add
      .image(0, shadowDims.y, SHADOW_KEY)
      .setDisplaySize(shadowDims.w, shadowDims.h)
      .setAlpha(SHADOW_ALPHA)
      .setVisible(false);
    if (isPlayer) {
      e.aura = this.add
        .ellipse(0, 6, 54, 22, 0xffe08a, 0.25)
        .setStrokeStyle(2, 0xffe08a, 0.7)
        .setVisible(false);
      e.talismanRing = this.add
        .circle(0, 4, 18, 0xffe08a, 0.14)
        .setStrokeStyle(1.6, 0xffe08a, 0.8)
        .setVisible(false);
      e.weaponVisual = this.add.graphics().setVisible(false);
      e.label = this.add
        .text(0, -54, "", {
          fontFamily: '"Noto Serif", Georgia, serif',
          fontSize: "12px",
          color: "#fff6dc",
          align: "center",
          stroke: "#1d1a16",
          strokeThickness: 3,
          lineSpacing: -2,
        })
        .setOrigin(0.5, 1);
      root.add([e.shadow, e.aura, e.talismanRing, e.weaponVisual, sprite, bar, e.label]);
    } else {
      root.add([e.shadow, sprite, bar]);
    }
    return e;
  }

  /**
   * Huy hiệu trạng thái có hại trên đầu quái từ `Monster.fx` (mặt nạ bit công khai, #559): chỉ vẽ lại khi mặt nạ ĐỔI (hiếm), Graphics dựng lười ở lần đầu cần.
   * Máy chủ cũ chưa có `fx` (undefined) hoặc giá trị rác thì coi như 0. Trùm có tên ở -radius-22 nên hàng chấm nằm cao hơn một nấc.
   */
  private syncMonsterStatus(
    e: Entity,
    fx: unknown,
    mark: unknown,
    radius: number,
    boss: boolean,
    /** mặt nạ bit các trạng thái ĐANG vẽ bằng hình TR (không vẽ chấm cho các bit này) */
    trReady = 0,
  ) {
    const mask = typeof fx === "number" && Number.isInteger(fx) && fx > 0 ? fx : 0;
    // DẤU hệ (`Monster.mark`, mục 51 CT2): chỉ số 1-9; máy chủ cũ chưa có trường (undefined) hoặc giá trị rác thì coi như 0. Nhớ dấu cuối còn thấy để vụ nổ combo biết màu
    // (máy chủ gỡ dấu cùng lúc đánh nên lúc `dmg.combo` tới state có thể đã về 0).
    const mk =
      typeof mark === "number" && Number.isInteger(mark) && mark >= 1 && mark <= 9 ? mark : 0;
    if (mk > 0) {
      e.lastMark = mk;
      e.lastMarkAt = this.time.now;
    }
    const ready = trReady & mask;
    // dấu hệ có hình (TR-16) thì đứng cuối hàng chấm thay vòng màu; chưa nạp / bậc Thấp thì vẫn vòng màu
    const markImg = this.trLayer.syncMark(e.root, mk);
    const key = ((mask * 16 + mk) * 128 + ready) * 2 + (markImg ? 1 : 0);
    if (key === (e.lastFx ?? 0)) return;
    e.lastFx = key;
    const all = pipsOf(mask & ~ready, mk);
    e.pipCount = all.length;
    e.pipText = pipsLabel(all);
    e.pipTop = all.length ? pipRowTop(radius, boss) + (markImg ? MARK_ICON_R - PIP_R - 2 : 0) : 0;
    const pips = markImg ? all.slice(0, -1) : all;
    const rowY = -radius - (boss ? PIP_ROW_Y_BOSS : PIP_ROW_Y);
    const row = markRow(pips.length);
    markImg?.setPosition(row.markX, rowY);
    if (pips.length === 0) {
      e.statusG?.clear().setVisible(false);
      return;
    }
    if (!e.statusG) {
      e.statusG = this.add.graphics();
      e.root.add(e.statusG);
    }
    e.statusG.setVisible(true);
    drawPips(e.statusG, pips, rowY, markImg ? row.pipDx : 0);
    e.pipDraws = (e.pipDraws ?? 0) + 1;
  }

  /** Cho script kiểm (`?debug`): huy hiệu đang hiện trên đầu một con quái. */
  public monsterPips(
    id: string,
  ): { n: number; text: string; visible: boolean; draws: number } | null {
    const e = this.monsters.get(id);
    if (!e) return null;
    return {
      n: e.pipCount ?? 0,
      text: e.pipText ?? "",
      visible: (e.pipCount ?? 0) > 0,
      draws: e.pipDraws ?? 0,
    };
  }

  private drawBar(
    e: Entity,
    frac: number,
    color: number,
    y: number,
    w: number,
    visible: boolean,
    edge = false,
  ) {
    const fillW = visible ? Math.round(w * Phaser.Math.Clamp(frac, 0, 1)) : -1;
    const key = visible ? fillW + color * 256 + (edge ? 1e10 : 0) : -1;
    if (e.lastBarKey === key) return;
    e.lastBarKey = key;
    const g = e.bar;
    g.clear();
    if (!visible) return;
    if (edge) {
      // Thanh của tinh anh cao 6 px có viền vàng 1 px (nổi hơn thanh 4 px của quái thường)
      g.fillStyle(0x000000, 0.7).fillRect(-w / 2 - 1, y - 1, w + 2, 6);
      g.fillStyle(color, 1).fillRect(-w / 2, y, fillW, 4);
      g.lineStyle(1, ELITE_STYLE.barEdge, 0.95).strokeRect(-w / 2 - 1, y - 1, w + 2, 6);
      return;
    }
    g.fillStyle(0x000000, 0.55).fillRect(-w / 2, y, w, 4);
    g.fillStyle(color, 1).fillRect(-w / 2, y, fillW, 4);
  }

  /**
   * Bật / tắt dấu hiệu tinh anh trên một con quái (M7.3 bước 6, `Monster.elite`): vòng sáng dưới chân (dựng lười MỘT lần, chèn dưới sprite) và thanh máu to luôn hiện.
   * KHÔNG có chữ trên đầu (QUYET_DINH_M3 mục 125), nên vòng gồm nền cam viền sẫm + nét sáng bên trong để thấy trên mọi nền đất. Cờ chỉ đổi hiếm (đặt một lần lúc sinh) nên chỗ này không nóng.
   */
  private setMonsterElite(e: Entity, def: MonsterKind, elite: boolean) {
    e.elite = elite;
    e.lastBarKey = undefined; // thanh máu vẽ lại đúng kiểu
    if (elite && !e.eliteAura) {
      const d = eliteAuraDims(def.radius);
      e.eliteAura = this.add
        .ellipse(0, d.y, d.w, d.h, ELITE_STYLE.auraFill, 0.55)
        .setStrokeStyle(3, ELITE_STYLE.auraEdge, 1);
      e.eliteRing = this.add
        .ellipse(0, d.y, d.w - 5, d.h - 5)
        .setStrokeStyle(2, ELITE_STYLE.auraLine, 1);
      e.root.addAt(e.eliteAura, 1); // dưới sprite, trên bóng
      e.root.addAt(e.eliteRing, 2);
    }
    e.eliteAura?.setVisible(elite);
    e.eliteRing?.setVisible(elite);
  }

  /**
   * Tinh anh vừa vào khung hình: nhắc "nên đi đội" MỘT lần mỗi loài mỗi phiên, bỏ qua nếu đã đi đội (`EliteHintGate`).
   * Gọi mỗi khung cho từng tinh anh đang thấy (tối đa vài con): `take` chỉ tra một Set nhỏ nên không nóng.
   */
  private hintEliteParty(kind: string, name: string) {
    if (this.eliteHints.take(kind, ui.getParty().members.length))
      ui.toast({ text: eliteSightText(name), tone: "info" });
  }

  // ---------------- Hiệu ứng ----------------

  /** Chip "Thu" mỗi khung: chỉ đọc sổ trận (`tranZones`, đồng hồ `time.now` như lúc nhận tin); sổ trống / không có trận của mình thì ẩn. */
  private stepTran(): void {
    const key = this.me()?.name.toLowerCase();
    const now = this.time.now;
    let mine: ChipTran | undefined;
    if (key)
      for (const z of this.tranZones.conHan(now))
        if (z.owner === key) {
          mine = { loai: z.loai, left: z.het - now };
          break;
        }
    this.tranChip.sync(mine);
  }

  private stepTransientFx(now: number) {
    // 0. Báo trước đòn + đạn của quái: vẽ lại theo đồng hồ cảnh (vị trí đạn tính từ lúc bắn, không từ khung)
    this.bossMoments?.update(now);
    // hàng chờ thường trống: khỏi đọc DOM (`isWorldCovered`) mỗi khung
    if (!this.momentQueue.empty) {
      const mine = this.players.get(this.sid)?.root;
      const busy = !mine || this.playerMoments?.busy(mine) === true; // trả rồi nhận nhiệm vụ kế: phát lần lượt
      const waiting = this.momentQueue.take(
        now,
        busy || this.isReconnecting || ui.isWorldCovered(),
      );
      if (waiting === "portalOut") this.aimTransition();
      if (waiting) this.playPlayerMoment(waiting, this.sid);
    }
    this.playerMoments?.update(now);
    this.monFx.update(now);
    this.telegraphs.update(now);
    this.pbolts.update(now);
    this.windups.update(now);
    this.persists.update(now);
    this.hu.update(now);
    this.ctLayer.update(now);
    this.auras.update(now);

    // 1. Vệt chém (180ms)
    for (let i = this.activeSlashes.length - 1; i >= 0; i--) {
      const it = this.activeSlashes[i];
      const p = (now - it.start) / 180;
      if (p >= 1) {
        it.g.setVisible(false);
        this.slashPool.push(it.g);
        const last = this.activeSlashes.pop()!;
        if (i < this.activeSlashes.length) this.activeSlashes[i] = last;
      } else {
        it.g.setAlpha(1 - p).setScale(1 + 0.15 * p);
      }
    }

    // 2. Kiếm khí (bay 220ms + mờ dần 120ms = 340ms)
    for (let i = this.activeSwords.length - 1; i >= 0; i--) {
      const it = this.activeSwords[i];
      const elapsed = now - it.start;
      if (elapsed >= 340) {
        it.img.setVisible(false);
        this.swordPool.push(it.img);
        const last = this.activeSwords.pop()!;
        if (i < this.activeSwords.length) this.activeSwords[i] = last;
      } else if (elapsed <= 220) {
        const p = elapsed / 220;
        it.img.setPosition(it.x0 + it.dx * p, it.y0 + it.dy * p).setAlpha(1);
      } else {
        it.img.setPosition(it.x0 + it.dx, it.y0 + it.dy).setAlpha(1 - (elapsed - 220) / 120);
      }
    }

    // 3. Chữ sát thương bay lên + hạt: lõi hiệu ứng (gfx/fx; giảm chuyển động theo hồ sơ chất lượng)
    this.fx.update(now);
    this.layoutLight();
    this.emitWeather(now);
    this.stepFog(now);
    this.stepWater(now);
  }

  /** Tin `dmg`: chữ bay + âm thanh, và đánh dấu "bị đánh" cho quái / người chơi bị trúng (hoạt ảnh bị đánh, M5.2 #328). */
  private onDmg(m: DmgMsg) {
    if (m.target === this.sid) {
      this.recordCombat();
    }
    if (!m.toPlayer) this.recentHit.set(m.target, this.time.now);
    if (m.toPlayer) this.telegraphs.boltHit(m.x, m.y + 20, this.time.now); // máy chủ gửi y cao hơn chân 20 px (chỗ hiện số)
    if (!this.inView(m.x, m.y, 96)) return;
    if (m.toPlayer) this.monFx.hitAt(m.x, m.y + 20, this.time.now);
    if (!animReducedMotion()) {
      if (m.toPlayer) {
        const pe = this.players.get(m.target);
        if (pe)
          markPlayerHurt(
            (pe.playerAnim ??= newPlayerAnimClock()),
            this.time.now,
            Math.max(pe.slashUntil ?? 0, pe.act?.until ?? 0),
            // đang niệm thì chỉ co giãn: tư thế giật lùi chen vào sẽ làm động tác niệm chạy lại từ đầu
            pe.cast && this.time.now < pe.cast.until
              ? 0
              : this.bodyMs(pe, "hurt", playerAnimMs("hurt")),
          );
      } else {
        const mon = this.monsters.get(m.target);
        if (mon?.monAnim) markMonHurt(mon.monAnim, this.time.now);
        if (mon?.motion && !animReducedMotion()) mon.motion.markHurt(this.time.now);
      }
    }
    this.onHitFx(m);
    sound.hit(m.crit);
    if (m.combo === true) {
      // đòn ĂN COMBO (mục 51, CT11b): vụ nổ dấu ngay chỗ trúng, màu theo hệ của dấu vừa bị gỡ (nhớ từ `syncMonsterStatus`, tối đa 2 giây trước)
      const e = m.toPlayer ? undefined : this.monsters.get(m.target);
      const fresh = e?.lastMarkAt !== undefined && this.time.now - e.lastMarkAt < 2000;
      this.playFxPoints(
        planComboBurst({
          x: m.x,
          y: m.y,
          markIndex: fresh ? e?.lastMark : 0,
          mine: !m.toPlayer && this.recentHit.has(m.target),
          emitterBudget: getQuality().emitterBudget,
        }),
      );
    }
  }

  private onFx(m: FxMsg) {
    if ((m.kind === "slash" || m.kind === "sword") && m.by === this.sid) return; // đã vẽ ngay khi bấm
    switch (m.kind) {
      case "slash": {
        this.markAttack(this.players.get(m.by), m.angle);
        if (!this.inView(m.x, m.y, 110)) return;
        const attacker = this.state?.players?.get(m.by);
        return this.fxSlash(m.x, m.y, m.angle, this.weaponColorFor(attacker, 0xdfe8f0));
      }
      case "sword": {
        this.markAttack(this.players.get(m.by), m.angle);
        if (!this.inView(m.x, m.y, m.range + 96)) return;
        const attacker = this.state?.players?.get(m.by);
        return this.fxSword(m.x, m.y, m.angle, m.range, this.weaponColorFor(attacker, 0xffffff));
      }
      case "mslash": {
        const mon = this.monsters.get(m.by);
        if (mon?.monAnim && !animReducedMotion()) markMonAttack(mon.monAnim, this.time.now);
        if (mon?.motion && !animReducedMotion()) mon.motion.markAttack(this.time.now);
        if (!this.inView(m.x, m.y, 96)) return;
        sound.mon(mon?.monKind, "danh", this.hearing(m.x, m.y));
        if (this.monFx.strike(mon, m.x, m.y, m.angle, this.time.now)) return;
        return this.fxMonSlash(m.x, m.y, m.angle, mon?.monKind);
      }
      case "cast": {
        // Dùng chiêu (M7.7, #508): hạt theo hình / hệ của chiêu (`cast-fx.ts`); client chỉ vẽ, kết quả đánh do máy chủ quyết định
        const def = skillOf(m.skill);
        if (!def) return; // id lạ: bỏ qua
        // CHIÊU VẬN (`windupMs`, CT5 lát 2): `fx cast` là lúc BẮT ĐẦU vận; máy chủ đáp (sát thương + hiệu ứng hình) sau `windupMs`. Vẽ vòng tụ khí ngay, hoãn tiếng + hạt đáp
        // tới hết `windupMs` (WindupLayer gọi `onWindupRelease`), bỏ nếu người vận chết / rời vùng nhìn / (của mình) bị choáng.
        const wind = planWindup(m, def, m.by === this.sid);
        if (wind !== null) {
          this.windups.begin(wind, this.time.now);
          return;
        }
        return this.castVisuals(def, m.by, m.x, m.y, m.angle, m.range, m.lv);
      }
      case "chain": {
        // Sét lan (mục 51, CT11b): tia nối tiếp từng đoạn giữa các mục tiêu máy chủ đã chọn, màu theo hệ; client chỉ vẽ, sát thương đã có `dmg`. Tin hỏng: bỏ cả tin
        const def = skillOf(m.skill);
        const pts = parseChainPts(m.pts);
        if (!def || !pts) return;
        if (!this.inView(m.x, m.y, 480)) return;
        // Hình chiêu vẽ riêng (HU) nếu tờ đã sẵn: một sprite cho mỗi đoạn; hạt bên dưới VẪN phát
        this.hu.playChain({ skill: def.id, pts, mine: m.by === this.sid, now: this.time.now });
        return this.playFxPoints(
          planChainFx({
            skill: def,
            pts,
            mine: m.by === this.sid,
            emitterBudget: getQuality().emitterBudget,
          }),
        );
      }
      case "pbolt": {
        // Đạn của người chơi (mục 51, CT11b bước 2): MỖI tin là một đoạn thẳng máy chủ đã tính (tới ô chặn / trúng / hết tầm); nảy là một tin MỚI từ chỗ nảy. Client chỉ
        // bay hình theo `speed` / `angle` trong `ms` rồi bụi ở cuối đoạn; sát thương đã có `dmg`. Tin hỏng / chiêu lạ / ngoài tầm nhìn: bỏ, không lỗi.
        const def = skillOf(m.skill);
        const p = parsePBolt(m);
        if (!def || !p) return;
        const end = pboltEnd(p);
        // nhìn thấy khi điểm đầu HOẶC điểm cuối trong tầm (đạn bay ngang màn hình)
        if (!this.inView(p.x, p.y, 480) && !this.inView(end.x, end.y, 480)) return;
        const plan = pboltPlan(p, def.element, p.by === this.sid);
        // Hình chiêu vẽ riêng (HU): tờ sẵn + có pha bay / trúng thì sprite thay Graphics của viên này (hạt cuối đoạn bên dưới vẫn phát)
        plan.hu = this.hu.playBolt({
          skill: def.id,
          seg: p,
          mine: plan.mine,
          now: this.time.now,
        });
        this.pbolts.add(plan, this.time.now);
        return this.playFxPoints(planPBoltEnd(plan));
      }
      case "zone":
      case "trap":
      case "totem":
      case "aura": {
        // Vật thể bền (mục 51, CT11b bước 3b): MỘT tin lúc dựng (id tăng theo phòng, tâm, bán kính, tồn tại tối đa `ms`); hết `ms` thì lớp tự tắt, `fxEnd` chỉ báo kết thúc sớm.
        // Bẫy chờ `armMs` của chiêu rồi mới sáng. Tin hỏng / chiêu lạ / ngoài tầm nhìn: bỏ, không lỗi. Người vào vùng nhìn SAU lúc dựng không nhận tin nên không thấy (chấp nhận).
        const def = skillOf(m.skill);
        const p = parsePersist(m);
        if (!def || !p) return;
        const near = p.kind === "aura" ? (this.persistAnchor(p.by, false) ?? p) : p;
        if (!this.inView(near.x, near.y, p.r + 160)) return;
        const plan = persistPlan(p, def, p.by === this.sid);
        // thêm TRƯỚC (vượt trần thì thả sprite của cái bị thay), rồi xin sprite HU cho vùng mới: tờ sẵn thì `PersistLayer` chỉ còn vẽ vòng biên, chưa sẵn thì giữ hình Graphics đầy đủ
        this.persists.add(plan, this.time.now);
        this.hu.playPersist({
          skill: def.id,
          kind: p.kind,
          id: p.id,
          x: near.x, // hào quang: chỗ người dùng đứng LÚC NÀY; loại khác: tâm của tin
          y: near.y,
          r: p.r,
          ms: p.ms,
          mine: plan.mine,
          now: this.time.now,
        });
        return;
      }
      case "fxEnd": {
        // Vật thể bền kết thúc SỚM: `pop` (bẫy nổ) thì vòng nổ + bụi tại chỗ bẫy, `gone` thì mờ dần. `id` không giữ (vào vùng nhìn sau lúc dựng / đã bị thay) thì bỏ qua.
        const e = parsePersistEnd(m);
        if (!e) return;
        const ended = this.persists.endOne(e.id, e.why, this.time.now);
        this.hu.endPersist(e.id, e.why, this.time.now);
        if (ended && e.why === "pop")
          this.playFxPoints(planPersistPop(ended.plan, ended.x, ended.y));
        return;
      }
      case "warn":
        // Báo trước đòn của quái (M7.7, #508): vùng tô đặc lớn dần tới lúc đòn đáp xuống; client chỉ vẽ, máy chủ quyết định trúng / trượt
        // Đếm tới "đầy" rút ngắn theo RTT (`net-latency.ts`, #873): cùng một nguồn RTT với thanh gồng của trùm bên dưới
        if (this.telegraphs.warn(m, this.time.now, this.rttMs())) this.markWarning(m);
        // Hình chiêu trùm CT (#2987): tâm vùng của chiêu rơi tại chỗ / vũng / dịch chuyển, hoặc một vòng mưa; `CtLayer` tự đối chiếu với `bossCast` đang chờ
        if (m.shape === "circle")
          this.ctLayer.onWarn({
            x: m.x,
            y: m.y,
            r: m.r,
            ms: m.ms,
            shownMs: warnShownMs(m.ms, this.rttMs()),
            now: this.time.now,
          });
        return;
      case "bossCast":
        // Trùm bắt đầu vận chiêu (mục 42): tên chiêu lên thanh máu trùm; vùng cảnh báo trên đất do `fx` `warn` đi kèm lo.
        // `ms` rút ngắn đúng như vùng báo (`warnShownMs`, cùng RTT): thanh tiến độ + hoạt ảnh gồng đầy cùng lúc với vành khuyên / nón / đường
        this.bossFx.onCast(
          m.by,
          m.ability,
          warnShownMs(m.ms, this.rttMs()),
          this.time.now,
          this.state.monsters.get(m.by)?.hp, // khí huyết lúc bắt đầu vận: chiêu hồi máu cho biết đội đã dồn bao nhiêu để cắt
        );
        this.bossCastSound(m);
        // Hình chiêu trùm CT (#2987): hiện đúng lúc đòn nổ; `angle` thiếu (máy chủ cũ) = 0
        this.ctLayer.onCast({
          by: m.by,
          boss: this.monsters.get(m.by)?.monKind ?? "",
          ability: m.ability,
          x: m.x,
          y: m.y,
          angle: m.angle,
          ms: m.ms,
          shownMs: warnShownMs(m.ms, this.rttMs()),
          now: this.time.now,
        });
        return;
      case "bossPhase":
        // Trùm chuyển giai đoạn: thanh chớp + rung nhẹ khung hình (bỏ rung khi giảm chuyển động)
        this.bossFx.onPhase(m.by, this.time.now);
        // máy chủ bỏ chiêu đang vận khi sang giai đoạn mới (`enterPhase`): hình chiêu chưa nổ không được nổ
        this.ctLayer.cancel(m.by);
        if (!getQuality().reducedMotion && this.inView(m.x, m.y, 240))
          shakeCamera(this.cameras.main, 320, 0.004);
        if (this.inView(m.x, m.y, 240)) {
          const boss = this.monsters.get(m.by);
          if (boss)
            this.bossMoments?.play(boss.monKind, "phase", boss.root, this.time.now, boss.shadow?.y);
        }
        if (this.inView(m.x, m.y, BOSS_SFX_VIEW))
          if (!sound.mon(this.monsters.get(m.by)?.monKind, "gam", this.hearing(m.x, m.y)))
            sound.boss("phase", undefined, this.hearing(m.x, m.y));
        return;
      case "bossEnrage":
        this.bossFx.onEnrage(m.by, this.time.now);
        sound.mon(this.monsters.get(m.by)?.monKind, "gam");
        sound.boss("enrage"); // một lần duy nhất (bí cảnh), cả đội cần nghe dù đang đứng xa
        return;
      case "bossArmor":
        // Trùm dựng giáp (mục 42, T4): chữ "Có giáp" + đếm ngược trên thanh trùm, vầng giáp quanh thân (`syncBossArmor`), số bay xanh nhạt (`planHitNumber`); `fx` hỏng bị bỏ ở `onArmor`
        this.bossFx.onArmor(m.by, m.ms, m.mult, this.time.now);
        if (this.inView(m.x, m.y, BOSS_SFX_VIEW)) {
          this.fx.play("boss-armor", m.x, m.y - 8, { priority: 1 });
          sound.boss("armor", undefined, this.hearing(m.x, m.y));
        }
        return;
      case "bossHeal":
        // Kết quả chiêu hồi máu của trùm (#1606): dòng "Trùm hồi +N" / "Đã CẮT hồi máu" trên thanh trùm vài giây; vận công đã hiện qua `bossCast` (tên chiêu + thanh gồng + chữ nhắc cắt)
        this.bossFx.onHeal(m.by, m.state, m.amount, this.time.now);
        // chiêu hồi máu bị CẮT: dừng hình vận công
        if (m.state === "cut") this.ctLayer.cancel(m.by);
        return;
      case "bossSummon":
        // Trùm gọi quái con: chữ "Gọi N quái con" trên thanh trùm + hồn bốc lên ở chỗ trùm đứng + tiếng; quái con tự hiện qua state như quái thường
        this.bossFx.onSummon(m.by, m.n, this.time.now);
        if (this.inView(m.x, m.y, BOSS_SFX_VIEW)) {
          this.fx.play("boss-summon", m.x, m.y - 8, { priority: 1 });
          sound.boss("summon", undefined, this.hearing(m.x, m.y));
        }
        return;
      case "bolt":
        // Đạn tầm xa của quái: client tự bay theo `speed` / `angle` tới hết `range` (đạn không là state)
        this.telegraphs.bolt(m, this.time.now);
        if (this.inView(m.x, m.y, 160)) sound.bolt(m.element, this.hearing(m.x, m.y));
        return;
      case "levelup":
        if (m.major) this.markBreakthrough(this.players.get(m.by));
        return this.fxLevelUp(m.x, m.y, m.major, m.by);
      case "breakfail":
        if (!this.inView(m.x, m.y, 120)) return;
        return this.fxBreakFail(m.x, m.y, m.by);
    }
  }

  /**
   * Tiếng của trùm khi vận chiêu (`sfx-recipes.ts` `bossSfx`): tiếng gồng ngay lúc báo, tiếng đòn rơi đúng lúc đáp (`ms` sau), sắc theo hệ của chiêu. Chỉ khi trùm trong / sát tầm nhìn
   * (`BOSS_SFX_VIEW`). Người đã rời cảnh giữa chừng thì tiếng đòn rơi bị huỷ cùng đồng hồ cảnh.
   */
  private bossCastSound(m: { by: string; x: number; y: number; ability: string; ms: number }) {
    if (!this.inView(m.x, m.y, BOSS_SFX_VIEW)) return;
    const el = bossAbilityElement(this.state.monsters.get(m.by)?.kind, m.ability);
    sound.boss("cast", el);
    const ms = Number.isFinite(m.ms) ? Math.min(Math.max(m.ms, 0), 8000) : 0;
    this.time.delayedCall(ms, () => {
      if (this.inView(m.x, m.y, BOSS_SFX_VIEW)) sound.boss("strike", el, this.hearing(m.x, m.y));
    });
  }

  private fxSlash(x: number, y: number, angle: number, color: number, scale = 1, mine = false) {
    // cùng gốc với phép xét trúng của máy chủ (mục 128); nhìn lên thì gốc cao hơn đầu (mục 106.4)
    const goc = attackOrigin(x, y, angle);
    const { range, arc } = SKILLS.slash;
    this.drawSlash(goc.x, goc.y, y, angle, range, arc, scale, color);
    // Tia lửa ở hai đầu cung (gfx/fx/skill-fx.ts); đòn của yêu thú (scale < 1) không thêm
    if (scale >= 1)
      this.playFxPoints(
        planSlashEdges(
          goc.x,
          goc.y,
          angle,
          SKILLS.slash.range,
          SKILLS.slash.arc,
          mine,
          color,
          slashEdgesFor(getQuality().emitterBudget),
        ),
      );
  }

  /** Đòn gần của trùm / quái chưa có tờ vệt: cung dừng đúng tầm của loài (mục 128). */
  private fxMonSlash(x: number, y: number, angle: number, kind: string | undefined) {
    const { range, arc } = monSlash(kind);
    this.drawSlash(x, y - ATTACK_LIFT, y, angle, range, arc, MON_SLASH_SCALE, 0xff6050);
  }

  private drawSlash(
    x: number,
    y: number,
    depthY: number,
    angle: number,
    range: number,
    arc: number,
    scale: number,
    color: number,
  ) {
    const g = this.slashPool.pop() ?? this.add.graphics();
    g.clear();
    g.setPosition(x, y)
      .setDepth(depthY + 1)
      .setAlpha(1)
      .setScale(1)
      .setVisible(true);
    // Hình vệt chém ở `gfx/fx/vet-chem.ts`: bản gốc (hai cung trơn) hoặc lưỡi trăng khuyết tự làm sau công tắc `?fx=tulam` (mặc định TẮT, #1829 M3)
    (fxTuLam() ? veVetChemTuLam : veVetChemGoc)(g, angle, range, arc, scale, color);
    this.activeSlashes.push({ g, start: this.time.now });
  }

  /** Thời lượng MỘT lượt của động tác `st` ở hình ghép (gói bản 2 có số khung và nhịp riêng, gói bản 1 theo `AVATAR_ANIMS`); không có hình ghép thì `old`. */
  private bodyMs(e: Entity, st: AvatarState, old: number): number {
    if (!this.avatar || !e.avatarLook) return old;
    const a = avatarAnimOf(st);
    const ms = this.avatar?.animMs(e.avatarLook, st);
    return ms ?? (a ? Math.round((a.frames * 1000) / a.fps) : old);
  }

  /** Người `e` vừa đánh (hoặc niệm `def`) về hướng `angle`: thân quay theo đòn và chạy đủ một lượt, đòn mới thay động tác của đòn trước. */
  private markAttack(e: Entity | undefined, angle: number, def?: SkillDef) {
    if (!e) return;
    const now = this.time.now;
    e.slashUntil = now + SLASH_MS;
    e.cast = undefined;
    if (def) this.markCast(e, def);
    const cast = e.cast as CastInfo | undefined;
    const until = cast?.until ?? now + this.bodyMs(e, "slash", SLASH_MS);
    e.act = { angle, until, fresh: true };
  }

  /**
   * Đánh dấu người `e` vừa niệm chiêu `def` để đường hình ghép (cờ `?avatar=lop`) vẽ tư thế `cast_<tư thế>` đủ một hoạt ảnh (nhịp của gói hình, `AvatarSystem.animMs`; gói bản 1 theo `AVATAR_ANIMS`) và nhuộm vệt theo hệ
   * (#2365 PR 4). Cờ tắt thì KHÔNG làm gì (không đổi trạng thái thực thể): đường bản dựng sẵn vẫn chỉ dùng `slashUntil`.
   */
  private markCast(e: Entity | undefined, def: SkillDef) {
    if (!this.avatar || !e) return;
    const pose = castPoseOf(def);
    e.cast = { pose, until: this.time.now + this.bodyMs(e, castStateOf(pose), SLASH_MS) };
    e.castElement = def.element;
  }

  /**
   * Hình + tiếng của MỘT lần dùng chiêu (hạt theo hình / hệ, tô số sát thương đòn của mình, hoạt ảnh chém): chiêu tức thời gọi ngay khi nhận `fx cast`; chiêu vận gọi lúc ĐÁP
   * (hết `windupMs`) với vị trí HIỆN TẠI của người vận (máy chủ đáp từ đó) và hướng lúc bắt đầu.
   */
  private castVisuals(
    def: SkillDef,
    by: string,
    x: number,
    y: number,
    angle: number,
    range: number,
    lv?: unknown,
  ) {
    const mine = by === this.sid;
    if (mine) {
      // đòn của mình: số sát thương trúng quái trong tầm được tô như đòn của mình (như chém / kiếm khí)
      this.lastAttack = { at: this.time.now, range };
    }
    this.markAttack(this.players.get(by), angle, def);
    // Tiếng chiêu (#508 (a), tổng hợp bằng mã): của mình luôn nghe; của người khác chỉ khi trong tầm nhìn (nhỏ hơn)
    if (mine || this.inView(x, y, range + 96)) sound.cast(def, mine, this.hearing(x, y));
    if (!this.inView(x, y, range + 96)) return;
    // Thang hào nhoáng (#2842): cỡ hạt theo cảnh giới học của chiêu + tầng `lv` của tin (thiếu / hỏng = 1), rung màn (chỉ của mình, bậc 4 trở lên), quầng chân + vành.
    // Trần `hat` chỉ dành cho lớp mới có hạt (dư ảnh, trận, chớp, đáp đòn: lát sau)
    const q = getQuality();
    const spec = spectacleOf(def, lv, {
      tier: q.tier,
      shake: q.shake,
      flashes: q.flashes,
      reducedMotion: q.reducedMotion,
      mine,
    });
    // Hình chiêu vẽ riêng (HU) nếu tờ đã sẵn; hạt bên dưới VẪN phát (chưa có tờ / chưa nạp xong / giảm chuyển động thì chỉ có hạt)
    this.hu.play({
      skill: def.id,
      shape: def.shape,
      reach: def.reach,
      x,
      y,
      angle,
      range,
      mine,
      by,
      now: this.time.now,
      ghosts: spec.duAnh,
    });
    if (spec.rung) shakeCamera(this.cameras.main, spec.rung.ms, spec.rung.bien);
    this.auras.play({
      spec,
      element: def.element,
      by,
      mine,
      reducedMotion: q.reducedMotion,
      now: this.time.now,
    });
    const flash = spec.chop ? flashPlanOf(def, x, y, angle, range, spec.co) : null;
    if (flash) this.auras.flash(flash, def.element, this.time.now);
    const dap = spec.dap ? dapPlanOf(def, x, y, angle, range) : null;
    if (dap) this.auras.dap(dap, def.element, by, mine, q.reducedMotion, this.time.now);
    return this.playFxPoints(
      planCastFx({
        skill: def,
        x,
        y,
        angle,
        range,
        mine,
        emitterBudget: q.emitterBudget,
        scale: spec.co,
      }),
    );
  }

  /** Người đang vận khí: vị trí hiện tại (của mình: vị trí đoán trước) và cờ chết / choáng (choáng chỉ biết với chính mình); `null` khi không còn trong state. */
  private windupWatch(by: string, mine: boolean): WindupWatchResult | null {
    const e = this.players.get(by);
    const p = this.state?.players?.get(by);
    if (!e || !p) return null;
    const self = by === this.sid && this.hasMe;
    return {
      x: self ? this.predX : e.root.x,
      y: self ? this.predY : e.root.y,
      dead: p.dead,
      stunned: mine && this.status.stunned(performance.now()),
    };
  }

  /** Người dùng hào quang: vị trí hiện tại (của mình: vị trí đoán trước) và cờ chết; `null` khi không còn trong state. */
  private persistAnchor(by: string, mine: boolean): PersistAnchor | null {
    const e = this.players.get(by);
    const p = this.state?.players?.get(by);
    if (!e || !p) return null;
    const self = (mine || by === this.sid) && this.hasMe;
    return { x: self ? this.predX : e.root.x, y: self ? this.predY : e.root.y, dead: p.dead };
  }

  /** Vận xong không bị huỷ: hiệu ứng + tiếng đáp tại chỗ người vận đứng LÚC NÀY (như máy chủ). Chiêu đã bị gỡ khỏi bảng giữa chừng thì bỏ. */
  private onWindupRelease(plan: WindupPlan, x: number, y: number) {
    const def = skillOf(plan.skill);
    if (def) this.castVisuals(def, plan.by, x, y, plan.angle, plan.range, plan.lv);
  }

  /** Phát các điểm hạt của một kế hoạch (có trễ thì hẹn giờ theo đồng hồ cảnh; đóng cảnh thì tự huỷ). */
  private playFxPoints(points: FxPoint[]) {
    for (const p of points) {
      const play = () =>
        void this.fx.play(p.recipe, p.x, p.y, {
          priority: p.priority,
          tint: p.tint,
          angle: p.angle,
          scale: p.scale,
        });
      if (p.delayMs <= 0) play();
      else this.time.delayedCall(p.delayMs, play);
    }
  }

  private fxSword(
    x: number,
    y: number,
    angle: number,
    range: number,
    tint = 0xffffff,
    mine = false,
  ) {
    const goc = attackOrigin(x, y, angle);
    const s =
      this.swordPool.pop() ??
      this.add.image(goc.x, goc.y, "swordbeam").setBlendMode(Phaser.BlendModes.ADD);
    s.setPosition(goc.x, goc.y)
      .setRotation(angle)
      .setDepth(fxLayerDepth(this.map.worldH, "add")) // cùng nhóm cộng sáng với hạt: không chen một lần đổi hoà trộn
      .setAlpha(1)
      .setVisible(true);
    if (tint !== 0xffffff) s.setTint(tint);
    else s.clearTint();
    this.activeSwords.push({
      img: s,
      x0: goc.x,
      y0: goc.y,
      dx: Math.cos(angle) * Math.max(0, range - QI_HALF_LEN), // mũi ảnh dừng đúng tầm
      dy: Math.sin(angle) * Math.max(0, range - QI_HALF_LEN),
      start: this.time.now,
    });
    // Tia sáng rải dọc đường bay + nổ ở mũi (gfx/fx/skill-fx.ts), trễ theo thời gian bay của ảnh kiếm khí
    this.playFxPoints(
      planSwordBeam(x, y, angle, range, mine, tint, qiPointsFor(getQuality().emitterBudget)),
    );
  }

  /** Người `e` vừa đột phá thành công: hình ghép phát động tác `dot_pha` một lượt khi đang đứng yên. Giảm chuyển động thì không. */
  private markBreakthrough(e: Entity | undefined) {
    if (this.avatar && e?.avatarShown && e.root.visible && !getQuality().reducedMotion)
      e.breakAnim = newBreakAnim(this.time.now);
  }

  /** Thôi động tác đột phá; hiệu ứng đi kèm chưa phát thì phát ngay (trừ khi đã trễ quá: người đó ở ngoài màn hình suốt lượt). */
  private dropBreakAnim(e: Entity) {
    const b = e.breakAnim;
    e.breakAnim = undefined;
    if (b && !breakFxStale(b, this.time.now)) b.fx?.();
  }

  private fxLevelUp(x: number, y: number, major: boolean, by: string) {
    const mine = by === this.sid;
    if (mine) sound.levelup(major);
    if (mine && major) this.breakMusicUntil = performance.now() + TRIBULATION_HOLD_MS;
    const show = () => {
      if (this.playPlayerMoment(major ? "breakthrough" : "tier", by)) {
        // đã có hình riêng (KN-01, KN-02)
      } else if (mine || this.inView(x, y, 160)) {
        // Công thức dữ liệu (gfx/fx/recipes-cultivation.ts): vòng sóng + hạt sáng; đột phá thêm cột sáng + chớp nhẹ (chỉ của mình)
        const plan = planLevelUp(major, mine);
        for (const id of plan.recipes) this.fx.play(id, x, y - 8, { priority: plan.priority });
      }
    };
    const breaking = major ? this.players.get(by)?.breakAnim : undefined;
    if (breaking) breaking.fx = show;
    else show();
    if (mine) {
      const me = this.me();
      ui.toast({
        text: major
          ? `Đột phá thành công! ${me ? realmLabel(me.realm, me.tier) : ""}`
          : `Tu vi tinh tiến: ${me ? realmLabel(me.realm, me.tier) : ""}`,
        tone: "good",
      });
    }
  }

  private fxBreakFail(x: number, y: number, by: string) {
    const mine = by === this.sid;
    sound.breakfail(mine ? 1 : this.hearing(x, y));
    if (mine) this.breakMusicUntil = 0;
    if (this.playPlayerMoment("breakFail", by)) return;
    const plan = planBreakFail(mine);
    for (const id of plan.recipes) this.fx.play(id, x, y - 10, { priority: plan.priority });
  }

  /** Trúng đòn: hạt + chữ bay theo kế hoạch thuần `gfx/fx/combat-fx.ts` (không nhánh `if` theo loại hiệu ứng ở đây). */
  private onHitFx(m: DmgMsg) {
    const input = this.hitInput(m);
    const plan = planHitFx(input);
    this.fx.play(plan.recipe, m.x, m.y - 8, { priority: plan.priority, tint: plan.tint });
    const n = planHitNumber(input);
    this.fx.floatNumber(
      n.text,
      m.x + Phaser.Math.Between(-8, 8),
      m.toPlayer ? m.y + 20 + PLAYER_NUMBER_DY : m.y, // máy chủ gửi y cao hơn chân người chơi 20 px
      { ...n, key: m.target },
    );
  }

  private hitInput(m: DmgMsg): HitInput {
    const targetIsMe = m.target === this.sid;
    const target = targetIsMe
      ? this.me()
      : m.toPlayer
        ? this.state?.players?.get(m.target)
        : this.state?.monsters?.get(m.target);
    const maxHp = target?.maxHp ?? 0;
    const mine =
      !targetIsMe &&
      !m.toPlayer &&
      isMyHit(this.lastAttack, this.time.now, { x: this.predX, y: this.predY }, m);
    return {
      amount: m.amount,
      crit: Boolean(m.crit),
      toPlayer: Boolean(m.toPlayer),
      targetIsMe,
      targetMaxHp: maxHp,
      // Loại quái bị đánh (từ state; `planHitFx` tự bỏ id lạ): trùm / quái Kim Đan có hiệu ứng riêng
      kind: m.toPlayer ? undefined : (target as { kind?: string } | undefined)?.kind,
      // Trùm đang có giáp: số bay xanh nhạt, nhỏ hơn (người đánh biết sát thương đang bị giảm)
      armored: !m.toPlayer && this.bossFx.armorOf(m.target, this.time.now) !== null,
      mine,
      // `mine` là suy đoán (độc, vùng chiêu của mình tới trễ thì trượt): không thấy ai khác thì chắc chắn là của mình
      others: !mine && !m.toPlayer && this.players.size > 1,
    };
  }
}
