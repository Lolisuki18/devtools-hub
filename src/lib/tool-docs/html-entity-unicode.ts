import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "HTML entity / Unicode escape",
  category: "Nhóm Mã hóa (Encoding)",
  overview:
    "Chuyển văn bản qua lại giữa ký tự thật và các dạng escape: HTML entity (tên, thập phân, hex), escape Unicode của JavaScript/JSON, ES6, Python, `%uXXXX` và CSS. Hữu ích khi chèn tiếng Việt hay emoji vào HTML, JSON hoặc CSS mà file nguồn chỉ cho ASCII, khi đọc log bị escape, hoặc khi cần biết một ký tự lạ thật sự là gì. Bảng soi ký tự cho thấy code point, UTF-16 và UTF-8 của từng ký tự. Mọi thứ xử lý trong trình duyệt và không dùng DOM, nên không có HTML nào bị chạy.",
  features: [
    {
      title: "Chín định dạng trong một công cụ",
      description: "HTML chỉ thoát ký tự đặc biệt, HTML dạng tên (`&eacute;`), thập phân (`&#233;`), hex (`&#xE9;`), JS/JSON (`\\u00E9`), ES6 (`\\u{1F600}`), Python (`\\U0001F600`), `%u00E9` và CSS (`\\E9 `).",
    },
    {
      title: "Emoji và cặp thay thế (surrogate pair)",
      description: "Ký tự ngoài mặt phẳng cơ bản như 😀 được tách thành hai đơn vị `\\uD83D\\uDE00` ở dạng JS và `%u`, và được ghép lại khi giải mã. Dạng ES6 và Python dùng một code point.",
    },
    {
      title: "Chỉ mã hóa phần cần thiết",
      description: "Mặc định ASCII in được giữ nguyên để kết quả dễ đọc. Bỏ chọn ô này để mã hóa cả ASCII. Tab và xuống dòng luôn được giữ.",
    },
    {
      title: "Giải mã an toàn",
      description: "Entity lạ, code point không hợp lệ (như `&#xD800;`) và escape sai cú pháp được để nguyên thay vì đoán. `&#0;` được đổi thành ký tự thay thế U+FFFD theo chuẩn HTML.",
    },
    {
      title: "Soi từng ký tự",
      description: "Bảng liệt kê code point, UTF-16 và UTF-8 của tối đa 48 ký tự đầu, giúp phát hiện khoảng trắng lạ hoặc ký tự dễ nhầm.",
    },
  ],
  cheatsheet: {
    title: "Cùng một ký tự, nhiều cách viết",
    description: "Ví dụ với é (U+00E9), © và 😀 (U+1F600).",
    headers: ["Định dạng", "é", "😀"],
    rows: [
      ["HTML tên", "&eacute;", "(không có tên) &#x1F600;"],
      ["HTML thập phân", "&#233;", "&#128512;"],
      ["HTML hex", "&#xE9;", "&#x1F600;"],
      ["JS / JSON", "\\u00E9", "\\uD83D\\uDE00"],
      ["ES6", "\\u{E9}", "\\u{1F600}"],
      ["Python", "\\u00E9", "\\U0001F600"],
      ["%uXXXX", "%u00E9", "%uD83D%uDE00"],
      ["CSS", "\\E9 ", "\\1F600 "],
    ],
  },
  faqs: [
    {
      question: "Vì sao dạng CSS có dấu cách ở cuối?",
      answer: "Escape CSS kết thúc ở ký tự không phải hex đầu tiên, và một dấu cách ngay sau nó được bỏ qua. Thêm dấu cách luôn đúng, kể cả khi ký tự kế tiếp là chữ số hoặc chữ a-f.",
    },
    {
      question: "`%uXXXX` có phải chuẩn URL không?",
      answer: "Không. Đó là kiểu escape cũ của JavaScript (`escape()`) và một số WAF/log. Chuẩn URL dùng UTF-8 phần trăm như `%C3%A9`, bạn nên dùng công cụ URL Encoder cho trường hợp đó.",
    },
    {
      question: "Tôi nên dùng HTML entity dạng tên hay dạng số?",
      answer: "Với UTF-8 hiện đại, thường chẳng cần entity cho chữ có dấu, chỉ cần thoát `& < > \" '`. Dạng số dùng được với mọi ký tự, dạng tên dễ đọc hơn nhưng chỉ có cho một tập nhỏ.",
    },
  ],
};
