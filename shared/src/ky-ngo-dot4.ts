// Kỳ ngộ dọc đường — lô 2 part 3 (QUYET_DINH_M3 mục 137.4; người dùng chỉ định 2027-01-01).
// Dữ liệu riêng của Dev G, gộp vào `KY_NGO_EVENTS` (shared/src/ky-ngo-data.ts) để KHÔNG đụng Dev E.
// Nguồn: `encounters/bien_co/{duong,hoang_da,lao_quai}.yaml` của bản sao Vạn Kiếp Tu Tiên (Asset nguồn 3) —
// những biến cố CHƯA dùng ở lô 1, part 2-1 và part 2-2; bỏ chữ Hán, KHÔNG lấy nội dung hợp hoan / khêu gợi,
// KHÔNG chép cơ chế (mãi lộ nộp tiền, xúc xắc thân pháp, mua bán đan dược, tam ma) mà khung ky-ngo không có.
// Khung luật ở `ky-ngo.ts` (kết cục KHÔNG được mất kiếp / tụt cảnh giới / lấy đồ). Mỗi sự kiện ghi một dòng
// ở `docs/NGUON_NOI_DUNG.md` mục 3. Quái trong `fight` hợp cảnh giới theo `MONSTER_REALM` (bậc quái == minRealm),
// KHÔNG phải trùm. "Chia theo vùng bản đồ": đa số `noi: "duong"`, một số xảy ra nơi hoang dã / lão quái nên cũng `duong`.
import { SuKienKyNgo } from "./ky-ngo";

