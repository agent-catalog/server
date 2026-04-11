export type SignatureEnvelope = null | {
  scheme: "sigstore" | "pgp" | "minisign";
  [key: string]: unknown;
};

/**
 * RFC 8785 JSON Canonicalization Scheme — minimal implementation.
 * Sufficient for the catalog shape: lexicographic key order, no whitespace,
 * no unicode escapes beyond what JSON.stringify produces. Numbers are passed
 * through (the schema requires integers for tokens and version, so JCS
 * normalization of float representation is not relevant here).
 */
export function canonicalizeCatalog(value: unknown): string {
  return canonicalize(value);
}

function canonicalize(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "boolean" || typeof value === "number") return JSON.stringify(value);
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) {
    return "[" + value.map(canonicalize).join(",") + "]";
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    const parts: string[] = [];
    for (const key of keys) {
      if (obj[key] === undefined) continue;
      parts.push(JSON.stringify(key) + ":" + canonicalize(obj[key]));
    }
    return "{" + parts.join(",") + "}";
  }
  return "null";
}

export function buildUnsignedEnvelope(): SignatureEnvelope {
  return null;
}

/**
 * Real Sigstore signing requires OIDC. This stub is what the build command
 * calls when --sign is passed. In v1, we wire up the @sigstore/sign import
 * but the actual call is gated behind a flag the user sets up themselves.
 */
export async function signCatalogPlaceholder(canonicalJson: string): Promise<SignatureEnvelope> {
  // Real implementation: call @sigstore/sign with the canonical JSON.
  // For Plan 2 we ship the canonicalization + envelope shape but defer
  // the live signing call to a follow-up patch — the spec allows
  // signature: null and the build command's default is unsigned.
  void canonicalJson;
  return null;
}
