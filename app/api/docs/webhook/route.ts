import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { docsCacheTag, getDocsIndex } from "@/lib/docs";

type Push = {
  repository?: { full_name?: string };
  ref?: string;
  after?: string;
  deleted?: boolean;
  forced?: boolean;
  created?: boolean;
  size?: number;
  commits?: Record<string, unknown>[];
};

function touchesDocs(push: Push) {
  const commits = push.commits;
  // Force pushes and incomplete lists cannot prove the docs are unchanged.
  if (push.forced || push.created || !Array.isArray(commits) ||
      !commits.length || commits.length >= 2048 ||
      (push.size !== undefined && commits.length < push.size)) return true;
  return commits.some((commit) =>
    ["added", "modified", "removed"].some((key) => {
      const paths = commit?.[key];
      return !Array.isArray(paths) ||
        paths.some((path) => typeof path !== "string" || path.startsWith("docs/"));
    }),
  );
}

export async function POST(request: Request) {
  const secret = process.env.DOCS_WEBHOOK_SECRET;
  if (!secret) return new Response(null, { status: 503 });
  const signature = request.headers.get("x-hub-signature-256") ?? "";
  if (!/^sha256=[a-f0-9]{64}$/.test(signature))
    return new Response(null, { status: 401 });
  const body = Buffer.from(await request.arrayBuffer());
  const digest = createHmac("sha256", secret).update(body).digest();
  if (!timingSafeEqual(digest, Buffer.from(signature.slice(7), "hex")))
    return new Response(null, { status: 401 });

  const event = request.headers.get("x-github-event");
  if (event !== "push") return new Response(null, { status: 204 });
  let push: Push;
  try {
    push = JSON.parse(body.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (push?.repository?.full_name?.toLowerCase() !== "elias4044/schoolsoftplus" ||
      push.ref !== "refs/heads/main" || push.deleted || !touchesDocs(push))
    return new Response(null, { status: 204 });

  const current = await getDocsIndex();
  if (current.revision && current.revision === push.after)
    return new Response(null, { status: 204 });
  // All HTML, Markdown and agent routes consume the tagged snapshot.
  // Never publish webhook data directly. The next read resolves main.
  revalidateTag(docsCacheTag, { expire: 0 });
  return Response.json({ revalidated: true });
}
