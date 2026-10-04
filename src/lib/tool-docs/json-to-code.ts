import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Chuyển JSON sang Code (JSON to TypeScript, C#, Java, Dart Converter)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Trong quy trình phát triển phần mềm hiện đại, việc viết các lớp mô hình dữ liệu (Data Transfer Objects - DTO, Models, Interfaces) từ các phản hồi API dạng JSON tiêu tốn rất nhiều thời gian và dễ phát sinh lỗi đánh máy sai tên thuộc tính. Tiện ích JSON to Code của Verdbench sử dụng bộ máy chuyển đổi kiểu dữ liệu tĩnh mạnh mẽ (quicktype-core engine chạy trực tiếp trên trình duyệt), giúp tự động suy luận kiểu dữ liệu, quan hệ lồng nhau và sinh mã nguồn chuẩn convention cho 4 ngôn ngữ phổ biến nhất: TypeScript, C# (.NET), Java và Dart (Flutter).",
    features: [
      {
        title: "Tự động suy luận kiểu thông minh",
        description:
          "Tự động phát hiện cấu trúc lồng nhau (Nested Objects), mảng đối tượng, kiểu kết hợp (Union Types) và nhận diện các trường có thể null (Optional/Nullable).",
      },
      {
        title: "Chuẩn hóa quy ước đặt tên (Case Conventions)",
        description:
          "Chuyển đổi linh hoạt tên thuộc tính từ snake_case của JSON sang camelCase cho TypeScript/Dart hoặc PascalCase cho C#, tự động gán thuộc tính mapping (JsonPropertyName/JsonProperty).",
      },
      {
        title: "Hỗ trợ các tính năng ngôn ngữ mới nhất",
        description:
          "Hỗ trợ C# 10+ Records, Dart 3 Sound Null-Safety với hàm fromJson/toJson, Java POJO với Jackson Annotations và TypeScript Interfaces hoặc Type Aliases.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối sánh cú pháp & Annotation xuất Code theo từng ngôn ngữ",
      description:
        "Cách engine ánh xạ các thuộc tính JSON sang cú pháp chuẩn thành ngữ của từng ngôn ngữ:",
      headers: ["Ngôn ngữ mục tiêu", "Cấu trúc sinh ra", "Thuộc tính Mapping JSON", "Cơ chế Serialization khuyên dùng"],
      rows: [
        [
          "TypeScript",
          "export interface User { id: number; name?: string; }",
          "Giữ nguyên tên hoặc dùng decorators",
          "JSON.parse(text) as User hoặc Zod Schema",
        ],
        [
          "C# (.NET)",
          "public record User([property: JsonPropertyName(\"id\")] long Id);",
          "[JsonPropertyName(\"id\")] hoặc [JsonProperty(\"id\")]",
          "System.Text.Json.JsonSerializer.Deserialize<User>(json)",
        ],
        [
          "Java (Spring / Android)",
          "public class User { @JsonProperty(\"id\") private Long id; }",
          '@JsonProperty("id") hoặc Lombok @Data',
          "Jackson ObjectMapper hoặc Google Gson",
        ],
        [
          "Dart (Flutter)",
          "class User { final int id; factory User.fromJson(...) }",
          "Map<String, dynamic> mapping",
          "dart:convert jsonDecode() hoặc json_serializable",
        ],
      ],
    },
    faqs: [
      {
        question: "Trong TypeScript, khi nào nên dùng 'interface' và khi nào nên dùng 'type alias'?",
        answer:
          "Cả hai đều định nghĩa cấu trúc dữ liệu tương tự nhau. Tuy nhiên, `interface` được khuyến nghị cho DTOs và Models hướng đối tượng nhờ khả năng mở rộng (extends) và cơ chế Declaration Merging của TypeScript. `type alias` phù hợp hơn khi bạn cần định nghĩa các kiểu Union (A | B), Tuples hoặc Primitive Type Aliases.",
      },
      {
        question: "Tại sao trong C# nên sử dụng 'record' thay vì 'class' cho mô hình DTO?",
        answer:
          "C# Record (giới thiệu từ C# 9) được thiết kế đặc thù cho dữ liệu bất biến (immutable data-centric). Record cung cấp sẵn tính năng so sánh theo giá trị (Value Equality), hàm ToString() in định dạng rõ ràng, và cú pháp khai báo ngắn gọn (Positional Record) với hiệu năng bộ nhớ cao hơn Class truyền thống.",
      },
      {
        question: "Công cụ xử lý thế nào nếu trường JSON lúc là số, lúc là chuỗi (hoặc null)?",
        answer:
          "Bộ máy phân tích của Verdbench sẽ tự động suy luận kiểu hợp nhất (Union Type trong TypeScript như `string | number`, hoặc `object` / `dynamic` trong C# và Dart). Nếu một thuộc tính xuất hiện trong một object nhưng vắng mặt trong object khác, nó sẽ được tự động đánh dấu là tùy chọn (Optional `?`).",
      },
      {
        question: "Mã nguồn sinh ra có an toàn để đưa vào dự án Production thương mại không?",
        answer:
          "Có. Mã nguồn sinh ra là mã TypeScript/C#/Java/Dart hoàn toàn trong sạch, không chứa bất kỳ dependency phụ thuộc nào vào Verdbench. Toàn bộ bản quyền của mã nguồn được tạo ra thuộc về bạn 100%.",
      },
    ],
  };
