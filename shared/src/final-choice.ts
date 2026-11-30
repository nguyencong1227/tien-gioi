// Ba LỰA CHỌN CUỐI của truyện (chương 10, #1703 lát 10-E; `docs/THIET_KE_LUA_CHON_CUOI.md`, `docs/COT_TRUYEN.md` mục 8, `docs/KICH_BAN_CHUONG_9_10.md` mục 5): HỢP ĐỒNG giữa client và server.
// Lời sấm: "người đời sau phải chọn lại: phong tiếp, mở ra, hay đứng nhìn kẻ khác chọn". Tiên Giới là game nhiều người nên lựa chọn KHÔNG khoá nội dung và KHÔNG đổi thế giới chung:
//  - Mỗi chân linh chọn MỘT trong ba sau khi trả `thien_mon_ha_chan_tuong` ở kiếp hiện tại; lưu vào chân linh (`Soul.finalChoice`: lựa chọn + kiếp + lúc chọn); MỖI KIẾP MỘT LẦN, kiếp sau chọn lại được.
//  - Danh hiệu theo lựa chọn đi qua thành tựu (`ACHIEVEMENTS` `fc_*`, bộ đếm `choice:<id>` kiểu `max`): một lần cấp là giữ mãi, mỗi lựa chọn từng chọn mở danh hiệu của nó (đổi lựa chọn ở kiếp sau mở thêm cái mới).
//  - Lời thoại NPC phản ứng theo lựa chọn HIỆN TẠI của chân linh (`FINAL_CHOICE_NPC_LINES`): bốn NPC ở Bến Cuối, mỗi người một câu cho mỗi lựa chọn.
//  - Thưởng vật phẩm cốt truyện (cùng sức mạnh, khác hình) và máy chủ xử lý chọn (kiểm nhiệm vụ đã trả, kiếp, thưởng đi qua `grantRewards`, `audit`) là việc của PR máy chủ sau hợp đồng này.
// Tin nhắn MỚI chỉ thêm (client cũ bỏ qua): KHÔNG tăng `PROTOCOL_VERSION`.

/** Ba lựa chọn, theo đúng thứ tự lời sấm. Id ngắn, ổn định (vào file lưu và vào khoá bộ đếm `choice:<id>`). */
export const FINAL_CHOICES = ["phong_tiep", "mo_ra", "dung_nhin"] as const;
export type FinalChoiceId = (typeof FINAL_CHOICES)[number];

/** Nhiệm vụ chính cuối chương 10: PHẢI đã trả (ở kiếp hiện tại) mới được chọn. */
export const FINAL_CHOICE_QUEST_ID = "thien_mon_ha_chan_tuong";

export interface FinalChoiceDef {
  id: FinalChoiceId;
  /** Chữ trên nút chọn (<= 14 ký tự, không chữ Hán). */
  label: string;
  /** Một câu tả ngắn dưới nút (<= 120 ký tự, không chữ Hán, xưng "ngươi" / không xưng). */
  blurb: string;
  /** id danh hiệu (`TITLES`, `TITLE_ID_RE`) mở khi chọn lựa chọn này lần đầu. */
  titleId: string;
  /** id thành tựu (`ACHIEVEMENTS`) cấp danh hiệu trên. */
  achievementId: string;
  /** Khoá bộ đếm xã hội (`socialCounterMode`: họ `choice`, kiểu `max`) mà máy chủ đặt = 1 khi chọn. */
  counter: string;
  /** id vật phẩm kỷ niệm (`ITEMS`, `type: "material"`, giá 0) máy chủ trao MỘT lần cho mỗi (linh hồn, lựa chọn) khi chọn lần đầu. */
  keepsakeId: string;
}

export const FINAL_CHOICE_DEFS: Readonly<Record<FinalChoiceId, FinalChoiceDef>> = {
  phong_tiep: {
    id: "phong_tiep",
    label: "Phong tiếp",
    blurb:
      "Giữ cánh cửa trời đóng như Ngũ Tổ đã làm: hồn vẫn quay vòng, nhưng Nhân giới còn nguyên linh khí.",
    titleId: "fcp",
    achievementId: "fc_phong_tiep",
    counter: "choice:phong_tiep",
    keepsakeId: "an_phong_tiep",
  },
  mo_ra: {
    id: "mo_ra",
    label: "Mở ra",
    blurb:
      "Đứng về phía Tầm Thiên Hội: cửa mở thì hồn lên được, không phải quay vòng nữa, và linh khí Nhân giới chảy theo.",
    titleId: "fcm",
    achievementId: "fc_mo_ra",
    counter: "choice:mo_ra",
    keepsakeId: "an_mo_ra",
  },
  dung_nhin: {
    id: "dung_nhin",
    label: "Đứng nhìn",
    blurb: "Không chọn thay ai: để kẻ khác chọn, và chấp nhận cánh cửa ra sao thì ra vậy.",
    titleId: "fcd",
    achievementId: "fc_dung_nhin",
    counter: "choice:dung_nhin",
    keepsakeId: "an_dung_nhin",
  },
};

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/** Là một trong ba id lựa chọn? (id từ client / file lưu: `FINAL_CHOICE_DEFS["constructor"]` không phải `undefined`, nên kiểm bằng thuộc tính riêng.) */
export function isFinalChoice(id: unknown): id is FinalChoiceId {
  return typeof id === "string" && (FINAL_CHOICES as readonly string[]).includes(id);
}

