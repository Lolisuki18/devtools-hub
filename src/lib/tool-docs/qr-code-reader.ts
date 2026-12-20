import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Đọc mã QR (QR Code Reader)",
  category: "Nhóm Mã hóa (Encoding)",
  overview:
    "Có một mã QR trong ảnh chụp màn hình hay file ảnh và muốn biết bên trong là gì mà không muốn mở bằng điện thoại? Công cụ này đọc mã QR từ ảnh bạn kéo thả, chọn hoặc dán (Ctrl+V), rồi cho biết nội dung thật sự trước khi bạn làm gì với nó. Mọi thứ chạy trong trình duyệt, ảnh không được tải lên đâu cả.",
  features: [
    {
      title: "Đọc từ ảnh tải lên, kéo thả hoặc dán",
      description:
        "Hỗ trợ mọi định dạng ảnh mà trình duyệt đọc được (PNG, JPEG, WebP, GIF, SVG…). Ảnh lớn được thu nhỏ về tối đa 1600 px cạnh dài trước khi quét để nhanh hơn, và mã đảo màu (sáng trên nền tối) vẫn đọc được.",
    },
    {
      title: "Tự nhận diện loại nội dung",
      description:
        "Phân biệt liên kết, mạng Wi-Fi (tên, bảo mật, mạng ẩn, mật khẩu được che sẵn), email (người nhận, tiêu đề, nội dung), số điện thoại và văn bản thường, đồng thời luôn hiện dữ liệu gốc để bạn đối chiếu.",
    },
    {
      title: "Cảnh báo liên kết nguy hiểm",
      description:
        "Chỉ liên kết http/https mới có nút mở (kèm `noopener noreferrer`). Liên kết dạng `javascript:` hoặc `data:` bị gắn cảnh báo và không có nút mở, vì mã QR lạ là một cách lừa đảo phổ biến (quishing).",
    },
  ],
  cheatsheet: {
    title: "Các định dạng nội dung trong mã QR",
    description: "Mã QR chỉ chứa văn bản, ứng dụng quét dựa vào tiền tố để quyết định hành động:",
    headers: ["Tiền tố", "Ví dụ", "Hành động khi quét"],
    rows: [
      ["https://", "https://example.com", "Mở trang web"],
      ["WIFI:", "WIFI:T:WPA;S:TenMang;P:matkhau;;", "Đề nghị kết nối Wi-Fi"],
      ["mailto:", "mailto:a@b.co?subject=Chao", "Soạn email mới"],
      ["tel:", "tel:+84901234567", "Mở trình gọi điện"],
    ],
  },
  faqs: [
    {
      question: "Vì sao công cụ không tìm thấy mã trong ảnh của tôi?",
      answer:
        "Thường do ảnh bị mờ, mã quá nhỏ so với toàn ảnh, thiếu viền trắng xung quanh hoặc độ tương phản thấp. Hãy thử cắt sát vào mã, chụp lại nét hơn, hoặc phóng to ảnh trước khi tải lên.",
    },
    {
      question: "Có quét bằng camera được không?",
      answer:
        "Chưa. Verdbench cố ý tắt quyền truy cập camera trong chính sách bảo mật của trang để đảm bảo không công cụ nào có thể bật camera của bạn. Hãy chụp ảnh hoặc chụp màn hình rồi tải ảnh lên.",
    },
    {
      question: "Mã QR có thể chứa mã độc không?",
      answer:
        "Mã QR chỉ chứa văn bản, nhưng văn bản đó có thể là liên kết tới trang lừa đảo. Công cụ chỉ đọc và hiển thị, không tự mở gì, nên bạn có thể kiểm tra địa chỉ thật trước khi quyết định có truy cập hay không.",
    },
  ],
};
