import { defineToolStrings } from "@/lib/i18n/tool-strings";

export const STRINGS = defineToolStrings(
  {
    noTextToCompare: "Chưa có dữ liệu để so sánh",
    enterOrPasteTextInto: "Hãy nhập hoặc dán nội dung vào hai khung văn bản gốc và văn bản đã sửa, hoặc nạp ngay một mẫu thử nghiệm có sẵn.",
    loadSample: "Chèn mẫu thử ngay",
    openEditor: "Soạn thảo văn bản",
    textsAreCompletelyIdentical: "Hai văn bản hoàn toàn trùng khớp",
    editTexts: "Chỉnh sửa thêm",
    originalText: "Văn bản gốc (Original)",
    lines: "dòng",
    modifiedText: "Văn bản đã sửa (Modified)",
    backToEditor: "Quay lại soạn thảo (Ctrl+E)",
    edit: "Sửa văn bản",
    unifiedDiff: "Chế độ hợp nhất (Unified Diff)",
    rows: "dòng hiển thị",
    bothFilesContainIdenticalLines: "Cả hai văn bản đều có {originalLines} dòng giống hệt nhau, không có bất kỳ ký tự nào bị thay đổi.",
  },
  {
    noTextToCompare: "No text to compare",
    enterOrPasteTextInto: "Enter or paste text into the original and modified panes, or load a sample dataset to see differences.",
    loadSample: "Load sample",
    openEditor: "Open editor",
    textsAreCompletelyIdentical: "Texts are completely identical",
    editTexts: "Edit texts",
    originalText: "Original Text",
    lines: "lines",
    modifiedText: "Modified Text",
    backToEditor: "Back to editor",
    edit: "Edit",
    unifiedDiff: "Unified Diff",
    rows: "rows",
    bothFilesContainIdenticalLines: "Both files contain {originalLines} identical lines with zero modifications.",
  }
);
