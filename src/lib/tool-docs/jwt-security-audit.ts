import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Kiểm toán bảo mật JWT & Xác thực chữ ký số (JWT Security Audit & Signature Simulator)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "JSON Web Token (JWT - RFC 7519) là tiêu chuẩn công nghiệp phổ biến nhất hiện nay cho việc xác thực không trạng thái (Stateless Authentication) và phân quyền người dùng trong các kiến trúc Web App, Microservices và API Gateway. Tuy nhiên, rất nhiều ứng dụng trong thực tế mắc phải các sai lầm cấu hình nghiêm trọng như: chấp nhận thuật toán không an toàn `alg: none`, sử dụng Secret Key yếu dễ bị dò quét offline, không thiết lập thời gian hết hạn (`exp`), bỏ qua việc xác thực `iss`/`aud`, hoặc lưu trữ trái phép mật khẩu và số thẻ tín dụng trong Payload dạng plaintext. Công cụ JWT Security Audit & Signature Simulator của Verdbench cung cấp giải pháp kiểm toán phòng thủ toàn diện: tự động phân tích ma trận rủi ro, cảnh báo rò rỉ dữ liệu, chấm điểm bảo mật (Security Score 0-100) và cho phép mô phỏng xác thực chữ ký HMAC-SHA256 bằng Web Crypto API gốc chạy 100% trong bộ nhớ trình duyệt của bạn.",
    features: [
      {
        title: "Phân tích 3 khối cấu trúc JWT trực quan (Color-Coded Breakdown)",
        description:
          "Phân tách rõ ràng chuỗi token thành 3 thành phần: Header (Metadata JOSE - Đỏ hồng), Payload (Claims người dùng - Tím) và Signature (Chữ ký toàn vẹn - Xanh ngọc) với tính năng sao chép độc lập từng khối.",
      },
      {
        title: "Ma trận kiểm toán lỗ hổng phòng thủ (Defensive Security Matrix)",
        description:
          "Tự động quét và phát hiện các lỗ hổng kinh điển: lỗ hổng `alg: none` (Unsigned Token), chữ ký rỗng, thiếu trường thời gian hết hạn (`exp`), thời gian sống quá dài tăng nguy cơ Replay Attack, và thiếu các trường định danh chuẩn (`iss`, `aud`, `sub`).",
      },
      {
        title: "Dò quét rò rỉ dữ liệu nhạy cảm (Data Leak Scanner)",
        description:
          "Cảnh báo nghiêm trọng khi phát hiện các từ khóa nhạy cảm như `password`, `secret`, `credit_card`, `ssn`, `bank_account` được lưu trong Payload. Nhắc nhở lập trình viên rằng Base64URL không phải là mã hóa bảo vệ bí mật.",
      },
      {
        title: "Xác thực chữ ký số HMAC-SHA256 qua Web Crypto API",
        description:
          "Tích hợp API mật mã chuẩn `window.crypto.subtle` của trình duyệt để kiểm tra tính hợp lệ của chữ ký với Secret Key và hỗ trợ ký lại token với khóa bí mật mới ngay tại giao diện.",
      },
      {
        title: "Tính toán hạn sử dụng thời gian thực (Real-time Expiration)",
        description:
          "Đối chiếu các mốc thời gian `exp` (Expires At), `nbf` (Not Before) và `iat` (Issued At) với đồng hồ thực tế của thiết bị, hiển thị chính xác số ngày, giờ còn lại hoặc thời gian token đã bị quá hạn.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối chiếu rủi ro bảo mật JWT và biện pháp phòng vệ (OWASP JWT Cheat Sheet)",
      headers: ["Vấn đề bảo mật", "Nguy cơ tiềm ẩn", "Biện pháp phòng vệ khuyến nghị"],
      rows: [
        [
          "Thuật toán 'none' (Unsigned Token)",
          "Kẻ tấn công sửa đổi payload tùy ý và xóa chữ ký để leo quyền admin",
          "Cấu hình backend bắt buộc từ chối token có `alg: none`, chỉ chấp nhận whitelist thuật toán quy định",
        ],
        [
          "Khóa bí mật HMAC yếu (Weak Secret)",
          "Bị bẻ khóa offline bằng Hashcat hoặc John the Ripper chỉ trong vài giây",
          "Sử dụng Secret Key ngẫu nhiên sinh bằng CSPRNG có độ dài tối thiểu 256-bit (>= 32 ký tự)",
        ],
        [
          "Lẫn lộn khóa đối xứng / bất đối xứng (Key Confusion)",
          "Tin tặc dùng Public Key của RS256 làm Secret Key cho HMAC để giả mạo chữ ký",
          "Xác thực thuật toán (`alg`) một cách nghiêm ngặt ở backend trước khi nạp khóa xác thực",
        ],
        [
          "Token không có thời hạn hết hạn (`exp`)",
          "Nếu token bị rò rỉ qua log hay MITM, kẻ tấn công có quyền truy cập vĩnh viễn",
          "Luôn đặt `exp` ngắn hạn (15-60 phút) cho Access Token và dùng Refresh Token có cơ chế thu hồi",
        ],
        [
          "Lưu thông tin nhạy cảm trong Payload",
          "Base64URL không phải là mã hóa; dữ liệu có thể bị đọc dễ dàng bởi bất kỳ ai có token",
          "Chỉ lưu thông tin định danh tối thiểu (`sub`, `role`). Nếu cần bảo mật, sử dụng JSON Web Encryption (JWE)",
        ],
        [
          "Bỏ qua kiểm tra `iss` và `aud`",
          "Token cấp cho dịch vụ này có thể bị kẻ tấn công đem sang dịch vụ khác sử dụng",
          "Kiểm tra giá trị `iss` (Issuer) và `aud` (Audience) khớp chính xác với định danh API của bạn",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao Base64URL của JWT không được coi là một lớp bảo mật mã hóa?",
        answer:
          "Base64URL chỉ là phương thức chuyển đổi dữ liệu nhị phân thành chuỗi ký tự ASCII an toàn cho URL và HTTP Header, không hề có chìa khóa mã hóa. Bất kỳ ai có chuỗi token đều có thể dùng hàm `atob()` để đọc 100% nội dung Payload dưới dạng plaintext. Để bảo mật thông tin bên trong token khỏi người dùng, bạn bắt buộc phải sử dụng chuẩn JWE (JSON Web Encryption).",
      },
      {
        question: "Lỗ hổng thuật toán 'none' trong JWT hoạt động như thế nào?",
        answer:
          "Trong đặc tả RFC 7518, thuật toán `none` cho phép tạo token không cần chữ ký cho mục đích kiểm thử nội bộ. Nhiều thư viện JWT cũ hoặc cấu hình sai đã tin tưởng trường `alg` do client gửi lên. Kẻ tấn công chỉ cần đổi payload thành `{\"admin\": true}`, đặt `alg: \"none\"` và bỏ phần chữ ký để vượt qua lớp kiểm tra danh tính của hệ thống.",
      },
      {
        question: "Thời gian sống (TTL) lý tưởng cho Access Token là bao lâu?",
        answer:
          "Đối với các ứng dụng web và mobile hiện đại, Access Token nên có thời hạn ngắn từ 10 đến 30 phút (tối đa 60 phút). Đi kèm với đó là Refresh Token có thời hạn dài hơn (7 đến 30 ngày) được lưu trữ an toàn trong Cookie `HttpOnly; Secure; SameSite=Strict` trên trình duyệt và có cơ chế vô hiệu hóa khi người dùng đổi mật khẩu hoặc đăng xuất.",
      },
      {
        question: "Web Crypto API thực hiện xác thực chữ ký HMAC-SHA256 trên trình duyệt ra sao?",
        answer:
          "Trình duyệt sử dụng hàm `window.crypto.subtle.verify(\"HMAC\", key, signature, data)`. Đây là API mật mã cấp hệ điều hành (native hardware-accelerated), chạy 100% trong môi trường sandbox trình duyệt mà không cần cài thêm thư viện phụ thuộc cồng kềnh, đảm bảo an toàn và tốc độ xử lý tính bằng micro-giây.",
      },
      {
        question: "Dữ liệu Secret Key hoặc Token của tôi có bị gửi lên máy chủ Verdbench không?",
        answer:
          "Tuyệt đối không. Toàn bộ logic giải mã base64url, đối chiếu claim, và tính toán mật mã Web Crypto API được thực thi hoàn toàn trong RAM của trình duyệt bạn. Verdbench không lưu trữ hay truyền tải bất kỳ thông tin nào qua internet.",
      },
    ],
  };
