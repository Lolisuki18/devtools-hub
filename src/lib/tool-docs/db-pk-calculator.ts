import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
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
  };
