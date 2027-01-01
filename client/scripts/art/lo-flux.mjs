/* global console, process */
/**
 * Hai lô ảnh FLUX.3 Klein CHỜ SINH (#3222, QUYET_DINH_M3 mục 109): thẻ của 11 bản đồ và 25 trùm chưa có ảnh; thêm năm trùm Hàn Giao Lĩnh (#3478).
 * Dev viết lời nhắc ở đây, ĐIỀU PHỐI chạy ComfyUI và chọn ảnh. Lấy cả hai lô dưới dạng JSON:
 *
 *   node client/scripts/art/lo-flux.mjs
 *
 * Mỗi mục: `id` (tên tệp ảnh và tên JSON nguồn), cỡ thô, hai hạt giống, lời nhắc hoàn chỉnh. FLUX chạy cfg 1 nên không có lời nhắc âm.
 * `prompt-rules.test.ts` kiểm lời nhắc bằng `promptViolations(…, "flux")` và kiểm hai lô phủ đủ bản đồ / trùm còn thiếu thẻ.
 */
import { pathToFileURL } from "node:url";

/** Cùng câu phong cách với năm thẻ bản đồ đang dùng (`docs/art/nguon/the_lac_ha.json`), để thẻ mới cùng bộ. */
const MAP_STYLE =
  "Painterly soft ink wash and gouache landscape illustration for an eastern mountain cultivation fantasy game, rich atmospheric depth, luminous mist, refined brushwork, harmonious muted colours, highly detailed, cinematic composition.";
/** Thẻ trùm hiện rất nhỏ (40 px): một chủ thể, đầu và ngực chiếm gần hết khung, nền đơn giản. */
const BOSS_STYLE =
  "Painterly soft ink wash and gouache creature illustration for an eastern mountain cultivation fantasy game, one single subject, head and chest filling most of the frame, strong readable silhouette, simple misty background, refined brushwork, harmonious colours, dramatic rim light.";

const map = (mapId, scene) => ({
  id: `the_${mapId}`,
  mapId,
  seeds: [11, 22],
  prompt: `${MAP_STYLE} ${scene} No people, no text, no letters, no frame.`,
});
const boss = (bossId, subject) => ({
  id: `the_${bossId}`,
  bossId,
  seeds: [11, 22],
  prompt: `${BOSS_STYLE} ${subject} No text, no letters, no frame.`,
});

/**
 * Thẻ bản đồ: mỗi bản đồ MỘT gói riêng (`art:map_<mapId>`), vì qua một cổng chỉ cần một ảnh: gộp cả 11 ảnh thì người chơi điện thoại
 * phải tải ~440 KB đúng lúc đang chờ gói bản đồ.
 */
export const MAP_CARD_FLUX_BATCH = {
  packPrefix: "map_",
  raw: { w: 1216, h: 832 },
  final: { w: 624, h: 416, maxKb: 40 },
  items: [
    map(
      "lang_hoang",
      "A vast dry steppe of straw-gold grass under an enormous pale moon rising behind a still lake, a weathered stone statue of a howling wolf beside a dirt track, tall standing stones, low hills in dusty haze, straw yellow and faded amber light.",
    ),
    map(
      "uy_van",
      "An old imperial city on a plain at dusk, long dark red walls and layered palace roofs, two tall watch towers on either side of a wide avenue, the eastern tower broken with its top floating in the air, a huge faintly glowing red circle on the ground outside the gate, dark crimson and plum shadows.",
    ),
    map(
      "trieu_khu",
      "A drowned ancient town laid bare by a very low tide, tiled roofs and stone arches crusted with barnacles, the giant skeleton of a sea dragon half buried in wet sand, a wrecked wooden boat, cold salt fog, grey teal light.",
    ),
    map(
      "u_hon_dien",
      "A night desert of blue-violet dunes with a ruined palace on the horizon, a tall tower broken into separate floating storeys above it, a pale luminous river winding across the sand, small drifting lantern lights, deep indigo sky.",
    ),
    map(
      "kiem_trach",
      "An ancient battlefield marsh of cold steel grey, hundreds of broken swords standing in black mud and shallow water, one colossal stone sword bound with thick chains rising in the distance, fine ash falling like rain, slate grey light.",
    ),
    map(
      "thien_mon_ha",
      "Floating snowy islands above a sea of clouds linked by long hanging chains, waterfalls pouring down into the mist, a gigantic white stone gateway standing in the sky with a soft halo of light behind it, ivory white and pale periwinkle blue.",
    ),
    map(
      "ho_lam_hai",
      "A deep mossy forest with huge old trees and glowing fireflies, a narrow path lined with small paper lanterns, a tiny tea house on stilts between the roots, the soft silhouette of a fox on a mossy branch, fresh moss green and gentle gold light.",
    ),
    map(
      "ma_xa_hoang",
      "A withered yellow wasteland with sickly green haze in the hollows, a small lonely shrine with spiral incense coils hanging from its eaves, huge shed snake skins draped over dead trees, winding tracks in the dust, ochre and poisonous olive tones.",
    ),
    map(
      "u_hung_linh",
      "A rugged mountain range in a blizzard, dark pines heavy with snow, tall carved wooden posts topped with bear heads along a ridge path, a bonfire glowing in front of a cave, blue-grey and cold white light with one warm spot.",
    ),
    map(
      "liet_ho_hoang",
      "A sun-baked wild land of tall blade-like golden grass, red rock outcrops scored with giant claw marks, a big war drum on a wooden platform beside weapon racks, striped cloth flags in the hot wind, burnt orange and dry gold light.",
    ),
    map(
      "linh_vien_son",
      "Steep jade-green mountains with an old temple clinging to the cliff, a large bronze bell in an open pavilion, long stone steps between mossy boulders and ancient trees with hanging vines, thin incense smoke drifting through morning mist.",
    ),
  ],
};

