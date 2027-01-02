// Kỳ ngộ dọc đường — lô 2 part 2 (QUYET_DINH_M3 mục 137.4; người dùng chỉ định 2027-01-01).
// Dữ liệu riêng của Dev G, gộp vào `KY_NGO_EVENTS` (shared/src/ky-ngo-data.ts) để KHÔNG đụng Dev E.
// Nguồn: `encounters/bien_co/{duong,hoang_da}.yaml`, `di_tuong.yaml`, `phan_do.yaml` của bản sao Vạn Kiếp Tu
// Tiên (Asset nguồn 3) — những biến cố CHƯA dùng ở lô 1 và part 2-1; bỏ chữ Hán, KHÔNG lấy nội dung hợp hoan /
// khêu gợi, KHÔNG chép cơ chế (mãi lộ / xúc xắc thân pháp) mà khung ky-ngo không có.
// Khung luật ở `ky-ngo.ts` (kết cục KHÔNG được mất kiếp / tụt cảnh giới / lấy đồ). Mỗi sự kiện ghi một dòng
// ở `docs/NGUON_NOI_DUNG.md` mục 3. Quái trong `fight` hợp cảnh giới theo `MONSTER_REALM`, KHÔNG phải trùm.
// "Chia theo vùng bản đồ": khung `ky-ngo.ts` có trường `noi` (duong/tran) — đa số sự kiện `noi: "duong"`,
// riêng `ky_ngo_gui_boc` xảy ra trong quán trọ nên `noi: "tran"` (hộp chỉ hiện đúng nơi diễn ra).
import { SuKienKyNgo } from "./ky-ngo";

