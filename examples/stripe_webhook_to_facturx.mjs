#!/usr/bin/env node
/**
 * Verify the remaining balance on a synthetic Stripe invoice.
 * One free anonymous call. This example never reads or sends a license key.
 * It creates no Stripe objects and does not send an invoice to anyone.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const invoice = {
  id: "in_example_partial",
  object: "invoice",
  number: "DEMO-120-40",
  created: 1796990400,
  currency: "eur",
  status: "open",
  collection_method: "send_invoice",
  customer_name: "Example buyer",
  customer_address: { country: "FR" },
  lines: {
    has_more: false,
    data: [
      { description: "Example only", quantity: 1, amount: 10000, tax_rates: [{ percentage: 20, inclusive: false }] },
    ],
  },
  total: 12000,
  amount_due: 12000,
  amount_paid: 4000,
  amount_remaining: 8000,
};

const response = await fetch("https://compliance.bltech.tech/v1/convert/stripe-to-facturx", {
  method: "POST",
  redirect: "error",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify({
    stripe_invoice: invoice,
    target_format: "pdf_a3",
    seller: { name: "Example only", siren: "732829320", country: "FR" },
  }),
  signal: AbortSignal.timeout(20000),
});
if (!response.ok) throw new Error("Invoice conversion refused (HTTP " + response.status + ")");
const result = await response.json();
assert.equal(result.valid, true);
assert.equal(result.settlement, "partial");
assert.equal(result.epc_qr_embedded, false);
const { bt5_currency, bt112_grand_total, bt113_prepaid_amount, bt115_due_payable } = result.summary;
assert.deepEqual([bt5_currency, bt112_grand_total, bt113_prepaid_amount, bt115_due_payable], ["EUR", 120, 40, 80]);
const pdf = Buffer.from(result.pdf_base64, "base64");
assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
assert.equal(createHash("sha256").update(pdf).digest("hex"), result.pdf_sha256);
console.log(JSON.stringify({ currency: bt5_currency, gross: bt112_grand_total,
  prepaid: bt113_prepaid_amount, due: bt115_due_payable, pdf_sha256: result.pdf_sha256 }));
