import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Chuyển đổi .env ↔ JSON (.env ↔ JSON Converter)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "Tệp `.env` lưu cấu hình dưới dạng KEY=giá trị, còn JSON là dạng mà API, tệp `appsettings.json` hay trình quản lý bí mật của dịch vụ đám mây thường dùng. Công cụ đổi qua lại hai dạng này theo quy ước của dotenv: bỏ qua dòng chú thích, hiểu tiền tố `export`, ngoặc kép đơn và kép, giá trị nhiều dòng (như khóa PEM) và nội suy biến `${VAR}`. Với dự án ASP.NET Core, tên dạng `Logging__LogLevel__Default` có thể được dựng lại thành đối tượng lồng nhau. Mọi thứ chạy trong trình duyệt, không gửi gì lên máy chủ.",
  features: [
    {
      title: "Đọc .env theo quy ước dotenv",
      description:
        "Hiểu `export KEY=value`, khoảng trắng quanh dấu `=`, chú thích cả dòng và chú thích cuối dòng (` # ghi chú`), ngoặc kép đơn (giữ nguyên chữ), ngoặc kép kép (hiểu `\\n`, `\\t`, `\\\"`) và giá trị trải nhiều dòng. Dòng sai cú pháp, biến khai báo trùng và dấu ngoặc không đóng đều được báo kèm số dòng.",
    },
    {
      title: "Nội suy biến",
      description:
        "Khi bật, `${HOST}`, `$HOST` và `${HOST:-mặc-định}` được thay bằng biến khai báo ở phía trên trong cùng tệp. Giá trị trong ngoặc đơn không bị nội suy, và `\\$` giữ nguyên dấu đô la. Biến chưa khai báo được thay bằng chuỗi rỗng và có cảnh báo. Công cụ không bao giờ đọc biến môi trường thật của máy bạn.",
    },
    {
      title: "Dựng đối tượng lồng nhau từ A__B",
      description:
        "Cách đặt tên của ASP.NET Core và nhiều khung làm việc khác dùng hai dấu gạch dưới để biểu diễn cấp lồng (`ConnectionStrings__Default`) và chỉ số mảng (`Hosts__0`). Bật tùy chọn này để đổi chúng thành đối tượng và mảng JSON; chiều ngược lại trải phẳng đối tượng về đúng dạng đó.",
    },
    {
      title: "Ghi .env an toàn",
      description:
        "Khi đổi JSON sang `.env`, tên biến được viết hoa, ký tự không hợp lệ đổi thành `_`, và chỉ những giá trị có khoảng trắng, `#`, ngoặc kép hoặc `$` mới được đặt trong ngoặc. Giá trị chứa `$` được đặt trong ngoặc đơn để trình đọc không nội suy nhầm; kết quả đọc lại bằng chính công cụ này luôn trùng bản gốc.",
    },
  ],
  cheatsheet: {
    title: "Cú pháp dotenv được hỗ trợ",
    description: "Cách công cụ đọc từng kiểu giá trị trong tệp `.env`:",
    headers: ["Dạng viết", "Giá trị đọc được", "Ghi chú"],
    rows: [
      ["KEY=value", "value", "Khoảng trắng hai đầu bị cắt; ` #` bắt đầu chú thích cuối dòng"],
      ["KEY=\"a # b\"", "a # b", "Trong ngoặc kép, `#` và khoảng trắng được giữ nguyên"],
      ["KEY=\"x\\ny\"", "x, xuống dòng, y", "Chỉ ngoặc kép kép hiểu `\\n`, `\\t`, `\\\"`, `\\\\`"],
      ["KEY='x\\ny'", "x\\ny (nguyên văn)", "Ngoặc đơn giữ mọi ký tự, không nội suy"],
      ["URL=${HOST}:80", "giá trị HOST + :80", "Cần bật \"Nội suy biến\"; HOST phải khai báo ở phía trên"],
      ["PORT=${P:-8080}", "8080 nếu P chưa có", "Dạng giá trị mặc định của dotenv-expand"],
    ],
    codeSnippet: {
      title: "Ví dụ .env",
      language: "bash",
      code: "# Cơ sở dữ liệu\nDB_HOST=localhost\nDB_URL=\"postgres://${DB_HOST}:5432/app\"\nexport DEBUG=true # bật khi phát triển",
    },
  },
  faqs: [
    {
      question: "Vì sao mọi giá trị trong JSON đều là chuỗi?",
      answer:
        "Tệp `.env` không có kiểu dữ liệu: `PORT=3000` chỉ là chuỗi \"3000\", và ứng dụng tự đổi sang số khi đọc. Bật \"Nhận số, true/false, null\" nếu bạn muốn JSON có kiểu; mã có số 0 đứng đầu như `007` vẫn được giữ là chuỗi để không mất dữ liệu.",
    },
    {
      question: "Kết quả có giống thư viện dotenv của Node.js không?",
      answer:
        "Công cụ bám theo cùng quy ước (chú thích, ngoặc, `export`, giá trị nhiều dòng, nội suy kiểu dotenv-expand) nhưng không phải bản cài đặt của thư viện nào, và các thư viện cũng khác nhau ở những chi tiết nhỏ. Với tệp quan trọng hãy thử lại bằng đúng thư viện dự án đang dùng.",
    },
    {
      question: "Dán khóa bí mật thật vào đây có an toàn không?",
      answer:
        "Nội dung không rời khỏi trình duyệt, nhưng công cụ nhớ lần nhập gần nhất trong bộ nhớ cục bộ của máy bạn và nút chia sẻ nhúng nội dung vào liên kết. Hãy dùng nút Xóa dữ liệu lưu ở thanh bên sau khi dùng, và không chia sẻ liên kết tạo từ khóa thật.",
    },
    {
      question: "Mảng và đối tượng lồng nhau được ghi sang .env thế nào?",
      answer:
        "Chúng được trải phẳng với hai dấu gạch dưới: `{\"db\":{\"host\":\"x\"},\"tags\":[\"a\",\"b\"]}` thành `DB__HOST=x`, `TAGS__0=a`, `TAGS__1=b`. Đọc lại với tùy chọn dựng đối tượng sẽ cho về cấu trúc ban đầu (tên khóa sẽ viết hoa nếu bạn bật \"Tên viết hoa\").",
    },
  ],
};
