# Lời tả chân dung hội thoại cho các NPC chưa có (FLUX.3 Klein)

> Issue #3862. Tài liệu cho **điều phối** sinh ảnh theo `QUYET_DINH_M3.md` mục 109. Ở đây KHÔNG có ảnh nào được sinh hay tải.
> 44 người, mã thẻ đề xuất **CD-28..CD-71** (nối tiếp CD-01..27 trong `client/src/npc-portrait.ts`), xếp theo thứ tự trong `shared/src/npcs.ts`.

## 1. Cách dùng

Prompt đầy đủ = **khuôn chung** + một dấu cách + **lời tả** của NPC. Khuôn chung là nguyên văn phần đầu prompt của 26 trong 27 ảnh đang dùng (`docs/art/nguon/npc_*.json`; riêng `npc_duoc_su` dùng bản hơi khác, không có câu "Ancient Chinese fantasy setting."), giữ nguyên để hai đợt cùng phong cách:

```text
Detailed pixel art character portrait for a 2D fantasy cultivation RPG dialogue box, 16-bit style with crisp clean pixels, dark outlines, soft hand-shaded volumes, natural realistic human facial proportions, expressive eyes, muted elegant colours, soft light from the upper left. Ancient Chinese fantasy setting. Bust view from the chest up, three-quarter view facing right, head and headwear fully visible with a little space above, centred. Plain flat solid dark slate-grey background, no text, no frame.
```

Tham số của đợt trước: `er_sde`, `simple`, 16 bước, cfg 1, 1024x1024, không có prompt âm (`negativePrompt` để chuỗi rỗng). Ảnh giao 256x256 WebP nền trong, tối đa 20 KB.

## 2. Nguyên tắc khi viết

- **Khớp hình đứng:** màu áo, tóc, râu, mũ và đồ cầm tay lấy từ hình đang có trong game (dòng "Hình đứng", ảnh ở `docs/art/tu-lam/<mã>/T.png`). Tuổi cụ thể là tôi ước theo hình và lời thoại, vì dữ liệu NPC không ghi tuổi.
- **Không chữ trên ảnh:** đợt trước FLUX sinh ký hiệu giả trên đồng tiền, băng trán và lá phù. Vì vậy bia khắc, lệnh bài, cuộn giấy và trang sổ mở bị bỏ hoặc đổi sang vật trơn; chỗ nào bỏ đều có ghi chú.
- **Không tên riêng:** lời tả không nêu tên nhân vật, game, truyện hay nghệ sĩ nào.
- **Mặt tự nhiên**, kể cả người đội mũ trùm (mục 109 điểm 7).
- **Nữ trưởng thành** (Ninh Tam Sinh, Tống Cẩm Nhi, Cầm Tú): sang, trang điểm, tự tin, kín đáo (mục 109 điểm 6), mỗi người hai phương án A và B (mục 113 điểm 3). **Chưa dùng tệp phong cách người dùng tự điền:** theo mục 113 điểm 4 tệp đó chưa dùng (người dùng không muốn điều phối đọc nội dung), nên tôi cũng không đọc. Khi người dùng cho dùng thì thay câu tả vẻ ngoài, giữ câu cuối về cổ áo kín.
- **Bà lão và trẻ em** (Bà Diệp, Sầm Tam Cô, Vô Ngôn) không theo kiểu nữ ở trên.

## 3. Lời tả từng người

### CD-28 · Đỗ Tang

- **id:** `an_gia_van_mong`
- **Vai:** Ẩn giả Vân Mộng
- **Hình đứng:** NPC-29
- **Ghi chú:** Bỏ phiến đá đầy vạch ở hình đứng: FLUX dễ biến vạch thành chữ.

```text
A very old male hermit stone carver, long loose silver-white hair, a coarse brown cloth band tied across his forehead, long white beard, deep wrinkles and patient tired eyes, faded grey-olive hemp robe with a mustard sash, holding an iron chisel and a small wooden mallet near his chest, fine stone dust on his sleeves.
```

### CD-29 · Dạ Giang

- **id:** `an_gia_ho_dan`
- **Vai:** Người nghe đàn hồ
- **Hình đứng:** NPC-30

