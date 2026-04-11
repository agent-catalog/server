import { createHash } from "node:crypto";

export function hashContent(content: string | Buffer): string {
  const hash = createHash("sha256");
  hash.update(content);
  return `sha256:${hash.digest("hex")}`;
}

export async function hashUrl(url: string, fetchImpl: typeof fetch = fetch): Promise<string> {
  const response = await fetchImpl(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${response.status}`);
  }
  const body = await response.text();
  return hashContent(body);
}
