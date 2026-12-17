import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Tạo mã QR (QR Code Generator)",
  category: "Nhóm Mã hóa (Encoding)",
  overview:
    "Mã QR là cách nhanh nhất để đưa một đường link, thông tin Wi-Fi hay địa chỉ email từ màn hình sang điện thoại. Công cụ này tạo mã QR ngay trong trình duyệt, không qua máy chủ nào, nên bạn có thể mã hóa cả mật khẩu Wi-Fi mà không lo bị lộ. Kết quả tải về được dạng SVG (vector, in sắc nét ở mọi cỡ) hoặc PNG.",
  features: [
    {
      title: "Năm loại nội dung dựng sẵn",
      description:
        "Văn bản tự do, liên kết (tự thêm `https://` khi thiếu), Wi-Fi (`WIFI:T:WPA;S:tên;P:mật khẩu;;` với việc thoát ký tự `;` `,` `:` `\"` `\\` đúng chuẩn), email (`mailto:` kèm tiêu đề và nội dung) và số điện thoại (`tel:`).",
    },
    {
      title: "Tùy chỉnh mức sửa lỗi, viền và màu",
      description:
        "Chọn mức sửa lỗi L/M/Q/H, độ rộng viền, kích thước PNG (128 đến 2048 px) và màu mã/nền. Nếu độ tương phản quá thấp để máy quét đọc được, công cụ sẽ cảnh báo ngay.",
    },
    {
      title: "Bảo vệ mật khẩu Wi-Fi",
      description: "Mật khẩu Wi-Fi không bao giờ được lưu vào bộ nhớ trình duyệt hay đưa vào liên kết chia sẻ, và được che đi trong phần xem dữ liệu mã.",
    },
  ],
  cheatsheet: {
    title: "Mức sửa lỗi của mã QR",
    description: "Mức càng cao thì mã càng chịu được hư hại nhưng chứa được ít dữ liệu hơn:",
    headers: ["Mức", "Khôi phục tối đa", "Nên dùng khi"],
    rows: [
      ["L", "khoảng 7%", "Hiển thị trên màn hình, nội dung dài"],
      ["M", "khoảng 15%", "Mặc định cho hầu hết trường hợp"],
      ["Q", "khoảng 25%", "In ấn có thể bị bẩn hoặc trầy"],
      ["H", "khoảng 30%", "Mã có logo phủ lên hoặc dán ngoài trời"],
    ],
  },
  faqs: [
    {
      question: "Vì sao tôi nhận được lỗi nội dung quá dài?",
      answer:
        "Một mã QR chứa tối đa khoảng 2.900 byte ở mức sửa lỗi L và ít hơn ở các mức cao hơn. Hãy rút gọn nội dung (ví dụ dùng link ngắn), hoặc hạ mức sửa lỗi xuống.",
    },
    {
      question: "Mã QR của tôi không quét được thì sao?",
      answer:
        "Nguyên nhân hay gặp nhất là độ tương phản thấp hoặc màu mã sáng hơn nền, viền quá nhỏ, hoặc in quá bé so với lượng dữ liệu. Hãy dùng mã tối trên nền sáng, giữ viền ít nhất 2 module và thử tăng mức sửa lỗi hoặc kích thước in.",
    },
    {
      question: "Mã QR có hết hạn không?",
      answer:
        "Không. Đây là mã tĩnh, thông tin nằm ngay trong hình ảnh nên không phụ thuộc dịch vụ nào và không bao giờ hết hạn. Ngược lại, nếu liên kết bên trong dẫn đến trang đã bị xóa, mã sẽ vẫn quét được nhưng trang không còn.",
    },
  ],
};