```text
An old male recluse who listens to the lake, silver-white hair half tied with a blue ribbon and falling over one shoulder, white goatee, eyes half closed as if listening, water-blue robe with a pale front panel and a golden sash, a string of amber wooden prayer beads in his raised hand, the soft pink glow of a lotus lantern lighting him from below.
```

### CD-30 · Sương Canh

- **id:** `an_gia_suong_canh`
- **Vai:** Lão canh biên
- **Hình đứng:** NPC-31

```text
An old male border watchman, slate-blue leather hood thickly lined with white fur around his face, short white beard, frost-reddened cheeks, stern weary eyes, white fur collar over a grey-blue padded coat, holding a wooden pole topped with an iron fire basket burning orange, the hilt of a sabre visible at his side.
```

### CD-31 · Tro Viễn

- **id:** `an_gia_binh_tro`
- **Vai:** Người mang tro
- **Hình đứng:** NPC-32

```text
A grieving old male traveller in his sixties, white mourning headcloth with two long loose tails, short grey beard, gentle sorrowful eyes, worn grey-brown robe, a brown cloth bundle on his back, holding close to his chest with both hands a round white porcelain urn with a simple blue wave band and a lid covered in red wax.
```

### CD-32 · Úy Trì Hàn

- **id:** `uy_tri_han`
- **Vai:** Sứ giả Huyền Vũ
- **Hình đứng:** NPC-33
- **Ghi chú:** Bỏ lệnh bài lục giác ở tay: thẻ bài dễ sinh chữ.

```text
A proud male sect elder in his fifties, tall black crown set with a turquoise gem, grey hair, long forked grey beard, cold steady gaze, teal-blue robe with dark shoulder panels and gold trim, the rim of a large tortoise-shell shield with plain hexagonal plates behind his back, a slender living green snake rearing up over his shoulder.
```

### CD-33 · Tô Kiếm Thanh

