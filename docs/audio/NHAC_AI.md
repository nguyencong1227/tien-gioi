# Nhạc nền AI: danh sách bản và lời nhắc

Bản thay dần 5 nhạc Vạn Kiếp đang dùng tạm (QUYET_DINH_M3 mục 111.4). Model: ACE-Step 1.5, gọi bằng `~/TT/ops/bin/tao-am-thanh`. Thứ tự trong bảng là thứ tự làm.

## Luật chung

- Không lời, không giọng người, không nhại giai điệu bài có thật; lời nhắc không nêu tên bài, tác giả, phim hay game.
- Mỗi bản 90-180 giây, tải về ≤ 2 MB, độ to khoảng -20 LUFS, đỉnh ≤ -1 dBTP. Client tự nối chéo 3 giây ở cuối bài, nên đoạn đầu và đoạn cuối phải cùng nhịp độ và không tắt hẳn.
- Tạo 3 seed mỗi bản, đo (LUFS, đỉnh, khoảng lặng, chênh lệch đầu / cuối) rồi chọn một. Ghi `docs/audio/nguon/<tên>.json` (model, lời nhắc, seed, thời lượng) và một dòng ở `CREDITS.md`.

Lời nhắc đầy đủ: `Chinese traditional, xianxia, <lời nhắc riêng>, soft sustained strings, continuous, game soundtrack`, 120 giây. Rút ra từ các bản thử 26/12:

- Viết dạng nhãn ngắn cách nhau dấu phẩy thì bài liền mạch; viết thành câu văn dài thì bài bị ngắt quãng.
- Tránh `sparse`, `lone`, `quiet` ở bài nền lặp: bản ra ngắt quãng (NH-39, 40, 42 lượt đầu). Nêu phần đệm chạy liên tục (`steady guzheng pattern`, `rippling arpeggios`).
- Không viết câu phủ định (`no vocals`, `no ending`...): bản thử có câu phủ định bị ngắt khúc, có bản gần như im lặng.

Chọn bản và điểm cắt: `node client/scripts/am-thanh/cat-nhac.mjs NH-11` (điểm nối vòng đúng số ô nhịp, ít khoảng tụt).

## Danh sách