export const KY_NGO_DOT3: SuKienKyNgo[] = [
  // Vùng: rừng núi ven đường (bien_co/duong). Cây sồi già đổ chắn lối, mấy kẻ cướp đường núp lùm đòi mãi lộ.
  {
    id: "ky_ngo_cay_do_chan_loi",
    title: "Cây đổ chắn lối",
    noi: "duong",
    minRealm: 1,
    maxRealm: 2,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một cây sồi già đổ rầm chắn ngang đường, vết rìu ở gốc còn trắng nhựa. Hai bên lùm cây vọng ra tiếng cười, vài kẻ cướp đường nhô đầu ra đòi “mãi lộ” mới cho qua.",
    choices: [
      {
        id: "ep_chung_lui",
        label: "Thần thức rợn lên, ép chúng lui",
        requires: { stat: "thanThuc", min: 2 },
        ok: {
          log: "Thần thức ngươi rợn lên như mây đen đè đỉnh. Mấy kẻ cướp đường mặt cắt không còn giọt máu, kéo nhau lủi vào rừng. Ngươi bước qua thân cây, lòng thêm hiểu một tầng về thế của người mạnh.",
          tuViPct: 1,
        },
      },
      {
        id: "lenh_vet",
        label: "Lẻn vượt thân cây lúc chúng mất cảnh giác",
        ok: {
          log: "Ngươi sát người men theo thân cây đổ, lẻn qua trước khi chúng kịp phát hiện. Tiếng chửi đuổi theo một quãng rồi tắt. Nhanh mà khôn.",
          tuViPct: 0.5,
        },
      },
      {
        id: "quay_lui",
        label: "Quay lại tìm đường khác",
        ok: {
          log: "Ngươi quay gót, đi tìm lối vòng. Xa hơn một chút nhưng yên ổn, khỏi phải vướng vào chuyện thị phi.",
        },
      },
    ],
  },
  // Vùng: khúc quanh sơn đạo (bien_co/duong). Đoàn buôn bị Hắc Hổ vây, tiêu sư còn đứng che chủ.
  {
    id: "ky_ngo_doan_buon_bi_vay",
    title: "Đoàn buôn bị vây",
    noi: "duong",
    minRealm: 2,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 90 * 60_000,
    text: "Khúc quanh phía trước, mấy cỗ xe hàng đổ nghiêng, ngựa hí loạn. Một con Hắc Hổ đang hạ thấp người chực vồ, còn gã tiêu sư thì gươm đã ra khỏi vỏ, đứng che cho chủ đoàn trước nanh thú.",
    choices: [
      {
        id: "chan_thu",
        label: "Đứng ra chặn yêu hổ, hiệp với tiêu sư",
        fight: { monsterId: "ho" },
        ok: {
          log: "Ngươi đâm tới đón đầu Hắc Hổ, cùng tiêu sư hạ nó. Ngươi nhận phần linh thạch chúng dự phòng. Gã tiêu sư cảm kích vái một vái.",
          tuViPct: 1,
          coin: 3,
        },
        fail: {
          log: "Hắc Hổ quá nhanh, một chưởng bạt ngươi văng ra. May tiêu sư đỡ thay một đòn, đoàn buôn tìm đường rút lui.",
        },
      },
      {
        id: "nem_tranh",
        label: "Né vào lề, để tiêu sư tự xử",
        ok: {
          log: "Ngươi áp lề đường, để gã tiêu sư đơn độc đối phó yêu hổ. Nghe tiếng gầm rồi tắt, ngươi biết hắn đã thắng. Đừng phiền thân vào chuyện người.",
        },
      },
      {
        id: "quay_di",
        label: "Quay đi tránh xa chiến đấu",
        ok: {
          log: "Ngươi quay gót đi vòng, không vướng vào trận đấu của người khác. An toàn mà nhàn.",
        },
      },
    ],
  },
  // Vùng: cầu treo qua vực (bien_co/duong). Cốt Tượng canh cầu, mời đấu ba kiếm hoặc nộp tiền.
  {
    id: "ky_ngo_cau_treo",
    title: "Cầu treo có chủ",
    noi: "duong",
    minRealm: 4,
    maxRealm: 4,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Cây cầu treo duy nhất qua vực đung đưa trong gió. Giữa cầu ngồi một Cốt Tượng — khôi lỗi ghép từ xương tượng cũ, kiếm đặt ngang gối, mắt đá sáng mờ. Nó cất tiếng như người sống: “Qua đây thì đỡ ta ba kiếm, hoặc để lại linh thạch làm lệ qua cầu.”",
    choices: [
      {
        id: "dau_khoi_loi",
        label: "Đấu với Cốt Tượng để vượt cầu",
        fight: { monsterId: "cot_tuong" },
        ok: {
          log: "Ngươi đỡ trọn ba kiếm của Cốt Tượng rồi đánh tan nó. Xương tượng vỡ vụn rơi xuống vực, cầu vẫn còn đó. Ngươi bước qua, cảm ngộ thêm về chữ kiên ở chỗ đứng yên chịu đòn.",
          tuViPct: 1,
        },
        fail: {
          log: "Kiếm của Cốt Tượng quá nặng, ngươi bị đánh văng ra khỏi cầu, phải bám lấy dây mà leo lên, suýt rơi xuống vực.",
        },
      },
      {
        id: "thuyet_phuc",
        label: "Nói với Cốt Tượng rằng chủ nó đã mất nhiều đời",
        ok: {
          log: "Ngươi nói với Cốt Tượng rằng kẻ giao ước với nó đã tái thế nhiều đời, đến lúc nên nghỉ. Nó ngồi im rất lâu, rồi tự tắt ánh mắt đá, để cầu mở ra. Ngươi qua cầu, lòng nhẹ vì đã an ủi được một kẻ thủ tín trăm năm.",
          tuViPct: 1,
        },
      },
      {
        id: "quay_di_2",
        label: "Không qua, quay tìm đường khác",
        ok: { log: "Ngươi quay đi, để Cốt Tượng tiếp tục ngồi canh cầu giữa gió vực." },
      },
    ],
  },
  // Vùng: sườn núi bão tuyết (bien_co/duong). Hang đá trú bão, đụng phải thú ngủ đông.
  {
    id: "ky_ngo_hang_tru_bao_tuyet",
    title: "Hang trú bão tuyết",
    noi: "duong",
    minRealm: 1,
    maxRealm: 2,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Bão tuyết nổi, trắng xóa không thấy đường. Ngươi chui vào một hang đá tránh gió thì đụng phải lớp lông ấm — một con yêu thú đang ngủ đông, mắt vừa mở nhìn ngươi đầy cảnh giác.",
    choices: [
      {
        id: "chia_khi",
        label: "Ngồi xa xa chia chút linh khí ấm cho thú",
        ok: {
          log: "Ngươi ngồi xuống cách xa, tỏa chút linh khí ấm áp ra. Yêu thú ngửi thấy không phải họa, nằm xuống ngủ tiếp. Ngươi ở đó tránh bão, điều tức thêm một chút, sáng ra thú đã đi, để lại hang khô ráo.",
          tuViPct: 1,
        },
      },
      {
        id: "tho_chan",
        label: "Nhẹ nhàng lùi ra, tìm nơi khác trú",
        ok: {
          log: "Ngươi lùi từng bước nhẹ nhàng khỏi hang, để yêu thú tiếp tục ngủ đông. Tìm được tảng đá khuất gió khác, ngươi nghỉ qua cơn bão.",
          tuViPct: 0.5,
        },
      },
      {
        id: "di_tim_hang",
        label: "Rời đi tìm hang khác ngay",
        ok: {
          log: "Ngươi không ở lại, ra khỏi hang ngay khi bão chưa lớn quá. Tìm được chỗ trú an toàn hơn.",
        },
      },
    ],
  },
  // Vùng: hoang dã ban đêm (bien_co/hoang_da). Bầy sói khép vòng quanh chỗ nghỉ.
  {
    id: "ky_ngo_soi_vay",
    title: "Bầy sói vây",
    noi: "duong",
    minRealm: 1,
    maxRealm: 2,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Nửa đêm, quanh chỗ ngươi nghỉ sáng lên hai chục đốm mắt xanh. Bầy sói đã khép vòng lại gần, và trên mỏm đá, một con đầu đàn to gấp đôi đồng loại, ngồi chờ ngươi động trước.",
    choices: [
      {
        id: "danh_dau_dan",
        label: "Đánh hạ con đầu đàn phá vòng vây",
        fight: { monsterId: "lang" },
        ok: {
          log: "Ngươi nhắm thẳng con đầu đàn, đánh hạ gọn. Bầy sói thấy chúa chết tan tác bỏ chạy. Ngươi lượm vài đồng linh thạch chúng để lại, nghỉ tiếp an toàn.",
          tuViPct: 1,
          coin: 2,
        },
        fail: {
          log: "Con đầu đàn quá nhanh, cào trúng ngươi một vết. May ngươi lùi ra xa, bầy sói không dám tiến, để ngươi nghỉ trong thế phòng bị.",
        },
      },
      {
        id: "duoc_lua",
        label: "Dựng lửa dọa bầy sói",
        ok: {
          log: "Ngươi chất củi dựng một đống lửa lớn. Bầy sói sợ lửa, từ từ rút ra khỏi vòng. Con đầu đàn gầm một tiếng rồi lui. Ngươi nghỉ qua đêm bên lửa.",
          tuViPct: 0.5,
        },
      },
      {
        id: "leo_cao",
        label: "Leo lên mỏm đá tránh bầy sói",
        ok: {
          log: "Ngươi leo lên mỏm đá cao, bầy sói không với tới. Đợi đến sáng chúng tự tan, ngươi xuống đường tiếp.",
        },
      },
    ],
  },
  // Vùng: hoang dã — hang tĩnh tọa (bien_co/hoang_da). Hang ấm lạ, hóa ra có gấu ngủ đông.
  {
    id: "ky_ngo_gau_thuc_giac",
    title: "Gấu thức giấc",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Cái hang ngươi chọn để tĩnh tọa ấm lạ thường. Góc tối bỗng thở ra một hơi nặng mùi mật ong — một con gấu lớn ngủ đông vừa mở mắt, nhìn ngươi đầy cảnh giác.",
    choices: [
      {
        id: "danh_gau",
        label: "Đấu với con gấu thức giấc",
        fight: { monsterId: "hung_non" },
        ok: {
          log: "Ngươi đánh tan con gấu thức giấc, hơi ấm trong hang tan dần. Ngươi cảm thấy mình vừa vượt qua một thử thách nặng nề, tâm ý thêm vững.",
          tuViPct: 1,
        },
        fail: {
          log: "Con gấu một chưởng bạt ngươi văng ra khỏi hang. May ngươi còn hơi thở, lê ra ngoài tìm nơi khác nghỉ.",
        },
      },
      {
        id: "nhuong_hang",
        label: "Nhường hang, ra ngoài chịu lạnh",
        ok: {
          log: "Ngươi lặng lẽ lùi ra khỏi hang, để con gấu tiếp tục ngủ đông. Ra ngoài chịu rét mướt một đêm, nhưng lòng ngươi nhàn vì không làm hại sinh linh đang ngủ.",
          tuViPct: 1,
        },
      },
      {
        id: "di_xa",
        label: "Rời đi tìm nơi khác ngay",
        ok: {
          log: "Ngươi rời hang ngay, tìm một nơi tĩnh khác để nghỉ. May mà không chọc thức thú ngủ.",
        },
      },
    ],
  },
  // Vùng: hoang dã — núi (bien_co/hoang_da). Sơn tặc phục kích, đòi để lại túi.
  {
    id: "ky_ngo_son_tac_vay",
    title: "Sơn tặc vây",
    noi: "duong",
    minRealm: 2,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Đuốc bật sáng bốn phía chỗ ngươi nghỉ chân. Mấy kẻ sơn tặc cắm đao xuống đất, tên đầu lĩnh cười: “Ngồi một mình giữa núi, chắc túi nặng lắm. Để lại túi, giữ lại mạng.”",
    choices: [
      {
        id: "ep_tac",
        label: "Thần thức rợn lên, ép sơn tặc tan",
        requires: { stat: "thanThuc", min: 2 },
        ok: {
          log: "Thần thức ngươi tỏa ra như núi áp. Mấy kẻ sơn tặc tay run rẩy, tên đầu lĩnh quăng đao, cả bọn bỏ chạy tan tác. Ngươi giữ trọn túi đồ, lòng thêm hiểu sức của thần thức.",
          tuViPct: 1,
        },
      },
      {
        id: "doan_thien",
        label: "Nói chuyện, hỏi vì sao chúng phải cướp",
        ok: {
          log: "Ngươi hỏi đầu lĩnh vì sao phải làm điều này. Hắn kể làng đói, không còn đường sống. Ngươi bẻ đôi túi lương khô dự phòng chia cho chúng, chỉ đường xuống trấn tìm ăn, hắn cúi đầu cảm tạ, dẫn bọn rút đi. Ngươi giữ được túi mà còn làm được việc nghĩa.",
          tuViPct: 1,
        },
      },
      {
        id: "quay_di_3",
        label: "Quay đi, không vướng thị phi",
        ok: {
          log: "Ngươi quay gót đi mất trước khi chúng ra tay. Không vướng vào chuyện của người khác, an toàn mà nhàn.",
        },
      },
    ],
  },
  // Vùng: phế tích — di tượng (bien_co/di_tuong). Cổ bia hiện chữ công pháp, lão ma xóa từng hàng.
  {
    id: "ky_ngo_co_bia_hien_chu",
    title: "Cổ bia hiện chữ",
    noi: "duong",
    minRealm: 3,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Một tấm bia đá trồi khỏi mặt đất, chữ cổ trên bia lần lượt sáng rồi tắt. Ai chép kịp thì được công pháp. Một tàn hồn lão giả đứng trên đầu bia, phất tay áo xóa từng hàng chữ vừa sáng.",
    choices: [
      {
        id: "chep_chu",
        label: "Dùng thần thức chép lại chữ cổ trước khi tàn hồn xóa",
        requires: { stat: "thanThuc", min: 3 },
        ok: {
          log: "Thần thức ngươi lướt nhanh, chép lại đủ các hàng chữ cổ trước khi tàn hồn xóa hết. Một mảnh công pháp nhập vào tâm trí, ngươi cảm ngộ được một tầng đạo lý trường sinh.",
          tuViPct: 2,
        },
      },
      {
        id: "ngoi_cam_ngu",
        label: "Ngồi trước bia cảm ngộ ý chữ",
        ok: {
          log: "Ngươi ngồi trước bia, không vội chép mà cảm ngộ từng nét ý. Tàn hồn lão giả gật đầu, để lại cho ngươi một câu nhắc về sự kiên trì, rồi tiêu tan.",
          tuViPct: 1,
        },
      },
      {
        id: "di_bo",
        label: "Rời đi, không dính vào di tích",
        ok: { log: "Ngươi rời khỏi nơi bia đá, để tàn hồn tiếp tục canh giữ bí mật của nó." },
      },
    ],
  },
  // Vùng: dưới núi — di tượng (bien_co/di_tuong). Tàn hồn nhập xác khô dưới khe, cương thi đứng dậy.
  {
    id: "ky_ngo_tan_hon_duoi_nui",
    title: "Tàn hồn dưới núi",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Bế quan được nửa tháng, mặt đá dưới bồ đoàn lạnh dần. Một làn khói xám chui từ khe đá lên, lao xuống nhập vào bộ xương khô nằm dưới khe. Xác khô giật mình đứng dậy, mắt trũng sáng mờ, và trong thần hải vang tiếng nó: “Ba trăm năm dưới núi, cuối cùng cũng có người tới.”",
    choices: [
      {
        id: "dot_tan_hon",
        label: "Đánh tan cương thi để nó siêu thoát",
        fight: { monsterId: "cuong_thi" },
        ok: {
          log: "Ngươi đánh tan xác cương thi vừa đứng dậy, làn khói xám trong thần hải cũng tan theo. Để lại trong tâm trí ngươi một chút an tịnh, như giúp ai đó được nghỉ ngơi.",
          tuViPct: 1,
        },
        fail: {
          log: "Cương thi quá mạnh, quấn lấy thần thức ngươi một lúc. May ngươi đẩy lùi được, nhưng đầu đau mấy ngày.",
        },
      },
      {
        id: "an_uan",
        label: "An ủi tàn hồn, dặn nó buông xuống",
        ok: {
          log: "Ngươi nói với tàn hồn rằng người thân nó đã tái thế nhiều đời, đến lúc nên buông. Khói xám lặng đi, rồi từ từ tan, để lại lời cảm tạ. Lòng ngươi nhẹ vì đã giúp một kẻ nghỉ ngơi.",
          tuViPct: 1,
        },
      },
      {
        id: "khoi_bo",
        label: "Rời khỏi nơi bế quan",
        ok: { log: "Ngươi rời khỏi nơi đây, để tàn hồn tiếp tục ở lại với núi." },
      },
    ],
  },
  // Vùng: thôn thị — phan do (bien_co/phan_do). Phản đồ nhờ gửi bọc đồ, người tông đang lục quán.
  {
    id: "ky_ngo_gui_boc",
    title: "Bọc đồ gửi nhờ",
    noi: "tran",
    minRealm: 1,
    maxRealm: 2,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một kẻ lén ngồi xuống bàn ngươi trong quán trọ, đẩy sang một bọc vải. Hắn thì thào: “Giữ hộ ta bọc này ba ngày. Người của tông đang lục từng phòng, thấy là chết.”",
    choices: [
      {
        id: "hanh_tin",
        label: "Nhận giữ hộ, trọn chữ tín",
        ok: {
          log: "Ngươi nhận bọc đồ, giấu kỹ ba ngày rồi trả lại hắn. Hắn cảm kích tặng vài viên linh thạch. Ngươi trọn một chữ tín, lòng nhẹ nhõm.",
          tuViPct: 1,
          coin: 2,
        },
      },
      {
        id: "tu_choi",
        label: "Từ chối, không dính chuyện người khác",
        ok: {
          log: "Ngươi lắc đầu từ chối. Kẻ đó nhìn ngươi một lúc rồi bỏ đi. Ngươi ăn xong bữa, yên ổn không vướng vào thị phi của người.",
          tuViPct: 0.5,
        },
      },
      {
        id: "bao_quan",
        label: "Báo cho chủ quán biết có kẻ khả nghi",
        ok: {
          log: "Ngươi nhắc chủ quán cẩn thận kẻ khả nghi. Chủ quán cảm tạ, mời ngươi một bữa ăn miễn phí. Làm điều chính trực mà vẫn nhàn.",
          tuViPct: 0.5,
          coin: 1,
        },
      },
    ],
  },
];