- **id:** `to_kiem_thanh`
- **Vai:** Sứ giả Thanh Vân
- **Hình đứng:** NPC-75
- **Ghi chú:** Hình NPC-75 đang chờ người dùng duyệt (#3853); nếu hình đổi thì sửa lời tả theo.

```text
A handsome young adult male swordsman in his mid twenties, clean-shaven, clear sharp eyes, straight brows, long black hair in a high topknot held by a silver crown, sky-blue robe with white cloud-pattern trim and a silver belt with a turquoise jade, holding a bare shining straight sword upright beside his shoulder, his other hand raised with two fingers extended.
```

### CD-34 · Yến Bắc Quy

- **id:** `yen_bac_quy`
- **Vai:** Kiếm khách Ngân Hạc
- **Hình đứng:** NPC-76
- **Ghi chú:** Hình NPC-76 đang chờ người dùng duyệt (#3853). Giữ câu "clearly masculine face": bản vẽ mã đầu tiên từng bị nhìn ra nữ.

```text
A dashing young adult male swordsman in his late twenties, clearly masculine face with a strong jaw and open forehead, clean-shaven, playful confident smile, dark brown hair half tied with a silver crane-shaped hairpin, flame-red robe with gold trim, a white feather mantle over his shoulders, holding an open white folding fan painted with one flying crane.
```

### CD-35 · Lão Đò

- **id:** `lao_do`
- **Vai:** Người chở đò Bến Vong Xuyên
- **Hình đứng:** NPC-37
- **Ghi chú:** Dùng chung cho `lao_do_ben_cuoi` (cùng một người, xem mục 4).

```text
A very old male ferryman, wide old woven bamboo hat with a chipped brim, long white beard, dark sun-weathered skin, deep wrinkles and calm knowing eyes, layered straw rain cape with ragged fringes, one hand gripping a tall worn wooden oar.
```

### CD-36 · Minh Độ

- **id:** `minh_do`
- **Vai:** Tăng nhân Bến Vong Xuyên
- **Hình đứng:** NPC-38

```text
A calm male monk in his forties, shaved head, tanned skin, clean-shaven, compassionate lowered eyes, saffron-orange robe with a brick-red patchwork cassock draped diagonally over one shoulder, holding a wooden staff with a golden ringed finial, long wooden prayer beads around his hand, a small bracelet of green snake scales on his wrist.
```

### CD-37 · Lý Triều Sinh

- **id:** `ong_chai_trieu_khu`
- **Vai:** Ông chài Bến Vong Xuyên
- **Hình đứng:** NPC-39

```text
A hardy male fisherman in his forties, sun-browned skin, white cloth band knotted around his forehead, black hair, short black beard, squinting honest eyes, deep-blue work tunic with rolled sleeves, a pale fishing net slung over one shoulder, holding a long bamboo fishing rod.
```

### CD-38 · Quy Trầm

- **id:** `quy_tram`
- **Vai:** Lão Quy tộc
- **Hình đứng:** NPC-40
- **Ghi chú:** Bỏ mảnh bia khắc vạch ở tay trái: dễ sinh chữ.

```text
An ancient male tortoise spirit elder in human form, pale green skin, bald head with small horn-like scales, very long drooping white eyebrows, long white beard, slow wise amber eyes, moss-green robe with a golden sash, a large brown tortoise shell rising behind his shoulders, leaning on a gnarled root staff.
```

### CD-39 · Tào Đăng

- **id:** `nguoi_giu_den_ben`
- **Vai:** Người giữ đèn cuối bến
- **Hình đứng:** NPC-41

```text
A solemn old male lamp keeper, slate-purple hooded robe with a thin golden edge, the hood framing his clearly visible face, forked grey beard, tired kind eyes, holding a long-spouted copper oil jug, a small stone lantern with a curved roof beside him burning with a bright blue flame that casts cool light on his cheek.
```

### CD-40 · Sa Lão Thiết

- **id:** `tho_ren_vong_quan`
- **Vai:** Thợ rèn Vọng Quan
- **Hình đứng:** NPC-47

```text
A weathered male desert blacksmith in his fifties, ivory turban with red stripes, brass goggles with teal lenses pushed up on his forehead, short sandy beard, sunburnt skin, rust-brown tunic and a dark leather apron, raising iron tongs that grip a small glowing purple venom sac, warm ember light from below.
```

### CD-41 · Đoạn Lão Thiết

- **id:** `tho_ren_tieu_phong_quan`
- **Vai:** Thợ rèn Tiểu Phong Quan
- **Hình đứng:** NPC-48

```text
A grim old male swordsmith, bald tanned head, a black eyepatch over one eye, forked white beard, steel-grey tunic and a dark leather apron, holding up a broken sword whose snapped end glows white hot, a forging hammer in his other hand.
```

### CD-42 · Chu Kiếm

- **id:** `quan_thu_tieu_phong`
- **Vai:** Quan thủ ải Tiểu Phong
- **Hình đứng:** NPC-49

```text
A dignified male fortress commander in his fifties, steel helmet with a red plume, grey goatee, resolute weary eyes, polished steel breastplate with layered shoulder plates, steel-blue cape, both hands resting on the pommel of a straight sword held point down before him, a red tassel on the hilt.
```

### CD-43 · Mạc Quy

- **id:** `kiem_nhan_gia`
- **Vai:** Kiếm nô già
- **Hình đứng:** NPC-50

```text
A ragged old male sword bearer, wild upswept white hair, long white beard, hollow obsessive eyes, moss-grey patched coarse robe, a fan-shaped bundle of broken swords tied with red cloth on his back, holding one half of a broken blade in each hand.
```

### CD-44 · Vô Ngôn

- **id:** `sa_di_giu_bia`
- **Vai:** Sa di giữ bia
- **Hình đứng:** NPC-51
- **Ghi chú:** Trẻ em: chỉ tả hiền, ngây thơ. Bỏ tàn bia sau vai: dễ sinh chữ.

```text
A quiet boy novice monk about twelve years old, shaved head, round rosy cheeks, large innocent eyes, simple ash-grey crossed-collar robe, a small string of wooden prayer beads around his neck, holding a tall bamboo broom with both hands.
```

### CD-45 · Hạ Tòng

- **id:** `doi_truong_tuan_tieu_phong`
- **Vai:** Đội trưởng tuần ải
- **Hình đứng:** NPC-52
- **Ghi chú:** Bỏ giá treo sáu lệnh bài: thẻ bài dễ sinh chữ.

```text
An alert male patrol captain in his thirties, black hair in a ponytail, blue headband with a steel plate, short black beard, tanned skin, worried searching eyes, brown leather armour over a slate-blue tunic, a red cord at his chest, one hand on the hilt of a curved sabre at his hip.
```

### CD-46 · Phương Hộ

- **id:** `quan_uy_vong_quan`
- **Vai:** Quan úy ải Vọng Quan
- **Hình đứng:** NPC-53

```text
A stern male desert fort officer in his forties, rounded steel helmet with a yellow plume, forked black beard, sun-darkened skin, sand-coloured scarf wrapped around his neck, bronze scale armour over an olive-brown coat, holding a pole with a small triangular plain yellow flag edged with purple.
```

### CD-47 · Bằng Thất

- **id:** `bang_that`
- **Vai:** Thiếu chủ Bằng tộc
- **Hình đứng:** NPC-54

```text
A noble young adult male prince of a giant-bird clan, about twenty-two, clean-shaven handsome masculine face, keen proud eyes, long black hair, a crest of three blue feathers edged with gold and a pale cyan gem on his brow, midnight-blue mantle of layered feathers over a dark blue robe with gold trim, holding a large ornate bow shaped like a bird wing, feathered arrows behind his shoulder.
```

### CD-48 · Hồ Tam Chỉ

- **id:** `tho_mo_ho_tam_chi`
- **Vai:** Kẻ trộm mộ
- **Hình đứng:** NPC-55
- **Ghi chú:** Khăn che nửa mặt là nét nhận diện; mắt phải sáng rõ để không thành mặt khuất bóng (mục 109.7).

```text
A wary male tomb raider in his thirties, dark patched hooded cloak, a brown cloth wrapped over his nose and mouth, only his nervous alert eyes and tanned brow visible, a coil of hemp rope slung over his shoulder, a cloth-wrapped bundle hidden under his coat, one hand on the handle of a digging spade.
```

### CD-49 · Mạc Thanh

- **id:** `lai_buon_vong_quan`
- **Vai:** Lái buôn cạn nước
- **Hình đứng:** NPC-56

```text
A thirsty but shrewd male desert caravan merchant in his forties, indigo headcloth draped over his shoulders and held by a golden cord ring, thick black moustache, sun-browned skin, dry lips, hopeful smile, turquoise robe with a leather strap across the chest and a small brass camel bell, holding up a large leather water flask with a wooden stopper.
```

### CD-50 · Thạch Thủ

- **id:** `thu_bia_hat`
- **Vai:** Lão giữ bia Hạt tộc
- **Hình đứng:** NPC-57
- **Ghi chú:** Bỏ tấm bia khắc vạch: dễ sinh chữ.

```text
An ancient male scorpion spirit guardian in human form, cracked stone-grey skin, sand-coloured hair and long beard, glowing amber eyes, plates of sandy carapace on his shoulders, faded sand-yellow robe, a segmented scorpion tail arching up behind his shoulder with a dark purple stinger.
```

### CD-51 · Thành Xa

- **id:** `an_gia_thanh_xa`
- **Vai:** Lão ngắm thành
- **Hình đứng:** NPC-34

```text
An old male desert recluse gazing into the distance, sand-yellow turban with one long tail hanging over his shoulder, short grey beard, deeply tanned wrinkled skin, wistful far-away eyes, faded lilac robe with a golden sash, holding a short wooden cane with a curved top, a leather water skin at his side.
```

### CD-52 · Tầm Thủy

- **id:** `an_gia_tam_thuy`
- **Vai:** Người tìm nước
- **Hình đứng:** NPC-35

```text
A lean male water seeker in his fifties, a huge green lotus leaf worn on his head as a sun hat, brown moustache, tanned skin, curious hopeful eyes, faded teal robe with a straw-coloured collar, holding up a forked wooden dowsing rod, a coil of rope over his shoulder.
```

### CD-53 · Cung Vọng Nguyệt

- **id:** `tram_truong_mi_anh`
- **Vai:** Trạm trưởng Mị Ảnh
- **Hình đứng:** NPC-58

```text
A mysterious elegant male station master in his forties, tall black hat with a silver crescent moon ornament and a long purple ribbon falling on one side, black goatee, watchful narrow eyes, violet robe with dark purple shoulders and golden sash, raising a crescent-shaped lantern that cradles a warm golden flame.
```

### CD-54 · Bà Diệp

- **id:** `ba_tra_mi_anh`
- **Vai:** Chủ quán trà Mị Ảnh
- **Hình đứng:** NPC-59
- **Ghi chú:** Bà lão: theo Hà lão / Đàm bà, không theo kiểu nữ quyến rũ (mục 109.6).

```text
A warm old woman who runs a tea house, about sixty-five, silver hair in a lopsided bun with a red maple-leaf hairpin, kind crinkled eyes and a knowing smile, brown linen robe with a green apron, a white towel over her shoulder, holding a teal glazed teapot and a small steaming cup.
```

### CD-55 · Tịch Yên

- **id:** `an_gia_tich_yen`
- **Vai:** Ẩn giả Hồ Lâm
- **Hình đứng:** hình tạm, chưa có mã NPC
- **Ghi chú:** Hình đứng hiện là ảnh tạm vẽ bằng mã cũ (áo xám lam, tóc râu bạc, cầm gương); lời tả bám đúng các nét đó.

```text
An old male forest recluse, long silver-white hair and white beard, serene but haunted eyes, misty grey-blue robe with pale trim, holding in both hands a round bronze mirror whose surface shines like still water, a faint green forest glow on his face.
```

### CD-56 · Trầm Thạch

- **id:** `huong_hoa_tram_truong`
- **Vai:** Trạm trưởng Hương Hỏa
- **Hình đứng:** NPC-60

```text
A rugged male station master in his forties, brown leather cap with ear flaps decorated with small white snake fangs, short black beard, tanned skin, fearless eyes, brown leather armour, a green snakeskin sash draped diagonally across his chest, holding a long pole with a forked iron snake catcher, a wisp of incense smoke drifting beside him.
```

### CD-57 · Chu Bảo

- **id:** `huong_hoa_mi_dien`
- **Vai:** Người giữ miếu Hương Hỏa
- **Hình đứng:** NPC-61

```text
A devout old male shrine keeper, layered brown turban, grey hair and grizzled goatee, humble peaceful eyes, plain grey robe, a necklace of large wooden prayer beads, holding three thin burning incense sticks with glowing red tips in both hands, thin smoke curling upward.
```

### CD-58 · Huệ Nghiêm

- **id:** `hue_nghiem`
- **Vai:** Sứ giả Kim Cương
- **Hình đứng:** NPC-74
- **Ghi chú:** Hình NPC-74 đang chờ người dùng duyệt (#3853).

```text
A dignified strong male monk in his forties, shaved head with three small round ordination dots, clean-shaven, tanned skin, firm honest gaze, golden-yellow robe with a red cassock patterned with plain gold lines, large wooden prayer beads around his neck, one palm raised upright before his chest, the other hand holding a staff with a large golden ring finial.
```

### CD-59 · Tạ Thanh Lam

- **id:** `thinh_kinh_tram_truong`
- **Vai:** Trạm trưởng Thính Kinh
- **Hình đứng:** NPC-62

```text
A cheerful male mountain station master in his forties, wide woven bamboo hat with a fresh green leafy twig, thin black moustache, friendly attentive eyes, green straw rain cape over a sage-green robe, a bamboo water tube at his side, holding a round woven rattan shield with a plain spiral weave.
```

### CD-60 · Tô Mặc

- **id:** `thinh_kinh_chep_kinh`
- **Vai:** Người chép kinh
- **Hình đứng:** NPC-63
- **Ghi chú:** Bỏ cuộn giấy chép kinh: gần như chắc chắn sinh chữ giả; búi tóc cài bút và vệt mực đủ kể nghề.

```text
An absorbed old male scholar, white hair in a topknot with a brush stuck through it, long white sideburns and long white beard, a smudge of black ink on his cheek, bright focused eyes, khaki-brown robe, holding up a calligraphy brush with a wet ink tip.
```

### CD-61 · Phùng Trọng Thạch

- **id:** `the_an_tram_truong`
- **Vai:** Trạm trưởng Thệ Ấn
- **Hình đứng:** NPC-64

```text
A burly male mountain station master in his fifties, a hood made of a brown bear head with round ears and small fangs, forked grizzled beard, solid trustworthy eyes, thick brown fur mantle over a slate-blue coat, one fist pressed over his heart in a vow, light snow on his shoulders.
```

### CD-62 · Sầm Tam Cô

- **id:** `the_an_giu_so`
- **Vai:** Người giữ sổ thề
- **Hình đứng:** NPC-65
- **Ghi chú:** Bà lão: không theo kiểu nữ quyến rũ. Sổ ĐÓNG, bìa trơn (hình đứng là sổ mở) để không sinh chữ.

```text
A stern but fair old woman record keeper, about sixty-five, plum-coloured headscarf with a white fur edge, grey hair parted in the middle, sharp observant eyes, mauve padded robe with a white fur collar, holding a thick closed book with a plain red cover against her chest, a thin brush with a red tip in her other hand.
```

### CD-63 · Hoắc Thiết Sơn

- **id:** `tram_truong_tranh_cuong`
- **Vai:** Trạm trưởng Tranh Cường
- **Hình đứng:** NPC-66

```text
A powerful male station master in his forties, wild reddish-brown mane of hair, red headband, a vertical scar across one eye, short rough beard, bronzed skin, fierce challenging stare, orange and black striped tiger pelt over one shoulder, dark red tunic, holding upright a heavy broad-bladed polearm with a red shaft.
```

### CD-64 · Vệ Lão Què

- **id:** `tho_san_tranh_cuong`
- **Vai:** Thợ săn già
- **Hình đứng:** NPC-67
- **Ghi chú:** Chân gỗ nằm ngoài khung bán thân.

```text
A wry old male hunter, worn brown fur hat with a red-tipped feather, long grey beard, weathered skin, one eyebrow raised with dry humour, patched brown hide coat, a wooden crutch under one arm, holding a short skinning knife, part of a striped tiger hide stretched on a wooden frame behind him.
```

### CD-65 · Diêu Không

- **id:** `vo_nhai`
- **Vai:** Thủ Môn Vô Nhai
- **Hình đứng:** NPC-36

```text
An eerie ageless male gatekeeper of an abyss tower, sickly pale greenish skin, clean-shaven gaunt face, long loose black hair, an iron circlet with a green gem on his forehead, unblinking pale eyes, dark jade-green robe with iron chains across the chest, holding a giant iron key as tall as himself, faint green light from below.
```

### CD-66 · Băng Lão Thiết

- **id:** `tho_ren_ben_cuoi`
- **Vai:** Thợ rèn Bến Cuối
- **Hình đứng:** NPC-42

```text
An old male blacksmith of a frozen wharf, dark blue hat with a thick white fur brim, forked white beard with tiny icicles, ruddy cheeks, steel-blue tunic with rolled sleeves, brown leather apron, thick white fur gloves, holding a hammer with a head of clear blue ice, cold blue forge light on his face.
```

### CD-67 · Ninh Tam Sinh

- **id:** `ninh_tam_sinh`
- **Vai:** Nữ tu hồn chưa tan
- **Hình đứng:** NPC-44

Phương án A:

```text
A hauntingly beautiful adult ghost woman in her late twenties, luminous pale bluish skin, long straight black hair with a cluster of white pagoda-tree blossoms, soft sorrowful eyes with long lashes, delicate pale rose lips, graceful white and ice-blue silk robe with a blue sash, its edges dissolving into mist, holding a sprig of white blossoms and a small oil lamp with a tiny flame. She wears a high closed collar, fully covered, tasteful and elegant.
```

Phương án B:

```text
A graceful, serene adult ghost woman in her late twenties, pale moonlit skin, long flowing black hair drifting as if underwater, white blossoms pinned above one ear, a faint wistful smile, subtle silver eye makeup, layered translucent-edged ice-blue silk over an opaque white robe with silver embroidery, looking over her shoulder, cupping a small glowing oil lamp in both hands. She wears a high closed collar, fully covered, tasteful and elegant.
```

### CD-68 · Phong chủ

- **id:** `phong_chu_tam_thien`
- **Vai:** Lãnh tụ Tầm Thiên Hội
- **Hình đứng:** NPC-45
- **Ghi chú:** Khác `phong_chu` (CD-25, áo đen viền đỏ, mũ quan): giữ áo chàm, mũ trùm. Bỏ cuộn bản đồ sao: dễ sinh chữ.

```text
A charismatic old male leader of a secret star-gazing society, deep indigo hooded robe dotted with small golden stars and edged with gold, the hood framing his clearly visible face, long silver-white beard, visionary intense eyes, a golden armillary sphere of several rings floating above his open palm with a soft glow.
```

### CD-69 · Người đếm năm

- **id:** `nguoi_dem_nam`
- **Vai:** Hội viên Tầm Thiên Hội
- **Hình đứng:** NPC-46
- **Ghi chú:** Cố ý bỏ vạch đếm năm trên quạt (hình đứng và lời thoại có) để không sinh chữ. Nếu ảnh ra nét giống chữ thì đổi hạt giống hoặc làm phẳng như CD-11.

```text
A weary obsessive male scholar in his fifties, dark scholar's cap with a grey-blue band, grey hair and grey goatee, tired eyes with dark circles, ash-purple robe with gold trim, holding a fan made of plain smooth bamboo slips in one hand and a small carving knife in the other.
```

### CD-70 · Tống Cẩm Nhi

- **id:** `tong_cam_nhi`
- **Vai:** Người bán phục sức
- **Hình đứng:** NT-01
- **Ghi chú:** Hai búi tóc dễ ra mặt trẻ con: giữ "adult" và tuổi; ảnh nào nhìn trẻ thì bỏ.

Phương án A:

```text
A charming, elegant adult seamstress in her late twenties, dark brown hair in two neat side buns with a red silk flower and gold clasps, warm brown eyes, refined makeup with coral lips, bright confident smile, well-fitted honey-brown silk robe with ivory trim and fine floral embroidery, holding a neat stack of folded silk in red, jade green and blue with a red ribbon trailing down. She wears a high closed collar, fully covered, tasteful and elegant.
```

Phương án B:

```text
A poised, stylish adult fashion merchant in her late twenties, glossy dark brown hair in two low looped side buns with a large red silk flower and gold hairpins, graceful mature face, soft rose makeup, a knowing half-smile, fitted amber-brown silk robe with a wide ivory sash, a red silk ribbon draped over her raised fingers, rolls of jade green and blue silk behind her shoulder. She wears a high closed collar, fully covered, tasteful and elegant.
```

### CD-71 · Cầm Tú

- **id:** `cam_tu_guong`
- **Vai:** Thợ tóc
- **Hình đứng:** NT-02

Phương án A:

```text
A sophisticated, alluring adult hair stylist in her early thirties, glossy black hair in two tall sculpted loops with a jade hairpin and a hanging jade tassel, fine arched brows, refined makeup with deep rose lips, assured gentle smile, fitted grey-blue silk robe with white trim and a golden sash, raising a round polished bronze hand mirror, a carved wooden comb in her other hand. She wears a high closed collar, fully covered, tasteful and elegant.
```

Phương án B:

```text
A graceful, self-assured adult hair stylist in her early thirties, elaborate double-loop black hairstyle with jade and silver ornaments, one loose strand along her cheek, smoky blue-grey eye makeup, rose lips, an appraising playful glance, layered grey-blue and white silk robe with silver embroidery, holding a carved wooden comb near her cheek, a round bronze mirror glowing softly behind her shoulder. She wears a high closed collar, fully covered, tasteful and elegant.
```

## 4. NPC không cần ảnh riêng

| id | tên | lý do |
|---|---|---|
| `lao_do_ben_cuoi` | Lão Đò (Bến Cuối, NPC-43) | cùng một người với `lao_do`: trỏ chung `npc_lao_do.webp` |
| `cao_thi` | Bảng cáo thị | là đồ vật, không phải người; hộp thoại giữ dạng chữ |

Lúc nối ảnh: `npc-portrait.test.ts` tra tên tệp theo `npcId` trong `NPC_PORTRAIT_BATCH`, nên Lão Đò cần hai dòng `npcId` cùng `id: "npc_lao_do"`; chưa thử với các bộ kiểm khác.

## 5. Xem ảnh trước khi nhận

1. Phóng to các chỗ dễ sinh ký hiệu: cờ vàng (Phương Hộ), quạt hạc (Yến Bắc Quy), thẻ tre (Người đếm năm), dải sóng trên bình (Tro Viễn), bìa sổ (Sầm Tam Cô).
2. Nền xám dễ sót trong tóc bay, khói và lông: Ninh Tam Sinh, Mạc Quy, Bằng Thất, Chu Bảo.
3. Hai người dễ lẫn: Phong chủ Tầm Thiên Hội với Tạ Hoài Chu (CD-25), Thành Xa với Sa Lão Thiết (cùng khăn quấn).
