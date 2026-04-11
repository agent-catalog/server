import { serve } from "@hono/node-server";
import { loadCatalogSource } from "../pipeline/load.js";
import { validateCatalog } from "../pipeline/validate.js";
import { createApp } from "../server/app.js";

export interface ServeOptions {
  source: string;
  port: number;
}

export async function runServe(options: ServeOptions): Promise<void> {
  const catalog = await loadCatalogSource(options.source) as Record<string, unknown>;
  if (!("signature" in catalog)) catalog.signature = null;
  const result = await validateCatalog(catalog);
  if (!result.valid) {
    throw new Error(`Catalog source is invalid:\n  ${result.errors.join("\n  ")}`);
  }
  const app = createApp({ catalog });
  serve({ fetch: app.fetch, port: options.port }, (info) => {
    console.log(`agent-catalog serving on http://localhost:${info.port}/.well-known/agent-catalog.json`);
  });
}
