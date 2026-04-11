import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadCatalogSource } from "../pipeline/load.js";
import { validateCatalog } from "../pipeline/validate.js";
import { renderMarkdown } from "../pipeline/markdown.js";
import { canonicalizeCatalog } from "../pipeline/sign.js";

export interface BuildOptions {
  source: string;
  outDir: string;
  hash: boolean;
  sign: boolean;
}

export async function runBuild(options: BuildOptions): Promise<void> {
  const catalog = await loadCatalogSource(options.source) as Record<string, unknown>;
  if (!("signature" in catalog)) catalog.signature = null;

  const result = await validateCatalog(catalog);
  if (!result.valid) {
    throw new Error(`Catalog source is invalid:\n  ${result.errors.join("\n  ")}`);
  }

  // hash + sign are no-ops in Plan 2 v1 (deferred to follow-up patches);
  // the flags exist so the CLI surface is stable.
  void options.hash;
  void options.sign;

  await mkdir(options.outDir, { recursive: true });
  const canonical = canonicalizeCatalog(catalog);
  await writeFile(resolve(options.outDir, "agent-catalog.json"), canonical + "\n");
  const markdown = renderMarkdown(catalog as never);
  await writeFile(resolve(options.outDir, "agent-catalog.md"), markdown);
}
