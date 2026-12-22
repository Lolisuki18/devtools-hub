import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "JSON sang Schema Validation (Zod & Yup)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Viết schema validation bằng tay cho mỗi API response là công việc lặp đi lặp lại, dễ sai và tốn thời gian. Công cụ \"JSON to Validation Schema\" của Verdbench tự động phân tích cú pháp JSON, suy luận kiểu dữ liệu chính xác và sinh ra code schema Zod hoặc Yup sẵn sàng sử dụng trong dự án TypeScript của bạn — 100% trong trình duyệt, không upload dữ liệu lên server. Công cụ tích hợp suy luận thông minh (Smart Inference): nếu giá trị chuỗi chứa \"@\" sẽ tự động thêm .email(), URL bắt đầu bằng http/https thêm .url(), chuỗi ISO 8601 thêm .datetime(), và chuỗi UUID v4 thêm .uuid(). Ngoài ra hỗ trợ tùy chọn allOptional để đánh dấu tất cả trường là .optional() và coerce để dùng z.coerce.*.",
    features: [
      {
        title: "Sinh schema Zod & Yup tức thì",
        description:
          "Dán JSON vào, schema Zod và Yup xuất hiện ngay lập tức nhờ debounce 150ms. Hỗ trợ object lồng nhau (nested), mảng và tất cả kiểu dữ liệu JSON nguyên thủy.",
      },
      {
        title: "Smart String Inference",
        description:
          "Tự động phát hiện và bổ sung validator chuyên biệt: .email() cho địa chỉ email, .url() cho URL, .datetime() cho chuỗi ISO 8601, .uuid() cho UUID v4 — giúp bạn không bỏ sót bất kỳ ràng buộc nào.",
      },
      {
        title: "Cấu hình linh hoạt",
        description:
          "Đặt tên schema tùy ý, bật chế độ \"All optional\" để tạo schema cho Partial update (PATCH), hoặc bật \"Coerce types\" để schema tự động chuyển đổi kiểu (ví dụ: z.coerce.number() chấp nhận cả string \"42\").",
      },
      {
        title: "Export TypeScript type tự động",
        description:
          "Schema được sinh kèm theo export type sử dụng z.infer<> (Zod) hoặc yup.InferType<> (Yup), giúp bạn có type-safety ngay mà không cần viết thêm một dòng nào.",
      },
      {
        title: "100% client-side, dữ liệu không rời trình duyệt",
        description:
          "Toàn bộ quá trình phân tích và sinh code diễn ra trong bộ nhớ RAM trình duyệt. Dữ liệu JSON nhạy cảm (token, PII) không bao giờ rời khỏi máy tính của bạn.",
      },
    ],
    cheatsheet: {
      title: "Bảng so sánh Zod vs Yup — Khi nào nên dùng cái nào?",
      description:
        "Cả Zod và Yup đều là thư viện validation schema phổ biến trong hệ sinh thái TypeScript. Dưới đây là hướng dẫn lựa chọn nhanh:",
      headers: ["Tiêu chí", "Zod", "Yup", "Ghi chú"],
      rows: [
        [
          "TypeScript-first",
          "[check] Được thiết kế cho TS",
          "[warn] Hỗ trợ TS nhưng không native",
          "Zod infer type tự động, Yup cần InferType<>",
        ],
        [
          "Bundle size",
          "~14KB (gzip)",
          "~10KB (gzip)",
          "Yup nhẹ hơn chút, cả hai đều nhỏ",
        ],
        [
          "React Hook Form",
          "[check] @hookform/resolvers/zod",
          "[check] @hookform/resolvers/yup",
          "Cả hai đều được hỗ trợ chính thức",
        ],
        [
          "Async validation",
          "[check] z.string().refine(async fn)",
          "[check] yup.string().test(async fn)",
          "Cả hai đều hỗ trợ",
        ],
        [
          "Transform / Coerce",
          "z.coerce.number()",
          "yup.number().transform(Number)",
          "Zod có API coerce gọn hơn",
        ],
        [
          "Nên dùng khi",
          "Dự án TypeScript mới, tRPC, Next.js",
          "Dự án cũ, Formik, đã dùng Yup sẵn",
          "—",
        ],
      ],
    },
    faqs: [
      {
        question: "Công cụ này sinh schema Zod như thế nào cho một mảng (Array)?",
        answer:
          "Công cụ sẽ lấy phần tử đầu tiên của mảng để suy luận kiểu dữ liệu, sau đó sinh ra z.array(<kiểu phần tử>). Ví dụ: [1, 2, 3] → z.array(z.number().int()), còn mảng rỗng [] → z.array(z.unknown()). Đây là hành vi tiêu chuẩn vì JSON không lưu thông tin kiểu.",
      },
      {
        question: "\"Coerce types\" có nghĩa là gì trong Zod?",
        answer:
          "z.coerce.number() sẽ gọi Number() lên giá trị đầu vào trước khi validate. Điều này có nghĩa là \"42\" (string) sẽ được chấp nhận và chuyển thành 42 (number). Rất hữu ích khi xử lý form input hoặc query string từ URL, nơi tất cả giá trị ban đầu đều là string.",
      },
      {
        question: "Schema sinh ra có thể sử dụng trực tiếp trong production không?",
        answer:
          "Schema sinh ra là điểm khởi đầu tốt — tất cả kiểu dữ liệu cơ bản đều chính xác. Tuy nhiên, bạn nên xem xét thêm các ràng buộc cụ thể hơn như .min(), .max(), .regex() cho chuỗi, hoặc thêm .describe() để sinh OpenAPI docs. Hãy dùng nó như boilerplate để tiết kiệm 80% thời gian viết schema.",
      },
      {
        question: "Tại sao string ISO date được suy luận thành z.string().datetime() thay vì z.date()?",
        answer:
          "JSON không có kiểu Date nguyên thủy — tất cả ngày tháng trong JSON đều được serialize thành string (ví dụ: \"2024-01-15T10:30:00.000Z\"). z.string().datetime() validate đúng định dạng ISO 8601 trong khi vẫn giữ giá trị là string, phù hợp với cách JSON truyền dữ liệu qua API. Nếu bạn muốn z.date(), hãy bật tùy chọn \"Coerce types\" để dùng z.coerce.date().",
      },
      {
        question: "Công cụ có xử lý được JSON lồng nhiều tầng (deeply nested) không?",
        answer:
          "Có, thuật toán sinh schema sử dụng đệ quy (recursive) để duyệt toàn bộ cây JSON. Mỗi nested object sẽ được bọc trong z.object({}) riêng biệt với thụt lề đúng chuẩn, cho phép bạn đọc và chỉnh sửa schema dễ dàng.",
      },
    ],
  };
