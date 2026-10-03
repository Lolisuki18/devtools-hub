import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "So sánh JSON theo cấu trúc (JSON Diff)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "So sánh hai JSON bằng công cụ diff theo dòng thường cho kết quả đầy nhiễu: chỉ cần đổi thứ tự khoá hoặc định dạng lại khoảng trắng, mọi dòng đều bị đánh dấu khác biệt. Công cụ này phân tích cả hai tài liệu rồi so sánh theo cấu trúc: từng khoá, từng giá trị, từng phần tử mảng, và liệt kê chính xác đường dẫn kiểu JSONPath (`$.scripts.test`, `$.tags[2]`) của mỗi thay đổi (thêm, xoá, sửa). Rất hợp để đối chiếu phản hồi API giữa hai phiên bản, file cấu hình hay snapshot test.",
    features: [
      {
        title: "Bỏ qua thứ tự khoá và định dạng",
        description:
          "`{\"a\":1,\"b\":2}` và `{ \"b\": 2, \"a\": 1 }` được coi là giống hệt. Chỉ thay đổi thực sự về dữ liệu mới được báo cáo.",
      },
      {
        title: "Đường dẫn chính xác cho từng thay đổi",
        description:
          "Mỗi dòng kết quả có huy hiệu Thêm / Xoá / Sửa, đường dẫn đầy đủ và giá trị trước → sau với màu phân biệt. Khoá có ký tự đặc biệt được viết dạng `$[\"a-b\"]`.",
      },
      {
        title: "Hai chế độ so sánh mảng",
        description:
          "\"Theo vị trí\" so từng phần tử cùng chỉ số; \"Bỏ qua thứ tự\" coi mảng như tập hợp nên `[1,2,3]` và `[3,2,1]` là giống nhau. Nếu một bên không phải JSON hợp lệ, công cụ chỉ rõ bên nào và thông báo lỗi.",
      },
    ],
    cheatsheet: {
      title: "Cách đọc đường dẫn thay đổi",
      description: "Đường dẫn dùng cú pháp giống JSONPath, bắt đầu từ gốc `$`:",
      headers: ["Đường dẫn", "Ý nghĩa", "Ví dụ"],
      rows: [
        ["$.name", "Khoá `name` ở cấp gốc", "{\"name\":\"a\"}"],
        ["$.user.email", "Khoá lồng nhau", "{\"user\":{\"email\":\"…\"}}"],
        ["$.tags[2]", "Phần tử thứ 3 (chỉ số 2) của mảng", "{\"tags\":[\"a\",\"b\",\"c\"]}"],
        ["$[\"a-b\"]", "Khoá chứa ký tự không phải định danh", "{\"a-b\":1}"],
      ],
    },
    faqs: [
      {
        question: "Khi nào nên dùng chế độ \"Bỏ qua thứ tự\" cho mảng?",
        answer:
          "Khi thứ tự không có ý nghĩa — ví dụ danh sách thẻ, quyền, hay kết quả API không đảm bảo thứ tự. Với dữ liệu mà thứ tự quan trọng (các bước theo trình tự, toạ độ), hãy giữ chế độ \"Theo vị trí\". Ở chế độ bỏ qua thứ tự, phần tử được so khớp theo nội dung nên vị trí trong đường dẫn chỉ mang tính tham khảo.",
      },
      {
        question: "Khác gì so với công cụ So sánh văn bản (Text Diff)?",
        answer:
          "Text Diff so sánh theo dòng/từ/ký tự nên nhạy với định dạng và thứ tự khoá; công cụ này hiểu cấu trúc JSON và chỉ báo cáo khác biệt về dữ liệu. Dùng Text Diff khi bạn quan tâm đến văn bản gốc, dùng JSON Diff khi quan tâm đến ý nghĩa dữ liệu.",
      },
      {
        question: "Số 1 và 1.0 có bị coi là khác nhau không?",
        answer:
          "Không. JSON không phân biệt số nguyên và số thực; cả hai được phân tích thành cùng một số nên được coi là bằng nhau. Chuỗi \"1\" và số 1 thì khác kiểu nên bị báo là thay đổi.",
      },
    ],
  };
