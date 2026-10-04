import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Kiểm tra & Gỡ lỗi biểu thức chính quy (Regex Tester & Debugger)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "Biểu thức chính quy (Regular Expression - Regex) là công cụ cực kỳ mạnh mẽ để tìm kiếm mẫu (pattern matching), trích xuất dữ liệu và xác thực định dạng chuỗi (Validation) trong hầu hết các ngôn ngữ lập trình hiện đại. Tiện ích Regex Tester của Verdbench cho phép lập trình viên thử nghiệm các mẫu RegExp theo chuẩn ECMAScript/JavaScript trong thời gian thực, trực quan hóa vị trí match, trích xuất từng nhóm bắt giữ (Capture Groups) và thử nghiệm tính năng thay thế văn bản (Replacement) với các biến tham chiếu ($1, $2) cùng thư viện mẫu thực tế tích hợp sẵn.",
    features: [
      {
        title: "Tô màu kết quả khớp theo thời gian thực",
        description:
          "Highlight trực tiếp từng vị trí khớp trên văn bản mẫu với chỉ số vị trí bắt đầu, kết thúc và độ dài chuỗi khớp chính xác.",
      },
      {
        title: "Trích xuất nhóm bắt giữ (Capture Groups)",
        description:
          "Hiển thị chi tiết từng group có tên (Named Groups) và group theo thứ tự, cho phép sao chép nhanh kết quả của từng group riêng biệt.",
      },
      {
        title: "Hỗ trợ đầy đủ cờ tùy chọn (Flags)",
        description:
          "Bật tắt trực quan các cờ: g (Global), i (Case-insensitive), m (Multiline), s (DotAll - dấu chấm khớp cả ký tự xuống dòng), u (Unicode).",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu các ký tự đặc biệt & Tokens trong Regular Expressions",
      description:
        "Cẩm nang ghi nhớ nhanh các cú pháp Regex từ cơ bản đến nâng cao cho lập trình viên:",
      headers: ["Nhóm Token", "Cú pháp ví dụ", "Ý nghĩa chức năng", "Ví dụ khớp thành công"],
      rows: [
        [
          "Lớp ký tự (Character Classes)",
          "\\d, \\w, \\s, [a-z], [^0-9]",
          "\\d = số (0-9), \\w = chữ + số + _, \\s = khoảng trắng. [^...] = phủ định.",
          "\\d+ khớp với '2026', \\w+ khớp với 'dev_forge'",
        ],
        [
          "Số lượng (Quantifiers)",
          "*, +, ?, {n}, {n,m}, *?",
          "* = 0 hoặc nhiều, + = 1 hoặc nhiều, ? = 0 hoặc 1, *? = chế độ lười biếng (lazy).",
          "a{2,4} khớp với 'aa', 'aaa', 'aaaa'",
        ],
        [
          "Neo vị trí (Anchors)",
          "^, $, \\b, \\B",
          "^ = đầu dòng, $ = cuối dòng, \\b = ranh giới từ (word boundary).",
          "^https: khớp nếu chuỗi bắt đầu bằng 'https:'",
        ],
        [
          "Nhìn trước / sau (Lookaround)",
          "(?=...), (?!...), (?<=...), (?<!...)",
          "Khớp điều kiện phía trước hoặc phía sau mà không tiêu thụ ký tự vào kết quả.",
          "\\d+(?=USD) khớp số đứng trước chữ USD",
        ],
        [
          "Nhóm bắt giữ (Groups)",
          "(abc), (?<name>abc), (?:abc)",
          "(...) = capture group, (?<name>...) = đặt tên group, (?:...) = non-capturing group.",
          "(?<year>\\d{4}) tạo group có tên 'year'",
        ],
      ],
    },
    faqs: [
      {
        question: "Greedy Matching (Tham lam) và Lazy Matching (Lười biếng) khác nhau như thế nào?",
        answer:
          "Theo mặc định, các lượng từ (*, +, {n,m}) hoạt động ở chế độ Greedy — chúng sẽ cố gắng khớp chuỗi dài nhất có thể. Khi thêm dấu hỏi chấm '?' phía sau (ví dụ: *? hoặc +?), lượng từ chuyển sang chế độ Lazy — nó sẽ dừng lại ngay khi tìm thấy kết quả khớp ngắn nhất đầu tiên. Ví dụ: Với chuỗi '<div>test</div>', mẫu /<.*>/ khớp toàn bộ, nhưng /<.*?>/ chỉ khớp '<div>'.",
      },
      {
        question: "Lookahead và Lookbehind assertions hoạt động như thế nào?",
        answer:
          "Lookaround là các khẳng định vị trí có độ rộng bằng 0 (zero-width assertions). Positive Lookahead (?=...) kiểm tra xem phía sau có chuỗi con chỉ định không. Negative Lookahead (?!...) kiểm tra xem phía sau KHÔNG có chuỗi con đó. Tương tự, Positive Lookbehind (?<=...) và Negative Lookbehind (?<!...) kiểm tra phía trước. Chúng không 'tiêu thụ' ký tự vào kết quả match, rất hữu ích khi bóc tách giá trị số hoặc kiểm tra mật khẩu mạnh.",
      },
      {
        question: "Lỗ hổng ReDoS (Regular Expression Denial of Service) là gì?",
        answer:
          "ReDoS xảy ra khi một biểu thức Regex có độ phức tạp hàm mũ (thường do lồng các lượng từ lặp vô hạn như (a+)+), gặp phải một chuỗi đầu vào gần khớp khiến thuật toán quay lui (backtracking) của regex engine phải thử nghiệm hàng triệu nhánh. Điều này làm nghẽn CPU máy chủ. Verdbench chạy regex trực tiếp trong Web Worker trên trình duyệt của bạn nên an toàn và không gây treo giao diện chính.",
      },
      {
        question: "Ý nghĩa của cờ 'm' (multiline) và 's' (dotAll) là gì?",
        answer:
          "Cờ 'm' khiến ký tự neo ^ và $ khớp tại đầu và cuối của mỗi dòng văn bản (dấu ngắt dòng \\n), thay vì chỉ ở đầu và cuối toàn bộ chuỗi. Cờ 's' (dotAll) cho phép dấu chấm (.) khớp với tất cả ký tự bao gồm cả dấu xuống dòng \\n, điều mà dấu chấm mặc định không làm được.",
      },
    ],
  };
