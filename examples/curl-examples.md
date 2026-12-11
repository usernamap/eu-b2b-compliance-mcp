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
  -d '{"vat":"DE136695976","supplier_country":"FR"}'
```

## 3. Live EU Commission VIES Verification (Art. 138 `consultation_number`)
```bash
curl -sS https://compliance.bltech.tech/v1/verify/eu-vies \
  -H "Content-Type: application/json" \
  -d '{"vat":"FR22424761419","requester_vat":"FR22424761419"}'
```

## 4. Live French Government INSEE SIRENE Lookup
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
curl -sS https://compliance.bltech.tech/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"enrich_fr_company_live","arguments":{"identifier":"424761419"}}}'
```
