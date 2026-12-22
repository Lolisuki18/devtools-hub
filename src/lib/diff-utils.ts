import {
  diffLines,
  diffWordsWithSpace,
  diffChars,
  createPatch,
  type Change,
} from "diff";

export type DiffViewMode = "split" | "unified";
export type DiffGranularity = "lines" | "words" | "chars";

export interface DiffOptions {
  viewMode: DiffViewMode;
  granularity: DiffGranularity;
  ignoreWhitespace: boolean;
  caseSensitive: boolean;
}

export interface DiffPart {
  value: string;
  added?: boolean;
  removed?: boolean;
}

export interface DiffLine {
  type: "added" | "removed" | "unchanged" | "empty";
  lineNumber?: number;
  text: string;
  parts?: DiffPart[];
}

export interface SplitDiffRow {
  id: string;
  type: "added" | "removed" | "modified" | "unchanged";
  left: DiffLine;
  right: DiffLine;
}

export interface UnifiedDiffLine {
  id: string;
  type: "added" | "removed" | "unchanged";
  oldLineNumber?: number;
  newLineNumber?: number;
  text: string;
  parts?: DiffPart[];
}

export interface DiffStats {
  added: number;
  removed: number;
  unchanged: number;
  totalChanges: number;
  originalLines: number;
  modifiedLines: number;
  isIdentical: boolean;
  isEmpty: boolean;
}

export interface DiffResult {
  splitRows: SplitDiffRow[];
  unifiedLines: UnifiedDiffLine[];
  stats: DiffStats;
  unifiedPatch: string;
}

export interface DiffPreset {
  id: string;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  descriptionEn: string;
  original: string;
  modified: string;
}

/**
 * Split text into lines, handling CRLF and preserving empty lines
 */
function splitIntoLines(text: string): string[] {
  if (!text) return [];
  const normalized = text.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
  }
  return lines;
}

/**
 * Compute intra-line word or char diff between two lines
 */
function computeIntraLineParts(
  oldLine: string,
  newLine: string,
  granularity: DiffGranularity,
  caseSensitive: boolean
): { leftParts?: DiffPart[]; rightParts?: DiffPart[] } {
  if (granularity === "lines") {
    return {};
  }

  const diffFn = granularity === "words" ? diffWordsWithSpace : diffChars;
  const changes = diffFn(oldLine, newLine, {
    ignoreCase: !caseSensitive,
  });

  const leftParts: DiffPart[] = [];
  const rightParts: DiffPart[] = [];

  for (const part of changes) {
    if (part.added) {
      rightParts.push({ value: part.value, added: true });
    } else if (part.removed) {
      leftParts.push({ value: part.value, removed: true });
    } else {
      leftParts.push({ value: part.value });
      rightParts.push({ value: part.value });
    }
  }

  return { leftParts, rightParts };
}

/**
 * Main diff calculation engine
 */
