// Sinh MẪU nhân vật theo lớp (QUYET_DINH_M3 mục 81, #1996 L0): `node client/scripts/avatar/gen-avatar.mjs [--lop <thư mục>] [--tu-lam <thư mục>] [--anh <thư mục>]`.
// - `--lop` (mặc định `docs/art/ngoai-hinh/l0`): PNG từng lớp tô bằng bảng màu QUY ƯỚC + `anchors.json`, cho hai cỡ khung (hợp đồng với bộ ghép của client, L2).
// - `--y-phuc` (mặc định `docs/art/ngoai-hinh/y-phuc`): y phục của các bậc áo bào khác đạo bào, chưa vào gói game.
// - `--dau` (mặc định `docs/art/ngoai-hinh/dau`): kiểu tóc 9-14 + mặt 7-12 (`dau-moi.mjs`), chưa vào gói game.
// - `--lo-2` (mặc định `docs/art/ngoai-hinh/lo-2`): kiểu tóc 15-20 + mặt 13-18 + phụ kiện 7-10 (#2830), đã vào gói game.
// - `--khoi-dau` (mặc định `docs/art/ngoai-hinh/khoi-dau`): y phục 9-12 + hài 7-9 (`do-khoi-dau.mjs`), chưa vào gói game.
// - `--lo-3` (mặc định `docs/art/ngoai-hinh/lo-3`): kiểu tóc 21-26 + mặt 19-24 + ngoại hình vũ khí 8-13 (`lo-3.mjs`) + phụ kiện 11-14 (`phu-kien-3.mjs`, #2830), đã vào gói game.
// - `--lo-4` (mặc định `docs/art/ngoai-hinh/lo-4`): kiểu tóc 27-32 + mặt 25-30 + phụ kiện 15-18 + ngoại hình vũ khí 14-19 (`lo-4.mjs`, #2830), đã vào gói game.
// - `--lo-5` (mặc định `docs/art/ngoai-hinh/lo-5`): kiểu tóc 33-38 + mặt 31-36 + phụ kiện 19-22 + ngoại hình vũ khí 20-25 (`lo-5.mjs`, #2830), đã vào gói game.
// - `--lo-6` (mặc định `docs/art/ngoai-hinh/lo-6`): kiểu tóc 39-44 + mặt 37-42 + phụ kiện 23-26 + ngoại hình vũ khí 26-31 (`lo-6.mjs`, #2830), đã vào gói game.
// - `--lo-7` (mặc định `docs/art/ngoai-hinh/lo-7`): kiểu tóc 45-48 + mặt 43-46 + phụ kiện 27-30 + ngoại hình vũ khí 32-35 (`lo-7.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-8` (mặc định `docs/art/ngoai-hinh/lo-8`): kiểu tóc 49-52 + mặt 47-50 + phụ kiện 31-34 + ngoại hình vũ khí 36-39 (`lo-8.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-9` (mặc định `docs/art/ngoai-hinh/lo-9`): kiểu tóc 53-56 + mặt 51-54 + phụ kiện 35-38 + ngoại hình vũ khí 40-43 (`lo-9.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-10` (mặc định `docs/art/ngoai-hinh/lo-10`): kiểu tóc 57-60 + mặt 55-58 + phụ kiện 39-42 + ngoại hình vũ khí 44-47 (`lo-10.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-11` (mặc định `docs/art/ngoai-hinh/lo-11`): kiểu tóc 61-64 + mặt 59-62 + phụ kiện 43-46 + ngoại hình vũ khí 48-51 (`lo-11.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-12` (mặc định `docs/art/ngoai-hinh/lo-12`): kiểu tóc 65-68 + mặt 63-66 + phụ kiện 47-50 + ngoại hình vũ khí 52-55 (`lo-12.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-13` (mặc định `docs/art/ngoai-hinh/lo-13`): kiểu tóc 69-72 + mặt 67-70 + phụ kiện 51-54 + ngoại hình vũ khí 56-59 (`lo-13.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-14` (mặc định `docs/art/ngoai-hinh/lo-14`): kiểu tóc 73-76 + mặt 71-74 + phụ kiện 55-58 + ngoại hình vũ khí 60-63 (`lo-14.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-15` (mặc định `docs/art/ngoai-hinh/lo-15`): kiểu tóc 77-80 + mặt 75-78 + phụ kiện 59-62 + ngoại hình vũ khí 64-67 (`lo-15.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-16` (mặc định `docs/art/ngoai-hinh/lo-16`): kiểu tóc 81-84 + mặt 79-82 + phụ kiện 63-66 + ngoại hình vũ khí 68-71 (`lo-16.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-17` (mặc định `docs/art/ngoai-hinh/lo-17`): kiểu tóc 85-88 + mặt 83-86 + phụ kiện 67-70 + ngoại hình vũ khí 72-75 (`lo-17.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-18` (mặc định `docs/art/ngoai-hinh/lo-18`): kiểu tóc 89-92 + mặt 87-90 + phụ kiện 71-74 + ngoại hình vũ khí 76-79 (`lo-18.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-19` (mặc định `docs/art/ngoai-hinh/lo-19`): kiểu tóc 93-96 + mặt 91-94 + phụ kiện 75-78 + ngoại hình vũ khí 80-83 (`lo-19.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-20` (mặc định `docs/art/ngoai-hinh/lo-20`): kiểu tóc 97-100 + mặt 95-98 + phụ kiện 79-82 + ngoại hình vũ khí 84-87 (`lo-20.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-21` (mặc định `docs/art/ngoai-hinh/lo-21`): kiểu tóc 101-104 + mặt 99-102 + phụ kiện 83-86 + ngoại hình vũ khí 88-91 (`lo-21.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-22` (mặc định `docs/art/ngoai-hinh/lo-22`): kiểu tóc 105-108 + mặt 103-106 + phụ kiện 87-90 + ngoại hình vũ khí 92-95 (`lo-22.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-23` (mặc định `docs/art/ngoai-hinh/lo-23`): kiểu tóc 109-112 + mặt 107-110 + phụ kiện 91-94 + ngoại hình vũ khí 96-99 (`lo-23.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-24` (mặc định `docs/art/ngoai-hinh/lo-24`): kiểu tóc 113-116 + mặt 111-114 + phụ kiện 95-98 + ngoại hình vũ khí 100-103 (`lo-24.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-25` (mặc định `docs/art/ngoai-hinh/lo-25`): kiểu tóc 117-120 + mặt 115-118 + phụ kiện 99-102 + ngoại hình vũ khí 104-107 (`lo-25.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-26` (mặc định `docs/art/ngoai-hinh/lo-26`): kiểu tóc 121-124 + mặt 119-122 + phụ kiện 103-106 + ngoại hình vũ khí 108-111 (`lo-26.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-27` (mặc định `docs/art/ngoai-hinh/lo-27`): kiểu tóc 125-128 + mặt 123-126 + phụ kiện 107-110 + ngoại hình vũ khí 112-115 (`lo-27.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-28` (mặc định `docs/art/ngoai-hinh/lo-28`): kiểu tóc 129-132 + mặt 127-130 + phụ kiện 111-114 + ngoại hình vũ khí 116-119 (`lo-28.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-29` (mặc định `docs/art/ngoai-hinh/lo-29`): kiểu tóc 133-136 + mặt 131-134 + phụ kiện 115-118 + ngoại hình vũ khí 120-123 (`lo-29.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-30` (mặc định `docs/art/ngoai-hinh/lo-30`): kiểu tóc 137-140 + mặt 135-138 + phụ kiện 119-122 + ngoại hình vũ khí 124-127 (`lo-30.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-31` (mặc định `docs/art/ngoai-hinh/lo-31`): kiểu tóc 141-144 + mặt 139-142 + phụ kiện 123-126 + ngoại hình vũ khí 128-131 (`lo-31.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-32` (mặc định `docs/art/ngoai-hinh/lo-32`): kiểu tóc 145-148 + mặt 143-146 + phụ kiện 127-130 + ngoại hình vũ khí 132-135 (`lo-32.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-33` (mặc định `docs/art/ngoai-hinh/lo-33`): kiểu tóc 149-152 + mặt 147-150 + phụ kiện 131-134 + ngoại hình vũ khí 136-139 (`lo-33.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-34` (mặc định `docs/art/ngoai-hinh/lo-34`): kiểu tóc 153-156 + mặt 151-154 + phụ kiện 135-138 + ngoại hình vũ khí 140-143 (`lo-34.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-35` (mặc định `docs/art/ngoai-hinh/lo-35`): kiểu tóc 157-160 + mặt 155-158 + phụ kiện 139-142 + ngoại hình vũ khí 144-147 (`lo-35.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-36` (mặc định `docs/art/ngoai-hinh/lo-36`): kiểu tóc 161-164 + mặt 159-162 + phụ kiện 143-146 + ngoại hình vũ khí 148-151 (`lo-36.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-37` (mặc định `docs/art/ngoai-hinh/lo-37`): kiểu tóc 165-168 + mặt 163-166 + phụ kiện 147-150 + ngoại hình vũ khí 152-155 (`lo-37.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-38` (mặc định `docs/art/ngoai-hinh/lo-38`): kiểu tóc 169-172 + mặt 167-170 + phụ kiện 151-154 + ngoại hình vũ khí 156-159 (`lo-38.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-39` (mặc định `docs/art/ngoai-hinh/lo-39`): kiểu tóc 173-176 + mặt 171-174 + phụ kiện 155-158 + ngoại hình vũ khí 160-163 (`lo-39.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-40` (mặc định `docs/art/ngoai-hinh/lo-40`): kiểu tóc 177-180 + mặt 175-178 + phụ kiện 159-162 + ngoại hình vũ khí 164-167 (`lo-40.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-41` (mặc định `docs/art/ngoai-hinh/lo-41`): kiểu tóc 181-184 + mặt 179-182 + phụ kiện 163-166 + ngoại hình vũ khí 168-171 (`lo-41.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-42` (mặc định `docs/art/ngoai-hinh/lo-42`): kiểu tóc 185-188 + mặt 183-186 + phụ kiện 167-170 + ngoại hình vũ khí 172-175 (`lo-42.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-43` (mặc định `docs/art/ngoai-hinh/lo-43`): kiểu tóc 189-192 + mặt 187-190 + phụ kiện 171-174 + ngoại hình vũ khí 176-179 (`lo-43.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-44` (mặc định `docs/art/ngoai-hinh/lo-44`): kiểu tóc 193-196 + mặt 191-194 + phụ kiện 175-178 + ngoại hình vũ khí 180-183 (`lo-44.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--lo-45` (mặc định `docs/art/ngoai-hinh/lo-45`): kiểu tóc 197-200 + mặt 195-198 + phụ kiện 179-182 + ngoại hình vũ khí 184-187 (`lo-45.mjs`, #2830), CHỜ DUYỆT, chưa vào gói game.
// - `--trang-phuc-2` (mặc định `docs/art/ngoai-hinh/trang-phuc-2`): y phục 13-18 + mũ 5-8 + áo choàng 5-6 + hài 10-11 (`trang-phuc-2.mjs`, #2831), đã vào gói game trừ hài.
// - `--trang-phuc-3` (mặc định `docs/art/ngoai-hinh/trang-phuc-3`): y phục 19-24 + mũ 9-12 + áo choàng 7-8 + hài 12-13 (`trang-phuc-3.mjs`, #2831), đã vào gói game trừ hài.
// - `--trang-phuc-4` (mặc định `docs/art/ngoai-hinh/trang-phuc-4`): y phục 25-30 + mũ 13-16 + áo choàng 9-10 + hài 14-15 (`trang-phuc-4.mjs`, #2831), đã vào gói game trừ hài.
// - `--trang-phuc-5` (mặc định `docs/art/ngoai-hinh/trang-phuc-5`): y phục 31-36 + mũ 17-20 + áo choàng 11-12 + hài 16-17 (`trang-phuc-5.mjs`, #2831), đã vào gói game trừ hài.
// - `--trang-phuc-6` (mặc định `docs/art/ngoai-hinh/trang-phuc-6`): y phục 37-42 + mũ 21-24 + áo choàng 13-14 + hài 18-19 (`trang-phuc-6.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-7` (mặc định `docs/art/ngoai-hinh/trang-phuc-7`): y phục 43-46 + mũ 25-27 + áo choàng 15-16 (`trang-phuc-7.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-8` (mặc định `docs/art/ngoai-hinh/trang-phuc-8`): y phục 47-50 + mũ 28-30 + áo choàng 17-18 (`trang-phuc-8.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-9` (mặc định `docs/art/ngoai-hinh/trang-phuc-9`): y phục 51-54 + mũ 31-33 + áo choàng 19-20 (`trang-phuc-9.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-10` (mặc định `docs/art/ngoai-hinh/trang-phuc-10`): y phục 55-58 + mũ 34-36 + áo choàng 21-22 (`trang-phuc-10.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-11` (mặc định `docs/art/ngoai-hinh/trang-phuc-11`): y phục 59-62 + mũ 37-39 + áo choàng 23-24 (`trang-phuc-11.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-12` (mặc định `docs/art/ngoai-hinh/trang-phuc-12`): y phục 63-66 + mũ 40-42 + áo choàng 25-26 (`trang-phuc-12.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-13` (mặc định `docs/art/ngoai-hinh/trang-phuc-13`): y phục 67-70 + mũ 43-45 + áo choàng 27-28 (`trang-phuc-13.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-14` (mặc định `docs/art/ngoai-hinh/trang-phuc-14`): y phục 71-74 + mũ 46-48 + áo choàng 29-30 (`trang-phuc-14.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-15` (mặc định `docs/art/ngoai-hinh/trang-phuc-15`): y phục 75-78 + mũ 49-51 + áo choàng 31-32 (`trang-phuc-15.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-16` (mặc định `docs/art/ngoai-hinh/trang-phuc-16`): y phục 79-82 + mũ 52-54 + áo choàng 33-34 (`trang-phuc-16.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-17` (mặc định `docs/art/ngoai-hinh/trang-phuc-17`): y phục 83-86 + mũ 55-57 + áo choàng 35-36 (`trang-phuc-17.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-18` (mặc định `docs/art/ngoai-hinh/trang-phuc-18`): y phục 87-90 + mũ 58-60 + áo choàng 37-38 (`trang-phuc-18.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-19` (mặc định `docs/art/ngoai-hinh/trang-phuc-19`): y phục 91-94 + mũ 61-63 + áo choàng 39-40 (`trang-phuc-19.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-20` (mặc định `docs/art/ngoai-hinh/trang-phuc-20`): y phục 95-98 + mũ 64-66 + áo choàng 41-42 (`trang-phuc-20.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-21` (mặc định `docs/art/ngoai-hinh/trang-phuc-21`): y phục 99-102 + mũ 67-69 + áo choàng 43-44 (`trang-phuc-21.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-22` (mặc định `docs/art/ngoai-hinh/trang-phuc-22`): y phục 103-106 + mũ 70-72 + áo choàng 45-46 (`trang-phuc-22.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-23` (mặc định `docs/art/ngoai-hinh/trang-phuc-23`): y phục 107-110 + mũ 73-75 + áo choàng 47-48 (`trang-phuc-23.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-24` (mặc định `docs/art/ngoai-hinh/trang-phuc-24`): y phục 111-114 + mũ 76-78 + áo choàng 49-50 (`trang-phuc-24.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-25` (mặc định `docs/art/ngoai-hinh/trang-phuc-25`): y phục 115-118 + mũ 79-81 + áo choàng 51-52 (`trang-phuc-25.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-26` (mặc định `docs/art/ngoai-hinh/trang-phuc-26`): y phục 119-122 + mũ 82-84 + áo choàng 53-54 (`trang-phuc-26.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-27` (mặc định `docs/art/ngoai-hinh/trang-phuc-27`): y phục 123-126 + mũ 85-87 + áo choàng 55-56 (`trang-phuc-27.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-28` (mặc định `docs/art/ngoai-hinh/trang-phuc-28`): y phục 127-130 + mũ 88-90 + áo choàng 57-58 (`trang-phuc-28.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-29` (mặc định `docs/art/ngoai-hinh/trang-phuc-29`): y phục 131-134 + mũ 91-93 + áo choàng 59-60 (`trang-phuc-29.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-30` (mặc định `docs/art/ngoai-hinh/trang-phuc-30`): y phục 135-138 + mũ 94-96 + áo choàng 61-62 (`trang-phuc-30.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-31` (mặc định `docs/art/ngoai-hinh/trang-phuc-31`): y phục 139-142 + mũ 97-99 + áo choàng 63-64 (`trang-phuc-31.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-32` (mặc định `docs/art/ngoai-hinh/trang-phuc-32`): y phục 143-146 + mũ 100-102 + áo choàng 65-66 (`trang-phuc-32.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-33` (mặc định `docs/art/ngoai-hinh/trang-phuc-33`): y phục 147-150 + mũ 103-105 + áo choàng 67-68 (`trang-phuc-33.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-34` (mặc định `docs/art/ngoai-hinh/trang-phuc-34`): y phục 151-154 + mũ 106-108 + áo choàng 69-70 (`trang-phuc-34.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-35` (mặc định `docs/art/ngoai-hinh/trang-phuc-35`): y phục 155-158 + mũ 109-111 + áo choàng 71-72 (`trang-phuc-35.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-36` (mặc định `docs/art/ngoai-hinh/trang-phuc-36`): y phục 159-162 + mũ 112-114 + áo choàng 73-74 (`trang-phuc-36.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-37` (mặc định `docs/art/ngoai-hinh/trang-phuc-37`): y phục 163-166 + mũ 115-117 + áo choàng 75-76 (`trang-phuc-37.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-38` (mặc định `docs/art/ngoai-hinh/trang-phuc-38`): y phục 167-170 + mũ 118-120 + áo choàng 77-78 (`trang-phuc-38.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-39` (mặc định `docs/art/ngoai-hinh/trang-phuc-39`): y phục 171-174 + mũ 121-123 + áo choàng 79-80 (`trang-phuc-39.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-40` (mặc định `docs/art/ngoai-hinh/trang-phuc-40`): y phục 175-178 + mũ 124-126 + áo choàng 81-82 (`trang-phuc-40.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-41` (mặc định `docs/art/ngoai-hinh/trang-phuc-41`): y phục 179-182 + mũ 127-129 + áo choàng 83-84 (`trang-phuc-41.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-42` (mặc định `docs/art/ngoai-hinh/trang-phuc-42`): y phục 183-186 + mũ 130-132 + áo choàng 85-86 (`trang-phuc-42.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-43` (mặc định `docs/art/ngoai-hinh/trang-phuc-43`): y phục 187-190 + mũ 133-135 + áo choàng 87-88 (`trang-phuc-43.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-44` (mặc định `docs/art/ngoai-hinh/trang-phuc-44`): y phục 191-194 + mũ 136-138 + áo choàng 89-90 (`trang-phuc-44.mjs`, #2831), chưa vào gói game.
// - `--trang-phuc-45` (mặc định `docs/art/ngoai-hinh/trang-phuc-45`): y phục 195-198 + mũ 139-141 + áo choàng 91-92 (`trang-phuc-45.mjs`, #2831), chưa vào gói game.
// - `--tu-lam` (mặc định `docs/art/tu-lam`): thẻ `NV-05` ở trang duyệt: T = 48x64, U = 40x52 (người dùng chọn CỠ KHUNG), giữ mọi mã khác của manifest; kèm thẻ `FX-01` (vệt chém bám mũi kiếm, `fx-slash.mjs`).
// - `--anh` (mặc định `docs/screenshots/tu-lam`): ảnh mẫu trên nền 360x640 và 1366x768 (x1 + x4).
// - `--fx` (mặc định `docs/art/ngoai-hinh/fx`): lớp HIỆU ỨNG bám neo (#1829 M6: vệt chém bám mũi kiếm, `fx-slash.mjs`; vệt đâm `cast_thrust`, `fx-thrust.mjs`; vệt bổ xuống `cast_slam`, `fx-slam.mjs`; vệt quét ngang `cast_sweep`, `fx-sweep.mjs`; quầng ở tay `cast_raise` + `cast_channel`, `fx-glow.mjs`); thư mục RIÊNG, không thêm tệp vào `l0/<cỡ>/` (hợp đồng lớp của bộ ghép).
// Tất định: chạy lại không lệch byte nào (`client/src/nhan-vat-lop.test.ts` canh).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MA_CHOANG } from "./ao-choang.mjs";
import { MA_HAI } from "./hai.mjs";
import { MA_HAI_KD, MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { MA_PHU_KIEN_2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { MA_PHU_KIEN } from "./phu-kien.mjs";
import { fileURLToPath, URL } from "node:url";
import {
  composeFrame,
  frameLayers,
  hangCatToc,
  LOOKS,
  OUTFIT_BAC,
  OUTFITS_NT,
} from "./compose.mjs";
import { writeGlow, writeGlowShots, writeGlowTuLam } from "./fx-glow.mjs";
import { writeFx, writeFxShots, writeFxTuLam } from "./fx-slash.mjs";
import { writeSlam, writeSlamShots, writeSlamTuLam } from "./fx-slam.mjs";
import { writeSweep, writeSweepShots, writeSweepTuLam } from "./fx-sweep.mjs";
import { writeThrust, writeThrustShots, writeThrustTuLam } from "./fx-thrust.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, weaponTile, Z_ORDER } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import { MA_KIEM_LO_7, MA_MAT_LO_7, MA_PHU_KIEN_7, MA_TOC_LO_7 } from "./lo-7.mjs";
import { MA_KIEM_LO_8, MA_MAT_LO_8, MA_PHU_KIEN_8, MA_TOC_LO_8 } from "./lo-8.mjs";
import { MA_KIEM_LO_11, MA_MAT_LO_11, MA_PHU_KIEN_11, MA_TOC_LO_11 } from "./lo-11.mjs";
import { MA_KIEM_LO_12, MA_MAT_LO_12, MA_PHU_KIEN_12, MA_TOC_LO_12 } from "./lo-12.mjs";
import { MA_KIEM_LO_13, MA_MAT_LO_13, MA_PHU_KIEN_13, MA_TOC_LO_13 } from "./lo-13.mjs";
import { MA_KIEM_LO_14, MA_MAT_LO_14, MA_PHU_KIEN_14, MA_TOC_LO_14 } from "./lo-14.mjs";
import { MA_KIEM_LO_15, MA_MAT_LO_15, MA_PHU_KIEN_15, MA_TOC_LO_15 } from "./lo-15.mjs";
import { MA_KIEM_LO_16, MA_MAT_LO_16, MA_PHU_KIEN_16, MA_TOC_LO_16 } from "./lo-16.mjs";
import { MA_KIEM_LO_17, MA_MAT_LO_17, MA_PHU_KIEN_17, MA_TOC_LO_17 } from "./lo-17.mjs";
import { MA_KIEM_LO_18, MA_MAT_LO_18, MA_PHU_KIEN_18, MA_TOC_LO_18 } from "./lo-18.mjs";
import { MA_KIEM_LO_19, MA_MAT_LO_19, MA_PHU_KIEN_19, MA_TOC_LO_19 } from "./lo-19.mjs";
import { MA_KIEM_LO_20, MA_MAT_LO_20, MA_PHU_KIEN_20, MA_TOC_LO_20 } from "./lo-20.mjs";
import { MA_KIEM_LO_21, MA_MAT_LO_21, MA_PHU_KIEN_21, MA_TOC_LO_21 } from "./lo-21.mjs";
import { MA_KIEM_LO_22, MA_MAT_LO_22, MA_PHU_KIEN_22, MA_TOC_LO_22 } from "./lo-22.mjs";
import { MA_KIEM_LO_23, MA_MAT_LO_23, MA_PHU_KIEN_23, MA_TOC_LO_23 } from "./lo-23.mjs";
import { MA_KIEM_LO_24, MA_MAT_LO_24, MA_PHU_KIEN_24, MA_TOC_LO_24 } from "./lo-24.mjs";
import { MA_KIEM_LO_25, MA_MAT_LO_25, MA_PHU_KIEN_25, MA_TOC_LO_25 } from "./lo-25.mjs";
import { MA_KIEM_LO_26, MA_MAT_LO_26, MA_PHU_KIEN_26, MA_TOC_LO_26 } from "./lo-26.mjs";
import { MA_KIEM_LO_27, MA_MAT_LO_27, MA_PHU_KIEN_27, MA_TOC_LO_27 } from "./lo-27.mjs";
import { MA_KIEM_LO_28, MA_MAT_LO_28, MA_PHU_KIEN_28, MA_TOC_LO_28 } from "./lo-28.mjs";
import { MA_KIEM_LO_29, MA_MAT_LO_29, MA_PHU_KIEN_29, MA_TOC_LO_29 } from "./lo-29.mjs";
import { MA_KIEM_LO_30, MA_MAT_LO_30, MA_PHU_KIEN_30, MA_TOC_LO_30 } from "./lo-30.mjs";
import { MA_KIEM_LO_31, MA_MAT_LO_31, MA_PHU_KIEN_31, MA_TOC_LO_31 } from "./lo-31.mjs";
import { MA_KIEM_LO_32, MA_MAT_LO_32, MA_PHU_KIEN_32, MA_TOC_LO_32 } from "./lo-32.mjs";
import { MA_KIEM_LO_33, MA_MAT_LO_33, MA_PHU_KIEN_33, MA_TOC_LO_33 } from "./lo-33.mjs";
import { MA_KIEM_LO_34, MA_MAT_LO_34, MA_PHU_KIEN_34, MA_TOC_LO_34 } from "./lo-34.mjs";
import { MA_KIEM_LO_35, MA_MAT_LO_35, MA_PHU_KIEN_35, MA_TOC_LO_35 } from "./lo-35.mjs";
import { MA_KIEM_LO_36, MA_MAT_LO_36, MA_PHU_KIEN_36, MA_TOC_LO_36 } from "./lo-36.mjs";
import { MA_KIEM_LO_37, MA_MAT_LO_37, MA_PHU_KIEN_37, MA_TOC_LO_37 } from "./lo-37.mjs";
import { MA_KIEM_LO_38, MA_MAT_LO_38, MA_PHU_KIEN_38, MA_TOC_LO_38 } from "./lo-38.mjs";
import { MA_KIEM_LO_39, MA_MAT_LO_39, MA_PHU_KIEN_39, MA_TOC_LO_39 } from "./lo-39.mjs";
import { MA_KIEM_LO_40, MA_MAT_LO_40, MA_PHU_KIEN_40, MA_TOC_LO_40 } from "./lo-40.mjs";
import { MA_KIEM_LO_41, MA_MAT_LO_41, MA_PHU_KIEN_41, MA_TOC_LO_41 } from "./lo-41.mjs";
import { MA_KIEM_LO_42, MA_MAT_LO_42, MA_PHU_KIEN_42, MA_TOC_LO_42 } from "./lo-42.mjs";
import { MA_KIEM_LO_43, MA_MAT_LO_43, MA_PHU_KIEN_43, MA_TOC_LO_43 } from "./lo-43.mjs";
import { MA_KIEM_LO_44, MA_MAT_LO_44, MA_PHU_KIEN_44, MA_TOC_LO_44 } from "./lo-44.mjs";
import { MA_KIEM_LO_45, MA_MAT_LO_45, MA_PHU_KIEN_45, MA_TOC_LO_45 } from "./lo-45.mjs";
import { MA_KIEM_LO_10, MA_MAT_LO_10, MA_PHU_KIEN_10, MA_TOC_LO_10 } from "./lo-10.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { COT_MAT, MA_MAT, matTile } from "./mat.mjs";
import { ANIMS, BODY_ANIMS, FX_ANIMS, SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { decodePNG, Surface } from "./surface.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";
import { MA_CHOANG_TP2, MA_HAI_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_HAI_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_HAI_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_HAI_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_HAI_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8, MA_MU_TP8, MA_OUTFIT_TP8 } from "./trang-phuc-8.mjs";
import { MA_CHOANG_TP10, MA_MU_TP10, MA_OUTFIT_TP10 } from "./trang-phuc-10.mjs";
import { MA_CHOANG_TP11, MA_MU_TP11, MA_OUTFIT_TP11 } from "./trang-phuc-11.mjs";
import { MA_CHOANG_TP12, MA_MU_TP12, MA_OUTFIT_TP12 } from "./trang-phuc-12.mjs";
import { MA_CHOANG_TP13, MA_MU_TP13, MA_OUTFIT_TP13 } from "./trang-phuc-13.mjs";
import { MA_CHOANG_TP14, MA_MU_TP14, MA_OUTFIT_TP14 } from "./trang-phuc-14.mjs";
import { MA_CHOANG_TP15, MA_MU_TP15, MA_OUTFIT_TP15 } from "./trang-phuc-15.mjs";
import { MA_CHOANG_TP16, MA_MU_TP16, MA_OUTFIT_TP16 } from "./trang-phuc-16.mjs";
import { MA_CHOANG_TP17, MA_MU_TP17, MA_OUTFIT_TP17 } from "./trang-phuc-17.mjs";
import { MA_CHOANG_TP18, MA_MU_TP18, MA_OUTFIT_TP18 } from "./trang-phuc-18.mjs";
import { MA_CHOANG_TP19, MA_MU_TP19, MA_OUTFIT_TP19 } from "./trang-phuc-19.mjs";
import { MA_CHOANG_TP20, MA_MU_TP20, MA_OUTFIT_TP20 } from "./trang-phuc-20.mjs";
import { MA_CHOANG_TP21, MA_MU_TP21, MA_OUTFIT_TP21 } from "./trang-phuc-21.mjs";
import { MA_CHOANG_TP22, MA_MU_TP22, MA_OUTFIT_TP22 } from "./trang-phuc-22.mjs";
import { MA_CHOANG_TP23, MA_MU_TP23, MA_OUTFIT_TP23 } from "./trang-phuc-23.mjs";
import { MA_CHOANG_TP24, MA_MU_TP24, MA_OUTFIT_TP24 } from "./trang-phuc-24.mjs";
import { MA_CHOANG_TP25, MA_MU_TP25, MA_OUTFIT_TP25 } from "./trang-phuc-25.mjs";
import { MA_CHOANG_TP26, MA_MU_TP26, MA_OUTFIT_TP26 } from "./trang-phuc-26.mjs";
import { MA_CHOANG_TP27, MA_MU_TP27, MA_OUTFIT_TP27 } from "./trang-phuc-27.mjs";
import { MA_CHOANG_TP28, MA_MU_TP28, MA_OUTFIT_TP28 } from "./trang-phuc-28.mjs";
import { MA_CHOANG_TP29, MA_MU_TP29, MA_OUTFIT_TP29 } from "./trang-phuc-29.mjs";
import { MA_CHOANG_TP30, MA_MU_TP30, MA_OUTFIT_TP30 } from "./trang-phuc-30.mjs";
import { MA_CHOANG_TP31, MA_MU_TP31, MA_OUTFIT_TP31 } from "./trang-phuc-31.mjs";
import { MA_CHOANG_TP32, MA_MU_TP32, MA_OUTFIT_TP32 } from "./trang-phuc-32.mjs";
import { MA_CHOANG_TP33, MA_MU_TP33, MA_OUTFIT_TP33 } from "./trang-phuc-33.mjs";
import { MA_CHOANG_TP34, MA_MU_TP34, MA_OUTFIT_TP34 } from "./trang-phuc-34.mjs";
import { MA_CHOANG_TP35, MA_MU_TP35, MA_OUTFIT_TP35 } from "./trang-phuc-35.mjs";
import { MA_CHOANG_TP36, MA_MU_TP36, MA_OUTFIT_TP36 } from "./trang-phuc-36.mjs";
import { MA_CHOANG_TP37, MA_MU_TP37, MA_OUTFIT_TP37 } from "./trang-phuc-37.mjs";
import { MA_CHOANG_TP38, MA_MU_TP38, MA_OUTFIT_TP38 } from "./trang-phuc-38.mjs";
import { MA_CHOANG_TP39, MA_MU_TP39, MA_OUTFIT_TP39 } from "./trang-phuc-39.mjs";
import { MA_CHOANG_TP40, MA_MU_TP40, MA_OUTFIT_TP40 } from "./trang-phuc-40.mjs";
import { MA_CHOANG_TP41, MA_MU_TP41, MA_OUTFIT_TP41 } from "./trang-phuc-41.mjs";
import { MA_CHOANG_TP42, MA_MU_TP42, MA_OUTFIT_TP42 } from "./trang-phuc-42.mjs";
import { MA_CHOANG_TP43, MA_MU_TP43, MA_OUTFIT_TP43 } from "./trang-phuc-43.mjs";
import { MA_CHOANG_TP44, MA_MU_TP44, MA_OUTFIT_TP44 } from "./trang-phuc-44.mjs";
import { MA_CHOANG_TP45, MA_MU_TP45, MA_OUTFIT_TP45 } from "./trang-phuc-45.mjs";
import { MA_CHOANG_TP9, MA_MU_TP9, MA_OUTFIT_TP9 } from "./trang-phuc-9.mjs";

/** Mã ở trang duyệt + ngày vẽ. */
export const MA = "NV-05";
export const NGAY = "2026-12-14";
/** Hướng VẼ (hướng `left` = gương của `right`). */
export const DRAWN_DIRS = ["down", "right", "up"];
export const GENDERS = ["nam", "nu"];
/**
 * Năm tư thế niệm chiêu (L4, #2002) có HÀNG THÂN riêng trong tờ lớp, NỐI SAU idle / walk / slash theo thứ tự của `AVATAR_ANIMS` (`shared/src/avatar-anim.ts`):
 * cột cũ không dời (gói đã phát hành đọc theo `cot`). Tư thế + số khung lấy từ `FX_ANIMS` của `rig.mjs` (cùng bộ xương với vệt hiệu ứng FX-02..06).
 */
export const CAST_ROWS = ["cast_thrust", "cast_sweep", "cast_raise", "cast_slam", "cast_channel"];
/** Mọi trạng thái có cột trong tờ lớp (thứ tự = thứ tự cột). */
export const SHEET_ANIMS = {
  ...ANIMS,
  ...Object.fromEntries(CAST_ROWS.map((a) => [a, FX_ANIMS[a]])),
  // chạy, bị đánh, gục, đả tọa vẽ SAU năm tư thế niệm chiêu nên nằm ở cuối (KHÁC thứ tự của `AVATAR_ANIMS`): bên đọc tra `cot`, không suy từ thứ tự
  ...BODY_ANIMS,
};
const ANIM_LIST = Object.entries(SHEET_ANIMS);
const COLS = ANIM_LIST.reduce((n, [, k]) => n + k, 0);

const repo = (rel) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const arg = (flag, def) => {
  const i = process.argv.indexOf(flag);
  const v = i >= 0 ? process.argv[i + 1] : undefined;
  return path.resolve(v && !v.startsWith("--") ? v : repo(def));
};
const write = (file, buf) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
};
const each = (fn) => {
  for (const dir of DRAWN_DIRS) {
    let col = 0;
    for (const [anim, n] of ANIM_LIST) for (let f = 0; f < n; f++) fn(dir, anim, f, col++);
  }
};
const pt = (p) => [Math.round(p.x), Math.round(p.y)];

/** Bảng neo của một cỡ khung: dùng CHUNG cho hai giới (test canh). */
export function anchorsOf(S, gender = "nam") {
  const T = headTileSize(S);
  const frames = {};
  each((dir, anim, f) => {
    const J = skeleton(S, gender, dir, anim, f);
    ((frames[dir] ??= {})[anim] ??= []).push({
      head: [J.headAnchor.x, J.headAnchor.y],
      hairPose: J.pose.hair,
      facePose: J.pose.mat,
      handR: pt(J.armR.hand),
      handL: pt(J.armL.hand),
      footR: pt(J.legR.ankle),
      footL: pt(J.legL.ankle),
      weapon: J.weapon,
    });
  });
  return {
    phien_ban: 1,
    khung: [S.W, S.H],
    neo_chan: [S.cx, S.ground],
    hoat_anh: SHEET_ANIMS,
    // cột ĐẦU của mỗi trạng thái trong lưới khung: trạng thái mới chỉ NỐI THÊM cột ở cuối (hoặc tệp riêng), không dời cột cũ (B đọc từ đây, không suy từ thứ tự)
    cot: Object.fromEntries(
      ANIM_LIST.map(([a], i) => [a, ANIM_LIST.slice(0, i).reduce((n, [, k]) => n + k, 0)]),
    ),
    huong_ve: DRAWN_DIRS,
    huong_left: "gương của right (lật ngang cả khung đã ghép; lớp asym mới vẽ riêng)",
    o_dau: { rong: T.w, cao: T.h, tam: [T.ox, T.oy], cat_toc: hangCatToc(S) },
    o_vu_khi: {
      canh: weaponTile(S, 0).w,
      tam: [weaponTile(S, 0).w / 2, weaponTile(S, 0).w / 2],
      so_goc: 8,
    },
    thu_tu_lop: Z_ORDER,
    khung_hinh: frames,
  };
}

/** Tờ lớp theo lưới khung: cột = idle 4 + walk 6 + slash 5 + năm tư thế `cast_*` x 4 + run 6 + hurt 2 (L4), hàng = down / right / up. */
export function bodySheet(S, gender, name, look = LOOKS[gender]) {
  const sheet = new Surface(COLS * S.W, DRAWN_DIRS.length * S.H);
  each((dir, anim, f, col) => {
    const { parts } = frameLayers(S, look, dir, anim, f);
    sheet.blit(parts[name].layer.paint(), col * S.W, DRAWN_DIRS.indexOf(dir) * S.H);
  });
  return sheet;
}
function tileSheet(S, cols, tile) {
  const T = headTileSize(S);
  const sheet = new Surface(cols * T.w, DRAWN_DIRS.length * T.h);
  DRAWN_DIRS.forEach((dir, r) => {
    for (let c = 0; c < cols; c++) sheet.blit(tile(dir, c).paint(), c * T.w, r * T.h);
  });
  return sheet;
}

/** Y phục của các bậc áo bào khác đạo bào: thư mục RIÊNG `y-phuc/<cỡ>/`, chép vào gói game cùng `l0/` (mỗi tờ 2080x156, trần RAM 32 MB cả gói ở `perf-budget.json`). */
export const Y_PHUC_MOI = OUTFIT_BAC.filter((id) => id !== "dao_bao");
export function writeYPhuc(dir) {
  for (const S of Object.values(SIZES))
    for (const g of GENDERS)
      for (const id of Y_PHUC_MOI)
        write(
          path.join(dir, S.id, `outfit-${id}-${g}.png`),
          bodySheet(S, g, "outfit", { ...LOOKS[g], outfit: id }).toPNG(),
        );
}

/** Y phục ngoại trang (khoá = mã ô `outfit`) + áo choàng: thư mục RIÊNG `ngoai-trang/<cỡ>/`, đã chép vào gói game (mỗi tờ 1,24 MB RAM; kho lớp giữ tối đa 24 MiB, #2542). */
export const Y_PHUC_NT = Object.keys(OUTFITS_NT);
export function writeNgoaiTrang(dir) {
  for (const S of Object.values(SIZES))
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(path.join(dir, S.id, `${ten}-${g}.png`), bodySheet(S, g, lop, look).toPNG());
      for (const id of Y_PHUC_NT) ghi(`outfit-${id}`, "outfit", { ...LOOKS[g], outfit: id });
      for (const m of MA_CHOANG) ghi(`cloak-${m}`, "cloak", { ...LOOKS[g], choang: m });
    }
}

/** Hài ngoại trang (mã 1 ở `l0/`): thư mục RIÊNG `hai/<cỡ>/`, chép vào gói game cùng `l0/`. */
export const HAI_MOI = MA_HAI.filter((m) => m !== "1");
export function writeHai(dir) {
  for (const S of Object.values(SIZES))
    for (const g of GENDERS)
      for (const hai of HAI_MOI)
        write(
          path.join(dir, S.id, `boots-${hai}-${g}.png`),
          bodySheet(S, g, "boots", { ...LOOKS[g], hai }).toPNG(),
        );
}

/** Mũ (ô `hat`): lớp đầu chung hai giới, một cột x 3 hàng ô đầu; thư mục RIÊNG `mu/<cỡ>/`, đã chép vào gói game (B đọc lớp `hat`: #2581). */
export function writeMu(dir) {
  for (const S of Object.values(SIZES))
    for (const m of MA_MU)
      write(
        path.join(dir, S.id, `hat-${m}.png`),
        tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG(),
      );
}

/** Phụ kiện (ô `accessory`): cùng lưới khung với y phục, riêng mỗi giới; thư mục RIÊNG `phu-kien/<cỡ>/`, đã chép vào gói game (B đọc lớp `accessory`: #2582). */
export function writePhuKien(dir) {
  for (const S of Object.values(SIZES))
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN)
        write(
          path.join(dir, S.id, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
}

/** Mười món SHOP (`shop.mjs`): cùng dạng tờ với y phục / hài / áo choàng / kiếm đang có; thư mục RIÊNG `shop/<cỡ>/`, đã chép vào gói game TRỪ hài (chờ duyệt lại HAI-04..06). */
export function writeShop(dir) {
  for (const S of Object.values(SIZES)) {
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(dir, S.id, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_SHOP.outfit) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_SHOP.boots) ghi(`boots-${m}`, "boots", { hai: m });
      for (const m of MA_SHOP.cloak) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
    for (const m of MA_SHOP.weaponSkin)
      write(path.join(dir, S.id, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Kiểu tóc 9-14, mặt 7-12 (`dau-moi.mjs`): cùng dạng tờ với tóc / mặt ở `l0/`; thư mục RIÊNG `dau/<cỡ>/`, đã chép vào gói game (#2845). */
export function writeDau(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_MOI) ghiToc(d, S, m);
    for (const m of MA_MAT_MOI) ghiMat(d, S, m);
  }
}
/** Lô ngoại hình hai (#2830): kiểu tóc 15-20, mặt 13-18 (`dau-moi-2.mjs`), phụ kiện 7-10 (`phu-kien-2.mjs`); thư mục RIÊNG `lo-2/<cỡ>/`, đã chép vào gói game. */
export function writeLo2(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_MOI_2) ghiToc(d, S, m);
    for (const m of MA_MAT_MOI_2) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_2)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
  }
}
/** Lô ngoại hình ba (#2830, `lo-3.mjs`, `phu-kien-3.mjs`): kiểu tóc 21-26, mặt 19-24, phụ kiện 11-14, ngoại hình vũ khí 8-13; thư mục RIÊNG `lo-3/<cỡ>/`, đã chép vào gói game. */
export function writeLo3(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_3) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_3) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_3)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_3) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Lô ngoại hình bốn (#2830, `lo-4.mjs`): kiểu tóc 27-32, mặt 25-30, phụ kiện 15-18, ngoại hình vũ khí 14-19; thư mục RIÊNG `lo-4/<cỡ>/`, đã chép vào gói game. */
export function writeLo4(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_4) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_4) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_4)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_4) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Lô ngoại hình năm (#2830, `lo-5.mjs`): kiểu tóc 33-38, mặt 31-36, phụ kiện 19-22, ngoại hình vũ khí 20-25; thư mục RIÊNG `lo-5/<cỡ>/`, đã chép vào gói game. */
export function writeLo5(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_5) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_5) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_5)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_5) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Lô ngoại hình sáu (#2830, `lo-6.mjs`): kiểu tóc 39-44, mặt 37-42, phụ kiện 23-26, ngoại hình vũ khí 26-31; thư mục RIÊNG `lo-6/<cỡ>/`, đã chép vào gói game. */
export function writeLo6(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_6) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_6) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_6)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_6) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Lô ngoại hình bảy (#2830, `lo-7.mjs`): kiểu tóc 45-48, mặt 43-46, phụ kiện 27-30, ngoại hình vũ khí 32-35; thư mục RIÊNG `lo-7/<cỡ>/`, CHƯA vào gói game. */
export function writeLo7(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_7) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_7) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_7)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_7) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Lô ngoại hình tám (#2830, `lo-8.mjs`): kiểu tóc 49-52, mặt 47-50, phụ kiện 31-34, ngoại hình vũ khí 36-39; thư mục RIÊNG `lo-8/<cỡ>/`, CHƯA vào gói game. */
export function writeLo8(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_8) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_8) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_8)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_8) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Lô ngoại hình chín (#2830, `lo-9.mjs`): kiểu tóc 53-56, mặt 51-54, phụ kiện 35-38, ngoại hình vũ khí 40-43; thư mục RIÊNG `lo-9/<cỡ>/`, CHƯA vào gói game. */
export function writeLo9(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_9) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_9) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_9)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_9) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười (#2830, `lo-10.mjs`): kiểu tóc 57-60, mặt 55-58, phụ kiện 39-42, ngoại hình vũ khí 44-47; thư mục RIÊNG `lo-10/<cỡ>/`, CHƯA vào gói game. */
export function writeLo10(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_10) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_10) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_10)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_10) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười một (#2830, `lo-11.mjs`): kiểu tóc 61-64, mặt 59-62, phụ kiện 43-46, ngoại hình vũ khí 48-51; thư mục RIÊNG `lo-11/<cỡ>/`, CHƯA vào gói game. */
export function writeLo11(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_11) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_11) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_11)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_11) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Lô ngoại hình mười hai (#2830, `lo-12.mjs`): kiểu tóc 65-68, mặt 63-66, phụ kiện 47-50, ngoại hình vũ khí 52-55; thư mục RIÊNG `lo-12/<cỡ>/`, CHƯA vào gói game. */
export function writeLo12(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_12) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_12) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_12)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_12) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười ba (#2830, `lo-13.mjs`): kiểu tóc 69-72, mặt 67-70, phụ kiện 51-54, ngoại hình vũ khí 56-59; thư mục RIÊNG `lo-13/<cỡ>/`, CHƯA vào gói game. */
export function writeLo13(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_13) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_13) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_13)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_13) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười bốn (#2830, `lo-14.mjs`): kiểu tóc 73-76, mặt 71-74, phụ kiện 55-58, ngoại hình vũ khí 60-63; thư mục RIÊNG `lo-14/<cỡ>/`, CHƯA vào gói game. */
export function writeLo14(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_14) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_14) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_14)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_14) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười lăm (#2830, `lo-15.mjs`): kiểu tóc 77-80, mặt 75-78, phụ kiện 59-62, ngoại hình vũ khí 64-67; thư mục RIÊNG `lo-15/<cỡ>/`, CHƯA vào gói game. */
export function writeLo15(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_15) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_15) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_15)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_15) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười sáu (#2830, `lo-16.mjs`): kiểu tóc 81-84, mặt 79-82, phụ kiện 63-66, ngoại hình vũ khí 68-71; thư mục RIÊNG `lo-16/<cỡ>/`, CHƯA vào gói game. */
export function writeLo16(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_16) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_16) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_16)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_16) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười bảy (#2830, `lo-17.mjs`): kiểu tóc 85-88, mặt 83-86, phụ kiện 67-70, ngoại hình vũ khí 72-75; thư mục RIÊNG `lo-17/<cỡ>/`, CHƯA vào gói game. */
export function writeLo17(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_17) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_17) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_17)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_17) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười tám (#2830, `lo-18.mjs`): kiểu tóc 89-92, mặt 87-90, phụ kiện 71-74, ngoại hình vũ khí 76-79; thư mục RIÊNG `lo-18/<cỡ>/`, CHƯA vào gói game. */
export function writeLo18(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_18) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_18) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_18)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_18) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình mười chín (#2830, `lo-19.mjs`): kiểu tóc 93-96, mặt 91-94, phụ kiện 75-78, ngoại hình vũ khí 80-83; thư mục RIÊNG `lo-19/<cỡ>/`, CHƯA vào gói game. */
export function writeLo19(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_19) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_19) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_19)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_19) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi (#2830, `lo-20.mjs`): kiểu tóc 97-100, mặt 95-98, phụ kiện 79-82, ngoại hình vũ khí 84-87; thư mục RIÊNG `lo-20/<cỡ>/`, CHƯA vào gói game. */
export function writeLo20(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_20) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_20) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_20)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_20) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi mốt (#2830, `lo-21.mjs`): kiểu tóc 101-104, mặt 99-102, phụ kiện 83-86, ngoại hình vũ khí 88-91; thư mục RIÊNG `lo-21/<cỡ>/`, CHƯA vào gói game. */
export function writeLo21(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_21) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_21) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_21)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_21) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi hai (#2830, `lo-22.mjs`): kiểu tóc 105-108, mặt 103-106, phụ kiện 87-90, ngoại hình vũ khí 92-95; thư mục RIÊNG `lo-22/<cỡ>/`, CHƯA vào gói game. */
export function writeLo22(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_22) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_22) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_22)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_22) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi ba (#2830, `lo-23.mjs`): kiểu tóc 109-112, mặt 107-110, phụ kiện 91-94, ngoại hình vũ khí 96-99; thư mục RIÊNG `lo-23/<cỡ>/`, CHƯA vào gói game. */
export function writeLo23(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_23) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_23) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_23)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_23) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi bốn (#2830, `lo-24.mjs`): kiểu tóc 113-116, mặt 111-114, phụ kiện 95-98, ngoại hình vũ khí 100-103; thư mục RIÊNG `lo-24/<cỡ>/`, CHƯA vào gói game. */
export function writeLo24(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_24) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_24) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_24)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_24) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi lăm (#2830, `lo-25.mjs`): kiểu tóc 117-120, mặt 115-118, phụ kiện 99-102, ngoại hình vũ khí 104-107; thư mục RIÊNG `lo-25/<cỡ>/`, CHƯA vào gói game. */
export function writeLo25(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_25) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_25) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_25)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_25) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi sáu (#2830, `lo-26.mjs`): kiểu tóc 121-124, mặt 119-122, phụ kiện 103-106, ngoại hình vũ khí 108-111; thư mục RIÊNG `lo-26/<cỡ>/`, CHƯA vào gói game. */
export function writeLo26(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_26) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_26) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_26)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_26) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi bảy (#2830, `lo-27.mjs`): kiểu tóc 125-128, mặt 123-126, phụ kiện 107-110, ngoại hình vũ khí 112-115; thư mục RIÊNG `lo-27/<cỡ>/`, CHƯA vào gói game. */
export function writeLo27(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_27) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_27) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_27)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_27) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi tám (#2830, `lo-28.mjs`): kiểu tóc 129-132, mặt 127-130, phụ kiện 111-114, ngoại hình vũ khí 116-119; thư mục RIÊNG `lo-28/<cỡ>/`, CHƯA vào gói game. */
export function writeLo28(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_28) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_28) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_28)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_28) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình hai mươi chín (#2830, `lo-29.mjs`): kiểu tóc 133-136, mặt 131-134, phụ kiện 115-118, ngoại hình vũ khí 120-123; thư mục RIÊNG `lo-29/<cỡ>/`, CHƯA vào gói game. */
export function writeLo29(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_29) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_29) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_29)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_29) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi (#2830, `lo-30.mjs`): kiểu tóc 137-140, mặt 135-138, phụ kiện 119-122, ngoại hình vũ khí 124-127; thư mục RIÊNG `lo-30/<cỡ>/`, CHƯA vào gói game. */
export function writeLo30(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_30) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_30) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_30)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_30) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi mốt (#2830, `lo-31.mjs`): kiểu tóc 141-144, mặt 139-142, phụ kiện 123-126, ngoại hình vũ khí 128-131; thư mục RIÊNG `lo-31/<cỡ>/`, CHƯA vào gói game. */
export function writeLo31(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_31) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_31) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_31)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_31) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi hai (#2830, `lo-32.mjs`): kiểu tóc 145-148, mặt 143-146, phụ kiện 127-130, ngoại hình vũ khí 132-135; thư mục RIÊNG `lo-32/<cỡ>/`, CHƯA vào gói game. */
export function writeLo32(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_32) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_32) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_32)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_32) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi ba (#2830, `lo-33.mjs`): kiểu tóc 149-152, mặt 147-150, phụ kiện 131-134, ngoại hình vũ khí 136-139; thư mục RIÊNG `lo-33/<cỡ>/`, CHƯA vào gói game. */
export function writeLo33(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_33) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_33) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_33)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_33) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi tư (#2830, `lo-34.mjs`): kiểu tóc 153-156, mặt 151-154, phụ kiện 135-138, ngoại hình vũ khí 140-143; thư mục RIÊNG `lo-34/<cỡ>/`, CHƯA vào gói game. */
export function writeLo34(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_34) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_34) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_34)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_34) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi lăm (#2830, `lo-35.mjs`): kiểu tóc 157-160, mặt 155-158, phụ kiện 139-142, ngoại hình vũ khí 144-147; thư mục RIÊNG `lo-35/<cỡ>/`, CHƯA vào gói game. */
export function writeLo35(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_35) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_35) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_35)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_35) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi sáu (#2830, `lo-36.mjs`): kiểu tóc 161-164, mặt 159-162, phụ kiện 143-146, ngoại hình vũ khí 148-151; thư mục RIÊNG `lo-36/<cỡ>/`, CHƯA vào gói game. */
export function writeLo36(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_36) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_36) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_36)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_36) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi bảy (#2830, `lo-37.mjs`): kiểu tóc 165-168, mặt 163-166, phụ kiện 147-150, ngoại hình vũ khí 152-155; thư mục RIÊNG `lo-37/<cỡ>/`, CHƯA vào gói game. */
export function writeLo37(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_37) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_37) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_37)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_37) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi tám (#2830, `lo-38.mjs`): kiểu tóc 169-172, mặt 167-170, phụ kiện 151-154, ngoại hình vũ khí 156-159; thư mục RIÊNG `lo-38/<cỡ>/`, CHƯA vào gói game. */
export function writeLo38(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_38) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_38) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_38)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_38) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình ba mươi chín (#2830, `lo-39.mjs`): kiểu tóc 173-176, mặt 171-174, phụ kiện 155-158, ngoại hình vũ khí 160-163; thư mục RIÊNG `lo-39/<cỡ>/`, CHƯA vào gói game. */
export function writeLo39(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_39) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_39) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_39)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_39) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình bốn mươi (#2830, `lo-40.mjs`): kiểu tóc 177-180, mặt 175-178, phụ kiện 159-162, ngoại hình vũ khí 164-167; thư mục RIÊNG `lo-40/<cỡ>/`, CHƯA vào gói game. */
export function writeLo40(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_40) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_40) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_40)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_40) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình bốn mươi mốt (#2830, `lo-41.mjs`): kiểu tóc 181-184, mặt 179-182, phụ kiện 163-166, ngoại hình vũ khí 168-171; thư mục RIÊNG `lo-41/<cỡ>/`, CHƯA vào gói game. */
export function writeLo41(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_41) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_41) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_41)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_41) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình bốn mươi hai (#2830, `lo-42.mjs`): kiểu tóc 185-188, mặt 183-186, phụ kiện 167-170, ngoại hình vũ khí 172-175; thư mục RIÊNG `lo-42/<cỡ>/`, CHƯA vào gói game. */
export function writeLo42(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_42) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_42) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_42)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_42) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình bốn mươi ba (#2830, `lo-43.mjs`): kiểu tóc 189-192, mặt 187-190, phụ kiện 171-174, ngoại hình vũ khí 176-179; thư mục RIÊNG `lo-43/<cỡ>/`, CHƯA vào gói game. */
export function writeLo43(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_43) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_43) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_43)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_43) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình bốn mươi bốn (#2830, `lo-44.mjs`): kiểu tóc 193-196, mặt 191-194, phụ kiện 175-178, ngoại hình vũ khí 180-183; thư mục RIÊNG `lo-44/<cỡ>/`, CHƯA vào gói game. */
export function writeLo44(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_44) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_44) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_44)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_44) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}

