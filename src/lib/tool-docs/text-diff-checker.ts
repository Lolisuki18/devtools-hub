import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "So sánh văn bản & Tìm khác biệt (Text Diff Checker)",
    category: "Nhóm Văn bản (Text)",
    overview:
      "So sánh hai phiên bản văn bản (Text Diff) là nghiệp vụ cốt lõi trong kiểm soát phiên bản (Version Control - Git), đánh giá mã nguồn (Code Review) và đối soát tài liệu pháp lý. Tiện ích Text Diff Checker của Verdbench được xây dựng dựa trên thuật toán Eugene Myers Diff (thuật toán nền tảng của lệnh 'git diff'), cho phép bạn so sánh hai đoạn văn bản hoặc mã nguồn với độ chính xác tuyệt đối. Hỗ trợ hiển thị dạng phân chia hai cột (Split View) hoặc dạng hợp nhất (Unified View), cùng 3 mức độ chi tiết (so sánh theo dòng, theo từ hoặc theo từng ký tự).",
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
        question: "Đoạn Unified Diff sao chép từ Verdbench có áp dụng được vào Git không?",
        answer:
          "Có. Định dạng Unified Diff sao chép từ công cụ tuân thủ chặt chẽ định dạng patch tiêu chuẩn. Bạn có thể lưu đoạn diff vào một tệp tin `changes.patch` và chạy lệnh `git apply changes.patch` trong terminal để áp dụng trực tiếp các thay đổi vào dự án.",
      },
      {
        question: "Dữ liệu hai đoạn văn bản của tôi có được lưu trên máy chủ không?",
        answer:
          "Không. Quá trình tính toán diff được thực thi 100% bằng thư viện JavaScript thuần trong trình duyệt của bạn. Không có bất kỳ dòng chữ nào được gửi lên mạng, đảm bảo an toàn tuyệt đối cho tài liệu nội bộ và mã nguồn thương mại bí mật.",
      },
    ],
  };
