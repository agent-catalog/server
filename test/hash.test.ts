import { describe, it, expect } from "vitest";
import { hashContent, hashUrl } from "../src/pipeline/hash.js";

describe("hashContent", () => {
  it("produces a stable sha256 prefix", () => {
    const result = hashContent("hello world");
    expect(result).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(result).toBe("sha256:b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9");
  });
});

describe("hashUrl", () => {
  it("hashes a fetched URL body", async () => {
    const fetchMock = async () => new Response("hello world", { status: 200 });
    const result = await hashUrl("https://example.com/x", fetchMock as typeof fetch);
    expect(result).toBe("sha256:b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9");
  });

  it("throws on non-2xx", async () => {
    const fetchMock = async () => new Response("nope", { status: 404 });
    await expect(hashUrl("https://x", fetchMock as typeof fetch)).rejects.toThrow(/404/);
  });
});
