"use client";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeHighlight from "rehype-highlight";

/**
 * The rendered Markdown. Kept in its own module so markdown, GFM and highlight.js (about 350 KB) are only
 * downloaded when a preview is actually shown, see markdown-editor.tsx.
 */
export default function MarkdownPreview({ source }: { source: string }) {
  return (
    <div className="absolute inset-0 overflow-y-auto overflow-x-hidden rounded-lg border border-input bg-card/40 p-4">
      <div className="prose prose-sm dark:prose-invert max-w-none break-words">
        <Markdown
          components={{
            // GFM task-list checkboxes are rendered disabled and unlabeled; give them an accessible name.
            input: ({ node, ...props }) => {
              void node;
              return <input {...props} aria-label={props.checked ? "Completed task" : "Open task"} />;
            },
          }}
          remarkPlugins={[remarkGfm, remarkBreaks]}
          rehypePlugins={[rehypeHighlight]}
        >
          {source}
        </Markdown>
      </div>
    </div>
  );
}
