#!/usr/bin/env node
/**
 * Node.js 20+ · No dependencies · Run with node examples/nordics_ehf_and_sepa_batch.mjs
 *
 * Three anonymous API calls use the free quota. Only synthetic data is sent.
 * The first two calls generate Norwegian EHF XML and convert it to a hybrid
 * PDF in memory. The third validates an intentionally empty SEPA envelope.
 * This example creates no files and contains no payment instructions.
 *
 * To use a local API, set COMPLIANCE_API_URL to http://127.0.0.1:8787.
 */
import { createHash } from "node:crypto";

const publicOrigin = "https://compliance.bltech.tech";
const sha256 = value => createHash("sha256").update(value).digest("hex");
class DemoError extends Error {}

function check(condition, code) {
  if (!condition) throw new DemoError(code);
}

function apiOrigin(value = publicOrigin) {
  if (value === publicOrigin || value === publicOrigin + "/") return publicOrigin;
  check(/^https?:\/\/(?:127\.0\.0\.1|\[::1\]|localhost)(?::\d{1,5})?\/?$/.test(value), "INVALID_API_ORIGIN");
  try {
    return new URL(value).origin;
  } catch {
    throw new DemoError("INVALID_API_ORIGIN");
  }
}

async function post(origin, step, path, body) {
  let response;
  try {
    response = await fetch(origin + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify(body),
    });
  } catch {
    throw new DemoError(step + "_NETWORK");
  }
  check(response.status === 200, step + "_HTTP_" + response.status);
  check(/^application\/json(?:;|$)/i.test(response.headers.get("content-type")), step + "_CONTENT_TYPE");
  try {
    return await response.json();
  } catch {
    throw new DemoError(step + "_JSON");
  }
}

async function main() {
  const origin = apiOrigin(process.env.COMPLIANCE_API_URL);

  // 1. The leading-zero identifiers are synthetic Mod-11 test values.
  const invoice = {
    format: "ehf",
    invoice_number: "DEMO-EHF-001",
    issue_date: "2026-01-12",
    currency: "NOK",
    seller: { name: "Example supplier", orgnr: "000000019", country: "NO" },
    buyer: { name: "Example buyer", orgnr: "000000027", country: "NO" },
    lines: [{ description: "Demo service", quantity: 1, unit_price: 100, vat_rate: 25 }],
  };
  const ehf = await post(origin, "EHF", "/v1/generate/facturx-xml", invoice);
  check(ehf?.valid === true && ehf.format === "ehf" && typeof ehf.xml === "string" &&
    ehf.totals?.currency === "NOK" && ehf.totals.grand_total_bt112 === 125, "EHF_RESULT");
  const sourceHash = sha256(ehf.xml);
  check(ehf.xml_sha256 === sourceHash, "EHF_DIGEST");
  check([invoice.seller, invoice.buyer].every(party => ehf.xml.includes(
    `<cbc:EndpointID schemeID="0192">${party.orgnr}</cbc:EndpointID>`)) &&
    ehf.xml.includes(`>NO${invoice.seller.orgnr}MVA<`) && ehf.xml.includes("Foretaksregisteret") &&
    ehf.xml.includes(`<cbc:ID>${invoice.invoice_number}</cbc:ID>`) &&
    !/PaymentMeans|PaymentMandate|PaymentID|FinancialAccount|IBAN|BIC|<!DOCTYPE|<!ENTITY/i.test(ehf.xml) &&
    !/\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/i.test(ehf.xml), "EHF_CONTENT");

  // 2. JSON includes the source digest, conversion checks and PDF bytes.
  const converted = await post(origin, "PDF", "/v1/convert/einvoice", {
    xml: ehf.xml,
    target_format: "pdfa3",
    include_epc_qr: false,
  });
  check(converted?.valid === true && converted.target_format === "pdfa3" &&
    converted.source_xml_sha256 === sourceHash && converted.round_trip_verified === true &&
    converted.totals_preserved === true && converted.source_grand_total === 125 &&
    converted.target_grand_total === 125 && converted.epc_qr_embedded === false &&
    converted.epc_qr_payload == null, "PDF_RESULT");
  check(typeof converted.pdf_base64 === "string" && converted.pdf_base64.length <= 2800000, "PDF_SIZE");
  const pdf = Buffer.from(converted.pdf_base64, "base64");
  check(pdf.length === converted.pdf_size_bytes && pdf.toString("base64") === converted.pdf_base64 &&
    pdf.subarray(0, 5).toString("latin1") === "%PDF-" &&
    pdf.subarray(-32).toString("latin1").trimEnd().endsWith("%%EOF"), "PDF_CONTENT");
  const pdfHash = sha256(pdf);
  check(converted.pdf_sha256 === pdfHash, "PDF_DIGEST");

  // 3. A successful HTTP response must still report the missing payment block.
  const emptyBatch = `<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03">
  <CstmrCdtTrfInitn>
    <GrpHdr><MsgId>EMPTY-DEMO</MsgId><CreDtTm>2026-01-12T00:00:00Z</CreDtTm><NbOfTxs>0</NbOfTxs></GrpHdr>
  </CstmrCdtTrfInitn>
</Document>`;
  const sepa = await post(origin, "SEPA", "/v1/validate/sepa-pain001", { xml: emptyBatch });
  check(sepa?.xml_sha256 === sha256(emptyBatch), "SEPA_DIGEST");
  check(sepa.valid === false && sepa.schema_version === "pain.001.001.03" &&
    sepa.summary?.payment_info_blocks === 0 && sepa.summary.actual_nb_of_txs === 0 &&
    sepa.summary.declared_nb_of_txs === 0 && sepa.bank_rejection_risk === "HIGH" &&
    Array.isArray(sepa.transfers_checked) && sepa.transfers_checked.length === 0 &&
    Array.isArray(sepa.summary.debtor_ibans) && sepa.summary.debtor_ibans.length === 0 &&
    Array.isArray(sepa.errors) && sepa.errors.some(reason => typeof reason === "string" &&
      reason.includes("<PmtInf>")), "SEPA_EXPECTED_REJECTION");

  console.log(JSON.stringify({
    ehf: { endpointsChecked: 2, sha256: sourceHash },
    pdf: { bytes: pdf.length, sha256: pdfHash, totalsPreserved: true, qr: false },
    sepa: { rejectedAsExpected: true, transfers: 0 },
  }));
}

try {
  await main();
} catch (error) {
  console.error(error instanceof DemoError ? error.message : "DEMO_FAILED");
  process.exitCode = 1;
}
