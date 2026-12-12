import Markdown from "react-markdown";
import Link from "next/link";
import remarkGfm from "remark-gfm";
import type { Root } from "mdast";
import type { Processor } from "unified";
import {
  resolveDocLink,
  type DocEntry,
} from "@/lib/docs";
import { CodeBlock } from "@/components/CodeBlock";

// Keep react-markdown's safe rendering pipeline, using the tree from the TOC.
function parsedMarkdown(this: Processor, tree: Root) {
  this.parser = () => tree;
}

export function MarkdownContent({
  tree,
  filePath,
  entries,
  revision,
}: {
  tree: Root;
  filePath: string;
  entries: DocEntry[];
  revision: string;
}) {
  return (
    <div className="markdown">
      <Markdown
        remarkPlugins={[remarkGfm, [parsedMarkdown, tree]]}
        components={{
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          a: ({ href = "", children }) => {
            const resolvedHref = resolveDocLink(
              href,
              filePath,
              entries,
              revision,
            );
            return resolvedHref.startsWith("/docs/") ? (
              <Link href={resolvedHref} prefetch={false}>
                {children}
              </Link>
            ) : (
              <a href={resolvedHref}>{children}</a>
            );
          },
          // Repository images can be arbitrary sizes and hosts; keep Markdown's native image behavior.
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={
                typeof src === "string"
                  ? resolveDocLink(src, filePath, entries, revision, true)
                  : undefined
              }
              alt={alt ?? ""}
              loading="lazy"
            />
          ),
        }}
      />
    </div>
  );
}
