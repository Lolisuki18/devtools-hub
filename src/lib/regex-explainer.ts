export interface RegexExplanationItem {
  raw: string;
  category: "anchor" | "class" | "quantifier" | "group" | "operator" | "literal" | "flag";
  titleVi: string;
  titleEn: string;
  descVi: string;
  descEn: string;
}

export function explainRegexPattern(pattern: string, flags: string): RegexExplanationItem[] {
  const items: RegexExplanationItem[] = [];

  if (!pattern) return items;

  let i = 0;
  const len = pattern.length;

  while (i < len) {
    const char = pattern[i];

    // Escaped sequences
    if (char === "\\" && i + 1 < len) {
      const next = pattern[i + 1];
      const seq = "\\" + next;

      if (next === "d") {
        items.push({
          raw: seq,
          category: "class",
          titleVi: "Chữ số (Digit)",
          titleEn: "Digit Character",
          descVi: "Khớp bất kỳ chữ số nào từ 0 đến 9 (tương đương [0-9]).",
          descEn: "Matches any digit character from 0 to 9 (equivalent to [0-9]).",
        });
      } else if (next === "D") {
        items.push({
          raw: seq,
          category: "class",
          titleVi: "Không phải chữ số (Non-digit)",
          titleEn: "Non-digit Character",
          descVi: "Khớp bất kỳ ký tự nào KHÔNG phải chữ số (tương đương [^0-9]).",
          descEn: "Matches any character that is not a digit (equivalent to [^0-9]).",
        });
      } else if (next === "w") {
        items.push({
          raw: seq,
          category: "class",
          titleVi: "Ký tự từ (Word character)",
          titleEn: "Word Character",
          descVi: "Khớp chữ cái, chữ số hoặc dấu gạch dưới (tương đương [a-zA-Z0-9_]).",
          descEn: "Matches any letter, digit, or underscore (equivalent to [a-zA-Z0-9_]).",
        });
      } else if (next === "W") {
        items.push({
          raw: seq,
          category: "class",
          titleVi: "Ký tự không phải từ",
          titleEn: "Non-word Character",
          descVi: "Khớp bất kỳ ký tự nào ngoài chữ cái, chữ số, gạch dưới.",
          descEn: "Matches any non-word character (symbols, whitespace, etc.).",
        });
      } else if (next === "s") {
        items.push({
          raw: seq,
          category: "class",
          titleVi: "Khoảng trắng (Whitespace)",
          titleEn: "Whitespace Character",
          descVi: "Khớp dấu cách, phím tab, dấu xuống dòng hoặc ngắt trang.",
          descEn: "Matches space, tab, line break, or form feed.",
        });
      } else if (next === "S") {
        items.push({
          raw: seq,
          category: "class",
          titleVi: "Không phải khoảng trắng",
          titleEn: "Non-whitespace Character",
          descVi: "Khớp bất kỳ ký tự nào nhìn thấy được, không phải khoảng trắng.",
          descEn: "Matches any non-whitespace character.",
        });
      } else if (next === "b") {
        items.push({
          raw: seq,
          category: "anchor",
          titleVi: "Ranh giới từ (Word Boundary)",
          titleEn: "Word Boundary",
          descVi: "Khớp tại vị trí ranh giới giữa một ký tự từ và ký tự không phải từ.",
          descEn: "Matches at the boundary between a word character and a non-word character.",
        });
      } else if (next === "B") {
        items.push({
          raw: seq,
          category: "anchor",
          titleVi: "Không phải ranh giới từ",
          titleEn: "Non-word Boundary",
          descVi: "Khớp tại vị trí bên trong từ, không phải ranh giới.",
          descEn: "Matches at any position that is not a word boundary.",
        });
      } else {
        items.push({
          raw: seq,
          category: "literal",
          titleVi: `Ký tự thoát \\${next}`,
          titleEn: `Escaped Literal \\${next}`,
          descVi: `Khớp ký tự đặc biệt "${next}" dưới dạng chuỗi thông thường.`,
          descEn: `Matches the literal character "${next}" without its regex meaning.`,
        });
      }
      i += 2;
      continue;
    }

    // Character Sets: [...] or [^...]
    if (char === "[") {
      let closeIdx = pattern.indexOf("]", i + 1);
      // Handle escaped brackets inside set e.g. [a-z\]]
      while (closeIdx !== -1 && pattern[closeIdx - 1] === "\\") {
        closeIdx = pattern.indexOf("]", closeIdx + 1);
      }
      if (closeIdx !== -1) {
        const setStr = pattern.slice(i, closeIdx + 1);
        const isNegated = setStr.startsWith("[^");
        items.push({
          raw: setStr,
          category: "class",
          titleVi: isNegated ? "Tập ký tự phủ định (Negated Set)" : "Tập ký tự (Character Set)",
          titleEn: isNegated ? "Negated Character Set" : "Character Set",
          descVi: isNegated
            ? `Khớp bất kỳ ký tự nào NGOẠI TRỪ các ký tự trong tập ${setStr}.`
            : `Khớp một ký tự bất kỳ nằm trong tập hợp ${setStr}.`,
          descEn: isNegated
            ? `Matches any character EXCEPT those listed in ${setStr}.`
            : `Matches any single character present in the set ${setStr}.`,
        });
        i = closeIdx + 1;
        continue;
      }
    }

    // Groups & Lookarounds: (...)
    if (char === "(") {
      if (pattern.startsWith("(?<", i)) {
        const nameEnd = pattern.indexOf(">", i + 3);
        const name = nameEnd !== -1 ? pattern.slice(i + 3, nameEnd) : "name";
        items.push({
          raw: `(?<${name}>`,
          category: "group",
          titleVi: `Nhóm bắt có tên: "${name}"`,
          titleEn: `Named Capture Group: "${name}"`,
          descVi: `Gom nhóm và lưu kết quả khớp với tên gọi "${name}".`,
          descEn: `Groups multiple tokens and assigns match to variable "${name}".`,
        });
        i = nameEnd !== -1 ? nameEnd + 1 : i + 3;
        continue;
      } else if (pattern.startsWith("(?:", i)) {
        items.push({
          raw: "(?:",
          category: "group",
          titleVi: "Nhóm không bắt (Non-capturing Group)",
          titleEn: "Non-capturing Group",
          descVi: "Gom nhóm biểu thức để áp dụng lượng từ nhưng không lưu vào bộ nhớ bẫy.",
          descEn: "Groups tokens together without creating a capture group.",
        });
        i += 3;
        continue;
      } else if (pattern.startsWith("(?=", i)) {
        items.push({
          raw: "(?=",
          category: "group",
          titleVi: "Lookahead khẳng định (Positive Lookahead)",
          titleEn: "Positive Lookahead",
          descVi: "Khớp nếu phía sau nó là biểu thức trong ngoặc (nhưng không tính vào độ dài khớp).",
          descEn: "Asserts that what immediately follows matches the contained pattern without consuming characters.",
        });
        i += 3;
        continue;
      } else if (pattern.startsWith("(?!", i)) {
        items.push({
          raw: "(?!",
          category: "group",
          titleVi: "Lookahead phủ định (Negative Lookahead)",
          titleEn: "Negative Lookahead",
          descVi: "Khớp nếu phía sau nó KHÔNG phải là biểu thức trong ngoặc.",
          descEn: "Asserts that what immediately follows does NOT match the contained pattern.",
        });
        i += 3;
        continue;
      } else {
        items.push({
          raw: "(",
          category: "group",
          titleVi: "Bắt đầu nhóm bẫy (Capture Group)",
          titleEn: "Capture Group Start",
          descVi: "Gom nhóm các token và lưu kết quả vào biến vị trí ($1, $2...).",
          descEn: "Groups tokens and captures the matched sub-string into $1, $2...",
        });
        i++;
        continue;
      }
    }

    if (char === ")") {
      items.push({
        raw: ")",
        category: "group",
        titleVi: "Kết thúc nhóm (Group End)",
        titleEn: "Group End",
        descVi: "Đóng phạm vi của nhóm đã mở trước đó.",
        descEn: "Closes the current group scope.",
      });
      i++;
      continue;
    }

    // Quantifiers: +, *, ?, {n,m}
    if (char === "+") {
      const isLazy = pattern[i + 1] === "?";
      items.push({
        raw: isLazy ? "+?" : "+",
        category: "quantifier",
        titleVi: isLazy ? "Lượng từ: 1 hoặc nhiều (Không tham lam / Lazy)" : "Lượng từ: 1 hoặc nhiều lần (Greedy)",
        titleEn: isLazy ? "One or More (Lazy)" : "One or More Times",
        descVi: isLazy
          ? "Khớp phần tử trước đó từ 1 lần trở lên, lấy số ký tự ít nhất có thể."
          : "Khớp phần tử trước đó từ 1 lần trở lên, lấy số ký tự dài nhất có thể.",
        descEn: isLazy
          ? "Matches 1 or more times, taking as few characters as possible."
          : "Matches 1 or more times, taking as many characters as possible.",
      });
      i += isLazy ? 2 : 1;
      continue;
    }

    if (char === "*") {
      const isLazy = pattern[i + 1] === "?";
      items.push({
        raw: isLazy ? "*?" : "*",
        category: "quantifier",
        titleVi: isLazy ? "Lượng từ: 0 hoặc nhiều (Lazy)" : "Lượng từ: 0 hoặc nhiều lần (Greedy)",
        titleEn: isLazy ? "Zero or More (Lazy)" : "Zero or More Times",
        descVi: "Khớp phần tử trước đó từ 0 lần trở lên (tùy chọn hoặc lặp lại).",
        descEn: "Matches 0 or more times of the preceding token.",
      });
      i += isLazy ? 2 : 1;
      continue;
    }

    if (char === "?") {
      items.push({
        raw: "?",
        category: "quantifier",
        titleVi: "Lượng từ tùy chọn (0 hoặc 1 lần)",
        titleEn: "Optional (0 or 1 Time)",
        descVi: "Khớp phần tử trước đó 0 hoặc 1 lần (có thể có hoặc không).",
        descEn: "Matches 0 or 1 time of the preceding token.",
      });
      i++;
      continue;
    }

    if (char === "{" && pattern.includes("}", i)) {
      const closeCurly = pattern.indexOf("}", i);
      const quantifierStr = pattern.slice(i, closeCurly + 1);
      const inner = quantifierStr.slice(1, -1);
      items.push({
        raw: quantifierStr,
        category: "quantifier",
        titleVi: `Lượng từ phạm vi {${inner}}`,
        titleEn: `Range Quantifier {${inner}}`,
        descVi: `Khớp phần tử đứng trước lặp lại trong phạm vi ${inner} lần.`,
        descEn: `Matches the preceding token within the ${inner} count range.`,
      });
      i = closeCurly + 1;
      continue;
    }

    // Anchors: ^ and $
    if (char === "^") {
      items.push({
        raw: "^",
        category: "anchor",
        titleVi: "Đầu chuỗi / dòng (Caret)",
        titleEn: "Start of String / Line",
        descVi: "Khớp tại vị trí bắt đầu của văn bản (hoặc đầu dòng nếu có cờ m).",
        descEn: "Matches the beginning of the string (or line if m flag is active).",
      });
      i++;
      continue;
    }

    if (char === "$") {
      items.push({
        raw: "$",
        category: "anchor",
        titleVi: "Cuối chuỗi / dòng (Dollar)",
        titleEn: "End of String / Line",
        descVi: "Khớp tại vị trí kết thúc của văn bản (hoặc cuối dòng nếu có cờ m).",
        descEn: "Matches the end of the string (or line if m flag is active).",
      });
      i++;
      continue;
    }

    // Dot wildcard
    if (char === ".") {
      items.push({
        raw: ".",
        category: "class",
        titleVi: "Bất kỳ ký tự nào (Wildcard Dot)",
        titleEn: "Any Character Wildcard",
        descVi: "Khớp ký tự đơn bất kỳ (trừ ký tự xuống dòng trừ khi có cờ s).",
        descEn: "Matches any single character (except line breaks unless s flag is set).",
      });
      i++;
      continue;
    }

    // Alternation (OR)
    if (char === "|") {
      items.push({
        raw: "|",
        category: "operator",
        titleVi: "Phép toán HOẶC (Alternation OR)",
        titleEn: "Alternation (OR)",
        descVi: "Khớp biểu thức bên trái HOẶC biểu thức bên phải.",
        descEn: "Matches expression on either the left OR the right side.",
      });
      i++;
      continue;
    }

    // Literal characters (group consecutive regular characters)
    let literalEnd = i + 1;
    const specialChars = new Set(["\\", "[", "]", "(", ")", "+", "*", "?", "{", "}", "^", "$", ".", "|"]);
    while (literalEnd < len && !specialChars.has(pattern[literalEnd])) {
      literalEnd++;
    }
    const literalStr = pattern.slice(i, literalEnd);
    items.push({
      raw: literalStr,
      category: "literal",
      titleVi: `Ký tự nguyên bản: "${literalStr}"`,
      titleEn: `Literal Text: "${literalStr}"`,
      descVi: `Khớp chính xác chuỗi ký tự "${literalStr}".`,
      descEn: `Matches the exact string "${literalStr}".`,
    });
    i = literalEnd;
  }

  // Also add explanation for active flags
  if (flags) {
    for (const f of flags) {
      if (f === "g") {
        items.push({
          raw: "cờ g",
          category: "flag",
          titleVi: "Cờ toàn cục (Global - g)",
          titleEn: "Global Flag (g)",
          descVi: "Tìm tất cả các kết quả khớp thay vì dừng lại sau kết quả đầu tiên.",
          descEn: "Find all matches rather than stopping after the first match.",
        });
      } else if (f === "i") {
        items.push({
          raw: "cờ i",
          category: "flag",
          titleVi: "Không phân biệt hoa thường (Case Insensitive - i)",
          titleEn: "Case Insensitive Flag (i)",
          descVi: "Phù hợp cả chữ hoa và chữ thường (A khớp cả a).",
          descEn: "Case-insensitive matching (A matches both A and a).",
        });
      } else if (f === "m") {
        items.push({
          raw: "cờ m",
          category: "flag",
          titleVi: "Nhiều dòng (Multiline - m)",
          titleEn: "Multiline Flag (m)",
          descVi: "^ và $ khớp tại đầu và cuối mỗi dòng thay vì toàn bộ văn bản.",
          descEn: "^ and $ match at the start and end of each line instead of whole text.",
        });
      } else if (f === "s") {
        items.push({
          raw: "cờ s",
          category: "flag",
          titleVi: "Khớp cả xuống dòng (DotAll - s)",
          titleEn: "DotAll Flag (s)",
          descVi: "Dấu chấm (.) khớp cả các ký tự ngắt dòng (\\n, \\r).",
          descEn: "Allows dot (.) to match newline characters.",
        });
      } else if (f === "u") {
        items.push({
          raw: "cờ u",
          category: "flag",
          titleVi: "Hỗ trợ Unicode (u)",
          titleEn: "Unicode Flag (u)",
          descVi: "Xử lý mẫu dưới dạng chuỗi các điểm mã Unicode đầy đủ.",
          descEn: "Enables full Unicode character support.",
        });
      }
    }
  }

  return items;
}
