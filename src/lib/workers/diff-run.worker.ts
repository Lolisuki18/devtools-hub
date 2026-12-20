/// <reference lib="webworker" />
import { calculateDiff, type DiffOptions } from "../diff-utils";

export interface DiffRequest {
  id: number;
  original: string;
  modified: string;
  options: DiffOptions;
}

self.onmessage = (event: MessageEvent<DiffRequest>) => {
  const { id, original, modified, options } = event.data;
  self.postMessage({ id, result: calculateDiff(original, modified, options) });
};
