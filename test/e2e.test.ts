import { describe, it, expect } from "vitest";
import { runBuild } from "../src/commands/build.js";
import { createApp } from "../src/server/app.js";
import { mkdtemp, copyFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const goldStandardPath = resolve(__dirname, "../../spec/conformance/positive/gold-standard.json");

describe("end-to-end", () => {
  it("builds and serves the gold-standard catalog", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ac-e2e-"));
    const src = join(dir, "catalog.json");
    await copyFile(goldStandardPath, src);
    const outDir = join(dir, "out");
    await runBuild({ source: src, outDir, hash: false, sign: false });

    const builtJson = JSON.parse(await readFile(join(outDir, "agent-catalog.json"), "utf-8"));
    const builtMd = await readFile(join(outDir, "agent-catalog.md"), "utf-8");
    expect(builtJson.origin).toBe("https://acme.example");
    expect(builtMd).toContain("# Acme Corp agent-catalog");

    const app = createApp({ catalog: builtJson });
    const jsonRes = await app.request("/.well-known/agent-catalog.json", {
      headers: { Accept: "application/json" }
    });
    expect(jsonRes.status).toBe(200);
    const fetchedJson = await jsonRes.json();
    expect(fetchedJson.origin).toBe("https://acme.example");

    const mdRes = await app.request("/.well-known/agent-catalog.json", {
      headers: { Accept: "text/markdown" }
    });
    expect(mdRes.status).toBe(200);
    const fetchedMd = await mdRes.text();
    expect(fetchedMd).toContain("# Acme Corp agent-catalog");
    expect(fetchedMd).toContain("billing-api");

    await rm(dir, { recursive: true });
  });
});