/** Lô ngoại hình bốn mươi lăm (#2830, `lo-45.mjs`): kiểu tóc 197-200, mặt 195-198, phụ kiện 179-182, ngoại hình vũ khí 184-187; thư mục RIÊNG `lo-45/<cỡ>/`, CHƯA vào gói game. */
export function writeLo45(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_TOC_LO_45) ghiToc(d, S, m);
    for (const m of MA_MAT_LO_45) ghiMat(d, S, m);
    for (const g of GENDERS)
      for (const m of MA_PHU_KIEN_45)
        write(
          path.join(d, `accessory-${m}-${g}.png`),
          bodySheet(S, g, "accessory", { ...LOOKS[g], phuKien: m }).toPNG(),
        );
    for (const m of MA_KIEM_LO_45) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
  }
}
/** Y phục 9-12, hài 7-9 (`do-khoi-dau.mjs`): cùng dạng tờ với y phục / hài đang có; thư mục RIÊNG `khoi-dau/<cỡ>/`, đã chép y phục vào gói game (#2845); hài chờ duyệt (HAI-07..09). */
export function writeKhoiDau(dir) {
  for (const S of Object.values(SIZES))
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(dir, S.id, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_KD) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_HAI_KD) ghi(`boots-${m}`, "boots", { hai: m });
    }
}
/** Trang phục đợt hai (#2831, `trang-phuc-2.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-2/<cỡ>/`, đã chép vào gói game TRỪ hài. */
export function writeTrangPhuc2(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP2)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP2) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP2) ghi(`cloak-${m}`, "cloak", { choang: m });
      for (const m of MA_HAI_TP2) ghi(`boots-${m}`, "boots", { hai: m });
    }
  }
}
/** Trang phục đợt ba (#2831, `trang-phuc-3.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-3/<cỡ>/`, đã chép vào gói game TRỪ hài. */
export function writeTrangPhuc3(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP3)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP3) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP3) ghi(`cloak-${m}`, "cloak", { choang: m });
      for (const m of MA_HAI_TP3) ghi(`boots-${m}`, "boots", { hai: m });
    }
  }
}
/** Trang phục đợt bốn (#2831, `trang-phuc-4.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-4/<cỡ>/`, đã chép vào gói game TRỪ hài. */
export function writeTrangPhuc4(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP4)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP4) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP4) ghi(`cloak-${m}`, "cloak", { choang: m });
      for (const m of MA_HAI_TP4) ghi(`boots-${m}`, "boots", { hai: m });
    }
  }
}

