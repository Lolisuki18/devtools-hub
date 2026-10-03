import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Tạo mật khẩu & passphrase (Password & Passphrase Generator)",
  category: "Nhóm Bảo mật (Security)",
  overview:
    "Mật khẩu do con người nghĩ ra thường có quy luật mà kẻ tấn công đoán được; mật khẩu tốt phải được chọn ngẫu nhiên thật sự. Công cụ này dùng `crypto.getRandomValues` - bộ sinh số ngẫu nhiên mật mã của trình duyệt - kèm kỹ thuật loại bỏ thiên lệch (rejection sampling) để mọi ký tự có xác suất như nhau. Bạn có thể tạo mật khẩu ký tự hoặc passphrase gồm nhiều từ dễ nhớ, xem độ mạnh theo bit entropy và thời gian bẻ khoá ước tính. Mọi thứ diễn ra cục bộ: không có mật khẩu nào được gửi đi, ghi vào liên kết chia sẻ hay lưu lại; chỉ các thiết lập (độ dài, nhóm ký tự…) mới được nhớ.",
  features: [
    {
      title: "Mật khẩu ngẫu nhiên có kiểm soát",
      description:
        "Độ dài 4–128, bật/tắt chữ thường, chữ hoa, chữ số, ký hiệu; tuỳ chọn loại ký tự dễ nhầm (`l 1 I O 0`). Mật khẩu luôn chứa ít nhất một ký tự của mỗi nhóm được bật nên vượt qua các quy tắc đặt mật khẩu thông thường.",
    },
    {
      title: "Passphrase dễ nhớ, vẫn mạnh",
      description:
        "Ghép 3–12 từ ngẫu nhiên từ danh sách 535 từ tiếng Anh ngắn (khoảng 9 bit mỗi từ), tuỳ chọn dấu phân cách, viết hoa chữ cái đầu và thêm một chữ số. Sáu từ cho khoảng 54 bit, tám từ cho khoảng 72 bit.",
    },
    {
      title: "Đo độ mạnh thực tế",
      description:
        "Hiển thị entropy (bit), mức đánh giá từ rất yếu đến rất mạnh và thời gian bẻ khoá trung bình giả định 10 tỷ lần thử mỗi giây. Tạo 1, 5 hoặc 10 mật khẩu cùng lúc, ẩn/hiện kết quả và sao chép từng dòng.",
    },
  ],
  cheatsheet: {
    title: "Entropy bao nhiêu là đủ?",
    description:
      "Bit entropy càng cao, số phép thử cần thiết để đoán ra càng lớn (mỗi bit thêm làm gấp đôi):",
    headers: ["Entropy", "Mức", "Dùng cho"],
    rows: [
      ["< 28 bit", "Rất yếu", "Không nên dùng"],
      ["28–49 bit", "Yếu", "Tài khoản rủi ro thấp, có giới hạn số lần thử"],
      [
        "50–71 bit",
        "Khá",
        "Tài khoản thông thường khi mật khẩu được băm đúng cách",
      ],
      ["72–99 bit", "Mạnh", "Email, ngân hàng, quản lý mã nguồn"],
      [
        "≥ 100 bit",
        "Rất mạnh",
        "Khoá mã hoá, mật khẩu chính của trình quản lý mật khẩu",
      ],
    ],
  },
  faqs: [
    {
      question: "Mật khẩu có được lưu hoặc gửi đi đâu không?",
      answer:
        "Không. Chúng chỉ tồn tại trong bộ nhớ của tab trình duyệt. Liên kết chia sẻ và bộ nhớ cục bộ chỉ chứa thiết lập (độ dài, nhóm ký tự…), không bao giờ chứa mật khẩu đã sinh ra.",
    },
    {
      question: "Vì sao danh sách từ công khai mà passphrase vẫn an toàn?",
      answer:
        "Nguyên tắc của Kerckhoffs: độ an toàn đến từ việc chọn ngẫu nhiên, không phải từ việc giữ bí mật thuật toán hay danh sách. Kẻ tấn công biết danh sách vẫn phải thử mọi tổ hợp - với 6 từ trong 535 từ là khoảng 2,4×10¹⁶ tổ hợp.",
    },
    {
      question: "Nên chọn mật khẩu ký tự hay passphrase?",
      answer:
        "Mật khẩu ký tự cho nhiều entropy hơn trên mỗi ký tự - phù hợp để trình quản lý mật khẩu điền sẵn. Passphrase dễ nhớ và dễ gõ - phù hợp với mật khẩu chính, khoá ổ đĩa hoặc Wi-Fi. Dù chọn loại nào, hãy dùng mật khẩu riêng cho mỗi dịch vụ.",
    },
    {
      question: "Thời gian bẻ khoá ước tính có đáng tin không?",
      answer:
        "Đó là mốc so sánh chứ không phải lời hứa: nó giả định kẻ tấn công đã lấy được bản băm và thử 10 tỷ mật khẩu mỗi giây trên phần cứng chuyên dụng. Thuật toán băm chậm (bcrypt, Argon2) làm con số thực tế lớn hơn nhiều; băm yếu như MD5 thì có thể nhanh hơn.",
    },
  ],
};
