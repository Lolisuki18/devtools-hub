import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";

export const doc: Omit<ToolDocumentationProps, "toolId"> = {
  toolName: "Nén ảnh WebP / AVIF (Image Compressor)",
  category: "Nhóm Thiết kế (Design)",
  overview:
    "Ảnh thường chiếm phần lớn dung lượng trang web, và chuyển từ PNG/JPEG sang WebP hoặc AVIF có thể giảm kích thước đáng kể mà mắt thường khó nhận ra khác biệt. Thay vì tải ảnh lên một dịch vụ bên thứ ba, công cụ này giải mã ảnh, thu nhỏ (nếu muốn) rồi mã hoá lại bằng `canvas` của chính trình duyệt, nên ảnh - kể cả ảnh nội bộ hay tài liệu nhạy cảm - không bao giờ rời khỏi máy bạn.",
  features: [
    {
      title: "Nhiều định dạng đầu ra",
      description:
        "Xuất ra WebP, AVIF, JPEG hoặc PNG. Công cụ phát hiện khi trình duyệt không mã hoá được định dạng yêu cầu (ví dụ AVIF ở nhiều trình duyệt) và báo rõ thay vì âm thầm cho kết quả khác.",
    },
    {
      title: "Điều chỉnh chất lượng và kích thước",
      description:
        "Thanh chất lượng 1–100 cho các định dạng nén mất dữ liệu, cùng ô giới hạn cạnh dài tối đa để thu nhỏ ảnh theo tỉ lệ. Kết quả cập nhật ngay, hiển thị dung lượng trước/sau và phần trăm tiết kiệm.",
    },
    {
      title: "So sánh trực quan và tải về",
      description:
        "Ảnh gốc và ảnh sau nén hiển thị cạnh nhau (nền ô vuông cho ảnh trong suốt). Tải về với tên tệp có hậu tố -compressed và đúng phần mở rộng.",
    },
  ],
  cheatsheet: {
    title: "Chọn định dạng nào?",
    description: "Gợi ý nhanh theo loại ảnh và mức độ hỗ trợ của trình duyệt:",
    headers: ["Định dạng", "Phù hợp với", "Hỗ trợ trong trình duyệt"],
    rows: [
      [
        "WebP",
        "Ảnh chụp và đồ họa web nói chung; hỗ trợ trong suốt",
        "Hầu hết trình duyệt hiện đại",
      ],
      [
        "AVIF",
        "Dung lượng nhỏ nhất ở cùng chất lượng",
        "Hiển thị rộng rãi, nhưng mã hoá bằng canvas còn hạn chế",
      ],
      [
        "JPEG",
        "Ảnh chụp, tương thích tuyệt đối",
        "Mọi nơi (không có độ trong suốt)",
      ],
      [
        "PNG",
        "Ảnh chụp màn hình, logo, đồ họa cần giữ nguyên điểm ảnh",
        "Mọi nơi (không mất dữ liệu)",
      ],
    ],
  },
  faqs: [
    {
      question: "Vì sao chọn AVIF nhưng kết quả lại là PNG?",
      answer:
        "Mã hoá AVIF bằng canvas.toBlob chỉ có ở một số trình duyệt. Khi không hỗ trợ, trình duyệt tự trả về PNG; công cụ nhận ra điều này và hiện cảnh báo. Hãy thử WebP hoặc JPEG nếu cần ảnh nhỏ.",
    },
    {
      question: "Ảnh có bị tải lên máy chủ không?",
      answer:
        "Không. Tệp được đọc bằng createImageBitmap, vẽ lên canvas và mã hoá lại hoàn toàn trong bộ nhớ trình duyệt. DevForge không có backend nên không có nơi nào để nhận ảnh của bạn.",
    },
    {
      question: "Vì sao ảnh PNG sau nén đôi khi còn lớn hơn ảnh gốc?",
      answer:
        "PNG nén không mất dữ liệu nên trình duyệt không có thanh chất lượng để giảm; nếu ảnh gốc đã được tối ưu bằng công cụ chuyên dụng, kết quả có thể lớn hơn. Hãy thử WebP/JPEG hoặc giảm kích thước ảnh.",
    },
  ],
};
