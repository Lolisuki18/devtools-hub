import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trình mô phỏng lịch Cron (Cron Expression Visualizer)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Biểu thức Cron (5 trường: phút, giờ, ngày-trong-tháng, tháng, thứ-trong-tuần) là cú pháp lập lịch chuẩn trên mọi hệ thống Unix/Linux, crontab, GitHub Actions hay các job scheduler phổ biến, nhưng lại cực kỳ khó đọc trực quan — `0 22 * * 1-5` không nói lên điều gì nếu không tra cứu. Vấn đề còn nghiêm trọng hơn ở khía cạnh múi giờ: hầu hết server production chạy crontab theo giờ UTC bất kể lập trình viên đang ở múi giờ nào, dẫn đến tình huống kinh điển \"tưởng job chạy lúc 10 giờ tối giờ của mình, hoá ra nó chạy lúc 10 giờ tối UTC — tức 5 giờ sáng hôm sau ở Việt Nam\". Trình mô phỏng lịch Cron của Verdbench giải quyết cả hai vấn đề cùng lúc: dịch biểu thức sang câu mô tả tự nhiên bằng tiếng Việt, đồng thời tính sẵn các lần chạy kế tiếp (luôn coi biểu thức là lịch UTC — đúng mặc định server thực tế) và cho phép xem cùng những thời điểm đó quy đổi sang giờ thiết bị, hoặc bất kỳ múi giờ server phổ biến nào khác, qua một dropdown.",
    features: [
      {
        title: "Diễn giải ngôn ngữ tự nhiên song ngữ",
        description:
          "Biểu thức Cron được dịch thành câu mô tả đầy đủ bằng tiếng Việt hoặc tiếng Anh (vd. \"Vào lúc 22:00, Thứ Hai đến Thứ Sáu\"), dựa trên thư viện cronstrue với gói ngôn ngữ tiếng Việt chính thức.",
      },
      {
        title: "Quy đổi sang bất kỳ múi giờ nào để so sánh",
        description:
          "Danh sách lần chạy kế tiếp được TÍNH một lần theo múi giờ mà biểu thức được viết (mặc định UTC, đúng chuẩn server), sau đó dropdown múi giờ (giờ thiết bị, UTC, America/New_York, Europe/London, Asia/Tokyo...) chỉ đổi cách HIỂN THỊ cùng tập thời điểm đó qua Intl.DateTimeFormat — nên bạn luôn thấy đúng một lịch chạy, nhìn dưới nhiều múi giờ khác nhau.",
      },
      {
        title: "So sánh nhiều múi giờ cùng lúc và giờ mùa hè",
        description:
          "Chọn múi giờ mà biểu thức được viết (ví dụ lịch 09:00 theo America/New_York), rồi tích nhiều múi giờ để xem mỗi lần chạy thành một bảng, kèm độ lệch so với UTC (GMT+7, GMT-4…). Với múi giờ có giờ mùa hè, bảng cho thấy giờ chạy lệch đi một tiếng khi đồng hồ đổi, và công cụ cảnh báo những ngày đổi giờ trong năm tới mà lịch của bạn có lần chạy rơi vào giờ không tồn tại (đồng hồ nhảy tới) hoặc giờ xảy ra hai lần (đồng hồ lùi lại), nơi các bộ lập lịch hay bỏ lỡ hoặc chạy đôi.",
      },
      {
        title: "Xuất sang GitHub Actions, Kubernetes, Quartz và AWS EventBridge",
        description:
          "Từ biểu thức đang xem, công cụ viết sẵn khối `schedule` của GitHub Actions và một Kubernetes CronJob để chép đi. Kubernetes (từ 1.27) nhận thêm `timeZone` nên giữ được múi giờ bạn chọn, còn GitHub Actions luôn đọc lịch theo UTC và không chạy dày hơn 5 phút một lần; hai điểm này được cảnh báo ngay khi lịch của bạn vướng. Quartz/Spring (có trường giây) và AWS EventBridge (`cron(...)`) cũng được viết sẵn: thứ trong tuần được đổi sang tên (MON-FRI) vì hai nền tảng này đánh số từ Chủ nhật = 1, ngày không dùng được thay bằng `?`. Lịch giới hạn cả ngày trong tháng lẫn thứ trong tuần, hoặc dùng L, W, #, không viết sang hai dạng này được và công cụ sẽ nói rõ. Biểu thức có trường giây không xuất được vì GitHub Actions và Kubernetes chỉ nhận 5 trường.",
      },
      {
        title: "Xác thực cú pháp tức thì",
        description:
          "Biểu thức sai cú pháp (sai số trường, giá trị ngoài phạm vi...) được phát hiện ngay bằng cron-parser và hiển thị thông báo lỗi rõ ràng thay vì một kết quả mô tả sai lệch.",
      },
    ],
    cheatsheet: {
      title: "Ký tự đặc biệt & cấu trúc biểu thức Cron",
      description:
        "Mỗi trường trong biểu thức Cron chấp nhận các ký tự đặc biệt sau để biểu diễn tập giá trị — trong đó dấu `/` (bước nhảy) là ký tự lập trình viên hay quên ý nghĩa nhất:",
      headers: ["Ký tự", "Ý nghĩa", "Ví dụ", "Giải thích"],
      rows: [
        ["*", "Mọi giá trị (any)", "* * * * *", "Khớp với mọi giá trị hợp lệ của trường đó — không ràng buộc gì"],
        [",", "Danh sách (list)", "1,15,30 * * * *", "Chạy vào đúng các giá trị được liệt kê: phút thứ 1, 15 và 30"],
        ["-", "Khoảng giá trị (range)", "9-17 * * * *", "Chạy trong khoảng liên tục từ 9 đến 17 (bao gồm cả hai đầu mút)"],
        ["/", "Bước nhảy (step)", "*/15 * * * *", "Chạy lặp lại mỗi 15 đơn vị bắt đầu từ giá trị nhỏ nhất của trường (phút 0, 15, 30, 45) — ký tự dễ quên nhất!"],
        ["?", "Không xác định", "0 0 1 * ?", "Dùng ở trường ngày-trong-tháng hoặc thứ-trong-tuần khi trường còn lại đã được chỉ định cụ thể (phổ biến ở Quartz Scheduler)"],
      ],
      codeSnippet: {
        title: "Thứ tự 5 trường trong một biểu thức Cron chuẩn",
        language: "text",
        code: "┌───────────── phút (0 - 59)\n│ ┌───────────── giờ (0 - 23)\n│ │ ┌───────────── ngày trong tháng (1 - 31)\n│ │ │ ┌───────────── tháng (1 - 12)\n│ │ │ │ ┌───────────── thứ trong tuần (0 - 6, 0 = Chủ Nhật)\n│ │ │ │ │\n* * * * *",
      },
    },
    faqs: [
      {
        question: "Dropdown múi giờ hoạt động như thế nào — nó đổi cách hiển thị hay đổi luôn lịch chạy?",
        answer:
          "Chỉ đổi CÁCH HIỂN THỊ. Biểu thức Cron luôn được cron-parser tính toán đúng một lần duy nhất với giả định chạy theo giờ UTC (đúng mặc định server thực tế) để ra một tập thời điểm tuyệt đối cố định. Dropdown múi giờ sau đó chỉ quyết định tập thời điểm ấy được Intl.DateTimeFormat hiển thị theo đồng hồ treo tường của múi giờ nào — chọn \"Asia/Tokyo\" nghĩa là \"cùng lịch chạy đó, nhưng cho tôi xem nó sẽ hiện trên đồng hồ ở Tokyo là mấy giờ\", không phải \"tính lại lịch chạy như thể server đặt ở Tokyo\".",
      },
      {
        question: "Vì sao danh sách múi giờ mặc định chọn sẵn giờ thiết bị của tôi?",
        answer:
          "Vì đây là câu hỏi hầu hết lập trình viên cần trả lời đầu tiên: \"job chạy theo UTC lúc X giờ thì ở chỗ tôi là mấy giờ?\". Mặc định hiển thị theo giờ thiết bị giúp bạn thấy ngay câu trả lời đó mà không cần thao tác gì thêm, trước khi chuyển sang xem đúng theo UTC (giờ server) hoặc một múi giờ khác để so sánh.",
      },
      {
        question: "Công cụ có hỗ trợ cron 6 trường (có thêm trường giây) không?",
        answer:
          "Có, thư viện cron-parser hỗ trợ cả định dạng 5 trường chuẩn POSIX lẫn định dạng mở rộng 6 trường (thêm trường giây ở đầu, thường thấy ở Quartz Scheduler hoặc một số thư viện lập lịch của Node.js/Java). Công cụ tự nhận diện số trường dựa trên số lượng phần tử bạn nhập.",
      },
      {
        question: "Tại sao kết quả \"lần chạy tiếp theo\" luôn tính từ thời điểm hiện tại?",
        answer:
          "Vì mục đích của công cụ là mô phỏng chính xác những gì một cron scheduler thực tế sẽ làm nếu triển khai biểu thức này ngay bây giờ — cron-parser lấy thời điểm hiện tại của bạn làm mốc neo, rồi tìm 8 thời điểm khớp với biểu thức gần nhất tính từ mốc đó trở về sau.",
      },
    ],
  };
