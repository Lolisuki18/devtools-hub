export type StatusClass = "1xx" | "2xx" | "3xx" | "4xx" | "5xx";

export interface HttpStatus {
  code: number;
  name: string;
  vi: string;
  en: string;
}

export interface HttpHeader {
  name: string;
  kind: "request" | "response" | "both";
  example: string;
  vi: string;
  en: string;
}

export function getStatusClass(code: number): StatusClass {
  return `${Math.floor(code / 100)}xx` as StatusClass;
}

export const HTTP_STATUSES: HttpStatus[] = [
  { code: 100, name: "Continue", vi: "Máy chủ đã nhận phần đầu request; client có thể gửi tiếp phần thân.", en: "The server received the request headers; the client may send the body." },
  { code: 101, name: "Switching Protocols", vi: "Máy chủ đồng ý chuyển giao thức (ví dụ nâng cấp lên WebSocket).", en: "The server agrees to switch protocols (e.g. upgrade to WebSocket)." },
  { code: 102, name: "Processing", vi: "WebDAV: máy chủ đang xử lý, chưa có phản hồi cuối cùng.", en: "WebDAV: the server is still processing; no final response yet." },
  { code: 103, name: "Early Hints", vi: "Gửi sớm các header Link để trình duyệt preload tài nguyên trong lúc máy chủ chuẩn bị phản hồi.", en: "Sends early Link headers so the browser can preload resources while the server prepares the response." },
  { code: 200, name: "OK", vi: "Request thành công; nội dung phụ thuộc vào phương thức (GET trả tài nguyên, POST trả kết quả).", en: "The request succeeded; the content depends on the method." },
  { code: 201, name: "Created", vi: "Đã tạo tài nguyên mới, thường kèm header Location trỏ tới tài nguyên đó.", en: "A new resource was created, usually with a Location header pointing at it." },
  { code: 202, name: "Accepted", vi: "Đã nhận request nhưng chưa xử lý xong (xử lý bất đồng bộ).", en: "The request was accepted but processing is not finished (asynchronous)." },
  { code: 203, name: "Non-Authoritative Information", vi: "Nội dung đã bị proxy chỉnh sửa so với bản gốc.", en: "The content was modified by a proxy compared to the origin response." },
  { code: 204, name: "No Content", vi: "Thành công nhưng không có nội dung trả về (hay dùng cho DELETE/PUT).", en: "Success with no body to return (common for DELETE/PUT)." },
  { code: 205, name: "Reset Content", vi: "Thành công; client nên đặt lại form/giao diện đã gửi.", en: "Success; the client should reset the form or view that sent the request." },
  { code: 206, name: "Partial Content", vi: "Trả một phần nội dung theo header Range (tải tiếp, stream video).", en: "Returns part of the content per the Range header (resumable downloads, video streaming)." },
  { code: 207, name: "Multi-Status", vi: "WebDAV: nhiều kết quả riêng lẻ trong một phản hồi.", en: "WebDAV: several independent results in one response." },
  { code: 208, name: "Already Reported", vi: "WebDAV: các thành viên đã được liệt kê ở phản hồi trước.", en: "WebDAV: members were already enumerated in a previous reply." },
  { code: 226, name: "IM Used", vi: "Máy chủ trả kết quả của một phép delta áp lên tài nguyên hiện tại.", en: "The server returns the result of instance manipulations (delta encoding)." },
  { code: 300, name: "Multiple Choices", vi: "Có nhiều lựa chọn cho tài nguyên; client cần chọn một.", en: "Several representations exist; the client must pick one." },
  { code: 301, name: "Moved Permanently", vi: "Tài nguyên đã chuyển vĩnh viễn sang URL mới; công cụ tìm kiếm cập nhật chỉ mục.", en: "The resource moved permanently to a new URL; search engines update their index." },
  { code: 302, name: "Found", vi: "Chuyển hướng tạm thời; client vẫn dùng URL cũ cho lần sau.", en: "Temporary redirect; clients keep using the original URL." },
  { code: 303, name: "See Other", vi: "Chuyển hướng sang URL khác bằng GET (thường sau khi POST thành công).", en: "Redirects to another URL using GET (often after a successful POST)." },
  { code: 304, name: "Not Modified", vi: "Bản cache của client vẫn còn hợp lệ, không cần tải lại (dùng ETag/If-None-Match).", en: "The client's cached copy is still valid (ETag / If-None-Match)." },
  { code: 307, name: "Temporary Redirect", vi: "Chuyển hướng tạm thời và giữ nguyên phương thức + thân request.", en: "Temporary redirect that preserves the method and body." },
  { code: 308, name: "Permanent Redirect", vi: "Chuyển hướng vĩnh viễn và giữ nguyên phương thức + thân request.", en: "Permanent redirect that preserves the method and body." },
  { code: 400, name: "Bad Request", vi: "Request sai cú pháp hoặc dữ liệu không hợp lệ nên máy chủ từ chối xử lý.", en: "Malformed syntax or invalid data; the server refuses to process it." },
  { code: 401, name: "Unauthorized", vi: "Chưa xác thực hoặc thông tin đăng nhập sai; cần gửi lại credentials hợp lệ.", en: "Missing or invalid authentication; send valid credentials." },
  { code: 402, name: "Payment Required", vi: "Dành riêng cho thanh toán; một số API dùng khi hết hạn mức/gói.", en: "Reserved for payments; some APIs use it for exhausted quota or plans." },
  { code: 403, name: "Forbidden", vi: "Đã xác thực nhưng không có quyền truy cập tài nguyên này.", en: "Authenticated but not allowed to access this resource." },
  { code: 404, name: "Not Found", vi: "Không tìm thấy tài nguyên tại URL này.", en: "No resource was found at this URL." },
  { code: 405, name: "Method Not Allowed", vi: "Phương thức HTTP không được hỗ trợ cho URL này (xem header Allow).", en: "The HTTP method is not supported for this URL (see the Allow header)." },
  { code: 406, name: "Not Acceptable", vi: "Không có nội dung khớp với header Accept* của client.", en: "No content matches the client's Accept* headers." },
  { code: 407, name: "Proxy Authentication Required", vi: "Cần xác thực với proxy trước khi tiếp tục.", en: "Authenticate with the proxy before continuing." },
  { code: 408, name: "Request Timeout", vi: "Máy chủ chờ request quá lâu nên đóng kết nối.", en: "The server timed out waiting for the request." },
  { code: 409, name: "Conflict", vi: "Xung đột với trạng thái hiện tại của tài nguyên (ví dụ cập nhật đồng thời, trùng khóa).", en: "Conflicts with the current state of the resource (concurrent update, duplicate key)." },
  { code: 410, name: "Gone", vi: "Tài nguyên đã bị xóa vĩnh viễn và sẽ không quay lại.", en: "The resource was permanently removed and will not return." },
  { code: 411, name: "Length Required", vi: "Thiếu header Content-Length bắt buộc.", en: "A Content-Length header is required." },
  { code: 412, name: "Precondition Failed", vi: "Điều kiện trong header If-* không thỏa mãn.", en: "A condition in an If-* header was not met." },
  { code: 413, name: "Content Too Large", vi: "Thân request lớn hơn giới hạn máy chủ chấp nhận.", en: "The request body exceeds what the server accepts." },
  { code: 414, name: "URI Too Long", vi: "URL dài hơn giới hạn máy chủ xử lý.", en: "The URL is longer than the server will process." },
  { code: 415, name: "Unsupported Media Type", vi: "Kiểu nội dung (Content-Type) của request không được hỗ trợ.", en: "The request's Content-Type is not supported." },
  { code: 416, name: "Range Not Satisfiable", vi: "Giá trị header Range nằm ngoài kích thước tài nguyên.", en: "The Range header lies outside the resource's size." },
  { code: 417, name: "Expectation Failed", vi: "Không đáp ứng được yêu cầu trong header Expect.", en: "The expectation in the Expect header cannot be met." },
  { code: 418, name: "I'm a teapot", vi: "Cổ điển từ RFC 1798 (cá tháng Tư): máy chủ là ấm trà và không pha cà phê.", en: "April Fools' RFC 1798 classic: the server is a teapot and refuses to brew coffee." },
  { code: 421, name: "Misdirected Request", vi: "Request được gửi tới máy chủ không thể tạo phản hồi cho nó.", en: "The request was sent to a server that cannot produce a response for it." },
  { code: 422, name: "Unprocessable Content", vi: "Cú pháp đúng nhưng nội dung sai về ngữ nghĩa (lỗi validate).", en: "Syntactically valid but semantically wrong (validation errors)." },
  { code: 423, name: "Locked", vi: "WebDAV: tài nguyên đang bị khóa.", en: "WebDAV: the resource is locked." },
  { code: 424, name: "Failed Dependency", vi: "WebDAV: thất bại vì một request phụ thuộc đã lỗi.", en: "WebDAV: failed because a dependent request failed." },
  { code: 425, name: "Too Early", vi: "Máy chủ từ chối xử lý request có nguy cơ bị phát lại (TLS early data).", en: "The server won't process a request that might be replayed (TLS early data)." },
  { code: 426, name: "Upgrade Required", vi: "Client phải nâng cấp giao thức (xem header Upgrade).", en: "The client must upgrade protocols (see the Upgrade header)." },
  { code: 428, name: "Precondition Required", vi: "Máy chủ yêu cầu request có điều kiện (If-Match) để tránh ghi đè nhầm.", en: "The server requires a conditional request (If-Match) to prevent lost updates." },
  { code: 429, name: "Too Many Requests", vi: "Vượt giới hạn tần suất (rate limit); xem header Retry-After.", en: "Rate limit exceeded; see the Retry-After header." },
  { code: 431, name: "Request Header Fields Too Large", vi: "Header của request quá lớn.", en: "The request headers are too large." },
  { code: 451, name: "Unavailable For Legal Reasons", vi: "Bị chặn vì lý do pháp lý (kiểm duyệt, lệnh tòa).", en: "Blocked for legal reasons (censorship, court order)." },
  { code: 500, name: "Internal Server Error", vi: "Lỗi không xác định phía máy chủ.", en: "A generic, unexpected server-side error." },
  { code: 501, name: "Not Implemented", vi: "Máy chủ chưa hỗ trợ chức năng/phương thức được yêu cầu.", en: "The server does not support the requested functionality or method." },
  { code: 502, name: "Bad Gateway", vi: "Gateway/proxy nhận phản hồi không hợp lệ từ máy chủ upstream.", en: "A gateway or proxy got an invalid response from the upstream server." },
  { code: 503, name: "Service Unavailable", vi: "Máy chủ tạm thời quá tải hoặc đang bảo trì; có thể kèm Retry-After.", en: "Temporarily overloaded or under maintenance; may include Retry-After." },
  { code: 504, name: "Gateway Timeout", vi: "Gateway/proxy chờ máy chủ upstream quá thời gian cho phép.", en: "A gateway or proxy timed out waiting for the upstream server." },
  { code: 505, name: "HTTP Version Not Supported", vi: "Phiên bản HTTP của request không được hỗ trợ.", en: "The HTTP version used is not supported." },
  { code: 507, name: "Insufficient Storage", vi: "WebDAV: máy chủ hết dung lượng để hoàn tất request.", en: "WebDAV: the server lacks storage to complete the request." },
  { code: 508, name: "Loop Detected", vi: "WebDAV: phát hiện vòng lặp khi xử lý request.", en: "WebDAV: an infinite loop was detected while processing." },
  { code: 511, name: "Network Authentication Required", vi: "Cần xác thực để truy cập mạng (captive portal Wi-Fi).", en: "Authentication is required to gain network access (captive portal)." },
];

