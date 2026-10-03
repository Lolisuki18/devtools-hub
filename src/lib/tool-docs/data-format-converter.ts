import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Chuyển đổi JSON ↔ YAML ↔ TOML",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "JSON, YAML và TOML cùng mô tả dữ liệu có cấu trúc nhưng mỗi định dạng đảm nhiệm một vai trò: JSON cho API, YAML cho cấu hình hạ tầng (Kubernetes, GitHub Actions, Docker Compose) và TOML cho cấu hình ứng dụng (Cargo, pyproject.toml). Khi chuyển giữa chúng, bạn dễ gặp lỗi thụt lề hoặc nháy kép. Công cụ này phân tích đầu vào bằng thư viện `yaml` và `smol-toml` rồi xuất sang định dạng đích, 100% trên trình duyệt nên cấu hình chứa thông tin nhạy cảm không bị gửi đi đâu.",
    features: [
      {
        title: "Chuyển đổi sáu chiều",
        description:
          "Chọn định dạng nguồn và đích bất kỳ trong JSON, YAML, TOML. Nút \"Đổi chiều\" hoán đổi hai định dạng và đưa kết quả hiện tại thành đầu vào mới.",
      },
      {
        title: "Báo lỗi rõ ràng, không làm hỏng dữ liệu",
        description:
          "Lỗi cú pháp được hiển thị cùng thông báo của bộ phân tích. Với TOML, công cụ cảnh báo rõ khi gặp giá trị `null` hoặc khi gốc không phải object, vì TOML không biểu diễn được hai trường hợp này.",
      },
      {
        title: "Tuỳ chỉnh thụt lề, sao chép, tải xuống",
        description:
          "Chọn thụt lề 2 hoặc 4 khoảng trắng, sao chép kết quả hoặc tải về với đúng phần mở rộng (.json, .yaml, .toml). Có thể chia sẻ cấu hình qua liên kết.",
      },
    ],
    cheatsheet: {
      title: "So sánh nhanh ba định dạng",
      description: "Những khác biệt hay gây lỗi khi chuyển đổi qua lại:",
      headers: ["Tính năng", "JSON", "YAML", "TOML"],
      rows: [
        ["Chú thích (comment)", "Không", "Có (#)", "Có (#)"],
        ["Giá trị null", "null", "null / ~", "Không hỗ trợ"],
        ["Kiểu ngày giờ", "Chuỗi", "Có (timestamp)", "Có (native)"],
        ["Gốc là mảng", "Được", "Được", "Không (phải là bảng)"],
        ["Thụt lề có ý nghĩa", "Không", "Có", "Không"],
      ],
    },
    faqs: [
      {
        question: "Chú thích trong YAML/TOML có được giữ lại khi chuyển sang JSON không?",
        answer:
          "Không. JSON không có khái niệm chú thích nên mọi comment bị bỏ đi khi chuyển; chuyển ngược lại từ JSON cũng không thể khôi phục chúng. Hãy giữ bản gốc nếu comment quan trọng.",
      },
      {
        question: "Vì sao chuyển sang TOML báo lỗi null?",
        answer:
          "Đặc tả TOML không có kiểu null. Hãy xoá khoá đó khỏi dữ liệu, hoặc thay bằng chuỗi rỗng / giá trị mặc định phù hợp trước khi chuyển.",
      },
      {
        question: "Ngày giờ trong TOML/YAML sang JSON ra sao?",
        answer:
          "JSON không có kiểu ngày giờ, nên công cụ chuyển chúng thành chuỗi ISO 8601 (ví dụ 2024-01-02T03:04:05.000Z). Số nguyên quá lớn không biểu diễn chính xác trong JSON sẽ được giữ dưới dạng chuỗi.",
      },
    ],
  };
