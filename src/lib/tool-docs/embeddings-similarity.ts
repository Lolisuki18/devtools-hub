import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
    toolName: "Trích xuất Text Embeddings & Đo tương đồng Cosine Similarity (Client-Side AI)",
    category: "Nhóm Trí tuệ nhân tạo (AI)",
    overview:
      "Trong kỷ nguyên của Trí tuệ nhân tạo và Mô hình ngôn ngữ lớn (LLM), Vector Embeddings là nền tảng cốt lõi cho mọi hệ thống Semantic Search (Tìm kiếm ngữ nghĩa), RAG (Retrieval-Augmented Generation) và phát hiện nội dung tương đồng. Thay vì so khớp chuỗi ký tự thô ráp (như thuật toán Levenshtein hay Regex), Embeddings ánh xạ câu văn thành một điểm tọa độ trong không gian vector đa chiều (384 chiều với mô hình all-MiniLM-L6-v2), nơi các khái niệm gần nghĩa sẽ nằm sát cạnh nhau. Tiện ích Local Text Embeddings của Verdbench sử dụng thư viện Transformers.js và ONNX Runtime Web để chạy mạng nơ-ron Transformer trực tiếp trong trình duyệt thông qua WebAssembly và Web Worker. Người dùng có thể đối sánh hai đoạn văn bản bất kỳ, tính toán góc Cosine Similarity chuẩn xác và xem mảng vector nhị phân mà không cần gọi API OpenAI, không tốn chi phí token và bảo mật dữ liệu riêng tư 100%.",
    features: [
      {
        title: "Mô hình Transformer all-MiniLM-L6-v2 100% Client-Side",
        description:
          "Chạy mô hình học sâu hàng đầu của Hugging Face/Sentence Transformers trực tiếp qua WebAssembly (ONNX Runtime Web), không gửi bất kỳ ký tự nào lên máy chủ bên ngoài.",
      },
      {
        title: "Tách luồng Web Worker tối ưu hiệu năng",
        description:
          "Quá trình tải trọng số mô hình (~22MB chỉ nạp một lần duy nhất vào bộ nhớ cache) và tính toán ma trận vector được thực thi ngầm trên Web Worker, giữ cho giao diện React luôn mượt mà 60 FPS.",
      },
      {
        title: "Trực quan hóa Cosine Similarity & Vector Inspector",
        description:
          "Hiển thị điểm số tương đồng trực quan với thước đo phần trăm, phân cấp độ tin cậy ngữ nghĩa, cho phép mở rộng xem chi tiết và sao chép toàn bộ mảng 384 số thực đã chuẩn hóa L2.",
      },
    ],
    cheatsheet: {
      title: "Bảng tra cứu thang điểm Cosine Similarity và ứng dụng thực tiễn",
      description:
        "Ý nghĩa của điểm số tương đồng Cosine (cos θ) trong không gian vector embedding:",
      headers: ["Thang điểm Cosine", "Độ tương đồng", "Bản chất ngữ nghĩa", "Ứng dụng trong AI / Search"],
      rows: [
        [
          "0.80 – 1.00",
          "Rất cao (High)",
          "[check] Cùng thể hiện một ý tưởng cốt lõi, chỉ khác biệt về từ vựng đồng nghĩa hoặc ngữ pháp.",
          "Deduplication (lọc trùng lặp bài viết), khớp câu hỏi thường gặp FAQ chính xác tuyệt đối.",
        ],
        [
          "0.60 – 0.79",
          "Khá cao (Moderate)",
          "[check] Chung miền tri thức, chia sẻ nhiều khái niệm liên đới (ví dụ: câu hỏi và câu trả lời tương ứng).",
          "RAG Context Retrieval (trích xuất ngữ cảnh đưa vào Prompt LLM), tìm kiếm ngữ nghĩa.",
        ],
        [
          "0.35 – 0.59",
          "Thấp (Low)",
          "[check] Thuộc hai chủ đề khác biệt nhưng có thể chia sẻ một số từ khóa phụ hoặc phạm trù rộng.",
          "Gợi ý nội dung đọc thêm liên quan xa, phân cụm văn bản cấp vĩ mô.",
        ],
        [
          "0.00 – 0.34",
          "Không liên quan (Unrelated)",
          "[check] Hai văn bản thuộc hai ngữ cảnh hoàn toàn tách biệt, phương hướng vector gần như vuông góc.",
          "Loại bỏ triệt để khỏi kết quả tìm kiếm để tránh sinh ảo giác (hallucination).",
        ],
        [
          "< 0.00",
          "Ngược hướng (Negative)",
          "[check] Vector trỏ về hai hướng đối nghịch nhau trong không gian đa chiều.",
          "Nhận diện đối lập ngữ nghĩa sâu sắc hoặc phân cực cảm xúc (contrastive learning).",
        ],
      ],
    },
    faqs: [
      {
        question: "Vector Embeddings là gì và tại sao mô hình lại sử dụng 384 chiều?",
        answer:
          "Vector Embedding là biểu diễn toán học của văn bản dưới dạng một mảng các số thực (ví dụ: [-0.0421, 0.0812, ...]). Mô hình 'all-MiniLM-L6-v2' nén ngữ nghĩa của câu văn vào 384 chiều không gian (dimensions). Con số 384 là tỉ lệ vàng giữa độ chính xác nhận thức ngữ nghĩa và kích thước mô hình siêu nhẹ (~22MB), cho phép chạy cực nhanh trên mọi thiết bị cá nhân mà vẫn đạt điểm số benchmark tương đương các mô hình máy chủ cồng kềnh hàng gigabyte.",
      },
      {
        question: "Cosine Similarity khác biệt như thế nào so với tìm kiếm từ khóa truyền thống?",
        answer:
          "Tìm kiếm từ khóa truyền thống (như SQL LIKE, Regex hay Elasticsearch BM25) chỉ đếm số lần xuất hiện của các ký tự giống nhau. Nếu bạn tìm 'xe hơi' mà tài liệu viết là 'ô tô', tìm kiếm truyền thống sẽ thất bại. Ngược lại, Cosine Similarity đo góc giữa hai vector ngữ nghĩa: 'xe hơi' và 'ô tô' có vector chỉ về cùng một hướng, do đó đạt độ tương đồng trên 90% dù không chung một ký tự nào.",
      },
      {
        question: "Trình duyệt lưu trữ file mô hình AI ở đâu và có phải tải lại mỗi lần dùng không?",
        answer:
          "Transformers.js sử dụng cơ chế Browser Cache API (hoặc IndexedDB) của trình duyệt. Lần đầu tiên bạn chạy công cụ, trình duyệt sẽ tải tệp trọng số mô hình ONNX (~22MB) và lưu vĩnh viễn vào bộ nhớ đệm cục bộ. Ở các lần sử dụng tiếp theo, mô hình được nạp tức thì từ ổ cứng trong vòng vài chục mili-giây mà không tiêu tốn thêm bất kỳ dung lượng mạng internet nào.",
      },
      {
        question: "Tại sao công cụ bắt buộc phải chạy tính toán bên trong Web Worker?",
        answer:
          "Quá trình trích xuất embedding bao gồm việc chia từ (tokenization) và hàng triệu phép nhân ma trận trọng số nơ-ron (Matrix Multiplication). Nếu chạy các tác vụ nặng này trực tiếp trên luồng chính (Main Thread) của React, trình duyệt sẽ bị đơ cứng, giật lag giao diện và nút bấm không thể phản hồi. Bằng việc chuyển toàn bộ pipeline sang Web Worker độc lập, giao diện của bạn luôn duy trì độ mượt 60 FPS hoàn hảo.",
      },
      {
        question: "Dữ liệu văn bản của tôi có bị thu thập hoặc huấn luyện AI không?",
        answer:
          "Tuyệt đối không. Mô hình AI 'all-MiniLM-L6-v2' đã được huấn luyện sẵn (Pre-trained) và chỉ thực hiện nhiệm vụ suy luận (Inference) thuần túy bên trong môi trường WebAssembly của trình duyệt. Không có dữ liệu nào được gửi về máy chủ Verdbench hay bất kỳ bên thứ ba nào như OpenAI hay Google.",
      },
    ],
  };
