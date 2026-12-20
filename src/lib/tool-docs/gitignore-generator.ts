import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Tạo .gitignore (.gitignore Generator)",
  category: "Nhóm Văn bản (Text)",
  overview:
    "Chọn các mẫu cho ngôn ngữ, framework, IDE, hệ điều hành và công cụ bạn dùng, công cụ ghép chúng thành một file .gitignore gọn, mỗi mẫu một khối có chú thích. Dòng trùng giữa các mẫu được bỏ, bạn có thể thêm dòng riêng ở cuối để ghi đè. Các mẫu được đóng gói sẵn nên công cụ chạy hoàn toàn ngoại tuyến, không gọi API nào.",
  features: [
    {
      title: "Hơn 30 mẫu thường dùng",
      description: "Node.js, Python, Java, Kotlin, Go, Rust, .NET, PHP, Ruby, Swift, Dart, C/C++; Next.js, Vite, Angular, Nuxt, Django, Laravel, Rails, Spring Boot; VS Code, JetBrains, Visual Studio, Vim, Eclipse; macOS, Windows, Linux; .env, log, Docker, Terraform và khóa bí mật.",
    },
    {
      title: "Ghép và loại trùng",
      description: "Các mẫu được ghép theo thứ tự bạn chọn. Một dòng đã xuất hiện ở mẫu trước sẽ không lặp lại, và thanh trạng thái cho biết đã bỏ bao nhiêu dòng.",
    },
    {
      title: "Dòng tùy chỉnh ghi đè ở cuối",
      description: "Phần tùy chỉnh luôn nằm cuối file. Quy tắc cuối cùng khớp một đường dẫn sẽ thắng, nên `!giữ-lại-file` ở đây sẽ ghi đè mọi mẫu phía trên.",
    },
    {
      title: "Sao chép, tải về và chia sẻ",
      description: "Sao chép vào clipboard, tải về thành file `.gitignore`, hoặc chia sẻ liên kết chứa danh sách mẫu đã chọn.",
    },
  ],
  cheatsheet: {
    title: "Cú pháp .gitignore",
    description: "Những quy tắc hay gây nhầm lẫn nhất.",
    headers: ["Mẫu", "Ý nghĩa", "Ví dụ"],
    rows: [
      ["name", "Khớp tên ở mọi cấp thư mục", "secret.txt"],
      ["/name", "Chỉ khớp ở thư mục gốc", "/build"],
      ["name/", "Chỉ khớp thư mục", "logs/"],
      ["*.ext", "Mọi file có đuôi đó", "*.log"],
      ["**/name", "Ở mọi cấp, viết tường minh", "**/temp"],
      ["!name", "Phủ định, đưa file trở lại theo dõi", "!.env.example"],
      ["# ...", "Chú thích", "# build output"],
    ],
  },
  faqs: [
    {
      question: "Tôi đã commit file rồi, thêm vào .gitignore mà vẫn bị theo dõi?",
      answer: "Đúng, .gitignore chỉ áp dụng cho file chưa được theo dõi. Chạy `git rm --cached <file>` (hoặc `git rm -r --cached <thư mục>`) rồi commit để Git ngừng theo dõi, file vẫn còn trên đĩa.",
    },
    {
      question: "Vì sao `!.env.example` không có tác dụng?",
      answer: "Git không thể đưa một file trở lại nếu thư mục cha của nó đã bị bỏ qua. Mẫu .env ở đây dùng `.env.*` rồi `!.env.example` cho file ở cùng thư mục nên hoạt động; nếu bạn bỏ cả thư mục thì phải bỏ qua nội dung bằng `dir/*` thay vì `dir/`.",
    },
    {
      question: "Có nên để file khóa như package-lock.json vào .gitignore không?",
      answer: "Thường là không. File khóa giúp mọi người cài đúng cùng phiên bản. Chỉ thư viện dùng làm gói để người khác cài (Dart `pubspec.lock` của package, Rust `Cargo.lock` của thư viện) mới thường bỏ qua file này.",
    },
  ],
};
