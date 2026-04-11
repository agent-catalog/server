import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { parse as parseYaml } from "yaml";

export async function loadCatalogSource(path: string): Promise<unknown> {
  const ext = extname(path).toLowerCase();
  if (ext !== ".json" && ext !== ".yaml" && ext !== ".yml") {
    throw new Error(`Unsupported source extension '${ext}': expected .json, .yaml, or .yml`);
  }
  const text = await readFile(path, "utf-8");
  if (ext === ".json") {
    return JSON.parse(text);
  }
  return parseYaml(text);
}
