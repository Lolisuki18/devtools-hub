import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trực quan hóa PostgreSQL EXPLAIN ANALYZE (Query Plan Visualizer)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Tối ưu hóa truy vấn cơ sở dữ liệu là kỹ năng sống còn của mọi kỹ sư Backend và Database Administrator (DBA). Lệnh `EXPLAIN (ANALYZE, BUFFERS)` trong PostgreSQL cung cấp toàn bộ bức tranh chi tiết về cách bộ lập lịch (Query Planner / Optimizer) quét bảng, chọn thuật toán Join, sắp xếp và sử dụng bộ nhớ đệm RAM. Tuy nhiên, kết quả thô trả về dưới dạng văn bản thụt đầu dòng phức tạp thường rất khó đọc và dễ bỏ sót các điểm nghẽn hiệu năng quan trọng. Công cụ PostgreSQL EXPLAIN ANALYZE Visualizer của Verdbench phân tích cú pháp 100% tại trình duyệt cả 2 định dạng TEXT và JSON, biến dữ liệu thực thi thành sơ đồ cây phân cấp trực quan, tự động làm nổi bật các điểm nghẽn tiêu tốn trên 30% thời gian, phát hiện tình trạng quét toàn bộ bảng (Seq Scan) lãng phí, cảnh báo dữ liệu thống kê lỗi thời (Stale Statistics) và đưa ra các khuyến nghị tối ưu hóa chỉ mục (Index) chuẩn xác nhất.",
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
          "Bạn chỉ cần thêm tùy chọn `FORMAT JSON` vào câu lệnh EXPLAIN: `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) SELECT ...;`. Kết quả trả về sẽ là một chuỗi JSON có cấu trúc đầy đủ, bạn có thể sao chép nguyên văn và dán vào Verdbench để trực quan hóa.",
      },
      {
        question: "Dữ liệu kế hoạch truy vấn của tôi có bị gửi lên máy chủ bên ngoài không?",
        answer:
          "Tuyệt đối không. Kế hoạch thực thi EXPLAIN có thể chứa tên bảng, tên cột và giá trị hằng số nhạy cảm của doanh nghiệp bạn. Vì vậy, công cụ của Verdbench được xây dựng để chạy 100% trong bộ nhớ trình duyệt qua JavaScript. Không có bất kỳ dòng chữ hay dữ liệu nào được truyền tải qua mạng internet.",
      },
    ],
  };
