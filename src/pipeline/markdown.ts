interface Catalog {
  agentCatalogVersion: number;
  origin: string;
  name?: string;
  description?: string;
  publisher?: { name?: string; url?: string; contact?: string };
  apis?: ApiEntry[];
  mcps?: McpEntry[];
  agents?: AgentEntry[];
  skills?: SkillEntry[];
  sdks?: SdkEntry[];
  docs?: DocEntry[];
  auth?: { identity?: AuthEntry[]; authorization?: AuthEntry[] };
}

interface CommonFields {
  id: string;
  name: string;
  description: string;
  whenToUse?: string;
  hash?: string;
  requires?: { identity?: string; authorization?: string };
}

interface ApiEntry extends CommonFields { format: string; url: string; }
interface McpEntry extends CommonFields {
  transport: string; url?: string; command?: string; args?: string[];
  install?: Record<string, string>; card?: string;
}
interface AgentEntry extends CommonFields { card: string; }
interface SkillEntry extends CommonFields {
  source: string; pinned: boolean; commit?: string;
}
interface SdkEntry extends CommonFields { language: string; package: string; docs?: string; }
interface DocEntry extends CommonFields { url: string; tokens?: number; purpose?: string; }
interface AuthEntry {
  id: string; name?: string; scheme: string; description: string;
  keyDirectoryUrl?: string; metadataUrl?: string; header?: string; obtainAt?: string;
}

export function renderMarkdown(catalog: Catalog): string {
  const out: string[] = [];
  const title = catalog.name ?? catalog.origin;
  out.push(`# ${title} agent-catalog`, "");
  if (catalog.description) {
    out.push(`> ${catalog.description}`, "");
  }
  out.push(`**Origin:** \`${catalog.origin}\``);
  if (catalog.publisher?.name) {
    const contact = catalog.publisher.contact ? ` (${catalog.publisher.contact})` : "";
    out.push(`**Publisher:** ${catalog.publisher.name}${contact}`);
  }
  out.push(`**Version:** v${catalog.agentCatalogVersion}`, "");

  if (catalog.apis?.length) {
    out.push("## APIs", "");
    for (const api of catalog.apis) {
      renderCommon(out, api);
      out.push("| Field | Value |", "| --- | --- |");
      out.push(`| Format | \`${api.format}\` |`);
      out.push(`| URL | <${api.url}> |`);
      renderRequires(out, api.requires);
      renderHash(out, api.hash);
      out.push("");
    }
  }

  if (catalog.mcps?.length) {
    out.push("## MCP servers", "");
    for (const mcp of catalog.mcps) {
      renderCommon(out, mcp);
      out.push("| Field | Value |", "| --- | --- |");
      out.push(`| Transport | \`${mcp.transport}\` |`);
      if (mcp.url) out.push(`| URL | <${mcp.url}> |`);
      if (mcp.command) {
        const args = mcp.args?.length ? ` ${mcp.args.join(" ")}` : "";
        out.push(`| Command | \`${mcp.command}${args}\` |`);
      }
      if (mcp.card) out.push(`| Card | <${mcp.card}> |`);
      renderRequires(out, mcp.requires);
      renderHash(out, mcp.hash);
      if (mcp.install && Object.keys(mcp.install).length > 0) {
        out.push("", "**Install:**", "");
        const keys = Object.keys(mcp.install).sort();
        for (const key of keys) {
          out.push(`- \`${key}\`: \`${mcp.install[key]}\``);
        }
      }
      out.push("");
    }
  }

  if (catalog.agents?.length) {
    out.push("## A2A agents", "");
    for (const agent of catalog.agents) {
      renderCommon(out, agent);
      out.push(`**Card:** <${agent.card}>`);
      renderHash(out, agent.hash);
      out.push("");
    }
  }

  if (catalog.skills?.length) {
    out.push("## Agent skills", "");
    for (const skill of catalog.skills) {
      renderCommon(out, skill);
      out.push(`**Source:** \`${skill.source}\``);
      out.push(`**Pinned:** ${skill.pinned}${skill.commit ? ` (commit \`${skill.commit}\`)` : ""}`);
      renderHash(out, skill.hash);
      out.push("");
    }
  }

  if (catalog.sdks?.length) {
    out.push("## SDKs", "");
    for (const sdk of catalog.sdks) {
      renderCommon(out, sdk);
      out.push(`**Language:** ${sdk.language}`);
      out.push(`**Package:** \`${sdk.package}\``);
      if (sdk.docs) out.push(`**Docs:** <${sdk.docs}>`);
      out.push("");
    }
  }

  if (catalog.docs?.length) {
    out.push("## Documentation", "");
    for (const doc of catalog.docs) {
      renderCommon(out, doc);
      out.push(`**URL:** <${doc.url}>`);
      if (typeof doc.tokens === "number") out.push(`**Approximate tokens:** ${doc.tokens}`);
      if (doc.purpose) out.push(`**Purpose:** \`${doc.purpose}\``);
      renderHash(out, doc.hash);
      out.push("");
    }
  }

  if (catalog.auth?.identity?.length || catalog.auth?.authorization?.length) {
    out.push("## Authentication", "");
    if (catalog.auth.identity?.length) {
      out.push("### Identity", "");
      for (const auth of catalog.auth.identity) {
        out.push(`#### ${auth.id}: \`${auth.scheme}\``, "", auth.description, "");
        if (auth.keyDirectoryUrl) out.push(`**Key directory:** <${auth.keyDirectoryUrl}>`, "");
      }
    }
    if (catalog.auth.authorization?.length) {
      out.push("### Authorization", "");
      for (const auth of catalog.auth.authorization) {
        out.push(`#### ${auth.id}: \`${auth.scheme}\``, "", auth.description, "");
        if (auth.metadataUrl) out.push(`**OAuth metadata:** <${auth.metadataUrl}>`, "");
        if (auth.header) out.push(`**Header:** \`${auth.header}\``, "");
        if (auth.obtainAt) out.push(`**Obtain at:** <${auth.obtainAt}>`, "");
      }
    }
  }

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function renderCommon(out: string[], entry: CommonFields): void {
  out.push(`### ${entry.id}: ${entry.name}`, "");
  out.push(entry.description, "");
  if (entry.whenToUse) out.push(`> **When to use:** ${entry.whenToUse}`, "");
}

function renderRequires(out: string[], requires: { identity?: string; authorization?: string } | undefined): void {
  if (!requires) return;
  const parts: string[] = [];
  if (requires.identity) parts.push(`identity=\`${requires.identity}\``);
  if (requires.authorization) parts.push(`authorization=\`${requires.authorization}\``);
  if (parts.length) out.push(`| Auth | ${parts.join(", ")} |`);
}

function renderHash(out: string[], hash: string | undefined): void {
  if (hash) out.push(`| Integrity | \`${hash}\` |`);
}
