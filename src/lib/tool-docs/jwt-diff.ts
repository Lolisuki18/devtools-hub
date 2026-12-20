import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "So sánh JWT (JWT Diff)",
  category: "Nhóm Bảo mật (Security)",
  overview:
    "Khi một đăng nhập bỗng bị từ chối sau khi đổi cấu hình, hoặc hai môi trường cấp token khác nhau, việc nhìn hai chuỗi `eyJ…` bằng mắt gần như không thể. Công cụ này giải mã hai JWT và đặt Header với Payload của chúng cạnh nhau, đánh dấu từng claim giống, đổi, thêm hoặc bớt. Với `exp`, `iat`, `nbf` công cụ còn cho biết hai token lệch nhau bao lâu (ví dụ +1h 30m), nên dễ thấy token B sống lâu hơn token A hay được cấp sớm hơn. Mọi thứ chạy trong trình duyệt và không có nút lưu hay chia sẻ, vì JWT là thông tin nhạy cảm.",
  features: [
    {
      title: "So sánh từng claim, kể cả lồng nhau",
      description:
        "Claim lồng nhau và mảng được trải phẳng thành đường dẫn (`address.city`, `aud.0`) để chỉ ra đúng phần tử đổi thay vì báo cả mảng là khác. Header được so sánh riêng, nên thấy ngay khi `alg` hoặc `kid` khác nhau.",
    },
    {
      title: "Chênh lệch thời gian của exp, iat và nbf",
      description:
        "Với ba claim thời gian, bảng hiện độ lệch có dấu (`lệch +1h 30m`). Mỗi giá trị còn kèm ngày giờ UTC và khoảng cách tới hiện tại (còn 2h, hoặc 3d trước). Hữu ích khi kiểm tra thời hạn token đã bị rút ngắn, đồng hồ máy chủ lệch hoặc cấu hình thời gian sống khác nhau giữa hai môi trường.",
    },
    {
      title: "Cho biết bên nào không đọc được",
      description:
        "Nếu một token sai định dạng, thông báo nói rõ là JWT A hay JWT B và lý do, thay vì một lỗi chung. Có nút đổi chỗ A và B, bộ lọc chỉ hiện chỗ khác nhau, và chế độ chỉ so sánh Header hoặc chỉ Payload (số đếm ở thanh trạng thái theo phạm vi đang chọn).",
    },
    {
      title: "Không xác minh chữ ký, không lưu token",
      description:
        "Công cụ chỉ giải mã và báo hai chữ ký có giống nhau hay không; chữ ký khác là bình thường khi nội dung hoặc khóa đổi. Token không được ghi vào bộ nhớ cục bộ và không có liên kết chia sẻ. Nút `Mở trong…` cạnh mỗi ô chuyển token sang Giải mã JWT hoặc Kiểm tra bảo mật JWT qua sessionStorage của tab, chỉ tồn tại tối đa 30 giây và bị xóa ngay khi công cụ kia đọc.",
    },
  ],
  cheatsheet: {
    title: "Cách đọc kết quả",
    description: "Ý nghĩa của từng trạng thái trong bảng so sánh và điều nên kiểm tra tiếp:",
    headers: ["Trạng thái", "Ý nghĩa", "Nên kiểm tra"],
    rows: [
      ["Giống", "Claim có ở cả hai token với cùng giá trị", "Thường không cần làm gì; ẩn đi bằng bộ lọc"],
      ["Đổi", "Claim có ở cả hai nhưng giá trị khác", "Với `alg`, `iss`, `aud` hãy xem có đúng ý muốn không; với thời gian, xem độ lệch"],
      ["Thêm", "Chỉ token B có claim này", "Claim quyền (`role`, `scope`) mới xuất hiện có thể là thay đổi cấp quyền"],
      ["Bớt", "Chỉ token A có claim này", "Thiếu `aud`, `iss` hoặc `exp` hay làm máy chủ từ chối token"],
      ["Chữ ký khác", "Hai chữ ký không giống từng byte", "Bình thường khi nội dung đổi; nếu nội dung giống mà chữ ký khác, khóa ký đã đổi"],
    ],
  },
  faqs: [
    {
      question: "Hai token có cùng nội dung nhưng chữ ký khác nghĩa là gì?",
      answer:
        "Thường là chúng được ký bằng khóa khác, hoặc thuật toán ký có yếu tố ngẫu nhiên (như ES256 tạo chữ ký khác nhau mỗi lần). Công cụ chỉ so sánh chuỗi chữ ký, không kiểm tra nó có hợp lệ hay không.",
    },
    {
      question: "Công cụ có kiểm tra token còn hạn không?",
      answer:
        "Không. Nó chỉ so sánh hai token với nhau. Để biết một token đã hết hạn hay chưa, mở nó trong Giải mã JWT, nơi hiện trạng thái hết hạn và thời gian còn lại.",
    },
    {
      question: "Vì sao không có nút chia sẻ như các công cụ khác?",
      answer:
        "JWT thường là chìa khóa truy cập thật. Liên kết chia sẻ và bộ nhớ cục bộ sẽ giữ token lâu hơn mức cần thiết, nên công cụ giữ chúng chỉ trong bộ nhớ của trang và mất khi bạn tải lại.",
    },
    {
      question: "Có so sánh được token JWE (mã hóa) không?",
      answer:
        "Không. JWE có năm phần và Payload được mã hóa nên không giải mã được nếu không có khóa. Công cụ chỉ đọc JWT dạng JWS có ba phần.",
    },
  ],
};
