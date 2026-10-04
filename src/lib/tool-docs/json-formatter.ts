import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Kiểm tra & Định dạng JSON (JSON Formatter & Validator)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "JSON (JavaScript Object Notation - chuẩn RFC 8259 và ECMA-404) là định dạng trao đổi dữ liệu dạng văn bản nhẹ, phổ biến nhất trong kiến trúc RESTful API, Microservices và cơ sở dữ liệu NoSQL (như MongoDB, PostgreSQL JSONB). Tiện ích JSON Formatter của Verdbench cung cấp giải pháp xác thực cú pháp nghiêm ngặt, tự động thụt lề chuẩn hóa 2/4 spaces, nén minify và chuyển đổi trực quan cấu trúc JSON sang cây dữ liệu (Tree View). Điểm đặc biệt là toàn bộ quy trình phân tích cú pháp diễn ra 100% trong bộ nhớ RAM trình duyệt thông qua JavaScript engine nguyên bản, đảm bảo dữ liệu payload nhạy cảm không bao giờ bị truyền tải ra internet.",
    features: [
      {
        title: "Xác thực chuẩn RFC 8259",
        description:
          "Phát hiện chính xác số dòng, số cột của các lỗi cú pháp kinh điển như thiếu dấu ngoặc, dùng nháy đơn thay cho nháy kép, hoặc để thừa dấu phẩy (trailing comma).",
      },
      {
        title: "Duyệt cây dữ liệu tương tác",
        description:
          "Hỗ trợ chế độ xem dạng cây (Tree View) cho phép đóng/mở từng node, tô màu trực quan theo kiểu dữ liệu (string, number, boolean, null, array, object).",
      },
      {
        title: "Bảo mật tuyệt đối & Tốc độ tức thì",
        description:
          "Xử lý trực tiếp trên client với tốc độ tức thì, không bị giới hạn độ dài payload do không phụ thuộc vào băng thông tải lên máy chủ.",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu lỗi cú pháp JSON thường gặp & Cách khắc phục",
      description:
        "Chuẩn JSON có quy tắc cú pháp khắt khe hơn JavaScript Object thông thường. Dưới đây là các lỗi phổ biến khiến JSON.parse() bị crash:",
      headers: ["Lỗi thường gặp", "Cú pháp không hợp lệ (Invalid)", "Cú pháp chuẩn RFC 8259 (Valid)", "Nguyên nhân & Quy tắc"],
      rows: [
        [
          "Dấu phẩy thừa (Trailing Comma)",
          '{"id": 1, "name": "Dev",}',
          '{"id": 1, "name": "Dev"}',
          "JSON cấm hoàn toàn dấu phẩy ở phần tử cuối cùng của mảng hoặc object.",
        ],
        [
          "Dùng nháy đơn thay vì nháy kép",
          "{'role': 'admin'}",
          '{"role": "admin"}',
          "Khóa (Key) và giá trị dạng chuỗi (String) bắt buộc phải bọc trong dấu nháy kép (\").",
        ],
        [
          "Khóa không bọc ngoặc kép",
          '{active: true, count: 10}',
          '{"active": true, "count": 10}',
          "Không giống như JS Object literal, JSON bắt buộc tất cả thuộc tính phải là chuỗi có nháy kép.",
        ],
        [
          "Kiểu số không hợp lệ (NaN/Infinity)",
          '{"timeout": Infinity, "val": NaN}',
          '{"timeout": null, "val": 0}',
          "JSON không hỗ trợ các giá trị đặc biệt như NaN, Infinity hoặc -Infinity. Phải dùng null hoặc số.",
        ],
        [
          "Chú thích (Comments)",
          '{\n  // Đây là ghi chú\n  "ok": true\n}',
          '{\n  "ok": true\n}',
          "Chuẩn JSON nguyên bản không hỗ trợ comment. Nếu cần comment, hãy chuyển sang JSON5 hoặc YAML.",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao chuẩn JSON không cho phép dấu phẩy ở cuối (trailing comma)?",
        answer:
          "Theo đặc tả RFC 8259 của IETF, ngữ pháp của JSON được thiết kế với tiêu chí tối giản và dễ phân tích cú pháp nhất (simple parsing grammar) trên mọi ngôn ngữ lập trình từ C, C++, Java đến Python. Việc cho phép trailing comma đòi hỏi parser phải duy trì trạng thái nhìn trước (lookahead), điều này làm tăng độ phức tạp của trình phân tích cú pháp và có thể gây bất đồng bộ giữa các hệ thống khác nhau.",
      },
      {
        question: "Sự khác biệt giữa JSON, JSON5 và YAML là gì?",
        answer:
          "JSON là tiêu chuẩn nghiêm ngặt nhất (chỉ dùng nháy kép, không comment, không trailing comma). JSON5 là phần mở rộng nới lỏng dành cho lập trình viên (cho phép comment, nháy đơn, trailing comma, số thập phân mở rộng). YAML là ngôn ngữ cấu hình hướng tới con người sử dụng thụt lề (indentation) thay vì dấu ngoặc nhọn. JSON vẫn là tiêu chuẩn trao đổi API toàn cầu nhờ tốc độ parse nhanh nhất và tính tương thích 100%.",
      },
      {
        question: "JSON có hỗ trợ kiểu số nguyên 64-bit (BigInt) không?",
        answer:
          "Mặc dù chuẩn JSON không giới hạn kích thước số, nhưng phần lớn JavaScript engines phân tích số JSON thành kiểu IEEE 754 Floating Point (64-bit float). Điều này khiến các số nguyên lớn hơn 2^53 - 1 (như Snowflake ID của Twitter/Discord hay số dư tài khoản ngân hàng) bị mất độ chính xác. Giải pháp an toàn nhất là truyền các số lớn dưới dạng chuỗi (String) trong JSON payload.",
      },
      {
        question: "Dữ liệu JSON tôi nhập vào Verdbench có được gửi lên máy chủ không?",
        answer:
          "Tuyệt đối không. Verdbench được xây dựng theo kiến trúc 100% Client-Side. Trình phân tích cú pháp, định dạng, thu gọn và hiển thị cây đều chạy trực tiếp trong engine V8/JavaScriptCore của trình duyệt bạn. Không có bất kỳ dòng log, telemetry hay backend server nào lưu trữ dữ liệu của bạn.",
      },
    ],
  };
