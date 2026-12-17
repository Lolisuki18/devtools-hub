import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Chuyển fetch sang cURL (fetch to cURL)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "Dán một lệnh fetch() từ code hoặc từ DevTools (Copy as fetch) và nhận ngay lệnh cURL tương đương để chạy trong terminal, đính kèm vào báo cáo lỗi hoặc gửi cho đồng nghiệp. Công cụ đọc giá trị viết thẳng bằng một bộ phân tích riêng, không chạy mã bạn dán, nên an toàn khi dán code lạ. Mọi thứ xử lý trong trình duyệt. Chiều ngược lại (cURL sang code) nằm ở công cụ cURL to Code.",
  features: [
    {
      title: "Đọc được các dạng fetch thường gặp",
      description: "Chuỗi nháy đơn, nháy kép hoặc backtick, khóa không nháy, dấu phẩy cuối, chú thích, `await`, `window.fetch`, nối chuỗi bằng `+` và phần `.then()` phía sau đều được chấp nhận.",
    },
    {
      title: "Body JSON, form và Headers",
      description: "`JSON.stringify({...})` được đổi thành chuỗi JSON gọn, `new URLSearchParams({...})` thành `a=1&b=2` kèm header Content-Type, `new Headers([...])` thành các tham số -H.",
    },
    {
      title: "Trích dẫn an toàn cho shell",
      description: "Mọi đối số được bọc trong nháy đơn, dấu nháy đơn bên trong được thoát đúng kiểu POSIX (`'\\''`), nên dán thẳng vào bash hoặc zsh mà không bị hỏng. Trên PowerShell hãy dùng `curl.exe` và kiểm tra lại dấu nháy.",
    },
    {
      title: "Báo lỗi rõ thay vì đoán",
      description: "Biến, lời gọi hàm và template literal có `${...}` không thể biết giá trị, nên công cụ báo vị trí cần thay bằng giá trị thật. Các tùy chọn không có trong cURL (mode, credentials, cache...) được liệt kê thay vì bị bỏ âm thầm.",
    },
  ],
  cheatsheet: {
    title: "fetch() sang cURL",
    description: "Cách từng phần của fetch được chuyển đổi.",
    headers: ["fetch", "cURL", "Ghi chú"],
    rows: [
      ["method: \"POST\"", "-X POST", "GET không có body thì không in -X"],
      ["headers: { A: \"b\" }", "-H 'A: b'", "Mỗi header một tham số"],
      ["body: \"...\"", "--data-raw '...'", "Giữ nguyên, không đổi @ hay ký tự đặc biệt"],
      ["JSON.stringify(obj)", "--data-raw '{\"a\":1}'", "JSON gọn một dòng"],
      ["new URLSearchParams({...})", "--data-raw 'a=1&b=2'", "Thêm Content-Type form nếu chưa có"],
      ["credentials / mode / cache", "(bỏ qua)", "Không có tương đương trong cURL, được liệt kê"],
    ],
  },
  faqs: [
    {
      question: "Vì sao công cụ không chạy fetch để lấy giá trị biến?",
      answer: "Vì chạy mã dán từ nơi khác là rủi ro, và chính sách bảo mật của trang cũng cấm eval. Bộ phân tích chỉ đọc giá trị viết thẳng. Với biến hoặc hàm, hãy thay bằng giá trị thật rồi dán lại.",
    },
    {
      question: "Tôi dán lệnh từ DevTools (Copy as fetch) thì sao?",
      answer: "Dán được ngay. Các tùy chọn như referrer, mode, credentials sẽ được liệt kê là bị bỏ qua, phần URL, method, headers và body được chuyển sang cURL.",
    },
    {
      question: "Cookie có được giữ không?",
      answer: "Nếu bạn đặt header Cookie thủ công thì có, vì nó là một header thường. Trình duyệt tự gắn cookie khi credentials là include, nhưng giá trị đó không nằm trong lệnh fetch nên cần thêm `-b 'tên=giá trị'` bằng tay.",
    },
  ],
};
