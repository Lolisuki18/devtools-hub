import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Chuyển đổi CSS sang Tailwind (CSS to Tailwind Converter)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Khi chuyển một thiết kế hoặc một đoạn CSS thuần có sẵn (từ Figma dev mode, từ một dự án cũ, hay từ một snippet trên mạng) sang một dự án dùng Tailwind CSS, lập trình viên thường phải tự tay tra cứu từng thuộc tính một trong bảng cheatsheet của Tailwind — việc lặp đi lặp lại và dễ nhầm giữa các thang đo spacing, font-size hay border-radius. Công cụ Chuyển đổi CSS sang Tailwind của Verdbench tự động hoá bước này: dán vào một khối khai báo CSS (hoặc cả một rule có selector), công cụ sẽ phân tích từng cặp thuộc tính/giá trị và map sang class Tailwind tương ứng theo đúng thang đo mặc định (spacing, typography, border-radius...), đồng thời dùng cú pháp arbitrary value/property (`[property:value]`) làm phương án dự phòng cho bất kỳ thuộc tính hoặc giá trị nào không khớp thang đo chuẩn — đảm bảo không có khai báo CSS nào bị bỏ sót trong kết quả.",
    features: [
      {
        title: "Map đúng thang đo mặc định của Tailwind",
        description:
          "Các giá trị px/rem phổ biến cho spacing (margin, padding, gap), font-size và border-radius được quy đổi chính xác về token số của Tailwind (vd. 16px → 4, 8px → 2) thay vì đoán mò, dựa trên bảng thang đo gốc 1 unit = 0.25rem.",
      },
      {
        title: "Không bỏ sót thuộc tính nhờ arbitrary value",
        description:
          "Bất kỳ thuộc tính hoặc giá trị nào chưa có mapping chuẩn (màu HEX tuỳ ý, box-shadow phức tạp, thuộc tính hiếm gặp) đều được chuyển sang cú pháp arbitrary value/property hợp lệ của Tailwind (`text-[#1a1a1a]`, `[mask-type:alpha]`) kèm cảnh báo rõ ràng, thay vì âm thầm bỏ qua.",
      },
      {
        title: "3 định dạng xuất: chuỗi class, HTML, JSX",
        description:
          "Kết quả có thể xem dưới dạng chuỗi class thuần để gắn vào bất kỳ framework nào, hoặc bọc sẵn trong thẻ `<div class=\"...\">` (HTML) / `<div className=\"...\">` (JSX) để dán thẳng vào component.",
      },
    ],
    cheatsheet: {
      title: "Các nhóm thuộc tính CSS được hỗ trợ",
      description:
        "Công cụ hỗ trợ ánh xạ trực tiếp cho các nhóm thuộc tính phổ biến nhất khi dựng giao diện; các thuộc tính ngoài danh sách vẫn được xuất ra qua cú pháp arbitrary property:",
      headers: ["Nhóm", "Thuộc tính CSS tiêu biểu", "Ví dụ chuyển đổi"],
      rows: [
        [
          "Layout",
          "display, flex-direction, align-items, justify-content, gap, position, overflow, z-index",
          "display: flex; align-items: center; → flex items-center",
        ],
        [
          "Spacing",
          "margin, padding (shorthand & từng cạnh), width, height",
          "padding: 16px 24px; → py-4 px-6",
        ],
        [
          "Typography",
          "font-size, font-weight, color, text-align, line-height, text-transform",
          "font-size: 14px; font-weight: 600; → text-sm font-semibold",
        ],
        [
          "Border & Background",
          "border (shorthand), border-radius, border-color, background-color",
          "border-radius: 8px; → rounded-lg",
        ],
        [
          "Khác",
          "opacity, box-shadow, grid-template-columns, cursor",
          "grid-template-columns: repeat(3, 1fr); → grid-cols-3",
        ],
      ],
    },
    faqs: [
      {
        question: "Công cụ xử lý màu HEX/RGB tuỳ ý như thế nào, vì Tailwind có bảng màu riêng?",
        answer:
          "Vì một mã màu HEX bất kỳ (ví dụ #3b82f6) không chắc trùng khớp hoàn toàn với một sắc độ cụ thể trong bảng màu mặc định của Tailwind, công cụ không đoán ra sắc độ gần đúng (việc này dễ gây sai lệch màu thực tế so với thiết kế gốc). Thay vào đó, công cụ dùng cú pháp arbitrary value chính xác tuyệt đối: `text-[#3b82f6]` hoặc `bg-[#3b82f6]`, giữ nguyên 100% giá trị màu gốc.",
      },
      {
        question: "Thuộc tính margin/padding dạng shorthand (4 giá trị) được xử lý ra sao?",
        answer:
          "Công cụ phân tích đúng theo quy tắc CSS: 1 giá trị áp dụng cho cả 4 cạnh (→ p-4), 2 giá trị là trên-dưới/trái-phải (→ py-* px-*), còn 4 giá trị (trên, phải, dưới, trái) sẽ được tách thành 4 class riêng (pt-, pr-, pb-, pl-) vì Tailwind không có class gộp cho trường hợp 4 cạnh khác nhau.",
      },
      {
        question: "Vì sao có một số class xuất ra trông lạ, dạng `[property:value]`?",
        answer:
          "Đó là cú pháp \"arbitrary property\" chính thức của Tailwind (hỗ trợ từ v3.1 trở lên), dùng khi thuộc tính CSS đó hoàn toàn không có class Tailwind tương ứng (ví dụ các thuộc tính hiếm hoặc giá trị không khớp thang đo). Thay vì bỏ qua khai báo đó, công cụ xuất nó ra dưới dạng hợp lệ về mặt cú pháp để bạn không mất dữ liệu gốc, kèm cảnh báo để bạn biết đây là trường hợp cần xem lại thủ công.",
      },
      {
        question: "Công cụ có hỗ trợ dán cả một CSS rule có selector (vd. `.card { ... }`) không?",
        answer:
          "Có. Nếu phát hiện dấu { và }, công cụ sẽ tự động chỉ lấy phần khai báo bên trong cặp ngoặc đầu tiên để phân tích, bỏ qua phần selector — nên bạn có thể dán nguyên một CSS rule sao chép từ DevTools trình duyệt mà không cần tự tay xoá selector trước.",
      },
    ],
  };