export const KY_NGO_DOT4: SuKienKyNgo[] = [
  // Vùng: rừng ven đường (bien_co/duong). Chim trong rừng im bặt, bụi gai rẽ ra, yêu thú vọt tới.
  {
    id: "ky_ngo_bui_ram_dong",
    title: "Bụi rậm động",
    noi: "duong",
    minRealm: 2,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Chim trong rừng bỗng im bặt. Bụi gai bên đường rẽ ra, một con Rắn Con vọt tới, hơi thở hôi tanh phả vào mặt. Nó quấn nửa thân vào cành khô, cái đầu tam giác hướng thẳng về phía ngươi, lưỡi thè ra thụt vào.",
    choices: [
      {
        id: "danh",
        label: "Vận lực đón đánh con rắn",
        fight: { monsterId: "ran_con" },
        ok: {
          log: "Ngươi đâm một kiếm trúng khúc thân rắn, nó giãy đành đạch rồi bất động. Ngươi bước qua, lòng thêm một tầng hiểu về thế đánh nhanh trị độc.",
          tuViPct: 1,
          coin: 2,
        },
        fail: {
          log: "Con rắn nhanh hơn ngươi tưởng, cắn trúng một nhát vào cẳng tay ngay từ đầu. Nọc độc tê rần, ngươi chật vật vừa lùi vừa tán nọc mới thoát khỏi rừng, để con rắn còn đó. Đòn đầu tiên đã thua, nhớ đời.",
        },
      },
      {
        id: "treo_cay",
        label: "Trèo lên cây cao, khỏi đụng nó dưới đất",
        ok: {
          log: "Ngươi bật người lên cành cây, để con rắn bò qua dưới gốc. Nó tìm không ra mùi người, lủi vào rừng. Nhàn mà khôn, khỏi chảy máu.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: dã doanh ven đường ban đêm (bien_co/duong). Đống lửa tàn, bầy sói bám theo từ chiều khép vòng.
  {
    id: "ky_ngo_bay_vay_lua_trai",
    title: "Bầy thú vây lửa",
    noi: "duong",
    minRealm: 1,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Đêm dựng trại bên đường, đống lửa vừa tàn thì quanh vòng sáng hiện lên ba đôi mắt xanh lè. Một bầy sói đã bám theo ngươi từ chiều, bây giờ khép vòng lại, thấp dần từng bước về phía đống lửa sắp tắt, hơi thở hôi rít phả vào vành lửa.",
    choices: [
      {
        id: "danh_bay",
        label: "Dùng kiếm dựng vòng, đánh tan bầy sói",
        fight: { monsterId: "lang" },
        ok: {
          log: "Ngươi vung kiếm dựng một vòng sáng, từng con sói lao tới đều bị đẩy lùi. Con đầu đàn gào một tiếng rồi dẫn đàn tan vào rừng. Ngươi ngồi lại bên đống lửa tàn, lòng thêm một tầng hiểu về cách đứng giữa vòng vây mà không rối.",
          tuViPct: 1,
        },
        fail: {
          log: "Bầy sói quá đông, ngươi bị cắn một nhát vào cánh tay trước khi dựng nổi vòng phòng. May còn kịp đốt đống lửa cho tàn lửa bay lên, sói sợ lửa mà tản. Ngươi băng vết thương, tìm nơi khác nghỉ — đêm nay không yên ổn.",
        },
      },
      {
        id: "nem_lua",
        label: "Ném củi cháy, lùi dần ra khỏi vòng",
        ok: {
          log: "Ngươi ném những thớ củi cháy vào giữa bầy, lùi từng bước ra khỏi vòng sáng. Sói sợ lửa, nán lại gầm gừ chứ không dám đuổi. Đợi chúng tản, ngươi tìm nơi khác nghỉ. Nhàn mà khỏi chảy máu.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: động phủ hoang (bien_co/hoang_da). Bế quan trong động mượn, chủ hang yêu thú trở về.
  {
    id: "ky_ngo_dai_yeu_ve_hang",
    title: "Chủ hang trở về",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Động phủ ngươi tạm dùng để bế quan bỗng tối sầm: bóng một con Hùng Ấu lấp kín cửa hang. Xương thú dưới chân ngươi là của nó gặm. Hơi thở nó nóng rực như lò than, mỗi nhịp thở làm tro trong động bay lên. Chủ nhà đã về.",
    choices: [
      {
        id: "danh_hang",
        label: "Đánh giành động phủ với chủ hang",
        fight: { monsterId: "hung_au" },
        ok: {
          log: "Ngươi đỡ trọn một chưởng nặng như núi rồi đánh tan con Hùng Ấu. Nó ngã gục, động phủ lại thuộc về người ngồi. Ngươi vào động tiếp tục bế quan, lòng hiểu thêm chữ tranh ở chỗ đứng trước sức mạnh lớn hơn mình.",
          tuViPct: 1,
        },
        fail: {
          log: "Chưởng của Hùng Ấu quá nặng, ngươi bị bạt văng ra cửa hang, suýt rơi xuống vực. May còn kịp độn đi, để con Hùng Ấu tiếp tục ngủ trong động của nó.",
        },
      },
      {
        id: "rut_hang",
        label: "Nhường hang, rút đi tìm nơi khác",
        ok: {
          log: "Ngươi lặng lẽ lùi ra khỏi cửa hang, để con Hùng Ấu trở về ổ của nó. Đi tìm động khác mất công nhưng khỏi chảy máu. Biết nhường chỗ cho chủ nhà cũng là một cách sống.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: hoang dã canh ba (bien_co/hoang_da). Ma tu cắm cờ đen bắt hồn tu sĩ đơn độc.
  {
    id: "ky_ngo_ma_tu_bat_hon",
    title: "Ma tu bắt hồn",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 120 * 60_000,
    text: "Giữa canh ba, một lá cờ đen cắm xuống trước mặt ngươi, mặt cờ toàn những miệng người đang há rộng. Sau lá cờ, một Ma Tu mặc áo tang cất giọng khàn: “Hồn tu sĩ đơn độc, luyện vào cờ là tốt nhất. Để ta thu.”",
    choices: [
      {
        id: "chat_cot",
        label: "Chặt cờ, đánh tan ma tu",
        fight: { monsterId: "huyet_anh" },
        ok: {
          log: "Ngươi trỏ kiếm chặt gãy cán cờ, huyết ảnh trên mặt cờ la hét tan biến. Ma tu thất thần, bị ngươi đánh tan trước khi kịp rút thân. Ngươi nhặt được ít linh thạch nó đánh rơi, lòng nhẹ vì đã dứt một mối họa cho kẻ lữ hành sau này.",
          tuViPct: 1,
          coin: 4,
        },
        fail: {
          log: "Huyết ảnh trên cờ lao ra quấn lấy thần thức ngươi, choáng váng cả một hồi. May ngươi dứt khoát độn đi, để lại lá cờ cắm chơ vơ giữa đêm — lần này bỏ chạy còn hơn mất hồn.",
        },
      },
      {
        id: "don_tho",
        label: "Độn thổ thoát thân, khỏi đụng ma tu",
        ok: {
          log: "Ngươi niệm độn thuật lặn xuống đất, để lá cờ đen cắm chơ vơ giữa đêm. Ma tu quét một hồi không thấy hồn, chửi rủa rồi rút. Nhàn mà còn mạng.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: lão quái ven đường (bien_co/lao_quai). Mưa máu, lão ma da mặt nứt đòi thay xác.
  {
    id: "ky_ngo_lao_ma_thay_xac",
    title: "Lão ma thay xác",
    noi: "duong",
    minRealm: 5,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 120 * 60_000,
    text: "Mưa máu lất phất rơi tới đâu cỏ héo tới đó. Một Ngạ Quỷ đứng giữa đường, da mặt nứt như sành cũ, môi rên rẩm: “Thân này hỏng rồi, hôi hám quá. Thân ngươi còn tươi, lão phu lấy.”",
    choices: [
      {
        id: "nghinh",
        label: "Rút kiếm nghênh chiến lão ma",
        fight: { monsterId: "nga_quy" },
        ok: {
          log: "Ngươi đánh tan Ngạ Quỷ giữa trời mưa máu. Xác nó tan thành khói đen, mưa máu cũng tạnh. Ngươi đứng thở, lòng hiểu thêm một tầng về chữ tâm ở chỗ đứng giữa dơ bẩn mà không nhiễm.",
          tuViPct: 1,
          coin: 3,
        },
        fail: {
          log: "Ngạ Quỷ túm lấy tay ngươi hút một hơi, ngươi hoa mắt chóng mặt, suýt gục. May còn kịp đánh bật nó ra rồi độn đi, tìm nơi dưỡng thương một lúc. Đòn này thua thiệt, nhớ tránh lão ma kiểu đó.",
        },
      },
      {
        id: "doan_tho",
        label: "Hóa khói độn đi, khỏi đánh",
        ok: {
          log: "Ngươi niệm độn thuật hóa khói lặn mất trước mắt lão ma. Nó vươn tay tóm hụt, rủa một câu rồi tan vào mưa. Nhàn mà còn mạng, khỏi đụng vào thứ lão ma đó.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: đường xa (bien_co/duong). Người ngã bên đường rên xin nước — mùi máu lẫn hương ngọt gắt.
  {
    id: "ky_ngo_gia_nguoi_gap_nan",
    title: "Người ngã bên đường",
    noi: "duong",
    minRealm: 1,
    maxRealm: 3,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một người ngã sấp bên đường, lưng áo đẫm máu, rên khẽ xin nước. Gió thổi qua, ngươi ngửi thấy mùi máu lẫn mùi hương liệu ngọt gắt — thứ hương thường dùng để mê hoặc thần thức. Có điều mờ mờ dưới đất, vài vệt chân vòng ra sau lùm cây.",
    choices: [
      {
        id: "do_than_thuc",
        label: "Dò thần thức trước khi lại gần",
        requires: { stat: "thanThuc", min: 2 },
        ok: {
          log: "Thần thức ngươi quét qua, thấy rõ ba kẻ mai phục núp sau lùm cây, tay lăm lăm binh khí. Hóa ra gã ngã đường là mồi nhử. Ngươi lộ ra đã biết, mấy kẻ mai phục mất vía bỏ chạy. Không thèm đụng vào bẫy, ngươi bước tiếp như không có gì.",
          tuViPct: 1,
        },
      },
      {
        id: "doi_gay",
        label: "Lại gần đỡ dậy người đó",
        ok: {
          log: "Ngươi lại gần đỡ gã ngồi dậy, hắn cười gằn vươn tay túm cổ ngươi — nhưng ngươi đã né kịp. May mà chỉ sượt qua. Gã và đám mai phục kéo nhau chạy. Bài học: lòng tốt phải kèm đôi mắt.",
          tuViPct: 0.5,
        },
      },
      {
        id: "nem",
        label: "Ném bình nước rồi đi thẳng",
        ok: {
          log: "Ngươi ném cho gã một bình nước rồi quay đi, không dính vào chuyện người. Xa xa tiếng cười của đám mai phục vang lên — chúng hụt mồi. Nhàn mà khôn.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: lối mòn vắng (bien_co/duong). Lão gánh củi, đầu đòn gánh túi trữ vật thêu chỉ vàng.
  {
    id: "ky_ngo_lao_ganh_cui",
    title: "Lão gánh củi",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Trên lối mòn vắng, một lão già gánh hai bó củi đi chậm như rùa. Đầu đòn gánh treo một túi trữ vật thêu chỉ vàng, vậy mà thần thức ngươi quét qua lão — không thấy một tia linh lực. Một lão gánh củi bình thường, sao lại có túi trữ vật quý thế?",
    choices: [
      {
        id: "chan_doi",
        label: "Chặn lão, đòi túi trữ vật",
        ok: {
          log: "Ngươi chặn lão đòi túi. Lão cười, để ngươi mở ra — trong túi chỉ toàn sỏi đá. Hóa ra túi vàng là mồi nhử thử lòng. Ngươi đỏ mặt bỏ đi, lão già đã biến mất từ lúc nào. Tham thì thất.",
          tuViPct: 0.5,
        },
      },
      {
        id: "ganh_do",
        label: "Gánh đỡ lão một quãng đường",
        ok: {
          log: "Ngươi nhận một bó củi gánh giúp lão một quãng. Lão vui vẻ kể chuyện xưa, rồi đưa cho ngươi một viên linh thạch cảm tạ. Đi được đoạn, quay lại thì lão và con đường đã biến vào sương. Ở đời, giúp người mà được báo đáp ngoài ý muốn.",
          tuViPct: 1,
          coin: 2,
        },
      },
      {
        id: "vuot",
        label: "Vượt lên đi trước, không dính chuyện",
        ok: {
          log: "Ngươi lướt lên trước, để lão gánh củi đi chậm theo lối mòn. Không biết lão là ai, cũng chẳng bận tâm. Có những người lạ nên để yên là người lạ.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: hoang dã (bien_co/hoang_da). Thú non lạc mẹ chui vào áo, thú mẹ đánh hơi thấy.
  {
    id: "ky_ngo_thu_me_tim_con",
    title: "Thú mẹ tìm con",
    noi: "duong",
    minRealm: 1,
    maxRealm: 4,
    weight: 3,
    cooldownPlayMs: 60 * 60_000,
    text: "Một con thú non lạc mẹ chui vào chỗ ngươi nghỉ, rúc dưới vạt áo kêu chiêm chiếp. Chưa kịp đuổi đi thì cây cối rạp xuống: con thú mẹ đã đánh hơi thấy con mình trên người ngươi, chắn trước mặt ngươi, mắt đỏ ngầu.",
    choices: [
      {
        id: "dat_con",
        label: "Đặt con non xuống, lùi lại tạ lỗi",
        ok: {
          log: "Ngươi cẩn thận đặt thú non vào lòng thú mẹ, rồi lùi ba bước. Thú mẹ dụi đầu vào con, liếc ngươi một cái rồi dẫn con đi. Ngươi học được rằng với vạn vật, nhường nhịn đôi khi mạnh hơn đao kiếm.",
          tuViPct: 1,
        },
      },
      {
        id: "om_con",
        label: "Ôm con non dẫn về chỗ mẹ nó",
        ok: {
          log: "Ngươi không bỏ con non, mà ôm nó đi thẳng tới chỗ thú mẹ đang chờ, đặt xuống nhẹ nhàng. Thú mẹ liếm con, rồi quay sang nhìn ngươi một lúc như cảm tạ. Một việc nhỏ mà lòng nhẹ cả buổi.",
          tuViPct: 1,
        },
      },
      {
        id: "duoi",
        label: "Đuổi cả hai đi, tiếp tục nghỉ",
        ok: {
          log: "Ngươi vung tay đuổi cả mẹ lẫn con ra khỏi chỗ nghỉ. Chúng bỏ đi, nhưng tiếng kêu của thú non theo ngươi cả một quãng. Nhàn mà lòng hơi nặng.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: lão quái (bien_co/lao_quai). Lão ma mở hộp ngọc, trong là viên đan tiếng trẻ con khóc.
  {
    id: "ky_ngo_dan_co_tieng_khoc",
    title: "Đan có tiếng khóc",
    noi: "duong",
    minRealm: 4,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Một lão ma mở hộp ngọc ra, trong là một viên đan đỏ, áp tai vào còn nghe tiếng trẻ con khóc rất nhỏ — luyện từ hồn một kẻ vô tội. Lão cười: “Đạo hữu dùng xong, không ai biết.”",
    choices: [
      {
        id: "danh_hoi",
        label: "Đập hộp, giải thoát hồn trong đan",
        ok: {
          log: "Ngươi đập nát hộp ngọc, viên đan vỡ tan, tiếng khóc nhỏ dần rồi tắt — một hồn được giải thoát. Lão ma thất vọng bỏ đi. Ngươi không nhận đan, nhưng lòng nhẹ vì đã làm điều chính.",
          tuViPct: 1,
        },
      },
      {
        id: "lac_dau",
        label: "Lắc đầu bỏ đi, không đụng thứ đan đó",
        ok: {
          log: "Ngươi lắc đầu, không buồn đụng tới viên đan đẫm máu đó. Cúi người đi khuất sau gò đất, để lão ma bán đan cho kẻ khác. Có những của cải mà giá của nó không ai muốn trả.",
          tuViPct: 0.5,
        },
      },
    ],
  },
  // Vùng: lão quái (bien_co/lao_quai). Bóng ngươi in trên vách đá thành hai, kẻ truy sát bước ra từ bóng.
  {
    id: "ky_ngo_lenh_truy_sat",
    title: "Lệnh truy sát",
    noi: "duong",
    minRealm: 3,
    maxRealm: 5,
    weight: 2,
    cooldownPlayMs: 90 * 60_000,
    text: "Bóng ngươi in trên vách đá bỗng thành hai cái. Từ cái bóng thứ hai, một Kẻ Truy Sát bước ra, giơ tấm thẻ đen khắc tên ngươi: “Có người mua mạng ngươi. Luật của ta: con mồi được nói một lời trước khi chết.”",
    choices: [
      {
        id: "do_anh",
        label: "Dò thần thức phá bóng giả trước",
        requires: { stat: "thanThuc", min: 3 },
        ok: {
          log: "Thần thức ngươi xuyên qua cái bóng giả, thấy rõ thân hình thật của kẻ truy sát ẩn sau vách đá. Hắn kinh ngạc — kế sách của hắn đã bị phá từ trước khi ra tay. Ngươi chủ động, hắn thoái lui tìm cách khác. Biết mình biết ta.",
          tuViPct: 1,
        },
      },
      {
        id: "noi_mot_loi",
        label: "Nhận lời nói cuối, sẵn sàng đón đòn",
        ok: {
          log: "Ngươi bình tĩnh nhận lời cuối, rồi ra hiệu cho hắn ra tay. Đòn của hắn trúng vai ngươi nhưng ngươi đã liệu trước mà đỡ bớt. Hai bên đều thương, kẻ truy sát chắp tay vái rồi rút — ngươi xứng đáng làm một đối thủ. Trung thực với luật của kẻ khác cũng là một thứ dũng khí.",
          tuViPct: 0.5,
        },
      },
      {
        id: "lan_bong",
        label: "Lẩn vào bóng núi, để hắn tìm sai hướng",
        ok: {
          log: "Ngươi lặn vào khe đá, để cái bóng giả còn lại trên vách. Kẻ truy sát nhìn theo bóng mà đi sai hướng. Đợi hắn khuất, ngươi mới ra. Nhàn mà còn mạng.",
          tuViPct: 0.5,
        },
      },
    ],
  },
];