| Mã | Dùng ở | Nhịp, điệu | Lời nhắc riêng |
|---|---|---|---|
| NH-10 | Màn tiêu đề | 66, cung | solo guqin opening, xiao flute above slow strings, distant temple bell, vast sea of clouds at dawn, solemn and hopeful |
| NH-11 | Lạc Hà Trấn | 84, cung | plucked guzheng melody, light dizi, soft pipa accompaniment, riverside market town at sunset, homely and gentle |
| NH-12 | Lạc Hà, ngoài trấn | 76, chủy | dizi lead over guzheng arpeggios, light woodblock, open green hills, curious first steps |
| NH-13 | Hắc Phong Cốc | 80, vũ | low xiao, muted pipa tremolo, frame drum heartbeat, bandit valley with black wind, wary |
| NH-14 | Âm Sương Trạch | 60, vũ | breathy xiao, sparse guqin harmonics, low drone, cold marsh in fog, lonely and eerie |
| NH-15 | Hàn Vân Lĩnh | 68, thương | erhu lead, icy bell chimes, slow strings, snowbound mountain pass, austere beauty |
| NH-16 | Lang Hoang | 92, vũ | morin khuur style fiddle, hand drums, wide steppe under wolf moon, restless |
| NH-17 | Uy Vân Kinh | 72, vũ | dark pipa, bowed low strings, cracked temple gong, ruined capital stained by blood cult, oppressive |
| NH-18 | Triều Khư | 70, thương | flowing guzheng waves, xiao calls, deep drum swells, sunken city beneath the tide, mysterious |
| NH-19 | U Hồn Điện | 56, vũ | solo guqin, whispering winds, bianzhong bronze bells, hall of wandering souls, sorrowful stillness |
| NH-20 | Kiếm Trạch | 88, thương | sharp pipa strums, ringing metal tones, taut strings, lake of ten thousand swords, proud and cold |
| NH-21 | Thiên Môn Hạ | 74, cung | full guzheng and strings, sheng chords, great bells, gate of heaven above floating islands, majestic |
| NH-22 | Hồ Lâm Hải | 78, giốc | playful dizi, teasing pipa, soft hand bells, fox forest by moonlight, charming and sly |
| NH-23 | Ma Xà Hoang | 82, vũ | slithering erhu slides, rattling percussion, low drone, desert of demon serpents, hypnotic |
| NH-24 | U Hùng Lĩnh | 64, chủy | heavy large drums, low bowed strings, wooden clappers, ridge of giant bears, ponderous |
| NH-25 | Liệt Hổ Hoang | 98, chủy | driving hand drums, bold suona phrases kept distant, burning savanna of tigers, fierce |
| NH-26 | Linh Viên Sơn | 100, giốc | bouncing dizi, woodblocks, quick pipa, mountain of clever apes, mischievous and bright |
| NH-27 | Tông môn | 70, cung | guqin and xiao duet, morning bell, courtyard sword practice, dignified and calm |
| NH-28 | Vô Nhai Uyên | 62, vũ | deep drone, bianzhong bells, slow pulse drum, endless abyss tower, tension rising in layers |
| NH-29 | Bí cảnh | 76, thương | glassy guzheng harmonics, xiao, soft pulse, hidden realm full of old formations, wonder with danger |
| NH-30 | Quyết đấu, đấu trường | 128, thương | fast pipa, tight war drums, dizi flourishes, two swordsmen face to face, sharp and fair |
| NH-31 | Trùm, giai đoạn đầu | 120, vũ | large war drums, low strings ostinato, erhu cries, ancient beast awakens, threatening |
| NH-32 | Trùm, giai đoạn sau | 140, vũ | same instruments as the first stage, faster drums, full strings, suona calls, desperate climax |
| NH-33 | Hoàng Tuyền, luân hồi | 50, vũ | solo xiao, faint water, very slow bells, ferry across the river of forgetting, grief turning to peace |
| NH-34 | Đột phá, lôi kiếp | 110, chủy | rolling drums, rising strings and guzheng glissandi, thunder like percussion, heaven tests the cultivator, triumphant end |
| NH-35 | Thanh Lộ Trạm (Hắc Phong Cốc) | 78, cung | soft dizi, plucked liuqin, light wooden clappers, small waystation sheltered from the wind, warm lantern light, weary travellers resting |
| NH-36 | Vọng Sương Trạm (Âm Sương Trạch) | 66, vũ | mellow xiao, gentle guzheng, small bronze wind chimes, stilt house refuge above the marsh, morning dew, quiet comfort |
| NH-37 | Hàn Vân Trạm (Hàn Vân Lĩnh) | 72, thương | warm erhu, soft yangqin, muffled hand drum, mountain inn by the fire while snow falls outside, cosy and nostalgic |
| NH-38 | Tuyết Đao Quan (Lang Hoang) | 86, chủy | steady frame drums, low suona far away, plucked sanxian, frontier fortress at dusk, banners in the wind, steadfast soldiers |
| NH-39 | Uy Vân Kinh (trạm, Huyết Trận Uy Vân) | 70, vũ | sombre erhu melody, steady plucked pipa pattern, flowing guzheng accompaniment, low cello pulse, faded imperial capital, uneasy calm |
| NH-40 | Bến Vong Xuyên (Triều Khư) | 64, thương | xiao melody over constantly rippling guzheng arpeggios, gentle hand drum, old ferry landing at night, wistful and flowing |
| NH-41 | Vọng Quan (U Hồn Điện) | 82, giốc | plucked ruan, desert flute, light frame drum, border gate at the edge of the sands, sunset caravan, warm and distant |
| NH-42 | Tiểu Phong Quan (Kiếm Trạch) | 76, cung | clear dizi melody, steady guzheng pattern, light frame drum, mountain pass fortress in morning light, dignified and hopeful |
| NH-43 | Bến Cuối (Thiên Môn Hạ) | 72, cung | xiao melody, steady guzheng arpeggios, warm sheng chords, soft hand bells, last ferry landing beneath the gate of heaven, serene and hopeful |
| NH-44 | Mị Ảnh Trạm (Hồ Lâm Hải) | 80, giốc | graceful pipa melody, flowing guzheng accompaniment, light hand drum, forest waystation with paper lanterns, charming and gentle |
| NH-45 | Hương Hỏa Trạm (Ma Xà Hoang) | 74, vũ | mellow erhu melody, steady plucked ruan pattern, soft temple bells, incense shrine at a desert waystation, devout and warm |
| NH-46 | Thệ Ấn Trạm (U Hùng Lĩnh) | 70, chủy | warm erhu melody, steady deep frame drum, plucked sanxian pattern, sturdy mountain waystation where oaths are sworn, solemn and loyal |
| NH-47 | Tranh Cường Trạm (Liệt Hổ Hoang) | 92, chủy | bold dizi melody, steady hand drums, strummed ruan pattern, frontier market of proud warriors, lively and confident |
| NH-48 | Thính Kinh Trạm (Linh Viên Sơn) | 76, giốc | playful dizi melody, flowing guzheng accompaniment, light woodblock pattern, temple waystation on a green mountain, bright and studious |

NH-31 và NH-32 phải cùng điệu và cùng bộ nhạc cụ để nối chéo lúc trùm đổi giai đoạn. NH-35 trở đi là nhạc riêng của các trạm ngoài Lạc Hà, thêm dần vài bản mỗi đợt; trạm chưa có bản thì dùng NH-01. Khi đưa từng bản vào game: thêm vào bảng `AI` của `client/scripts/am-thanh/nen.mjs` rồi chạy nó (ghi `tep.json`), mở rộng `pickMusic` theo `mapId`, bổ sung `DANH_MUC.md`.
