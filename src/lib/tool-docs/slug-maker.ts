import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Tạo slug URL (Slug Maker)",
  category: "Nhóm Văn bản (Text)",
  overview:
    "Slug là phần chữ thân thiện trong địa chỉ như `/blog/cong-hoa-xa-hoi-chu-nghia-viet-nam`. Công cụ này biến tiêu đề thành slug chỉ gồm chữ không dấu, số và dấu nối: bỏ dấu tiếng Việt (kể cả đ), chữ có dấu châu Âu, ký hiệu và khoảng trắng thừa. Mỗi dòng nhập cho ra một slug, nên đổi cả danh sách tiêu đề chỉ trong một lần dán. Mọi thứ chạy trong trình duyệt.",
  features: [
    {
      title: "Bỏ dấu đúng cách, kể cả đ và chữ đặc biệt",
      description:
        "Chữ như `đ`, `ß`, `ø`, `ł` không tách được thành chữ cái và dấu nên nhiều thư viện làm rơi mất. Ở đây `Đường Nguyễn Huệ` thành `duong-nguyen-hue` và `Straße` thành `strasse`.",
    },
    {
      title: "Dấu nối, độ dài và từ bỏ qua",
      description:
        "Chọn `-`, `_` hoặc `.`; giữ hoa thường hoặc về chữ thường; giới hạn độ dài (cắt ở ranh giới từ, không cắt giữa từ); bỏ các từ thừa như `the`, `of`, `và` (so sánh không phân biệt dấu).",
    },
    {
      title: "Làm duy nhất cho nhiều tiêu đề",
      description:
        "Khi nhiều dòng cho cùng một slug, bật tùy chọn duy nhất để thêm `-2`, `-3`… như các hệ quản trị nội dung vẫn làm, tránh trùng đường dẫn.",
    },
  ],
  cheatsheet: {
    title: "Ví dụ chuyển đổi",
    description: "Đầu vào và kết quả với cấu hình mặc định:",
    headers: ["Tiêu đề", "Slug"],
    rows: [
      ["Hello, World! It's 2026", "hello-world-it-s-2026"],
      ["Cà phê & sữa đá", "ca-phe-and-sua-da"],
      ["Crème brûlée à la façon", "creme-brulee-a-la-facon"],
      ["C# / .NET @ work", "c-net-work"],
    ],
  },
  faqs: [
    {
      question: "Vì sao ký tự `&` thành \"and\" mà không bị bỏ?",
      answer:
        "Bỏ hẳn `&` làm mất nghĩa (`Tom & Jerry` thành `tom-jerry`), còn đổi thành `and` giữ được ý và là cách phổ biến ở các CMS. Nếu không muốn, dùng ô từ bỏ qua với `and`.",
    },
    {
      question: "Có nên đổi slug của bài đã đăng không?",
      answer:
        "Nên tránh: đổi slug làm đổi địa chỉ nên các liên kết cũ và xếp hạng tìm kiếm bị ảnh hưởng. Nếu bắt buộc, hãy thêm chuyển hướng 301 từ địa chỉ cũ sang mới.",
    },
    {
      question: "Slug có hỗ trợ chữ Hán, Thái hay Ả Rập không?",
      answer:
        "Không, công cụ chỉ giữ chữ Latin và số để slug dùng được ở mọi nơi. Chữ thuộc hệ khác sẽ bị bỏ, nên với các ngôn ngữ đó hãy đặt slug bằng chữ Latin (phiên âm hoặc tiếng Anh).",
    },
  ],
};