export function calculateDiff(
  oldText: string,
  newText: string,
  options: DiffOptions
): DiffResult {
  const isOldEmpty = !oldText || oldText.trim().length === 0;
  const isNewEmpty = !newText || newText.trim().length === 0;
  const isEmpty = isOldEmpty && isNewEmpty;

  if (isEmpty) {
    return {
      splitRows: [],
      unifiedLines: [],
      stats: {
        added: 0,
        removed: 0,
        unchanged: 0,
        totalChanges: 0,
        originalLines: 0,
        modifiedLines: 0,
        isIdentical: true,
        isEmpty: true,
      },
      unifiedPatch: "",
    };
  }

  // To support caseSensitive option while preserving original casing,
  // we compute the line diff matching using normalized texts if not case-sensitive.
  // jsdiff's ignoreWhitespace only trims each line, so runs of spaces inside a line are collapsed here.
  const forDiff = (text: string) => {
    const cased = options.caseSensitive ? text : text.toLowerCase();
    return options.ignoreWhitespace ? cased.replace(/[^\S\n]+/g, " ") : cased;
  };
  const textForDiffOld = forDiff(oldText);
  const textForDiffNew = forDiff(newText);

  const rawChanges: Change[] = diffLines(textForDiffOld, textForDiffNew, {
    ignoreWhitespace: options.ignoreWhitespace,
    ignoreNewlineAtEof: true, // otherwise adding a line after the last one also marks that last line as changed
    stripTrailingCr: true,
  });

  const originalLines = splitIntoLines(oldText);
  const modifiedLines = splitIntoLines(newText);

  const splitRows: SplitDiffRow[] = [];
  const unifiedLines: UnifiedDiffLine[] = [];

  let oldLineIdx = 0;
  let newLineIdx = 0;

  let oldLineCounter = 1;
  let newLineCounter = 1;

  let addedCount = 0;
  let removedCount = 0;
  let unchangedCount = 0;

  let i = 0;
  let rowId = 0;

  while (i < rawChanges.length) {
    const current = rawChanges[i];
    const next = i + 1 < rawChanges.length ? rawChanges[i + 1] : null;

    // Check if this is a modification block (removed followed by added)
    const isModification = current.removed && next && next.added;

    if (isModification && next) {
      const removedCountInBlock = current.count ?? splitIntoLines(current.value).length;
      const addedCountInBlock = next.count ?? splitIntoLines(next.value).length;

      const removedLines = originalLines.slice(oldLineIdx, oldLineIdx + removedCountInBlock);
      const addedLines = modifiedLines.slice(newLineIdx, newLineIdx + addedCountInBlock);

      oldLineIdx += removedCountInBlock;
      newLineIdx += addedCountInBlock;

      const maxLines = Math.max(removedLines.length, addedLines.length);

      removedCount += removedLines.length;
      addedCount += addedLines.length;

      for (let k = 0; k < maxLines; k++) {
        rowId++;
        const hasLeft = k < removedLines.length;
        const hasRight = k < addedLines.length;

        const leftText = hasLeft ? removedLines[k] : "";
        const rightText = hasRight ? addedLines[k] : "";

        let leftParts: DiffPart[] | undefined;
        let rightParts: DiffPart[] | undefined;

        if (hasLeft && hasRight) {
          const parts = computeIntraLineParts(
            leftText,
            rightText,
            options.granularity,
            options.caseSensitive
          );
          leftParts = parts.leftParts;
          rightParts = parts.rightParts;
        }

        const leftLine: DiffLine = hasLeft
          ? {
              type: "removed",
              lineNumber: oldLineCounter++,
              text: leftText,
              parts: leftParts,
            }
          : {
              type: "empty",
              text: "",
            };

        const rightLine: DiffLine = hasRight
          ? {
              type: "added",
              lineNumber: newLineCounter++,
              text: rightText,
              parts: rightParts,
            }
          : {
              type: "empty",
              text: "",
            };

        splitRows.push({
          id: `row-${rowId}`,
          type: hasLeft && hasRight ? "modified" : hasLeft ? "removed" : "added",
          left: leftLine,
          right: rightLine,
        });
      }

      // For unified view: all removed lines first, then all added lines
      for (let k = 0; k < removedLines.length; k++) {
        const leftText = removedLines[k];
        const rightText = k < addedLines.length ? addedLines[k] : "";
        let leftParts: DiffPart[] | undefined;
        if (rightText) {
          leftParts = computeIntraLineParts(
            leftText,
            rightText,
            options.granularity,
            options.caseSensitive
          ).leftParts;
        }

        unifiedLines.push({
          id: `u-${rowId}-del-${k}`,
          type: "removed",
          oldLineNumber: oldLineCounter - removedLines.length + k,
          text: leftText,
          parts: leftParts,
        });
      }

      for (let k = 0; k < addedLines.length; k++) {
        const rightText = addedLines[k];
        const leftText = k < removedLines.length ? removedLines[k] : "";
        let rightParts: DiffPart[] | undefined;
        if (leftText) {
          rightParts = computeIntraLineParts(
            leftText,
            rightText,
            options.granularity,
            options.caseSensitive
          ).rightParts;
        }

        unifiedLines.push({
          id: `u-${rowId}-add-${k}`,
          type: "added",
          newLineNumber: newLineCounter - addedLines.length + k,
          text: rightText,
          parts: rightParts,
        });
      }

      i += 2; // Handled both current and next
      continue;
    }

    if (current.removed) {
      const lineCount = current.count ?? splitIntoLines(current.value).length;
      const lines = originalLines.slice(oldLineIdx, oldLineIdx + lineCount);
      oldLineIdx += lineCount;
      removedCount += lines.length;

      for (const lineText of lines) {
        rowId++;
        const lineNum = oldLineCounter++;

        splitRows.push({
          id: `row-${rowId}`,
          type: "removed",
          left: {
            type: "removed",
            lineNumber: lineNum,
            text: lineText,
          },
          right: {
            type: "empty",
            text: "",
          },
        });

        unifiedLines.push({
          id: `u-${rowId}`,
          type: "removed",
          oldLineNumber: lineNum,
          text: lineText,
        });
      }
      i++;
      continue;
    }

    if (current.added) {
      const lineCount = current.count ?? splitIntoLines(current.value).length;
      const lines = modifiedLines.slice(newLineIdx, newLineIdx + lineCount);
      newLineIdx += lineCount;
      addedCount += lines.length;

      for (const lineText of lines) {
        rowId++;
        const lineNum = newLineCounter++;

        splitRows.push({
          id: `row-${rowId}`,
          type: "added",
          left: {
            type: "empty",
            text: "",
          },
          right: {
            type: "added",
            lineNumber: lineNum,
            text: lineText,
          },
        });

        unifiedLines.push({
          id: `u-${rowId}`,
          type: "added",
          newLineNumber: lineNum,
          text: lineText,
        });
      }
      i++;
      continue;
    }

    // Unchanged lines
    const lineCount = current.count ?? splitIntoLines(current.value).length;
    const lines = originalLines.slice(oldLineIdx, oldLineIdx + lineCount);
    oldLineIdx += lineCount;
    newLineIdx += lineCount;
    unchangedCount += lines.length;

    for (const lineText of lines) {
      rowId++;
      const oldNum = oldLineCounter++;
      const newNum = newLineCounter++;

      splitRows.push({
        id: `row-${rowId}`,
        type: "unchanged",
        left: {
          type: "unchanged",
          lineNumber: oldNum,
          text: lineText,
        },
        right: {
          type: "unchanged",
          lineNumber: newNum,
          text: lineText,
        },
      });

      unifiedLines.push({
        id: `u-${rowId}`,
        type: "unchanged",
        oldLineNumber: oldNum,
        newLineNumber: newNum,
        text: lineText,
      });
    }

    i++;
  }

  const originalTotalLines = oldLineCounter - 1;
  const modifiedTotalLines = newLineCounter - 1;
  const totalChanges = addedCount + removedCount;
  const isIdentical = totalChanges === 0;

  // Generate standard unified git patch string
  const unifiedPatch = createPatch(
    "diff.txt",
    oldText,
    newText,
    "Original",
    "Modified",
    {
      ignoreWhitespace: options.ignoreWhitespace,
      stripTrailingCr: true,
    }
  );

  return {
    splitRows,
    unifiedLines,
    stats: {
      added: addedCount,
      removed: removedCount,
      unchanged: unchangedCount,
      totalChanges,
      originalLines: originalTotalLines,
      modifiedLines: modifiedTotalLines,
      isIdentical,
      isEmpty: false,
    },
    unifiedPatch,
  };
}

