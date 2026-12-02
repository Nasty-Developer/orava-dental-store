# Bulk ingest from manufacturer PDF catalogues

Page-by-page scraping of manufacturer websites is the wrong tool for reaching 3,000
products. It yields roughly 20 rows per worker pass, and two of the largest brands
(waldent.com, purexa.in) answer with HTTP 429 before a pass completes. A manufacturer's
own downloadable catalogue carries the same facts, for a whole product family per page,
from a source we are allowed to cite.

## What the tool does

`tools/ingest-catalogue-pdf.mjs` reads a downloaded manufacturer catalogue PDF plus a
mapping file and emits rows in the exact 14-key shape used by
`staging/expansion/parts/tranche-2a.json`.

```
node tools/ingest-catalogue-pdf.mjs --list --pdf <file.pdf> --map <mapping.json>
node tools/ingest-catalogue-pdf.mjs        --pdf <file.pdf> --map <mapping.json> --out <rows.json>
```

Guarantees, enforced by the tool rather than by care:

- a row is emitted only when the product name and subtitle are found verbatim in the
  page's text layer, in the column the mapping names;
- every spec label and value is taken from the page text and asserted against it, so a
  row whose spec cannot be re-found in the page is refused;
- `sourceUrl` is the manufacturer's own catalogue URL from the mapping, never a retailer;
- `verificationNote` records the PDF URL and page number, so any row can be re-checked
  by opening that page;
- `price` is always `null` and `imagePermission` always `"none"`;
- slugs are unique against the live catalogue and against each other.

The mapping file is the only human judgement in the process: which page and column holds
which product, its brand, category and subcategory, and any name correction where the
PDF prints a name across two lines. Nothing else is typed by hand.

## Tool options added in tranche 4

- `--dump <page> --verbose --head <n>` prints the first *n* lines of each block on
  a page, which is how the mapping entries for a new catalogue are written without
  reading the whole PDF.
- a mapping entry may carry its own `specs: [{label, value}]` for specifications the
  catalogue prints outside a "Technical Data" table (a `Flavor : Orange` line, a Ref
  line). Every value is still asserted against the page's text layer, so a mapping
  cannot introduce a fact the page does not print.
- packaging is now cleaned before it reaches a row: the pack line is cut at the first
  non-packaging heading that shares its column ("Physical Properties", "ACTIVITY
  SPECTRUM", a size/taper table), trailing cut-off words are dropped, and the
  synthetic `Pack` spec is cut at a REF or comma boundary instead of mid-word. That
  is the fix for the GC defect described below.

## Catalogues ingested so far

| Catalogue | Mapping | Rows | Notes |
| --- | --- | --- | --- |
| Prevest DenPro e-catalogue 2024 | `staging/expansion/mappings/prevest-ecatalog-2024.json` | 57 | five committed batches, `prevest-batch-1..5.json` |
| GC America Product Catalog 2023 | not committed (lost with an interrupted run) | 101 | recovered from a local working tree, cleaned, committed as `tranche-3-gc-america.json` |
| Prevest DenPro 2024 e-catalogue, batches 6-8 | `staging/expansion/mappings/prevest-ecatalog-2024.json` | 45 | the same mapping, blocks that tranche 3 never reached |
| Prevest DenPro Catalogue 2026 | `staging/expansion/mappings/prevest-catalog-2026.json` | 19 | `prevest-2026-batch-1.json`; ViroGuard/ViroWipes/ViroShield/ViroZym/ViroPerox disinfection family and the Prevest C&B / Model / Burn Out / Surgical Guide / Denture 3D-printing resins, none of which the 2024 e-catalogue lists |
| Shofu Clinical Catalogue (Shofu Dental Asia-Pacific Pte Ltd, Singapore) | `staging/expansion/mappings/shofu-clinical-2019.json` | 60 | `shofu-batch-1..3.json`; 48-page catalogue downloaded from shofu.com.sg and matched to the working copy by sha256. 118 blocks inventoried, 64 products mapped, 2 dropped because they are already staged in `restorative-implant-perio-pedo.json`, 60 emitted. Covers glass-ionomer restoratives, Beautifil composites, adhesives and primers, resin and luting cements, tray/denture acrylics, abrasive kits, articulators and the EyeSpecial C-III camera. Four further products (Quick Resin O, Super Tray Cleaner, Articulating Paper, Tooth Color Wax) are mapped as batch 4 and can be emitted with `--batch 4` |

Measured throughput: 57 rows in one worker pass of about ten minutes, roughly 5.7 rows
per minute, against roughly 2 rows per minute for page scraping and without the
rate-limit failures.

## Known quality issue to fix in the next pass

The GC extraction mis-parsed the packaging column on 33 of 101 rows, producing fragments
such as `0.12 mL)` or `(5 mL) with a new silicone cover to enab`. Those fields were
blanked rather than published as wrong data, and one row whose name had collapsed into a
descriptive sentence was dropped. The next ingest run should tighten the packaging
extraction: require balanced parentheses and reject a value that begins with a bare
measurement. Names, categories and specs from both catalogues were unaffected.

## Running the next tranche

1. Download the manufacturer's own catalogue PDF and save it under `staging/expansion/`.
2. Create a mapping in `staging/expansion/mappings/` following
   `prevest-ecatalog-2024.json`: page, column, brand, category, subcategory, and the
   catalogue URL to cite as `sourceUrl`.
3. Run the tool with `--list` first to see what it can find on each page, then without
   `--list` and `--out staging/expansion/parts/<catalogue>-batch-N.json`.
4. Run `node tools/check-expansion.mjs` and require zero errors before committing.
5. Commit and push after every batch of about 20 rows. An interrupted run must never
   cost more than one batch; both earlier losses came from work that existed only in a
   worker's local clone.
6. Never publish: `APPROVED.json` is created only with the owner's explicit approval.

## Where this leaves the 3,000 target

365 staged rows plus 344 live ones is 709 of 3,000. At the measured rate a catalogue
PDF yields 50 to 150 rows per pass, so the remaining work is a matter of running the
tool across the next 20 to 40 manufacturer catalogues, not of scraping more pages.