/** Định nghĩa lựa chọn theo id BẤT KỲ; id lạ -> `undefined`. */
export function finalChoiceOf(id: unknown): FinalChoiceDef | undefined {
  return isFinalChoice(id) && hasOwn(FINAL_CHOICE_DEFS, id) ? FINAL_CHOICE_DEFS[id] : undefined;
}

// ---------- Lưu theo CHÂN LINH ----------

/** Lựa chọn hiện tại của chân linh (`Soul.finalChoice`): lựa chọn, kiếp lúc chọn (để biết "kiếp này đã chọn chưa"), thời điểm (ISO). */
export interface SoulFinalChoice {
  choice: FinalChoiceId;
  kiep: number;
  at: string;
}

/** Cận trên của `kiep` khi đọc file (chặn số bậy; kiếp thật nhỏ hơn nhiều). */
export const FINAL_CHOICE_KIEP_MAX = 1_000_000;

/**
 * Đọc `Soul.finalChoice` từ file lưu: KHÔNG TIN file. Không phải object / `choice` lạ -> `undefined` (coi như chưa chọn, file giữ nguyên); `kiep` nguyên kẹp [1, `FINAL_CHOICE_KIEP_MAX`];
 * `at` là chuỗi cắt tối đa 40 ký tự.
 */
export function sanitizeFinalChoice(raw: unknown): SoulFinalChoice | undefined {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const r = raw as Record<string, unknown>;
  if (!isFinalChoice(r.choice)) return undefined;
  const k = typeof r.kiep === "number" && Number.isFinite(r.kiep) ? Math.floor(r.kiep) : 1;
  return {
    choice: r.choice,
    kiep: Math.min(FINAL_CHOICE_KIEP_MAX, Math.max(1, k)),
    at: typeof r.at === "string" ? r.at.slice(0, 40) : "",
  };
}

/**
 * Được chọn ở kiếp `kiep` không? THUẦN. Cần: đã trả `FINAL_CHOICE_QUEST_ID` ở kiếp này (`questDone`), và kiếp này CHƯA chọn (`current` vắng, hoặc chọn ở kiếp trước: `current.kiep < kiep`).
 * Người đã chọn ở kiếp này không chọn lại cho tới kiếp sau (mỗi kiếp một lần); `kiep` không hợp lệ thì không được.
 */
export function canFinalChoose(
  questDone: boolean,
  current: SoulFinalChoice | undefined,
  kiep: number,
): boolean {
  if (!questDone || !Number.isInteger(kiep) || kiep < 1) return false;
  return current === undefined || current.kiep < kiep;
}

// ---------- Tin nhắn ----------

/** Tên hai tin trên dây (chuỗi ổn định, như `SOCIAL_MSG`): máy chủ đăng ký `choose` bằng `this.on` và gửi `state` cho chủ; client gửi `choose`, nghe `state`. */
export const FINAL_CHOICE_MSG = { choose: "finalChoice", state: "finalChoiceState" } as const;

/** Client -> server (`this.on("finalChoice", ...)` ở `WorldRoom`, có giới hạn tần suất): chọn một lựa chọn. Máy chủ kiểm `choice` thuộc ba giá trị, `canFinalChoose`, rồi ghi + thưởng. */
export interface FinalChoiceMsg {
  choice: FinalChoiceId;
}

/**
 * Server -> chủ (`finalChoiceState`): gửi khi vào phòng, khi trả `FINAL_CHOICE_QUEST_ID`, và sau mỗi lần chọn. `choice` = lựa chọn hiện tại của chân linh (hoặc `null` chưa từng chọn);
 * `canChoose` = `canFinalChoose(...)` ở kiếp này: client mở hộp chọn khi `canChoose` chuyển sang `true`.
 */
