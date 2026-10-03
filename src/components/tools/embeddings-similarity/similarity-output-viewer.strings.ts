import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    copiedSimilarityReport: "Đã sao chép báo cáo tương đồng!",
    cosineSimilarityResult: "Kết quả Cosine Similarity",
    copied: "Đã sao chép!",
    copyReport: "Sao chép báo cáo",
    computingVectorEmbeddings: "Đang tính toán vector embeddings...",
    runningTransformerNeuralNetworkDirectly: "Thực thi mạng nơ-ron Transformer trực tiếp trên WebAssembly worker.",
    noComparisonDataYet: "Chưa có dữ liệu so sánh",
    enterTextAAndText: "Nhập hai đoạn văn bản A và B ở khung bên trái hoặc chọn một mẫu có sẵn, sau đó bấm 'Tạo Embeddings & So sánh'.",
    semanticSimilarity: "Độ tương đồng ngữ nghĩa",
    interpretation: "Nhận xét:",
    theseTwoTextsShareStrong: "Hai văn bản này rất phù hợp để làm tài liệu đối sánh ngữ nghĩa trong hệ thống tìm kiếm Vector Search hoặc RAG (Retrieval-Augmented Generation).",
    theTextsAreWellSeparated: "Hai văn bản có sự phân hóa rõ rệt về mặt ngữ nghĩa trong không gian vector đa chiều.",
    text384DimensionalDenseVectors: "Không gian Vector 384 chiều (Dense Vectors)",
    copiedVectorArray384Float: "Đã sao chép mảng Vector {which} (384 số thực)",
  },
  {
    copiedSimilarityReport: "Copied similarity report!",
    cosineSimilarityResult: "Cosine Similarity Result",
    copied: "Copied!",
    copyReport: "Copy Report",
    computingVectorEmbeddings: "Computing vector embeddings...",
    runningTransformerNeuralNetworkDirectly: "Running Transformer neural network directly in WebAssembly worker.",
    noComparisonDataYet: "No comparison data yet",
    enterTextAAndText: "Enter Text A and Text B on the left or pick a sample preset, then click 'Generate & Compare'.",
    semanticSimilarity: "Semantic Similarity",
    interpretation: "Interpretation:",
    theseTwoTextsShareStrong: "These two texts share strong contextual semantics, making them high-confidence matches in Vector Search or RAG pipelines.",
    theTextsAreWellSeparated: "The texts are well-separated in the 384-dimensional embedding space.",
    text384DimensionalDenseVectors: "384-Dimensional Dense Vectors",
    copiedVectorArray384Float: "Copied Vector {which} array (384 float dimensions)",
  }
);