/** Trang phục đợt năm (#2831, `trang-phuc-5.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-5/<cỡ>/`, đã chép vào gói game TRỪ hài. */
export function writeTrangPhuc5(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP5)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP5) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP5) ghi(`cloak-${m}`, "cloak", { choang: m });
      for (const m of MA_HAI_TP5) ghi(`boots-${m}`, "boots", { hai: m });
    }
  }
}

/** Trang phục đợt sáu (#2831, `trang-phuc-6.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-6/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc6(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP6)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP6) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP6) ghi(`cloak-${m}`, "cloak", { choang: m });
      for (const m of MA_HAI_TP6) ghi(`boots-${m}`, "boots", { hai: m });
    }
  }
}
/** Trang phục đợt bảy (#2831, `trang-phuc-7.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-7/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc7(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP7)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP7) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP7) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}
/** Trang phục đợt tám (#2831, `trang-phuc-8.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-8/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc8(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP8)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP8) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP8) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}
/** Trang phục đợt chín (#2831, `trang-phuc-9.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-9/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc9(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP9)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP9) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP9) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt mười (#2831, `trang-phuc-10.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-10/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc10(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP10)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP10) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP10) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}
/** Trang phục đợt mười một (#2831, `trang-phuc-11.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-11/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc11(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP11)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP11) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP11) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}
/** Trang phục đợt mười hai (#2831, `trang-phuc-12.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-12/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc12(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP12)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP12) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP12) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}
/** Trang phục đợt mười ba (#2831, `trang-phuc-13.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-13/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc13(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP13)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP13) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP13) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt mười bốn (#2831, `trang-phuc-14.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-14/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc14(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP14)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP14) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP14) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt mười lăm (#2831, `trang-phuc-15.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-15/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc15(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP15)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP15) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP15) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt mười sáu (#2831, `trang-phuc-16.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-16/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc16(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP16)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP16) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP16) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt mười bảy (#2831, `trang-phuc-17.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-17/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc17(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP17)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP17) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP17) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt mười tám (#2831, `trang-phuc-18.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-18/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc18(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP18)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP18) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP18) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt mười chín (#2831, `trang-phuc-19.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-19/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc19(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP19)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP19) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP19) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi (#2831, `trang-phuc-20.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-20/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc20(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP20)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP20) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP20) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi mốt (#2831, `trang-phuc-21.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-21/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc21(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP21)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP21) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP21) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi hai (#2831, `trang-phuc-22.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-22/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc22(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP22)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP22) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP22) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi ba (#2831, `trang-phuc-23.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-23/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc23(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP23)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP23) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP23) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi bốn (#2831, `trang-phuc-24.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-24/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc24(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP24)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP24) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP24) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi lăm (#2831, `trang-phuc-25.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-25/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc25(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP25)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP25) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP25) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi sáu (#2831, `trang-phuc-26.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-26/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc26(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP26)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP26) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP26) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi bảy (#2831, `trang-phuc-27.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-27/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc27(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP27)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP27) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP27) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi tám (#2831, `trang-phuc-28.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-28/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc28(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP28)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP28) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP28) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt hai mươi chín (#2831, `trang-phuc-29.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-29/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc29(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP29)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP29) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP29) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi (#2831, `trang-phuc-30.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-30/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc30(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP30)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP30) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP30) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi mốt (#2831, `trang-phuc-31.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-31/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc31(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP31)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP31) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP31) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi hai (#2831, `trang-phuc-32.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-32/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc32(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP32)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP32) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP32) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi ba (#2831, `trang-phuc-33.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-33/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc33(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP33)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP33) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP33) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi tư (#2831, `trang-phuc-34.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-34/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc34(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP34)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP34) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP34) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi lăm (#2831, `trang-phuc-35.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-35/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc35(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP35)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP35) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP35) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi sáu (#2831, `trang-phuc-36.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-36/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc36(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP36)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP36) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP36) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi bảy (#2831, `trang-phuc-37.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-37/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc37(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP37)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP37) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP37) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi tám (#2831, `trang-phuc-38.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-38/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc38(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP38)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP38) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP38) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt ba mươi chín (#2831, `trang-phuc-39.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-39/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc39(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP39)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP39) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP39) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt bốn mươi (#2831, `trang-phuc-40.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-40/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc40(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP40)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP40) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP40) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt bốn mươi mốt (#2831, `trang-phuc-41.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-41/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc41(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP41)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP41) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP41) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt bốn mươi hai (#2831, `trang-phuc-42.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-42/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc42(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP42)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP42) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP42) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt bốn mươi ba (#2831, `trang-phuc-43.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-43/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc43(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP43)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP43) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP43) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt bốn mươi bốn (#2831, `trang-phuc-44.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-44/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc44(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP44)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP44) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP44) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}

/** Trang phục đợt bốn mươi lăm (#2831, `trang-phuc-45.mjs`): cùng dạng tờ với các ô đang có; thư mục RIÊNG `trang-phuc-45/<cỡ>/`, CHƯA vào gói game. */
export function writeTrangPhuc45(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const m of MA_MU_TP45)
      write(path.join(d, `hat-${m}.png`), tileSheet(S, 1, (dr) => muTile(S, dr, m)).toPNG());
    for (const g of GENDERS) {
      const ghi = (ten, lop, look) =>
        write(
          path.join(d, `${ten}-${g}.png`),
          bodySheet(S, g, lop, { ...LOOKS[g], ...look }).toPNG(),
        );
      for (const m of MA_OUTFIT_TP45) ghi(`outfit-${m}`, "outfit", { outfit: m });
      for (const m of MA_CHOANG_TP45) ghi(`cloak-${m}`, "cloak", { choang: m });
    }
  }
}
function ghiToc(d, S, m) {
  write(
    path.join(d, `hair-${m}-back.png`),
    tileSheet(S, 2, (dr, c) => tocSau(S, dr, c, m)).toPNG(),
  );
  write(path.join(d, `hair-${m}-front.png`), tileSheet(S, 1, (dr) => tocTruoc(S, dr, m)).toPNG());
}
const ghiMat = (d, S, m) =>
  write(
    path.join(d, `face-${m}.png`),
    tileSheet(S, COT_MAT, (dr, c) => matTile(S, dr, c, m)).toPNG(),
  );

