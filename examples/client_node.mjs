// Zero-dependency Node.js 20+ runnable example against https://compliance.bltech.tech
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = "https://compliance.bltech.tech";
const API_KEY = process.env.BLTECH_POLAR_KEY || "";
const dir = path.dirname(fileURLToPath(import.meta.url));

async function post(ep, body, contentType = "application/json") {
  const headers = { "Content-Type": contentType };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  const res = await fetch(`${BASE}${ep}`, { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

const camt = await post("/v1/parse/sepa-camt", readFileSync(path.join(dir, "sample-camt053-v08.xml"), "utf8"), "application/xml");
const es = await post("/v1/parse/einvoice", readFileSync(path.join(dir, "sample-facturae-322.xml"), "utf8"), "application/xml");
console.log("NODE LIVE OK:", { camt_reconciled: camt.all_balances_reconciled, camt_refs: camt.validated_payment_refs_matched, es_syntax: es.source_syntax, es_total: es.totals.grand_total });
