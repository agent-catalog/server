import { Hono } from "hono";
import { renderMarkdown } from "../pipeline/markdown.js";
import { canonicalizeCatalog } from "../pipeline/sign.js";

export interface AppOptions {
  catalog: unknown;
}

export function createApp(options: AppOptions) {
  const app = new Hono();

  app.get("/healthz", (c) => c.text("OK", 200));

  app.get("/.well-known/agent-catalog.json", (c) => {
    const accept = c.req.header("Accept") ?? "application/json";
    if (accept.includes("text/markdown")) {
      return c.text(renderMarkdown(options.catalog as never), 200, {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "max-age=300"
      });
    }
    return c.text(canonicalizeCatalog(options.catalog) + "\n", 200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "max-age=300"
    });
  });

  return app;
}
