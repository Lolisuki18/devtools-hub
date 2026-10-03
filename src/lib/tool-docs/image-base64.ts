import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Ảnh ↔ Base64 (Image ↔ Base64)",
  category: "Nhóm Mã hóa (Encoding)",
  overview:
    "Nhúng ảnh nhỏ thẳng vào HTML, CSS, email hay JSON dưới dạng Data URI giúp bớt một yêu cầu mạng; ngược lại, khi nhận được một chuỗi Base64 dài từ API hay log, bạn muốn biết nó là ảnh gì. Công cụ này chuyển ảnh thành Base64 với các dạng dán sẵn (Data URI, Base64 thuần, thẻ `<img>`, CSS `background-image`, Markdown, JSON) và giải mã chuỗi Base64 về ảnh để xem trước và tải xuống. Loại tệp được nhận diện bằng \"chữ ký\" byte đầu tiên chứ không tin vào phần khai báo, nên chuỗi khai báo sai kiểu vẫn được xử lý đúng. Mọi thao tác diễn ra trong trình duyệt — ảnh của bạn không được tải lên đâu cả.",
  features: [
    {
      title: "Ảnh → Base64 với nhiều định dạng đầu ra",
      description:
        "Thả hoặc chọn ảnh (PNG, JPEG, GIF, WebP, AVIF, SVG, BMP, ICO, tối đa 10 MB). Xem trước kèm kích thước điểm ảnh, dung lượng gốc so với dung lượng Base64, sao chép hoặc tải từng định dạng đầu ra. Chuỗi rất dài chỉ bị rút gọn khi hiển thị; sao chép và tải về luôn đầy đủ.",
    },
    {
      title: "Base64 → Ảnh",
      description:
        "Dán Data URI, đoạn `<img src=\"data:…\">`, `url(data:…)` của CSS hoặc chuỗi Base64 thuần (kể cả dạng URL-safe, thiếu dấu `=`, có xuống dòng). Công cụ phát hiện loại thật của tệp, cảnh báo khi khác với khai báo, xem trước và tải về với đúng phần mở rộng.",
    },
    {
      title: "Riêng tư và an toàn",
      description:
        "Không có yêu cầu mạng nào được gửi đi. Liên kết chia sẻ chỉ mang chuỗi Base64 bạn dán ở chiều giải mã, và ảnh chọn từ máy không bao giờ được đưa vào liên kết hay bộ nhớ cục bộ.",
    },
  ],
  cheatsheet: {
    title: "Chữ ký tệp (magic bytes) thường gặp",
    description: "Công cụ dựa vào những byte đầu tiên này để nhận ra loại tệp, kể cả khi phần khai báo MIME sai:",
    headers: ["Loại", "Byte đầu (hex)", "Base64 thường bắt đầu bằng"],
    rows: [
      ["PNG", "89 50 4E 47 0D 0A 1A 0A", "iVBORw0KGgo"],
      ["JPEG", "FF D8 FF", "/9j/"],
      ["GIF", "47 49 46 38", "R0lGOD"],
      ["WebP", "52 49 46 46 … 57 45 42 50", "UklGR"],
      ["SVG (văn bản)", "3C 73 76 67 (\"<svg\")", "PHN2Zy"],
      ["PDF", "25 50 44 46", "JVBERi"],
    ],
  },
  faqs: [
    {
      question: "Khi nào nên dùng Data URI cho ảnh?",
      answer:
        "Với ảnh rất nhỏ (icon, placeholder mờ dưới khoảng vài KB), vì Base64 phình to khoảng 33% và không được trình duyệt cache riêng. Ảnh lớn nên là tệp riêng để được nén, cache và tải song song.",
    },
    {
      question: "Vì sao chuỗi Base64 lớn hơn ảnh gốc?",
      answer:
        "Base64 biểu diễn mỗi 3 byte bằng 4 ký tự ASCII nên kích thước tăng khoảng 33%. Công cụ hiển thị mức tăng cụ thể cho ảnh của bạn.",
    },
    {
      question: "Chuỗi Base64 của tôi không hiện ra ảnh?",
      answer:
        "Có thể chuỗi bị cắt cụt, có ký tự thừa hoặc thật ra không phải ảnh (ví dụ PDF hay dữ liệu nhị phân khác). Công cụ sẽ báo \"không hợp lệ\", hoặc cho biết loại tệp phát hiện được và vẫn cho tải về dù không xem trước được.",
    },
    {
      question: "SVG chứa script có chạy không?",
      answer:
        "Không. Ảnh được hiển thị bằng thẻ `<img>`, nơi trình duyệt không thực thi script trong SVG. Dù vậy hãy cẩn thận khi nhúng SVG không tin cậy vào trang của bạn.",
    },
  ],
};
