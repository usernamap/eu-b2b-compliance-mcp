# Connect an app or coding assistant to the EU B2B compliance service

Start with the hosted Streamable HTTP endpoint `https://compliance.bltech.tech/mcp`. The free sandbox works without a key. [Test the connection in your browser](https://compliance.bltech.tech/docs/mcp) or use the [curl discovery example](../examples/curl-examples.md#8-discover-the-mcp-server).

The catalog lists 27 read-only tools. With MCP `2026-07-28`, use `server/discover` to inspect the server and `tools/list` to get the input schemas. Clients using `2025-06-18` or `2025-03-26` can still start with `initialize`. The two SDK examples below list tools without sending an invoice, invoking a model or consuming paid credits.

## Configure an HTTP client

Clients that use `mcpServers` and support `type: http` can load this entry. For other configuration formats, [see the installation guide](../llms-install.md).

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

## Claude Code

[Register the remote server](https://code.claude.com/docs/en/mcp) from a terminal.

```bash
claude mcp add --transport http eu-b2b-compliance https://compliance.bltech.tech/mcp
```

## Codex CLI and Claude Desktop

For a free Codex connection, run the following command in a terminal.

```sh
codex mcp add eu-b2b-compliance --url https://compliance.bltech.tech/mcp
```

If you have a license, [configure the environment variable](../llms-install.md#3-add-a-key-if-you-need-higher-quotas) instead. In Claude Desktop, use a custom connector and paste `https://compliance.bltech.tech/mcp`. [Choose the setup for your client](https://compliance.bltech.tech/docs/mcp#mcp-clients).

## OpenAI Agents SDK for Python

Use the [MCP client](https://openai.github.io/openai-agents-python/mcp/) from `openai-agents` in a Python script.

```python
import asyncio
from agents.mcp import MCPServerStreamableHttp

async def list_compliance_tools():
    async with MCPServerStreamableHttp(
        name="eu-b2b-compliance",
        params={"url": "https://compliance.bltech.tech/mcp"},
    ) as server:
        tools = await server.list_tools()
        print(sorted(tool.name for tool in tools))

asyncio.run(list_compliance_tools())
```

## Vercel AI SDK

Use the [MCP client](https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools) from `@ai-sdk/mcp` in an ES module.

```ts
import { createMCPClient } from "@ai-sdk/mcp";

const client = await createMCPClient({
  transport: { type: "http", url: "https://compliance.bltech.tech/mcp" },
});
try {
  const tools = await client.tools();
  console.log(Object.keys(tools).sort());
} finally {
  await client.close();
}
```

## Try a sample via A2A

Send a `message/send` request to the separate A2A v0.3 endpoint. Use a new `messageId` for each message. The ID below is for this example only.

Use the operation name from `tools/list` as `data.tool`. The four skills in the [Agent Card](https://compliance.bltech.tech/.well-known/agent-card.json) describe groups of operations. For example, use `validate_siren` for a checksum or `enrich_fr_company_live` for a live company lookup.

Send one operation per message. Put `tool` and `arguments` together in a data part. For a text part, encode that same object as a JSON string. See the [A2A request example](https://compliance.bltech.tech/docs/mcp#a2a).

In [Postman](postman-collection-v2.1.json), the A2A request uses `{{$guid}}` to generate a fresh `messageId` when you send it. If you copy the raw body into another client, replace that placeholder with a new UUID.

This example checks a sample SIREN without a registry lookup and uses one free request. A successful response includes `result.status.state` equal to `completed`. Inspect the returned artifact for the validation result.

```bash
curl -q -fsS https://compliance.bltech.tech/a2a \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":"example","method":"message/send","params":{"message":{"kind":"message","messageId":"f36681bf-5a99-4314-9b6b-217d65b0105a","role":"user","parts":[{"kind":"data","data":{"tool":"validate_siren","arguments":{"siren":"732829320"}}}]}}}'
```

## Move from samples to real documents

Read `capacity_action` on a batch or bank file refusal. With `reduce_input`, check the file and applicable limits. With `compare_offers`, the suggested plans fit the measured size only. Preserve all fields when verifying the response. A capacity refusal uses no paid credit. An admitted paid check uses one credit even if validation fails. Keep bank files intact. After a timeout, check `GET /v1/auth/whoami` before retrying.

[Try two complete HTTP requests](../examples/curl-examples.md#9-check-a-siren-with-mcp) before sending a document.

For OpenPeppol, submit one identifier or a name with an optional country. Preserve the full Finnish address (e.g. `0216:003701120389`). Check `valid` and `upstream_available` before `registered_on_peppol`, or `lookup_ok` in a batch. Treat name matches as candidates. An empty Directory search cannot rule out participation. Verify routing with the recipient. Check `supports_facturx_france_cii` and `supports_facturx_france_pdf` separately.

Live checks send VAT numbers to VIES, a SIREN to the French company search or a participant ID or name and optional country to OpenPeppol. Combined audits may trigger those checks. Use only authorized data. The application does not cache lookup results across requests. URLs can appear in technical traces.

For a temporary license service error, check the balance with `GET /v1/auth/whoami` before resubmitting. This request is free. Do not retry paid calls automatically.

Use only data you are authorized to send. Choose `convert_stripe_invoice_to_facturx` to convert a supported Stripe, Polar or Paddle payload. [Check the invoice total, amount paid and balance due](stripe-node-python-make-facturx-pdf.md) before returning a file.

The free quota is 12 requests per minute and 10 premium calls per 24 hours per IP. [Compare prepaid and monthly plans](https://compliance.bltech.tech/pricing) when your workload needs higher limits. Configure paid clients to inject a license key from a secret store into the authorization header. Keep the key out of prompts, command arguments, URLs and shared configuration. Check your balance for free with `GET /v1/auth/whoami`. An admitted paid `tools/call` uses one credit.
