# Mamatita's backend foundation

1. Open the private central spreadsheet, Extensions > Apps Script.
2. Copy backend/Code.gs into the script editor and save.
3. In Project Settings > Script properties add DATABASE_ID with the spreadsheet ID (keep it out of public source).
4. Deploy > New deployment > Web app. Execute as the owner; public access is appropriate only for this read-only catalog implementation. Review the code before deploying. If public access is unavailable, do not change spreadsheet sharing.
5. Open the deployment URL with ?action=health and confirm ok:true and writesEnabled:false. Then check ?action=catalog. No private rows should appear.
6. Never publish credentials or grant public spreadsheet access. Keep writes disabled until authenticated staff roles, idempotent transaction processing, stock conflict handling, audit trails and offline recovery are implemented and verified.

The GitHub Pages frontend is not yet connected. No live sales are supported by this foundation.
