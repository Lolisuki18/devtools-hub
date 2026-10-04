import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Docker Run sang Docker Compose",
    category: "Nhóm Dữ liệu & DevOps (Data / DevOps)",
    overview:
      "Quản trị hạ tầng container bằng các dòng lệnh 'docker run' thủ công tiềm ẩn nhiều rủi ro: câu lệnh quá dài, khó nhớ, khó chia sẻ giữa các thành viên trong team và không thể đưa vào hệ thống quản lý phiên bản (Git). Công cụ 'Docker Run to Docker Compose' của Verdbench phân tích cú pháp câu lệnh CLI và tự động biên dịch thành file 'docker-compose.yml' hoàn chỉnh với chuẩn thụt lề YAML chính xác. Công cụ xử lý thông minh các cờ cấu hình mạng (networks), ổ đĩa (volumes), biến môi trường (environment), giới hạn tài nguyên (memory, cpus) và hỗ trợ ghép nhiều lệnh docker run thành một file Compose đa dịch vụ.",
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
  };