/**
 * Sample Presets for quick demonstration
 */
export const DIFF_PRESETS: DiffPreset[] = [
  {
    id: "typescript-code",
    titleVi: "Mã nguồn TypeScript / JS",
    titleEn: "TypeScript / JS Code",
    descriptionVi: "So sánh tái cấu trúc hàm fetch API từ callback sang async/await và bắt lỗi",
    descriptionEn: "Refactor API handler from legacy callback to typed async/await with error handling",
    original: `function fetchUserData(userId) {
  // Legacy callback implementation
  console.log("Fetching user: " + userId);
  var url = "https://api.example.com/users/" + userId;
  
  return fetch(url)
    .then(function(response) {
      if (response.status == 200) {
        return response.json();
      }
      throw new Error("Failed to load user");
    })
    .catch(function(err) {
      console.error(err);
      return null;
    });
}`,
    modified: `interface UserData {
  id: string;
  name: string;
  email: string;
}

export async function fetchUserData(userId: string): Promise<UserData | null> {
  // Modern async/await with type safety
  const url = \`https://api.example.com/v2/users/\${encodeURIComponent(userId)}\`;
  
  try {
    const response = await fetch(url, {
      headers: { "Accept": "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(\`HTTP error \${response.status}: \${response.statusText}\`);
    }

    const data: UserData = await response.json();
    return data;
  } catch (error) {
    console.error("fetchUserData failed:", error);
    return null;
  }
}`,
  },
  {
    id: "json-package",
    titleVi: "Cấu hình JSON (package.json)",
    titleEn: "JSON Config (package.json)",
    descriptionVi: "Nâng cấp phiên bản thư viện và bổ sung các script kiểm tra mã nguồn",
    descriptionEn: "Upgrade dependencies and add production build and linting scripts",
    original: `{
  "name": "my-awesome-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "next": "14.2.0"
  }
}`,
    modified: `{
  "name": "my-awesome-app",
  "version": "1.2.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --max-warnings 0",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "next": "15.0.0",
    "sonner": "^2.0.0",
    "lucide-react": "^1.48.0"
  }
}`,
  },
  {
    id: "markdown-doc",
    titleVi: "Tài liệu Markdown",
    titleEn: "Markdown Documentation",
    descriptionVi: "Biên tập đoạn giới thiệu sản phẩm và bổ sung danh sách tính năng",
    descriptionEn: "Documentation revision with improved typography and detailed feature list",
    original: `# Dự án DevTools Hub

Một công cụ tiện ích nhỏ chạy trên web để phục vụ lập trình viên.

## Các tính năng hiện tại:
* Định dạng JSON
* Mã hóa Base64
* Viết Markdown

Lưu ý: Dữ liệu có thể được lưu tạm thời.`,
    modified: `# DevTools Hub — Bộ Công Cụ Lập Trình Viên

DevTools Hub là không gian tập trung gồm các công cụ thiết yếu dành cho lập trình viên hiện đại, hoạt động **100% offline ngay trên trình duyệt**.

## Các tính năng nổi bật:
- **Kiểm tra JSON**: Phân tích cú pháp và hiển thị cây dữ liệu trực quan.
- **Mã hóa Base64 & URL**: Hỗ trợ chuyển đổi chuỗi an toàn.
- **Markdown Editor**: Soạn thảo với bản xem trước GitHub chuẩn xác.
- **Regex Tester**: Thử nghiệm biểu thức chính quy kèm giải thích chi tiết.
- **Text Diff Checker**: So sánh văn bản từng dòng và từng ký tự.

> **Riêng tư**: Toàn bộ dữ liệu được xử lý cục bộ tại máy khách, không gửi bất kỳ request nào ra ngoài.`,
  },
];
