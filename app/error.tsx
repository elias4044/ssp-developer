"use client";

import { docsSourceUrl } from "@/lib/docs-shared";

export default function ErrorPage() {
  return (
    <main id="main-content" className="docs-page frame">
      <h1>Documentation temporarily unavailable</h1>
      <p className="docs-lead">
        Try refreshing this page or read the documentation directly on GitHub.
      </p>
      <a className="primary-button" href={docsSourceUrl}>
        Read on GitHub
      </a>
    </main>
  );
}
