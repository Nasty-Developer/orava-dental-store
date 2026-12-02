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

## Feed path: a manufacturer's own /products.json (added 2026-12-02)

Hand-mapped PDFs yield 40-60 rows per pass, which cannot close a 2,291-row gap. A
manufacturer whose storefront runs on Shopify also publishes the same catalogue as
machine-readable JSON at `/products.json?limit=250&page=N`: title, handle,
`product_type`, tags, variant SKUs and the manufacturer's own `body_html`. That is a
Tier-1 source and it ingests a whole catalogue in one pass.

`tools/ingest-manufacturer-feed.mjs` reads a config plus that feed and emits rows in the
same 14-key shape. Rules it enforces itself:

- only the manufacturer's OWN products. A store that also retails other brands is only
  a retailer for those, so a product is owned only when its SKU carries one of the
  config's `ownSkuPrefixes` and no `excludeSkuPrefixes` / `excludeBrandTags` entry.
- `sourceUrl` is the manufacturer's own page for that exact product, built from the feed
  handle. Never a search result, never another domain.
- 3-8 label/value specs read verbatim from that product's `body_html`; a product that
  prints fewer than 3 is dropped, never padded.
- `packaging` only from a variant title that reads as a pack size, otherwise blank.
- `price` always null, `imagePermission` always `none`.
- a slug or name that already exists live or staged is skipped and reported.

Raw feed pages are cached under `staging/expansion/feeds/<site>/`. The large
`products-page-*.json` files are gitignored (re-fetch with `--refresh`); the `.meta.json`
sidecars, the config and `run-report.json` are committed, so the sha256 and byte count
each row's `verificationNote` cites stay in the repo.

### First feed run: Waldent

    node tools/ingest-manufacturer-feed.mjs \
      --config staging/expansion/feeds/waldent.config.json \
      --out staging/expansion/parts/waldent-feed-batch-1.json \
      --report staging/expansion/feeds/waldent/run-report.json

Feed: `https://www.waldent.com/products.json?limit=250&page=1..3`, three pages, HTTP 200,
612 products. 592 carry Waldent's own WALXX codes; 20 belong to other brands the store
retails (BALXX, CHIXX, CREXX, WOOXX, IRAXX, MYOXX) and were excluded. 402 rows were
emitted, so 190 owned products were skipped: 166 print fewer than 3 specs, 21 are near
duplicates of a row already staged or live, 3 duplicate an existing name.

Result: `staging/expansion/parts/waldent-feed-batch-1.json`, 402 rows, 402 distinct slugs
and names, 3-8 specs each, `price` null and `imagePermission` `none` on every row, every
`sourceUrl` on `www.waldent.com/products/<handle>`. Categories: handpieces 67,
instruments 56, oral-surgery 55, endodontics 37, equipment 36, restorative 28,
orthodontics 23, clinic-kits 21, implantology 20, imaging 16, periodontics 13,
infection-control 10, impression 9, prosthodontics 6, sterilization 4, preventive 1.
Validator after the write: proposed 767, clean 767, existing 344, 0 errors, 0 warnings.

Throughput: the whole run is about 0.2 s of extraction once the three feed pages are
cached, against roughly 5.7 rows per minute for a hand-mapped PDF. Spot check: 6 sampled
`sourceUrl`s re-fetched live, all HTTP 200 with the product name in the page.

### Running the next manufacturer's feed

1. Confirm the site is the manufacturer's own storefront and that `/products.json`
   answers 200 (a 403 or a bot challenge means it is not usable).
2. Write `staging/expansion/feeds/<site>.config.json`: brand, baseUrl, feedPath, pages,
   `ownSkuPrefixes` for the brand's own SKUs, `excludeSkuPrefixes` and `excludeBrandTags`
   for every brand the store merely retails, and a `categoryMap` onto the site's clinical
   areas.
3. Run the command above with that config and a new `--out` file.
4. Run `node tools/check-expansion.mjs`, require zero errors, then commit and push.
5. Never publish: `APPROVED.json` is created only with the owner's explicit approval.

## Where this leaves the 3,000 target

767 staged rows plus 344 live ones is 1,111 of 3,000. At the measured rate a catalogue
PDF yields 50 to 150 rows per pass, but the feed path is an order of magnitude faster: one
manufacturer feed produced 402 rows in a single pass, so the remaining 1,889 rows are a
matter of running the feed ingest across the next handful of manufacturer storefronts and
falling back to PDFs only where no feed exists.

## WooCommerce storefronts: feeds work, published specs do not (2026-12-02)

Four more manufacturer-owned storefronts were probed for a machine-readable feed and
all four answered the WooCommerce Store API (`/wp-json/wc/store/v1/products`), so
`tools/ingest-manufacturer-feed.mjs` now normalises that shape too (`feedShape:
"woocommerce"`, `feedQuery: "per_page={limit}&page={page}"`, `ownershipMode:
"single-brand-storefront"`, with the ownership evidence recorded in each config):

| Site | Brand | Products in feed | Rows emitted |
|---|---|---|---|
| prevestdenpro.com | Prevest DenPro | 127 | 1 |
| maarcdental.com | Maarc | 153 | 7 |
| vishaldentocare.com | Vishal Dentocare | 79 | 0 |
| purexa.in | Purexa | 92 | 1 |

Only 9 rows came out of 451 feed products, and the reason is worth recording: these
storefronts publish a two-sentence marketing paragraph, not a specification list. The
tool drops a product that cannot yield 3 verbatim specs rather than padding it, so the
yield collapses. The WooCommerce `attributes` array is not a substitute: it carries
variation options only (`Form: Clear/Light Veined/Pink`, `Packing: 100 ml/15 ml`), and
only 21 of the 451 products have any attribute at all. The lesson for the next run: a
feed is only a bulk source when the storefront also prints structured specifications
per product, which waldent.com does (402 rows from 592 products) and these four do not.
For spec-poor brands the printed catalogue PDF remains the better path.
