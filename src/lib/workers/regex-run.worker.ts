/// <reference lib="webworker" />
import { executeRegex, executeSubstitution } from "../regex-utils";

export interface RegexRequest {
  id: number;
  pattern: string;
  flags: string;
  text: string;
  replacement: string;
}

// A pattern that backtracks catastrophically only freezes this thread; the page terminates it after a timeout.
self.onmessage = (event: MessageEvent<RegexRequest>) => {
  const { id, pattern, flags, text, replacement } = event.data;
  const { regex: _regex, ...parse } = executeRegex(pattern, flags, text);
  void _regex;
  self.postMessage({ id, run: { parse, substitution: executeSubstitution(pattern, flags, text, replacement) } });
};
