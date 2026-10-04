import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trình tạo Theme shadcn/ui (shadcn/ui Theme Builder)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "shadcn/ui định nghĩa toàn bộ bảng màu của một ứng dụng thông qua các biến CSS dạng HSL (ví dụ --background, --primary, --muted) được đọc bởi Tailwind CSS. Việc tự tay cân chỉnh 19 biến màu này cho cả Light và Dark mode, sao cho vừa hài hòa vừa đảm bảo độ tương phản đọc được (WCAG AA), là một công việc tốn thời gian và dễ sai sót. Trình tạo Theme của Verdbench giải quyết vấn đề này: bạn chỉ cần chọn một màu chủ đạo (Primary) duy nhất, công cụ sẽ tính toán toán học trên không gian màu HSL (xoay Hue, điều chỉnh Saturation/Lightness) để sinh ra toàn bộ bộ token còn lại — card, popover, secondary, muted, accent, destructive, border, ring — cho cả hai chế độ sáng/tối, đồng thời tự động kiểm tra và hiệu chỉnh độ tương phản chữ/nền để đảm bảo đạt chuẩn accessibility.",
    features: [
      {
        title: "Sinh theme từ 1 màu duy nhất",
        description:
          "Chỉ cần chọn mã HEX của màu Primary, thuật toán tự suy ra toàn bộ 19 biến CSS còn lại dựa trên Hue của màu đó, không cần tự phối màu thủ công.",
      },
      {
        title: "Tự động đảm bảo độ tương phản WCAG AA",
        description:
          "Mỗi cặp nền/chữ (đặc biệt là Primary và Destructive) được kiểm tra tỷ lệ tương phản bằng thuật toán luminance chuẩn W3C; nếu chưa đạt 4.5:1, độ sáng (Lightness) sẽ tự động được nhích ra xa vùng \"xám chết\" cho đến khi đạt chuẩn.",
      },
      {
        title: "Xem trước trực tiếp & xuất code tức thì",
        description:
          "Dashboard mẫu dựng từ chính các component shadcn/ui thật (Button, Card, Badge, Input, Switch) phản ứng ngay khi đổi màu, bo góc hay chế độ sáng/tối — không cần build lại ứng dụng để xem kết quả.",
      },
    ],
    cheatsheet: {
      title: "Cấu trúc các biến CSS được sinh ra",
      description:
        "Toàn bộ theme được xuất dưới dạng khối @layer base chuẩn shadcn/ui (Tailwind v3/v4 kinh điển), dùng định dạng HSL thuần (không bọc hàm hsl()) để tương thích với mọi cấu hình tailwind.config đã dùng hsl(var(--token)):",
      headers: ["Nhóm biến", "Vai trò", "Nguồn gốc tính toán"],
      rows: [
        [
          "--background / --foreground",
          "Nền trang & chữ chính",
          "Giữ hue của Primary ở độ bão hòa rất thấp (gần trung tính)",
        ],
        [
          "--primary / --primary-foreground",
          "Nút & thành phần nhấn mạnh chính",
          "Chính là màu HEX bạn chọn, đã hiệu chỉnh Lightness để đạt tương phản",
        ],
        [
          "--secondary / --muted / --accent",
          "Nền phụ, trạng thái hover, vùng ít nổi bật",
          "Cùng hue Primary, Lightness cao (light) hoặc thấp (dark), Saturation giảm dần",
        ],
        [
          "--destructive",
          "Hành động nguy hiểm (xóa, hủy)",
          "Hue đỏ cố định (không phụ thuộc Primary), tự hiệu chỉnh để luôn đọc rõ",
        ],
        [
          "--border / --input / --ring",
          "Viền, khung input, vòng focus",
          "Trung tính nhạt (light) / đậm (dark); --ring dùng lại màu Primary",
        ],
        [
          "--radius",
          "Độ bo góc toàn hệ thống",
          "Lấy trực tiếp từ thanh trượt Radius (0 – 2rem)",
        ],
      ],
    },
    faqs: [
      {
        question: "Vì sao công cụ xuất ra định dạng \"222.2 84% 4.9%\" thay vì \"hsl(222.2, 84%, 4.9%)\"?",
        answer:
          "Đây là quy ước gốc của shadcn/ui: biến CSS chỉ lưu 3 thành phần H S% L%, còn file tailwind.config hoặc globals.css của bạn sẽ bọc nó lại bằng hsl(var(--primary)) khi dùng. Giữ đúng định dạng này giúp bạn dán thẳng khối code vào dự án shadcn/ui có sẵn mà không cần sửa gì thêm.",
      },
      {
        question: "Màu Destructive (nút xóa/nguy hiểm) có đổi theo màu Primary tôi chọn không?",
        answer:
          "Không. Theo đúng quy ước của shadcn/ui, --destructive luôn giữ tông đỏ cố định bất kể Primary là màu gì, vì đây là tín hiệu cảnh báo mang tính phổ quát (universal warning color) mà người dùng đã quen thuộc. Công cụ chỉ tự động hiệu chỉnh độ sáng của tông đỏ đó để đảm bảo đủ tương phản.",
      },
      {
        question: "\"Zinc/Neutral base\" khác gì so với \"Default\" trong tùy chọn Style variant?",
        answer:
          "Default giữ lại một chút sắc thái (tint) của màu Primary trong các bề mặt trung tính như --card, --border, --muted — tạo cảm giác đồng bộ, ấm áp hơn. Zinc/Neutral base loại bỏ hoàn toàn sắc thái đó, đưa các bề mặt trung tính về thang xám thuần túy (giống theme Zinc gốc của shadcn/ui), chỉ còn Primary là có màu — phù hợp với gu thiết kế tối giản, tập trung.",
      },
      {
        question: "Công cụ tính độ tương phản như thế nào để \"đảm bảo accessibility\"?",
        answer:
          "Với mỗi bề mặt nền đặc (như nút Primary), công cụ dùng công thức relative luminance theo chuẩn WCAG 2.0 để tính tỷ lệ tương phản giữa nền đó với chữ trắng và chữ đen, rồi chọn màu chữ nào cho tỷ lệ cao hơn. Nếu tỷ lệ tốt nhất vẫn chưa đạt ngưỡng 4.5:1 (chuẩn AA cho chữ thường), công cụ sẽ tăng/giảm dần Lightness của màu nền (giữ nguyên Hue và Saturation) cho đến khi đạt chuẩn, đảm bảo theme sinh ra luôn đọc được.",
      },
      {
        question: "Tôi có thể dùng theme này với dự án Tailwind v4 (OKLCH) không?",
        answer:
          "Khối CSS xuất ra dùng định dạng HSL kinh điển, phù hợp nhất với các dự án shadcn/ui theo chuẩn Tailwind v3 hoặc v4 cấu hình theo kiểu cũ (biến màu là chuỗi HSL thô). Nếu dự án của bạn dùng @theme inline với biến màu là hàm oklch() đầy đủ, bạn cần bọc lại giá trị bằng hsl(...) khi gán vào biến, ví dụ: --primary: hsl(222.2 47.4% 11.2%);.",
      },
    ],
  };
