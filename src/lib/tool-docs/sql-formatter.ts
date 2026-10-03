import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Định dạng SQL (SQL Formatter)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "Câu SQL sinh ra từ ORM, log truy vấn chậm hay dán từ một đoạn chat thường nằm gọn trên một dòng dài dằng dặc, rất khó đọc và khó review. Công cụ này tách SELECT / FROM / WHERE / JOIN thành từng khối có thụt lề, viết hoa từ khoá theo ý bạn và hỗ trợ cú pháp riêng của nhiều hệ quản trị (PostgreSQL, MySQL, SQL Server, Oracle, BigQuery, Snowflake…). Chiều ngược lại, chế độ \"Nén 1 dòng\" loại bỏ chú thích và khoảng trắng thừa để nhúng câu lệnh vào chuỗi mã nguồn hoặc log. Mọi thứ chạy trong trình duyệt nên truy vấn chứa tên bảng, dữ liệu nhạy cảm không bị gửi đi đâu.",
  features: [
    {
      title: "Làm đẹp theo từng hệ quản trị",
      description:
        "Chọn dialect (PostgreSQL, MySQL, MariaDB, SQLite, T-SQL, PL/SQL, BigQuery, Snowflake, Redshift, Spark, Trino) để toán tử và từ khoá riêng như `->>`, `ILIKE`, `TOP`, `QUALIFY` được nhận diện đúng. Tuỳ chọn viết HOA / thường / giữ nguyên từ khoá, thụt lề 2 hoặc 4 dấu cách hoặc Tab, và số dòng trống giữa các câu lệnh.",
    },
    {
      title: "Nén an toàn thành một dòng",
      description:
        "Loại bỏ chú thích `--` và `/* */`, gộp khoảng trắng nhưng không bao giờ đụng vào chuỗi `'…'` hay định danh trong `\"…\"`, `` `…` ``, `[…]`. Hiển thị phần trăm kích thước tiết kiệm được.",
    },
    {
      title: "Thả tệp, chia sẻ và tải về",
      description:
        "Thả tệp `.sql` vào ô nhập, tô màu cú pháp kết quả, sao chép hoặc tải về `query.sql`. Cấu hình (dialect, kiểu chữ, thụt lề) được nhớ trong trình duyệt và đi kèm liên kết chia sẻ.",
    },
  ],
  cheatsheet: {
    title: "Quy ước trình bày SQL dễ đọc",
    description: "Những thói quen giúp truy vấn dài vẫn dễ review:",
    headers: ["Quy ước", "Ví dụ", "Lý do"],
    rows: [
      ["Mỗi mệnh đề một dòng", "SELECT / FROM / WHERE / GROUP BY", "Nhìn lướt là thấy cấu trúc truy vấn"],
      ["Mỗi cột một dòng", "SELECT a, b, c → mỗi cột một dòng", "Diff Git theo từng cột, dễ thêm/xoá"],
      ["Từ khoá viết HOA", "SELECT … FROM …", "Phân biệt từ khoá với tên bảng/cột"],
      ["AND/OR đầu dòng", "AND y = 2 nằm ở đầu dòng mới", "Dễ comment tạm một điều kiện"],
      ["Alias rõ nghĩa", "orders o JOIN customers c", "Tránh nhập nhằng cột trùng tên"],
    ],
  },
  faqs: [
    {
      question: "Định dạng có làm thay đổi ý nghĩa câu lệnh không?",
      answer:
        "Không. Chỉ khoảng trắng, xuống dòng và (tuỳ chọn) kiểu chữ của từ khoá thay đổi. Nội dung chuỗi và tên định danh được giữ nguyên. Tuy vậy, hãy chạy thử các câu lệnh quan trọng sau khi định dạng, nhất là với dialect ít gặp.",
    },
    {
      question: "Vì sao báo lỗi khi định dạng?",
      answer:
        "Bộ định dạng cần phân tách được câu lệnh thành token; chuỗi hoặc chú thích bị bỏ ngỏ (ví dụ thiếu dấu nháy đóng) sẽ gây lỗi. Công cụ không kiểm tra ngữ nghĩa (tên bảng đúng hay sai), chỉ kiểm tra cú pháp ở mức token.",
    },
    {
      question: "Nén SQL có an toàn khi chuỗi chứa dấu `--`?",
      answer:
        "Có. Bộ nén nhận biết chuỗi và định danh được đặt trong dấu nháy nên `'a -- b'` được giữ nguyên, chỉ chú thích thật sự mới bị loại.",
    },
    {
      question: "Khác gì công cụ SQL Explain Visualizer?",
      answer:
        "SQL Explain Visualizer đọc kế hoạch thực thi (EXPLAIN) để tìm điểm chậm; công cụ này chỉ chỉnh hình thức của câu lệnh SQL. Hai công cụ thường dùng nối tiếp nhau khi tối ưu truy vấn.",
    },
  ],
};
