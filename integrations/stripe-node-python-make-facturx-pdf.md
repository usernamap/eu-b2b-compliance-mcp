# Convert a Stripe invoice and check the amount still due

Use a current Stripe invoice with every line, the gross total, the amount already paid and the outstanding balance. An invoice event can predate a payment, refund or credit note. Verify the event in your own integration and retrieve the latest invoice before generating a document.

## Run the Node.js example

The [complete example](../examples/stripe_webhook_to_facturx.mjs) makes one anonymous request with fictional data, checks the PDF digest and compares three amounts from the embedded XML. It does not read a license key, save a document or contact Stripe.

```sh
node examples/stripe_webhook_to_facturx.mjs
```

| Amount | Stripe field in cents | Factur-X value |
| --- | --- | --- |
| Invoice total | `total = 12000` | BT-112 · 120.00 EUR |
| Paid so far | `amount_paid = 4000` | BT-113 · 40.00 EUR |
| Still due | `amount_remaining = 8000` | BT-115 · 80.00 EUR |

The same invoice fully paid has a balance of 0.00 EUR. A successful conversion describes the input you supplied. Use your payment provider to confirm collection.

## Python with the standard library

The example uses a synthetic invoice and expects 80.00 EUR to remain due. The JSON response includes the PDF as base64. Only the amounts are printed.

```python
import base64
import hashlib
import json
from urllib.request import Request, urlopen

invoice = {
    "object": "invoice",
    "number": "DEMO-120-40",
    "created": 1796990400,
    "currency": "eur",
    "customer_name": "Example buyer",
    "status": "open",
    "total": 12000,
    "amount_paid": 4000,
    "amount_remaining": 8000,
    "lines": {"has_more": False, "data": [
        {"quantity": 1, "amount": 10000, "tax_rates": [{"percentage": 20}]}
    ]},
}
payload = {
    "stripe_invoice": invoice,
    "seller": {"name": "Example only", "siren": "732829320", "country": "FR"},
    "target_format": "pdf_a3",
}
req = Request("https://compliance.bltech.tech/v1/convert/stripe-to-facturx",
              data=json.dumps(payload).encode(),
              headers={"Content-Type": "application/json", "Accept": "application/json"})
with urlopen(req, timeout=20) as res:
    result = json.load(res)
if not result["valid"] or result["settlement"] != "partial":
    raise ValueError("Check the provider invoice")
pdf = base64.b64decode(result["pdf_base64"], validate=True)
if not pdf.startswith(b"%PDF-") or hashlib.sha256(pdf).hexdigest() != result["pdf_sha256"]:
    raise ValueError("Check the PDF")
s = result["summary"]
amounts = (s["bt5_currency"], s["bt112_grand_total"], s["bt113_prepaid_amount"], s["bt115_due_payable"])
if amounts != ("EUR", 120, 40, 80):
    raise ValueError("Check the amounts")
print(amounts)
```

## Make, Zapier and n8n

1. Receive the event through your provider integration. Check its signature and ignore duplicate event IDs. Retrieve the latest invoice and all pages of line items.
2. Send JSON to `POST /v1/convert/stripe-to-facturx` with `stripe_invoice`, the verified `seller` and `target_format`. Use `Accept: application/json` to check the result before storing a file.
3. Require HTTP 200 and `valid: true`. For a generated PDF, compare `summary.bt112_grand_total`, `summary.bt113_prepaid_amount`, `summary.bt115_due_payable` and `summary.bt5_currency` against the provider record. XML results expose `totals` instead.
4. Hold the document for review on HTTP 422, `settlement: "unspecified"`, an unexpected issuer, or any mismatch. An accepted conversion call can count against a paid key even when document checks fail. Check the balance before retrying.

## Existing pages and payment instructions

To generate a fresh page, omit `pdf_base64`. This is required for partial payments, paid invoices and credit notes. For a fully open manual Stripe invoice, an existing PDF is accepted only with `existing_pdf_matches_invoice: true`. First compare the visible invoice number, currency, totals, beneficiary and any printed payment code yourself. The original page remains unchanged.

To add a QR to a newly generated page, use `embed_epc_qr: true` only with a verified IBAN and a positive euro balance on a Stripe invoice using `collection_method: "send_invoice"`. Keep it off for automatic collection.

For Polar or Paddle, verify the issuer shown on the provider document before conversion. These inputs also use the historical field name `stripe_invoice`. Include the order or transaction event, payment status, tax details and totals. Unsupported adjustments and inconsistent records require review.

[Try the converter](https://compliance.bltech.tech/guides/stripe-to-facturx) · [Guide en français](https://compliance.bltech.tech/fr/stripe-vers-factur-x) · [Compare plans](https://compliance.bltech.tech/pricing)
