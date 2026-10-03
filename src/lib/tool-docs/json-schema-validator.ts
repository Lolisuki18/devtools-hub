import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Kiểm tra JSON Schema (JSON Schema Validator)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    'JSON Schema là cách mô tả "hình dạng" hợp lệ của một tài liệu JSON: trường nào bắt buộc, kiểu gì, giá trị nằm trong khoảng nào. Công cụ này đối chiếu dữ liệu của bạn với schema và liệt kê từng lỗi kèm đường dẫn chính xác (ví dụ `$.users[2].email`) và lời giải thích dễ hiểu, thay vì chỉ trả về "không hợp lệ". Bộ kiểm tra được viết riêng, chạy hoàn toàn trong trình duyệt và không cần `eval` nên tương thích với Content-Security-Policy nghiêm ngặt; schema và dữ liệu của bạn không rời khỏi máy.',
  features: [
    {
      title: "Báo lỗi đầy đủ, có đường dẫn",
      description:
        "Mọi vi phạm được liệt kê cùng từ khoá gây lỗi (`type`, `required`, `minimum`…) và đường dẫn kiểu JSONPath. Lỗi trong chính schema (như `$ref` không tồn tại hay regex sai) cũng được chỉ ra.",
    },
    {
      title: "Hỗ trợ các từ khoá phổ biến từ draft-04 đến 2020-12",
      description:
        "type, enum, const, properties, patternProperties, additionalProperties, required, items/prefixItems, contains, uniqueItems, min/max (độ dài, số, phần tử, thuộc tính), pattern, format, multipleOf, allOf/anyOf/oneOf/not, if/then/else, dependentRequired và `$ref` nội bộ (`#/definitions/...`, `#/$defs/...`).",
    },
    {
      title: "Tạo schema khởi đầu từ dữ liệu",
      description:
        'Nút "Tạo schema từ dữ liệu" suy ra kiểu, danh sách trường bắt buộc và hình dạng phần tử mảng từ JSON mẫu để bạn tinh chỉnh tiếp. Có thể thả tệp .json vào ô nhập và tải báo cáo kết quả về dạng JSON.',
    },
  ],
  cheatsheet: {
    title: "Từ khoá JSON Schema thường dùng",
    description: "Những từ khoá bạn sẽ gặp nhiều nhất khi mô tả dữ liệu:",
    headers: ["Từ khoá", "Áp dụng cho", "Ý nghĩa"],
    rows: [
      [
        "type",
        "mọi giá trị",
        "string, number, integer, boolean, object, array, null (hoặc mảng các kiểu)",
      ],
      ["required", "object", "Danh sách thuộc tính bắt buộc phải có"],
      [
        "properties / additionalProperties",
        "object",
        "Schema cho từng thuộc tính; `false` cấm thuộc tính lạ",
      ],
      [
        "items / minItems / uniqueItems",
        "array",
        "Schema phần tử, số phần tử tối thiểu, cấm trùng lặp",
      ],
      ["minimum / maximum / multipleOf", "number", "Khoảng giá trị và bội số"],
      [
        "minLength / pattern / format",
        "string",
        "Độ dài, regex, định dạng (email, date-time, uuid…)",
      ],
      [
        "enum / const",
        "mọi giá trị",
        "Chỉ cho phép một tập (hoặc đúng một) giá trị",
      ],
      [
        "oneOf / anyOf / allOf / not",
        "mọi giá trị",
        "Kết hợp nhiều schema con",
      ],
    ],
  },
  faqs: [
    {
      question: "Vì sao không dùng Ajv?",
      answer:
        "Ajv biên dịch schema thành hàm bằng `new Function`, điều mà Content-Security-Policy của DevForge (không có `unsafe-eval`) cấm để bảo vệ bạn khỏi mã độc. Bộ kiểm tra tại đây duyệt trực tiếp schema nên an toàn và vẫn đủ cho hầu hết nhu cầu kiểm tra cấu hình, API payload.",
    },
    {
      question: "`format` có bị bắt buộc không?",
      answer:
        "Theo đặc tả, `format` chỉ là chú thích trừ khi bộ kiểm tra bật chế độ kiểm tra. Công cụ này kiểm tra các format thông dụng (email, uri, date, time, date-time, uuid, ipv4, ipv6, hostname, regex, json-pointer) và bỏ qua format lạ thay vì báo lỗi sai.",
    },
    {
      question: "`$ref` tới URL bên ngoài có được hỗ trợ không?",
      answer:
        "Không. Công cụ chạy hoàn toàn offline nên chỉ giải quyết tham chiếu nội bộ trong cùng schema như `#/definitions/address` hoặc `#/$defs/address`. Hãy gộp (bundle) schema trước khi dán vào nếu nó tham chiếu tệp khác.",
    },
    {
      question: "Khác gì với công cụ JSON → Zod?",
      answer:
        "JSON → Zod sinh mã TypeScript từ một mẫu dữ liệu. Công cụ này kiểm tra dữ liệu thật theo một schema chuẩn (JSON Schema) - loại schema dùng trong OpenAPI, cấu hình VS Code, GitHub Actions…, nên phù hợp để gỡ lỗi payload và tệp cấu hình.",
    },
  ],
};
