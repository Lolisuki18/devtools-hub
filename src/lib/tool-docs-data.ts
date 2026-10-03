import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";
import type { ToolId } from "@/lib/tools-registry";

export const TOOL_DOCUMENTATION_MAP: Record<ToolId, Omit<ToolDocumentationProps, "toolId">> = {
  // 1. JSON Formatter & Validator
  "json-formatter": {
    toolName: "Kiểm tra & Định dạng JSON (JSON Formatter & Validator)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "JSON (JavaScript Object Notation - chuẩn RFC 8259 và ECMA-404) là định dạng trao đổi dữ liệu dạng văn bản nhẹ, phổ biến nhất trong kiến trúc RESTful API, Microservices và cơ sở dữ liệu NoSQL (như MongoDB, PostgreSQL JSONB). Tiện ích JSON Formatter của DevForge cung cấp giải pháp xác thực cú pháp nghiêm ngặt, tự động thụt lề chuẩn hóa 2/4 spaces, nén minify và chuyển đổi trực quan cấu trúc JSON sang cây dữ liệu (Tree View). Điểm đặc biệt là toàn bộ quy trình phân tích cú pháp diễn ra 100% trong bộ nhớ RAM trình duyệt thông qua JavaScript engine nguyên bản, đảm bảo dữ liệu payload nhạy cảm không bao giờ bị truyền tải ra internet.",
    features: [
      {
        title: "Xác thực chuẩn RFC 8259",
        description:
          "Phát hiện chính xác số dòng, số cột của các lỗi cú pháp kinh điển như thiếu dấu ngoặc, dùng nháy đơn thay cho nháy kép, hoặc để thừa dấu phẩy (trailing comma).",
      },
      {
        title: "Duyệt cây dữ liệu tương tác",
        description:
          "Hỗ trợ chế độ xem dạng cây (Tree View) cho phép đóng/mở từng node, tô màu trực quan theo kiểu dữ liệu (string, number, boolean, null, array, object).",
      },
      {
        title: "Bảo mật tuyệt đối & Tốc độ tức thì",
        description:
          "Xử lý trực tiếp trên client với tốc độ tức thì, không bị giới hạn độ dài payload do không phụ thuộc vào băng thông tải lên máy chủ.",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu lỗi cú pháp JSON thường gặp & Cách khắc phục",
      description:
        "Chuẩn JSON có quy tắc cú pháp khắt khe hơn JavaScript Object thông thường. Dưới đây là các lỗi phổ biến khiến JSON.parse() bị crash:",
      headers: ["Lỗi thường gặp", "Cú pháp không hợp lệ (Invalid)", "Cú pháp chuẩn RFC 8259 (Valid)", "Nguyên nhân & Quy tắc"],
      rows: [
        [
          "Dấu phẩy thừa (Trailing Comma)",
          '{"id": 1, "name": "Dev",}',
          '{"id": 1, "name": "Dev"}',
          "JSON cấm hoàn toàn dấu phẩy ở phần tử cuối cùng của mảng hoặc object.",
        ],
        [
          "Dùng nháy đơn thay vì nháy kép",
          "{'role': 'admin'}",
          '{"role": "admin"}',
          "Khóa (Key) và giá trị dạng chuỗi (String) bắt buộc phải bọc trong dấu nháy kép (\").",
        ],
        [
          "Khóa không bọc ngoặc kép",
          '{active: true, count: 10}',
          '{"active": true, "count": 10}',
          "Không giống như JS Object literal, JSON bắt buộc tất cả thuộc tính phải là chuỗi có nháy kép.",
        ],
        [
          "Kiểu số không hợp lệ (NaN/Infinity)",
          '{"timeout": Infinity, "val": NaN}',
          '{"timeout": null, "val": 0}',
          "JSON không hỗ trợ các giá trị đặc biệt như NaN, Infinity hoặc -Infinity. Phải dùng null hoặc số.",
        ],
        [
          "Chú thích (Comments)",
          '{\n  // Đây là ghi chú\n  "ok": true\n}',
          '{\n  "ok": true\n}',
          "Chuẩn JSON nguyên bản không hỗ trợ comment. Nếu cần comment, hãy chuyển sang JSON5 hoặc YAML.",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao chuẩn JSON không cho phép dấu phẩy ở cuối (trailing comma)?",
        answer:
          "Theo đặc tả RFC 8259 của IETF, ngữ pháp của JSON được thiết kế với tiêu chí tối giản và dễ phân tích cú pháp nhất (simple parsing grammar) trên mọi ngôn ngữ lập trình từ C, C++, Java đến Python. Việc cho phép trailing comma đòi hỏi parser phải duy trì trạng thái nhìn trước (lookahead), điều này làm tăng độ phức tạp của trình phân tích cú pháp và có thể gây bất đồng bộ giữa các hệ thống khác nhau.",
      },
      {
        question: "Sự khác biệt giữa JSON, JSON5 và YAML là gì?",
        answer:
          "JSON là tiêu chuẩn nghiêm ngặt nhất (chỉ dùng nháy kép, không comment, không trailing comma). JSON5 là phần mở rộng nới lỏng dành cho lập trình viên (cho phép comment, nháy đơn, trailing comma, số thập phân mở rộng). YAML là ngôn ngữ cấu hình hướng tới con người sử dụng thụt lề (indentation) thay vì dấu ngoặc nhọn. JSON vẫn là tiêu chuẩn trao đổi API toàn cầu nhờ tốc độ parse nhanh nhất và tính tương thích 100%.",
      },
      {
        question: "JSON có hỗ trợ kiểu số nguyên 64-bit (BigInt) không?",
        answer:
          "Mặc dù chuẩn JSON không giới hạn kích thước số, nhưng phần lớn JavaScript engines phân tích số JSON thành kiểu IEEE 754 Floating Point (64-bit float). Điều này khiến các số nguyên lớn hơn 2^53 - 1 (như Snowflake ID của Twitter/Discord hay số dư tài khoản ngân hàng) bị mất độ chính xác. Giải pháp an toàn nhất là truyền các số lớn dưới dạng chuỗi (String) trong JSON payload.",
      },
      {
        question: "Dữ liệu JSON tôi nhập vào DevForge có được gửi lên máy chủ không?",
        answer:
          "Tuyệt đối không. DevForge được xây dựng theo kiến trúc 100% Client-Side. Trình phân tích cú pháp, định dạng, thu gọn và hiển thị cây đều chạy trực tiếp trong engine V8/JavaScriptCore của trình duyệt bạn. Không có bất kỳ dòng log, telemetry hay backend server nào lưu trữ dữ liệu của bạn.",
      },
    ],
  },

  // 2. Base64 & URL Encoder/Decoder
  "base64-url-encoder": {
    toolName: "Mã hóa & Giải mã Base64 / URL (Base64 & URL Encoder/Decoder)",
    category: "Nhóm Mã hóa (Encoding)",
    overview:
      "Base64 là kỹ thuật chuyển đổi dữ liệu nhị phân (Binary) sang tập hợp 64 ký tự ASCII an toàn cho việc truyền tải qua các giao thức vốn chỉ hỗ trợ văn bản (như email MIME, HTTP Headers, JSON). Trong khi đó, URL Encoding (Percent-encoding theo chuẩn RFC 3986) chuyển đổi các ký tự đặc biệt thành định dạng %XX để tránh xung đột với các thành phần điều khiển của URI. Tiện ích này của DevForge cung cấp giải pháp chuyển đổi hai chiều tức thì giữa Text thô, Base64 tiêu chuẩn, URL-Safe Base64 và URL Percent-Encoding với sự hỗ trợ đầy đủ bảng mã Unicode UTF-8 đa ngôn ngữ.",
    features: [
      {
        title: "Hỗ trợ URL-Safe Base64 (RFC 4648 §5)",
        description:
          "Tự động thay thế các ký tự xung đột URL: '+' đổi thành '-', '/' đổi thành '_', và tùy chọn lược bỏ dấu đệm '=' dùng trong JWT và WebSafe URL.",
      },
      {
        title: "Bảo toàn bảng mã Unicode UTF-8",
        description:
          "Sử dụng TextEncoder và TextDecoder Web API để mã hóa chính xác 100% tiếng Việt có dấu, emoji và ký tự đặc biệt mà không bao giờ bị lỗi 'URI malformed' hay 'Latin1 out of range'.",
      },
      {
        title: "Hoán đổi chế độ 1-click",
        description:
          "Chuyển đổi linh hoạt giữa Encode và Decode, xem dung lượng byte thực tế và tỷ lệ tăng kích thước payload (thường tăng ~33% đối với Base64).",
      },
    ],
    cheatsheet: {
      title: "So sánh tập ký tự Base64 tiêu chuẩn, URL-Safe Base64 & URL Encoding",
      description:
        "Bảng quy chuẩn chuyển đổi giữa các chuẩn mã hóa phổ biến trong phát triển Web & API:",
      headers: ["Đặc tính", "Base64 Tiêu chuẩn (RFC 4648 §4)", "URL-Safe Base64 (RFC 4648 §5)", "URL Percent-Encoding (RFC 3986)"],
      rows: [
        [
          "Bảng chữ cái (Charset)",
          "A-Z, a-z, 0-9, '+', '/'",
          "A-Z, a-z, 0-9, '-', '_'",
          "Ký tự an toàn giữ nguyên, ký tự khác thành %HEX",
        ],
        [
          "Ký tự đệm (Padding)",
          "Sử dụng dấu '=' (0, 1 hoặc 2 dấu)",
          "Thường lược bỏ dấu '=' (như trong JWT)",
          "Không áp dụng",
        ],
        [
          "Mục đích sử dụng chính",
          "Đính kèm tệp tin Email, Data URI ảnh, Basic Auth header",
          "JWT Token, Query parameters, Cookie, Webhook signature",
          "Query string URL (?q=...), Form data POST (x-www-form-urlencoded)",
        ],
        [
          "Độ phình dữ liệu (Overhead)",
          "Tăng chính xác ~33.3% dung lượng",
          "Tăng chính xác ~33.3% dung lượng",
          "Thay đổi tùy theo số lượng ký tự đặc biệt (mỗi byte = 3 ký tự)",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao Base64 lại làm tăng khoảng 33% dung lượng tệp tin?",
        answer:
          "Cơ chế của Base64 là gom cụm mỗi 3 byte nhị phân (3 x 8 = 24 bit) và chia nhỏ thành 4 khối, mỗi khối 6 bit (4 x 6 = 24 bit). Mỗi khối 6 bit tương ứng với 1 ký tự ASCII có giá trị từ 0 đến 63. Vì vậy, cứ 3 byte đầu vào sẽ tạo thành 4 byte đầu ra, làm tăng chính xác 4/3 = 133.33% dung lượng so với dữ liệu gốc.",
      },
      {
        question: "Dấu bằng '=' (padding) ở cuối chuỗi Base64 có ý nghĩa gì?",
        answer:
          "Khi số byte đầu vào không chia hết cho 3, trình mã hóa sẽ thêm các byte 0 vào cuối và dùng ký tự '=' để báo hiệu cho trình giải mã biết có bao nhiêu byte bù (1 dấu '=' nghĩa là thiếu 1 byte, 2 dấu '=' nghĩa là thiếu 2 byte). Trong URL-Safe Base64 và JWT, dấu '=' thường bị lược bỏ vì độ dài chuỗi có thể suy luận trực tiếp số byte cần đệm modulo 4.",
      },
      {
        question: "Base64 có phải là một thuật toán mã hóa bảo mật (Encryption) không?",
        answer:
          "Không. Base64 là mã hóa biểu diễn (Encoding), không phải là mã hóa bảo mật (Encryption). Bất kỳ ai cũng có thể giải mã Base64 về dạng thô ngay lập tức mà không cần mật khẩu hay khóa bí mật. Bạn tuyệt đối không được dùng Base64 để che giấu mật khẩu, token hay dữ liệu riêng tư mà không đi kèm thuật toán mã hóa (như AES-GCM).",
      },
      {
        question: "Tại sao hàm btoa() có sẵn trong JavaScript thường xuyên bị lỗi với tiếng Việt?",
        answer:
          "Hàm nguyên bản btoa() của trình duyệt chỉ hỗ trợ dải ký tự Latin1 (mã ASCII từ 0 đến 255). Các ký tự tiếng Việt hoặc Emoji sử dụng 2 đến 4 byte trong UTF-8, vượt quá 255 dẫn đến lỗi 'Character Out of Range'. DevForge khắc phục triệt để bằng cách chuyển chuỗi sang Uint8Array qua TextEncoder trước khi chuyển đổi.",
      },
    ],
  },

  // 3. Markdown Editor & GFM Preview
  "markdown-editor": {
    toolName: "Trình soạn thảo Markdown trực tiếp (GitHub Flavored Markdown)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "Markdown là ngôn ngữ đánh dấu siêu văn bản siêu nhẹ được tạo ra bởi John Gruber, nhằm giúp lập trình viên viết tài liệu kỹ thuật nhanh chóng bằng văn bản thô dễ đọc nhưng có thể xuất ra mã HTML chuẩn xác. Tiện ích Markdown Editor của DevForge hỗ trợ đầy đủ đặc tả GitHub Flavored Markdown (GFM - RFC 7763), bao gồm bảng dữ liệu (Tables), danh sách tác vụ (Task Lists), khối mã nguồn tô màu cú pháp (Syntax Highlighted Code Fences) và trích dẫn nâng cao. Hệ thống hiển thị hai khung soạn thảo và xem trước trực tiếp (Live Preview) mượt mà với thống kê từ và ký tự theo thời gian thực.",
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
          "Trong chuẩn Markdown, để ngắt dòng mềm (thẻ <br>) thay vì tạo đoạn văn mới (thẻ <p>), bạn có 2 cách: (1) Thêm 2 dấu cách trắng ở cuối dòng rồi nhấn Enter; hoặc (2) Bật tính năng 'remark-breaks' (được DevForge tích hợp sẵn) cho phép xuống dòng chỉ với một phím Enter đơn giản.",
      },
      {
        question: "Tài liệu Markdown tôi đang viết có được lưu tự động nếu vô tình đóng trình duyệt?",
        answer:
          "Có. DevForge sử dụng cơ chế lưu nháp tức thì vào Local Storage trên trình duyệt của bạn. Khi bạn vô tình tải lại trang hoặc tắt tab, toàn bộ nội dung văn bản bạn đang soạn thảo sẽ được phục hồi nguyên vẹn mà không sợ mất dữ liệu.",
      },
      {
        question: "Tôi có thể xuất nội dung từ trình soạn thảo sang file .md hoặc HTML không?",
        answer:
          "Bạn có thể sao chép trực tiếp văn bản Markdown hoặc mã HTML đã xuất ra chỉ với 1 cú click vào nút Sao chép ở thanh công cụ phía trên.",
      },
    ],
  },

  // 4. Regex Tester & Debugger
  "regex-tester": {
    toolName: "Kiểm tra & Gỡ lỗi biểu thức chính quy (Regex Tester & Debugger)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "Biểu thức chính quy (Regular Expression - Regex) là công cụ cực kỳ mạnh mẽ để tìm kiếm mẫu (pattern matching), trích xuất dữ liệu và xác thực định dạng chuỗi (Validation) trong hầu hết các ngôn ngữ lập trình hiện đại. Tiện ích Regex Tester của DevForge cho phép lập trình viên thử nghiệm các mẫu RegExp theo chuẩn ECMAScript/JavaScript trong thời gian thực, trực quan hóa vị trí match, trích xuất từng nhóm bắt giữ (Capture Groups) và thử nghiệm tính năng thay thế văn bản (Replacement) với các biến tham chiếu ($1, $2) cùng thư viện mẫu thực tế tích hợp sẵn.",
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
          "ReDoS xảy ra khi một biểu thức Regex có độ phức tạp hàm mũ (thường do lồng các lượng từ lặp vô hạn như (a+)+), gặp phải một chuỗi đầu vào gần khớp khiến thuật toán quay lui (backtracking) của regex engine phải thử nghiệm hàng triệu nhánh. Điều này làm nghẽn CPU máy chủ. DevForge chạy regex trực tiếp trong Web Worker trên trình duyệt của bạn nên an toàn và không gây treo giao diện chính.",
      },
      {
        question: "Ý nghĩa của cờ 'm' (multiline) và 's' (dotAll) là gì?",
        answer:
          "Cờ 'm' khiến ký tự neo ^ và $ khớp tại đầu và cuối của mỗi dòng văn bản (dấu ngắt dòng \\n), thay vì chỉ ở đầu và cuối toàn bộ chuỗi. Cờ 's' (dotAll) cho phép dấu chấm (.) khớp với tất cả ký tự bao gồm cả dấu xuống dòng \\n, điều mà dấu chấm mặc định không làm được.",
      },
    ],
  },

  // 5. Text Diff Checker
  "text-diff-checker": {
    toolName: "So sánh văn bản & Tìm khác biệt (Text Diff Checker)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "So sánh hai phiên bản văn bản (Text Diff) là nghiệp vụ cốt lõi trong kiểm soát phiên bản (Version Control - Git), đánh giá mã nguồn (Code Review) và đối soát tài liệu pháp lý. Tiện ích Text Diff Checker của DevForge được xây dựng dựa trên thuật toán Eugene Myers Diff (thuật toán nền tảng của lệnh 'git diff'), cho phép bạn so sánh hai đoạn văn bản hoặc mã nguồn với độ chính xác tuyệt đối. Hỗ trợ hiển thị dạng phân chia hai cột (Split View) hoặc dạng hợp nhất (Unified View), cùng 3 mức độ chi tiết (so sánh theo dòng, theo từ hoặc theo từng ký tự).",
    features: [
      {
        title: "Thuật toán Myers Diff chuẩn xác",
        description:
          "Tìm kiếm tập hợp chỉnh sửa ngắn nhất (Shortest Edit Script), phát hiện tối ưu các đoạn thêm mới (ins), xóa bỏ (del) và thay đổi nội dung.",
      },
      {
        title: "3 Mức độ chi tiết (Granularity)",
        description:
          "Tùy chọn so sánh theo từng dòng (Lines - tối ưu cho code), theo từng từ (Words - tối ưu cho văn bản/bài viết) hoặc từng ký tự (Characters - tìm lỗi chính tả/dấu câu).",
      },
      {
        title: "Bộ lọc thông minh & Xuất Patch",
        description:
          "Bật tắt bỏ qua khoảng trắng (Ignore Whitespace) và phân biệt hoa/thường, hỗ trợ sao chép định dạng Unified Diff chuẩn để áp dụng với lệnh git apply.",
      },
    ],
    cheatsheet: {
      title: "Bảng so sánh các định dạng hiển thị Diff & Ứng dụng thực tế",
      description:
        "Hướng dẫn lựa chọn chế độ hiển thị phù hợp với từng tác vụ phân tích văn bản:",
      headers: ["Chế độ hiển thị", "Đặc điểm nhận diện", "Trường hợp sử dụng tối ưu", "Ưu điểm kỹ thuật"],
      rows: [
        [
          "Split View (Song song 2 cột)",
          "Bản gốc ở cột trái, bản sửa đổi ở cột phải với số dòng đối sánh.",
          "Code Review, đối chiếu văn bản hợp đồng pháp lý, kiểm tra cấu trúc.",
          "Trực quan, dễ so sánh dòng tương ứng mà không bị đứt đoạn mạch đọc.",
        ],
        [
          "Unified View (Gộp chung)",
          "Hiển thị chung trong 1 cột, dòng xóa có dấu (-) đỏ, dòng thêm có dấu (+) xanh.",
          "Kiểm tra nhanh trên màn hình di động, xuất patch file cho Git.",
          "Tiết kiệm diện tích màn hình, tương thích chuẩn patch format của Linux/Git.",
        ],
        [
          "So sánh theo Dòng (Lines)",
          "Đánh dấu thay đổi nếu toàn bộ dòng có sự khác biệt.",
          "Mã nguồn phần mềm (Java, C#, TS, Python), cấu hình YAML, JSON.",
          "Chuẩn hóa theo logic dòng lệnh của các công cụ quản lý mã nguồn Git/SVN.",
        ],
        [
          "So sánh theo Từ/Ký tự (Words/Chars)",
          "Tô màu chính xác chỉ những từ hoặc ký tự bị thay đổi bên trong dòng.",
          "Biên tập tài liệu văn bản, sửa lỗi chính tả, kiểm tra thay đổi chuỗi hash/token.",
          "Chỉ ra chính xác vị trí thay đổi vi mô mà không cần quét lại cả câu dài.",
        ],
      ],
    },
    faqs: [
      {
        question: "Thuật toán Eugene Myers Diff hoạt động như thế nào?",
        answer:
          "Được công bố năm 1986 bởi Eugene W. Myers, thuật toán biến bài toán so sánh hai chuỗi ký tự thành bài toán tìm đường đi ngắn nhất (Shortest Path) trên một lưới đồ thị biên tập (Edit Graph). Mỗi bước di chuyển sang ngang tương ứng với thao tác xóa (delete), di chuyển xuống dưới tương ứng với thao tác chèn (insert), và di chuyển chéo tương ứng với hai phần tử giống nhau. Thuật toán có độ phức tạp thời gian O(ND), tối ưu vượt trội cho các tệp tin có mức độ tương đồng cao.",
      },
      {
        question: "Tùy chọn 'Bỏ qua khoảng trắng' (Ignore Whitespace) có tác dụng gì?",
        answer:
          "Khi một dự án chạy công cụ tự động format code (như Prettier hoặc ESLint), hàng trăm dòng code có thể bị thay đổi khoảng cách thụt lề (indentation 2 spaces vs 4 spaces) mà không thay đổi logic phần mềm. Tính năng 'Bỏ qua khoảng trắng' loại trừ các thay đổi về khoảng trắng/tab, giúp bạn chỉ tập trung vào những thay đổi logic thực sự của code.",
      },
      {
        question: "Đoạn Unified Diff sao chép từ DevForge có áp dụng được vào Git không?",
        answer:
          "Có. Định dạng Unified Diff sao chép từ công cụ tuân thủ chặt chẽ định dạng patch tiêu chuẩn. Bạn có thể lưu đoạn diff vào một tệp tin `changes.patch` và chạy lệnh `git apply changes.patch` trong terminal để áp dụng trực tiếp các thay đổi vào dự án.",
      },
      {
        question: "Dữ liệu hai đoạn văn bản của tôi có được lưu trên máy chủ không?",
        answer:
          "Không. Quá trình tính toán diff được thực thi 100% bằng thư viện JavaScript thuần trong trình duyệt của bạn. Không có bất kỳ dòng chữ nào được gửi lên mạng, đảm bảo an toàn tuyệt đối cho tài liệu nội bộ và mã nguồn thương mại bí mật.",
      },
    ],
  },

  // 6. JWT Decoder & Inspector
  "jwt-decoder": {
    toolName: "Giải mã & Kiểm tra Token JWT (JSON Web Token Inspector)",
    category: "Nhóm Mã hóa (Encoding)",
    overview:
      "JSON Web Token (JWT - chuẩn RFC 7519) là định dạng token mở, gọn nhẹ và khép kín (self-contained) được sử dụng rộng rãi để truyền tải thông tin an toàn giữa các bên dưới dạng đối tượng JSON. JWT thường được sử dụng trong xác thực người dùng (Authentication) và ủy quyền phân quyền (Authorization) trong các hệ thống OAuth 2.0 và OpenID Connect (OIDC). Tiện ích JWT Decoder của DevForge cho phép bạn phân tách tức thì 3 phần của token (Header, Payload, Signature), phân tích trạng thái hết hạn (Expiration), giải thích chi tiết các Registered Claims và hỗ trợ xác thực chữ ký (Signature Verification) bằng khóa bí mật HMAC SHA-256 hoàn toàn an toàn ngay trên trình duyệt.",
    features: [
      {
        title: "Phân tách trực quan 3 thành phần",
        description:
          "Tô màu phân biệt rõ ràng: Header (Màu đỏ/hồng), Payload (Màu tím/xanh), và Chữ ký số Signature (Màu lục/lam).",
      },
      {
        title: "Kiểm tra hạn sử dụng thời gian thực",
        description:
          "Tự động chuyển đổi Unix Timestamp của các claim exp (hết hạn), iat (thời điểm cấp), nbf (chưa có hiệu lực) sang ngày giờ địa phương và hiển thị countdown còn bao lâu thì hết hạn.",
      },
      {
        title: "Xác thực chữ ký cục bộ bằng Web Crypto API",
        description:
          "Hỗ trợ nhập Secret Key để xác thực chữ ký HMAC-SHA256 (HS256) trực tiếp bằng API mật mã học của trình duyệt mà không gửi token ra ngoài internet.",
      },
    ],
    cheatsheet: {
      title: "Cấu trúc giải phẫu JWT & Bảng các Registered Claims tiêu chuẩn",
      description:
        "Chi tiết các thuộc tính chuẩn RFC 7519 thường gặp trong Payload của Token JWT:",
      headers: ["Claim Key", "Tên đầy đủ (RFC 7519)", "Ý nghĩa kỹ thuật", "Ví dụ thực tế"],
      rows: [
        ["iss", "Issuer", "Đơn vị/Server phát hành token", '"https://auth.devforge.dev"'],
        ["sub", "Subject", "Mã định danh duy nhất của người dùng (User ID)", '"usr_9a8b7c6d5e"'],
        ["aud", "Audience", "Đối tượng mà token này hướng tới (API Resource)", '"https://api.devforge.dev/v1"'],
        ["exp", "Expiration Time", "Thời điểm token hết hiệu lực (Unix Timestamp)", "1790850000 (01/10/2026)"],
        ["nbf", "Not Before", "Thời điểm bắt đầu có hiệu lực (Token bị từ chối trước mốc này)", "1790840000"],
        ["iat", "Issued At", "Thời điểm token được sinh ra", "1790840000"],
        ["jti", "JWT ID", "Định danh duy nhất của token, chống tấn công phát lại (Replay Attack)", '"jwt_unique_id_12345"'],
      ],
    },
    faqs: [
      {
        question: "Dán Token JWT vào DevForge có làm lộ dữ liệu mật khẩu hay token không?",
        answer:
          "Tuyệt đối an toàn. Các công cụ giải mã JWT trực tuyến thông thường (như jwt.io) có thể ghi log token của bạn về máy chủ phân tích của họ. Tại DevForge, việc giải mã chỉ đơn thuần là phân tách chuỗi bằng dấu chấm '.' và giải mã Base64URL trong bộ nhớ RAM trình duyệt. Không có bất kỳ dữ liệu nào rời khỏi thiết bị của bạn.",
      },
      {
        question: "Tại sao không bao giờ nên lưu trữ mật khẩu hoặc số thẻ tín dụng trong JWT Payload?",
        answer:
          "JWT chỉ được mã hóa biểu diễn (Base64URL encoded) và ký số chống giả mạo (Signed), chứ KHÔNG hề được mã hóa bí mật (Encrypted - trừ khi dùng JWE). Bất kỳ ai chặn được gói tin hoặc xem qua DevTools đều có thể giải mã đọc toàn bộ nội dung Payload trong 1 giây. Vì vậy, JWT chỉ nên chứa các thông tin định danh công khai (User ID, Role, Permissions).",
      },
      {
        question: "Lỗ hổng 'Algorithm Confusion Attack' (alg: none) là gì?",
        answer:
          "Đây là lỗ hổng nghiêm trọng xảy ra khi backend chấp nhận header `{\"alg\": \"none\"}` từ phía client và bỏ qua bước kiểm tra chữ ký số. Kẻ tấn công có thể sửa đổi payload thành `{\"role\": \"admin\"}` rồi gửi lên máy chủ mà không cần chữ ký. Để phòng chống, hệ thống backend phải luôn kiểm tra và chỉ định rõ thuật toán xác thực (ví dụ: chỉ cho phép HS256 hoặc RS256).",
      },
      {
        question: "Sự khác biệt giữa Access Token và Refresh Token là gì?",
        answer:
          "Access Token (thường là JWT) có thời gian sống rất ngắn (5 đến 15 phút) dùng để xác thực nhanh tại các API Gateway mà không cần truy vấn Database. Refresh Token có thời gian sống dài (nhiều tuần/tháng), được lưu trữ an toàn trong HttpOnly Cookie để yêu cầu máy chủ cấp một Access Token mới khi cái cũ hết hạn.",
      },
    ],
  },

  // 7. JSON to Code Converter
  "json-to-code": {
    toolName: "Chuyển JSON sang Code (JSON to TypeScript, C#, Java, Dart Converter)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Trong quy trình phát triển phần mềm hiện đại, việc viết các lớp mô hình dữ liệu (Data Transfer Objects - DTO, Models, Interfaces) từ các phản hồi API dạng JSON tiêu tốn rất nhiều thời gian và dễ phát sinh lỗi đánh máy sai tên thuộc tính. Tiện ích JSON to Code của DevForge sử dụng bộ máy chuyển đổi kiểu dữ liệu tĩnh mạnh mẽ (quicktype-core engine chạy trực tiếp trên trình duyệt), giúp tự động suy luận kiểu dữ liệu, quan hệ lồng nhau và sinh mã nguồn chuẩn convention cho 4 ngôn ngữ phổ biến nhất: TypeScript, C# (.NET), Java và Dart (Flutter).",
    features: [
      {
        title: "Tự động suy luận kiểu thông minh",
        description:
          "Tự động phát hiện cấu trúc lồng nhau (Nested Objects), mảng đối tượng, kiểu kết hợp (Union Types) và nhận diện các trường có thể null (Optional/Nullable).",
      },
      {
        title: "Chuẩn hóa quy ước đặt tên (Case Conventions)",
        description:
          "Chuyển đổi linh hoạt tên thuộc tính từ snake_case của JSON sang camelCase cho TypeScript/Dart hoặc PascalCase cho C#, tự động gán thuộc tính mapping (JsonPropertyName/JsonProperty).",
      },
      {
        title: "Hỗ trợ các tính năng ngôn ngữ mới nhất",
        description:
          "Hỗ trợ C# 10+ Records, Dart 3 Sound Null-Safety với hàm fromJson/toJson, Java POJO với Jackson Annotations và TypeScript Interfaces hoặc Type Aliases.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối sánh cú pháp & Annotation xuất Code theo từng ngôn ngữ",
      description:
        "Cách engine ánh xạ các thuộc tính JSON sang cú pháp chuẩn thành ngữ của từng ngôn ngữ:",
      headers: ["Ngôn ngữ mục tiêu", "Cấu trúc sinh ra", "Thuộc tính Mapping JSON", "Cơ chế Serialization khuyên dùng"],
      rows: [
        [
          "TypeScript",
          "export interface User { id: number; name?: string; }",
          "Giữ nguyên tên hoặc dùng decorators",
          "JSON.parse(text) as User hoặc Zod Schema",
        ],
        [
          "C# (.NET)",
          "public record User([property: JsonPropertyName(\"id\")] long Id);",
          "[JsonPropertyName(\"id\")] hoặc [JsonProperty(\"id\")]",
          "System.Text.Json.JsonSerializer.Deserialize<User>(json)",
        ],
        [
          "Java (Spring / Android)",
          "public class User { @JsonProperty(\"id\") private Long id; }",
          '@JsonProperty("id") hoặc Lombok @Data',
          "Jackson ObjectMapper hoặc Google Gson",
        ],
        [
          "Dart (Flutter)",
          "class User { final int id; factory User.fromJson(...) }",
          "Map<String, dynamic> mapping",
          "dart:convert jsonDecode() hoặc json_serializable",
        ],
      ],
    },
    faqs: [
      {
        question: "Trong TypeScript, khi nào nên dùng 'interface' và khi nào nên dùng 'type alias'?",
        answer:
          "Cả hai đều định nghĩa cấu trúc dữ liệu tương tự nhau. Tuy nhiên, `interface` được khuyến nghị cho DTOs và Models hướng đối tượng nhờ khả năng mở rộng (extends) và cơ chế Declaration Merging của TypeScript. `type alias` phù hợp hơn khi bạn cần định nghĩa các kiểu Union (A | B), Tuples hoặc Primitive Type Aliases.",
      },
      {
        question: "Tại sao trong C# nên sử dụng 'record' thay vì 'class' cho mô hình DTO?",
        answer:
          "C# Record (giới thiệu từ C# 9) được thiết kế đặc thù cho dữ liệu bất biến (immutable data-centric). Record cung cấp sẵn tính năng so sánh theo giá trị (Value Equality), hàm ToString() in định dạng rõ ràng, và cú pháp khai báo ngắn gọn (Positional Record) với hiệu năng bộ nhớ cao hơn Class truyền thống.",
      },
      {
        question: "Công cụ xử lý thế nào nếu trường JSON lúc là số, lúc là chuỗi (hoặc null)?",
        answer:
          "Bộ máy phân tích của DevForge sẽ tự động suy luận kiểu hợp nhất (Union Type trong TypeScript như `string | number`, hoặc `object` / `dynamic` trong C# và Dart). Nếu một thuộc tính xuất hiện trong một object nhưng vắng mặt trong object khác, nó sẽ được tự động đánh dấu là tùy chọn (Optional `?`).",
      },
      {
        question: "Mã nguồn sinh ra có an toàn để đưa vào dự án Production thương mại không?",
        answer:
          "Có. Mã nguồn sinh ra là mã TypeScript/C#/Java/Dart hoàn toàn trong sạch, không chứa bất kỳ dependency phụ thuộc nào vào DevForge. Toàn bộ bản quyền của mã nguồn được tạo ra thuộc về bạn 100%.",
      },
    ],
  },

  // 8. cURL to Code Converter
  "curl-to-code": {
    toolName: "Chuyển lệnh cURL sang Code (cURL to Fetch, Axios, HttpClient, Dio, Requests)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Lệnh cURL (Client URL) là tiêu chuẩn toàn cầu để mô tả các yêu cầu mạng HTTP trong tài liệu API và là định dạng mặc định khi bạn click 'Copy as cURL' từ tab Network của Chrome/Firefox DevTools hoặc Postman. Tiện ích cURL to Code của DevForge chuyển hóa tức thì câu lệnh cURL phức tạp (chứa headers, authorization token, cookies, query parameters, multipart form-data) thành các đoạn mã gọi API chuẩn thành ngữ cho 6 ngôn ngữ & thư viện phổ biến: JavaScript/TypeScript (Fetch API & Axios), C# (.NET HttpClient), Dart/Flutter (Dio & Http), và Python (Requests).",
    features: [
      {
        title: "Bóc tách cURL thông minh",
        description:
          "Tự động phân tách và làm nổi bật: Phương thức HTTP (GET, POST, PUT, DELETE), URL đích, Query Parameters, Headers và Request Body.",
      },
      {
        title: "Bảo vệ thông tin nhạy cảm (Token Masking)",
        description:
          "Tích hợp toggle ẩn/hiện Bearer Token và API Key, tiện lợi cho việc quay video màn hình, livestream hoặc chia sẻ mã nguồn mà không sợ lộ mật khẩu.",
      },
      {
        title: "Trình chỉnh sửa Query Params trực tiếp",
        description:
          "Cho phép dev bật/tắt hoặc chỉnh sửa nhanh các query parameter trong bảng tóm tắt và cập nhật code tương ứng theo thời gian thực.",
      },
    ],
    cheatsheet: {
      title: "Bảng ánh xạ các cờ lệnh cURL (Flags) sang mã nguồn lập trình",
      description:
        "Quy chuẩn đối chiếu giữa các tùy chọn cURL phổ biến và cách biểu diễn trong code:",
      headers: ["Cờ lệnh cURL", "Tên đầy đủ", "Ý nghĩa chức năng", "Biểu diễn trong Code (Fetch / Axios / Python)"],
      rows: [
        ["-X, --request", "HTTP Method", "Xác định phương thức gọi API", 'method: "POST" / requests.post()'],
        ["-H, --header", "HTTP Header", "Thêm header (Content-Type, Auth...)", 'headers: { "Authorization": "Bearer ..." }'],
        ["-d, --data", "Request Body", "Gửi dữ liệu POST (JSON, urlencoded)", 'body: JSON.stringify(data) / json=data'],
        ["-F, --form", "Multipart Form", "Gửi dữ liệu kèm tệp tin (File Upload)", "FormData() / files={'file': open(...)}"],
        ["-u, --user", "Basic Auth", "Gửi username và password xác thực", 'headers: { "Authorization": "Basic " + btoa(...) }'],
        ["-k, --insecure", "Allow Insecure", "Bỏ qua kiểm tra chứng chỉ SSL/TLS", "rejectUnauthorized: false / verify=False"],
      ],
    },
    faqs: [
      {
        question: "Tại sao lệnh cURL chạy thành công trong Terminal nhưng chuyển sang Fetch trong web lại bị lỗi CORS?",
        answer:
          "cURL là một công cụ chạy ở tầng hệ điều hành (Terminal) nên không bị ràng buộc bởi chính sách Same-Origin Policy (SOP) của trình duyệt. Trái lại, khi mã `fetch()` chạy trong trình duyệt, trình duyệt sẽ gửi một yêu cầu kiểm tra sơ bộ (CORS Preflight OPTIONS request). Nếu máy chủ API không trả về header `Access-Control-Allow-Origin: *`, trình duyệt sẽ chặn phản hồi để bảo vệ người dùng.",
      },
      {
        question: "Làm cách nào để sao chép nhanh lệnh cURL từ trình duyệt Chrome?",
        answer:
          "Nhấn F12 mở Chrome DevTools -> Chuyển sang tab **Network** -> Thực hiện một hành động trên trang web để kích hoạt API -> Click chuột phải vào request API muốn lấy -> Chọn **Copy** -> Chọn **Copy as cURL (bash)**. Sau đó dán trực tiếp vào DevForge để lấy code.",
      },
      {
        question: "Sự khác biệt giữa --data, --data-raw và --data-binary trong cURL là gì?",
        answer:
          "`--data` (hoặc `-d`) gửi dữ liệu và tự động loại bỏ các ký tự xuống dòng. `--data-raw` gửi chuỗi nguyên bản không xử lý ký tự '@' đặc biệt. `--data-binary` giữ nguyên vẹn 100% từng byte dữ liệu bao gồm cả ký tự nhị phân và ngắt dòng, rất quan trọng khi gửi payload JSON nhiều dòng hoặc tệp tin.",
      },
      {
        question: "Tại sao trong C# lại khuyến nghị sử dụng IHttpClientFactory thay vì new HttpClient()?",
        answer:
          "Khởi tạo `new HttpClient()` cho mỗi yêu cầu có thể dẫn đến tình trạng cạn kiệt socket mạng (Socket Exhaustion) dưới tải cao vì socket ở trạng thái TIME_WAIT chưa kịp giải phóng. `IHttpClientFactory` quản lý vòng đời của các `HttpMessageHandler`, tái sử dụng kết nối hiệu quả và ngăn ngừa lỗi cạn kiệt cổng mạng.",
      },
    ],
  },

  // 9. UUID / ULID & Hash Generator
  "uuid-hash-generator": {
    toolName: "Trình tạo UUID / ULID & Tính mã băm (UUID/ULID & Hash Generator)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Khóa chính (Primary Keys), mã định danh duy nhất (Unique Identifiers) và mã băm toàn vẹn (Cryptographic Hashes) là nền tảng cốt lõi trong thiết kế cơ sở dữ liệu, bảo mật mật khẩu và kiểm tra tính toàn vẹn tệp tin. Tiện ích này của DevForge cung cấp bộ công cụ tất cả trong một: sinh hàng loạt UUID v4 (ngẫu nhiên), UUID v7 (sắp xếp theo thời gian tối ưu cho cơ sở dữ liệu B-Tree), ULID (26 ký tự Crockford Base32), cùng bộ tính mã băm tức thì (MD5, SHA-1, SHA-256, SHA-384, SHA-512) cho cả văn bản và tệp tin kéo thả trực tiếp bằng Web Crypto API nguyên bản.",
    features: [
      {
        title: "Hỗ trợ UUID v7 mới nhất (RFC 9562)",
        description:
          "Kết hợp 48 bit timestamp Unix mili-giây với 74 bit ngẫu nhiên, giúp khóa chính có thứ tự thời gian tự nhiên, giảm tới 50% phân mảnh chỉ mục B-Tree trong MySQL và PostgreSQL.",
      },
      {
        title: "Tính mã băm tệp tin 100% Client-Side",
        description:
          "Kéo thả tệp tin bất kỳ để tính checksum SHA-256/MD5 ngay trên trình duyệt mà không cần tải file lên mạng, đảm bảo an toàn tuyệt đối cho file tài liệu mật.",
      },
      {
        title: "Tạo hàng loạt (Bulk Generation lên tới 500 IDs)",
        description:
          "Tùy chọn định dạng linh hoạt: chữ hoa/thường, có/không dấu gạch ngang, bọc ngoặc nhọn `{...}`, hoặc mã hóa Base64 cho định danh.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối sánh chuyên sâu: UUID v4 vs UUID v7 vs ULID vs Hashing",
      description:
        "Cẩm nang lựa chọn kiểu định danh và thuật toán mã băm phù hợp cho kiến trúc hệ thống:",
      headers: ["Định danh / Thuật toán", "Độ dài", "Cơ chế sắp xếp (Sortable)", "Ưu thế kỹ thuật chính", "Ngữ cảnh ứng dụng khuyến nghị"],
      rows: [
        [
          "UUID v4 (RFC 4122)",
          "128 bit (36 ký tự hex)",
          "Không (Hoàn toàn ngẫu nhiên)",
          "Đơn giản, hỗ trợ mặc định trên mọi ngôn ngữ.",
          "Mã token ngẫu nhiên, ID phiên giao dịch tạm thời.",
        ],
        [
          "UUID v7 (RFC 9562)",
          "128 bit (36 ký tự hex)",
          "Có (Sắp xếp theo mili-giây)",
          "Tối ưu B-Tree Index, hạn chế tối đa Page Split.",
          "Primary Key trong PostgreSQL, MySQL, CockroachDB.",
        ],
        [
          "ULID (Crockford Base32)",
          "128 bit (26 ký tự ASCII)",
          "Có (Sắp xếp theo mili-giây)",
          "Ngắn gọn hơn UUID, không có dấu gạch ngang, an toàn URL.",
          "Định danh bài viết, URL công khai, hệ thống phân tán.",
        ],
        [
          "SHA-256 (Web Crypto)",
          "256 bit (64 ký tự hex)",
          "Không áp dụng (Hàm băm)",
          "Bảo mật mật mã học, kháng va chạm tuyệt đối (NIST).",
          "Kiểm tra checksum file, chữ ký số, blockchain hash.",
        ],
        [
          "MD5 (Legacy Checksum)",
          "128 bit (32 ký tự hex)",
          "Không áp dụng (Hàm băm)",
          "Tốc độ tính toán siêu nhanh, nhưng đã bị bẻ khóa.",
          "Chỉ dùng đối soát toàn vẹn file tải về, cấm dùng cho mật khẩu.",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao UUID v7 lại vượt trội hơn UUID v4 khi làm Primary Key trong Cơ sở dữ liệu?",
        answer:
          "UUID v4 hoàn toàn ngẫu nhiên. Khi ghi dữ liệu liên tục vào cơ sở dữ liệu có chỉ mục B-Tree (như InnoDB trong MySQL hay B-Tree trong PostgreSQL), các giá trị ngẫu nhiên sẽ phân tán rải rác trên toàn bộ cây chỉ mục. Điều này gây ra hiện tượng phân mảnh dữ liệu (Index Fragmentation) và chia nhỏ trang (B-Tree Page Split) liên tục, làm giảm tốc độ ghi tới 30-50%. UUID v7 mang tiền tố thời gian (timestamp-first) nên các bản ghi mới luôn được chèn tuần tự vào cuối cây chỉ mục, tối ưu hóa tốc độ ghi và dung lượng bộ nhớ đệm cache.",
      },
      {
        question: "Xác suất xảy ra trùng lặp (Collision) của UUID v4 trong thực tế là bao nhiêu?",
        answer:
          "UUID v4 có 122 bit ngẫu nhiên (tổng cộng 2^122 khả năng, tương đương khoảng 5.3 x 10^36 giá trị). Để có 50% xác suất xảy ra ít nhất một vụ trùng lặp, hệ thống của bạn phải sinh ra khoảng 2.71 tỷ tỷ (2.71 x 10^18) UUID. Nói cách khác, ngay cả khi bạn sinh 1 tỷ UUID mỗi giây liên tục trong 85 năm, xác suất xảy ra 1 va chạm duy nhất vẫn chỉ là một phần tỷ.",
      },
      {
        question: "Tính mã băm tệp tin (File Checksum) dung lượng lớn trên trình duyệt có an toàn và tốn RAM không?",
        answer:
          "DevForge sử dụng API HTML5 FileReader đọc dữ liệu tệp tin dưới dạng mảng byte cục bộ (ArrayBuffer) và truyền thẳng vào Web Crypto API của trình duyệt. Tệp tin không bao giờ được upload lên internet. Quá trình xử lý diễn ra tức thì và giải phóng bộ nhớ ngay sau khi băm xong.",
      },
      {
        question: "Hàm băm (Hash Function) khác thuật toán mã hóa (Encryption) như thế nào?",
        answer:
          "Hàm băm là thuật toán một chiều (One-way Function): bạn có thể dễ dàng chuyển văn bản thành mã băm, nhưng về mặt toán học không thể dịch ngược mã băm về lại văn bản gốc. Mã hóa là thuật toán hai chiều (Two-way Function): dữ liệu được mã hóa bằng khóa bí mật và có thể giải mã nguyên vẹn bằng khóa tương ứng.",
      },
    ],
  },

  // 10. JSON to Validation Schema (Zod / Yup)
  "json-to-zod": {
    toolName: "JSON sang Schema Validation (Zod & Yup)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Viết schema validation bằng tay cho mỗi API response là công việc lặp đi lặp lại, dễ sai và tốn thời gian. Công cụ \"JSON to Validation Schema\" của DevForge tự động phân tích cú pháp JSON, suy luận kiểu dữ liệu chính xác và sinh ra code schema Zod hoặc Yup sẵn sàng sử dụng trong dự án TypeScript của bạn — 100% trong trình duyệt, không upload dữ liệu lên server. Công cụ tích hợp suy luận thông minh (Smart Inference): nếu giá trị chuỗi chứa \"@\" sẽ tự động thêm .email(), URL bắt đầu bằng http/https thêm .url(), chuỗi ISO 8601 thêm .datetime(), và chuỗi UUID v4 thêm .uuid(). Ngoài ra hỗ trợ tùy chọn allOptional để đánh dấu tất cả trường là .optional() và coerce để dùng z.coerce.*.",
    features: [
      {
        title: "Sinh schema Zod & Yup tức thì",
        description:
          "Dán JSON vào, schema Zod và Yup xuất hiện ngay lập tức nhờ debounce 150ms. Hỗ trợ object lồng nhau (nested), mảng và tất cả kiểu dữ liệu JSON nguyên thủy.",
      },
      {
        title: "Smart String Inference",
        description:
          "Tự động phát hiện và bổ sung validator chuyên biệt: .email() cho địa chỉ email, .url() cho URL, .datetime() cho chuỗi ISO 8601, .uuid() cho UUID v4 — giúp bạn không bỏ sót bất kỳ ràng buộc nào.",
      },
      {
        title: "Cấu hình linh hoạt",
        description:
          "Đặt tên schema tùy ý, bật chế độ \"All optional\" để tạo schema cho Partial update (PATCH), hoặc bật \"Coerce types\" để schema tự động chuyển đổi kiểu (ví dụ: z.coerce.number() chấp nhận cả string \"42\").",
      },
      {
        title: "Export TypeScript type tự động",
        description:
          "Schema được sinh kèm theo export type sử dụng z.infer<> (Zod) hoặc yup.InferType<> (Yup), giúp bạn có type-safety ngay mà không cần viết thêm một dòng nào.",
      },
      {
        title: "100% client-side & bảo mật tuyệt đối",
        description:
          "Toàn bộ quá trình phân tích và sinh code diễn ra trong bộ nhớ RAM trình duyệt. Dữ liệu JSON nhạy cảm (token, PII) không bao giờ rời khỏi máy tính của bạn.",
      },
    ],
    cheatsheet: {
      title: "Bảng so sánh Zod vs Yup — Khi nào nên dùng cái nào?",
      description:
        "Cả Zod và Yup đều là thư viện validation schema phổ biến trong hệ sinh thái TypeScript. Dưới đây là hướng dẫn lựa chọn nhanh:",
      headers: ["Tiêu chí", "Zod", "Yup", "Ghi chú"],
      rows: [
        [
          "TypeScript-first",
          "[check] Được thiết kế cho TS",
          "[warn] Hỗ trợ TS nhưng không native",
          "Zod infer type tự động, Yup cần InferType<>",
        ],
        [
          "Bundle size",
          "~14KB (gzip)",
          "~10KB (gzip)",
          "Yup nhẹ hơn chút, cả hai đều nhỏ",
        ],
        [
          "React Hook Form",
          "[check] @hookform/resolvers/zod",
          "[check] @hookform/resolvers/yup",
          "Cả hai đều được hỗ trợ chính thức",
        ],
        [
          "Async validation",
          "[check] z.string().refine(async fn)",
          "[check] yup.string().test(async fn)",
          "Cả hai đều hỗ trợ",
        ],
        [
          "Transform / Coerce",
          "z.coerce.number()",
          "yup.number().transform(Number)",
          "Zod có API coerce gọn hơn",
        ],
        [
          "Nên dùng khi",
          "Dự án TypeScript mới, tRPC, Next.js",
          "Dự án cũ, Formik, đã dùng Yup sẵn",
          "—",
        ],
      ],
    },
    faqs: [
      {
        question: "Công cụ này sinh schema Zod như thế nào cho một mảng (Array)?",
        answer:
          "Công cụ sẽ lấy phần tử đầu tiên của mảng để suy luận kiểu dữ liệu, sau đó sinh ra z.array(<kiểu phần tử>). Ví dụ: [1, 2, 3] → z.array(z.number().int()), còn mảng rỗng [] → z.array(z.unknown()). Đây là hành vi tiêu chuẩn vì JSON không lưu thông tin kiểu.",
      },
      {
        question: "\"Coerce types\" có nghĩa là gì trong Zod?",
        answer:
          "z.coerce.number() sẽ gọi Number() lên giá trị đầu vào trước khi validate. Điều này có nghĩa là \"42\" (string) sẽ được chấp nhận và chuyển thành 42 (number). Rất hữu ích khi xử lý form input hoặc query string từ URL, nơi tất cả giá trị ban đầu đều là string.",
      },
      {
        question: "Schema sinh ra có thể sử dụng trực tiếp trong production không?",
        answer:
          "Schema sinh ra là điểm khởi đầu tốt — tất cả kiểu dữ liệu cơ bản đều chính xác. Tuy nhiên, bạn nên xem xét thêm các ràng buộc cụ thể hơn như .min(), .max(), .regex() cho chuỗi, hoặc thêm .describe() để sinh OpenAPI docs. Hãy dùng nó như boilerplate để tiết kiệm 80% thời gian viết schema.",
      },
      {
        question: "Tại sao string ISO date được suy luận thành z.string().datetime() thay vì z.date()?",
        answer:
          "JSON không có kiểu Date nguyên thủy — tất cả ngày tháng trong JSON đều được serialize thành string (ví dụ: \"2024-01-15T10:30:00.000Z\"). z.string().datetime() validate đúng định dạng ISO 8601 trong khi vẫn giữ giá trị là string, phù hợp với cách JSON truyền dữ liệu qua API. Nếu bạn muốn z.date(), hãy bật tùy chọn \"Coerce types\" để dùng z.coerce.date().",
      },
      {
        question: "Công cụ có xử lý được JSON lồng nhiều tầng (deeply nested) không?",
        answer:
          "Có, thuật toán sinh schema sử dụng đệ quy (recursive) để duyệt toàn bộ cây JSON. Mỗi nested object sẽ được bọc trong z.object({}) riêng biệt với thụt lề đúng chuẩn, cho phép bạn đọc và chỉnh sửa schema dễ dàng.",
      },
    ],
  },

  // 11. shadcn/ui Theme Builder
  "shadcn-theme": {
    toolName: "Trình tạo Theme shadcn/ui (shadcn/ui Theme Builder)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "shadcn/ui định nghĩa toàn bộ bảng màu của một ứng dụng thông qua các biến CSS dạng HSL (ví dụ --background, --primary, --muted) được đọc bởi Tailwind CSS. Việc tự tay cân chỉnh 19 biến màu này cho cả Light và Dark mode, sao cho vừa hài hòa vừa đảm bảo độ tương phản đọc được (WCAG AA), là một công việc tốn thời gian và dễ sai sót. Trình tạo Theme của DevForge giải quyết vấn đề này: bạn chỉ cần chọn một màu chủ đạo (Primary) duy nhất, công cụ sẽ tính toán toán học trên không gian màu HSL (xoay Hue, điều chỉnh Saturation/Lightness) để sinh ra toàn bộ bộ token còn lại — card, popover, secondary, muted, accent, destructive, border, ring — cho cả hai chế độ sáng/tối, đồng thời tự động kiểm tra và hiệu chỉnh độ tương phản chữ/nền để đảm bảo đạt chuẩn accessibility.",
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
  },

  // 12. Framer Motion Spring Visualizer
  "framer-spring": {
    toolName: "Trình xem vật lý Spring (Framer Motion Spring Visualizer)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Hệ thống animation `type: \"spring\"` của framer-motion mô phỏng một lò xo vật lý thực thụ thay vì dùng easing curve cố định (ease-in-out, cubic-bezier...). Ba tham số stiffness (độ cứng), damping (độ giảm chấn) và mass (khối lượng) tương tác với nhau theo phương trình dao động điều hòa tắt dần, khiến việc hình dung trước \"cảm giác chuyển động\" chỉ bằng cách đọc số thuần túy gần như bất khả thi — nhà phát triển thường phải sửa số, lưu file, chờ hot-reload, xem lại trên trình duyệt, lặp đi lặp lại hàng chục lần. Trình xem vật lý Spring của DevForge giải quyết đúng vòng lặp đó: mọi thay đổi trên thanh trượt được áp dụng tức thì lên một khối hộp thử nghiệm thật (dựng bằng chính framer-motion) và một biểu đồ đường cong dao động, đồng thời luôn hiển thị sẵn đoạn mã `<motion.div>` tương ứng để sao chép thẳng vào dự án.",
    features: [
      {
        title: "Mô phỏng vật lý thời gian thực",
        description:
          "Thanh trượt stiffness, damping, mass, velocity cập nhật ngay lập tức cả khối hộp thử nghiệm lẫn đường cong dao động, dựa trên phép tích phân số của phương trình lò xo tắt dần — cùng mô hình vật lý mà framer-motion dùng nội bộ.",
      },
      {
        title: "Ba cách kích hoạt animation",
        description:
          "Có thể nhấn (tap) hoặc di chuột (hover) trực tiếp vào khối hộp, hoặc dùng nút \"Phát / Phát lại\" riêng — mỗi lần kích hoạt đều phát lại animation từ đầu để dễ so sánh các cấu hình khác nhau.",
      },
      {
        title: "Xuất mã React chính xác tức thì",
        description:
          "Khối mã `<motion.div transition={{ type: \"spring\", ... }}>` được sinh ra và tô màu cú pháp theo đúng giá trị hiện tại của các thanh trượt, kèm nút sao chép — dán thẳng vào component React mà không cần chỉnh sửa gì thêm.",
      },
    ],
    cheatsheet: {
      title: "Ý nghĩa các tham số spring của framer-motion",
      description:
        "Bốn tham số điều khiển toàn bộ \"cảm giác\" của chuyển động spring, tương tự như một lò xo vật lý thật ngoài đời:",
      headers: ["Tham số", "Vai trò", "Ảnh hưởng khi tăng giá trị"],
      rows: [
        [
          "stiffness",
          "Độ cứng của lò xo — lực kéo vật thể về vị trí đích",
          "Chuyển động nhanh hơn, dứt khoát hơn, dễ gây nảy (overshoot) nếu damping thấp",
        ],
        [
          "damping",
          "Lực cản/ma sát làm tắt dần dao động",
          "Giảm độ nảy, chuyển động êm và dừng nhanh hơn; quá cao sẽ mất cảm giác lò xo (giống easing thường)",
        ],
        [
          "mass",
          "Khối lượng \"ảo\" của vật thể đang chuyển động",
          "Tăng mass làm chuyển động chậm, nặng nề và dao động lâu tắt hơn dù stiffness/damping không đổi",
        ],
        [
          "velocity",
          "Vận tốc ban đầu khi animation bắt đầu",
          "Giá trị khác 0 khiến vật thể \"xuất phát\" như đã đang chuyển động (hữu ích khi nối tiếp một animation khác)",
        ],
      ],
    },
    faqs: [
      {
        question: "Vì sao cùng một bộ số stiffness/damping/mass nhưng animation lại thấy khác nhau giữa các dự án?",
        answer:
          "Vì thời gian hoàn thành và độ nảy của spring phụ thuộc vào biên độ di chuyển thực tế (ví dụ di chuyển 50px sẽ \"nhanh và dứt khoát\" hơn cảm giác so với di chuyển 500px với cùng một bộ tham số). Công cụ này dùng biên độ cố định (200px) để bạn có một chuẩn tham chiếu nhất quán khi so sánh các cấu hình; khi áp dụng vào dự án thật với biên độ khác, cảm giác có thể cần tinh chỉnh lại đôi chút.",
      },
      {
        question: "Đường cong dao động trong công cụ được tính như thế nào?",
        answer:
          "Bằng tích phân số (numerical integration) phương trình dao động điều hòa tắt dần: gia tốc = (-stiffness × độ lệch - damping × vận tốc) / mass, lặp lại theo từng bước thời gian rất nhỏ (1/120 giây) cho đến khi vật thể ổn định tại vị trí đích. Đây chính là mô hình vật lý nền tảng mà `type: \"spring\"` của framer-motion sử dụng, nên đường cong phản ánh sát với animation thật.",
      },
      {
        question: "Tại sao nên dùng spring thay vì transition duration + easing cố định?",
        answer:
          "Easing cố định (vd. ease-in-out 0.3s) luôn chạy đúng 0.3 giây bất kể vật thể đang ở trạng thái nào, nên khi animation bị ngắt giữa chừng (ví dụ người dùng tương tác lại trước khi animation trước kết thúc) sẽ có cảm giác giật. Spring tính toán dựa trên vận tốc hiện tại, nên có thể mượt mà tiếp nối hoặc đảo chiều animation đang chạy dở — đây là lý do framer-motion khuyến khích dùng spring cho các tương tác người dùng trực tiếp (kéo, thả, vuốt).",
      },
      {
        question: "Giá trị velocity nên để khi nào khác 0?",
        answer:
          "Để mặc định 0 trong hầu hết trường hợp — animation sẽ bắt đầu từ trạng thái đứng yên. Chỉ nên đặt velocity khác 0 khi bạn muốn mô phỏng việc animation này tiếp nối ngay sau một chuyển động khác đang có vận tốc (ví dụ: người dùng vừa kéo-thả (drag) một phần tử rồi thả tay, framer-motion có thể lấy vận tốc kéo thả đó làm velocity ban đầu cho animation \"bay\" tiếp theo).",
      },
    ],
  },

  // 13. CSS to Tailwind Converter
  "css-to-tailwind": {
    toolName: "Chuyển đổi CSS sang Tailwind (CSS to Tailwind Converter)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Khi chuyển một thiết kế hoặc một đoạn CSS thuần có sẵn (từ Figma dev mode, từ một dự án cũ, hay từ một snippet trên mạng) sang một dự án dùng Tailwind CSS, lập trình viên thường phải tự tay tra cứu từng thuộc tính một trong bảng cheatsheet của Tailwind — việc lặp đi lặp lại và dễ nhầm giữa các thang đo spacing, font-size hay border-radius. Công cụ Chuyển đổi CSS sang Tailwind của DevForge tự động hoá bước này: dán vào một khối khai báo CSS (hoặc cả một rule có selector), công cụ sẽ phân tích từng cặp thuộc tính/giá trị và map sang class Tailwind tương ứng theo đúng thang đo mặc định (spacing, typography, border-radius...), đồng thời dùng cú pháp arbitrary value/property (`[property:value]`) làm phương án dự phòng cho bất kỳ thuộc tính hoặc giá trị nào không khớp thang đo chuẩn — đảm bảo không có khai báo CSS nào bị bỏ sót trong kết quả.",
    features: [
      {
        title: "Map đúng thang đo mặc định của Tailwind",
        description:
          "Các giá trị px/rem phổ biến cho spacing (margin, padding, gap), font-size và border-radius được quy đổi chính xác về token số của Tailwind (vd. 16px → 4, 8px → 2) thay vì đoán mò, dựa trên bảng thang đo gốc 1 unit = 0.25rem.",
      },
      {
        title: "Không bỏ sót thuộc tính nhờ arbitrary value",
        description:
          "Bất kỳ thuộc tính hoặc giá trị nào chưa có mapping chuẩn (màu HEX tuỳ ý, box-shadow phức tạp, thuộc tính hiếm gặp) đều được chuyển sang cú pháp arbitrary value/property hợp lệ của Tailwind (`text-[#1a1a1a]`, `[mask-type:alpha]`) kèm cảnh báo rõ ràng, thay vì âm thầm bỏ qua.",
      },
      {
        title: "3 định dạng xuất: chuỗi class, HTML, JSX",
        description:
          "Kết quả có thể xem dưới dạng chuỗi class thuần để gắn vào bất kỳ framework nào, hoặc bọc sẵn trong thẻ `<div class=\"...\">` (HTML) / `<div className=\"...\">` (JSX) để dán thẳng vào component.",
      },
    ],
    cheatsheet: {
      title: "Các nhóm thuộc tính CSS được hỗ trợ",
      description:
        "Công cụ hỗ trợ ánh xạ trực tiếp cho các nhóm thuộc tính phổ biến nhất khi dựng giao diện; các thuộc tính ngoài danh sách vẫn được xuất ra qua cú pháp arbitrary property:",
      headers: ["Nhóm", "Thuộc tính CSS tiêu biểu", "Ví dụ chuyển đổi"],
      rows: [
        [
          "Layout",
          "display, flex-direction, align-items, justify-content, gap, position, overflow, z-index",
          "display: flex; align-items: center; → flex items-center",
        ],
        [
          "Spacing",
          "margin, padding (shorthand & từng cạnh), width, height",
          "padding: 16px 24px; → py-4 px-6",
        ],
        [
          "Typography",
          "font-size, font-weight, color, text-align, line-height, text-transform",
          "font-size: 14px; font-weight: 600; → text-sm font-semibold",
        ],
        [
          "Border & Background",
          "border (shorthand), border-radius, border-color, background-color",
          "border-radius: 8px; → rounded-lg",
        ],
        [
          "Khác",
          "opacity, box-shadow, grid-template-columns, cursor",
          "grid-template-columns: repeat(3, 1fr); → grid-cols-3",
        ],
      ],
    },
    faqs: [
      {
        question: "Công cụ xử lý màu HEX/RGB tuỳ ý như thế nào, vì Tailwind có bảng màu riêng?",
        answer:
          "Vì một mã màu HEX bất kỳ (ví dụ #3b82f6) không chắc trùng khớp hoàn toàn với một sắc độ cụ thể trong bảng màu mặc định của Tailwind, công cụ không đoán ra sắc độ gần đúng (việc này dễ gây sai lệch màu thực tế so với thiết kế gốc). Thay vào đó, công cụ dùng cú pháp arbitrary value chính xác tuyệt đối: `text-[#3b82f6]` hoặc `bg-[#3b82f6]`, giữ nguyên 100% giá trị màu gốc.",
      },
      {
        question: "Thuộc tính margin/padding dạng shorthand (4 giá trị) được xử lý ra sao?",
        answer:
          "Công cụ phân tích đúng theo quy tắc CSS: 1 giá trị áp dụng cho cả 4 cạnh (→ p-4), 2 giá trị là trên-dưới/trái-phải (→ py-* px-*), còn 4 giá trị (trên, phải, dưới, trái) sẽ được tách thành 4 class riêng (pt-, pr-, pb-, pl-) vì Tailwind không có class gộp cho trường hợp 4 cạnh khác nhau.",
      },
      {
        question: "Vì sao có một số class xuất ra trông lạ, dạng `[property:value]`?",
        answer:
          "Đó là cú pháp \"arbitrary property\" chính thức của Tailwind (hỗ trợ từ v3.1 trở lên), dùng khi thuộc tính CSS đó hoàn toàn không có class Tailwind tương ứng (ví dụ các thuộc tính hiếm hoặc giá trị không khớp thang đo). Thay vì bỏ qua khai báo đó, công cụ xuất nó ra dưới dạng hợp lệ về mặt cú pháp để bạn không mất dữ liệu gốc, kèm cảnh báo để bạn biết đây là trường hợp cần xem lại thủ công.",
      },
      {
        question: "Công cụ có hỗ trợ dán cả một CSS rule có selector (vd. `.card { ... }`) không?",
        answer:
          "Có. Nếu phát hiện dấu { và }, công cụ sẽ tự động chỉ lấy phần khai báo bên trong cặp ngoặc đầu tiên để phân tích, bỏ qua phần selector — nên bạn có thể dán nguyên một CSS rule sao chép từ DevTools trình duyệt mà không cần tự tay xoá selector trước.",
      },
    ],
  },

  // 14. Cron Expression Visualizer
  "cron-visualizer": {
    toolName: "Trình mô phỏng lịch Cron (Cron Expression Visualizer)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Biểu thức Cron (5 trường: phút, giờ, ngày-trong-tháng, tháng, thứ-trong-tuần) là cú pháp lập lịch chuẩn trên mọi hệ thống Unix/Linux, crontab, GitHub Actions hay các job scheduler phổ biến, nhưng lại cực kỳ khó đọc trực quan — `0 22 * * 1-5` không nói lên điều gì nếu không tra cứu. Vấn đề còn nghiêm trọng hơn ở khía cạnh múi giờ: hầu hết server production chạy crontab theo giờ UTC bất kể lập trình viên đang ở múi giờ nào, dẫn đến tình huống kinh điển \"tưởng job chạy lúc 10 giờ tối giờ của mình, hoá ra nó chạy lúc 10 giờ tối UTC — tức 5 giờ sáng hôm sau ở Việt Nam\". Trình mô phỏng lịch Cron của DevForge giải quyết cả hai vấn đề cùng lúc: dịch biểu thức sang câu mô tả tự nhiên bằng tiếng Việt, đồng thời tính sẵn các lần chạy kế tiếp (luôn coi biểu thức là lịch UTC — đúng mặc định server thực tế) và cho phép xem cùng những thời điểm đó quy đổi sang giờ thiết bị, hoặc bất kỳ múi giờ server phổ biến nào khác, qua một dropdown.",
    features: [
      {
        title: "Diễn giải ngôn ngữ tự nhiên song ngữ",
        description:
          "Biểu thức Cron được dịch thành câu mô tả đầy đủ bằng tiếng Việt hoặc tiếng Anh (vd. \"Vào lúc 22:00, Thứ Hai đến Thứ Sáu\"), dựa trên thư viện cronstrue với gói ngôn ngữ tiếng Việt chính thức.",
      },
      {
        title: "Quy đổi sang bất kỳ múi giờ nào để so sánh",
        description:
          "Danh sách lần chạy kế tiếp luôn được TÍNH một lần duy nhất theo giờ UTC (đúng chuẩn server), sau đó dropdown múi giờ (giờ thiết bị, UTC, America/New_York, Europe/London, Asia/Tokyo...) chỉ đổi cách HIỂN THỊ cùng tập thời điểm đó qua Intl.DateTimeFormat — nên bạn luôn thấy đúng một lịch chạy, nhìn dưới nhiều múi giờ khác nhau.",
      },
      {
        title: "Xác thực cú pháp tức thì",
        description:
          "Biểu thức sai cú pháp (sai số trường, giá trị ngoài phạm vi...) được phát hiện ngay bằng cron-parser và hiển thị thông báo lỗi rõ ràng thay vì một kết quả mô tả sai lệch.",
      },
    ],
    cheatsheet: {
      title: "Ký tự đặc biệt & cấu trúc biểu thức Cron",
      description:
        "Mỗi trường trong biểu thức Cron chấp nhận các ký tự đặc biệt sau để biểu diễn tập giá trị — trong đó dấu `/` (bước nhảy) là ký tự lập trình viên hay quên ý nghĩa nhất:",
      headers: ["Ký tự", "Ý nghĩa", "Ví dụ", "Giải thích"],
      rows: [
        ["*", "Mọi giá trị (any)", "* * * * *", "Khớp với mọi giá trị hợp lệ của trường đó — không ràng buộc gì"],
        [",", "Danh sách (list)", "1,15,30 * * * *", "Chạy vào đúng các giá trị được liệt kê: phút thứ 1, 15 và 30"],
        ["-", "Khoảng giá trị (range)", "9-17 * * * *", "Chạy trong khoảng liên tục từ 9 đến 17 (bao gồm cả hai đầu mút)"],
        ["/", "Bước nhảy (step)", "*/15 * * * *", "Chạy lặp lại mỗi 15 đơn vị bắt đầu từ giá trị nhỏ nhất của trường (phút 0, 15, 30, 45) — ký tự dễ quên nhất!"],
        ["?", "Không xác định", "0 0 1 * ?", "Dùng ở trường ngày-trong-tháng hoặc thứ-trong-tuần khi trường còn lại đã được chỉ định cụ thể (phổ biến ở Quartz Scheduler)"],
      ],
      codeSnippet: {
        title: "Thứ tự 5 trường trong một biểu thức Cron chuẩn",
        language: "text",
        code: "┌───────────── phút (0 - 59)\n│ ┌───────────── giờ (0 - 23)\n│ │ ┌───────────── ngày trong tháng (1 - 31)\n│ │ │ ┌───────────── tháng (1 - 12)\n│ │ │ │ ┌───────────── thứ trong tuần (0 - 6, 0 = Chủ Nhật)\n│ │ │ │ │\n* * * * *",
      },
    },
    faqs: [
      {
        question: "Dropdown múi giờ hoạt động như thế nào — nó đổi cách hiển thị hay đổi luôn lịch chạy?",
        answer:
          "Chỉ đổi CÁCH HIỂN THỊ. Biểu thức Cron luôn được cron-parser tính toán đúng một lần duy nhất với giả định chạy theo giờ UTC (đúng mặc định server thực tế) để ra một tập thời điểm tuyệt đối cố định. Dropdown múi giờ sau đó chỉ quyết định tập thời điểm ấy được Intl.DateTimeFormat hiển thị theo đồng hồ treo tường của múi giờ nào — chọn \"Asia/Tokyo\" nghĩa là \"cùng lịch chạy đó, nhưng cho tôi xem nó sẽ hiện trên đồng hồ ở Tokyo là mấy giờ\", không phải \"tính lại lịch chạy như thể server đặt ở Tokyo\".",
      },
      {
        question: "Vì sao danh sách múi giờ mặc định chọn sẵn giờ thiết bị của tôi?",
        answer:
          "Vì đây là câu hỏi hầu hết lập trình viên cần trả lời đầu tiên: \"job chạy theo UTC lúc X giờ thì ở chỗ tôi là mấy giờ?\". Mặc định hiển thị theo giờ thiết bị giúp bạn thấy ngay câu trả lời đó mà không cần thao tác gì thêm, trước khi chuyển sang xem đúng theo UTC (giờ server) hoặc một múi giờ khác để so sánh.",
      },
      {
        question: "Công cụ có hỗ trợ cron 6 trường (có thêm trường giây) không?",
        answer:
          "Có, thư viện cron-parser hỗ trợ cả định dạng 5 trường chuẩn POSIX lẫn định dạng mở rộng 6 trường (thêm trường giây ở đầu, thường thấy ở Quartz Scheduler hoặc một số thư viện lập lịch của Node.js/Java). Công cụ tự nhận diện số trường dựa trên số lượng phần tử bạn nhập.",
      },
      {
        question: "Tại sao kết quả \"lần chạy tiếp theo\" luôn tính từ thời điểm hiện tại?",
        answer:
          "Vì mục đích của công cụ là mô phỏng chính xác những gì một cron scheduler thực tế sẽ làm nếu triển khai biểu thức này ngay bây giờ — cron-parser lấy thời điểm hiện tại của bạn làm mốc neo, rồi tìm 8 thời điểm khớp với biểu thức gần nhất tính từ mốc đó trở về sau.",
      },
    ],
  },

  // 15. SVG to React Component (TSX)
  "svg-to-tsx": {
    toolName: "Chuyển đổi SVG sang React Component (SVG to TSX)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Khi dán trực tiếp một file SVG (xuất từ Figma, Illustrator hoặc tải từ thư viện icon) vào JSX, trình biên dịch sẽ báo lỗi ngay vì SVG dùng cú pháp HTML/XML thuần (`class`, `stroke-width`, `fill-rule`...) trong khi JSX bắt buộc camelCase (`className`, `strokeWidth`, `fillRule`). Việc tự tay đổi từng thuộc tính, bọc component, thêm kiểu dữ liệu props và loại bỏ `xmlns` thừa là thao tác lặp đi lặp lại trong mọi dự án React. Công cụ Chuyển đổi SVG sang React Component của DevForge tự động hoá toàn bộ quy trình này bằng một trình phân tích XML nhẹ tự viết (không phụ thuộc DOMParser hay @svgr/core bản đầy đủ của Node.js), đảm bảo chạy mượt 100% trên trình duyệt: dán mã SVG, chọn các tuỳ chọn (TypeScript, React Native, tên component), nhận ngay component `.tsx` sẵn sàng dùng, có thể sao chép hoặc tải về.",
    features: [
      {
        title: "Chuyển đổi thuộc tính HTML/XML sang JSX chuẩn",
        description:
          "Tự động đổi hơn 70 thuộc tính SVG kinh điển (class → className, stroke-width → strokeWidth, fill-rule → fillRule, xlink:href → xlinkHref hoặc href...) và chuyển `style=\"...\"` dạng chuỗi CSS sang object literal `style={{ ... }}` hợp lệ trong JSX.",
      },
      {
        title: "Xuất component dùng được ngay, có kiểu dữ liệu",
        description:
          "Tick \"TypeScript\" để sinh thêm interface props mở rộng từ SVGProps<SVGSVGElement> (hoặc SvgProps nếu chọn React Native), và phần tử gốc luôn được gắn `{...props}` để component nhận mọi prop tuỳ chỉnh từ nơi gọi (ghi đè width, className, onClick...).",
      },
      {
        title: "Hỗ trợ cả web lẫn React Native",
        description:
          "Tick \"React Native\" để đổi toàn bộ thẻ sang các component tương ứng của react-native-svg (svg→Svg, path→Path, circle→Circle...) và tự sinh đúng câu lệnh import chỉ gồm những thẻ thực sự được dùng trong file SVG đó.",
      },
    ],
    cheatsheet: {
      title: "Bảng quy đổi thuộc tính SVG → JSX thường gặp",
      description:
        "Một số thuộc tính HTML/SVG kinh điển hay gây lỗi \"Unknown DOM property\" nhất khi dán thẳng vào JSX mà chưa đổi tên:",
      headers: ["Thuộc tính SVG", "Tên JSX tương ứng", "Ghi chú"],
      rows: [
        ["class", "className", "Giống hệt quy tắc chuyển đổi của JSX cho thẻ HTML thường"],
        ["stroke-width", "strokeWidth", "Mọi thuộc tính presentation có dấu gạch ngang đều chuyển thành camelCase"],
        ["fill-rule / clip-rule", "fillRule / clipRule", "Thường gặp ở icon dùng kỹ thuật cắt hình (clip path)"],
        ["xlink:href", "xlinkHref (hoặc href nếu xoá xmlns)", "Thuộc tính có namespace — React map thành một từ camelCase duy nhất"],
        ["style=\"fill:red\"", "style={{ fill: \"red\" }}", "Chuỗi CSS inline phải chuyển thành object literal, không giữ dạng chuỗi"],
      ],
    },
    faqs: [
      {
        question: "Vì sao công cụ không dùng DOMParser của trình duyệt để phân tích SVG?",
        answer:
          "Vì DevForge render trước (pre-render) nhiều trang ở phía server khi build để tối ưu SEO, mà DOMParser chỉ tồn tại trong môi trường trình duyệt — gọi nó lúc build sẽ làm quá trình build thất bại. Công cụ tự viết một trình quét chuỗi (regex-based tokenizer) hoạt động giống nhau ở cả server lẫn trình duyệt, vừa an toàn cho build vừa tránh phải tải thêm thư viện XML parser nặng.",
      },
      {
        question: "Vì sao không dùng thẳng @svgr/core — thư viện chuẩn mà nhiều công cụ khác dùng?",
        answer:
          "@svgr/core được thiết kế để chạy trong Node.js (dùng Babel để sinh AST và code), không phải để đóng gói chạy trong trình duyệt — mang nó vào bundle client sẽ kéo theo rất nhiều phụ thuộc không cần thiết, đi ngược lại nguyên tắc 100% client-side nhẹ của DevForge. Một trình phân tích XML tối giản tự viết đủ để xử lý chính xác các file SVG icon thông thường mà không phải đánh đổi kích thước bundle.",
      },
      {
        question: "Tại sao phần tử gốc luôn có thêm `{...props}` dù tôi không có thuộc tính nào tên là props?",
        answer:
          "Đây là quy ước chuẩn khi viết component icon tái sử dụng được: `{...props}` cho phép nơi gọi component truyền thêm (hoặc ghi đè) bất kỳ thuộc tính nào — như `width`, `height`, `className`, `onClick`, `aria-label` — mà không cần bạn phải khai báo thủ công từng prop một. Vì nó được đặt ở cuối danh sách thuộc tính, giá trị truyền vào từ bên ngoài sẽ luôn được ưu tiên hơn giá trị mặc định lấy từ SVG gốc.",
      },
      {
        question: "Chế độ React Native có hoạt động với mọi loại SVG không?",
        answer:
          "Công cụ hỗ trợ ánh xạ sẵn khoảng 25 thẻ SVG phổ biến nhất sang đúng component của react-native-svg (Path, Circle, Rect, G, Defs, LinearGradient...). Với các thẻ hiếm gặp hơn (đặc biệt là nhóm bộ lọc fe* như feGaussianBlur, feColorMatrix — vốn react-native-svg hỗ trợ rất hạn chế), công cụ sẽ viết hoa chữ cái đầu làm phỏng đoán hợp lý, nhưng bạn nên kiểm tra lại tài liệu react-native-svg trước khi dùng cho các SVG phức tạp có hiệu ứng lọc.",
      },
    ],
  },

  // 16. Open Graph & SEO Previewer
  "open-graph-previewer": {
    toolName: "Trình xem trước Open Graph & SEO (Open Graph & SEO Previewer)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "Một trang web được chia sẻ trên Facebook, Twitter hay xuất hiện trên kết quả tìm kiếm Google không hiển thị y hệt giao diện thật của nó — các nền tảng này đọc riêng các thẻ `<meta>` (thẻ Open Graph `og:*`, thẻ Twitter Card, thẻ `description`) để dựng \"thẻ xem trước\" (preview card) của riêng mình. Sai sót phổ biến nhất là viết title/description quá dài (bị cắt cụt giữa chừng), quên khai báo `og:image` đúng kích thước, hoặc không biết chính xác mã Next.js Metadata API cần viết thế nào. Trình xem trước Open Graph & SEO của DevForge giải quyết cả ba vấn đề: nhập metadata một lần, xem ngay mô phỏng chính xác bằng CSS trên cả ba nền tảng, kèm bộ đếm ký tự cảnh báo màu khi vượt giới hạn khuyến nghị, và xuất sẵn cả hai dạng code (HTML `<meta>` tags thuần và object `metadata` của Next.js App Router) để dán thẳng vào dự án.",
    features: [
      {
        title: "Mô phỏng chính xác 3 nền tảng bằng CSS thuần",
        description:
          "Thẻ xem trước Google Search (tiêu đề xanh, breadcrumb domain, mô tả xám), Facebook/LinkedIn (card ảnh lớn og:image) và Twitter (summary_large_image) được dựng bằng Tailwind CSS theo đúng tỷ lệ, màu sắc và kiểu chữ thật của từng nền tảng — không phải ảnh chụp màn hình tĩnh.",
      },
      {
        title: "Bộ đếm ký tự cảnh báo màu theo thời gian thực",
        description:
          "Title và Description được đếm ký tự liên tục với 3 mức màu (xanh lá: an toàn, vàng: gần giới hạn, đỏ: sẽ bị cắt cụt) dựa trên giới hạn hiển thị phổ biến của Google (60 ký tự cho tiêu đề, 160 ký tự cho mô tả).",
      },
      {
        title: "Tự phát hiện ảnh lỗi & xuất 2 định dạng code",
        description:
          "Nếu Image URL không tải được, khung ảnh tự chuyển sang trạng thái skeleton rõ ràng thay vì để trống hoặc vỡ layout. Phần code sinh sẵn gồm 2 tab: thẻ `<meta>` HTML thuần và object `export const metadata: Metadata` chuẩn Next.js App Router.",
      },
    ],
    cheatsheet: {
      title: "Giới hạn ký tự khuyến nghị & vai trò từng thẻ meta",
      description:
        "Vượt quá các giới hạn này không gây lỗi kỹ thuật, nhưng Google/mạng xã hội sẽ cắt cụt nội dung bằng dấu \"...\", làm mất thông tin quan trọng ở cuối câu:",
      headers: ["Thẻ meta", "Vai trò", "Giới hạn khuyến nghị"],
      rows: [
        ["title / og:title", "Tiêu đề hiển thị trên tab trình duyệt, kết quả tìm kiếm, link chia sẻ", "~60 ký tự"],
        ["description / og:description", "Đoạn mô tả ngắn bên dưới tiêu đề", "~155-160 ký tự"],
        ["og:image", "Ảnh đại diện hiển thị trên Facebook, LinkedIn, Twitter", "Khuyến nghị 1200×630px (tỷ lệ 1.91:1)"],
        ["twitter:card", "Kiểu card Twitter — summary_large_image cho ảnh lớn", "Giá trị cố định, không đếm ký tự"],
        ["canonical / og:url", "URL chuẩn của trang, tránh trùng lặp nội dung khi có nhiều URL trỏ cùng 1 trang", "Không giới hạn ký tự"],
      ],
    },
    faqs: [
      {
        question: "Tại sao Google không hiển thị ảnh og:image trong bản xem trước Google Search?",
        answer:
          "Vì kết quả tìm kiếm tự nhiên (organic search result) tiêu chuẩn của Google không hiển thị ảnh trừ khi trang có structured data (schema.org) đặc biệt hoặc được Google Images/Discover thu thập riêng. og:image chủ yếu phục vụ việc chia sẻ trên mạng xã hội (Facebook, Twitter, LinkedIn, Zalo, Messenger...), không ảnh hưởng đến giao diện kết quả tìm kiếm thông thường — đây là lý do công cụ tách riêng tab Google Search không có ảnh.",
      },
      {
        question: "Vì sao cần cả hai bộ code HTML `<meta>` lẫn Next.js Metadata, dùng một trong hai không đủ sao?",
        answer:
          "Chúng phục vụ hai ngữ cảnh khác nhau: bộ thẻ HTML `<meta>` dùng khi bạn cần dán trực tiếp vào `<head>` của một trang tĩnh, CMS, hoặc framework không phải Next.js. Object `metadata` là API riêng của Next.js App Router (từ phiên bản 13+) — Next.js tự động sinh ra các thẻ `<meta>` tương ứng từ object này tại thời điểm build/render, đồng thời hỗ trợ thêm các tính năng như `metadataBase` để tự động ghép URL tương đối. Dùng đúng định dạng theo framework bạn đang chạy sẽ tránh được việc khai báo trùng lặp hoặc xung đột.",
      },
      {
        question: "Vì sao Facebook/LinkedIn đôi khi không cập nhật ảnh preview dù tôi đã đổi og:image?",
        answer:
          "Facebook và LinkedIn cache (lưu đệm) dữ liệu Open Graph của mỗi URL trong một khoảng thời gian để tránh phải tải lại metadata mỗi lần có người chia sẻ link. Sau khi đổi og:image hoặc title/description, bạn cần dùng công cụ debug chính thức của từng nền tảng (Facebook Sharing Debugger, LinkedIn Post Inspector) để buộc họ crawl lại — công cụ xem trước này mô phỏng kết quả DỰA TRÊN metadata bạn nhập, không phản ánh cache thực tế đang tồn tại trên các nền tảng đó.",
      },
      {
        question: "Khung ảnh hiện skeleton dù tôi chắc chắn URL ảnh đúng, vì sao?",
        answer:
          "Nhiều khả năng do CORS hoặc do server lưu trữ ảnh chặn hotlink (không cho phép tải ảnh từ domain khác ngoài domain gốc) — trình duyệt sẽ không hiển thị được ảnh đó trên bất kỳ trang nào khác domain gốc, kể cả khi URL hoàn toàn hợp lệ. Hãy thử mở trực tiếp URL ảnh trong một tab mới để xác nhận; nếu ảnh tải được khi mở trực tiếp nhưng không hiện trong công cụ, đó gần như chắc chắn là do chính sách CORS/hotlink-protection của nơi lưu trữ ảnh.",
      },
    ],
  },

  // 17. Docker Run to Docker Compose
  "docker-to-compose": {
    toolName: "Docker Run sang Docker Compose",
    category: "Nhóm Dữ liệu & DevOps (Data / DevOps)",
    overview:
      "Quản trị hạ tầng container bằng các dòng lệnh 'docker run' thủ công tiềm ẩn nhiều rủi ro: câu lệnh quá dài, khó nhớ, khó chia sẻ giữa các thành viên trong team và không thể đưa vào hệ thống quản lý phiên bản (Git). Công cụ 'Docker Run to Docker Compose' của DevForge phân tích cú pháp câu lệnh CLI và tự động biên dịch thành file 'docker-compose.yml' hoàn chỉnh với chuẩn thụt lề YAML chính xác. Công cụ xử lý thông minh các cờ cấu hình mạng (networks), ổ đĩa (volumes), biến môi trường (environment), giới hạn tài nguyên (memory, cpus) và hỗ trợ ghép nhiều lệnh docker run thành một file Compose đa dịch vụ.",
    features: [
      {
        title: "Xử lý 100% Client-Side",
        description:
          "Toàn bộ logic tokenize và sinh YAML diễn ra trực tiếp trên trình duyệt bằng JavaScript AST parser. Các mật khẩu và thông số nhạy cảm trong cờ -e hoàn toàn không gửi lên server.",
      },
      {
        title: "Tự động phát hiện Named Volumes & Networks",
        description:
          "Phân biệt chính xác giữa thư mục liên kết (bind mount như ./data) và volume đặt tên (named volume) để tự động khai báo khối 'volumes:' và 'networks:' cấp cao nhất.",
      },
      {
        title: "Hỗ trợ Multi-Container Orchestration",
        description:
          "Bạn có thể dán nhiều câu lệnh docker run liên tiếp. Công cụ sẽ tự động tách và gom nhóm thành các service riêng biệt trong cùng một file docker-compose.yml.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối chiếu cờ Docker Run sang Docker Compose",
      description:
        "Bảng quy đổi các tham số dòng lệnh CLI phổ biến sang các directive tương ứng trong file cấu hình docker-compose.yml:",
      headers: ["Cờ Docker Run (CLI)", "Chỉ thị Compose (YAML)", "Mô tả & Ví dụ"],
      rows: [
        [
          "--name [tên]",
          "container_name: [tên]",
          "Đặt tên cố định cho container (ví dụ: container_name: my-db)",
        ],
        [
          "-p / --publish [host]:[cont]",
          "ports: [\"[host]:[cont]\"]",
          "Ánh xạ cổng mạng giữa máy host và container (ví dụ: \"5432:5432\")",
        ],
        [
          "-v / --volume [src]:[dst]",
          "volumes: [\"[src]:[dst]\"]",
          "Gắn kết thư mục bind mount hoặc named volume để lưu trữ dữ liệu bền vững",
        ],
        [
          "-e / --env [KEY=VAL]",
          "environment: { KEY: VAL }",
          "Khai báo biến môi trường dưới dạng Object (key-value) hoặc danh sách mảng",
        ],
        [
          "--env-file [file]",
          "env_file: [ [file] ]",
          "Nạp danh sách biến môi trường từ file .env ngoài",
        ],
        [
          "--network / --net [mạng]",
          "networks: [ [mạng] ]",
          "Chỉ định mạng ảo bridge/overlay nội bộ để các container giao tiếp với nhau",
        ],
        [
          "--restart [chính sách]",
          "restart: [chính sách]",
          "Cấu hình tự khởi động lại: unless-stopped, always, on-failure",
        ],
        [
          "-m / --memory [dung lượng]",
          "deploy.resources.limits.memory",
          "Giới hạn dung lượng RAM tối đa container được phép sử dụng (ví dụ: 512m, 1g)",
        ],
        [
          "--privileged",
          "privileged: true",
          "Cấp quyền root mở rộng và quyền truy cập thiết bị phần cứng của host",
        ],
        [
          "--entrypoint [lệnh]",
          "entrypoint: [lệnh]",
          "Ghi đè tiến trình khởi tạo mặc định của Docker image",
        ],
      ],
    },
    faqs: [
      {
        question: "Cờ -d (detached mode) và --rm được xử lý như thế nào trong docker-compose.yml?",
        answer:
          "Trong Docker Compose, chế độ chạy ngầm (detached mode) được kích hoạt qua cờ dòng lệnh khi khởi chạy: 'docker compose up -d'. Do đó, cờ -d không có và không cần thuộc tính tương ứng trong file YAML. Đối với cờ --rm (tự xóa container khi dừng), Docker Compose quản lý vòng đời container thông qua lệnh 'docker compose down', nên Compose mặc định duy trì trạng thái dịch vụ giữa các lần khởi động.",
      },
      {
        question: "Tại sao cổng mạng (ports) trong docker-compose.yml nên được bọc trong dấu ngoặc kép?",
        answer:
          "Trong chuẩn YAML, các chuỗi chứa dấu hai chấm ':' (đặc biệt là các cổng như 22:22 hoặc 80:80) có thể bị parser diễn giải nhầm thành số cơ số 60 (sexagesimal) hoặc định dạng thời gian. Bọc số cổng trong dấu ngoặc kép (ví dụ: \"8080:80\") đảm bảo parser luôn hiểu đây là chuỗi ký tự, ngăn ngừa lỗi cấu hình cổng mạng âm thầm.",
      },
      {
        question: "Công cụ phân biệt giữa Named Volume và Bind Mount ra sao?",
        answer:
          "Thuật toán kiểm tra phần nguồn (source path) trước dấu hai chấm ':'. Nếu đường dẫn bắt đầu bằng '.', '/', '~' hoặc ký tự ổ đĩa Windows (như C:\\), công cụ nhận diện đó là Bind Mount (thư mục máy chủ). Ngược lại, nếu là một định danh chữ thuần túy (ví dụ: db_data:/var/lib/mysql), công cụ sẽ coi đó là Named Volume do Docker quản lý và tự động tạo khối khai báo 'volumes:' cấp gốc ở cuối file.",
      },
      {
        question: "Tại sao file sinh ra không có dòng 'version: 3.8' ở đầu?",
        answer:
          "Theo tài liệu chính thức của Docker Compose Specification (khuyến nghị từ năm 2020 trở lại đây), thuộc tính 'version' đã được coi là lỗi thời (deprecated). Docker Compose hiện đại tự động nhận diện tính năng theo phiên bản Docker Engine cài đặt trên máy. Tuy nhiên, nếu bạn triển khai trên hệ thống cũ hoặc Docker Swarm, bạn có thể chọn mục 'v3.8' trên thanh công cụ để bổ sung dòng version.",
      },
      {
        question: "Tôi có thể dán nhiều câu lệnh 'docker run' cùng lúc được không?",
        answer:
          "Hoàn toàn được! Công cụ có khả năng tách nhiều câu lệnh docker run độc lập và ghép chúng vào cùng một file docker-compose.yml dưới các khóa dịch vụ (services) riêng biệt. Bạn có thể nhanh chóng dựng một stack hoàn chỉnh gồm Nginx, Node.js API và PostgreSQL chỉ trong một lần chuyển đổi duy nhất.",
      },
    ],
  },

  // 18. Content Security Policy (CSP) Builder
  "csp-builder": {
    toolName: "Trình tạo Content Security Policy (CSP Builder)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "Content Security Policy (CSP) là lớp phòng thủ bảo mật HTTP tiêu chuẩn hàng đầu, cho phép chủ website quy định chính xác những tài nguyên nào (JavaScript, CSS, hình ảnh, iframe, kết nối API) được phép tải và thực thi trên trình duyệt của người dùng. Thiếu vắng CSP hoặc cấu hình sai cú pháp khiến website dễ bị tấn công Cross-Site Scripting (XSS), chèn mã độc lén lút, và Clickjacking. Đặc biệt với các website đăng ký hoặc đang phân phối Google AdSense, việc áp dụng CSP chuẩn xác giúp bảo vệ trang web khỏi các tiện ích mở rộng chèn quảng cáo lậu (ad injection), ngăn chặn click fraud và đáp ứng tiêu chuẩn an toàn kỹ thuật của Google. Công cụ 'CSP Builder' của DevForge cung cấp giao diện trực quan, kiểm tra cú pháp và sinh code sẵn sàng cho Next.js (headers/middleware), Nginx và thẻ HTML <meta>.",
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
  },

  // 19. C# EF Core Entity to PostgreSQL DDL
  "ef-core-to-sql": {
    toolName: "Chuyển C# EF Core Entity sang PostgreSQL DDL (EF Core to PostgreSQL)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Entity Framework Core (EF Core) là ORM hàng đầu trong hệ sinh thái .NET hiện đại. Khi phát triển ứng dụng Microservices hoặc thiết kế kiến trúc Database-First với PostgreSQL (thông qua provider Npgsql.EntityFrameworkCore.PostgreSQL), việc tạo thủ công các tệp Migration hoặc chạy `dotnet ef migrations script` thường tốn nhiều thời gian và yêu cầu toàn bộ project .NET phải compile thành công cùng chuỗi kết nối database. Công cụ C# EF Core to PostgreSQL DDL của DevForge cho phép lập trình viên dán trực tiếp mã nguồn các lớp C# POCO Entity có chứa các Data Annotations phổ biến và tức thì chuyển đổi thành các câu lệnh SQL DDL `CREATE TABLE`, `CREATE INDEX`, `FOREIGN KEY` chuẩn mực của PostgreSQL. Mọi tác vụ phân tích cú pháp AST và Regex diễn ra 100% tại bộ nhớ RAM trình duyệt mà không gửi bất kỳ dòng mã nào lên máy chủ bên ngoài.",
    features: [
      {
        title: "Ánh xạ kiểu dữ liệu C# sang PostgreSQL chuẩn",
        description:
          "Hỗ trợ trọn vẹn kiểu số nguyên (int, long, short), số thực chính xác cao (decimal numeric), chuỗi (TEXT, VARCHAR), ngày giờ (DateTime, DateTimeOffset với TIMESTAMPTZ), UUID, mảng native (text[], int[]) và kiểu JSONB.",
      },
      {
        title: "Phân tích cú pháp Data Annotations & Conventions",
        description:
          "Tự động nhận diện thuộc tính [Table], [Key], [Required], [MaxLength], [StringLength], [Column], [Precision], [Index], [ForeignKey], [Comment] và [NotMapped]. Nhận biết thuộc tính Navigation (ICollection, List, virtual) để loại bỏ khỏi danh sách cột.",
      },
      {
        title: "Tự động hóa chuẩn quy ước PostgreSQL (snake_case)",
        description:
          "Chuyển đổi quy ước đặt tên PascalCase của C# sang snake_case chuẩn PostgreSQL, hỗ trợ sinh cú pháp IDENTITY (SQL:2003) hoặc SERIAL, tự động gán giá trị mặc định CURRENT_TIMESTAMP và gen_random_uuid().",
      },
    ],
    cheatsheet: {
      title: "Bảng đối chiếu kiểu dữ liệu C# EF Core và PostgreSQL DDL",
      description:
        "Quy tắc chuyển đổi kiểu dữ liệu và thuộc tính Data Annotation phổ biến từ C# sang PostgreSQL:",
      headers: ["C# POCO / Data Annotation", "Kiểu & Thuộc tính PostgreSQL", "Quy tắc & Hành vi xử lý"],
      rows: [
        [
          "string (mặc định)",
          "TEXT",
          "[check] PostgreSQL xử lý TEXT tối ưu như VARCHAR mà không giới hạn độ dài cố định.",
        ],
        [
          "[MaxLength(N)] / [StringLength(N)]",
          "VARCHAR(N)",
          "[check] Giới hạn số ký tự tối đa N cho các trường dữ liệu ngắn như mã code, slug, số điện thoại.",
        ],
        [
          "[Key] int Id",
          "INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY",
          "[check] Chuẩn SQL:2003 hiện đại của PostgreSQL 10+ thay thế dần cho chuỗi SERIAL cổ điển.",
        ],
        [
          "Guid Id = Guid.NewGuid()",
          "UUID PRIMARY KEY DEFAULT gen_random_uuid()",
          "[check] Khóa chính định danh duy nhất toàn cầu, tự động sinh khóa ngẫu nhiên trên database engine.",
        ],
        [
          "decimal Price / [Precision(18, 2)]",
          "NUMERIC(18, 2)",
          "[check] Độ chính xác tuyệt đối cho dữ liệu tài chính kế toán, triệt tiêu sai số làm tròn số học.",
        ],
        [
          "DateTime / DateTimeOffset",
          "TIMESTAMPTZ",
          "[check] TIMESTAMP WITH TIME ZONE lưu trữ thời điểm chuẩn UTC, bảo đảm không sai lệch múi giờ.",
        ],
        [
          "[Column(TypeName = 'jsonb')]",
          "JSONB",
          "[check] Định dạng tài liệu JSON nhị phân hỗ trợ lập chỉ mục GIN và truy vấn trường lồng nhau siêu tốc.",
        ],
        [
          "string[] Tags / int[] Codes",
          "TEXT[] / INTEGER[]",
          "[check] Kiểu mảng nguyên bản của PostgreSQL giúp đơn giản hóa bảng phụ khi lưu danh sách tag.",
        ],
        [
          "[ForeignKey('Parent')] int ParentId",
          "CONSTRAINT fk_... FOREIGN KEY REFERENCES ...",
          "[check] Thiết lập ràng buộc toàn vẹn khóa ngoại kèm tùy chọn ON DELETE CASCADE/RESTRICT.",
        ],
        [
          "[NotMapped] / ICollection<T>",
          "(Bị bỏ qua)",
          "[warn] Thuộc tính getter tính toán hoặc quan hệ điều hướng navigation được tự động lọc bỏ.",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao nên chuyển tên cột từ PascalCase sang snake_case trong PostgreSQL?",
        answer:
          "Trong PostgreSQL, tất cả tên bảng và tên cột không đặt trong dấu ngoặc kép đều được coi là chữ thường (lowercase). Nếu bạn giữ nguyên PascalCase (ví dụ: 'CreatedAt') mà không có ngoặc kép, PostgreSQL sẽ tự động chuyển thành 'createdat', khiến việc đọc mã SQL trở nên rất khó khăn. Nếu đặt ngoặc kép '\"CreatedAt\"', bạn sẽ buộc phải gõ chính xác cả dấu ngoặc kép lẫn chữ hoa chữ thường trong mọi câu truy vấn sau này. Do đó, chuyển đổi sang 'snake_case' (ví dụ: 'created_at') là quy chuẩn vàng và được cộng đồng PostgreSQL khuyến nghị sử dụng rộng rãi.",
      },
      {
        question: "Sự khác biệt giữa GENERATED BY DEFAULT AS IDENTITY và SERIAL trong PostgreSQL là gì?",
        answer:
          "SERIAL là cú pháp đặc thù có từ các phiên bản PostgreSQL cũ. Về bản chất, nó tự động tạo một SEQUENCE ẩn ở chế độ nền rồi gán DEFAULT nextval('sequence_name') vào cột. Ngược lại, 'GENERATED ALWAYS / BY DEFAULT AS IDENTITY' là chuẩn SQL quốc tế (SQL:2003) được PostgreSQL hỗ trợ từ phiên bản 10 trở lên. Cú pháp IDENTITY an toàn hơn, tuân thủ tiêu chuẩn ISO, tích hợp quản lý quyền chặt chẽ hơn và tránh được nhiều lỗi khi sao lưu phục hồi (pg_dump) so với SERIAL.",
      },
      {
        question: "Làm thế nào để công cụ phân biệt giữa một cột thông thường và một Navigation Property?",
        answer:
          "Công cụ áp dụng quy tắc phân tích của EF Core: Các kiểu dữ liệu cơ bản (primitive/scalar types như int, string, decimal, DateTime, Guid, bool, enum...) hoặc các thuộc tính có kèm annotation [Column] sẽ được coi là cột của bảng. Ngược lại, các thuộc tính thuộc kiểu tập hợp (ICollection<T>, List<T>, IEnumerable<T>) hoặc kiểu lớp thực thể tham chiếu tùy chỉnh (custom class mà không có kiểu SQL rõ ràng) được nhận diện là Navigation Property và được loại bỏ khỏi câu lệnh CREATE TABLE để tránh lỗi cú pháp SQL.",
      },
      {
        question: "Tôi có thể chuyển đổi cùng lúc nhiều Entity có liên kết khóa ngoại với nhau không?",
        answer:
          "Hoàn toàn được. Bộ parser hỗ trợ đọc nhiều class C# cùng lúc trong một file. Nếu bạn khai báo cả hai lớp như 'Order' và 'OrderItem' kèm theo annotation [ForeignKey], công cụ sẽ tuần tự sinh ra toàn bộ các câu lệnh CREATE TABLE, thiết lập khóa ngoại liên kết giữa các bảng và tạo các chỉ mục UNIQUE/COMPOSITE tương ứng.",
      },
      {
        question: "Mã C# của tôi có bị gửi lên máy chủ khi thực hiện chuyển đổi không?",
        answer:
          "Tuyệt đối không. Toàn bộ quá trình quét cú pháp, phân tích Data Annotations và sinh câu lệnh SQL DDL đều được lập trình bằng TypeScript thuần và thực thi 100% trong môi trường trình duyệt client của bạn. Mã nguồn thực thể, cấu trúc bảng và thông tin nghiệp vụ của dự án không bao giờ rời khỏi thiết bị cá nhân.",
      },
    ],
  },

  // 20. Local Text Embeddings & Cosine Similarity (AI)
  "embeddings-similarity": {
    toolName: "Trích xuất Text Embeddings & Đo tương đồng Cosine Similarity (Client-Side AI)",
    category: "Nhóm Trí tuệ nhân tạo (AI)",
    overview:
      "Trong kỷ nguyên của Trí tuệ nhân tạo và Mô hình ngôn ngữ lớn (LLM), Vector Embeddings là nền tảng cốt lõi cho mọi hệ thống Semantic Search (Tìm kiếm ngữ nghĩa), RAG (Retrieval-Augmented Generation) và phát hiện nội dung tương đồng. Thay vì so khớp chuỗi ký tự thô ráp (như thuật toán Levenshtein hay Regex), Embeddings ánh xạ câu văn thành một điểm tọa độ trong không gian vector đa chiều (384 chiều với mô hình all-MiniLM-L6-v2), nơi các khái niệm gần nghĩa sẽ nằm sát cạnh nhau. Tiện ích Local Text Embeddings của DevForge sử dụng thư viện Transformers.js và ONNX Runtime Web để chạy mạng nơ-ron Transformer trực tiếp trong trình duyệt thông qua WebAssembly và Web Worker. Người dùng có thể đối sánh hai đoạn văn bản bất kỳ, tính toán góc Cosine Similarity chuẩn xác và xem mảng vector nhị phân mà không cần gọi API OpenAI, không tốn chi phí token và bảo mật dữ liệu riêng tư 100%.",
    features: [
      {
        title: "Mô hình Transformer all-MiniLM-L6-v2 100% Client-Side",
        description:
          "Chạy mô hình học sâu hàng đầu của Hugging Face/Sentence Transformers trực tiếp qua WebAssembly (ONNX Runtime Web), không gửi bất kỳ ký tự nào lên máy chủ bên ngoài.",
      },
      {
        title: "Tách luồng Web Worker tối ưu hiệu năng",
        description:
          "Quá trình tải trọng số mô hình (~22MB chỉ nạp một lần duy nhất vào bộ nhớ cache) và tính toán ma trận vector được thực thi ngầm trên Web Worker, giữ cho giao diện React luôn mượt mà 60 FPS.",
      },
      {
        title: "Trực quan hóa Cosine Similarity & Vector Inspector",
        description:
          "Hiển thị điểm số tương đồng trực quan với thước đo phần trăm, phân cấp độ tin cậy ngữ nghĩa, cho phép mở rộng xem chi tiết và sao chép toàn bộ mảng 384 số thực đã chuẩn hóa L2.",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu thang điểm Cosine Similarity và ứng dụng thực tiễn",
      description:
        "Ý nghĩa của điểm số tương đồng Cosine (cos θ) trong không gian vector embedding:",
      headers: ["Thang điểm Cosine", "Độ tương đồng", "Bản chất ngữ nghĩa", "Ứng dụng trong AI / Search"],
      rows: [
        [
          "0.80 – 1.00",
          "Rất cao (High)",
          "[check] Cùng thể hiện một ý tưởng cốt lõi, chỉ khác biệt về từ vựng đồng nghĩa hoặc ngữ pháp.",
          "Deduplication (lọc trùng lặp bài viết), khớp câu hỏi thường gặp FAQ chính xác tuyệt đối.",
        ],
        [
          "0.60 – 0.79",
          "Khá cao (Moderate)",
          "[check] Chung miền tri thức, chia sẻ nhiều khái niệm liên đới (ví dụ: câu hỏi và câu trả lời tương ứng).",
          "RAG Context Retrieval (trích xuất ngữ cảnh đưa vào Prompt LLM), tìm kiếm ngữ nghĩa.",
        ],
        [
          "0.35 – 0.59",
          "Thấp (Low)",
          "[check] Thuộc hai chủ đề khác biệt nhưng có thể chia sẻ một số từ khóa phụ hoặc phạm trù rộng.",
          "Gợi ý nội dung đọc thêm liên quan xa, phân cụm văn bản cấp vĩ mô.",
        ],
        [
          "0.00 – 0.34",
          "Không liên quan (Unrelated)",
          "[check] Hai văn bản thuộc hai ngữ cảnh hoàn toàn tách biệt, phương hướng vector gần như vuông góc.",
          "Loại bỏ triệt để khỏi kết quả tìm kiếm để tránh sinh ảo giác (hallucination).",
        ],
        [
          "< 0.00",
          "Ngược hướng (Negative)",
          "[check] Vector trỏ về hai hướng đối nghịch nhau trong không gian đa chiều.",
          "Nhận diện đối lập ngữ nghĩa sâu sắc hoặc phân cực cảm xúc (contrastive learning).",
        ],
      ],
    },
    faqs: [
      {
        question: "Vector Embeddings là gì và tại sao mô hình lại sử dụng 384 chiều?",
        answer:
          "Vector Embedding là biểu diễn toán học của văn bản dưới dạng một mảng các số thực (ví dụ: [-0.0421, 0.0812, ...]). Mô hình 'all-MiniLM-L6-v2' nén ngữ nghĩa của câu văn vào 384 chiều không gian (dimensions). Con số 384 là tỉ lệ vàng giữa độ chính xác nhận thức ngữ nghĩa và kích thước mô hình siêu nhẹ (~22MB), cho phép chạy cực nhanh trên mọi thiết bị cá nhân mà vẫn đạt điểm số benchmark tương đương các mô hình máy chủ cồng kềnh hàng gigabyte.",
      },
      {
        question: "Cosine Similarity khác biệt như thế nào so với tìm kiếm từ khóa truyền thống?",
        answer:
          "Tìm kiếm từ khóa truyền thống (như SQL LIKE, Regex hay Elasticsearch BM25) chỉ đếm số lần xuất hiện của các ký tự giống nhau. Nếu bạn tìm 'xe hơi' mà tài liệu viết là 'ô tô', tìm kiếm truyền thống sẽ thất bại. Ngược lại, Cosine Similarity đo góc giữa hai vector ngữ nghĩa: 'xe hơi' và 'ô tô' có vector chỉ về cùng một hướng, do đó đạt độ tương đồng trên 90% dù không chung một ký tự nào.",
      },
      {
        question: "Trình duyệt lưu trữ file mô hình AI ở đâu và có phải tải lại mỗi lần dùng không?",
        answer:
          "Transformers.js sử dụng cơ chế Browser Cache API (hoặc IndexedDB) của trình duyệt. Lần đầu tiên bạn chạy công cụ, trình duyệt sẽ tải tệp trọng số mô hình ONNX (~22MB) và lưu vĩnh viễn vào bộ nhớ đệm cục bộ. Ở các lần sử dụng tiếp theo, mô hình được nạp tức thì từ ổ cứng trong vòng vài chục mili-giây mà không tiêu tốn thêm bất kỳ dung lượng mạng internet nào.",
      },
      {
        question: "Tại sao công cụ bắt buộc phải chạy tính toán bên trong Web Worker?",
        answer:
          "Quá trình trích xuất embedding bao gồm việc chia từ (tokenization) và hàng triệu phép nhân ma trận trọng số nơ-ron (Matrix Multiplication). Nếu chạy các tác vụ nặng này trực tiếp trên luồng chính (Main Thread) của React, trình duyệt sẽ bị đơ cứng, giật lag giao diện và nút bấm không thể phản hồi. Bằng việc chuyển toàn bộ pipeline sang Web Worker độc lập, giao diện của bạn luôn duy trì độ mượt 60 FPS hoàn hảo.",
      },
      {
        question: "Dữ liệu văn bản của tôi có bị thu thập hoặc huấn luyện AI không?",
        answer:
          "Tuyệt đối không. Mô hình AI 'all-MiniLM-L6-v2' đã được huấn luyện sẵn (Pre-trained) và chỉ thực hiện nhiệm vụ suy luận (Inference) thuần túy bên trong môi trường WebAssembly của trình duyệt. Không có dữ liệu nào được gửi về máy chủ DevForge hay bất kỳ bên thứ ba nào như OpenAI hay Google.",
      },
    ],
  },

  // 21. AI Tokenizer & Cost Calculator
  "ai-tokenizer": {
    toolName: "Đếm Token AI & Tính toán Chi phí API (AI Tokenizer & Cost Calculator)",
    category: "Nhóm Trí tuệ nhân tạo (AI)",
    overview:
      "Khi làm việc với các Mô hình ngôn ngữ lớn (LLM) như OpenAI GPT-4o, Anthropic Claude 3.5 hay Google Gemini 1.5, việc hiểu rõ cách thức phân tách câu chữ thành Token (Tokenization) và dự trù ngân sách API là yếu tố sống còn cho mọi kiến trúc ứng dụng AI. Thuật toán Byte-Pair Encoding (BPE) không chia từ theo dấu cách đơn thuần mà chia nhỏ văn bản thành các đoạn chuỗi nhị phân tối ưu. Tiện ích AI Tokenizer của DevForge cung cấp bộ đếm token chuẩn xác 100% Client-Side sử dụng thư viện `js-tiktoken`, hỗ trợ đầy đủ bộ từ vựng 200,000 token mới nhất (`o200k_base` của GPT-4o/o1/o3-mini) và bộ mã hóa 100,000 token kinh điển (`cl100k_base` của GPT-4/Claude/Gemini). Người dùng có thể trực quan hóa từng token riêng biệt với dải màu pastel bắt mắt, theo dõi tỉ lệ ký tự trên token và tra cứu bảng giá so sánh chi phí đa mô hình theo thời gian thực.",
    features: [
      {
        title: "Bộ mã hóa BPE o200k_base & cl100k_base chuẩn xác",
        description:
          "Sử dụng thuật toán Tiktoken nguyên bản chạy trực tiếp trên trình duyệt, đảm bảo số lượng token trả về trùng khớp tuyệt đối 100% với OpenAI API.",
      },
      {
        title: "Trực quan hóa Tokens với dải màu Pastel luân phiên",
        description:
          "Từng token được phân biệt rõ ràng bằng màu sắc riêng biệt, cho phép rê chuột để tra cứu Token ID, mã Hex, độ dài byte và sao chép ID chỉ với 1 cú nhấp chuột.",
      },
      {
        title: "Bảng tính chi phí đa mô hình (Multi-Model Cost Comparison)",
        description:
          "Tự động tính toán chi phí Input, Output và chi phí cho 1,000 lượt gọi API trên các mô hình hàng đầu hiện nay: GPT-4o, GPT-4o mini, Claude 3.5 Sonnet, Claude 3.5 Haiku, Gemini 1.5 Flash và DeepSeek V3.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối chiếu giá API và bộ mã hóa của các mô hình AI phổ biến",
      description:
        "Thông số kỹ thuật và mức giá tham chiếu tiêu chuẩn (tính trên 1 triệu tokens):",
      headers: ["Mô hình AI", "Bộ mã hóa", "Giá Input / 1M", "Giá Output / 1M", "Context Window"],
      rows: [
        [
          "GPT-4o",
          "o200k_base",
          "$2.50 (Cached: $1.25)",
          "$10.00",
          "128,000 tokens",
        ],
        [
          "GPT-4o mini",
          "o200k_base",
          "$0.15 (Cached: $0.075)",
          "$0.60",
          "128,000 tokens",
        ],
        [
          "o3-mini",
          "o200k_base",
          "$1.10 (Cached: $0.55)",
          "$4.40",
          "200,000 tokens",
        ],
        [
          "Claude 3.5 Sonnet",
          "cl100k_base eq.",
          "$3.00",
          "$15.00",
          "200,000 tokens",
        ],
        [
          "Claude 3.5 Haiku",
          "cl100k_base eq.",
          "$0.80",
          "$4.00",
          "200,000 tokens",
        ],
        [
          "Gemini 1.5 Flash",
          "cl100k_base eq.",
          "$0.075",
          "$0.30",
          "1,000,000 tokens",
        ],
        [
          "Gemini 1.5 Pro",
          "cl100k_base eq.",
          "$1.25",
          "$5.00",
          "2,000,000 tokens",
        ],
        [
          "DeepSeek V3",
          "cl100k_base eq.",
          "$0.14 (Cached: $0.014)",
          "$0.28",
          "64,000 tokens",
        ],
      ],
    },
    faqs: [
      {
        question: "Token trong mô hình ngôn ngữ lớn (LLM) là gì và tương đương bao nhiêu ký tự?",
        answer:
          "Token là đơn vị cơ bản mà các mô hình AI đọc và xử lý văn bản. Một token không nhất thiết là một từ nguyên vẹn: nó có thể là một từ ngắn (ví dụ: 'cat'), một phần của từ dài (ví dụ: 'token' và 'ization'), hoặc thậm chí là một ký tự đơn hay dấu cách. Theo quy tắc kinh nghiệm thông thường với tiếng Anh, 1 token tương đương khoảng 4 ký tự hoặc 0.75 từ. Đối với mã nguồn lập trình hoặc ngôn ngữ có dấu thanh như tiếng Việt, số ký tự trên mỗi token có thể dao động từ 1.5 đến 3 ký tự.",
      },
      {
        question: "Tại sao bộ mã hóa o200k_base của GPT-4o lại tiết kiệm chi phí hơn cl100k_base?",
        answer:
          "OpenAI đã mở rộng từ vựng của bộ mã hóa từ 100,000 token (cl100k_base trên GPT-4) lên 200,000 token (o200k_base trên GPT-4o). Nhờ có kho từ điển phong phú hơn, GPT-4o có thể gom các từ ghép, cụm từ phổ biến và đặc biệt là các ngôn ngữ phi Latinh (như tiếng Việt, tiếng Nhật, tiếng Trung) vào ít token hơn từ 15% đến 30%. Ít token hơn đồng nghĩa với việc tốc độ phản hồi nhanh hơn và hóa đơn API giảm đi đáng kể.",
      },
      {
        question: "Sự khác biệt giữa chi phí Input Tokens và Output Tokens là gì?",
        answer:
          "Input Tokens là số lượng token trong câu lệnh (Prompt, System Message, Chat History) mà bạn gửi lên mô hình để đọc hiểu. Output Tokens (hoặc Completion Tokens) là số lượng token do AI tự động sinh ra và trả về. Chi phí cho Output Tokens thường đắt gấp 3 đến 5 lần Input Tokens vì quá trình sinh văn bản (Autoregressive Generation) đòi hỏi máy chủ phải chạy suy luận tuần tự từng từ một, tiêu tốn năng lực tính toán GPU lớn hơn rất nhiều so với việc nạp đọc song song Input.",
      },
      {
        question: "Prompt Caching (Bộ nhớ đệm câu lệnh) hoạt động như thế nào và tiết kiệm được bao nhiêu?",
        answer:
          "Hầu hết các nhà cung cấp như OpenAI, Anthropic và DeepSeek hiện nay đều hỗ trợ tính năng Prompt Caching. Khi bạn gửi lại cùng một đoạn System Prompt dài hoặc tài liệu tham khảo ngữ cảnh lặp lại giữa các lượt hội thoại, máy chủ sẽ đọc từ bộ nhớ đệm RAM thay vì tính toán lại từ đầu. Chi phí cho các Cached Input Tokens này được giảm giá từ 50% đến 90% so với giá Input thông thường.",
      },
      {
        question: "Dữ liệu văn bản hoặc mã nguồn của tôi có bị gửi lên máy chủ khi đếm token không?",
        answer:
          "Tuyệt đối không. Toàn bộ logic tách từ BPE và tính toán chi phí được thực thi 100% bằng JavaScript thuần trên trình duyệt của bạn thông qua thư viện 'js-tiktoken'. Không có bất kỳ dòng văn bản, khóa API hay thông tin riêng tư nào được truyền tải qua internet.",
      },
    ],
  },
  "image-ocr": {
    toolName: "Trích xuất chữ từ ảnh (Client-side Image OCR - Image to Text)",
    category: "Nhóm Trí tuệ nhân tạo (AI)",
    overview:
      "Nhận dạng ký tự quang học (Optical Character Recognition - OCR) là công nghệ cốt lõi giúp chuyển đổi hình ảnh chứa chữ viết, tài liệu quét, ảnh chụp màn hình mã nguồn hoặc biên lai hóa đơn thành văn bản kỹ thuật số có thể tìm kiếm, chỉnh sửa và sao chép. Thay vì gửi ảnh lên các API đám mây có nguy cơ làm rò rỉ dữ liệu cá nhân, DevForge tích hợp Tesseract.js — phiên bản WebAssembly của cỗ máy Tesseract OCR mã nguồn mở trứ danh do HP và Google phát triển. Toàn bộ chu trình từ xử lý nhị phân ảnh, trích xuất đường viền chữ cái đến phân tích ngữ nghĩa ngôn ngữ đều được thực thi 100% ngay trong bộ nhớ RAM trình duyệt của bạn, mang lại sự riêng tư tuyệt đối và tốc độ phản hồi tức thì.",
    features: [
      {
        title: "Xử lý 100% Client-Side qua WebAssembly (Tesseract.js)",
        description:
          "Sử dụng engine Tesseract WASM biên dịch chạy trực tiếp trong trình duyệt. Không có bất kỳ byte dữ liệu hình ảnh nào được gửi ra ngoài máy chủ, đảm bảo tuân thủ các tiêu chuẩn bảo mật dữ liệu nghiêm ngặt nhất.",
      },
      {
        title: "Hỗ trợ đa ngôn ngữ bao gồm Tiếng Việt & Mã nguồn lập trình",
        description:
          "Cung cấp gói mô hình ngôn ngữ chuyên sâu cho Tiếng Việt (vie) với đầy đủ thanh dấu Unicode, Tiếng Anh và Code (eng), mô hình song ngữ (eng+vie), Tiếng Nhật (jpn), Tiếng Trung (chi_sim), Tiếng Pháp (fra) và Tiếng Đức (deu).",
      },
      {
        title: "Dán ảnh chụp màn hình trực tiếp từ Clipboard (Ctrl + V)",
        description:
          "Tối ưu hóa quy trình làm việc của lập trình viên: chỉ cần chụp màn hình lỗi terminal, snippet code hoặc tài liệu bằng phím tắt hệ thống rồi nhấn Ctrl+V để nhận dạng ngay mà không cần lưu tệp trung gian.",
      },
      {
        title: "Thanh tiến trình chi tiết & Đo lường độ tự tin (Confidence Score)",
        description:
          "Hiển thị trạng thái tải WebAssembly core, tiến trình nạp tệp từ điển traineddata và tỷ lệ phần trăm nhận dạng theo thời gian thực. Báo cáo điểm số tự tin trung bình, số từ, số dòng và thời gian thực thi.",
      },
      {
        title: "Tích hợp sẵn ảnh mẫu kiểm thử & Xuất file TXT tiện lợi",
        description:
          "Tích hợp sẵn các ảnh mẫu như Hóa đơn bán lẻ tiếng Việt, Đoạn mã TypeScript và Thông số kỹ thuật server để bạn kiểm thử nhanh chỉ với một thao tác nhấp chuột.",
      },
    ],
    cheatsheet: {
      title: "Bảng so sánh và kinh nghiệm tối ưu hóa độ chính xác khi quét OCR",
      headers: ["Yếu tố ảnh hưởng", "Khuyến nghị tốt nhất", "Hệ quả nếu không tối ưu"],
      rows: [
        [
          "Độ phân giải & Chiều cao chữ",
          "Độ phân giải từ 300 DPI trở lên, chiều cao chữ cái tối thiểu 20-30 pixel",
          "Ảnh mờ khiến ký tự tương đồng như 'l', '1', 'I' hoặc 'O', '0' dễ bị nhầm lẫn",
        ],
        [
          "Độ tương phản (Contrast)",
          "Chữ đen rõ nét trên nền trắng sáng hoặc ngược lại, không có hoa văn chìm",
          "Nền gradient hoặc có bóng đổ làm đứt đoạn nét chữ khi chuyển đổi nhị phân",
        ],
        [
          "Góc nghiêng (Skew Angle)",
          "Giữ tài liệu thẳng hàng ngang song song với khung ảnh (độ lệch < 2 độ)",
          "Ảnh bị nghiêng nhiều khiến thuật toán quét dòng cắt nhầm các dòng chữ lân cận",
        ],
        [
          "Ngôn ngữ nhận dạng",
          "Chọn đúng gói ngôn ngữ tương ứng (ví dụ: 'eng+vie' cho hóa đơn song ngữ)",
          "Chọn sai ngôn ngữ sẽ làm mất dấu thanh tiếng Việt hoặc xuất hiện ký tự rác",
        ],
        [
          "Định dạng nén hình ảnh",
          "Nên dùng ảnh PNG hoặc WebP không mất chi tiết (Lossless)",
          "Ảnh JPEG nén cao sinh hạt nhiễu (compression artifacts) làm giảm điểm tự tin",
        ],
      ],
    },
    faqs: [
      {
        question: "Hình ảnh hoặc tài liệu tôi tải lên có bị gửi về máy chủ DevForge không?",
        answer:
          "Tuyệt đối không. Toàn bộ logic xử lý hình ảnh và cỗ máy Tesseract.js được chạy trực tiếp bằng WebAssembly trong bộ nhớ trình duyệt của bạn. DevForge không có máy chủ lưu trữ hình ảnh hay ghi nhật ký dữ liệu của bạn.",
      },
      {
        question: "Làm sao để nhận dạng văn bản tiếng Việt có dấu đạt độ chính xác cao nhất?",
        answer:
          "Bạn hãy chọn ngôn ngữ là 'Tiếng Việt (vie)' hoặc 'Tiếng Anh + Tiếng Việt (eng+vie)'. Đảm bảo ảnh chụp có độ phân giải đủ lớn, ánh sáng đều, không bị mờ nhòe do rung tay và chữ được đặt thẳng hàng ngang.",
      },
      {
        question: "Tại sao lần quét đầu tiên lại mất vài giây để khởi chạy?",
        answer:
          "Trong lần chạy đầu tiên, trình duyệt cần tải tệp WebAssembly Core (~2MB) và tệp từ điển ngôn ngữ traineddata (~3-4MB cho tiếng Việt/Anh) từ CDN vào bộ nhớ Cache. Sau lần tải đầu tiên, trình duyệt sẽ lưu vào bộ nhớ đệm nên các lần quét tiếp theo sẽ diễn ra gần như tức thì.",
      },
      {
        question: "Công cụ có nhận dạng được chữ viết tay (Handwriting) không?",
        answer:
          "Tesseract được huấn luyện và tối ưu xuất sắc nhất cho văn bản in (Printed Text), tài liệu scan, biên nhận hóa đơn và ảnh chụp màn hình mã nguồn. Đối với chữ viết tay có độ uốn lượn cao hoặc không theo quy chuẩn, độ chính xác có thể giảm xuống.",
      },
      {
        question: "Tôi có thể chụp màn hình đoạn code hoặc thông báo lỗi rồi dán vào quét được không?",
        answer:
          "Hoàn toàn được! Công cụ được thiết kế riêng cho lập trình viên. Bạn chỉ cần nhấn phím chụp màn hình (PrintScreen, Win+Shift+S trên Windows hoặc Cmd+Shift+4 trên macOS) rồi bấm Ctrl+V ngay trên trang DevForge. Hệ thống sẽ tự động nạp ảnh từ clipboard và sẵn sàng trích xuất mã cho bạn.",
      },
    ],
  },
  "sql-explain-visualizer": {
    toolName: "Trực quan hóa PostgreSQL EXPLAIN ANALYZE (Query Plan Visualizer)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Tối ưu hóa truy vấn cơ sở dữ liệu là kỹ năng sống còn của mọi kỹ sư Backend và Database Administrator (DBA). Lệnh `EXPLAIN (ANALYZE, BUFFERS)` trong PostgreSQL cung cấp toàn bộ bức tranh chi tiết về cách bộ lập lịch (Query Planner / Optimizer) quét bảng, chọn thuật toán Join, sắp xếp và sử dụng bộ nhớ đệm RAM. Tuy nhiên, kết quả thô trả về dưới dạng văn bản thụt đầu dòng phức tạp thường rất khó đọc và dễ bỏ sót các điểm nghẽn hiệu năng quan trọng. Công cụ PostgreSQL EXPLAIN ANALYZE Visualizer của DevForge phân tích cú pháp 100% tại trình duyệt cả 2 định dạng TEXT và JSON, biến dữ liệu thực thi thành sơ đồ cây phân cấp trực quan, tự động làm nổi bật các điểm nghẽn tiêu tốn trên 30% thời gian, phát hiện tình trạng quét toàn bộ bảng (Seq Scan) lãng phí, cảnh báo dữ liệu thống kê lỗi thời (Stale Statistics) và đưa ra các khuyến nghị tối ưu hóa chỉ mục (Index) chuẩn xác nhất.",
    features: [
      {
        title: "Hỗ trợ linh hoạt cả 2 định dạng TEXT và JSON",
        description:
          "Tự động nhận diện và phân tích cú pháp kết quả EXPLAIN dạng văn bản tiêu chuẩn từ terminal psql cũng như định dạng JSON hiện đại xuất từ các công cụ quản trị như DBeaver, pgAdmin, DataGrip hay Postico.",
      },
      {
        title: "Sơ đồ cây phân cấp tương tác (Interactive Plan Tree)",
        description:
          "Trực quan hóa luồng dữ liệu phân cấp giữa các nút cha - con với thanh tiến trình trực quan biểu thị phần trăm thời gian thực thi, hỗ trợ mở rộng hoặc thu gọn từng nhánh truy vấn dễ dàng.",
      },
      {
        title: "Tự động phát hiện điểm nghẽn (Bottlenecks) & Cảnh báo thông minh",
        description:
          "Gắn cờ cảnh báo đỏ cho các toán tử chiếm trên 30% tổng thời gian truy vấn, cảnh báo Seq Scan trên bảng lớn, phát hiện vòng lặp Nested Loop lặp lại hàng nghìn lần và cảnh báo thao tác sắp xếp bị tràn bộ nhớ ra đĩa (Disk Spill).",
      },
      {
        title: "Phát hiện số liệu thống kê cũ (Stale Statistics)",
        description:
          "Đo lường sai số giữa số dòng kế hoạch (Plan Rows) và số dòng thực tế (Actual Rows). Khi sai lệch vượt quá 5x đến 10x, công cụ sẽ lập tức gợi ý bạn chạy lệnh `ANALYZE` để cập nhật bảng thống kê pg_statistic.",
      },
      {
        title: "Phân tích bộ đệm I/O & Tỷ lệ trúng RAM Cache (Buffers)",
        description:
          "Hiển thị tỷ lệ trúng bộ nhớ đệm RAM (Shared Hit) và các lượt đọc vật lý từ ổ đĩa (Shared Read), giúp đánh giá chính xác tác động I/O của câu truy vấn lên phần cứng máy chủ.",
      },
    ],
    cheatsheet: {
      title: "Cẩm nang các toán tử PostgreSQL phổ biến và chiến lược tối ưu",
      headers: ["Toán tử (Node Type)", "Đặc điểm vận hành", "Giải pháp tối ưu hóa"],
      rows: [
        [
          "Seq Scan (Sequential Scan)",
          "Đọc tuần tự từng trang dữ liệu của toàn bộ bảng từ đầu đến cuối",
          "Tạo B-Tree Index trên các cột trong mệnh đề WHERE hoặc ON của phép JOIN",
        ],
        [
          "Index Scan",
          "Duyệt cây chỉ mục B-Tree để tìm con trỏ bản ghi rồi đọc trang bảng",
          "Lý tưởng khi lọc ít dòng (< 5-10% tổng số bản ghi). Đảm bảo index không bị bloated",
        ],
        [
          "Index Only Scan",
          "Đọc trực tiếp dữ liệu từ các trang lá của B-Tree mà không cần truy cập bảng",
          "Hiệu năng cao nhất. Dùng mệnh đề INCLUDE (Covering Index) để chứa thêm các cột SELECT",
        ],
        [
          "Bitmap Heap Scan",
          "Tạo bitmap các trang dữ liệu từ một hoặc nhiều Index rồi đọc hàng loạt",
          "Rất hiệu quả khi kết hợp nhiều điều kiện AND / OR giữa các chỉ mục độc lập",
        ],
        [
          "Nested Loop Join",
          "Lặp qua từng dòng của bảng ngoài để quét tìm trong bảng bên trong",
          "Cần có Index trên khóa ngoại của bảng trong; tránh dùng nếu cả 2 bảng đều có số dòng rất lớn",
        ],
        [
          "Hash Join",
          "Xây dựng Hash Table trong RAM cho bảng nhỏ rồi quét bảng lớn đối chiếu",
          "Tăng cấu hình `work_mem` nếu bảng băm bị tràn ra đĩa (Batches > 1)",
        ],
        [
          "Sort (External Sort/Disk)",
          "Thao tác sắp xếp vượt quá dung lượng work_mem và phải ghi tạm ra ổ cứng",
          "Tăng `SET work_mem = '64MB';` hoặc tạo Index có thứ tự sắp xếp sẵn (ORDER BY col ASC/DESC)",
        ],
      ],
    },
    faqs: [
      {
        question: "Sự khác biệt cốt lõi giữa `EXPLAIN` và `EXPLAIN ANALYZE` là gì?",
        answer:
          "Lệnh `EXPLAIN` chỉ hiển thị kế hoạch dự kiến do bộ lập lịch (Query Optimizer) ước tính dựa trên thống kê tĩnh mà không thực sự chạy câu lệnh. Ngược lại, `EXPLAIN ANALYZE` sẽ thực sự thực thi câu lệnh SQL trên cơ sở dữ liệu để đo đếm chính xác thời gian thực tế (`actual time`), số dòng thực tế (`actual rows`) và số lượng vòng lặp (`loops`). Lưu ý quan trọng: với các câu lệnh INSERT, UPDATE, DELETE, `EXPLAIN ANALYZE` sẽ làm thay đổi dữ liệu thật; vì vậy bạn nên bọc câu lệnh trong một giao dịch rollback: `BEGIN; EXPLAIN ANALYZE ...; ROLLBACK;`.",
      },
      {
        question: "Tại sao nên luôn kèm theo tùy chọn `BUFFERS` khi phân tích kế hoạch?",
        answer:
          "Tùy chọn `BUFFERS` (ví dụ: `EXPLAIN (ANALYZE, BUFFERS)`) cung cấp thông tin sống còn về I/O: bao nhiêu khối dữ liệu 8KB được đọc từ bộ đệm RAM (`shared hit`) và bao nhiêu khối phải đọc từ đĩa cứng vật lý (`shared read`). Tỷ lệ Cache Hit cao (> 95%) đồng nghĩa với việc truy vấn được phục vụ trực tiếp từ bộ nhớ RAM với tốc độ tính bằng micro-giây, không bị nghẽn cổ chai bởi tốc độ đọc ghi đĩa.",
      },
      {
        question: "Tại sao số dòng thực tế (actual rows) lại chênh lệch rất lớn so với số dòng dự kiến (plan rows)?",
        answer:
          "Bộ lập lịch của PostgreSQL tính toán chi phí và chọn thuật toán dựa trên bảng thống kê xác suất `pg_statistic`. Nếu một bảng vừa trải qua hàng loạt thao tác INSERT, UPDATE hoặc DELETE lớn mà chưa được cập nhật thống kê, Optimizer có thể đánh giá sai số dòng, từ đó chọn nhầm thuật toán (ví dụ: chọn Nested Loop thay vì Hash Join). Bạn chỉ cần thực thi câu lệnh `ANALYZE ten_bang;` để cơ sở dữ liệu làm mới thống kê.",
      },
      {
        question: "Làm thế nào để xuất định dạng JSON từ psql hoặc ứng dụng?",
        answer:
          "Bạn chỉ cần thêm tùy chọn `FORMAT JSON` vào câu lệnh EXPLAIN: `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) SELECT ...;`. Kết quả trả về sẽ là một chuỗi JSON có cấu trúc đầy đủ, bạn có thể sao chép nguyên văn và dán vào DevForge để trực quan hóa.",
      },
      {
        question: "Dữ liệu kế hoạch truy vấn của tôi có bị gửi lên máy chủ bên ngoài không?",
        answer:
          "Tuyệt đối không. Kế hoạch thực thi EXPLAIN có thể chứa tên bảng, tên cột và giá trị hằng số nhạy cảm của doanh nghiệp bạn. Vì vậy, công cụ của DevForge được xây dựng để chạy 100% trong bộ nhớ trình duyệt qua JavaScript. Không có bất kỳ dòng chữ hay dữ liệu nào được truyền tải qua mạng internet.",
      },
    ],
  },
  "jwt-security-audit": {
    toolName: "Kiểm toán bảo mật JWT & Xác thực chữ ký số (JWT Security Audit & Signature Simulator)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "JSON Web Token (JWT - RFC 7519) là tiêu chuẩn công nghiệp phổ biến nhất hiện nay cho việc xác thực không trạng thái (Stateless Authentication) và phân quyền người dùng trong các kiến trúc Web App, Microservices và API Gateway. Tuy nhiên, rất nhiều ứng dụng trong thực tế mắc phải các sai lầm cấu hình nghiêm trọng như: chấp nhận thuật toán không an toàn `alg: none`, sử dụng Secret Key yếu dễ bị dò quét offline, không thiết lập thời gian hết hạn (`exp`), bỏ qua việc xác thực `iss`/`aud`, hoặc lưu trữ trái phép mật khẩu và số thẻ tín dụng trong Payload dạng plaintext. Công cụ JWT Security Audit & Signature Simulator của DevForge cung cấp giải pháp kiểm toán phòng thủ toàn diện: tự động phân tích ma trận rủi ro, cảnh báo rò rỉ dữ liệu, chấm điểm bảo mật (Security Score 0-100) và cho phép mô phỏng xác thực chữ ký HMAC-SHA256 bằng Web Crypto API gốc chạy 100% trong bộ nhớ trình duyệt của bạn.",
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
        question: "Dữ liệu Secret Key hoặc Token của tôi có bị gửi lên máy chủ DevForge không?",
        answer:
          "Tuyệt đối không. Toàn bộ logic giải mã base64url, đối chiếu claim, và tính toán mật mã Web Crypto API được thực thi hoàn toàn trong RAM của trình duyệt bạn. DevForge không lưu trữ hay truyền tải bất kỳ thông tin nào qua internet.",
      },
    ],
  },
  // 35. Primary Key & B-Tree Storage Calculator
  "db-pk-calculator": {
    toolName: "Máy tính Lưu trữ Primary Key & Chỉ mục B-Tree (Primary Key & B-Tree Storage Calculator)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Lựa chọn Primary Key là một trong những quyết định kiến trúc quan trọng nhất trong thiết kế cơ sở dữ liệu quan hệ (RDBMS). Một lựa chọn sai lầm có thể khiến dung lượng lưu trữ tăng gấp 2 đến 3 lần, làm vỡ mật độ trang B-Tree từ 90% xuống còn 65% do hiện tượng phân mảnh Page Splitting, và làm tràn Buffer Pool RAM dẫn đến tình trạng nghẽn cổ chai Disk I/O. Công cụ này cung cấp mô hình toán học tất định (deterministic model) so sánh chi tiết giữa BIGINT (8 bytes), UUID v7 (16 bytes sắp xếp theo thời gian), ULID và UUID v4 (ngẫu nhiên) trên cả 2 kiến trúc lưu trữ tiêu biểu: PostgreSQL (Heap Table 8KB) và MySQL InnoDB (Clustered Index Table 16KB).",
    features: [
      {
        title: "Mô phỏng Phân mảnh B-Tree & Page Splitting",
        description:
          "Mô hình hóa chính xác sự sụt giảm mật độ trang (Fill Factor) từ 90% xuống ~65% do hiện tượng phân chia trang ngẫu nhiên (50/50 page split) của UUID v4 so với ghi tuần tự phần đuôi của UUID v7 và BIGINT.",
      },
      {
        title: "Phân tích Kiến trúc PostgreSQL vs MySQL InnoDB",
        description:
          "Làm rõ sự khác biệt giữa bảng dạng Heap của PostgreSQL (chỉ mục phụ chỉ lưu con trỏ 6-byte CTID) và bảng Clustered Index của InnoDB (mọi chỉ mục phụ đều phải nhân bản toàn bộ khóa chính Primary Key).",
      },
      {
        title: "Dự báo Kích thước Chỉ mục & Độ sâu Cây (B-Tree Levels)",
        description:
          "Tính toán số lượng trang lá (Leaf Pages), trang nội bộ (Non-leaf Pages) và độ sâu B-Tree để ước tính số lần đọc đĩa (I/O Read) tối đa cho mỗi thao tác tìm kiếm khóa chính.",
      },
      {
        title: "Ước tính Dung lượng Buffer Pool RAM & Nguy cơ Cache Miss",
        description:
          "Đo lường dung lượng RAM tối thiểu cần thiết để duy trì toàn bộ tập chỉ mục và dữ liệu nóng trong bộ nhớ, cảnh báo nguy cơ suy giảm hiệu năng do Cache Eviction.",
      },
    ],
    cheatsheet: {
      title: "Bảng so sánh chi tiết các định dạng Primary Key trong Cơ sở dữ liệu",
      description:
        "Tổng hợp các đặc tính kỹ thuật cốt lõi giữa các định dạng khóa chính phổ biến:",
      headers: [
        "Loại Khóa Chính",
        "Kích thước Lưu trữ",
        "Đặc tính Ghi B-Tree",
        "Độ sâu B-Tree (10M dòng)",
        "Bảo mật ID (Chống Cào)",
        "Phù hợp nhất cho",
      ],
      rows: [
        [
          "BIGINT AUTO_INCREMENT",
          "8 bytes",
          "100% Tuần tự (0% Page Split)",
          "3 tầng",
          "Kém (Rò rỉ số lượng bản ghi)",
          "Bảng nội bộ, logs, analytics, hệ thống đơn node",
        ],
        [
          "UUID v7 (RFC 9562)",
          "16 bytes",
          "Tuần tự miligiây (Gần như 0% Split)",
          "3-4 tầng",
          "Tuyệt đối an toàn (74-bit entropy)",
          "Chuẩn mực vàng cho SaaS, API công khai, Microservices",
        ],
        [
          "ULID",
          "16 bytes (hoặc 26 ký tự Base32)",
          "Tuần tự miligiây (Gần như 0% Split)",
          "3-4 tầng",
          "Tuyệt đối an toàn (80-bit entropy)",
          "Hệ thống cần ID ngắn gọn, hiển thị URL thân thiện",
        ],
        [
          "UUID v4 (16B Binary)",
          "16 bytes",
          "Ngẫu nhiên (50-70% Page Split)",
          "4 tầng",
          "Tuyệt đối an toàn (122-bit entropy)",
          "Chỉ nên dùng cho bảng dữ liệu nhỏ (< 500.000 dòng)",
        ],
        [
          "UUID v4 (36B Text String)",
          "36 bytes",
          "Ngẫu nhiên hoàn toàn (Tồi tệ nhất)",
          "4-5 tầng",
          "Tuyệt đối an toàn (122-bit entropy)",
          "Anti-pattern! Cần refactor ngay lập tức sang UUID v7",
        ],
      ],
    },
    faqs: [
      {
        question: "Tại sao chèn khóa ngẫu nhiên như UUID v4 lại gây ra hiện tượng Page Splitting trong B-Tree?",
        answer:
          "Cấu trúc B-Tree duy trì các khóa theo thứ tự sắp xếp liên tục. Khi bạn chèn một khóa tuần tự (như BIGINT hoặc UUID v7), khóa mới luôn nằm ở cuối trang lá bên phải cùng (Rightmost leaf page). Khi trang đầy, cơ sở dữ liệu chỉ cần cấp phát thêm một trang mới ở cuối và tiếp tục ghi với mật độ lấp đầy gần 100%. Ngược lại, với UUID v4 ngẫu nhiên, bản ghi mới rơi ngẫu nhiên vào giữa bất kỳ trang lá nào. Khi trang đó đã đầy, hệ thống buộc phải chia đôi trang làm 2 (50/50 Page Split), di chuyển một nửa dữ liệu sang trang mới, khiến mật độ lấp đầy trung bình sụp giảm xuống chỉ còn khoảng 65% (hoặc ln(2) ≈ 69.3%), gây lãng phí 35% dung lượng đĩa và làm vỡ cấu trúc bộ nhớ đệm.",
      },
      {
        question: "Cạm bẫy Clustered Index của MySQL InnoDB với Primary Key dạng chuỗi là gì?",
        answer:
          "Trong MySQL InnoDB, bảng dữ liệu chính là một chỉ mục Clustered Index được tổ chức theo Primary Key. Khác với PostgreSQL (nơi secondary index chỉ lưu con trỏ vật lý CTID 6 bytes), trong InnoDB MỌI chỉ mục phụ (Secondary Index) đều bắt buộc phải lưu kèm một bản sao của Primary Key ở các nút lá để có thể lookup về dòng dữ liệu gốc. Nếu bạn đặt Primary Key là `VARCHAR(36)` hoặc `CHAR(36)` UUID v4, mỗi một dòng trong mỗi một chỉ mục phụ sẽ bị phình thêm 36 bytes! Với bảng có 5 chỉ mục phụ và 10 triệu dòng, bạn sẽ lãng phí tới hơn 1.8 GB dung lượng chỉ để lưu các bản sao chuỗi UUID lặp đi lặp lại.",
      },
      {
        question: "UUID v7 giải quyết triệt để các nhược điểm của UUID v4 như thế nào?",
        answer:
          "Được chuẩn hóa chính thức trong RFC 9562 vào năm 2024, UUID v7 sử dụng cấu trúc 128-bit thông minh: 48 bit đầu tiên đại diện cho Unix Timestamp tính bằng miligiây, tiếp theo là 74 bit entropy ngẫu nhiên và 6 bit phiên bản. Nhờ 48 bit thời gian ở đầu, UUID v7 có tính chất tăng dần đơn điệu (Monotonic Sortable). Khi chèn vào B-Tree, nó hoạt động tương tự như BIGINT với tỷ lệ phân chia trang gần như bằng 0%, nhưng vẫn giữ trọn vẹn ưu điểm của UUID là phân tán toàn cầu (Distributed Zero-Lock) và không bị trùng lặp.",
      },
      {
        question: "Hiệu ứng 'German Tank Problem' (Rò rỉ dữ liệu) của BIGINT AUTO_INCREMENT là gì?",
        answer:
          "Trong Thế chiến II, quân Đồng minh đã ước tính chính xác sản lượng xe tăng của Đức chỉ dựa trên số sê-ri tuần tự của các phụ tùng thu được. Tương tự, nếu bạn sử dụng BIGINT tự tăng và để lộ trên API công khai (ví dụ: `https://api.example.com/orders/18520`), đối thủ cạnh tranh có thể tạo 2 đơn hàng cách nhau một tuần và lấy hiệu số ID để biết chính xác số lượng đơn hàng và tốc độ tăng trưởng kinh doanh của công ty bạn, hoặc dùng script tự động cào toàn bộ danh sách khách hàng.",
      },
      {
        question: "Tại sao nên lưu UUID dưới dạng Binary (16 bytes) thay vì Text (36 bytes)?",
        answer:
          "Một chuỗi UUID chuẩn có dạng `550e8400-e29b-41d4-a716-446655440000` chiếm 36 bytes ký tự ASCII trên đĩa. Tuy nhiên, về mặt toán học, 128 bit chỉ tương đương với 16 bytes nhị phân. Bằng cách sử dụng kiểu dữ liệu `UUID` nguyên bản trong PostgreSQL hoặc `BINARY(16)` trong MySQL, bạn ngay lập tức tiết kiệm được 20 bytes trên mỗi bản ghi và trong mọi nút của cây B-Tree, tăng fanout của cây và giảm số tầng B-Tree.",
      },
    ],
  },
  // 36. Post-Quantum Cryptography Playground
  "pqc-playground": {
    toolName: "Sân chơi Mật mã Kháng Lượng tử (Post-Quantum Cryptography Playground)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "Sự phát triển nhanh chóng của Máy tính Lượng tử có liên quan mật mã (Cryptographically Relevant Quantum Computer - CRQC) đang đe dọa phá hủy hoàn toàn nền tảng an ninh thông tin toàn cầu. Với thuật toán Shor, các thuật toán khóa công khai kinh điển như RSA, Diffie-Hellman và Elliptic Curve Cryptography (ECC) sẽ bị bẻ gãy trong thời gian đa thức. Nhằm đối phó với cuộc khủng hoảng này, Viện Tiêu chuẩn và Công nghệ Quốc gia Hoa Kỳ (NIST) đã chính thức chuẩn hóa bộ tiêu chuẩn Mật mã Kháng Lượng tử (PQC) vào năm 2024: FIPS 203 (ML-KEM / Kyber), FIPS 204 (ML-DSA / Dilithium) và FIPS 205 (SLH-DSA). Công cụ này cung cấp môi trường thực nghiệm tương tác 100% trên trình duyệt, cho phép kỹ sư bảo mật và lập trình viên tạo khóa, đóng gói khóa bí mật, ký số và phân tích tác động phân mảnh gói tin TCP MTU trong thế giới hậu lượng tử.",
    features: [
      {
        title: "Cơ chế Đóng gói Khóa NIST FIPS 203 (ML-KEM-768 / Kyber)",
        description:
          "Trực tiếp tạo cặp khóa dựa trên cấu trúc mạng lưới (Module-LWE), thực thi quy trình Encapsulate và Decapsulate để thỏa thuận khóa đối xứng 256-bit an toàn mà không cần truyền khóa thô qua mạng.",
      },
      {
        title: "Chữ ký Số Kháng Lượng tử NIST FIPS 204 (ML-DSA-65 / Dilithium)",
        description:
          "Tạo chữ ký số kháng lượng tử cho dữ liệu văn bản hoặc token xác thực, kiểm tra tính toàn vẹn và mô phỏng tấn công chỉnh sửa nội dung (Tampering attack) để kiểm chứng cơ chế xác minh mật mã.",
      },
      {
        title: "Ma trận So sánh Kích thước: Cổ điển vs Kháng Lượng tử",
        description:
          "Biểu đồ trực quan so sánh kích thước khóa và bản mã/chữ ký giữa RSA-2048, ECC P-256 và ML-KEM/ML-DSA, làm rõ sự đánh đổi kỹ thuật giữa độ an toàn lượng tử và dung lượng băng thông.",
      },
      {
        title: "Mô phỏng Phân mảnh Gói tin TCP MTU (1500 Bytes Limit)",
        description:
          "Mô hình hóa quá trình truyền tải khóa PQC qua giao thức mạng, trực quan hóa việc khóa PQC tràn qua 2-3 gói tin TCP và phân tích rủi ro độ trễ bắt tay TLS 1.3 cũng như hiện tượng rớt gói trên UDP/QUIC.",
      },
      {
        title: "Cảnh báo Mối đe dọa 'Harvest Now, Decrypt Later' (HNDL)",
        description:
          "Giải thích nguy cơ các tác nhân đe dọa thu thập lưu lượng truy cập mã hóa hiện tại để giải mã hồi tố trong tương lai, cùng lộ trình di chuyển sang mật mã hậu lượng tử từ nay đến năm 2035.",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu Đặc tả Thuật toán Mật mã Cổ điển và Kháng Lượng tử",
      description:
        "So sánh các tham số cốt lõi giữa hệ thống mật mã trước và sau kỷ nguyên máy tính lượng tử:",
      headers: [
        "Thuật toán",
        "Tiêu chuẩn",
        "Bài toán Nền tảng",
        "Public Key",
        "Ciphertext / Sig",
        "Độ an toàn Lượng tử",
      ],
      rows: [
        [
          "RSA-2048",
          "PKCS #1 / RFC 8017",
          "Phân tích thừa số nguyên (Integer Factorization)",
          "256 bytes",
          "256 bytes",
          "Bị bẻ gãy hoàn toàn bởi Shor (0-bit)",
        ],
        [
          "ECC P-256",
          "SEC 2 / FIPS 186-4",
          "Logarit rời rạc đường cong Elliptic (ECDLP)",
          "65 bytes",
          "64 bytes",
          "Bị bẻ gãy hoàn toàn bởi Shor (0-bit)",
        ],
        [
          "ML-KEM-768 (Kyber)",
          "NIST FIPS 203 (2024)",
          "Module Learning with Errors (M-LWE trên Lattice)",
          "1,184 bytes",
          "1,088 bytes",
          "NIST Level 3 (Kháng lượng tử tuyệt đối)",
        ],
        [
          "ML-DSA-65 (Dilithium)",
          "NIST FIPS 204 (2024)",
          "Module Short Integer Solution (M-SIS trên Lattice)",
          "1,952 bytes",
          "3,309 bytes",
          "NIST Level 3 (Kháng lượng tử tuyệt đối)",
        ],
        [
          "SLH-DSA (SPHINCS+)",
          "NIST FIPS 205 (2024)",
          "Chữ ký dựa trên hàm băm (Stateless Hash-based)",
          "32 bytes",
          "~17,088 bytes",
          "NIST Level 3 (Bảo thủ, không phụ thuộc Lattice)",
        ],
      ],
    },
    faqs: [
      {
        question: "Mối đe dọa 'Harvest Now, Decrypt Later' (HNDL) nguy hiểm như thế nào?",
        answer:
          "HNDL là chiến lược mà các tổ chức tình báo và tin tặc đang thực hiện ngay hôm nay: họ chặn bắt và lưu trữ toàn bộ lưu lượng mạng được mã hóa (dữ liệu quân sự, tài chính, hồ sơ y tế, bí mật thương mại). Dù hiện tại các khóa RSA-2048 hay ECC chưa thể bị bẻ gãy bằng máy tính cổ điển, nhưng trong 10-15 năm tới khi máy tính lượng tử đạt đủ số lượng Qubit cần thiết, toàn bộ dữ liệu lưu trữ này sẽ bị giải mã hàng loạt. Những dữ liệu có thời hạn bảo mật dài (20-50 năm) đang đứng trước nguy cơ bị phơi bày nếu không được bảo vệ bằng PQC ngay từ bây giờ.",
      },
      {
        question: "Thuật toán Shor bẻ gãy RSA và ECC bằng cách nào?",
        answer:
          "Thuật toán Shor (được Peter Shor phát minh năm 1994) tận dụng hiện tượng biến đổi Fourier lượng tử (Quantum Fourier Transform) để tìm chu kỳ của một hàm số trong thời gian đa thức O(log³ N). Độ an toàn của RSA dựa trên độ khó của việc phân tích một số nguyên cực lớn thành tích 2 số nguyên tố, còn ECC dựa trên bài toán logarit rời rạc trên đường cong elliptic. Máy tính cổ điển cần hàng triệu năm để giải các bài toán này, nhưng máy tính lượng tử chạy thuật toán Shor có thể giải quyết chúng chỉ trong vài phút hoặc vài giờ.",
      },
      {
        question: "Tại sao Mật mã Mạng lưới (Lattice-based Cryptography) lại an toàn trước máy tính lượng tử?",
        answer:
          "Mật mã mạng lưới dựa trên các bài toán hình học trong không gian nhiều chiều (hàng trăm đến hàng nghìn chiều), tiêu biểu là bài toán Vector ngắn nhất (Shortest Vector Problem - SVP) và Learning With Errors (LWE). Trong không gian nhiều chiều này, cấu trúc toán học không có tính chu kỳ đơn giản như các nhóm hữu hạn hay đường cong elliptic, do đó thuật toán Shor hoàn toàn bất lực. Hiện nay chưa có bất kỳ thuật toán lượng tử nào có khả năng giải các bài toán mạng lưới này trong thời gian đa thức.",
      },
      {
        question: "Kích thước khóa PQC lớn ảnh hưởng như thế nào đến mạng máy tính và giao thức TLS 1.3?",
        answer:
          "Kích thước khóa công khai và bản mã của ML-KEM-768 lần lượt là 1,184 bytes và 1,088 bytes, lớn hơn gấp 18 lần so với ECC P-256 (65 bytes). Khi cộng thêm tiêu đề gói tin và các tiện ích mở rộng của TLS 1.3, gói tin ClientHello sẽ vượt quá kích thước MTU tiêu chuẩn của Ethernet (1,500 bytes) và TCP MSS (1,460 bytes). Điều này buộc gói tin phải phân mảnh thành 2 hoặc 3 gói TCP, làm tăng nguy cơ bị rớt gói trên đường truyền UDP (như giao thức QUIC / HTTP/3), tăng độ trễ bắt tay mạng (Handshake latency) và có thể bị các thiết bị mạng trung gian (Middleboxes) lỗi thời chặn lại.",
      },
      {
        question: "Chế độ lai (Hybrid Key Exchange) là gì và tại sao Chrome/Firefox đang sử dụng?",
        answer:
          "Trong giai đoạn chuyển giao hiện nay, các chuyên gia mật mã áp dụng cơ chế lai (Hybrid), tiêu biểu là 'X25519 + ML-KEM-768'. Trong cơ chế này, hai bên sẽ thỏa thuận khóa bằng cả hai thuật toán song song và kết hợp hai khóa bí mật lại với nhau bằng hàm băm KDF (Key Derivation Function). Nhờ đó, nếu một trong hai thuật toán bị phát hiện có lỗ hổng toán học trong tương lai, kết nối vẫn được bảo vệ an toàn bởi thuật toán còn lại, mang lại sự kết hợp hoàn hảo giữa độ tin cậy đã qua kiểm chứng của mật mã cổ điển và khả năng phòng thủ lượng tử của PQC.",
      },
    ],
  },

  // 37. Unix Timestamp Converter
  "timestamp-converter": {
    toolName: "Chuyển đổi Unix Timestamp (Timestamp Converter)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Unix timestamp là số giây (hoặc mili giây) trôi qua kể từ 00:00:00 UTC ngày 01/01/1970 — định dạng thời gian phổ biến nhất trong log, JWT (`exp`, `iat`), cơ sở dữ liệu và API. Vấn đề là con người không đọc được `1700000000`, và cùng một mốc thời gian sẽ hiển thị khác nhau ở mỗi múi giờ. Công cụ này tự nhận dạng đơn vị (giây, mili giây, micro giây, nano giây) dựa trên số chữ số, hiển thị ngày giờ theo múi giờ bạn chọn, và cho phép đổi ngược từ ngày giờ sang timestamp. Toàn bộ xử lý bằng `Intl.DateTimeFormat` của trình duyệt, không gửi dữ liệu đi đâu.",
    features: [
      {
        title: "Tự nhận dạng đơn vị timestamp",
        description:
          "10 chữ số được hiểu là giây, 13 chữ số là mili giây, 16 chữ số là micro giây, 19 chữ số là nano giây. Bạn cũng có thể dán thẳng chuỗi ngày giờ ISO 8601 hoặc RFC 2822 và công cụ vẫn hiểu.",
      },
      {
        title: "Hiển thị theo múi giờ tuỳ chọn",
        description:
          "Chọn múi giờ thiết bị, UTC, New York, London hoặc Tokyo; kết quả kèm độ lệch (ví dụ GMT+7) và tự xử lý giờ mùa hè (DST) đúng theo từng thời điểm.",
      },
      {
        title: "Đổi hai chiều và sao chép một chạm",
        description:
          "Chiều ngược lại cho bạn chọn ngày giờ theo đúng múi giờ đang chọn rồi lấy ra giây, mili giây, ISO 8601 và RFC 2822. Mỗi giá trị đều có nút sao chép riêng; đồng hồ \"Hiện tại\" cập nhật mỗi giây.",
      },
    ],
    cheatsheet: {
      title: "Bảng nhận dạng đơn vị theo số chữ số",
      description: "Công cụ dựa vào độ dài của số để đoán đơn vị, giống cách nhiều thư viện và log hay dùng:",
      headers: ["Số chữ số", "Đơn vị", "Ví dụ (cùng một thời điểm)"],
      rows: [
        ["10", "Giây (s)", "1700000000"],
        ["13", "Mili giây (ms) — JavaScript `Date.now()`", "1700000000000"],
        ["16", "Micro giây (µs)", "1700000000000000"],
        ["19", "Nano giây (ns) — Go `time.UnixNano()`", "1700000000000000000"],
      ],
    },
    faqs: [
      {
        question: "Vì sao cùng một timestamp lại hiện ra ngày giờ khác nhau?",
        answer:
          "Timestamp luôn là một mốc duy nhất trên trục thời gian (tính theo UTC); chỉ cách hiển thị ngày giờ mới phụ thuộc múi giờ. Ví dụ 1700000000 là 22:13:20 UTC nhưng là 05:13:20 ngày hôm sau ở giờ Việt Nam (UTC+7). Hãy đổi múi giờ trong công cụ để thấy sự khác biệt.",
      },
      {
        question: "Tôi dán số có 13 chữ số nhưng kết quả ra năm 1970?",
        answer:
          "Điều đó xảy ra khi một hệ thống coi giá trị mili giây là giây (hoặc ngược lại). Công cụ tự nhận dạng đơn vị theo số chữ số nên thường tránh được lỗi này; nếu bạn thấy năm 1970, hãy kiểm tra xem nguồn dữ liệu đang dùng đơn vị nào.",
      },
      {
        question: "Vấn đề năm 2038 (Y2038) là gì?",
        answer:
          "Các hệ thống lưu timestamp bằng số nguyên 32-bit có dấu sẽ tràn vào 03:14:07 UTC ngày 19/01/2038 (giá trị 2147483647). JavaScript và hầu hết hệ thống 64-bit hiện đại không bị ảnh hưởng, nhưng hệ thống nhúng và cơ sở dữ liệu cũ cần được kiểm tra.",
      },
    ],
  },

  // 38. WCAG Contrast Checker
  "contrast-checker": {
    toolName: "Kiểm tra độ tương phản WCAG (Contrast Checker)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Màu chữ xám nhạt trên nền trắng trông đẹp nhưng có thể khiến người cao tuổi, người kém thị lực hoặc người dùng ngoài trời nắng không đọc được. Bộ hướng dẫn WCAG 2.x của W3C quy định tỉ lệ tương phản tối thiểu giữa chữ và nền để nội dung dễ tiếp cận. Công cụ này tính tỉ lệ tương phản theo đúng công thức độ sáng tương đối của WCAG (dùng thư viện `colord`), đánh giá đạt/không đạt AA và AAA cho chữ thường, chữ lớn và thành phần giao diện, đồng thời gợi ý màu chữ gần nhất đạt chuẩn AA.",
    features: [
      {
        title: "Đánh giá AA / AAA đầy đủ",
        description:
          "Hiển thị ngay kết quả cho chữ thường (AA 4.5:1, AAA 7:1), chữ lớn (AA 3:1, AAA 4.5:1) và thành phần giao diện/đồ họa (AA 3:1) với huy hiệu xanh/đỏ dễ nhìn.",
      },
      {
        title: "Nhập màu linh hoạt",
        description:
          "Chấp nhận hex (#RGB, #RRGGBB), rgb(), hsl() và tên màu CSS (ví dụ rebeccapurple); có cả bộ chọn màu trực quan và nút đổi chỗ chữ/nền.",
      },
      {
        title: "Gợi ý màu chữ đạt chuẩn",
        description:
          "Khi cặp màu chưa đạt AA, công cụ điều chỉnh độ sáng của màu chữ (giữ nguyên sắc độ) đến khi đạt 4.5:1 và cho bạn áp dụng chỉ với một cú nhấp. Phần xem trước hiển thị chữ lớn, đoạn văn và nút để bạn cảm nhận thực tế.",
      },
    ],
    cheatsheet: {
      title: "Ngưỡng tương phản theo WCAG 2.x",
      description: "Tỉ lệ tối thiểu (chữ so với nền) để đạt từng mức tuân thủ:",
      headers: ["Loại nội dung", "Mức AA", "Mức AAA"],
      rows: [
        ["Chữ thường (< 24px hoặc < 18.66px đậm)", "4.5 : 1", "7 : 1"],
        ["Chữ lớn (≥ 24px hoặc ≥ 18.66px đậm)", "3 : 1", "4.5 : 1"],
        ["Thành phần giao diện, biểu tượng, viền input", "3 : 1", "—"],
        ["Logo và chữ trang trí thuần tuý", "Không yêu cầu", "Không yêu cầu"],
      ],
    },
    faqs: [
      {
        question: "Nên nhắm tới AA hay AAA?",
        answer:
          "AA là mức tối thiểu mà hầu hết quy định pháp lý và tiêu chuẩn doanh nghiệp yêu cầu, và là mục tiêu thực tế cho phần lớn giao diện. AAA khắt khe hơn và không phải lúc nào cũng khả thi với mọi màu thương hiệu; hãy dùng AAA cho nội dung đọc dài (bài viết, tài liệu) nếu có thể.",
      },
      {
        question: "Màu có độ trong suốt (alpha) được tính thế nào?",
        answer:
          "Màu chữ có alpha nhỏ hơn 1 sẽ được trộn lên màu nền trước khi tính tỉ lệ, vì đó mới là màu mắt người thực sự nhìn thấy. Màu nền có alpha được hiểu là đã nằm trên nền trắng của trang.",
      },
      {
        question: "Tỉ lệ tương phản WCAG có hoàn hảo không?",
        answer:
          "Công thức WCAG 2.x là tiêu chuẩn hiện hành nhưng đã biết là chưa phản ánh tốt với một số cặp màu (đặc biệt chữ sáng trên nền tối). Chuẩn APCA trong bản WCAG 3 đang được phát triển để cải thiện; trong lúc đó, WCAG 2.x vẫn là thước đo được công nhận về mặt tuân thủ.",
      },
    ],
  },

  // 39. JSON ↔ YAML ↔ TOML Converter
  "data-format-converter": {
    toolName: "Chuyển đổi JSON ↔ YAML ↔ TOML",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "JSON, YAML và TOML cùng mô tả dữ liệu có cấu trúc nhưng mỗi định dạng đảm nhiệm một vai trò: JSON cho API, YAML cho cấu hình hạ tầng (Kubernetes, GitHub Actions, Docker Compose) và TOML cho cấu hình ứng dụng (Cargo, pyproject.toml). Khi chuyển giữa chúng, bạn dễ gặp lỗi thụt lề hoặc nháy kép. Công cụ này phân tích đầu vào bằng thư viện `yaml` và `smol-toml` rồi xuất sang định dạng đích, 100% trên trình duyệt nên cấu hình chứa thông tin nhạy cảm không bị gửi đi đâu.",
    features: [
      {
        title: "Chuyển đổi sáu chiều",
        description:
          "Chọn định dạng nguồn và đích bất kỳ trong JSON, YAML, TOML. Nút \"Đổi chiều\" hoán đổi hai định dạng và đưa kết quả hiện tại thành đầu vào mới.",
      },
      {
        title: "Báo lỗi rõ ràng, không làm hỏng dữ liệu",
        description:
          "Lỗi cú pháp được hiển thị cùng thông báo của bộ phân tích. Với TOML, công cụ cảnh báo rõ khi gặp giá trị `null` hoặc khi gốc không phải object, vì TOML không biểu diễn được hai trường hợp này.",
      },
      {
        title: "Tuỳ chỉnh thụt lề, sao chép, tải xuống",
        description:
          "Chọn thụt lề 2 hoặc 4 khoảng trắng, sao chép kết quả hoặc tải về với đúng phần mở rộng (.json, .yaml, .toml). Có thể chia sẻ cấu hình qua liên kết.",
      },
    ],
    cheatsheet: {
      title: "So sánh nhanh ba định dạng",
      description: "Những khác biệt hay gây lỗi khi chuyển đổi qua lại:",
      headers: ["Tính năng", "JSON", "YAML", "TOML"],
      rows: [
        ["Chú thích (comment)", "Không", "Có (#)", "Có (#)"],
        ["Giá trị null", "null", "null / ~", "Không hỗ trợ"],
        ["Kiểu ngày giờ", "Chuỗi", "Có (timestamp)", "Có (native)"],
        ["Gốc là mảng", "Được", "Được", "Không (phải là bảng)"],
        ["Thụt lề có ý nghĩa", "Không", "Có", "Không"],
      ],
    },
    faqs: [
      {
        question: "Chú thích trong YAML/TOML có được giữ lại khi chuyển sang JSON không?",
        answer:
          "Không. JSON không có khái niệm chú thích nên mọi comment bị bỏ đi khi chuyển; chuyển ngược lại từ JSON cũng không thể khôi phục chúng. Hãy giữ bản gốc nếu comment quan trọng.",
      },
      {
        question: "Vì sao chuyển sang TOML báo lỗi null?",
        answer:
          "Đặc tả TOML không có kiểu null. Hãy xoá khoá đó khỏi dữ liệu, hoặc thay bằng chuỗi rỗng / giá trị mặc định phù hợp trước khi chuyển.",
      },
      {
        question: "Ngày giờ trong TOML/YAML sang JSON ra sao?",
        answer:
          "JSON không có kiểu ngày giờ, nên công cụ chuyển chúng thành chuỗi ISO 8601 (ví dụ 2024-01-02T03:04:05.000Z). Số nguyên quá lớn không biểu diễn chính xác trong JSON sẽ được giữ dưới dạng chuỗi.",
      },
    ],
  },

  // 40. WebP / AVIF Image Compressor
  "image-compressor": {
    toolName: "Nén ảnh WebP / AVIF (Image Compressor)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Ảnh thường chiếm phần lớn dung lượng trang web, và chuyển từ PNG/JPEG sang WebP hoặc AVIF có thể giảm kích thước đáng kể mà mắt thường khó nhận ra khác biệt. Thay vì tải ảnh lên một dịch vụ bên thứ ba, công cụ này giải mã ảnh, thu nhỏ (nếu muốn) rồi mã hoá lại bằng `canvas` của chính trình duyệt, nên ảnh — kể cả ảnh nội bộ hay tài liệu nhạy cảm — không bao giờ rời khỏi máy bạn.",
    features: [
      {
        title: "Nhiều định dạng đầu ra",
        description:
          "Xuất ra WebP, AVIF, JPEG hoặc PNG. Công cụ phát hiện khi trình duyệt không mã hoá được định dạng yêu cầu (ví dụ AVIF ở nhiều trình duyệt) và báo rõ thay vì âm thầm cho kết quả khác.",
      },
      {
        title: "Điều chỉnh chất lượng và kích thước",
        description:
          "Thanh chất lượng 1–100 cho các định dạng nén mất dữ liệu, cùng ô giới hạn cạnh dài tối đa để thu nhỏ ảnh theo tỉ lệ. Kết quả cập nhật ngay, hiển thị dung lượng trước/sau và phần trăm tiết kiệm.",
      },
      {
        title: "So sánh trực quan và tải về",
        description:
          "Ảnh gốc và ảnh sau nén hiển thị cạnh nhau (nền ô vuông cho ảnh trong suốt). Tải về với tên tệp có hậu tố -compressed và đúng phần mở rộng.",
      },
    ],
    cheatsheet: {
      title: "Chọn định dạng nào?",
      description: "Gợi ý nhanh theo loại ảnh và mức độ hỗ trợ của trình duyệt:",
      headers: ["Định dạng", "Phù hợp với", "Hỗ trợ trong trình duyệt"],
      rows: [
        ["WebP", "Ảnh chụp và đồ họa web nói chung; hỗ trợ trong suốt", "Hầu hết trình duyệt hiện đại"],
        ["AVIF", "Dung lượng nhỏ nhất ở cùng chất lượng", "Hiển thị rộng rãi, nhưng mã hoá bằng canvas còn hạn chế"],
        ["JPEG", "Ảnh chụp, tương thích tuyệt đối", "Mọi nơi (không có độ trong suốt)"],
        ["PNG", "Ảnh chụp màn hình, logo, đồ họa cần giữ nguyên điểm ảnh", "Mọi nơi (không mất dữ liệu)"],
      ],
    },
    faqs: [
      {
        question: "Vì sao chọn AVIF nhưng kết quả lại là PNG?",
        answer:
          "Mã hoá AVIF bằng canvas.toBlob chỉ có ở một số trình duyệt. Khi không hỗ trợ, trình duyệt tự trả về PNG; công cụ nhận ra điều này và hiện cảnh báo. Hãy thử WebP hoặc JPEG nếu cần ảnh nhỏ.",
      },
      {
        question: "Ảnh có bị tải lên máy chủ không?",
        answer:
          "Không. Tệp được đọc bằng createImageBitmap, vẽ lên canvas và mã hoá lại hoàn toàn trong bộ nhớ trình duyệt. DevForge không có backend nên không có nơi nào để nhận ảnh của bạn.",
      },
      {
        question: "Vì sao ảnh PNG sau nén đôi khi còn lớn hơn ảnh gốc?",
        answer:
          "PNG nén không mất dữ liệu nên trình duyệt không có thanh chất lượng để giảm; nếu ảnh gốc đã được tối ưu bằng công cụ chuyên dụng, kết quả có thể lớn hơn. Hãy thử WebP/JPEG hoặc giảm kích thước ảnh.",
      },
    ],
  },

  // 41. HTTP Status & Header Reference
  "http-reference": {
    toolName: "Tra cứu HTTP Status & Header",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Khi debug API, bạn liên tục phải nhớ sự khác nhau giữa 401 và 403, 301 và 308, hay `Cache-Control` với `ETag`. Công cụ này gom hơn 60 mã trạng thái HTTP và hơn 40 header thông dụng vào một bảng tra cứu có tìm kiếm tức thời: gõ mã, tên hoặc từ khoá mô tả để lọc, bấm vào biểu tượng để sao chép. Dữ liệu được đóng gói sẵn trong ứng dụng nên hoạt động cả khi không có mạng.",
    features: [
      {
        title: "Tìm kiếm tức thời",
        description:
          "Gõ `404`, `redirect`, `cache` hoặc một đoạn mô tả bằng tiếng Việt/Anh để lọc ngay. Lọc nhanh theo nhóm 1xx–5xx hoặc theo header của request/response.",
      },
      {
        title: "Giải thích rõ ràng, có ví dụ",
        description:
          "Mỗi mã trạng thái có mô tả ý nghĩa và tình huống dùng; mỗi header kèm ví dụ giá trị thực tế (Cache-Control, Content-Security-Policy, CORS, HSTS...).",
      },
      {
        title: "Sao chép một chạm",
        description:
          "Sao chép nhanh `404 Not Found` hoặc `Content-Type: application/json; charset=utf-8` vào tài liệu, test hay code review. Có thể chia sẻ liên kết với từ khoá tìm kiếm đã nhập.",
      },
    ],
    cheatsheet: {
      title: "Chọn mã trạng thái nào cho tình huống thường gặp",
      description: "Những cặp mã hay bị nhầm lẫn khi thiết kế API:",
      headers: ["Tình huống", "Mã nên dùng", "Ghi chú"],
      rows: [
        ["Chưa đăng nhập / token sai", "401 Unauthorized", "Kèm header WWW-Authenticate"],
        ["Đã đăng nhập nhưng không đủ quyền", "403 Forbidden", "Khác 401: danh tính đã rõ"],
        ["Tạo tài nguyên thành công", "201 Created", "Kèm header Location"],
        ["Xoá thành công, không trả nội dung", "204 No Content", "Không có thân phản hồi"],
        ["Dữ liệu gửi lên sai quy tắc nghiệp vụ", "422 Unprocessable Content", "400 cho cú pháp sai, 422 cho ngữ nghĩa sai"],
        ["Vượt giới hạn tần suất", "429 Too Many Requests", "Kèm Retry-After"],
        ["Chuyển hướng vĩnh viễn giữ nguyên phương thức", "308 Permanent Redirect", "301 có thể bị đổi POST thành GET"],
      ],
    },
    faqs: [
      {
        question: "Khi nào dùng 401 và khi nào dùng 403?",
        answer:
          "Dùng 401 khi client chưa xác thực hoặc thông tin xác thực không hợp lệ (người dùng cần đăng nhập lại). Dùng 403 khi máy chủ đã biết bạn là ai nhưng bạn không có quyền với tài nguyên đó; đăng nhập lại cũng không giải quyết được.",
      },
      {
        question: "301, 302, 307 và 308 khác nhau thế nào?",
        answer:
          "301 và 308 là chuyển hướng vĩnh viễn, còn 302 và 307 là tạm thời. Cặp 307/308 bắt buộc giữ nguyên phương thức và thân request, trong khi 301/302 trong thực tế thường bị trình duyệt đổi POST thành GET.",
      },
      {
        question: "Danh sách có đầy đủ mọi mã và header không?",
        answer:
          "Đây là bảng tra cứu nhanh các mã và header thường gặp dựa trên các RFC của IETF (RFC 9110 và liên quan), không phải toàn bộ danh bạ IANA. Với các header tuỳ biến (X-...), hãy xem tài liệu của dịch vụ bạn đang dùng.",
      },
    ],
  },

  // 42. URL Parser & Builder
  "url-parser": {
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
  },

  // 43. Structural JSON Diff
  "json-diff": {
    toolName: "So sánh JSON theo cấu trúc (JSON Diff)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "So sánh hai JSON bằng công cụ diff theo dòng thường cho kết quả đầy nhiễu: chỉ cần đổi thứ tự khoá hoặc định dạng lại khoảng trắng, mọi dòng đều bị đánh dấu khác biệt. Công cụ này phân tích cả hai tài liệu rồi so sánh theo cấu trúc: từng khoá, từng giá trị, từng phần tử mảng, và liệt kê chính xác đường dẫn kiểu JSONPath (`$.scripts.test`, `$.tags[2]`) của mỗi thay đổi (thêm, xoá, sửa). Rất hợp để đối chiếu phản hồi API giữa hai phiên bản, file cấu hình hay snapshot test.",
    features: [
      {
        title: "Bỏ qua thứ tự khoá và định dạng",
        description:
          "`{\"a\":1,\"b\":2}` và `{ \"b\": 2, \"a\": 1 }` được coi là giống hệt. Chỉ thay đổi thực sự về dữ liệu mới được báo cáo.",
      },
      {
        title: "Đường dẫn chính xác cho từng thay đổi",
        description:
          "Mỗi dòng kết quả có huy hiệu Thêm / Xoá / Sửa, đường dẫn đầy đủ và giá trị trước → sau với màu phân biệt. Khoá có ký tự đặc biệt được viết dạng `$[\"a-b\"]`.",
      },
      {
        title: "Hai chế độ so sánh mảng",
        description:
          "\"Theo vị trí\" so từng phần tử cùng chỉ số; \"Bỏ qua thứ tự\" coi mảng như tập hợp nên `[1,2,3]` và `[3,2,1]` là giống nhau. Nếu một bên không phải JSON hợp lệ, công cụ chỉ rõ bên nào và thông báo lỗi.",
      },
    ],
    cheatsheet: {
      title: "Cách đọc đường dẫn thay đổi",
      description: "Đường dẫn dùng cú pháp giống JSONPath, bắt đầu từ gốc `$`:",
      headers: ["Đường dẫn", "Ý nghĩa", "Ví dụ"],
      rows: [
        ["$.name", "Khoá `name` ở cấp gốc", "{\"name\":\"a\"}"],
        ["$.user.email", "Khoá lồng nhau", "{\"user\":{\"email\":\"…\"}}"],
        ["$.tags[2]", "Phần tử thứ 3 (chỉ số 2) của mảng", "{\"tags\":[\"a\",\"b\",\"c\"]}"],
        ["$[\"a-b\"]", "Khoá chứa ký tự không phải định danh", "{\"a-b\":1}"],
      ],
    },
    faqs: [
      {
        question: "Khi nào nên dùng chế độ \"Bỏ qua thứ tự\" cho mảng?",
        answer:
          "Khi thứ tự không có ý nghĩa — ví dụ danh sách thẻ, quyền, hay kết quả API không đảm bảo thứ tự. Với dữ liệu mà thứ tự quan trọng (các bước theo trình tự, toạ độ), hãy giữ chế độ \"Theo vị trí\". Ở chế độ bỏ qua thứ tự, phần tử được so khớp theo nội dung nên vị trí trong đường dẫn chỉ mang tính tham khảo.",
      },
      {
        question: "Khác gì so với công cụ So sánh văn bản (Text Diff)?",
        answer:
          "Text Diff so sánh theo dòng/từ/ký tự nên nhạy với định dạng và thứ tự khoá; công cụ này hiểu cấu trúc JSON và chỉ báo cáo khác biệt về dữ liệu. Dùng Text Diff khi bạn quan tâm đến văn bản gốc, dùng JSON Diff khi quan tâm đến ý nghĩa dữ liệu.",
      },
      {
        question: "Số 1 và 1.0 có bị coi là khác nhau không?",
        answer:
          "Không. JSON không phân biệt số nguyên và số thực; cả hai được phân tích thành cùng một số nên được coi là bằng nhau. Chuỗi \"1\" và số 1 thì khác kiểu nên bị báo là thay đổi.",
      },
    ],
  },

  // 44. Number / Byte / Colour Converter
  "unit-converter": {
    toolName: "Đổi số, dung lượng & màu (Unit Converter)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Ba phép đổi lặp đi lặp lại trong lập trình gom vào một công cụ: đổi hệ cơ số (nhị phân, bát phân, thập phân, thập lục phân), đổi đơn vị dung lượng (KB so với KiB) và đổi định dạng màu (HEX, RGB, HSL, OKLCH). Số nguyên được xử lý bằng `BigInt` nên không mất độ chính xác với giá trị lớn hơn 2^53; dung lượng được tính bằng số học nguyên nên không dính lỗi dấu phẩy động; màu OKLCH tính theo ma trận OKLab chuẩn của Björn Ottosson — định dạng màu cảm nhận đồng đều mà CSS hiện đại đã hỗ trợ.",
    features: [
      {
        title: "Hệ cơ số với số nguyên lớn",
        description:
          "Nhập ở bất kỳ hệ nào (BIN/OCT/DEC/HEX, chấp nhận tiền tố 0x, 0b, 0o, dấu âm và dấu gạch dưới), xem ngay cả bốn dạng cùng độ dài bit — chính xác với cả giá trị 64-bit trở lên.",
      },
      {
        title: "Dung lượng SI và IEC song song",
        description:
          "1 GB = 1000 MB còn 1 GiB = 1024 MiB. Bảng hiển thị đồng thời hai hệ để bạn thấy ngay vì sao ổ \"512 GB\" chỉ cho hệ điều hành khoảng 476 GiB; kết quả làm tròn tới 6 chữ số thập phân.",
      },
      {
        title: "Màu qua HEX, RGB, HSL và OKLCH",
        description:
          "Dán bất kỳ định dạng nào (kể cả `oklch(62.8% 0.2577 29.23)` hay tên màu CSS như `rebeccapurple`) và nhận lại cả bốn dạng, kèm ô xem trước màu và nút sao chép.",
      },
    ],
    cheatsheet: {
      title: "SI và IEC: hai cách đếm dung lượng",
      description: "Tiền tố nhị phân (IEC) dùng luỹ thừa của 1024 để tránh nhầm với tiền tố thập phân (SI):",
      headers: ["Đơn vị SI", "Giá trị", "Đơn vị IEC", "Giá trị"],
      rows: [
        ["KB", "1 000 B", "KiB", "1 024 B"],
        ["MB", "1 000 000 B", "MiB", "1 048 576 B"],
        ["GB", "10^9 B", "GiB", "1 073 741 824 B"],
        ["TB", "10^12 B", "TiB", "1 099 511 627 776 B"],
      ],
    },
    faqs: [
      {
        question: "Vì sao dùng BigInt thay vì Number cho đổi cơ số?",
        answer:
          "Number của JavaScript là số thực 64-bit nên chỉ biểu diễn chính xác số nguyên tới 2^53. Với giá trị lớn hơn (ID 64-bit, hash, địa chỉ bộ nhớ), Number làm tròn âm thầm. BigInt cho kết quả chính xác với số nguyên lớn tuỳ ý.",
      },
      {
        question: "OKLCH khác HSL ở điểm nào và vì sao nên dùng?",
        answer:
          "HSL không cảm nhận đồng đều: hai màu cùng độ sáng L trong HSL có thể trông sáng tối rất khác nhau (vàng so với xanh dương). OKLCH có độ sáng cảm nhận đồng đều nên tạo bảng màu và gradient mượt hơn, và đã được CSS Color Level 4 hỗ trợ, Tailwind v4 cũng dùng nó cho bảng màu mặc định.",
      },
      {
        question: "Vì sao màu OKLCH chuyển lại có thể lệch 1 đơn vị RGB?",
        answer:
          "Phép biến đổi qua OKLCH làm tròn hệ số nên khi quy về RGB 8-bit có thể lệch ±1. Màu nằm ngoài gam sRGB (độ bão hoà quá cao) sẽ bị cắt về giá trị biên gần nhất.",
      },
    ],
  },

  // 45. Cron Expression Generator
  "cron-generator": {
    toolName: "Tạo biểu thức Cron (Cron Generator)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Viết biểu thức Cron bằng tay dễ nhầm — đặc biệt là thứ tự năm trường và sự khác nhau giữa `*/15` với `15`. Công cụ này đảo ngược quy trình của Cron Visualizer: bạn chọn lịch bằng giao diện (mọi giá trị, mỗi N, giá trị cụ thể hoặc khoảng cho từng trường phút, giờ, ngày, tháng, thứ) và công cụ sinh ra biểu thức, kèm diễn giải bằng ngôn ngữ tự nhiên và năm lần chạy kế tiếp tính theo UTC. Bạn cũng có thể dán một biểu thức có sẵn để chỉnh sửa trực quan.",
    features: [
      {
        title: "Bốn kiểu chọn cho mỗi trường",
        description:
          "Mọi giá trị (`*`), mỗi N (`*/N`), giá trị cụ thể (`1,15,30`) hoặc khoảng (`9-17`). Giá trị vượt phạm vi được tự kẹp lại nên biểu thức sinh ra luôn hợp lệ.",
      },
      {
        title: "Diễn giải và lịch chạy kế tiếp",
        description:
          "Biểu thức được dịch sang tiếng Việt/Anh dễ đọc và hiển thị năm lần chạy tiếp theo, giúp bạn xác nhận lịch đúng ý trước khi dán vào crontab hay CI.",
      },
      {
        title: "Dán để chỉnh sửa, mẫu có sẵn",
        description:
          "Dán biểu thức 5 trường để nạp ngược vào các ô chọn (hỗ trợ `*`, `*/N`, `a-b`, `a,b,c`), hoặc bấm mẫu nhanh như \"Mỗi 15 phút\", \"Giờ hành chính\". Biểu thức dùng cú pháp phức tạp hơn sẽ được báo rõ là chưa hỗ trợ.",
      },
    ],
    cheatsheet: {
      title: "Năm trường của biểu thức Cron",
      description: "Thứ tự và phạm vi giá trị của biểu thức Cron chuẩn 5 trường:",
      headers: ["Vị trí", "Trường", "Phạm vi"],
      rows: [
        ["1", "Phút", "0–59"],
        ["2", "Giờ", "0–23"],
        ["3", "Ngày trong tháng", "1–31"],
        ["4", "Tháng", "1–12"],
        ["5", "Thứ trong tuần", "0–6 (0 = Chủ nhật)"],
      ],
    },
    faqs: [
      {
        question: "Vì sao lịch chạy hiển thị theo UTC?",
        answer:
          "Hầu hết máy chủ và dịch vụ CI (GitHub Actions, Kubernetes CronJob) chạy Cron theo UTC. Hiển thị theo UTC giúp bạn tránh nhầm lẫn múi giờ; nếu cần xem theo giờ địa phương, hãy dùng công cụ Trình mô phỏng lịch Cron với bộ chọn múi giờ.",
      },
      {
        question: "Nếu chọn cả \"Ngày trong tháng\" và \"Thứ trong tuần\" thì sao?",
        answer:
          "Với Cron truyền thống, khi cả hai trường đều không phải `*`, lệnh chạy khi MỘT TRONG HAI điều kiện thoả (phép OR), không phải cả hai. Đây là điểm gây bất ngờ phổ biến; nếu muốn \"thứ Hai đầu tiên của tháng\" hãy kiểm tra thêm trong script.",
      },
      {
        question: "Tôi cần cú pháp như `L`, `#` hay `?` (Quartz) thì sao?",
        answer:
          "Công cụ sinh biểu thức Cron chuẩn 5 trường của Unix. Các ký tự mở rộng của Quartz/Spring thuộc dialect khác nên chưa được hỗ trợ ở chế độ chọn trực quan.",
      },
    ],
  },

  // 46. chmod Permission Calculator
  "chmod-calculator": {
    toolName: "Máy tính quyền chmod (chmod Calculator)",
    category: "Nhóm Bảo mật (Security)",
    overview:
      "Quyền tệp Unix gồm ba nhóm (chủ sở hữu, nhóm, người khác) và ba quyền (đọc, ghi, thực thi), thường được viết ở dạng bát phân như `755` hoặc ký hiệu như `rwxr-xr-x`. Việc quy đổi trong đầu rất dễ sai, và một con số sai (nổi tiếng là `chmod 777`) có thể mở toang lỗ hổng bảo mật. Công cụ này cho bạn tick ô quyền, đổi qua lại hai dạng biểu diễn theo cả hai chiều, hỗ trợ các bit đặc biệt setuid/setgid/sticky, sinh sẵn lệnh `chmod` và cảnh báo khi cấu hình có rủi ro.",
    features: [
      {
        title: "Đồng bộ hai chiều giữa ô tick, bát phân và ký hiệu",
        description:
          "Sửa bất kỳ ô nào — tick, số `755` hay chuỗi `rwxr-xr-x` (có hoặc không ký tự loại tệp đứng đầu như trong `ls -l`) — hai ô còn lại cập nhật theo ngay lập tức.",
      },
      {
        title: "Bit đặc biệt setuid, setgid, sticky",
        description:
          "Hiển thị đúng dạng bốn chữ số (`4755`, `1777`) và ký hiệu `s`, `S`, `t`, `T` theo quy ước của `ls`, phân biệt trường hợp có và không có quyền thực thi.",
      },
      {
        title: "Lệnh sẵn dùng và cảnh báo an toàn",
        description:
          "Sinh `chmod 755 file.txt` (có tuỳ chọn `-R`, tự đặt dấu nháy khi đường dẫn có ký tự đặc biệt) và nhắc khi người khác có quyền ghi, khi dùng setuid/setgid hay sticky bit.",
      },
    ],
    cheatsheet: {
      title: "Các mức quyền thường dùng",
      description: "Mỗi chữ số bát phân là tổng của đọc (4) + ghi (2) + thực thi (1):",
      headers: ["Bát phân", "Ký hiệu", "Dùng cho"],
      rows: [
        ["644", "rw-r--r--", "Tệp thường: chủ ghi được, mọi người đọc được"],
        ["755", "rwxr-xr-x", "Thư mục và script thực thi"],
        ["600", "rw-------", "Khoá riêng tư SSH, tệp bí mật"],
        ["700", "rwx------", "Thư mục chỉ chủ sở hữu được truy cập (~/.ssh)"],
        ["1777", "rwxrwxrwt", "Thư mục dùng chung như /tmp (sticky bit)"],
      ],
    },
    faqs: [
      {
        question: "Vì sao không nên dùng chmod 777?",
        answer:
          "777 cấp quyền đọc, ghi và thực thi cho mọi người dùng trên máy. Một tiến trình hoặc tài khoản khác bị chiếm quyền có thể sửa hoặc thay thế tệp của bạn. Hầu như luôn có giải pháp an toàn hơn: đặt đúng chủ sở hữu/nhóm bằng `chown` và dùng 644/755 (hoặc 664/775 khi cần nhóm cùng ghi).",
      },
      {
        question: "Quyền thực thi (x) trên thư mục nghĩa là gì?",
        answer:
          "Với thư mục, `x` là quyền \"đi vào\" (truy cập các mục bên trong và `cd`), còn `r` là quyền liệt kê nội dung. Một thư mục có `r` mà thiếu `x` cho phép xem tên tệp nhưng không truy cập được tệp; vì vậy thư mục thường dùng 755 chứ không phải 644.",
      },
      {
        question: "Sticky bit, setuid và setgid dùng khi nào?",
        answer:
          "Sticky bit trên thư mục (như /tmp) chỉ cho chủ tệp xoá hoặc đổi tên tệp của mình. setuid/setgid trên tệp thực thi chạy chương trình với quyền của chủ sở hữu/nhóm (ví dụ `passwd`); chúng rất nhạy cảm về bảo mật nên chỉ dùng khi thật cần và với chương trình được kiểm chứng.",
      },
    ],
  },
};

