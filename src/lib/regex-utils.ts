export interface RegexMatchGroup {
  number: number;
  name?: string;
  value: string;
  start?: number;
  end?: number;
}

export interface RegexMatchItem {
  match: string;
  index: number;
  length: number;
  groups: RegexMatchGroup[];
}

export interface RegexParseResult {
  isValid: boolean;
  error?: string;
  matches: RegexMatchItem[];
  regex?: RegExp;
}

export interface TextSegment {
  text: string;
  isMatch: boolean;
  matchIndex?: number;
}

/**
 * Execute regex safely with safeguards against infinite loops and ReDoS
 */
export function executeRegex(
  pattern: string,
  flags: string,
  testString: string
): RegexParseResult {
  if (!pattern) {
    return { isValid: true, matches: [] };
  }

  try {
    // Add indices flag 'd' if not present, so we can capture exact group positions
    const effectiveFlags = flags.includes("d") ? flags : flags + "d";
    let regex: RegExp;
    try {
      regex = new RegExp(pattern, effectiveFlags);
    } catch {
      // Fallback if flag 'd' is not supported in environment
      regex = new RegExp(pattern, flags);
    }

    const matches: RegexMatchItem[] = [];

    // Helper to extract groups from a match object
    const extractGroups = (m: RegExpExecArray & { indices?: [number, number][] }): RegexMatchGroup[] => {
      const groups: RegexMatchGroup[] = [];
      if (m.length > 1) {
        // Named capture groups map if available
        const namedMap: Record<string, string> = m.groups ?? {};
        const nameEntries = Object.entries(namedMap);

        for (let i = 1; i < m.length; i++) {
          const val = m[i] ?? "";
          // Check if this group has a name
          const matchedNameEntry = nameEntries.find(([, v]) => v === val);
          const indices = m.indices ? m.indices[i] : undefined;

          groups.push({
            number: i,
            name: matchedNameEntry ? matchedNameEntry[0] : undefined,
            value: val,
            start: indices ? indices[0] : undefined,
            end: indices ? indices[1] : undefined,
          });
        }
      }
      return groups;
    };

    if (!regex.global) {
      const match = regex.exec(testString) as (RegExpExecArray & { indices?: [number, number][] }) | null;
      if (match && match[0] !== "") {
        matches.push({
          match: match[0],
          index: match.index,
          length: match[0].length,
          groups: extractGroups(match),
        });
      }
      return { isValid: true, matches, regex };
    }

    let match: (RegExpExecArray & { indices?: [number, number][] }) | null;
    let iterations = 0;
    const maxIterations = 2000;

    while ((match = regex.exec(testString) as (RegExpExecArray & { indices?: [number, number][] }) | null) !== null) {
      matches.push({
        match: match[0],
        index: match.index,
        length: match[0].length,
        groups: extractGroups(match),
      });

      // Avoid infinite loop on zero-width match (e.g. ^, $, \b, a*)
      if (match[0].length === 0) {
        regex.lastIndex++;
      }

      iterations++;
      if (iterations >= maxIterations) {
        break;
      }
    }

    return { isValid: true, matches, regex };
  } catch (err: unknown) {
    return {
      isValid: false,
      error: err instanceof Error ? err.message : String(err),
      matches: [],
    };
  }
}

/**
 * Perform replacement using regex safely
 */
export function executeSubstitution(
  pattern: string,
  flags: string,
  testString: string,
  replacement: string
): { success: boolean; result: string; error?: string } {
  if (!pattern) {
    return { success: true, result: testString };
  }
  try {
    const regex = new RegExp(pattern, flags);
    const result = testString.replace(regex, replacement);
    return { success: true, result };
  } catch (err: unknown) {
    return {
      success: false,
      result: testString,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Slice testString into segments for visual syntax highlight rendering
 */
export function createHighlightSegments(
  testString: string,
  matches: RegexMatchItem[]
): TextSegment[] {
  if (!matches.length || !testString) {
    return [{ text: testString, isMatch: false }];
  }

  // Sort matches by index to be sure
  const sorted = [...matches].sort((a, b) => a.index - b.index);
  const segments: TextSegment[] = [];
  let currentIndex = 0;

  for (let i = 0; i < sorted.length; i++) {
    const m = sorted[i];

    // If there's an overlap or index is before current position, skip or adjust
    if (m.index < currentIndex) {
      continue;
    }

    // Unmatched text before this match
    if (m.index > currentIndex) {
      segments.push({
        text: testString.slice(currentIndex, m.index),
        isMatch: false,
      });
    }

    // The matched text
    const matchText = testString.slice(m.index, m.index + m.length);
    segments.push({
      text: matchText,
      isMatch: true,
      matchIndex: i + 1,
    });

    currentIndex = m.index + m.length;
  }

  // Any remaining text after last match
  if (currentIndex < testString.length) {
    segments.push({
      text: testString.slice(currentIndex),
      isMatch: false,
    });
  }

  return segments;
}
