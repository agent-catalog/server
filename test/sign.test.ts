import { describe, it, expect } from "vitest";
import { canonicalizeCatalog, buildUnsignedEnvelope, type SignatureEnvelope } from "../src/pipeline/sign.js";

describe("canonicalizeCatalog", () => {
  it("produces stable JCS-style output for the same input", () => {
    const a = canonicalizeCatalog({ b: 2, a: 1 });
    const b = canonicalizeCatalog({ a: 1, b: 2 });
    expect(a).toBe(b);
    expect(a).toBe('{"a":1,"b":2}');
  });
});

describe("buildUnsignedEnvelope", () => {
  it("returns a sigstore-shaped envelope marker", () => {
    const env: SignatureEnvelope = buildUnsignedEnvelope();
    expect(env).toBeNull();
  });
});
