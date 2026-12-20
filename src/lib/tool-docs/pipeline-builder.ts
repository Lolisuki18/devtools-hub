import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Chuỗi xử lý văn bản (Text Pipeline)",
  category: "Dữ liệu (Data)",
  overview:
    "Nhiều việc hằng ngày cần vài bước liên tiếp: giải mã Base64, rồi định dạng JSON, rồi đổi sang YAML. Làm từng bước ở từng công cụ nghĩa là sao chép dán đi dán lại. Công cụ này cho bạn xếp các bước thành một chuỗi, dán đầu vào một lần và thấy kết quả của từng bước ngay bên dưới. Mỗi bước chỉ là một hàm văn bản → văn bản thuần, chạy 100% trong trình duyệt, không chạy mã nào do bạn nhập.",
  features: [
    {
      title: "Xem kết quả từng bước",
      description:
        "Mỗi bước hiện kết quả riêng ngay dưới tên bước. Khi một bước lỗi, bước đó báo lỗi bằng ngôn ngữ của bạn, các bước sau được đánh dấu bỏ qua, và bạn thấy chính xác chuỗi đã hỏng ở đâu.",
    },
    {
      title: "25 bước có sẵn",
      description:
        "Mã hóa (Base64, URL, HTML entity, \\uXXXX), dữ liệu (định dạng, nén JSON, JSON ↔ YAML, đọc header hoặc payload của JWT), và văn bản (cắt khoảng trắng, xóa dòng trống, bỏ dòng trùng, sắp xếp, đảo dòng, chữ hoa/thường, camelCase, snake_case, kebab-case, slug).",
    },
    {
      title: "Mẫu và chuỗi tự lưu",
      description:
        "Có 4 mẫu để bắt đầu (đọc payload JWT, Base64 → JSON đẹp, URL → JSON → YAML, làm sạch danh sách). Chuỗi bạn hay dùng có thể lưu theo tên, tối đa 20 chuỗi, nằm trong trình duyệt này cùng chỗ với dữ liệu các công cụ khác.",
    },
    {
      title: "Sắp xếp lại bằng nút, có nhãn cho trình đọc màn hình",
      description:
        "Mỗi bước có nút lên, xuống và bỏ, và mỗi nút đọc kèm tên bước. Một chuỗi dài tối đa 12 bước để kết quả luôn dễ đọc.",
    },
    {
      title: "Chia sẻ và nhận từ công cụ khác",
      description:
        "Nút Chia sẻ đưa cả đầu vào lẫn danh sách bước vào một liên kết (dữ liệu nằm trong phần sau dấu #, không gửi tới máy chủ nào). Nội dung gửi từ menu Mở trong… của công cụ khác sẽ vào ô đầu vào.",
    },
  ],
  cheatsheet: {
    title: "Các bước và việc chúng làm",
    description: "Mỗi bước nhận văn bản của bước trước và trả văn bản mới:",
    headers: ["Bước", "Làm gì", "Ví dụ"],
    rows: [
      ["Base64 → văn bản", "Giải mã, nhận cả Base64 URL-safe và thiếu dấu =", "`eyJhIjoxfQ` → `{\"a\":1}`"],
      ["Giải mã URL", "Đổi các chuỗi %XX về ký tự", "`a%20b` → `a b`"],
      ["JWT → payload", "Lấy phần giữa của token, giải mã và định dạng JSON (nhận cả tiền tố Bearer)", "`xxx.eyJz….yyy` → `{ \"sub\": … }`"],
      ["JSON → YAML", "Đổi định dạng dữ liệu", "`{\"a\":[1,2]}` → `a:` và `- 1`"],
      ["Bỏ dòng trùng", "Giữ lần xuất hiện đầu tiên của mỗi dòng", "`b a b` (mỗi chữ một dòng) → `b a`"],
      ["Tạo slug", "Bỏ dấu tiếng Việt, ghép bằng dấu gạch ngang", "`Xin chào Thế Giới` → `xin-chao-the-gioi`"],
    ],
  },
  faqs: [
    {
      question: "Dữ liệu của tôi có bị gửi đi đâu không?",
      answer:
        "Không. Mọi bước là hàm chạy ngay trong trình duyệt, không có yêu cầu mạng nào. Đầu vào của bạn chỉ được nhớ trong trình duyệt này (và trong lịch sử nếu bạn để bật), và nút Xóa dữ liệu đã lưu ở thanh bên xóa cả chuỗi đã lưu.",
    },
    {
      question: "Vì sao có công cụ riêng cho chuỗi, khi đã có menu Mở trong…?",
      answer:
        "Menu Mở trong… chuyển nội dung sang công cụ khác để làm một việc, còn chuỗi giúp làm nhiều việc liên tiếp mà không rời trang và thấy cả kết quả trung gian. Hãy dùng chuỗi cho việc lặp lại, và công cụ riêng khi cần tùy chọn sâu hơn.",
    },
    {
      question: "Có chạy được đoạn mã hay biểu thức tự viết không?",
      answer:
        "Không, và đó là chủ ý. Chỉ có các bước cố định trong danh sách, nên một liên kết chia sẻ hay chuỗi đã lưu không thể chạy mã lạ trên máy bạn.",
    },
  ],
};
