import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trích xuất chữ từ ảnh (Client-side Image OCR - Image to Text)",
    category: "Nhóm Trí tuệ nhân tạo (AI)",
    overview:
      "Nhận dạng ký tự quang học (Optical Character Recognition - OCR) là công nghệ cốt lõi giúp chuyển đổi hình ảnh chứa chữ viết, tài liệu quét, ảnh chụp màn hình mã nguồn hoặc biên lai hóa đơn thành văn bản kỹ thuật số có thể tìm kiếm, chỉnh sửa và sao chép. Thay vì gửi ảnh lên các API đám mây có nguy cơ làm rò rỉ dữ liệu cá nhân, Verdbench tích hợp Tesseract.js — phiên bản WebAssembly của cỗ máy Tesseract OCR mã nguồn mở trứ danh do HP và Google phát triển. Toàn bộ chu trình từ xử lý nhị phân ảnh, trích xuất đường viền chữ cái đến phân tích ngữ nghĩa ngôn ngữ đều được thực thi 100% ngay trong bộ nhớ RAM trình duyệt của bạn, mang lại sự riêng tư tuyệt đối và tốc độ phản hồi tức thì.",
    features: [
      {
        title: "Xử lý 100% Client-Side qua WebAssembly (Tesseract.js)",
        description:
          "Sử dụng engine Tesseract WASM biên dịch chạy trực tiếp trong trình duyệt. Không có bất kỳ byte dữ liệu hình ảnh nào được gửi ra ngoài máy chủ, đảm bảo tuân thủ các tiêu chuẩn bảo mật dữ liệu nghiêm ngặt nhất.",
      },
      {
        title: "Hỗ trợ đa ngôn ngữ bao gồm Tiếng Việt & Mã nguồn lập trình",
        description:
          "Cung cấp gói mô hình ngôn ngữ chuyên sâu cho Tiếng Việt (vie) với đầy đủ thanh dấu Unicode, Tiếng Anh và Code (eng), mô hình song ngữ (eng+vie), Tiếng Nhật (jpn), Tiếng Trung (chi_sim), Tiếng Pháp (fra) và Tiếng Đức (deu).",
      },
      {
        title: "Dán ảnh chụp màn hình trực tiếp từ Clipboard (Ctrl + V)",
        description:
          "Tối ưu hóa quy trình làm việc của lập trình viên: chỉ cần chụp màn hình lỗi terminal, snippet code hoặc tài liệu bằng phím tắt hệ thống rồi nhấn Ctrl+V để nhận dạng ngay mà không cần lưu tệp trung gian.",
      },
      {
        title: "Thanh tiến trình chi tiết & Đo lường độ tự tin (Confidence Score)",
        description:
          "Hiển thị trạng thái tải WebAssembly core, tiến trình nạp tệp từ điển traineddata và tỷ lệ phần trăm nhận dạng theo thời gian thực. Báo cáo điểm số tự tin trung bình, số từ, số dòng và thời gian thực thi.",
      },
      {
        title: "Tích hợp sẵn ảnh mẫu kiểm thử & Xuất file TXT tiện lợi",
        description:
          "Tích hợp sẵn các ảnh mẫu như Hóa đơn bán lẻ tiếng Việt, Đoạn mã TypeScript và Thông số kỹ thuật server để bạn kiểm thử nhanh chỉ với một thao tác nhấp chuột.",
      },
    ],
    cheatsheet: {
      title: "Bảng so sánh và kinh nghiệm tối ưu hóa độ chính xác khi quét OCR",
      headers: ["Yếu tố ảnh hưởng", "Khuyến nghị tốt nhất", "Hệ quả nếu không tối ưu"],
      rows: [
        [
          "Độ phân giải & Chiều cao chữ",
          "Độ phân giải từ 300 DPI trở lên, chiều cao chữ cái tối thiểu 20-30 pixel",
          "Ảnh mờ khiến ký tự tương đồng như 'l', '1', 'I' hoặc 'O', '0' dễ bị nhầm lẫn",
        ],
        [
          "Độ tương phản (Contrast)",
          "Chữ đen rõ nét trên nền trắng sáng hoặc ngược lại, không có hoa văn chìm",
          "Nền gradient hoặc có bóng đổ làm đứt đoạn nét chữ khi chuyển đổi nhị phân",
        ],
        [
          "Góc nghiêng (Skew Angle)",
          "Giữ tài liệu thẳng hàng ngang song song với khung ảnh (độ lệch < 2 độ)",
          "Ảnh bị nghiêng nhiều khiến thuật toán quét dòng cắt nhầm các dòng chữ lân cận",
        ],
        [
          "Ngôn ngữ nhận dạng",
          "Chọn đúng gói ngôn ngữ tương ứng (ví dụ: 'eng+vie' cho hóa đơn song ngữ)",
          "Chọn sai ngôn ngữ sẽ làm mất dấu thanh tiếng Việt hoặc xuất hiện ký tự rác",
        ],
        [
          "Định dạng nén hình ảnh",
          "Nên dùng ảnh PNG hoặc WebP không mất chi tiết (Lossless)",
          "Ảnh JPEG nén cao sinh hạt nhiễu (compression artifacts) làm giảm điểm tự tin",
        ],
      ],
    },
    faqs: [
      {
        question: "Hình ảnh hoặc tài liệu tôi tải lên có bị gửi về máy chủ Verdbench không?",
        answer:
          "Tuyệt đối không. Toàn bộ logic xử lý hình ảnh và cỗ máy Tesseract.js được chạy trực tiếp bằng WebAssembly trong bộ nhớ trình duyệt của bạn. Verdbench không có máy chủ lưu trữ hình ảnh hay ghi nhật ký dữ liệu của bạn.",
      },
      {
        question: "Làm sao để nhận dạng văn bản tiếng Việt có dấu đạt độ chính xác cao nhất?",
        answer:
          "Bạn hãy chọn ngôn ngữ là 'Tiếng Việt (vie)' hoặc 'Tiếng Anh + Tiếng Việt (eng+vie)'. Đảm bảo ảnh chụp có độ phân giải đủ lớn, ánh sáng đều, không bị mờ nhòe do rung tay và chữ được đặt thẳng hàng ngang.",
      },
      {
        question: "Tại sao lần quét đầu tiên lại mất vài giây để khởi chạy?",
        answer:
          "Trong lần chạy đầu tiên, trình duyệt cần tải tệp WebAssembly Core (~2MB) và tệp từ điển ngôn ngữ traineddata (~3-4MB cho tiếng Việt/Anh) từ CDN vào bộ nhớ Cache. Sau lần tải đầu tiên, trình duyệt sẽ lưu vào bộ nhớ đệm nên các lần quét tiếp theo sẽ diễn ra gần như tức thì.",
      },
      {
        question: "Công cụ có nhận dạng được chữ viết tay (Handwriting) không?",
        answer:
          "Tesseract được huấn luyện và tối ưu xuất sắc nhất cho văn bản in (Printed Text), tài liệu scan, biên nhận hóa đơn và ảnh chụp màn hình mã nguồn. Đối với chữ viết tay có độ uốn lượn cao hoặc không theo quy chuẩn, độ chính xác có thể giảm xuống.",
      },
      {
        question: "Tôi có thể chụp màn hình đoạn code hoặc thông báo lỗi rồi dán vào quét được không?",
        answer:
          "Hoàn toàn được! Công cụ được thiết kế riêng cho lập trình viên. Bạn chỉ cần nhấn phím chụp màn hình (PrintScreen, Win+Shift+S trên Windows hoặc Cmd+Shift+4 trên macOS) rồi bấm Ctrl+V ngay trên trang Verdbench. Hệ thống sẽ tự động nạp ảnh từ clipboard và sẵn sàng trích xuất mã cho bạn.",
      },
    ],
  };
