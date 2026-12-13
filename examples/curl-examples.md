# Quick `curl` Examples — `https://compliance.bltech.tech`

## 1. Validate French SIREN & Derive Intra-EU VAT
```bash
curl -sS https://compliance.bltech.tech/v1/validate/siren \
  -H "Content-Type: application/json" \
  -d '{"siren":"732829320"}'
```

## 2. Validate 31-Country European VAT Offline Math
```bash
curl -sS https://compliance.bltech.tech/v1/validate/vat \
  -H "Content-Type: application/json" \
  -d '{"vat":"DE136695976"}'
```

## 3. Check VAT status with VIES

This request sends the VAT number to VIES. For checksum testing without a registry call, run example 2. A failed live lookup leaves the VAT status unknown.

For a consultation reference, include your own authorized `requester_vat` and check for both `request_date` and `consultation_number`. This basic example omits the requester.

```bash
curl -sS https://compliance.bltech.tech/v1/verify/eu-vies \
  -H "Content-Type: application/json" \
  -d '{"vat":"FR22424761419"}'
```

## 4. Live French Government INSEE SIRENE Lookup

The company search receives a SIREN. The service does not reuse cached results across requests. Technical traces may contain lookup URLs.
```bash
curl -sS https://compliance.bltech.tech/v1/enrich/fr-company \
  -H "Content-Type: application/json" \
  -d '{"identifier":"424761419"}'
```

## 5. Validate SEPA IBAN + BIC
```bash
curl -sS https://compliance.bltech.tech/v1/validate/iban \
  -H "Content-Type: application/json" \
  -d '{"iban":"FR7630006000011234567890189","bic":"AGRIFRPP"}'
```

## 6. Remote MCP `tools/call` (`verify_eu_vies_live`)
```bash
curl -q -fsS https://compliance.bltech.tech/mcp \
  -H "Accept: application/json, text/event-stream" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"verify_eu_vies_live","arguments":{"vat":"BE0403199702"}}}'
```

## 7. Verify the origin of a response

For OpenPeppol, submit one identifier or a name with an optional country. Preserve the full Finnish address (e.g. `0216:003701120389`). Check `valid` and `upstream_available` before `registered_on_peppol`, or `lookup_ok` in a batch. Treat name matches as candidates. An empty Directory search cannot rule out participation. Verify routing with the recipient. A receipt authenticates the API response. It cannot verify delivery to an access point.

This sample uses two free calls. It keeps the original response in memory and passes the JSON directly to the verifier. Neither request uses an API key.

```bash
response="$(curl -q -fsS https://compliance.bltech.tech/v1/validate/siren \
  -H 'Content-Type: application/json' \
  -d '{"siren":"732829320"}')" &&
printf '%s' "$response" | curl -q -fsS https://compliance.bltech.tech/v1/receipts/verify \
  -H 'Content-Type: application/json' \
  --data-binary @-
```

Require `verification_status` equal to `authenticated` and `server_authenticated` equal to `true` for verified origin. Check that `operation` is `validate_siren` and `computed_receipt_sha256` matches the original `receipt.receipt_sha256`. With `integrity_only` the digest matches but the origin is unverified. Stop on `invalid`. The verifier accepts a complete result up to 512 KiB. A verified API receipt cannot establish payment.

## 8. Discover the MCP server

This request lists the supported versions and capabilities without using an API key or a paid credit. With [MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/server/discover), the protocol version and method in the [HTTP headers](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) must match the JSON body.

```bash
curl -q -fsS https://compliance.bltech.tech/mcp \
  -H 'Accept: application/json, text/event-stream' \
  -H 'Content-Type: application/json' \
  -H 'Mcp-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  -d '{"jsonrpc":"2.0","id":"catalog","method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}'
```

Check `result.supportedVersions` and `result._meta["io.modelcontextprotocol/serverInfo"]`. To list all 27 tools, change both instances of `server/discover` in the command to `tools/list`. For `tools/call`, also send `Mcp-Name` matching `params.name`. Clients using `2025-06-18` or `2025-03-26` can still negotiate with `initialize`.
