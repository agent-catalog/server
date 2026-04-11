import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { webBotAuth } from "../src/web-bot-auth/index.js";

describe("webBotAuth middleware", () => {
  it("passes requests through when not required", async () => {
    const app = new Hono();
    app.use("/*", webBotAuth({ require: false }));
    app.get("/", (c) => c.text("ok"));
    const res = await app.request("/");
    expect(res.status).toBe(200);
  });

  it("rejects requests without signature headers when required", async () => {
    const app = new Hono();
    app.use("/*", webBotAuth({ require: true }));
    app.get("/", (c) => c.text("ok"));
    const res = await app.request("/");
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toMatch(/signature/i);
  });

  it("accepts requests with the required headers", async () => {
    const app = new Hono();
    app.use("/*", webBotAuth({ require: true }));
    app.get("/", (c) => c.text("ok"));
    const res = await app.request("/", {
      headers: {
        "Signature": "stub",
        "Signature-Input": "stub",
        "Signature-Agent": "https://agent.example"
      }
    });
    expect(res.status).toBe(200);
  });

  it("exposes the verified caller identity on the context (when present)", async () => {
    const app = new Hono();
    app.use("/*", webBotAuth({ require: true }));
    app.get("/", (c) => {
      const identity = c.get("webBotAuthCaller");
      return c.json({ identity });
    });
    const res = await app.request("/", {
      headers: {
        "Signature": "stub",
        "Signature-Input": "stub",
        "Signature-Agent": "https://agent.example"
      }
    });
    const body = await res.json();
    expect(body.identity.signatureAgent).toBe("https://agent.example");
  });
});
