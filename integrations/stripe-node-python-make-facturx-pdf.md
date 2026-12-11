# Convert Any Existing PDF (Stripe, Paddle, Puppeteer, WeasyPrint, Word) to Hybrid Factur-X PDF/A-3 in 1 HTTP Call

No Java (`verapdf`), no Python C-extensions, no headless Chrome — `POST https://compliance.bltech.tech/v1/embed/facturx-pdf` accepts:
1. **Your existing branded PDF (`pdf_base64`) + `invoice` JSON (or raw `xml`)**: appends a pure ISO 32000-1 incremental update (classic `xref` tables AND PDF 1.5+ `/Type /XRef` streams!) preserving 100% of your visual layout while embedding zlib-compressed EN 16931 `factur-x.xml`, `/AFRelationship /Alternative`, `/Names /EmbeddedFiles`, and ISO 19005-3 XMP `pdfaid:part=3` metadata.
2. **JSON-only (`invoice`, no PDF needed)**: renders a clean A4 visual B2B invoice PDF + embeds `factur-x.xml` + XMP PDF/A-3B metadata in one call (`< 15 ms`).

Pass `Accept: application/pdf` to stream the verified `.pdf` binary directly, or omit for JSON (`pdf_base64` + round-trip proof + signed SHA-256 receipt).

---

## Node.js (Zero Dependencies, `fetch` Native Node 18+)

```js
import fs from "node:fs";

const existingPdfBase64 = fs.readFileSync("stripe-invoice.pdf").toString("base64");

const resp = await fetch("https://compliance.bltech.tech/v1/embed/facturx-pdf", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/pdf",
    // Optional Polar License Key (Indie 9 EUR/mo · 5k Pack 19 EUR · Starter 29 EUR/mo · Scale 99 EUR/mo)
    ...(process.env.COMPLIANCE_API_KEY ? { Authorization: `Bearer ${process.env.COMPLIANCE_API_KEY}` } : {}),
  },
  body: JSON.stringify({
    pdf_base64: existingPdfBase64, // omit to auto-generate a clean A4 visual PDF from JSON
    invoice: {
      invoice_number: "FAC-2026-0099",
      issue_date: "2026-12-11",
      due_date: "2027-01-10",
      currency: "EUR",
      payment_iban: "FR7630006000011234567890189",
      seller: { name: "ACME SAS", siren: "732829320", country: "FR", city: "Paris", postal_code: "75001" },
      buyer: { name: "OVH SAS", siren: "424761419", country: "FR", city: "Roubaix", postal_code: "59100" },
      lines: [{ description: "SaaS Platform Subscription", quantity: 1, unit_price: 250, vat_rate: 20 }],
    },
  }),
});

if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${await resp.text()}`);
fs.writeFileSync("FAC-2026-0099_facturx.pdf", Buffer.from(await resp.arrayBuffer()));
console.log("Verified Factur-X PDF/A-3 Receipt SHA-256:", resp.headers.get("x-compliance-receipt-sha256"));
```

---

## Python (Zero External Dependencies — `urllib.request`)

```python
import base64, json, os, urllib.request

with open("stripe-invoice.pdf", "rb") as f:
    pdf_b64 = base64.b64encode(f.read()).decode("ascii")

payload = {
    "pdf_base64": pdf_b64,  # omit to auto-generate visual A4 PDF + XML
    "invoice": {
        "invoice_number": "FAC-2026-0099",
        "issue_date": "2026-12-11",
        "currency": "EUR",
        "seller": {"name": "ACME SAS", "siren": "732829320", "country": "FR"},
        "buyer": {"name": "OVH SAS", "siren": "424761419", "country": "FR"},
        "lines": [{"description": "Annual License", "quantity": 1, "unit_price": 990, "vat_rate": 20}],
    },
}

headers = {"Content-Type": "application/json", "Accept": "application/pdf"}
if os.getenv("COMPLIANCE_API_KEY"):
    headers["Authorization"] = f"Bearer {os.environ['COMPLIANCE_API_KEY']}"

req = urllib.request.Request(
    "https://compliance.bltech.tech/v1/embed/facturx-pdf",
    data=json.dumps(payload).encode("utf-8"),
    headers=headers,
    method="POST",
)
with urllib.request.urlopen(req, timeout=15) as r:
    open("FAC-2026-0099_facturx.pdf", "wb").write(r.read())
    print("Receipt SHA-256:", r.headers.get("X-Compliance-Receipt-Sha256"))
```

---

## Make.com / Zapier / n8n Webhook Recipe (Stripe -> Hybrid Factur-X PDF/A-3 -> PA/PDP / Email)

1. **Trigger**: Stripe `invoice.finalized` (or Polar `order.paid` / Shopify Order / Airtable row).
2. **Optional Step**: HTTP GET `invoice_pdf` -> encode to Base64 (or skip to auto-generate clean A4 PDF).
3. **HTTP POST Module**:
   - **URL**: `https://compliance.bltech.tech/v1/embed/facturx-pdf`
   - **Headers**:
     - `Content-Type: application/json`
     - `Accept: application/pdf` (returns raw binary file ready for Gmail/Resend/S3/Pennylane upload!)
     - `Authorization: Bearer {{YOUR_POLAR_LICENSE_KEY}}`
   - **Body**: Map `invoice_number`, `issue_date`, `seller`, `buyer`, `lines` from step 1.
4. **Action**: Attach the returned binary `.pdf` directly to your customer email, S3 archive, or French Plateforme Agréée (Pennylane / Tiime / Qonto / Chorus Pro), and store `X-Compliance-Receipt-Sha256` in your audit log (verifiable anytime via `POST /v1/receipts/verify`).
