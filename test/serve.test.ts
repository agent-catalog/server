import { describe, it, expect } from "vitest";
import { createApp } from "../src/server/app.js";

const minimalCatalog = {
  agentCatalogVersion: 1,
  origin: "https://example.com",
  name: "Test",
  description: "A test"
};

describe("server app", () => {
  it("serves canonical JSON on /.well-known/agent-catalog.json", async () => {
    const app = createApp({ catalog: minimalCatalog });
    const res = await app.request("/.well-known/agent-catalog.json", {
      headers: { Accept: "application/json" }
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body = await res.json();
    expect(body.origin).toBe("https://example.com");
  });

  it("serves markdown projection when Accept: text/markdown", async () => {
    const app = createApp({ catalog: minimalCatalog });
    const res = await app.request("/.well-known/agent-catalog.json", {
      headers: { Accept: "text/markdown" }
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/markdown");
    const body = await res.text();
    expect(body).toContain("# Test agent-catalog");
  });

  it("defaults to JSON without Accept header", async () => {
    const app = createApp({ catalog: minimalCatalog });
    const res = await app.request("/.well-known/agent-catalog.json");
    expect(res.headers.get("content-type")).toContain("application/json");
  });

  it("returns 200 OK on /healthz", async () => {
    const app = createApp({ catalog: minimalCatalog });
    const res = await app.request("/healthz");
    expect(res.status).toBe(200);
  });
});
