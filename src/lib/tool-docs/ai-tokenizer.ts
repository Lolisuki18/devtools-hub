import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Đếm Token AI & Tính toán Chi phí API (AI Tokenizer & Cost Calculator)",
    category: "Nhóm Trí tuệ nhân tạo (AI)",
    overview:
      "Khi làm việc với các Mô hình ngôn ngữ lớn (LLM) như OpenAI GPT-4o, Anthropic Claude 3.5 hay Google Gemini 1.5, việc hiểu rõ cách thức phân tách câu chữ thành Token (Tokenization) và dự trù ngân sách API là yếu tố sống còn cho mọi kiến trúc ứng dụng AI. Thuật toán Byte-Pair Encoding (BPE) không chia từ theo dấu cách đơn thuần mà chia nhỏ văn bản thành các đoạn chuỗi nhị phân tối ưu. Tiện ích AI Tokenizer của Verdbench cung cấp bộ đếm token chuẩn xác 100% Client-Side sử dụng thư viện `js-tiktoken`, hỗ trợ đầy đủ bộ từ vựng 200,000 token mới nhất (`o200k_base` của GPT-4o/o1/o3-mini) và bộ mã hóa 100,000 token kinh điển (`cl100k_base` của GPT-4/Claude/Gemini). Người dùng có thể trực quan hóa từng token riêng biệt với dải màu pastel bắt mắt, theo dõi tỉ lệ ký tự trên token và tra cứu bảng giá so sánh chi phí đa mô hình theo thời gian thực.",
    features: [
      {
        title: "Bộ mã hóa BPE o200k_base & cl100k_base chuẩn xác",
        description:
          "Sử dụng thuật toán Tiktoken nguyên bản chạy trực tiếp trên trình duyệt, dùng cùng bảng mã với các mô hình OpenAI; token do API tự thêm quanh mỗi tin nhắn không được tính.",
      },
      {
        title: "Trực quan hóa Tokens với dải màu Pastel luân phiên",
        description:
          "Từng token được phân biệt rõ ràng bằng màu sắc riêng biệt, cho phép rê chuột để tra cứu Token ID, mã Hex, độ dài byte và sao chép ID chỉ với 1 cú nhấp chuột.",
      },
      {
        title: "Bảng tính chi phí đa mô hình (Multi-Model Cost Comparison)",
        description:
          "Tự động tính toán chi phí Input, Output và chi phí cho 1,000 lượt gọi API trên các mô hình hàng đầu hiện nay: GPT-4o, GPT-4o mini, Claude 3.5 Sonnet, Claude 3.5 Haiku, Gemini 1.5 Flash và DeepSeek V3.",
      },
    ],
    cheatsheet: {
      title: "Bảng đối chiếu giá API và bộ mã hóa của các mô hình AI phổ biến",
      description:
        "Thông số kỹ thuật và mức giá tham chiếu tiêu chuẩn (tính trên 1 triệu tokens):",
      headers: ["Mô hình AI", "Bộ mã hóa", "Giá Input / 1M", "Giá Output / 1M", "Context Window"],
      rows: [
        [
          "GPT-4o",
          "o200k_base",
          "$2.50 (Cached: $1.25)",
          "$10.00",
          "128,000 tokens",
        ],
        [
          "GPT-4o mini",
          "o200k_base",
          "$0.15 (Cached: $0.075)",
          "$0.60",
          "128,000 tokens",
        ],
        [
          "o3-mini",
          "o200k_base",
          "$1.10 (Cached: $0.55)",
          "$4.40",
          "200,000 tokens",
        ],
        [
          "Claude 3.5 Sonnet",
          "cl100k_base eq.",
          "$3.00",
          "$15.00",
          "200,000 tokens",
        ],
        [
          "Claude 3.5 Haiku",
          "cl100k_base eq.",
          "$0.80",
          "$4.00",
          "200,000 tokens",
        ],
        [
          "Gemini 1.5 Flash",
          "cl100k_base eq.",
          "$0.075",
          "$0.30",
          "1,000,000 tokens",
        ],
        [
          "Gemini 1.5 Pro",
          "cl100k_base eq.",
          "$1.25",
          "$5.00",
          "2,000,000 tokens",
        ],
        [
          "DeepSeek V3",
          "cl100k_base eq.",
          "$0.14 (Cached: $0.014)",
          "$0.28",
          "64,000 tokens",
        ],
      ],
    },
    faqs: [
      {
        question: "Token trong mô hình ngôn ngữ lớn (LLM) là gì và tương đương bao nhiêu ký tự?",
        answer:
          "Token là đơn vị cơ bản mà các mô hình AI đọc và xử lý văn bản. Một token không nhất thiết là một từ nguyên vẹn: nó có thể là một từ ngắn (ví dụ: 'cat'), một phần của từ dài (ví dụ: 'token' và 'ization'), hoặc thậm chí là một ký tự đơn hay dấu cách. Theo quy tắc kinh nghiệm thông thường với tiếng Anh, 1 token tương đương khoảng 4 ký tự hoặc 0.75 từ. Đối với mã nguồn lập trình hoặc ngôn ngữ có dấu thanh như tiếng Việt, số ký tự trên mỗi token có thể dao động từ 1.5 đến 3 ký tự.",
      },
      {
        question: "Tại sao bộ mã hóa o200k_base của GPT-4o lại tiết kiệm chi phí hơn cl100k_base?",
        answer:
          "OpenAI đã mở rộng từ vựng của bộ mã hóa từ 100,000 token (cl100k_base trên GPT-4) lên 200,000 token (o200k_base trên GPT-4o). Nhờ có kho từ điển phong phú hơn, GPT-4o có thể gom các từ ghép, cụm từ phổ biến và đặc biệt là các ngôn ngữ phi Latinh (như tiếng Việt, tiếng Nhật, tiếng Trung) vào ít token hơn từ 15% đến 30%. Ít token hơn đồng nghĩa với việc tốc độ phản hồi nhanh hơn và hóa đơn API giảm đi đáng kể.",
      },
      {
        question: "Sự khác biệt giữa chi phí Input Tokens và Output Tokens là gì?",
        answer:
          "Input Tokens là số lượng token trong câu lệnh (Prompt, System Message, Chat History) mà bạn gửi lên mô hình để đọc hiểu. Output Tokens (hoặc Completion Tokens) là số lượng token do AI tự động sinh ra và trả về. Chi phí cho Output Tokens thường đắt gấp 3 đến 5 lần Input Tokens vì quá trình sinh văn bản (Autoregressive Generation) đòi hỏi máy chủ phải chạy suy luận tuần tự từng từ một, tiêu tốn năng lực tính toán GPU lớn hơn rất nhiều so với việc nạp đọc song song Input.",
      },
      {
        question: "Prompt Caching (Bộ nhớ đệm câu lệnh) hoạt động như thế nào và tiết kiệm được bao nhiêu?",
        answer:
          "Hầu hết các nhà cung cấp như OpenAI, Anthropic và DeepSeek hiện nay đều hỗ trợ tính năng Prompt Caching. Khi bạn gửi lại cùng một đoạn System Prompt dài hoặc tài liệu tham khảo ngữ cảnh lặp lại giữa các lượt hội thoại, máy chủ sẽ đọc từ bộ nhớ đệm RAM thay vì tính toán lại từ đầu. Chi phí cho các Cached Input Tokens này được giảm giá từ 50% đến 90% so với giá Input thông thường.",
      },
      {
        question: "Dữ liệu văn bản hoặc mã nguồn của tôi có bị gửi lên máy chủ khi đếm token không?",
        answer:
          "Tuyệt đối không. Toàn bộ logic tách từ BPE và tính toán chi phí được thực thi 100% bằng JavaScript thuần trên trình duyệt của bạn thông qua thư viện 'js-tiktoken'. Không có bất kỳ dòng văn bản, khóa API hay thông tin riêng tư nào được truyền tải qua internet.",
      },
    ],
  };
