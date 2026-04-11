import { describe, it, expect } from "vitest";
import { runVerify } from "../src/commands/verify.js";
import { writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("runVerify", () => {
  it("reports a valid local catalog", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ac-verify-"));
    const file = join(dir, "catalog.json");
    await writeFile(file, JSON.stringify({
      agentCatalogVersion: 1,
      origin: "https://example.com",
      name: "Test",
      description: "x"
    }));
    const result = await runVerify({ source: file, fetchHashes: false });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    await rm(dir, { recursive: true });
  });

  it("reports an invalid local catalog", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ac-verify-"));
    const file = join(dir, "catalog.json");
    await writeFile(file, JSON.stringify({ origin: "https://example.com" }));
    const result = await runVerify({ source: file, fetchHashes: false });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    await rm(dir, { recursive: true });
  });
});
