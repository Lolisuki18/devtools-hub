import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trình soạn thảo Markdown trực tiếp (GitHub Flavored Markdown)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "Markdown là ngôn ngữ đánh dấu siêu văn bản siêu nhẹ được tạo ra bởi John Gruber, nhằm giúp lập trình viên viết tài liệu kỹ thuật nhanh chóng bằng văn bản thô dễ đọc nhưng có thể xuất ra mã HTML chuẩn xác. Tiện ích Markdown Editor của Verdbench hỗ trợ đầy đủ đặc tả GitHub Flavored Markdown (GFM - RFC 7763), bao gồm bảng dữ liệu (Tables), danh sách tác vụ (Task Lists), khối mã nguồn tô màu cú pháp (Syntax Highlighted Code Fences) và trích dẫn nâng cao. Hệ thống hiển thị hai khung soạn thảo và xem trước trực tiếp (Live Preview) mượt mà với thống kê từ và ký tự theo thời gian thực.",
    features: [
      {
        title: "Tương thích 100% chuẩn GitHub (GFM)",
        description:
          "Hỗ trợ đầy đủ các tiện ích mở rộng của GitHub: gạch ngang chữ (~~strike~~), bảng kẻ cột, hộp kiểm công việc (- [x]), và liên kết tự động nhận diện URL.",
      },
      {
        title: "Tô màu cú pháp hơn 50+ ngôn ngữ",
        description:
          "Tích hợp highlight.js tự động nhận diện ngôn ngữ trong các khối code (```typescript, ```csharp, ```python...) giúp xem trước README.md chân thực như trên repo GitHub.",
      },
      {
        title: "Giao diện chia đôi trực quan (Split Editor)",
        description:
          "Cuộn đồng bộ mượt mà giữa ô nhập Markdown và bản xem trước HTML, phím tắt định dạng văn bản nhanh chóng, tối ưu hóa cho màn hình rộng.",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu cú pháp GitHub Flavored Markdown (GFM) thông dụng",
      description:
        "Cẩm nang cú pháp Markdown chuẩn giúp bạn viết README.md, tài liệu API và ghi chú dự án chuyên nghiệp:",
      headers: ["Yếu tố định dạng", "Cú pháp Markdown", "Kết quả hiển thị", "Lưu ý sử dụng"],
      rows: [
        [
          "Tiêu đề (Headings)",
          "# H1\n## H2\n### H3",
          "Tiêu đề cấp độ 1, 2, 3",
          "Luôn cách 1 dấu cách sau ký tự #.",
        ],
        [
          "Khối mã nguồn (Code Block)",
          "```typescript\nconst x: number = 42;\n```",
          "Khối code có tô màu cú pháp",
          "Ghi tên ngôn ngữ (ts, js, cs, py, sh) ngay sau 3 dấu backticks.",
        ],
        [
          "Bảng dữ liệu (Tables)",
          "| Cột 1 | Cột 2 |\n| :--- | ---: |\n| Trái | Phải |",
          "Bảng căn lề trái / phải",
          "Dùng dấu hai chấm (:) ở hàng phân cách để căn lề (:--- trái, ---: phải, :---: giữa).",
        ],
        [
          "Danh sách công việc (Task List)",
          "- [x] Đã xong\n- [ ] Chưa xong",
          "Checkbox tương tác",
          "Chữ x viết hoa hoặc thường bên trong ngoặc vuông biểu thị hoàn thành.",
        ],
        [
          "Trích dẫn cảnh báo (Alerts)",
          "> [!NOTE]\n> Thông tin lưu ý quan trọng",
          "Hộp thông báo nổi bật màu xanh/vàng",
          "Cú pháp GitHub Alerts mới: [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION].",
        ],
      ],
    },
    faqs: [
      {
        question: "CommonMark và GitHub Flavored Markdown (GFM) khác nhau như thế nào?",
        answer:
          "CommonMark là chuẩn hóa nghiêm ngặt của cú pháp Markdown nguyên bản để đảm bảo mọi trình biên dịch đều cho ra một kết quả HTML giống hệt nhau. GFM là phần mở rộng do GitHub phát triển dựa trên CommonMark, bổ sung thêm các tính năng thiết yếu cho lập trình viên như Bảng (Tables), Danh sách việc cần làm (Task lists), Gạch ngang (Strikethrough) và tự động nhận diện link.",
      },
      {
        question: "Làm thế nào để xuống dòng trong Markdown mà không tạo đoạn văn mới?",
        answer:
          "Trong chuẩn Markdown, để ngắt dòng mềm (thẻ <br>) thay vì tạo đoạn văn mới (thẻ <p>), bạn có 2 cách: (1) Thêm 2 dấu cách trắng ở cuối dòng rồi nhấn Enter; hoặc (2) Bật tính năng 'remark-breaks' (được Verdbench tích hợp sẵn) cho phép xuống dòng chỉ với một phím Enter đơn giản.",
      },
      {
        question: "Tài liệu Markdown tôi đang viết có được lưu tự động nếu vô tình đóng trình duyệt?",
        answer:
          "Có. Verdbench sử dụng cơ chế lưu nháp tức thì vào Local Storage trên trình duyệt của bạn. Khi bạn vô tình tải lại trang hoặc tắt tab, toàn bộ nội dung văn bản bạn đang soạn thảo sẽ được phục hồi nguyên vẹn mà không sợ mất dữ liệu.",
      },
      {
        question: "Tôi có thể xuất nội dung từ trình soạn thảo sang file .md hoặc HTML không?",
        answer:
          "Bạn có thể sao chép trực tiếp văn bản Markdown hoặc mã HTML đã xuất ra chỉ với 1 cú click vào nút Sao chép ở thanh công cụ phía trên.",
      },
    ],
  };
