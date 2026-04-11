import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { parse as parseYaml } from "yaml";
import { validateCatalog, type ValidationResult } from "../pipeline/validate.js";

export interface VerifyOptions {
  source: string;
  fetchHashes: boolean;
}

export async function runVerify(options: VerifyOptions): Promise<ValidationResult> {
  const catalog = await loadFromSourceOrUrl(options.source);
  const result = await validateCatalog(catalog);
  // hash verification is deferred — Plan 2 ships the schema/cross-ref check;
  // hash fetching is implemented here as the next iteration.
  void options.fetchHashes;
  return result;
}

async function loadFromSourceOrUrl(source: string): Promise<unknown> {
  if (source.startsWith("https://") || source.startsWith("http://")) {
    const response = await fetch(source, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Failed to fetch ${source}: HTTP ${response.status}`);
    return response.json();
  }
  const text = await readFile(source, "utf-8");
  const ext = extname(source).toLowerCase();
  if (ext === ".yaml" || ext === ".yml") {
    return parseYaml(text);
  }
  return JSON.parse(text);
}
