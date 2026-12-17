import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Chuyển đổi JSON ↔ CSV (JSON ↔ CSV Converter)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "CSV là định dạng trao đổi bảng tính phổ biến nhất (Excel, Google Sheets, xuất dữ liệu từ cơ sở dữ liệu), còn JSON là định dạng của API. Công cụ này đổi qua lại giữa hai bên: mảng đối tượng JSON thành bảng CSV, và CSV thành mảng JSON. Nó xử lý đúng các điểm hay làm hỏng bản chuyển đổi thủ công: ô chứa dấu phẩy hoặc dấu ngoặc kép, xuống dòng bên trong ô, dấu phân cách khác dấu phẩy (Excel tiếng Việt hay xuất `;`), tệp có BOM, và dữ liệu lồng nhau. Mọi thứ chạy trong trình duyệt nên dữ liệu không rời khỏi máy bạn.",
  features: [
    {
      title: "Chuẩn quote theo RFC 4180",
      description:
        "Ô chứa dấu phân cách, dấu ngoặc kép, xuống dòng hoặc khoảng trắng ở hai đầu được bọc trong dấu ngoặc kép và nhân đôi dấu `\"` bên trong. Khi đọc CSV, trình phân tích hiểu cả ô nhiều dòng, CRLF và BOM của tệp lưu từ Excel.",
    },
    {
      title: "Tự nhận dấu phân cách",
      description:
        "Khi đổi CSV sang JSON, chọn \"Tự nhận\" để công cụ đếm dấu `,` `;` Tab `|` ở dòng đầu (bỏ qua phần trong ngoặc kép) và dùng dấu xuất hiện nhiều nhất. Thanh trạng thái cho biết dấu nào đã được dùng.",
    },
    {
      title: "Dữ liệu lồng nhau hai chiều",
      description:
        "Từ JSON sang CSV, đối tượng và mảng lồng nhau được trải phẳng thành cột `address.street`, `tags.0`. Chiều ngược lại dựng lại đúng đối tượng và mảng từ các cột đó, nên một tài liệu đi qua CSV rồi quay về vẫn giữ nguyên cấu trúc.",
    },
    {
      title: "Nhận kiểu giá trị thận trọng",
      description:
        "Tùy chọn nhận kiểu chỉ đổi những giá trị không mơ hồ: số, `true`/`false`, `null`. Mã có số 0 đứng đầu (`007`) và dãy chữ số dài quá giới hạn số nguyên an toàn của JavaScript được giữ nguyên dạng chuỗi để không mất dữ liệu.",
    },
  ],
  cheatsheet: {
    title: "Quy tắc chuyển đổi",
    description: "Cách công cụ biểu diễn từng loại giá trị JSON trong một ô CSV:",
    headers: ["Giá trị JSON", "Ô CSV", "Ghi chú"],
    rows: [
      ["\"chuỗi\"", "chuỗi", "Được bọc ngoặc kép nếu chứa dấu phân cách, ngoặc kép hoặc xuống dòng"],
      ["42, true", "42, true", "Viết như văn bản; chiều ngược lại cần bật \"Nhận số, true/false, null\""],
      ["null hoặc thiếu khóa", "(ô trống)", "Không phân biệt được hai trường hợp này sau khi qua CSV"],
      ["{ \"a\": { \"b\": 1 } }", "cột a.b = 1", "Khi tắt \"Trải phẳng\" thì cả đối tượng nằm trong một ô dưới dạng JSON"],
      ["[\"x\", \"y\"]", "cột 0 = x, cột 1 = y", "Thành tags.0, tags.1; mảng rỗng thành văn bản []"],
    ],
    codeSnippet: {
      title: "Ví dụ chuyển đổi",
      language: "csv",
      code: "id,name,address.street\n1,An,1 Lê Lợi\n2,\"Bình, Trần\",2 Trần Phú",
    },
  },
  faqs: [
    {
      question: "Vì sao Excel hiển thị tiếng Việt bị lỗi khi mở tệp CSV tải về?",
      answer:
        "Excel đoán bảng mã của tệp CSV và thường chọn sai khi tệp không có BOM. Cách đơn giản là dùng Data → From Text/CSV trong Excel và chọn UTF-8, hoặc dán nội dung vào Google Sheets. Công cụ này luôn ghi UTF-8 và đọc được tệp UTF-8 có BOM.",
    },
    {
      question: "Vì sao cột lệch khi CSV của tôi có dấu phẩy trong dữ liệu?",
      answer:
        "Tệp CSV hợp lệ phải bọc ô chứa dấu phẩy trong ngoặc kép (`\"Bình, Trần\"`). Nếu nguồn xuất ra không bọc, không công cụ nào đoán đúng được ranh giới cột. Hãy xuất lại với dấu phân cách khác như `;` hoặc Tab rồi chọn đúng dấu đó ở đây.",
    },
    {
      question: "Mảng các mảng hay mảng giá trị đơn giản được xử lý thế nào?",
      answer:
        "Một đối tượng đơn lẻ được coi là bảng có một dòng. Mảng giá trị đơn giản (số, chuỗi) tạo một cột tên `value`. Mảng lồng trong đối tượng được trải thành cột có chỉ số khi bật \"Trải phẳng\".",
    },
    {
      question: "Tệp lớn có xử lý được không?",
      answer:
        "Công cụ xử lý toàn bộ trong bộ nhớ của trình duyệt, nên với tệp hàng chục megabyte có thể chậm. Đây là công cụ cho dữ liệu cỡ vừa; với tệp rất lớn hãy dùng công cụ dòng lệnh như `jq` hoặc `csvkit`.",
    },
  ],
};
