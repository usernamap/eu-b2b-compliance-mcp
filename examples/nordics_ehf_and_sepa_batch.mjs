#!/usr/bin/env node
/**
 * Zero-dependency runnable demo (Node.js >= 20) against https://compliance.bltech.tech (v2.26.0):
 * 1. Generate Norwegian EHF 3.0 XML (ICD 0192 Mod-11 + auto NO...MVA + Foretaksregisteret)
 * 2. Convert it directly to Printable Hybrid Factur-X PDF/A-3B (binary %PDF-)
 * 3. Generate a bank-ready ISO 20022 SEPA pain.001.001.03 XML batch
 *
 * Run: node examples/nordics_ehf_and_sepa_batch.mjs
 * Optional paid key: POLAR_API_KEY=EUB2BDEV-... node examples/nordics_ehf_and_sepa_batch.mjs
 */

const BASE = process.env.COMPLIANCE_API_URL || "https://compliance.bltech.tech";
const AUTH = process.env.POLAR_API_KEY ? { Authorization: `Bearer ${process.env.POLAR_API_KEY}` } : {};

async function main() {
  // 1. Norway EHF 3.0 XML generation
  const rEhf = await fetch(`${BASE}/v1/generate/facturx-xml`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...AUTH },
    body: JSON.stringify({
      format: "ehf",
      invoice_number: "NO-DEMO-2026-0192",
      issue_date: "2026-12-12",
      currency: "NOK",
      seller: { name: "Nordic Cloud AS", orgnr: "995525828", country: "NO" },
      buyer: { name: "Oslo Kommune Demo", orgnr: "958935420", country: "NO" },
      lines: [{ description: "B2B Compliance Cloud License", quantity: 1, unit_price: 10000, vat_rate: 25 }],
    }),
  });
  const ehf = await rEhf.json();
  if (!rEhf.ok || !ehf.valid) throw new Error(`EHF failed: ${JSON.stringify(ehf)}`);
  console.log("1. Norway EHF 3.0 XML:", {
    filename: ehf.filename,
    valid: ehf.valid,
    has_0192: ehf.xml.includes('schemeID="0192">995525828<'),
    has_foretaksregisteret: ehf.xml.includes("Foretaksregisteret"),
    sha256: ehf.xml_sha256.slice(0, 16) + "...",
  });

  // 2. Convert XML -> Readable Hybrid PDF/A-3B binary
  const rPdf = await fetch(`${BASE}/v1/convert/einvoice`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/pdf", ...AUTH },
    body: JSON.stringify({ xml: ehf.xml, target_format: "pdfa3" }),
  });
  const pdfBytes = new Uint8Array(await rPdf.arrayBuffer());
  const magic = new TextDecoder().decode(pdfBytes.slice(0, 5));
  if (!rPdf.ok || magic !== "%PDF-") throw new Error(`PDF conversion failed: HTTP ${rPdf.status}`);
  console.log("2. Hybrid PDF/A-3B rendered:", {
    bytes: pdfBytes.byteLength,
    magic,
    pdf_sha256: (rPdf.headers.get("x-compliance-pdf-sha256") || "").slice(0, 16) + "...",
  });

  // 3. Bank-ready ISO 20022 SEPA pain.001 XML batch
  const rSepa = await fetch(`${BASE}/v1/generate/sepa-pain001`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...AUTH },
    body: JSON.stringify({
      schema: "pain.001.001.03",
      execution_date: "2026-12-18",
      debtor: { name: "Alpha Europe SAS", iban: "FR7630006000011234567890189" },
      transfers: [
        { creditor_name: "OVH SAS", creditor_iban: "FR7630001007941234567890185", amount: 1250.5, remittance_info: "FAC-2026-101" },
        { creditor_name: "Muster GmbH", creditor_iban: "DE89370400440532013000", amount: 890.0, remittance_info: "RE-2026-44" },
      ],
    }),
  });
  const sepa = await rSepa.json();
  if (!rSepa.ok || !sepa.valid) throw new Error(`SEPA failed: ${JSON.stringify(sepa)}`);
  console.log("3. SEPA pain.001 XML:", {
    valid: sepa.valid,
    nb_of_txs: sepa.nb_of_txs,
    ctrl_sum_eur: sepa.ctrl_sum_eur,
    receipt_sha256: sepa.receipt.receipt_sha256.slice(0, 16) + "...",
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