/** Tờ kiếm: tám góc trên một hàng. */
function kiemSheet(S, m) {
  const n = weaponTile(S, 0).w;
  const ws = new Surface(8 * n, n);
  for (let a = 0; a < 8; a++) ws.blit(kiemTile(S, a, m).paint(), a * n, 0);
  return ws;
}

export function writeLayers(dir) {
  for (const S of Object.values(SIZES)) {
    const d = path.join(dir, S.id);
    for (const g of GENDERS) {
      write(path.join(d, `body-${g}.png`), bodySheet(S, g, "body").toPNG());
      write(path.join(d, `boots-1-${g}.png`), bodySheet(S, g, "boots").toPNG());
      write(path.join(d, `outfit-dao_bao-${g}.png`), bodySheet(S, g, "outfit").toPNG());
    }
    for (const m of MA_TOC) ghiToc(d, S, m);
    for (const m of MA_MAT) ghiMat(d, S, m);
    for (const m of MA_KIEM) write(path.join(d, `weapon-${m}.png`), kiemSheet(S, m).toPNG());
    write(path.join(d, "anchors.json"), `${JSON.stringify(anchorsOf(S))}\n`);
  }
}

/** Dải mẫu của trang duyệt: mỗi giới idle xuống 4, đi xuống 6, đi phải 6, chém phải 5, đi lên 6 (27 khung x 2 giới). */
const STRIP = [
  ["down", "idle"],
  ["down", "walk"],
  ["right", "walk"],
  ["right", "slash"],
  ["up", "walk"],
];
export function stripOf(S) {
  const frames = [];
  for (const g of GENDERS)
    for (const [dir, anim] of STRIP)
      for (let f = 0; f < ANIMS[anim]; f++) frames.push(composeFrame(S, LOOKS[g], dir, anim, f));
  const strip = new Surface(frames.length * S.W, S.H);
  frames.forEach((fr, i) => strip.blit(fr, i * S.W, 0));
  return { strip, n: frames.length };
}

