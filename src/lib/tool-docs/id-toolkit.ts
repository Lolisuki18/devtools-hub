import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Công cụ ID (ID Toolkit)",
  category: "Nhóm Dữ liệu (Data)",
  overview:
    "Hai việc thường gặp với mã định danh: tạo ID ngắn an toàn và đọc ra một ID lạ là gì. Chế độ Tạo ID sinh NanoID (độ dài và bộ ký tự tùy chọn, kèm ước tính xác suất trùng) và KSUID. Chế độ Soi ID nhận UUID, ULID, KSUID, MongoDB ObjectId và Snowflake, cho biết loại và thời điểm tạo. Mọi thứ chạy trong trình duyệt, ngẫu nhiên lấy từ crypto.getRandomValues.",
  features: [
    {
      title: "NanoID không thiên lệch",
      description: "Mỗi ký tự được chọn đều nhau: byte ngẫu nhiên vượt quá bội số lớn nhất của kích thước bộ ký tự bị bỏ qua thay vì lấy phần dư, tránh làm một số ký tự xuất hiện nhiều hơn. Có sẵn các bộ ký tự mặc định, hex, chỉ số, dễ đọc (bỏ 0 O 1 l I) và tùy chỉnh.",
    },
    {
      title: "Ước tính xác suất trùng",
      description: "Theo bài toán ngày sinh nhật, công cụ cho biết cần khoảng bao nhiêu ID để có 1% khả năng trùng và mất bao nhiêu năm ở tốc độ bạn nhập, để chọn độ dài đủ an toàn.",
    },
    {
      title: "KSUID",
      description: "27 ký tự base62 gồm 4 byte thời gian (giây từ 2014-03-05) và 16 byte ngẫu nhiên, sắp xếp được theo thời gian.",
    },
    {
      title: "Soi nhiều loại ID cùng lúc",
      description: "UUID v1, v6, v7 có thời gian; v4 và v3/v5 không có thì công cụ nói rõ chứ không bịa. ULID, KSUID, ObjectId và Snowflake (Twitter/X, Discord) đều đọc ra thời điểm tạo. Dán nhiều ID, mỗi dòng một cái.",
    },
  ],
  cheatsheet: {
    title: "Nhận diện ID",
    description: "Dạng văn bản của từng loại ID.",
    headers: ["Loại", "Dạng", "Chứa thời gian"],
    rows: [
      ["UUID", "8-4-4-4-12 ký tự hex", "v1, v6, v7"],
      ["ULID", "26 ký tự Crockford base32", "48 bit mili giây"],
      ["KSUID", "27 ký tự base62", "32 bit giây từ 2014"],
      ["ObjectId", "24 ký tự hex", "4 byte giây Unix"],
      ["Snowflake", "15 đến 20 chữ số", "41 bit mili giây từ một mốc riêng"],
      ["NanoID", "21 ký tự mặc định", "Không"],
    ],
  },
  faqs: [
    {
      question: "Vì sao một Snowflake có thể đọc ra hai thời điểm khác nhau?",
      answer: "Twitter/X và Discord cùng dùng cấu trúc Snowflake nhưng mốc thời gian gốc khác nhau (2010 và 2015). Công cụ hiển thị cách đọc hợp lý nhất và liệt kê cách còn lại để bạn tự đối chiếu với nguồn gốc ID.",
    },
    {
      question: "NanoID dài bao nhiêu thì đủ?",
      answer: "Mặc định 21 ký tự (126 bit) tương đương UUID v4 về độ an toàn va chạm. Với ID chỉ có số hoặc bộ ký tự nhỏ, phần ước tính xác suất trùng sẽ cho thấy bạn cần dài hơn bao nhiêu.",
    },
    {
      question: "Có nên dùng ID có thể sắp xếp theo thời gian làm khóa chính không?",
      answer: "Thường là nên, vì chèn vào B-tree gần như tuần tự nên ít phân mảnh hơn UUID v4. Công cụ So sánh khóa chính (DB PK Calculator) cho thấy chênh lệch dung lượng cụ thể. Lưu ý ID sắp xếp theo thời gian để lộ thời điểm tạo.",
    },
  ],
};