export interface FinalChoiceStateMsg {
  choice: FinalChoiceId | null;
  canChoose: boolean;
}

// ---------- Lời thoại NPC phản ứng theo lựa chọn ----------

/**
 * Câu NPC nói thêm theo lựa chọn HIỆN TẠI của chân linh người đang nói chuyện (bốn NPC ở Bến Cuối; Yến Bắc Quy chưa có NPC thật nên chưa có câu). Máy chủ chèn câu này làm dòng đầu của hộp
 * thoại thường (không thay các dòng cũ). Mỗi câu 25-170 ký tự (cùng luật `npc-dialogue.test.ts`), không chữ Hán, không xưng 'bạn'; KHÔNG nêu tên thật Lão Đò (đã lộ ở lời trả 10.3).
 */
export const FINAL_CHOICE_NPC_LINES: Readonly<
  Record<string, Readonly<Record<FinalChoiceId, string>>>
> = {
  lao_do_ben_cuoi: {
    phong_tiep:
      "Ngươi chọn phong tiếp. Ta khoá cửa một lần, ngươi khoá thêm một lần: hồn vẫn quay vòng, nhưng ít ra còn có chỗ để quay. Ta nợ ngươi, ngươi cũng nợ ai đó.",
    mo_ra:
      "Ngươi chọn mở ra. Ta không cản, cũng không giúp: tay ta đã khoá cánh cửa này một lần, không nỡ tự mình mở lần nữa. Đi đi, và đừng quay lại nhìn nước.",
    dung_nhin:
      "Ngươi chọn đứng nhìn. Ta hiểu: chọn thay người khác mệt hơn chọn cho mình. Cửa vẫn đóng, bến vẫn còn, ta vẫn chở người qua sông. Cứ ngồi xuống đây.",
  },
  ninh_tam_sinh: {
    phong_tiep:
      "Ngươi đã phong tiếp. Ta không trách. Ta vẫn đứng dưới gốc hòe này, đợi người ấy thêm một kiếp nữa. Có đèn rồi, đợi cũng không tối lắm.",
    mo_ra:
      "Ngươi đã chọn mở ra. Nếu cửa mở thật thì có lẽ ta được đi, có lẽ người ta đợi cũng đi. Ta sợ, nhưng sợ mà vẫn muốn thì chắc là muốn thật.",
    dung_nhin:
      "Ngươi chỉ đứng nhìn. Cũng là một cách chọn, ta biết: ta đã đứng nhìn hơn ba nghìn năm rồi. Ngồi xuống cạnh ta đi, hai kẻ đứng nhìn thì đỡ lạnh hơn một.",
  },
  phong_chu_tam_thien: {
    phong_tiep:
      "Ngươi chọn phong tiếp, tức là chọn Ngũ Tổ chứ không chọn chúng ta. Cũng được: Tầm Thiên Hội vẫn còn đủ người để chờ kiếp sau của ngươi.",
    mo_ra:
      "Ngươi chọn mở ra. Tầm Thiên Hội nợ ngươi một chỗ trên bậc đá này. Nhưng nhớ: mở cửa là việc của nhiều người, không phải việc của riêng ngươi.",
    dung_nhin:
      "Ngươi đứng nhìn. Chúng ta không ép ai, nhưng ta nói thẳng: kẻ đứng nhìn hôm nay sẽ là kẻ ngạc nhiên nhất khi cửa đổi chiều.",
  },
  nguoi_dem_nam: {
    phong_tiep:
      "Ngươi phong tiếp cửa ư? Vậy ta đếm tiếp thôi. Một vạch cho mỗi năm, hết cây quạt này ta làm cây quạt khác. Đếm cũng là một nghề.",
    mo_ra:
      "Ngươi mở cửa ư? Vậy vạch đếm này sắp hết việc. Ta tiếc một chút, nhưng đếm bao năm rồi cũng muốn biết con số cuối cùng là bao nhiêu.",
    dung_nhin:
      "Ngươi đứng nhìn? Vậy ta có thêm một người cùng ngồi đếm. Ta không bảo nó đúng, nhưng ngồi một mình quả là lâu.",
  },
};

/** Câu phản ứng của NPC `npcId` với lựa chọn `choice`; NPC không có câu / id lạ / chưa chọn -> `undefined`. id từ client: tra bằng thuộc tính riêng. */
export function finalChoiceLine(npcId: unknown, choice: unknown): string | undefined {
  if (typeof npcId !== "string" || !hasOwn(FINAL_CHOICE_NPC_LINES, npcId) || !isFinalChoice(choice))
    return undefined;
  return FINAL_CHOICE_NPC_LINES[npcId][choice];
}
