import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    title: "Nén ảnh WebP / AVIF",
    description:
      "Nén và đổi định dạng ảnh bằng canvas ngay trên trình duyệt - ảnh không bao giờ rời khỏi máy bạn.",
    drop: "Kéo-thả ảnh vào đây hoặc bấm để chọn",
    format: "Định dạng đầu ra",
    quality: "Chất lượng",
    maxSize: "Cạnh dài tối đa (px, 0 = giữ nguyên)",
    original: "Ảnh gốc",
    compressed: "Sau khi nén",
    download: "Tải xuống",
    clear: "Xóa",
    notImage: "Chỉ hỗ trợ tệp ảnh (PNG, JPEG, WebP, GIF, BMP, AVIF)",
    tooBig: "Ảnh quá lớn (tối đa 40 MB)",
    qualityNa: "PNG không mất dữ liệu nên không dùng thanh chất lượng",
    smaller: "nhỏ hơn",
    larger: "lớn hơn",
    thisBrowserCannotEncodeThe:
      "Trình duyệt này không mã hóa được {requested}, kết quả đã tự chuyển sang PNG. Hãy thử WebP hoặc JPEG.",
  },
  {
    title: "WebP / AVIF Image Compressor",
    description:
      "Compress and convert images with canvas right in your browser - your images never leave your device.",
    drop: "Drag & drop an image here or click to choose",
    format: "Output format",
    quality: "Quality",
    maxSize: "Max longest side (px, 0 = keep)",
    original: "Original",
    compressed: "Compressed",
    download: "Download",
    clear: "Clear",
    notImage:
      "Only image files are supported (PNG, JPEG, WebP, GIF, BMP, AVIF)",
    tooBig: "Image is too large (max 40 MB)",
    qualityNa: "PNG is lossless, so quality doesn't apply",
    smaller: "smaller",
    larger: "larger",
    thisBrowserCannotEncodeThe:
      "This browser cannot encode {requested}; the output fell back to PNG. Try WebP or JPEG.",
  },
);
