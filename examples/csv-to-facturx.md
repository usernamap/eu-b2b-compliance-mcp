# Preview two invoices from a CSV

[Download the CSV template](https://github.com/usernamap/eu-b2b-compliance-mcp/raw/refs/heads/main/examples/invoice-register.csv) · [View the file](invoice-register.csv) · [Open the converter](https://compliance.bltech.tech/tools/csv-to-facturx)

Use these fictional invoices to check how the converter reads your spreadsheet. Keep the sample out of your accounting records. Never send or pay sample invoices.

## Generate two PDFs without uploading a file

[Open the two-invoice preview](https://compliance.bltech.tech/tools/csv-to-facturx#two-invoices). Leave the example unchanged. Check that the net amounts are €125.50 and €74.50. Select **Go to generation**, then **Generate Batch (.zip)**. Generation uses two free calls. When both rows show `OK`, download the ZIP. Expect two PDFs with embedded XML and one `audit-manifest.csv`. Verify both SHA-256 checksums before inspecting the documents.

## Check a local CSV

1. Choose `invoice-register.csv` in the file picker, or paste its contents including the header into the text box.
2. Check for **2 invoices** and a **net total of 200.00 EUR**. The first row should show `DEMO-001` at 125.50 EUR and the second `DEMO-002` at 74.50 EUR. Both show 20% VAT.
3. Stop here to test the import alone. Your browser parses the CSV locally. Loading or pasting it exits demo mode, so empty seller fields are expected.

## Try XML generation with the built-in sample

Generation sends the seller, buyer and invoice details to the service in one request per attempted invoice. To try it without entering your own details, follow these steps.

1. Select **3-Invoice Sample (Free)**. This replaces the two rows with three different examples and supplies a demo seller.
2. Choose **Factur-X / ZUGFeRD UN/CEFACT CII XML**, then **Generate Batch (.zip)**.
3. After **DONE · 3/3 OK**, choose **Download All as .zip**. Expect three XML files and `audit-manifest.csv`.

A partial batch can also produce a ZIP. In the manifest, check each invoice number, filename, `OK` status and SHA-256 checksum. Check the recipient’s requirements separately.

## Adapt a spreadsheet

- Save as UTF-8 CSV and keep the header. Each row represents one invoice with a single item of quantity 1. Leave `buyer_vat` empty as shown for this exercise.
- Use semicolons between fields and double quotes around any field containing a semicolon. Enter the net amount in `amount_ht` with at most two decimal places. Write `20` for 20% in `vat_rate`.
- Use `EUR` and a valid `YYYY-MM-DD` date in every row. The date on the form applies only if you remove the entire `issue_date` column.
- Give each invoice a distinct number. For example, `A/1` and `A_1` produce the same filename and will block the import.

## Français

[Essayez les deux factures préremplies](https://compliance.bltech.tech/fr/convertir-csv-en-factur-x#two-invoices). Sélectionnez **Accéder à la génération** puis **Générer le lot (.zip)**. Les deux appels sont gratuits pour cet exemple. Vérifiez les deux PDF et leurs empreintes dans `audit-manifest.csv`.

Dans le [convertisseur](https://compliance.bltech.tech/fr/convertir-csv-en-factur-x), importez le CSV. L’aperçu local affiche **2 factures · Total HT 200.00 EUR**. Les champs de l’émetteur restent vides. **Exemple 3 factures (Gratuit)** remplace le CSV par trois factures fictives. La génération XML transmet leurs données au service. Ne les adressez à aucun client et ne les réglez pas.

## Deutsch

[Zwei Musterrechnungen öffnen](https://compliance.bltech.tech/de/csv-zu-xrechnung-zugferd#two-invoices). Wählen Sie **Zur Erstellung** und dann **Stapel erzeugen (.zip)**. Das Beispiel nutzt zwei kostenlose Aufrufe. Prüfen Sie die beiden PDFs und ihre Prüfsummen in `audit-manifest.csv`.

Öffnen Sie die CSV-Datei im [Konverter](https://compliance.bltech.tech/de/csv-zu-xrechnung-zugferd). Die lokale Vorschau zeigt **2 Rechnungen · Nettosumme 200.00 EUR**. Die Felder für den Aussteller bleiben leer. **3-Rechnungen Beispiel (Gratis)** ersetzt die CSV-Daten durch drei Musterrechnungen. Beim Erstellen der XML-Dateien werden die Daten an den Dienst übertragen. Bitte die Musterrechnungen weder versenden noch bezahlen.
