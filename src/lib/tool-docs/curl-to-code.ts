import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Chuyển lệnh cURL sang Code (cURL to Fetch, Axios, HttpClient, Dio, Requests)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Lệnh cURL (Client URL) là tiêu chuẩn toàn cầu để mô tả các yêu cầu mạng HTTP trong tài liệu API và là định dạng mặc định khi bạn click 'Copy as cURL' từ tab Network của Chrome/Firefox DevTools hoặc Postman. Tiện ích cURL to Code của Verdbench chuyển hóa tức thì câu lệnh cURL phức tạp (chứa headers, authorization token, cookies, query parameters, multipart form-data) thành các đoạn mã gọi API chuẩn thành ngữ cho 6 ngôn ngữ & thư viện phổ biến: JavaScript/TypeScript (Fetch API & Axios), C# (.NET HttpClient), Dart/Flutter (Dio & Http), và Python (Requests).",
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
        ["-L, --location", "Follow Redirects", "Tự động đi theo chuyển hướng (3xx)", 'redirect: "follow" / allow_redirects=True'],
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
          "Nhấn F12 mở Chrome DevTools -> Chuyển sang tab **Network** -> Thực hiện một hành động trên trang web để kích hoạt API -> Click chuột phải vào request API muốn lấy -> Chọn **Copy** -> Chọn **Copy as cURL (bash)**. Sau đó dán trực tiếp vào Verdbench để lấy code.",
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
  };