export const HTTP_HEADERS: HttpHeader[] = [
  { name: "Accept", kind: "request", example: "application/json, text/plain;q=0.8", vi: "Kiểu nội dung client có thể xử lý, kèm trọng số q.", en: "Content types the client can handle, with q-weights." },
  { name: "Accept-Encoding", kind: "request", example: "gzip, br", vi: "Các thuật toán nén client hỗ trợ.", en: "Compression algorithms the client supports." },
  { name: "Accept-Language", kind: "request", example: "vi-VN,vi;q=0.9,en;q=0.8", vi: "Ngôn ngữ ưu tiên của người dùng.", en: "The user's preferred languages." },
  { name: "Authorization", kind: "request", example: "Bearer eyJhbGciOi...", vi: "Thông tin xác thực (Bearer token, Basic...).", en: "Credentials (Bearer token, Basic, ...)." },
  { name: "Cache-Control", kind: "both", example: "public, max-age=31536000, immutable", vi: "Chỉ thị cache cho trình duyệt và proxy (max-age, no-store, no-cache...).", en: "Caching directives for browsers and proxies (max-age, no-store, no-cache, ...)." },
  { name: "Connection", kind: "both", example: "keep-alive", vi: "Điều khiển kết nối có được giữ mở sau request hay không.", en: "Controls whether the connection stays open after the request." },
  { name: "Content-Disposition", kind: "response", example: "attachment; filename=\"report.pdf\"", vi: "Cho trình duyệt hiển thị inline hay tải về, cùng tên file gợi ý.", en: "Tells the browser to display inline or download, with a suggested filename." },
  { name: "Content-Encoding", kind: "response", example: "gzip", vi: "Thuật toán nén đã áp dụng cho thân phản hồi.", en: "The compression applied to the response body." },
  { name: "Content-Length", kind: "both", example: "348", vi: "Kích thước thân message tính bằng byte.", en: "Size of the message body in bytes." },
  { name: "Content-Security-Policy", kind: "response", example: "default-src 'self'; img-src https:", vi: "Giới hạn nguồn tài nguyên trang được phép tải, giảm rủi ro XSS.", en: "Restricts which sources a page may load, mitigating XSS." },
  { name: "Content-Type", kind: "both", example: "application/json; charset=utf-8", vi: "Kiểu media (MIME) và charset của thân message.", en: "The media (MIME) type and charset of the body." },
  { name: "Cookie", kind: "request", example: "session=abc123; theme=dark", vi: "Các cookie client gửi lên máy chủ.", en: "Cookies the client sends to the server." },
  { name: "Cross-Origin-Opener-Policy", kind: "response", example: "same-origin", vi: "Cô lập cửa sổ trình duyệt khỏi các origin khác.", en: "Isolates the browsing context from other origins." },
  { name: "Cross-Origin-Resource-Policy", kind: "response", example: "same-site", vi: "Chặn origin khác nhúng tài nguyên này.", en: "Prevents other origins from embedding this resource." },
  { name: "ETag", kind: "response", example: "\"33a64df5\"", vi: "Định danh phiên bản tài nguyên, dùng cho cache có điều kiện.", en: "Version identifier of a resource, used for conditional caching." },
  { name: "Host", kind: "request", example: "example.com", vi: "Tên miền (và cổng) máy chủ đích; bắt buộc trong HTTP/1.1.", en: "Target host (and port); required in HTTP/1.1." },
  { name: "If-Modified-Since", kind: "request", example: "Wed, 21 Oct 2026 07:28:00 GMT", vi: "Chỉ trả nội dung nếu đã đổi kể từ thời điểm này, nếu không trả 304.", en: "Only return content if changed since this time, otherwise 304." },
  { name: "If-None-Match", kind: "request", example: "\"33a64df5\"", vi: "So khớp ETag; trả 304 nếu không đổi.", en: "Matches an ETag; returns 304 if unchanged." },
  { name: "Last-Modified", kind: "response", example: "Wed, 21 Oct 2026 07:28:00 GMT", vi: "Thời điểm tài nguyên được sửa lần cuối.", en: "When the resource was last modified." },
  { name: "Location", kind: "response", example: "https://example.com/new", vi: "URL đích của chuyển hướng (3xx) hoặc tài nguyên mới tạo (201).", en: "Target URL of a redirect (3xx) or of a newly created resource (201)." },
  { name: "Origin", kind: "request", example: "https://app.example.com", vi: "Origin phát sinh request, dùng trong CORS.", en: "The origin that initiated the request, used by CORS." },
  { name: "Permissions-Policy", kind: "response", example: "camera=(), geolocation=(self)", vi: "Bật/tắt các API trình duyệt (camera, vị trí...) cho trang và iframe.", en: "Enables or disables browser APIs (camera, geolocation, ...) for the page and iframes." },
  { name: "Referer", kind: "request", example: "https://example.com/page", vi: "URL của trang dẫn tới request (viết sai chính tả từ đặc tả gốc).", en: "URL of the page that led to the request (misspelled in the original spec)." },
  { name: "Referrer-Policy", kind: "response", example: "strict-origin-when-cross-origin", vi: "Quy định lượng thông tin Referer được gửi đi.", en: "Controls how much Referer information is sent." },
  { name: "Retry-After", kind: "response", example: "120", vi: "Thời gian (giây hoặc ngày giờ) nên chờ trước khi thử lại (429/503).", en: "How long to wait before retrying (429/503), in seconds or as a date." },
  { name: "Server", kind: "response", example: "nginx/1.27", vi: "Phần mềm máy chủ xử lý request.", en: "The software handling the request." },
  { name: "Set-Cookie", kind: "response", example: "id=a3fWa; HttpOnly; Secure; SameSite=Lax", vi: "Đặt cookie trên client, kèm các cờ bảo mật.", en: "Sets a cookie on the client, with security flags." },
  { name: "Strict-Transport-Security", kind: "response", example: "max-age=63072000; includeSubDomains; preload", vi: "Buộc trình duyệt chỉ dùng HTTPS cho domain này (HSTS).", en: "Forces the browser to use HTTPS only for this domain (HSTS)." },
  { name: "Transfer-Encoding", kind: "response", example: "chunked", vi: "Cách truyền thân message, ví dụ theo từng chunk.", en: "How the body is transferred, e.g. chunked." },
  { name: "User-Agent", kind: "request", example: "Mozilla/5.0 (...)", vi: "Chuỗi nhận diện ứng dụng/trình duyệt gửi request.", en: "Identifies the client application or browser." },
  { name: "Vary", kind: "response", example: "Accept-Encoding, Origin", vi: "Liệt kê header request ảnh hưởng tới phản hồi, để cache phân biệt.", en: "Lists request headers that affect the response, so caches can key on them." },
  { name: "WWW-Authenticate", kind: "response", example: "Bearer realm=\"api\"", vi: "Cho client biết cách xác thực khi nhận 401.", en: "Tells the client how to authenticate after a 401." },
  { name: "X-Content-Type-Options", kind: "response", example: "nosniff", vi: "Cấm trình duyệt tự đoán MIME type, giảm rủi ro tấn công nhầm kiểu.", en: "Stops the browser from MIME-sniffing, reducing content-type confusion attacks." },
  { name: "X-Forwarded-For", kind: "request", example: "203.0.113.7, 198.51.100.2", vi: "Chuỗi IP gốc của client khi đi qua proxy/load balancer.", en: "Original client IP chain when passing through proxies or load balancers." },
  { name: "X-Frame-Options", kind: "response", example: "DENY", vi: "Chặn trang bị nhúng vào iframe (chống clickjacking).", en: "Prevents the page from being framed (anti-clickjacking)." },
  { name: "Access-Control-Allow-Origin", kind: "response", example: "https://app.example.com", vi: "Origin được phép đọc phản hồi (CORS).", en: "The origin allowed to read the response (CORS)." },
  { name: "Access-Control-Allow-Methods", kind: "response", example: "GET, POST, PUT", vi: "Các phương thức được phép trong preflight CORS.", en: "Methods allowed in a CORS preflight." },
  { name: "Access-Control-Allow-Headers", kind: "response", example: "Content-Type, Authorization", vi: "Các header request được phép trong CORS.", en: "Request headers allowed in CORS." },
  { name: "Range", kind: "request", example: "bytes=0-1023", vi: "Xin một đoạn của tài nguyên (tải tiếp, stream).", en: "Requests part of a resource (resumable downloads, streaming)." },
  { name: "Allow", kind: "response", example: "GET, HEAD, OPTIONS", vi: "Các phương thức mà tài nguyên hỗ trợ (đi cùng 405).", en: "Methods supported by the resource (accompanies 405)." },
];

export function filterStatuses(query: string, activeClass: StatusClass | "all"): HttpStatus[] {
  const q = query.trim().toLowerCase();
  return HTTP_STATUSES.filter((s) => {
    if (activeClass !== "all" && getStatusClass(s.code) !== activeClass) return false;
    if (!q) return true;
    return (
      String(s.code).startsWith(q) ||
      s.name.toLowerCase().includes(q) ||
      s.vi.toLowerCase().includes(q) ||
      s.en.toLowerCase().includes(q)
    );
  });
}

export function filterHeaders(query: string, kind: HttpHeader["kind"] | "all"): HttpHeader[] {
  const q = query.trim().toLowerCase();
  return HTTP_HEADERS.filter((h) => {
    if (kind !== "all" && h.kind !== kind && h.kind !== "both") return false;
    if (!q) return true;
    return h.name.toLowerCase().includes(q) || h.vi.toLowerCase().includes(q) || h.en.toLowerCase().includes(q);
  });
}
