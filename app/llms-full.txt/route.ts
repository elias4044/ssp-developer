import { unstable_cache } from "next/cache";
import type { DocsIndex } from "@/lib/docs";
import { getDocContent, getDocsIndex, stripFrontmatter } from "@/lib/docs";
import { buildAgentDocument, docsOrigin } from "@/lib/agent-docs";

export const dynamic = "force-static";
export const revalidate = 86400;

async function assemble(index: DocsIndex, revision: string) {
  const documents: string[] = [];
  for (let offset = 0; offset < index.entries.length; offset += 8) {
    const batch = await Promise.all(
      index.entries.slice(offset, offset + 8).map(async (entry) => {
        const content = await getDocContent(
          entry.path,
          revision,
          index.blobs?.[entry.path],
        );
        if (content === null) throw new Error("Incomplete docs bundle");
        return buildAgentDocument(entry, stripFrontmatter(content), revision);
      }),
    );
    documents.push(...batch);
  }
  const introduction = `# SchoolSoft+ complete documentation\n\nSource revision: ${revision}\n\nEach document below includes its original source URL. Resolve relative links against that document's source location. Examples may be illustrative.\n\n`;
  return introduction + documents.join("\n\n---\n\n");
}

export async function GET() {
  const index = await getDocsIndex();
  if (index.status === "unavailable" || !index.revision)
    return new Response(
      "Documentation is temporarily unavailable. Please try again.",
      { status: 503 },
    );
  const revision = index.revision;
  const bundle = unstable_cache(
    () => assemble(index, revision),
    ["docs-full-v1", docsOrigin, revision],
  );
  try {
    return new Response(await bundle(), {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Docs-Revision": revision,
      },
    });
  } catch {
    return new Response(
      "The full documentation could not be assembled. Please use /llms.txt for individual documents or try again.",
      { status: 503 },
    );
  }
}
