import { describe, it, expect } from "vitest";
import { renderMarkdown } from "../src/pipeline/markdown.js";
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const goldStandardPath = resolve(__dirname, "../../spec/conformance/positive/gold-standard.json");

describe("renderMarkdown", () => {
  it("renders the gold-standard catalog", async () => {
    const catalog = JSON.parse(await readFile(goldStandardPath, "utf-8"));
    const md = renderMarkdown(catalog);
    expect(md).toContain("# Acme Corp agent-catalog");
    expect(md).toContain("## APIs");
    expect(md).toContain("## MCP servers");
    expect(md).toContain("## A2A agents");
    expect(md).toContain("## Agent skills");
    expect(md).toContain("## SDKs");
    expect(md).toContain("## Documentation");
    expect(md).toContain("## Authentication");
    expect(md).toContain("billing-api");
    expect(md).toContain("support-agent");
    expect(md).toContain("billing-helper");
    expect(md).toContain("rate-limits");
  });

  it("is deterministic", async () => {
    const catalog = JSON.parse(await readFile(goldStandardPath, "utf-8"));
    const a = renderMarkdown(catalog);
    const b = renderMarkdown(catalog);
    expect(a).toBe(b);
  });

  it("skips empty collections", () => {
    const md = renderMarkdown({
      agentCatalogVersion: 1,
      origin: "https://x.example",
      name: "X",
      description: "x"
    });
    expect(md).not.toContain("## APIs");
    expect(md).not.toContain("## MCP servers");
    expect(md).toContain("# X agent-catalog");
  });
});
