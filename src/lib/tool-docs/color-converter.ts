import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Đổi màu & Tailwind gần nhất (Color Converter)",
  category: "Nhóm Thiết kế (Design)",
  overview:
    "Nhập một màu ở dạng HEX, RGB, HSL hoặc OKLCH, công cụ đổi sang cả bốn dạng và chỉ ra năm sắc gần nhất trong bảng màu mặc định của Tailwind CSS v4 (ví dụ sky-500). Hữu ích khi chuyển màu từ bản thiết kế sang class Tailwind, hoặc khi cần viết lại màu sang OKLCH như Tailwind v4 và shadcn đang dùng. Bảng màu được lấy trực tiếp từ gói tailwindcss, mọi tính toán chạy trong trình duyệt.",
  features: [
    {
      title: "Đọc nhiều cú pháp",
      description: "HEX 3, 4, 6, 8 chữ số có hoặc không có #, rgb() và rgba() cả kiểu cũ có dấu phẩy lẫn kiểu mới có dấu gạch chéo cho độ trong suốt, hsl()/hsla(), oklch(). Độ trong suốt được giữ nguyên ở mọi định dạng đầu ra.",
    },
    {
      title: "Tìm sắc Tailwind gần nhất theo OKLab",
      description: "Khoảng cách được đo trong không gian OKLab, sát cảm nhận của mắt hơn so với khoảng cách RGB. Kết quả cho biết chênh lệch bao nhiêu để bạn quyết định dùng thẳng class Tailwind hay giữ màu tùy chỉnh.",
    },
    {
      title: "Xử lý màu ngoài dải sRGB",
      description: "OKLCH biểu diễn được màu mà màn hình sRGB không hiển thị được. Thay vì cắt từng kênh làm lệch sắc độ, công cụ giảm độ bão hòa cho đến khi vừa dải, giữ nguyên độ sáng và sắc độ, rồi báo cho bạn biết đã làm vậy.",
    },
  ],
  cheatsheet: {
    title: "Cú pháp màu được nhận",
    description: "Các ví dụ cùng biểu diễn một màu xanh.",
    headers: ["Định dạng", "Ví dụ"],
    rows: [
      ["HEX", "#3b82f6 hoặc #3b82f680"],
      ["RGB", "rgb(59 130 246) hoặc rgb(59, 130, 246)"],
      ["HSL", "hsl(217 91% 60%)"],
      ["OKLCH", "oklch(62.3% 0.188 259.8)"],
    ],
  },
  faqs: [
    {
      question: "Vì sao kết quả khác một chút so với công cụ khác?",
      answer: "HEX và RGB là số nguyên 8 bit nên làm tròn khi đổi từ OKLCH hoặc HSL. Khi đổi ngược lại có thể lệch 1 đơn vị. Công cụ dùng công thức OKLab chuẩn của Björn Ottosson, cùng công thức CSS Color 4 áp dụng.",
    },
    {
      question: "Khoảng cách bao nhiêu thì nên dùng thẳng màu Tailwind?",
      answer: "Dưới khoảng 2 hầu như không phân biệt được bằng mắt, dưới 4 vẫn rất giống. Trên mức đó nên giữ màu tùy chỉnh hoặc khai báo thêm biến màu trong theme.",
    },
    {
      question: "Màu không có trong bảng của Tailwind thì sao?",
      answer: "Công cụ vẫn trả về sắc gần nhất. Nếu dự án đã đổi theme Tailwind, hãy dùng giá trị OKLCH ở kết quả để khai báo màu mới thay vì dựa vào tên sắc.",
    },
  ],
};
