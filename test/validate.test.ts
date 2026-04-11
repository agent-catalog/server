import { describe, it, expect } from "vitest";
import { validateCatalog } from "../src/pipeline/validate.js";
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const goldStandardPath = resolve(__dirname, "../../spec/conformance/positive/gold-standard.json");

describe("validateCatalog", () => {
  it("validates the gold-standard fixture", async () => {
    const catalog = JSON.parse(await readFile(goldStandardPath, "utf-8"));
    const result = await validateCatalog(catalog);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("rejects a missing-version catalog", async () => {
    const result = await validateCatalog({ origin: "https://x.example" });
    expect(result.valid).toBe(false);
  });

  it("rejects a dangling cross-reference", async () => {
    const result = await validateCatalog({
      agentCatalogVersion: 1,
      origin: "https://x.example",
      apis: [{
        id: "a", name: "A", description: "x",
        format: "openapi", url: "https://x.example/o.yaml",
        requires: { identity: "ghost" }
      }]
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("ghost"))).toBe(true);
  });
});
