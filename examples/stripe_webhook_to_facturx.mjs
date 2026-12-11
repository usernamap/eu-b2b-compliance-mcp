#!/usr/bin/env node
/**
 * Zero-dependency Stripe Billing `invoice.finalized` -> Hybrid Factur-X PDF/A-3B example.
 * Runs live against https://compliance.bltech.tech/v1/convert/stripe-to-facturx (Free Tier-0 sandbox).
 * Pass POLAR_LICENSE_KEY env var for production quotas (from 9 EUR/mo or 19 EUR 5k pack).
 */
const API = process.env.COMPLIANCE_API_URL || "https://compliance.bltech.tech";
const KEY = process.env.POLAR_LICENSE_KEY || "";

const stripeWebhookEvent = {
  id: "evt_demo_invoice_finalized",
  object: "event",
  type: "invoice.finalized",
  data: {
    object: {
      id: "in_demo_2026_fr",
      object: "invoice",
      number: "STR-2026-0042",
      created: 1796990400,
      currency: "eur",
      customer_name: "ACME France SAS",
      customer_address: { line1: "10 Rue de Rivoli", postal_code: "75004", city: "Paris", country: "FR" },
      customer_tax_ids: [{ type: "eu_vat", value: "FR22424761419" }],
      metadata: { po_number: "PO-2026-8841", contract_reference: "SAAS-ENT-2026" },
      lines: {
        data: [
          { description: "Starter SaaS Platform — Monthly Plan", quantity: 1, amount: 29000, tax_rates: [{ percentage: 20, inclusive: false }] },
          { description: "Additional Enterprise Seats", quantity: 3, amount: 15000, tax_rates: [{ percentage: 20, inclusive: false }] },
        ],
      },
    },
  },
};

const headers = {
  "Content-Type": "application/json",
  Accept: "application/pdf",
  ...(KEY ? { Authorization: `Bearer ${KEY}` } : {}),
};

const resp = await fetch(`${API}/v1/convert/stripe-to-facturx`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    stripe_invoice: stripeWebhookEvent,
    target_format: "pdf_a3",
    seller: { name: "BLTECH SAAS SAS", siren: "732829320", country: "FR", iban: "FR7630006000011234567890189" },
  }),
});

if (!resp.ok) {
  console.error("HTTP", resp.status, await resp.text());
  process.exit(1);
}
const pdf = new Uint8Array(await resp.arrayBuffer());
console.log(JSON.stringify({
  ok: true,
  bytes: pdf.byteLength,
  pdf_header: new TextDecoder("latin1").decode(pdf.slice(0, 8)),
  pdf_sha256: resp.headers.get("x-compliance-pdf-sha256"),
  receipt_sha256: resp.headers.get("x-compliance-receipt-sha256"),
}));
