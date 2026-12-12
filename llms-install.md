# Connect to the EU B2B Compliance remote MCP server

Connect your client to `https://compliance.bltech.tech/mcp` using Streamable HTTP. The hosted service exposes 27 read-only tools. Try the free sandbox with sample data. The first call needs no API key or local server.

## 1. Add the endpoint

Use the configuration format supported by your MCP client.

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

Clients using `"type": "http"` can use this configuration instead.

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

## 2. Verify the connection

Call `tools/list` and check that `validate_siren` is available. Run it with `{"siren":"732829320"}`. The response includes `"valid":true` and `"normalized":"732829320"`. This example checks the number locally in the service, without a live company lookup.

If the client gets HTTP 405 with a browser GET, select Streamable HTTP and send a JSON-RPC POST to `/mcp`. For HTTP 429, wait for the retry interval before sending another call.

## 3. Add a key if you need higher quotas

Compare [plans in English](https://compliance.bltech.tech/pricing), [tarifs en français](https://compliance.bltech.tech/fr/tarifs) or [Preise auf Deutsch](https://compliance.bltech.tech/de/preise). Polar offers a one-time pack and three subscriptions. The free sandbox works without a purchase.

After payment, configure your client to inject `Authorization: Bearer YOUR_POLAR_LICENSE_KEY` from a private secret store. The value in this example is a placeholder. Keep real keys out of prompts and shared files.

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

Send an authenticated `GET https://compliance.bltech.tech/v1/auth/whoami` to check your tier and remaining balance. This check consumes zero credits. If the key is rejected, verify that the header is being sent to the correct host. Never paste the key into an issue.
