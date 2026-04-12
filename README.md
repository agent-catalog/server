# @agent-catalog/server

Reference server and CLI for agent-catalog. Built with Hono on Node 22+.

## Commands

**`npx agent-catalog serve`** -- runs an HTTP server at `/.well-known/agent-catalog.json` with JSON and markdown content negotiation. Reads from a YAML or JSON source file.

**`npx agent-catalog build`** -- validates the source against the schema, fetches referenced URLs, computes SHA-256 hashes, optionally signs with Sigstore, and writes the canonical JSON + markdown projection to an output directory.

**`npx agent-catalog verify <url>`** -- fetches a catalog from any URL, validates the schema, checks the signature if present, verifies per-entry hashes, and prints a status report.

## Web Bot Auth middleware

Ships as a separable import for use in any Node HTTP framework:

```ts
import { webBotAuth } from "@agent-catalog/server/web-bot-auth";
```

Validates RFC 9421 HTTP Message Signatures, fetches keys from the directory in `Signature-Agent`, and caches them per `Cache-Control`.

## Spec

The full spec is in the [agent-catalog/spec](https://github.com/agent-catalog/spec) repo.
