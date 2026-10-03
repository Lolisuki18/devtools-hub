import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Kiểm tra độ tương phản WCAG (Contrast Checker)",
    category: "Nhóm Thiết kế (Design)",
    overview:
      "Màu chữ xám nhạt trên nền trắng trông đẹp nhưng có thể khiến người cao tuổi, người kém thị lực hoặc người dùng ngoài trời nắng không đọc được. Bộ hướng dẫn WCAG 2.x của W3C quy định tỉ lệ tương phản tối thiểu giữa chữ và nền để nội dung dễ tiếp cận. Công cụ này tính tỉ lệ tương phản theo đúng công thức độ sáng tương đối của WCAG (dùng thư viện `colord`), đánh giá đạt/không đạt AA và AAA cho chữ thường, chữ lớn và thành phần giao diện, đồng thời gợi ý màu chữ gần nhất đạt chuẩn AA.",
    features: [
      {
        title: "Đánh giá AA / AAA đầy đủ",
        description:
          "Hiển thị ngay kết quả cho chữ thường (AA 4.5:1, AAA 7:1), chữ lớn (AA 3:1, AAA 4.5:1) và thành phần giao diện/đồ họa (AA 3:1) với huy hiệu xanh/đỏ dễ nhìn.",
      },
      {
        title: "Nhập màu linh hoạt",
        description:
          "Chấp nhận hex (#RGB, #RRGGBB), rgb(), hsl() và tên màu CSS (ví dụ rebeccapurple); có cả bộ chọn màu trực quan và nút đổi chỗ chữ/nền.",
      },
      {
        title: "Gợi ý màu chữ đạt chuẩn",
        description:
          "Khi cặp màu chưa đạt AA, công cụ điều chỉnh độ sáng của màu chữ (giữ nguyên sắc độ) đến khi đạt 4.5:1 và cho bạn áp dụng chỉ với một cú nhấp. Phần xem trước hiển thị chữ lớn, đoạn văn và nút để bạn cảm nhận thực tế.",
      },
    ],
    cheatsheet: {
      title: "Ngưỡng tương phản theo WCAG 2.x",
      description: "Tỉ lệ tối thiểu (chữ so với nền) để đạt từng mức tuân thủ:",
      headers: ["Loại nội dung", "Mức AA", "Mức AAA"],
      rows: [
        ["Chữ thường (< 24px hoặc < 18.66px đậm)", "4.5 : 1", "7 : 1"],
        ["Chữ lớn (≥ 24px hoặc ≥ 18.66px đậm)", "3 : 1", "4.5 : 1"],
        ["Thành phần giao diện, biểu tượng, viền input", "3 : 1", "—"],
        ["Logo và chữ trang trí thuần tuý", "Không yêu cầu", "Không yêu cầu"],
      ],
    },
    faqs: [
      {
        question: "Nên nhắm tới AA hay AAA?",
        answer:
          "AA là mức tối thiểu mà hầu hết quy định pháp lý và tiêu chuẩn doanh nghiệp yêu cầu, và là mục tiêu thực tế cho phần lớn giao diện. AAA khắt khe hơn và không phải lúc nào cũng khả thi với mọi màu thương hiệu; hãy dùng AAA cho nội dung đọc dài (bài viết, tài liệu) nếu có thể.",
      },
      {
        question: "Màu có độ trong suốt (alpha) được tính thế nào?",
        answer:
          "Màu chữ có alpha nhỏ hơn 1 sẽ được trộn lên màu nền trước khi tính tỉ lệ, vì đó mới là màu mắt người thực sự nhìn thấy. Màu nền có alpha được hiểu là đã nằm trên nền trắng của trang.",
      },
      {
        question: "Tỉ lệ tương phản WCAG có hoàn hảo không?",
        answer:
          "Công thức WCAG 2.x là tiêu chuẩn hiện hành nhưng đã biết là chưa phản ánh tốt với một số cặp màu (đặc biệt chữ sáng trên nền tối). Chuẩn APCA trong bản WCAG 3 đang được phát triển để cải thiện; trong lúc đó, WCAG 2.x vẫn là thước đo được công nhận về mặt tuân thủ.",
      },
    ],
  };
