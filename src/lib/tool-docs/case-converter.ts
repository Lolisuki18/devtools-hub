import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Đổi kiểu chữ (Case Converter)",
  category: "Nhóm Văn bản (Text)",
  overview:
    "Tên biến, tên file và khóa cấu hình mỗi ngôn ngữ một quy ước: JavaScript dùng `camelCase`, Python dùng `snake_case`, CSS và URL dùng `kebab-case`, hằng số dùng `CONSTANT_CASE`. Công cụ này tách chuỗi đầu vào thành các từ rồi ghép lại theo 12 kiểu cùng lúc, để bạn chỉ việc sao chép kiểu cần dùng.",
  features: [
    {
      title: "Nhận diện ranh giới từ thông minh",
      description:
        "Tách theo khoảng trắng, `_`, `-`, `.`, `/`, theo ranh giới chữ hoa (`fooBar`) và cả chuỗi viết tắt (`HTTPServerError` thành `http`, `server`, `error`). Chữ có dấu tiếng Việt và Unicode được giữ nguyên.",
    },
    {
      title: "Chuyển nhiều dòng một lúc",
      description: "Mỗi dòng được xử lý riêng và dòng trống được giữ lại, nên bạn có thể dán cả danh sách tên cột hoặc tên trường để đổi hàng loạt.",
    },
    {
      title: "12 kiểu hiển thị song song",
      description: "Hiển thị đồng thời camelCase, PascalCase, snake_case, CONSTANT_CASE, kebab-case, Train-Case, dot.case, path/case, Sentence case, Title Case, chữ thường và chữ hoa, mỗi kiểu có nút sao chép riêng.",
    },
  ],
  cheatsheet: {
    title: "Quy ước đặt tên thường gặp",
    description: "Kiểu chữ hay dùng trong từng ngữ cảnh:",
    headers: ["Kiểu", "Ví dụ", "Thường dùng cho"],
    rows: [
      ["camelCase", "userProfileId", "Biến và hàm trong JavaScript, Java, Swift"],
      ["PascalCase", "UserProfileId", "Class, component React, kiểu dữ liệu C#"],
      ["snake_case", "user_profile_id", "Python, Ruby, tên cột SQL"],
      ["CONSTANT_CASE", "USER_PROFILE_ID", "Hằng số, biến môi trường"],
      ["kebab-case", "user-profile-id", "Class CSS, URL, tên package"],
    ],
  },
  faqs: [
    {
      question: "Vì sao `HTTPServer` không thành `h-t-t-p-server`?",
      answer: "Chuỗi chữ hoa liên tiếp được coi là một từ viết tắt. Chữ hoa cuối cùng chỉ bắt đầu từ mới khi theo sau nó là chữ thường, nên `HTTPServer` được tách thành `http` và `server`.",
    },
    {
      question: "Chuỗi có số như `parseV2Json` được xử lý ra sao?",
      answer: "Chữ và số dính liền được giữ chung trong cùng một từ (`v2`), còn chữ hoa theo sau số hoặc chữ thường mở ra từ mới, nên kết quả là `parse`, `v2`, `json`.",
    },
    {
      question: "Dữ liệu của tôi có bị gửi đi đâu không?",
      answer: "Không. Toàn bộ việc tách và ghép từ chạy ngay trong trình duyệt của bạn.",
    },
  ],
};
