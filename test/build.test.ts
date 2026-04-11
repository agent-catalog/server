import { describe, it, expect } from "vitest";
import { runBuild } from "../src/commands/build.js";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("runBuild", () => {
  it("builds a minimum YAML source to canonical JSON + markdown", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ac-build-"));
    const src = join(dir, "catalog.yaml");
    await writeFile(src, "agentCatalogVersion: 1\norigin: https://example.com\nname: Test\ndescription: A test catalog\n");
    const outDir = join(dir, "out");
    await runBuild({ source: src, outDir, hash: false, sign: false });
    const json = JSON.parse(await readFile(join(outDir, "agent-catalog.json"), "utf-8"));
    expect(json.origin).toBe("https://example.com");
    expect(json.signature).toBe(null);
    const md = await readFile(join(outDir, "agent-catalog.md"), "utf-8");
    expect(md).toContain("# Test agent-catalog");
    await rm(dir, { recursive: true });
  });

  it("rejects an invalid source", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ac-build-"));
    const src = join(dir, "catalog.yaml");
    await writeFile(src, "agentCatalogVersion: 2\norigin: https://example.com\n");
    await expect(runBuild({ source: src, outDir: join(dir, "out"), hash: false, sign: false }))
      .rejects.toThrow(/version|valid/i);
    await rm(dir, { recursive: true });
  });
});