/** Hình ĐANG dùng (chibi 32x40, bốn khung đi xuống) cắt từ atlas chính để so cỡ. */
function hienTai() {
  const atlas = JSON.parse(fs.readFileSync(repo("client/public/assets/atlas.json"), "utf-8"));
  const png = decodePNG(fs.readFileSync(repo("client/public/assets/atlas.png")));
  const out = new Surface(4 * 32, 40);
  for (let i = 0; i < 4; i++) {
    const f = atlas.frames[`me-walk-down-${i}`].frame;
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++) {
        const a = png.alpha(f.x + x, f.y + y);
        if (a) out.set(i * 32 + x, y, png.rgb(f.x + x, f.y + y), a);
      }
  }
  return out;
}

export function writeTuLam(dir) {
  const file = path.join(dir, "manifest.json");
  const manifest = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf-8"))
    : { phien_ban: 1, ma: {} };
  const phuong_an = [];
  for (const [chu, S] of [
    ["T", SIZES.L],
    ["U", SIZES.S],
  ]) {
    const { strip, n } = stripOf(S);
    write(path.join(dir, MA, `${chu}.png`), strip.toPNG());
    phuong_an.push({
      chu,
      ten: `theo lớp, khung ${S.id}`,
      anh: `${MA}/${chu}.png`,
      chu_thich: `khung ${S.id}, nhân vật cao ~${Math.round(S.footH + S.shin + S.thigh + S.torso + S.neck + 2.7 * S.headR)} px: nam rồi nữ, mỗi giới đứng 4 + đi xuống 6 + đi phải 6 + chém phải 5 + đi lên 6; ghép từ lớp thân / hài / đạo bào / mặt / tóc búi cao / kiếm`,
      co_goc: [S.W, S.H],
      so_khung: n,
      ngay: NGAY,
    });
  }
  write(path.join(dir, MA, "hien-tai.png"), hienTai().toPNG());
  manifest.ma[MA] = {
    doi_tuong: "Người chơi theo LỚP (mục 81): mẫu nam + nữ — chọn CỠ KHUNG",
    nhom: "NV",
    hien_tai: {
      anh: `${MA}/hien-tai.png`,
      chu_thich: "đang dùng: chibi 32x40 (đi xuống 4 khung)",
      co_goc: [32, 40],
      so_khung: 4,
    },
    phuong_an,
  };
  // `co_goc` viết trên một dòng như Prettier (cùng cách với `gen-assets.mjs --tu-lam`)
  write(
    file,
    `${JSON.stringify(manifest, null, 2).replace(/\[\n\s+(\d+),\n\s+(\d+)\n\s+\]/g, "[$1, $2]")}\n`,
  );
}

