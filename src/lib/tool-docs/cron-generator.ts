import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Tạo biểu thức Cron (Cron Generator)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Viết biểu thức Cron bằng tay dễ nhầm — đặc biệt là thứ tự năm trường và sự khác nhau giữa `*/15` với `15`. Công cụ này đảo ngược quy trình của Cron Visualizer: bạn chọn lịch bằng giao diện (mọi giá trị, mỗi N, giá trị cụ thể hoặc khoảng cho từng trường phút, giờ, ngày, tháng, thứ) và công cụ sinh ra biểu thức, kèm diễn giải bằng ngôn ngữ tự nhiên và năm lần chạy kế tiếp tính theo UTC. Bạn cũng có thể dán một biểu thức có sẵn để chỉnh sửa trực quan.",
    features: [
      {
        title: "Bốn kiểu chọn cho mỗi trường",
        description:
          "Mọi giá trị (`*`), mỗi N (`*/N`), giá trị cụ thể (`1,15,30`) hoặc khoảng (`9-17`). Giá trị vượt phạm vi được tự kẹp lại nên biểu thức sinh ra luôn hợp lệ.",
      },
      {
        title: "Diễn giải và lịch chạy kế tiếp",
        description:
          "Biểu thức được dịch sang tiếng Việt/Anh dễ đọc và hiển thị năm lần chạy tiếp theo, giúp bạn xác nhận lịch đúng ý trước khi dán vào crontab hay CI.",
      },
      {
        title: "Dán để chỉnh sửa, mẫu có sẵn",
        description:
          "Dán biểu thức 5 trường để nạp ngược vào các ô chọn (hỗ trợ `*`, `*/N`, `a-b`, `a,b,c`), hoặc bấm mẫu nhanh như \"Mỗi 15 phút\", \"Giờ hành chính\". Biểu thức dùng cú pháp phức tạp hơn sẽ được báo rõ là chưa hỗ trợ.",
      },
    ],
    cheatsheet: {
      title: "Năm trường của biểu thức Cron",
      description: "Thứ tự và phạm vi giá trị của biểu thức Cron chuẩn 5 trường:",
      headers: ["Vị trí", "Trường", "Phạm vi"],
      rows: [
        ["1", "Phút", "0–59"],
        ["2", "Giờ", "0–23"],
        ["3", "Ngày trong tháng", "1–31"],
        ["4", "Tháng", "1–12"],
        ["5", "Thứ trong tuần", "0–6 (0 = Chủ nhật)"],
      ],
    },
    faqs: [
      {
        question: "Vì sao lịch chạy hiển thị theo UTC?",
        answer:
          "Hầu hết máy chủ và dịch vụ CI (GitHub Actions, Kubernetes CronJob) chạy Cron theo UTC. Hiển thị theo UTC giúp bạn tránh nhầm lẫn múi giờ; nếu cần xem theo giờ địa phương, hãy dùng công cụ Trình mô phỏng lịch Cron với bộ chọn múi giờ.",
      },
      {
        question: "Nếu chọn cả \"Ngày trong tháng\" và \"Thứ trong tuần\" thì sao?",
        answer:
          "Với Cron truyền thống, khi cả hai trường đều không phải `*`, lệnh chạy khi MỘT TRONG HAI điều kiện thoả (phép OR), không phải cả hai. Đây là điểm gây bất ngờ phổ biến; nếu muốn \"thứ Hai đầu tiên của tháng\" hãy kiểm tra thêm trong script.",
      },
      {
        question: "Tôi cần cú pháp như `L`, `#` hay `?` (Quartz) thì sao?",
        answer:
          "Công cụ sinh biểu thức Cron chuẩn 5 trường của Unix. Các ký tự mở rộng của Quartz/Spring thuộc dialect khác nên chưa được hỗ trợ ở chế độ chọn trực quan.",
      },
    ],
  };
