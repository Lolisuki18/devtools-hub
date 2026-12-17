import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Thử JSONPath (JSONPath Tester)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "JSONPath là ngôn ngữ truy vấn dành cho JSON, giống XPath với XML: một biểu thức như `$.store.book[?(@.price < 10)].title` lấy ra mọi tiêu đề sách rẻ hơn 10. Công cụ này đánh giá biểu thức ngay khi bạn gõ, hiển thị từng kết quả kèm đường dẫn đầy đủ của nó trong tài liệu, rất tiện để viết và gỡ lỗi truy vấn cho API, `jq` thay thế, công cụ kiểm thử hay cấu hình.",
  features: [
    {
      title: "Cú pháp JSONPath đầy đủ phần thông dụng",
      description:
        "Hỗ trợ `$`, `.tên`, `['tên']`, chỉ số âm `[-1]`, ký tự đại diện `*`, nhiều lựa chọn `[0,2]` hoặc `['a','b']`, lát cắt `[1:4]`, `[::2]`, `[::-1]` và duyệt đệ quy `..` qua mọi cấp lồng nhau.",
    },
    {
      title: "Bộ lọc với toán tử và logic",
      description:
        "`[?(@.price < 10 && @.category == 'fiction')]` hỗ trợ `== != < <= > >=`, khớp regex `=~ /mẫu/i`, `&&`, `||`, `!`, ngoặc đơn và tham chiếu về gốc bằng `$`. Một đường dẫn đứng riêng như `[?(@.isbn)]` nghĩa là \"có thuộc tính này\".",
    },
    {
      title: "Đường dẫn chuẩn cho từng kết quả",
      description: "Mỗi kết quả hiện đường dẫn dạng `$['store']['book'][2]['title']` để bạn biết chính xác nó nằm ở đâu, kèm nút sao chép giá trị riêng và sao chép toàn bộ.",
    },
    {
      title: "Lỗi rõ ràng, không dùng eval",
      description: "Biểu thức sai cho biết lý do và vị trí lỗi. Bộ đánh giá tự viết, không dùng `eval` hay `new Function` nên an toàn với Content-Security-Policy, và giới hạn 10.000 kết quả để không làm treo trình duyệt.",
    },
  ],
  cheatsheet: {
    title: "Cú pháp JSONPath thường dùng",
    description: "Các biểu thức hay dùng, tính trên cùng một tài liệu:",
    headers: ["Biểu thức", "Ý nghĩa"],
    rows: [
      ["$.store.book[0]", "Phần tử đầu tiên của mảng book"],
      ["$.store.book[-1]", "Phần tử cuối cùng"],
      ["$.store.book[*].author", "Tác giả của mọi cuốn sách"],
      ["$..price", "Mọi trường price ở bất kỳ cấp nào"],
      ["$.store.book[1:3]", "Phần tử có chỉ số 1 và 2"],
      ["$.store.book[?(@.price < 10)]", "Sách có giá dưới 10"],
      ["$..book[?(@.isbn)]", "Sách có thuộc tính isbn"],
    ],
  },
  faqs: [
    {
      question: "JSONPath có chuẩn thống nhất không?",
      answer:
        "Có, RFC 9535 chuẩn hóa JSONPath từ năm 2024, nhưng nhiều thư viện cũ vẫn khác nhau ở các chi tiết như bộ lọc hay thứ tự kết quả. Công cụ này theo hướng thông dụng của Goessner và RFC 9535, nên kết quả có thể khác đôi chút so với thư viện bạn đang dùng, hãy thử lại trên thư viện thật khi cần chắc chắn.",
    },
    {
      question: "Vì sao truy vấn của tôi không ra kết quả?",
      answer:
        "Kiểm tra tên thuộc tính có đúng chữ hoa chữ thường không, và thuộc tính chứa dấu cách hay ký tự đặc biệt phải viết dạng `['tên khóa']`. Với bộ lọc, hãy dùng `$..` hoặc `[*]` trước `[?(...)]` để bộ lọc áp dụng lên các phần tử con.",
    },
    {
      question: "Có hỗ trợ hàm như `length()` hay `match()` không?",
      answer: "Có, theo RFC 9535: `length(@.x)` (độ dài chuỗi theo ký tự, mảng hoặc đối tượng), `count(@.*)` (đếm nút), `match(@.x, 'mẫu')` (khớp toàn bộ chuỗi), `search(@.x, 'mẫu')` (khớp một phần) và `value(@.x)`. Ví dụ: `$.book[?length(@.title) > 20 && search(@.author, '^J')]`. Mẫu regex dùng cú pháp JavaScript và bị giới hạn 200 ký tự.",
    },
  ],
};