/** Ảnh mẫu trên nền cỡ màn hình: hàng trên x1 (hình đang dùng, rồi hai cỡ, hai giới, bốn hướng), bên dưới x4. */
export function writeShots(dir) {
  for (const [vw, vh] of [
    [360, 640],
    [1366, 768],
  ]) {
    const bg = new Surface(vw, vh).fill(0x6f8f5a);
    for (let y = 0; y < vh; y += 32)
      for (let x = (y / 32) % 2 ? 0 : 32; x < vw; x += 64)
        for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) bg.set(x + i, y + j, 0x688856);
    const cur = hienTai();
    const one = new Surface(32, 40);
    one.blit(cur, 0, 0);
    let x = 8;
    let y = 8;
    bg.blit(one, x, y + 24);
    x += 40;
    for (const S of Object.values(SIZES))
      for (const g of GENDERS)
        for (const d of ["down", "right", "up", "left"]) {
          if (x + S.W > vw) {
            x = 8;
            y += 72;
          }
          bg.blit(
            composeFrame(S, LOOKS[g], d, d === "right" ? "walk" : "idle", 1),
            x,
            y + 64 - S.H,
          );
          x += S.W + 4;
        }
    y += 80;
    x = 8;
    const big = [];
    for (const S of Object.values(SIZES))
      for (const g of GENDERS)
        big.push(
          composeFrame(S, LOOKS[g], "down", "idle", 0).scale(4),
          composeFrame(S, LOOKS[g], "right", "slash", 2).scale(4),
        );
    big.unshift(one.scale(4));
    let rowH = 0;
    for (const b of big) {
      if (x + b.w > vw) {
        x = 8;
        y += rowH + 8;
        rowH = 0;
      }
      if (y + b.h > vh) break;
      bg.blit(b, x, y);
      x += b.w + 8;
      rowH = Math.max(rowH, b.h);
    }
    write(path.join(dir, `${MA}-mau-lop-${vw}x${vh}.png`), bg.toPNG());
  }
  // tờ đủ khung: mỗi cỡ, mỗi giới, bốn hướng x 15 khung (x2)
  for (const S of Object.values(SIZES)) {
    const sheet = new Surface(COLS * S.W, 8 * S.H).fill(0x6f8f5a);
    let r = 0;
    for (const g of GENDERS)
      for (const d of ["down", "right", "up", "left"]) {
        let c = 0;
        for (const [anim, n] of ANIM_LIST)
          for (let f = 0; f < n; f++)
            sheet.blit(composeFrame(S, LOOKS[g], d, anim, f), c++ * S.W, r * S.H);
        r++;
      }
    write(path.join(dir, `${MA}-du-khung-${S.id}.png`), sheet.scale(2).toPNG());
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeLayers(arg("--lop", "docs/art/ngoai-hinh/l0"));
  writeYPhuc(arg("--y-phuc", "docs/art/ngoai-hinh/y-phuc"));
  writeNgoaiTrang(arg("--ngoai-trang", "docs/art/ngoai-hinh/ngoai-trang"));
  writeHai(arg("--hai", "docs/art/ngoai-hinh/hai"));
  writeMu(arg("--mu", "docs/art/ngoai-hinh/mu"));
  writeShop(arg("--shop", "docs/art/ngoai-hinh/shop"));
  writeDau(arg("--dau", "docs/art/ngoai-hinh/dau"));
  writeLo2(arg("--lo-2", "docs/art/ngoai-hinh/lo-2"));
  writeLo3(arg("--lo-3", "docs/art/ngoai-hinh/lo-3"));
  writeLo4(arg("--lo-4", "docs/art/ngoai-hinh/lo-4"));
  writeLo5(arg("--lo-5", "docs/art/ngoai-hinh/lo-5"));
  writeLo6(arg("--lo-6", "docs/art/ngoai-hinh/lo-6"));
  writeLo7(arg("--lo-7", "docs/art/ngoai-hinh/lo-7"));
  writeLo8(arg("--lo-8", "docs/art/ngoai-hinh/lo-8"));
  writeLo9(arg("--lo-9", "docs/art/ngoai-hinh/lo-9"));
  writeLo10(arg("--lo-10", "docs/art/ngoai-hinh/lo-10"));
  writeLo11(arg("--lo-11", "docs/art/ngoai-hinh/lo-11"));
  writeLo12(arg("--lo-12", "docs/art/ngoai-hinh/lo-12"));
  writeLo13(arg("--lo-13", "docs/art/ngoai-hinh/lo-13"));
  writeLo14(arg("--lo-14", "docs/art/ngoai-hinh/lo-14"));
  writeLo15(arg("--lo-15", "docs/art/ngoai-hinh/lo-15"));
  writeLo16(arg("--lo-16", "docs/art/ngoai-hinh/lo-16"));
  writeLo17(arg("--lo-17", "docs/art/ngoai-hinh/lo-17"));
  writeLo18(arg("--lo-18", "docs/art/ngoai-hinh/lo-18"));
  writeLo19(arg("--lo-19", "docs/art/ngoai-hinh/lo-19"));
  writeLo20(arg("--lo-20", "docs/art/ngoai-hinh/lo-20"));
  writeLo21(arg("--lo-21", "docs/art/ngoai-hinh/lo-21"));
  writeLo22(arg("--lo-22", "docs/art/ngoai-hinh/lo-22"));
  writeLo23(arg("--lo-23", "docs/art/ngoai-hinh/lo-23"));
  writeLo24(arg("--lo-24", "docs/art/ngoai-hinh/lo-24"));
  writeLo25(arg("--lo-25", "docs/art/ngoai-hinh/lo-25"));
  writeLo26(arg("--lo-26", "docs/art/ngoai-hinh/lo-26"));
  writeLo27(arg("--lo-27", "docs/art/ngoai-hinh/lo-27"));
  writeLo28(arg("--lo-28", "docs/art/ngoai-hinh/lo-28"));
  writeLo29(arg("--lo-29", "docs/art/ngoai-hinh/lo-29"));
  writeLo30(arg("--lo-30", "docs/art/ngoai-hinh/lo-30"));
  writeLo31(arg("--lo-31", "docs/art/ngoai-hinh/lo-31"));
  writeLo32(arg("--lo-32", "docs/art/ngoai-hinh/lo-32"));
  writeLo33(arg("--lo-33", "docs/art/ngoai-hinh/lo-33"));
  writeLo34(arg("--lo-34", "docs/art/ngoai-hinh/lo-34"));
  writeLo35(arg("--lo-35", "docs/art/ngoai-hinh/lo-35"));
  writeLo36(arg("--lo-36", "docs/art/ngoai-hinh/lo-36"));
  writeLo37(arg("--lo-37", "docs/art/ngoai-hinh/lo-37"));
  writeLo38(arg("--lo-38", "docs/art/ngoai-hinh/lo-38"));
  writeLo39(arg("--lo-39", "docs/art/ngoai-hinh/lo-39"));
  writeLo40(arg("--lo-40", "docs/art/ngoai-hinh/lo-40"));
  writeLo41(arg("--lo-41", "docs/art/ngoai-hinh/lo-41"));
  writeLo42(arg("--lo-42", "docs/art/ngoai-hinh/lo-42"));
  writeLo43(arg("--lo-43", "docs/art/ngoai-hinh/lo-43"));
  writeLo44(arg("--lo-44", "docs/art/ngoai-hinh/lo-44"));
  writeLo45(arg("--lo-45", "docs/art/ngoai-hinh/lo-45"));
  writeKhoiDau(arg("--khoi-dau", "docs/art/ngoai-hinh/khoi-dau"));
  writeTrangPhuc2(arg("--trang-phuc-2", "docs/art/ngoai-hinh/trang-phuc-2"));
  writeTrangPhuc3(arg("--trang-phuc-3", "docs/art/ngoai-hinh/trang-phuc-3"));
  writeTrangPhuc4(arg("--trang-phuc-4", "docs/art/ngoai-hinh/trang-phuc-4"));
  writeTrangPhuc5(arg("--trang-phuc-5", "docs/art/ngoai-hinh/trang-phuc-5"));
  writeTrangPhuc6(arg("--trang-phuc-6", "docs/art/ngoai-hinh/trang-phuc-6"));
  writeTrangPhuc7(arg("--trang-phuc-7", "docs/art/ngoai-hinh/trang-phuc-7"));
  writeTrangPhuc8(arg("--trang-phuc-8", "docs/art/ngoai-hinh/trang-phuc-8"));
  writeTrangPhuc9(arg("--trang-phuc-9", "docs/art/ngoai-hinh/trang-phuc-9"));
  writeTrangPhuc10(arg("--trang-phuc-10", "docs/art/ngoai-hinh/trang-phuc-10"));
  writeTrangPhuc11(arg("--trang-phuc-11", "docs/art/ngoai-hinh/trang-phuc-11"));
  writeTrangPhuc12(arg("--trang-phuc-12", "docs/art/ngoai-hinh/trang-phuc-12"));
  writeTrangPhuc13(arg("--trang-phuc-13", "docs/art/ngoai-hinh/trang-phuc-13"));
  writeTrangPhuc14(arg("--trang-phuc-14", "docs/art/ngoai-hinh/trang-phuc-14"));
  writeTrangPhuc15(arg("--trang-phuc-15", "docs/art/ngoai-hinh/trang-phuc-15"));
  writeTrangPhuc16(arg("--trang-phuc-16", "docs/art/ngoai-hinh/trang-phuc-16"));
  writeTrangPhuc17(arg("--trang-phuc-17", "docs/art/ngoai-hinh/trang-phuc-17"));
  writeTrangPhuc18(arg("--trang-phuc-18", "docs/art/ngoai-hinh/trang-phuc-18"));
  writeTrangPhuc19(arg("--trang-phuc-19", "docs/art/ngoai-hinh/trang-phuc-19"));
  writeTrangPhuc20(arg("--trang-phuc-20", "docs/art/ngoai-hinh/trang-phuc-20"));
  writeTrangPhuc21(arg("--trang-phuc-21", "docs/art/ngoai-hinh/trang-phuc-21"));
  writeTrangPhuc22(arg("--trang-phuc-22", "docs/art/ngoai-hinh/trang-phuc-22"));
  writeTrangPhuc23(arg("--trang-phuc-23", "docs/art/ngoai-hinh/trang-phuc-23"));
  writeTrangPhuc24(arg("--trang-phuc-24", "docs/art/ngoai-hinh/trang-phuc-24"));
  writeTrangPhuc25(arg("--trang-phuc-25", "docs/art/ngoai-hinh/trang-phuc-25"));
  writeTrangPhuc26(arg("--trang-phuc-26", "docs/art/ngoai-hinh/trang-phuc-26"));
  writeTrangPhuc27(arg("--trang-phuc-27", "docs/art/ngoai-hinh/trang-phuc-27"));
  writeTrangPhuc28(arg("--trang-phuc-28", "docs/art/ngoai-hinh/trang-phuc-28"));
  writeTrangPhuc29(arg("--trang-phuc-29", "docs/art/ngoai-hinh/trang-phuc-29"));
  writeTrangPhuc30(arg("--trang-phuc-30", "docs/art/ngoai-hinh/trang-phuc-30"));
  writeTrangPhuc31(arg("--trang-phuc-31", "docs/art/ngoai-hinh/trang-phuc-31"));
  writeTrangPhuc32(arg("--trang-phuc-32", "docs/art/ngoai-hinh/trang-phuc-32"));
  writeTrangPhuc33(arg("--trang-phuc-33", "docs/art/ngoai-hinh/trang-phuc-33"));
  writeTrangPhuc34(arg("--trang-phuc-34", "docs/art/ngoai-hinh/trang-phuc-34"));
  writeTrangPhuc35(arg("--trang-phuc-35", "docs/art/ngoai-hinh/trang-phuc-35"));
  writeTrangPhuc36(arg("--trang-phuc-36", "docs/art/ngoai-hinh/trang-phuc-36"));
  writeTrangPhuc37(arg("--trang-phuc-37", "docs/art/ngoai-hinh/trang-phuc-37"));
  writeTrangPhuc38(arg("--trang-phuc-38", "docs/art/ngoai-hinh/trang-phuc-38"));
  writeTrangPhuc39(arg("--trang-phuc-39", "docs/art/ngoai-hinh/trang-phuc-39"));
  writeTrangPhuc40(arg("--trang-phuc-40", "docs/art/ngoai-hinh/trang-phuc-40"));
  writeTrangPhuc41(arg("--trang-phuc-41", "docs/art/ngoai-hinh/trang-phuc-41"));
  writeTrangPhuc42(arg("--trang-phuc-42", "docs/art/ngoai-hinh/trang-phuc-42"));
  writeTrangPhuc43(arg("--trang-phuc-43", "docs/art/ngoai-hinh/trang-phuc-43"));
  writeTrangPhuc44(arg("--trang-phuc-44", "docs/art/ngoai-hinh/trang-phuc-44"));
  writeTrangPhuc45(arg("--trang-phuc-45", "docs/art/ngoai-hinh/trang-phuc-45"));
  writePhuKien(arg("--phu-kien", "docs/art/ngoai-hinh/phu-kien"));
  writeTuLam(arg("--tu-lam", "docs/art/tu-lam"));
  writeFxTuLam(arg("--tu-lam", "docs/art/tu-lam"));
  writeThrustTuLam(arg("--tu-lam", "docs/art/tu-lam"));
  writeSlamTuLam(arg("--tu-lam", "docs/art/tu-lam"));
  writeSweepTuLam(arg("--tu-lam", "docs/art/tu-lam"));
  writeGlowTuLam(arg("--tu-lam", "docs/art/tu-lam"));
  writeShots(arg("--anh", "docs/screenshots/tu-lam"));
  writeFx(arg("--fx", "docs/art/ngoai-hinh/fx"));
  writeFxShots(arg("--anh", "docs/screenshots/tu-lam"));
  writeThrust(arg("--fx", "docs/art/ngoai-hinh/fx"));
  writeThrustShots(arg("--anh", "docs/screenshots/tu-lam"));
  writeSlam(arg("--fx", "docs/art/ngoai-hinh/fx"));
  writeSlamShots(arg("--anh", "docs/screenshots/tu-lam"));
  writeSweep(arg("--fx", "docs/art/ngoai-hinh/fx"));
  writeSweepShots(arg("--anh", "docs/screenshots/tu-lam"));
  writeGlow(arg("--fx", "docs/art/ngoai-hinh/fx"));
  writeGlowShots(arg("--anh", "docs/screenshots/tu-lam"));
  process.stdout.write(`Đã sinh mẫu nhân vật theo lớp (${MA}).\n`);
}
