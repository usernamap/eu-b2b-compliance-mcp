# Connect to the EU B2B Compliance remote MCP server

Connect your client to `https://compliance.bltech.tech/mcp` using Streamable HTTP. The hosted service exposes 27 read-only tools. Try the free sandbox with sample data. The first call needs no API key or local server.

## 1. Add the endpoint

Choose one method. Confirm that the server uses `https://compliance.bltech.tech/mcp` before you approve a connection. Add a new server entry without replacing other entries.

- **Claude Desktop** uses a custom connector under **Customize → Connectors**. Paste the server URL and choose **No sign-in** for the free connection. A managed account may require an owner to add the connector first. Remote requests go through your Claude account.
- **Cursor and VS Code** can use the [editor links](https://compliance.bltech.tech/docs/mcp#mcp-start). To add it manually, choose HTTP and enter the server URL.

**Claude Code** from a terminal in your project

```sh
claude mcp add --transport http eu-b2b-compliance https://compliance.bltech.tech/mcp
```

**Codex CLI** from a terminal, without a license

```sh
codex mcp add eu-b2b-compliance --url https://compliance.bltech.tech/mcp
```

**Antigravity** supports the `serverUrl` field. Use the raw configuration in **Manage MCP Servers** to merge the entry.

```json
{
  "mcpServers": {
    "eu-b2b-compliance": {
      "serverUrl": "https://compliance.bltech.tech/mcp"
    }
  }
}
```

For clients that expect `type` and `url` inside `mcpServers`, use this free configuration.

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

MCP `2026-07-28` clients can send `server/discover` or request `tools/list` directly. Check that the server reports `eu-b2b-compliance-api`. Match `Mcp-Method` and `Mcp-Protocol-Version` to the JSON request. For `tools/call`, also send `Mcp-Name` matching `params.name`. Clients using `2025-06-18` or `2025-03-26` can still start with `initialize`.

[Try discovery with curl](examples/curl-examples.md#8-discover-the-mcp-server) or [list the tools from Python or JavaScript](integrations/ai-agents-mcp-recipes.md). These discovery requests use zero paid credits.

Call `tools/list` and check that `validate_siren` is available. Run it with `{"siren":"732829320"}`. The response includes `"valid":true` and `"normalized":"732829320"`. This example checks the number locally in the service, without a live company lookup.

If the client gets HTTP 405 with a browser GET, select Streamable HTTP and send a JSON-RPC POST to `/mcp`. For HTTP 429, wait for the retry interval before sending another call.

[Run a checksum check or read the pricing guide with MCP](examples/curl-examples.md#9-check-a-siren-with-mcp). Each example includes the headers and matching request metadata.

### Verify the tool result

Call `verify_compliance_receipt` with exactly one argument, `response`. Its value is the original `result.structuredContent` object from `validate_siren`, including the complete `receipt`. Exclude the JSON-RPC envelope, tool metadata, credentials and any additional fields. The two calls can run on the free quota.

Require `verification_status` equal to `authenticated` and `server_authenticated` equal to `true` before attributing the result to this service. For `integrity_only` the digest matched without a verified server signature. For `invalid` stop and obtain the original data. Compare the operation and returned digest with the intended request. Treat fresher registry information and payment status separately.

For VAT checks, omit `requester_vat` by default. Only send an authorized requester ID if a consultation reference is needed. A batch row with `article_138_proof_ready: true` records an active dated lookup with a requester and reference. Review the tax conditions separately. Pause on `PARTIAL_UPSTREAM_UNAVAILABLE` or an unavailable Peppol directory.

Live checks send VAT numbers to VIES, a SIREN to the French company search or a participant ID or name and optional country to OpenPeppol. Combined audits may trigger those checks. Use only authorized data. The application does not cache lookup results across requests. URLs can appear in technical traces.

For OpenPeppol, submit one identifier or a name with an optional country. Preserve the full Finnish address (e.g. `0216:003701120389`). Check `valid` and `upstream_available` before `registered_on_peppol`, or `lookup_ok` in a batch. Treat name matches as candidates. An empty Directory search cannot rule out participation. Verify routing with the recipient.

## 3. Add a key if you need higher quotas

Compare [plans in English](https://compliance.bltech.tech/pricing), [tarifs en français](https://compliance.bltech.tech/fr/tarifs) or [Preise auf Deutsch](https://compliance.bltech.tech/de/preise). Polar offers a one-time pack and three subscriptions. The free sandbox works without a purchase.

Supply a Bearer token through your client’s secret settings. Keep the key out of chat, URLs, shell history and shared files. A client with a license can spend credits when it calls a tool.

**Codex CLI** can read the key from a private environment variable. Set `POLAR_LICENSE_KEY` in the environment where Codex runs, then use the command below in place of the free one. Keep the variable name in the command.

```sh
codex mcp add eu-b2b-compliance --url https://compliance.bltech.tech/mcp --bearer-token-env-var POLAR_LICENSE_KEY
```

**VS Code with the Copilot harness** can expand environment variables in its native configuration. Make `POLAR_LICENSE_KEY` available on the host running the client. Use this example only in a client that supports this syntax.

```json
{
  "mcpServers": {
    "eu-b2b-compliance": {
      "type": "http",
      "url": "https://compliance.bltech.tech/mcp",
      "headers": {
        "Authorization": "Bearer ${POLAR_LICENSE_KEY}"
      }
    }
  }
}
```

Send an authenticated `GET https://compliance.bltech.tech/v1/auth/whoami` to check the plan and balance for free. Use the same key as your MCP client.

- `usage` counts calls used. `limit_usage` is the cumulative limit. `remaining_calls` is the difference when both are known.
- `remaining_calls: 0` means the balance is exhausted. A `null` value means the balance could not be determined.
- An active subscription carries unused calls forward. Each subsequent fully paid month adds its allowance once after verification. The one-time Pack has a separate balance.
- If the service reports `license_quota_exceeded`, check the balance before retrying. A `503` is a temporary validation or service failure. Avoid automatically repeating a paid request after a timeout.

MCP discovery and the balance check cost no credits. When a batch or bank file exceeds the service limits, a capacity refusal costs no paid credit. An accepted paid check uses one credit even when the data fails validation. Read `capacity_action` before retrying.

- `reduce_input` — Check the limits of your key and the file. Split independent validation rows if appropriate. Keep bank files intact for review.
- `compare_offers` — The listed plans fit the measured size. You still need to validate the contents. Verify the whole response, including any links, before using it.

After a successful Polar license check, `X-Polar-Usage-Increment` reports the requested usage increment of 0 or 1. An absent header leaves usage uncertain on a paid request. Check `GET /v1/auth/whoami` before retrying.

[Try the sample CSV](examples/csv-to-facturx.md) or [compare the four plans](https://compliance.bltech.tech/pricing).

## Check an invoice before returning a file

For `convert_stripe_invoice_to_facturx`, retrieve the current invoice and include every line. For a Stripe payment, supply `total`, `amount_paid` and `amount_remaining` in minor units. Verify the seller and currency. Payment details must reconcile.

For a new PDF, omit `pdf_base64`. Compare the balance in `summary.bt115_due_payable` to the latest provider record. Keep the document for review if settlement is unspecified, the result is invalid or an amount differs. A conversion receipt does not establish that funds moved.

[Run the balance example](examples/stripe_webhook_to_facturx.mjs) or [read the integration guide](integrations/stripe-node-python-make-facturx-pdf.md).

## Check a statement before importing entries

Call `parse_sepa_camt_to_json` with the [sample statement](examples/sample-camt053-v08.xml). Expect EUR 500 in credits and a matching closing balance of EUR 1,500. An HTTP success or `valid: true` alone is insufficient. Only `all_balances_reconciled: true` confirms arithmetic agreement. Route `false` and `null` to review. Never count an entry and its transaction details twice or mark an invoice paid on this result alone.

For a KSeF VAT invoice, read `totals.payable_amount` and `totals.prepaid_amount` alongside `totals.grand_total`. Stop on an invalid document or an unknown balance. Review ambiguous SEPA dates, amounts and accounts at the source before submitting any file to a bank.

## Choose the right supplier check

Use `validate_iban` for the IBAN checksum and optional BIC. Omit `include_peppol`. This deprecated option has no effect on the IBAN check, which still costs one call when you use a license. Verify account ownership separately.

For an authorized directory lookup, call `verify_peppol_participant` with a supported identifier or a company name. To request a lookup during `audit_eu_supplier_kyb`, supply a VAT number or French identifier and set `include_peppol` to `true`.

## Prepare payment data for review

Use the payment schemas returned by `tools/list`. Read each field from a verified source. Ask for missing beneficiary, account, amount or mandate details before attempting generation. Keep test records separate. Use anonymous requests for examples.

- For `generate_sepa_pain001` and `generate_sepa_pain008`, set `amount` on each row. Use positive EUR values up to 999999999.99 with at most two decimal places. For a debit, verify the mandate ID, signature date, scheme, sequence and collection date.
- For `generate_epc_qr`, use `amount_eur`. Omission lets the payer choose the amount. Neither zero nor a null value means an open amount.
- For `convert_einvoice_format` and `embed_facturx_pdf`, set `include_epc_qr` to `false`. For `convert_stripe_invoice_to_facturx`, set `embed_epc_qr` to `false`. Enable a new QR only when requested and after checking the beneficiary and payment details. Verify the embedded XML and visible PDF independently.

A successful tool result or receipt hash alone cannot establish settlement. Use the payment provider or bank record for that.
