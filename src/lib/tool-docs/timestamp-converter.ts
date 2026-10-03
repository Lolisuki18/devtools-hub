import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Chuyển đổi Unix Timestamp (Timestamp Converter)",
    category: "Nhóm Dữ liệu (Data)",
    overview:
      "Unix timestamp là số giây (hoặc mili giây) trôi qua kể từ 00:00:00 UTC ngày 01/01/1970 — định dạng thời gian phổ biến nhất trong log, JWT (`exp`, `iat`), cơ sở dữ liệu và API. Vấn đề là con người không đọc được `1700000000`, và cùng một mốc thời gian sẽ hiển thị khác nhau ở mỗi múi giờ. Công cụ này tự nhận dạng đơn vị (giây, mili giây, micro giây, nano giây) dựa trên số chữ số, hiển thị ngày giờ theo múi giờ bạn chọn, và cho phép đổi ngược từ ngày giờ sang timestamp. Toàn bộ xử lý bằng `Intl.DateTimeFormat` của trình duyệt, không gửi dữ liệu đi đâu.",
    features: [
      {
        title: "Tự nhận dạng đơn vị timestamp",
        description:
          "10 chữ số được hiểu là giây, 13 chữ số là mili giây, 16 chữ số là micro giây, 19 chữ số là nano giây. Bạn cũng có thể dán thẳng chuỗi ngày giờ ISO 8601 hoặc RFC 2822 và công cụ vẫn hiểu.",
      },
      {
        title: "Hiển thị theo múi giờ tuỳ chọn",
        description:
          "Chọn múi giờ thiết bị, UTC, New York, London hoặc Tokyo; kết quả kèm độ lệch (ví dụ GMT+7) và tự xử lý giờ mùa hè (DST) đúng theo từng thời điểm.",
      },
      {
        title: "Đổi hai chiều và sao chép một chạm",
        description:
          "Chiều ngược lại cho bạn chọn ngày giờ theo đúng múi giờ đang chọn rồi lấy ra giây, mili giây, ISO 8601 và RFC 2822. Mỗi giá trị đều có nút sao chép riêng; đồng hồ \"Hiện tại\" cập nhật mỗi giây.",
      },
    ],
    cheatsheet: {
      title: "Bảng nhận dạng đơn vị theo số chữ số",
      description: "Công cụ dựa vào độ dài của số để đoán đơn vị, giống cách nhiều thư viện và log hay dùng:",
      headers: ["Số chữ số", "Đơn vị", "Ví dụ (cùng một thời điểm)"],
      rows: [
        ["10", "Giây (s)", "1700000000"],
        ["13", "Mili giây (ms) — JavaScript `Date.now()`", "1700000000000"],
        ["16", "Micro giây (µs)", "1700000000000000"],
        ["19", "Nano giây (ns) — Go `time.UnixNano()`", "1700000000000000000"],
      ],
    },
    faqs: [
      {
        question: "Vì sao cùng một timestamp lại hiện ra ngày giờ khác nhau?",
        answer:
          "Timestamp luôn là một mốc duy nhất trên trục thời gian (tính theo UTC); chỉ cách hiển thị ngày giờ mới phụ thuộc múi giờ. Ví dụ 1700000000 là 22:13:20 UTC nhưng là 05:13:20 ngày hôm sau ở giờ Việt Nam (UTC+7). Hãy đổi múi giờ trong công cụ để thấy sự khác biệt.",
      },
      {
        question: "Tôi dán số có 13 chữ số nhưng kết quả ra năm 1970?",
        answer:
          "Điều đó xảy ra khi một hệ thống coi giá trị mili giây là giây (hoặc ngược lại). Công cụ tự nhận dạng đơn vị theo số chữ số nên thường tránh được lỗi này; nếu bạn thấy năm 1970, hãy kiểm tra xem nguồn dữ liệu đang dùng đơn vị nào.",
      },
      {
        question: "Vấn đề năm 2038 (Y2038) là gì?",
        answer:
          "Các hệ thống lưu timestamp bằng số nguyên 32-bit có dấu sẽ tràn vào 03:14:07 UTC ngày 19/01/2038 (giá trị 2147483647). JavaScript và hầu hết hệ thống 64-bit hiện đại không bị ảnh hưởng, nhưng hệ thống nhúng và cơ sở dữ liệu cũ cần được kiểm tra.",
      },
    ],
  };
