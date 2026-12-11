# AI Agents & Coding IDE Integration Recipes (`https://compliance.bltech.tech/mcp`)

Zero-install, zero-binary, 100% deterministic + live-registry **European 2026 B2B Compliance & E-Invoicing** Remote MCP Server (`v2.4.0`, `21` read-only tools, Streamable HTTP `2025-03-26` / `2025-06-18`) and A2A v0.3 Agent (`https://compliance.bltech.tech/a2a`).

> **Zero Signup Free Sandbox**: Omit the `Authorization` header to start immediately (`12 req/min`, `25` live/generator calls per 24h, up to `5` batch/SEPA items).
> **Production Polar License Keys**: `Indie (9 EUR/mo · 10k req)` · `Prepaid 5k Pack (19 EUR one-time, zero subscription)` · `Starter (29 EUR/mo · 100k req)` · `Scale (99 EUR/mo · 1M req)`.
> Verify your key & live remaining calls anytime with **zero credits burned**: `GET https://compliance.bltech.tech/v1/auth/whoami`.

---

## 1. Claude Desktop / Cursor / Windsurf / VS Code / Antigravity (`mcpServers`)

```json
{
  "mcpServers": {
    "eu-b2b-compliance": {
      "type": "http",
      "url": "https://compliance.bltech.tech/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_POLAR_LICENSE_KEY_OPTIONAL"
      }
    }
  }
}
```

---

## 2. Claude Code CLI (`claude mcp add`)

```bash
# Free Tier-0 public sandbox
claude mcp add --transport http eu-b2b-compliance https://compliance.bltech.tech/mcp

# Or with a Polar production key (Indie 9 EUR/mo or Prepaid 5k Pack 19 EUR)
claude mcp add --transport http eu-b2b-compliance https://compliance.bltech.tech/mcp \
  --header "Authorization: Bearer $POLAR_API_KEY"
```

---

## 3. OpenAI Agents SDK (Python — `MCPServerStreamableHttp`)

```python
from agents import Agent, Runner
from agents.mcp import MCPServerStreamableHttp
import os

async def audit_supplier():
    headers = {}
    if os.getenv("EU_COMPLIANCE_KEY"):
        headers["Authorization"] = f"Bearer {os.environ['EU_COMPLIANCE_KEY']}"

    async with MCPServerStreamableHttp(
        name="eu-b2b-compliance",
        params={"url": "https://compliance.bltech.tech/mcp", "headers": headers},
    ) as mcp_server:
        agent = Agent(
            name="EU Finance & KYB Auditor",
            instructions="Verify EU suppliers, Peppol reachability, Factur-X invoices, and SEPA pain.001 batches deterministically.",
            mcp_servers=[mcp_server],
        )
        result = await Runner.run(
            agent,
            "Run a 1-call KYB + live OpenPeppol check on Belgian supplier BE0403199702 with IBAN BE68539007547034.",
        )
        print(result.final_output)
```

---

## 4. Vercel AI SDK (TypeScript — `@ai-sdk/mcp`)

```ts
import { experimental_createMCPClient as createMCPClient } from "@ai-sdk/mcp";

const mcpClient = await createMCPClient({
  transport: {
    type: "http",
    url: "https://compliance.bltech.tech/mcp",
    headers: process.env.EU_COMPLIANCE_KEY
      ? { Authorization: `Bearer ${process.env.EU_COMPLIANCE_KEY}` }
      : undefined,
  },
});

const tools = await mcpClient.tools();
// All 21 read-only compliance tools ready:
// convert_einvoice_format, embed_facturx_pdf, validate_sepa_pain001,
// generate_sepa_pain001, verify_peppol_participant, audit_eu_supplier_kyb, ...
```

---

## 5. A2A v0.3 Direct Agent-to-Agent Call (`POST /a2a`)

```bash
curl -sS -X POST https://compliance.bltech.tech/a2a \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": "agent-1",
    "method": "message/send",
    "params": {
      "message": {
        "role": "user",
        "parts": [
          {
            "kind": "data",
            "data": {
              "tool": "verify_peppol_participant",
              "arguments": { "vat": "BE0403199702" }
            }
          }
        ]
      }
    }
  }'
```
