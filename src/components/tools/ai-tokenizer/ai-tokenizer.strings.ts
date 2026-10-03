import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    pastedTextFromClipboard: "Đã dán văn bản từ clipboard",
    cannotReadClipboard: "Không thể đọc từ clipboard",
    clearedInput: "Đã xóa nội dung",
    copiedInputTextToClipboard: "Đã sao chép văn bản vào clipboard",
    aiTokenizerApiCostCalculator: "Đếm Token AI & Tính toán Chi phí API",
    realTimeTokenCountingWith: "Phân tích số lượng tokens thời gian thực theo chuẩn bộ mã hóa o200k_base (GPT-4o) và cl100k_base, hiển thị trực quan phân rã từ ngữ và ước tính chính xác chi phí API.",
    selectModelEncoding: "Chọn Mô hình AI & Bộ mã hóa",
    presets: "Mẫu văn bản",
    selectSampleText: "Chọn đoạn văn bản mẫu",
    inputTextCode: "Văn bản đầu vào",
    lines: "dòng",
    chars: "ký tự",
    paste: "Dán",
    copy: "Sao chép",
    pasteYourTextSystemPrompt: "Dán đoạn văn bản, câu lệnh prompt hoặc mã nguồn vào đây để đếm tokens và xem phân tách từ ngữ...",
  },
  {
    pastedTextFromClipboard: "Pasted text from clipboard",
    cannotReadClipboard: "Cannot read clipboard",
    clearedInput: "Cleared input",
    copiedInputTextToClipboard: "Copied input text to clipboard",
    aiTokenizerApiCostCalculator: "AI Tokenizer & API Cost Calculator",
    realTimeTokenCountingWith: "Real-time token counting with o200k_base (GPT-4o) and cl100k_base encoders, visual word-to-token coloring, and accurate API cost estimation.",
    selectModelEncoding: "Select Model & Encoding",
    presets: "Presets",
    selectSampleText: "Select Sample Text",
    inputTextCode: "Input Text / Code",
    lines: "lines",
    chars: "chars",
    paste: "Paste",
    copy: "Copy",
    pasteYourTextSystemPrompt: "Paste your text, system prompt, or source code here to count tokens and inspect word splits...",
  }
);
