import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trình tạo Content Security Policy (CSP Builder)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "Content Security Policy (CSP) là lớp phòng thủ bảo mật HTTP tiêu chuẩn hàng đầu, cho phép chủ website quy định chính xác những tài nguyên nào (JavaScript, CSS, hình ảnh, iframe, kết nối API) được phép tải và thực thi trên trình duyệt của người dùng. Thiếu vắng CSP hoặc cấu hình sai cú pháp khiến website dễ bị tấn công Cross-Site Scripting (XSS), chèn mã độc lén lút, và Clickjacking. Đặc biệt với các website đăng ký hoặc đang phân phối Google AdSense, việc áp dụng CSP chuẩn xác giúp bảo vệ trang web khỏi các tiện ích mở rộng chèn quảng cáo lậu (ad injection), ngăn chặn click fraud và đáp ứng tiêu chuẩn an toàn kỹ thuật của Google. Công cụ 'CSP Builder' của Verdbench cung cấp giao diện trực quan, kiểm tra cú pháp và sinh code sẵn sàng cho Next.js (headers/middleware), Nginx và thẻ HTML <meta>.",
    features: [
      {
        title: "Trực quan & Xử lý 100% Client-Side",
        description:
          "Dễ dàng bật tắt các từ khóa chuẩn như 'self', 'none', 'unsafe-inline' và thêm domain tùy chỉnh dạng tag chip trực quan mà không cần nhớ cú pháp dấu chấm phẩy phức tạp.",
      },
      {
        title: "Đa định dạng xuất cấu hình",
        description:
          "Sinh ngay lập tức Header HTTP thô, cấu hình Next.js Config (next.config.js), Next.js Middleware, khối cấu hình Nginx hoặc thẻ HTML <meta> chỉ với một cú nhấp chuột.",
      },
      {
        title: "Hệ thống đánh giá bảo mật (Security Rating)",
        description:
          "Tự động chấm điểm chính sách từ A+ đến F dựa trên chuẩn OWASP, cảnh báo các cấu hình rủi ro như 'unsafe-eval', wildcard '*' hoặc thiếu chỉ thị dự phòng default-src.",
      },
    ],
    cheatsheet: {
      title: "Bảng chỉ thị Content Security Policy (CSP Directives Reference)",
      description:
        "Bảng tổng hợp mục đích kiểm soát và khuyến nghị an toàn cho các chỉ thị CSP cốt lõi:",
      headers: ["Chỉ thị CSP", "Mục đích kiểm soát", "Khuyến nghị an toàn"],
      rows: [
        [
          "default-src",
          "Chính sách dự phòng cho tất cả các loại tài nguyên fetch",
          "[check] Đặt là 'self' để chặn mọi nguồn lạ ngoài domain",
        ],
        [
          "script-src",
          "Kiểm soát các nguồn được phép thực thi JavaScript",
          "[warn] Giới hạn domain tin cậy, tránh dùng 'unsafe-eval'",
        ],
        [
          "style-src",
          "Kiểm soát nguồn nạp CSS stylesheets và thẻ inline style",
          "[check] 'self' kết hợp 'unsafe-inline' (cần cho Tailwind/CSS-in-JS)",
        ],
        [
          "img-src",
          "Quy định nguồn tải hình ảnh, SVG và icon",
          "[check] 'self' data: https: (hỗ trợ ảnh CDN và avatar base64)",
        ],
        [
          "connect-src",
          "Giới hạn endpoint cho fetch(), XHR và WebSocket",
          "[check] 'self' cùng các domain API bên thứ 3 xác định",
        ],
        [
          "font-src",
          "Quy định nguồn nạp phông chữ @font-face",
          "[check] 'self' https: data: (hỗ trợ Google Fonts / Typekit)",
        ],
        [
          "frame-src",
          "Các trang web được phép nhúng qua thẻ <iframe>",
          "[check] Khai báo cụ thể (ví dụ: Google Ads, YouTube, Stripe)",
        ],
        [
          "frame-ancestors",
          "Trang web nào ĐƯỢC PHÉP nhúng website này (Chống Clickjacking)",
          "[check] 'none' (chống lừa đảo clickjacking triệt để)",
        ],
        [
          "object-src",
          "Plugin cũ (Flash, Java Applet, ActiveX)",
          "[check] Luôn đặt là 'none' để triệt tiêu lỗ hổng thực thi mã",
        ],
        [
          "base-uri",
          "Hạn chế địa chỉ URL trong thẻ <base>",
          "[check] Đặt là 'self' để ngăn kẻ tấn công đổi base URL",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao CSP lại quan trọng đối với website chạy Google AdSense?",
        answer:
          "Google AdSense yêu cầu môi trường hiển thị quảng cáo an toàn và đáng tin cậy. Nếu website bị chèn mã độc XSS hoặc tiện ích mở rộng của người dùng tự ý tiêm quảng cáo lạ (Ad Injection) đè lên banner AdSense, tài khoản của bạn có nguy cơ bị phạt do vi phạm chính sách hoặc phát sinh lượt nhấp chuột không hợp lệ (Invalid Traffic). Một chính sách CSP chuẩn xác bảo vệ vị trí hiển thị quảng cáo, ngăn chặn việc nhúng lén qua iframe (Clickjacking) và đảm bảo các đoạn mã của AdSense chạy đúng nguồn quy định.",
      },
      {
        question: "Sự khác biệt giữa chế độ Enforce và Report-Only là gì?",
        answer:
          "Chế độ Enforce (Content-Security-Policy) sẽ chủ động chặn ngay lập tức bất kỳ tài nguyên nào vi phạm chính sách đã đặt ra. Ngược lại, chế độ Report-Only (Content-Security-Policy-Report-Only) cho phép tài nguyên tiếp tục tải bình thường nhưng sẽ ghi nhận và gửi báo cáo lỗi về console hoặc endpoint báo cáo. Khi mới triển khai CSP lần đầu cho website lớn, bạn nên chạy ở chế độ Report-Only trước để phát hiện hết các nguồn tài nguyên cần thiết mà không sợ làm sập giao diện người dùng.",
      },
      {
        question: "Làm sao cấu hình CSP trong Next.js App Router mà không làm lỗi hydration?",
        answer:
          "Trong Next.js App Router, bạn có hai cách tiếp cận: Cách 1 là cấu hình headers() trong file 'next.config.js' (cho phép 'unsafe-inline' ở style-src để hỗ trợ CSS hydration). Cách 2 (an toàn tuyệt đối) là dùng Next.js Middleware để tự động tạo một mã Nonce (Number Used Once) ngẫu nhiên cho mỗi request, sau đó gắn Nonce này vào script-src của CSP và truyền vào thẻ RootLayout qua Header x-nonce.",
      },
      {
        question: "Tại sao 'unsafe-eval' và 'unsafe-inline' lại bị cảnh báo kém an toàn?",
        answer:
          "'unsafe-eval' cho phép trình duyệt diễn giải chuỗi văn bản thành mã code có thể chạy được (thông qua hàm eval() hoặc new Function()). Kẻ tấn công có thể lợi dụng điều này để biến một lỗ hổng chèn chuỗi nhỏ thành việc thực thi mã độc toàn diện. Tương tự, 'unsafe-inline' cho phép mã script nằm trực tiếp trong thuộc tính HTML (onclick, onload), vô hiệu hóa khả năng phân biệt giữa code của lập trình viên và payload độc hại của tin tặc.",
      },
      {
        question: "Thẻ <meta http-equiv=\"Content-Security-Policy\"> có thay thế hoàn toàn được HTTP Header không?",
        answer:
          "Không hoàn toàn. Mặc dù thẻ <meta> rất tiện lợi cho các ứng dụng web tĩnh (SPA / Static Site) không có quyền can thiệp vào máy chủ web, một số chỉ thị quan trọng nhất như 'frame-ancestors' (chống Clickjacking), 'report-uri' và 'sandbox' bị trình duyệt từ chối áp dụng khi đặt trong thẻ <meta>. Để bảo vệ toàn diện nhất, bạn luôn nên ưu tiên gửi CSP thông qua HTTP Response Header thật từ server hoặc proxy.",
      },
    ],
  };
