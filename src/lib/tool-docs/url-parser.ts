import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Phân tích & tạo URL (URL Parser & Builder)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "Một URL dài với hàng chục tham số truy vấn, ký tự tiếng Việt đã mã hoá phần trăm và dấu `#` ở cuối rất khó đọc bằng mắt. Công cụ này dùng chính chuẩn `URL` và `URLSearchParams` của trình duyệt để tách URL thành giao thức, tên miền, cổng, đường dẫn, hash và bảng tham số có thể chỉnh sửa trực tiếp — sửa một ô, URL tự được dựng lại. Kèm bộ mã hoá/giải mã `encodeURIComponent` để xử lý nhanh các chuỗi riêng lẻ. Mọi thứ chạy cục bộ nên URL chứa token hay khoá API không rời khỏi máy bạn.",
    features: [
      {
        title: "Tách URL thành từng thành phần",
        description:
          "Hiển thị origin, protocol, username/password, hostname, port, path và hash; mỗi giá trị có nút sao chép riêng. Dán cả địa chỉ thiếu `https://` (ví dụ `example.com/a?b=1`) vẫn được nhận dạng.",
      },
      {
        title: "Bảng chỉnh sửa query string",
        description:
          "Thêm, sửa, xoá từng tham số trong bảng; công cụ tự mã hoá đúng và dựng lại URL. Tham số lặp khoá (như `tags=a&tags=b`) được giữ nguyên thứ tự.",
      },
      {
        title: "Mã hoá / giải mã chuỗi",
        description:
          "Mã hoá bằng `encodeURIComponent` và giải mã chuỗi `%XX` (kể cả dấu `+` thành khoảng trắng); báo rõ khi chuỗi `%` bị hỏng thay vì ném lỗi.",
      },
    ],
    cheatsheet: {
      title: "Các ký tự cần mã hoá trong URL",
      description: "Ký tự dành riêng có ý nghĩa cú pháp trong URL nên phải mã hoá khi nằm trong giá trị tham số:",
      headers: ["Ký tự", "Mã hoá", "Vai trò trong URL"],
      rows: [
        ["khoảng trắng", "%20 (hoặc + trong query)", "Không được phép xuất hiện trực tiếp"],
        ["&", "%26", "Ngăn cách các tham số"],
        ["=", "%3D", "Ngăn cách khoá và giá trị"],
        ["?", "%3F", "Bắt đầu query string"],
        ["#", "%23", "Bắt đầu fragment (hash)"],
        ["/", "%2F", "Ngăn cách các đoạn của path"],
      ],
    },
    faqs: [
      {
        question: "encodeURI và encodeURIComponent khác nhau thế nào?",
        answer:
          "`encodeURI` mã hoá cả một URL nên giữ nguyên các ký tự cấu trúc như `:`, `/`, `?`, `&`, `=`, `#`. `encodeURIComponent` mã hoá một thành phần riêng lẻ (giá trị tham số) nên mã hoá luôn cả các ký tự đó. Công cụ này dùng `encodeURIComponent` vì mục đích thường gặp nhất là chèn một giá trị vào URL.",
      },
      {
        question: "Vì sao khoảng trắng đôi khi là %20, đôi khi là +?",
        answer:
          "Trong phần query của dạng form (`application/x-www-form-urlencoded`), khoảng trắng được viết là `+`; ở các phần khác của URL và theo RFC 3986, nó là `%20`. Khi giải mã, công cụ chuyển `+` thành khoảng trắng; khi bảng tham số dựng lại URL, `URLSearchParams` dùng `+` cho query.",
      },
      {
        question: "Mật khẩu trong URL (user:pass@host) có an toàn không?",
        answer:
          "Không nên. Thông tin đăng nhập trong URL có thể lọt vào lịch sử trình duyệt, log máy chủ và header Referer. Công cụ chỉ hiển thị để bạn kiểm tra; hãy dùng header Authorization hoặc cookie cho xác thực thật.",
      },
    ],
  };
