# EU/FR 2026 B2B Compliance & Factur-X EN 16931 — Remote MCP & REST API

> **Pure-Web Stateless Remote MCP Server (`2025-03-26`) & OpenAPI 3.1 Micro-API** for European & French 2026 B2B invoicing, VAT, company status, and SEPA compliance.
> Zero local installation, zero binary/CLI download, zero LLM inference on validation results, signed full-payload SHA-256 / HMAC-SHA256 receipts.

- **Interactive Sandbox & Pricing:** https://compliance.bltech.tech/
- **Remote MCP Endpoint (Streamable HTTP):** `https://compliance.bltech.tech/mcp`
- **MCP Server Card:** https://compliance.bltech.tech/.well-known/mcp.json
- **Official Registry Manifest:** https://compliance.bltech.tech/server.json
- **OpenAPI 3.1 Spec:** https://compliance.bltech.tech/openapi.json
- **AI Discovery (`llms.txt`):** https://compliance.bltech.tech/llms.txt

---

## Capabilities (8 MCP Tools & REST Endpoints)

| MCP Tool | REST Endpoint | What It Does |
| :--- | :--- | :--- |
| `validate_siren` | `POST /v1/validate/siren` | French 9-digit SIREN (Luhn, strict ASCII) + exact derived Intra-EU VAT key (`FRxx...`) |
| `validate_siret` | `POST /v1/validate/siret` | French 14-digit SIRET (Luhn + official INSEE La Poste HQ `35600000000048` & mod-5 rule) |
| `validate_eu_vat` | `POST /v1/validate/vat` | Offline national check-digits for **all 31/31** European jurisdictions (EU-27 + `XI` + `GB` + `CH` + `NO`) |
| `verify_eu_vies_live` | `POST /v1/verify/eu-vies` | **LIVE** European Commission VIES verification (`POST /check-vat-number` with optional `requester_vat` returning legally binding Art. 138 `consultation_number`) |
| `enrich_fr_company_live` | `POST /v1/enrich/fr-company` | **LIVE** French Government DINUM / INSEE SIRENE company status lookup (active/ceased, legal name, NAF/APE, siège SIRET) with Cloudflare Edge Cache |
| `validate_iban` | `POST /v1/validate/iban` | ISO 13616 IBAN (75+ countries, Mod-97-10, check digits `02..98`) + ISO 9362 BIC/SWIFT |
| `validate_facturx_xml` | `POST /v1/validate/facturx-xml` | Linear-time $O(N)$ zero-ReDoS validator for **Factur-X CII** & **Peppol UBL 2.1** against EN 16931 (`BR-16`, `BR-CO-10/13/15/16`) & France 2026 mandatory e-invoicing rules (XXE fail-closed) |
| `calculate_fr_2026_fiscal` | `POST /v1/fiscal/fr-2026` | Deterministic France 2026 Micro-BNC (`25.8%` SSI+CFP, Art. 293 E) vs SASU (`PFU 31.4%` / PUMa) comparator |

---

## Quick Connect — Remote MCP (Zero Signup Sandbox)

Add the remote Streamable HTTP endpoint to **Claude Desktop**, **Cursor**, **Windsurf**, **VS Code**, or **Antigravity**:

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

For paid high-volume quotas (`100k`–`1M req/mo`), pass your Polar License Key as a Bearer token:

```json
{
  "mcpServers": {
    "eu-b2b-compliance": {
      "type": "http",
      "url": "https://compliance.bltech.tech/mcp",
      "headers": {
        "Authorization": "Bearer EUB2BSTR-YOUR-LICENSE-KEY"
      }
    }
  }
}
```

---

## Quick `curl` Examples

### 1. Live EU Commission VIES Verification with Art. 138 `consultation_number`
```bash
curl -sS https://compliance.bltech.tech/v1/verify/eu-vies \
  -H "Content-Type: application/json" \
  -d '{"vat":"FR22424761419","requester_vat":"FR22424761419"}'
```

### 2. Live French INSEE SIRENE Active Status Lookup
```bash
curl -sS https://compliance.bltech.tech/v1/enrich/fr-company \
  -H "Content-Type: application/json" \
  -d '{"identifier":"424761419"}'
```

### 3. Remote MCP `tools/list` (JSON-RPC 2.0)
```bash
curl -sS https://compliance.bltech.tech/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

More examples are available in [`examples/`](./examples/).

---

## Pricing (B2B Excl. VAT / HT · Merchant of Record: Polar.sh)

| Plan | Quota | Price | Access |
| :--- | :--- | :--- | :--- |
| **Tier-0 Sandbox** | 30 req/min per IP | **0 EUR** | Instant — no API key required |
| **Starter** | 100,000 req/month | **29 EUR/mo HT** | [Subscribe via Polar.sh](https://buy.polar.sh/polar_cl_VUulhznEgTHoizRs8hsVz7QxNB8Mj6J1MOesE0C6XFK) (instant `EUB2BSTR-…` License Key) |
| **Scale** | 1,000,000 req/month | **99 EUR/mo HT** | [Subscribe via Polar.sh](https://buy.polar.sh/polar_cl_ka0kM1WKUXIdRJxsQmnPtJ6Hgy3m9gO8kSs0e137kmS) (instant `EUB2BSCL-…` License Key) |

---

## Security, Privacy & Legal

- **Stateless Zero-Retention API:** Payloads are processed strictly in ephemeral RAM and never stored in any application database or request body log.
- **Legal & Compliance Pages:** [Terms of Service](https://compliance.bltech.tech/terms) · [Privacy Policy (GDPR Art. 13)](https://compliance.bltech.tech/privacy) · [Refund Policy (14-Day)](https://compliance.bltech.tech/refund-policy) · [Mentions Légales (LCEN)](https://compliance.bltech.tech/mentions-legales) · [EU AI Act Art. 50 Disclosure](https://compliance.bltech.tech/legal)
- **Publisher:** Lucas Blanchard — Entrepreneur Individuel (`BLTECH`), SIREN `941 680 472`, SIRET `941 680 472 00011`, NAF `62.01Z` (France).
- **Support & Security:** `support@bltech.tech` · `security@bltech.tech` (`https://compliance.bltech.tech/.well-known/security.txt`)
