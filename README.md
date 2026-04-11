# @agent-catalog/server

Reference server for the agent-catalog spec. Three modes:

- `npx agent-catalog serve` — HTTP server
- `npx agent-catalog build` — generate static catalog from a YAML/JSON source
- `npx agent-catalog verify <url>` — fetch and validate any catalog

Plus a separable Web Bot Auth verification middleware:

```ts
import { webBotAuth } from "@agent-catalog/server/web-bot-auth";
```

See `../spec/spec.md` for the spec.
