#!/usr/bin/env node
import { Command } from "commander";
import { runBuild } from "./commands/build.js";
import { runServe } from "./commands/serve.js";
import { runVerify } from "./commands/verify.js";

const program = new Command();

program
  .name("agent-catalog")
  .description("Reference server for the agent-catalog spec")
  .version("0.0.0");

program
  .command("serve")
  .description("Run the HTTP server")
  .requiredOption("-s, --source <path>", "YAML or JSON source file")
  .option("-p, --port <number>", "Port to listen on", (v) => parseInt(v, 10), 8080)
  .action(async (opts) => {
    await runServe({ source: opts.source, port: opts.port });
  });

program
  .command("build")
  .description("Generate canonical JSON + markdown projection from a source file")
  .requiredOption("-s, --source <path>", "YAML or JSON source file")
  .requiredOption("-o, --out-dir <path>", "Output directory")
  .option("--hash", "Fetch and hash referenced URLs (deferred — no-op in this revision)", false)
  .option("--sign", "Sign the catalog with Sigstore (deferred — no-op in this revision)", false)
  .action(async (opts) => {
    await runBuild({ source: opts.source, outDir: opts.outDir, hash: opts.hash, sign: opts.sign });
    console.log(`Built catalog to ${opts.outDir}`);
  });

program
  .command("verify")
  .description("Fetch and validate a catalog from a URL or local path")
  .argument("<source>", "URL or local path of the catalog to verify")
  .option("--fetch-hashes", "Fetch each referenced resource and verify its hash (deferred)", false)
  .action(async (source, opts) => {
    const result = await runVerify({ source, fetchHashes: opts.fetchHashes });
    if (result.valid) {
      console.log("✓ Catalog is valid");
      process.exit(0);
    } else {
      console.error("✗ Catalog is invalid:");
      for (const err of result.errors) console.error(`  - ${err}`);
      process.exit(1);
    }
  });

program.parseAsync().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});