/** Thẻ trùm: thêm vào gói `art:trum` đang có. 192x192 đủ cho ô 40 px ở màn hình mật độ 3. */
export const BOSS_CARD_FLUX_BATCH = {
  pack: "art:trum",
  raw: { w: 1024, h: 1024 },
  final: { w: 192, h: 192, maxKb: 12 },
  // Trùm đã có lời nhắc nhưng điều phối CHƯA giao ảnh (mục 109): thanh máu trùm hiện không có thẻ. Có ảnh thì gỡ id khỏi đây và thêm vào `BOSS_CARDS`; `prompt-rules.test.ts` đỏ nếu quên.
  choAnh: [
    "ngu_nhan_thong_linh",
    "tran_uyen_giao",
    "hai_ca_ngu_co",
    "phuc_hai_giao",
    "giao_thu_mo",
  ],
  items: [
    boss(
      "thanh_xa",
      "A great green forest serpent with horn-like brow ridges and leaves growing along its spine, a broken arrow stuck in its side, coiled among ferns, emerald and leaf green.",
    ),
    boss(
      "lang_vuong",
      "A fierce rust-red war wolf with an amber mane, a scar across one eye and a collar of beast fangs, dry golden grass behind, warm dusty light.",
    ),
    boss(
      "thien_lang_vuong",
      "A majestic silver-blue wolf lord with a long flowing mane and a small gold crown set with blue jade, a huge crescent moon behind its shoulders, cold moonlight.",
    ),
    boss(
      "huyet_hai_lao_ma",
      "A sinister old sorcerer with a long silver beard and dark purple robes holding a gnarled staff topped with a glowing red orb, three ghostly skulls circling him, crimson mist.",
    ),
    boss(
      "huyet_ma_ho_phap",
      "A hulking red-skinned demon general with ivory horns and shoulder armour of bone spikes, gripping a heavy iron mace, dark crimson glow from below.",
    ),
    boss(
      "tram_uyen_lao_giao",
      "An ancient river dragon with a long white beard, one broken horn and mossy stone slabs growing on its back, rising from deep dark water, cold teal light.",
    ),
    boss(
      "long_huyet_giao_vuong",
      "A powerful dark dragon with a mane of fire, glowing crimson veins running between its scales and two small budding horns, embers in the air, deep red light.",
    ),
    boss(
      "giao_hoang",
      "A regal pale blue dragon emperor wearing a natural crown of ice, a plate of ancient stone scales on its chest, icy mist and floating shards, silver blue light.",
    ),
    boss(
      "tu_sa_hat_vuong",
      "A giant purple desert scorpion with a spiked crown and violet crystals growing on its back, raised stinger dripping venom, whirling sand, violet dusk.",
    ),
    boss(
      "hat_hoang_thu_lang",
      "A colossal black stone scorpion with glowing gold veins in its shell, carrying an ancient coffin bound with golden chains on its back, dark tomb, warm gold rim light.",
    ),
    boss(
      "co_chien_khoi_tuong",
      "An ancient steel war puppet general in heavy plate armour with a red and silver helmet plume, a torn cape and a tower shield, a glowing core in its chest, grey battlefield smoke.",
    ),
    boss(
      "doan_thien_chien_hon",
      "The translucent spirit of a fallen general in broken armour holding a tattered plain war flag, his lower body fading into smoke, storm clouds and lightning, pale blue glow.",
    ),
    boss(
      "van_kiem_oan_hon",
      "A hunched giant phantom in shattered armour wearing a cracked ice mask with two glowing eyes, a ring of broken swords fanned out behind its back, dark smoke, cold steel light.",
    ),
    boss(
      "ngu_to_tan_tran",
      "Five bronze statues of old sages standing shoulder to shoulder in robes of yellow, green, red, blue and white, in front of one huge cracked bronze disc, faint star lights at their feet.",
    ),
    boss(
      "tan_bang_lao_to",
      "An ancient giant roc with a mane of icy feathers and a hooked golden beak, one great wing spread and the other broken and drooping, frost in the air, pale blue light.",
    ),
    boss(
      "ho_hoang_tan_hon",
      "A massive spectral tiger made of black charcoal with glowing lava stripes, a mane of flame and sabre fangs, its hindquarters crumbling into flying embers, orange glow.",
    ),
    boss(
      "tan_hon_yeu_hoang",
      "The fading spirit of a horned demon emperor with long silver hair, a broken crown and golden eyes, black and violet robes trimmed with gold, snapped chains on his wrists, a dim golden halo.",
    ),
    boss(
      "ngoc_dien_ho_co",
      "An elegant fox spirit lady with a pale jade-like face, fox ears and dark hair pinned with gold, modest layered pink silk robes, a golden folding fan, several cream fox tails behind her, small pink flames.",
    ),
    boss(
      "van_tuong_ho_vuong",
      "A golden fox lord wearing a white mask with gold lines and glowing red eye slits, nine tails with silver tips fanned out behind it, faint misty fox shapes in the background.",
    ),
    boss(
      "huyen_lan_xa_quan",
      "A black-scaled serpent with a green sheen and an ivory belly, neck flared and raised high, three burning incense sticks standing on its coils, grey incense smoke, dim olive light.",
    ),
    boss(
      "bach_mieu_xa_vuong",
      "A king cobra turned to mossy stone like an old shrine statue, flaking gold leaf on its hood, a small crown and a red silk ribbon around its neck, incense smoke curling around it.",
    ),
    boss(
      "vien_lao_to",
      "A hill-sized ancient brown ape with long silver eyebrows and beard, moss and small saplings growing on its shoulders and back, fireflies around it, calm golden eyes, jade green light.",
    ),
    boss(
      "thinh_phap_vien_vuong",
      "A white-furred ape guardian in a plain orange cloth draped over one shoulder, a necklace of large wooden beads, one palm raised upright, a soft golden ring of light behind it.",
    ),
    boss(
      "bach_sat_ho_vuong",
      "A white tiger with bold black stripes and a single red teardrop mark on its forehead, icy blue eyes, bared fangs, tall blade-like silver grass around it, dry golden haze.",
    ),
    boss(
      "u_hung_vuong",
      "A gigantic brown bear standing upright with snow-covered rocks growing on its shoulders and a glowing ice-blue bird-shaped scar with spread wings on its chest, falling snow, cold light.",
    ),
    boss(
      "ngu_nhan_thong_linh",
      "A burly shark-headed warrior chieftain in worn leather armour with a round shell plate on the chest, gripping a tall rusty three-pronged spear, broken ship masts in cold sea fog behind, steel blue and teal light.",
    ),
    boss(
      "tran_uyen_giao",
      "A deep blue river dragon coiled tightly with antlers of pale branching ice, holding a small glowing cyan pearl in one claw, frozen lake and drifting frost, icy blue light.",
    ),
    boss(
      "hai_ca_ngu_co",
      "A quiet mermaid songstress with long dark teal hair and a pink coral crown, modest indigo robes with gold trim, sitting on a white and pink lotus, cold misty pond, soft pink light.",
    ),
    boss(
      "phuc_hai_giao",
      "A hornless jade green sea serpent with a tall amber sail fin along its back and fan-shaped amber fins beside its jaws, frosty waves below, cool light with a warm amber rim.",
    ),
    boss(
      "giao_thu_mo",
      "A dark violet dragon guardian wearing plates of old ivory bone over its skull and ribs, bone horns swept back, a small bronze bell hanging at its neck, giant rib bones in the gloom behind, pale gold light.",
    ),
  ],
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify({ banDo: MAP_CARD_FLUX_BATCH, trum: BOSS_CARD_FLUX_BATCH }, null, 2));
}
