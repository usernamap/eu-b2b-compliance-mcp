# Installing EU B2B Compliance & Factur-X 2026 Remote MCP Server (Zero Local Binary)

This is a **remote hosted Streamable HTTP MCP server** (`2025-03-26` / `2025-06-18`) exposing **27 read-only tools** for Pan-EU 2026 B2B compliance (Factur-X PDF/A-3, Peppol BIS 3.0 UBL, German XRechnung 3.0, Dutch NLCIUS SI-UBL 2.0, Austrian ebInterface 6.1, Italian FatturaPA, Polish KSeF, Spanish Facturae, Stripe/Paddle/Polar webhooks -> PDF/A-3, live INSEE SIRENE, EU VIES Art. 138, OpenPeppol, and ISO 20022 SEPA `pain.001`/`pain.008`/`camt.053`).

No local packages, npm binaries, Docker containers, or API keys are required to start (zero-signup Free Tier-0 sandbox: 12 req/min & 25 live/generator calls/24h).

## Step 1: Add the Remote MCP Server to MCP Settings

Add the following entry to your MCP client configuration (Cline `cline_mcp_settings.json`, Cursor `.cursor/mcp.json`, Claude Desktop, VS Code, or Windsurf):

```json
{
  "mcpServers": {
    "eu-b2b-compliance": {
      "type": "streamableHttp",
      "url": "https://compliance.bltech.tech/mcp"
    }
  }
}
```

For clients expecting `"type": "http"`:

```json
{
  "mcpServers": {
    "eu-b2b-compliance": {
      "type": "http",
      "url": "https://compliance.bltech.tech/mcp"
    }
  }
}
```

## Step 2 (Optional): Production Polar License Key

For production quotas (Indie 10k req/mo at 9 EUR/mo, Prepaid 5k Pack at 19 EUR one-time, Starter 100k at 29 EUR/mo, Scale 1M at 99 EUR/mo — https://compliance.bltech.tech/pricing), add an `Authorization` header:

```json
{
  "mcpServers": {
    "eu-b2b-compliance": {
      "type": "http",
      "url": "https://compliance.bltech.tech/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_POLAR_LICENSE_KEY"
      }
    }
  }
}
```

## Step 3: Verify Connection

Call `validate_siren` with `{"siren": "732829320"}` or `audit_einvoice_readiness_2026` with `{"identifier": "BE0403199702"}`.
