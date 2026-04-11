import { describe, it, expect } from "vitest";
import { loadCatalogSource } from "../src/pipeline/load.js";
import { writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("loadCatalogSource", () => {
  it("parses a JSON file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ac-load-"));
    const file = join(dir, "catalog.json");
    await writeFile(file, JSON.stringify({ agentCatalogVersion: 1, origin: "https://x.example" }));
    const result = await loadCatalogSource(file);
    expect((result as Record<string, unknown>).origin).toBe("https://x.example");
    await rm(dir, { recursive: true });
  });

  it("parses a YAML file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ac-load-"));
    const file = join(dir, "catalog.yaml");
    await writeFile(file, "agentCatalogVersion: 1\norigin: https://x.example\n");
    const result = await loadCatalogSource(file);
    expect((result as Record<string, unknown>).origin).toBe("https://x.example");
    await rm(dir, { recursive: true });
  });

  it("rejects unknown extensions", async () => {
    await expect(loadCatalogSource("/tmp/x.txt")).rejects.toThrow(/yaml|json/i);
  });
});
