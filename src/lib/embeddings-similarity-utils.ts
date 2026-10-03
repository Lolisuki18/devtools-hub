// Utilities and Presets for Text Embeddings & Cosine Similarity

export interface EmbeddingPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  textA: string;
  textB: string;
}

export interface SimilarityResult {
  similarity: number;
  percentage: number;
  dimensions: number;
  vectorA: number[];
  vectorB: number[];
  executionTimeMs: number;
  level: "high" | "moderate" | "low" | "unrelated";
  descriptionVi: string;
  descriptionEn: string;
}

export interface ModelDownloadProgress {
  status: "init" | "downloading" | "ready" | "computing";
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
}

export const EMBEDDING_PRESETS: EmbeddingPreset[] = [
  {
    id: "semantic-paraphrase",
    nameVi: "Đồng nghĩa ngữ nghĩa (Paraphrase)",
    nameEn: "Semantic Paraphrase",
    descriptionVi:
      "Hai câu diễn đạt cùng ý nghĩa nhưng dùng từ vựng và cấu trúc ngữ pháp khác nhau",
    descriptionEn:
      "Two sentences expressing the same meaning using different vocabulary",
    textA:
      "Lập trình viên đang tích cực tối ưu hóa hiệu năng câu truy vấn để cải thiện tốc độ tải trang.",
    textB:
      "Kỹ sư phần mềm đang tinh chỉnh các lệnh database nhằm giúp website phản hồi nhanh hơn.",
  },
  {
    id: "qa-relevance",
    nameVi: "Câu hỏi & Trả lời (Q&A Relevance)",
    nameEn: "Question & Answer Relevance",
    descriptionVi:
      "Một câu hỏi kỹ thuật và câu trả lời tương ứng trong cùng ngữ cảnh",
    descriptionEn:
      "A technical question paired with its relevant answer context",
    textA:
      "Làm thế nào để chuyển đổi chuỗi JSON thành TypeScript interface tự động?",
    textB:
      "Bạn có thể sử dụng các công cụ như Quicktype hoặc DevForge để sinh code kiểu dữ liệu TypeScript từ JSON.",
  },
  {
    id: "different-topics",
    nameVi: "Khác chủ đề hoàn toàn (Unrelated Topics)",
    nameEn: "Completely Different Topics",
    descriptionVi:
      "Một câu về trí tuệ nhân tạo và một câu về công thức nấu ăn truyền thống",
    descriptionEn: "One sentence about AI and one about traditional cooking",
    textA:
      "Mạng nơ-ron Transformer trích xuất vector đặc trưng ngữ nghĩa với 384 chiều không gian.",
    textB:
      "Bí quyết nấu nước dùng phở bò thơm ngon là hầm xương ống cùng quế, hồi và thảo quả nướng.",
  },
  {
    id: "sentiment-contrast",
    nameVi: "Cùng chủ đề nhưng trái chiều (Contrast)",
    nameEn: "Same Topic, Opposing Sentiments",
    descriptionVi: "Đánh giá tích cực và tiêu cực về cùng một sản phẩm",
    descriptionEn: "Positive and negative reviews of the same software product",
    textA:
      "Ứng dụng này hoạt động cực kỳ mượt mà, giao diện tinh tế và đội ngũ hỗ trợ nhiệt tình.",
    textB:
      "Phần mềm chạy rất chậm chạp, liên tục bị văng lỗi và giao diện người dùng quá khó hiểu.",
  },
];

export function getSimilarityLevel(score: number): {
  level: "high" | "moderate" | "low" | "unrelated";
  descriptionVi: string;
  descriptionEn: string;
  badgeColor: string;
  barColor: string;
} {
  if (score >= 0.8) {
    return {
      level: "high",
      descriptionVi:
        "Độ tương đồng rất cao - Cùng ngữ nghĩa và mục đích cốt lõi",
      descriptionEn:
        "High Similarity - Strongly shared semantics and core intent",
      badgeColor:
        "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
      barColor: "bg-emerald-500",
    };
  }
  if (score >= 0.6) {
    return {
      level: "moderate",
      descriptionVi:
        "Tương đồng trung bình - Có mối liên hệ chặt chẽ hoặc cùng miền kiến thức",
      descriptionEn:
        "Moderate Similarity - Related context or overlapping concepts",
      badgeColor:
        "border-blue-500/40 bg-blue-500/10 text-blue-800 dark:text-blue-300",
      barColor: "bg-blue-500",
    };
  }
  if (score >= 0.35) {
    return {
      level: "low",
      descriptionVi:
        "Mức độ tương đồng thấp - Khác biệt chủ đề nhưng có thể chung từ khóa phụ",
      descriptionEn:
        "Low Similarity - Distinct topics with weak conceptual connection",
      badgeColor:
        "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300",
      barColor: "bg-amber-500",
    };
  }
  return {
    level: "unrelated",
    descriptionVi:
      "Không tương đồng - Hai văn bản thuộc hai ngữ cảnh hoàn toàn tách biệt",
    descriptionEn:
      "Unrelated - Completely disparate contexts or orthogonal semantics",
    badgeColor:
      "border-zinc-500/40 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300",
    barColor: "bg-zinc-500",
  };
}

export function formatVectorPreview(vector: number[], count = 6): string {
  if (!vector || vector.length === 0) return "[]";
  const slice = vector.slice(0, count).map((v) => v.toFixed(4));
  return `[${slice.join(", ")}, ... (${vector.length} dims)]`;
}
