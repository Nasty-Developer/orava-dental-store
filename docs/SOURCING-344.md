# Sourcing repair — the original 344 rows

Running log of the provenance repair of the 344 pre-existing catalogue rows in
`src/data/catalogue/*.ts`. The job is being done one brand at a time; this
document is appended to as each brand slice lands.

What "repaired" means here, on every row:

- `source` — the exact manufacturer product URL (never a retailer or
  marketplace, never a guessed or constructed URL).
- `verification.method` — how the URL was established and checked.
- `verification.checkedOn` — the date the page was opened.
- `verification.note` — HTTP status, the page title actually returned, the
  manufacturer SKU, and stock state where the page shows one.

Prices were not touched anywhere in this work, and no row was deleted, merged or
renamed.

## Progress by brand

| Brand slice | Rows in slice | Verified | Flagged | Status |
|---|---|---|---|---|
| Waldent (`Waldent`, `Waldent Disposable`, `Waldent Ortho`, `Waldent Spare Parts`) | 38 | 34 | 4 | done 2026-11-24 |
| all other brands | 306 | 0 | 0 | not started |

Catalogue total is unchanged at 344 rows. Waldent is the first completed slice;
the remaining 306 rows are still without provenance and are tracked here as
"not started", not as verified.

> This first table is the state after the Waldent slice and is kept as a snapshot.
> The current counts are in "Batch 4 — 2026-12-06" at the end of this file:
> 87 verified, 27 flagged, 230 not started.

## Waldent slice — 2026-11-24

Scope: every row in `src/data/catalogue/*.ts` whose brand begins with
"Waldent" — 33 rows under the brand `Waldent` plus 5 sub-brand rows
(`Waldent Disposable` 1, `Waldent Spare Parts` 3, `Waldent Ortho` 1).

Starting points: `docs/sourcing/waldent.json` (27 matched URLs, 6 unmatched),
`waldent-disposable.json`, `waldent-ortho.json` and
`waldent-spare-parts.json` (no matches), and `docs/sourcing/pending/waldent.json`
for the 27 staged photographs.

Method: every one of the 27 recorded URLs was re-opened live and its
`og:title`, manufacturer SKU and stock state compared with the row. The 11 rows
with no recorded URL were resolved against Waldent's own product sitemap
(613 product URLs) and its Shopify search-suggest endpoint, then each candidate
page was opened and its title compared before being recorded.

Result: **34 of 38 verified**, 4 flagged. Of the 33 rows under the brand
`Waldent` itself, 29 are verified and 4 are flagged.

### Verified rows (34)

| # | Row | Brand | Manufacturer URL | Checked |
|---|-----|-------|------------------|---------|
| 1 | `waldent-new-dental-clinic-setup-kit` | Waldent | https://www.waldent.com/products/waldent-new-clinical-setup-kit | 2026-11-24 |
| 2 | `waldent-rubber-dam-clamps-kit-titanium-black-set-of-11-k16-4` | Waldent | https://www.waldent.com/products/waldent-titaniumblack | 2026-11-24 |
| 3 | `waldent-pedo-rubber-dam-frame-small-16-139` | Waldent | https://www.waldent.com/products/waldent-pedo-rubber-dam-frame-small-16-139 | 2026-11-24 |
| 4 | `waldent-nitrile-examination-gloves-black-pack-of-80` | Waldent Disposable | https://www.waldent.com/products/waldent-blackgloves1 | 2026-11-24 |
| 5 | `waldent-blz-intravue-900-ai-intraoral-scanner-tip-adult` | Waldent | https://www.waldent.com/products/waldent-blz-intravue-900-ai-intraoral-scanner-tip-adult | 2026-11-24 |
| 6 | `waldent-gutta-percha-obturator-bars-pack-of-50` | Waldent | https://www.waldent.com/products/waldent-gutta-percha-obturator-bars-pack-of-50 | 2026-11-24 |
| 7 | `waldent-flexiwave-reciprocating-files-25mm` | Waldent | https://www.waldent.com/products/waldent-flexiwave-reciprocating-files-25mm | 2026-11-24 |
| 8 | `waldent-flexiwave-reciprocating-files-21mm` | Waldent | https://www.waldent.com/products/waldent-flexiwave-reciprocating-files-21mm | 2026-11-24 |
| 9 | `waldent-ultrawave-maxpiezo-4-led-ultrasonic-scaler` | Waldent | https://www.waldent.com/products/waldent-ultrawave-maxpiezo-4-led-ultrasonic-scaler | 2026-11-24 |
| 10 | `waldent-max-piezo-2-ultrasonic-scaler` | Waldent | https://www.waldent.com/products/waldent-max-piezo-2-ultrasonic-scaler-5-scaler-tips-free | 2026-11-24 |
| 11 | `waldent-oil-free-dental-compressor-head-1-1hp` | Waldent | https://www.waldent.com/products/waldent-oil-free-dental-compressor-head-1-1hp | 2026-11-24 |
| 12 | `waldent-chair-light-for-eezee-portable-dental-chair` | Waldent Spare Parts | https://www.waldent.com/products/waldent-chair-light-for-eezee-portable-dental-chair | 2026-11-24 |
| 13 | `waldent-internal-water-spray-straight-handpiece-w-156` | Waldent | https://www.waldent.com/products/waldent-internal-water-spray-straight-handpiece-w-156 | 2026-11-24 |
| 14 | `waldent-internal-water-spray-contra-angle-handpiece-w-155` | Waldent | https://www.waldent.com/products/waldent-internal-water-spray-contra-angle-handpiece-w-155 | 2026-11-24 |
| 15 | `waldent-intraoral-camera-usb-model-for-laptop` | Waldent | https://www.waldent.com/products/waldent-intraoralcamera | 2026-11-24 |
| 16 | `waldent-intra-oral-camera-with-screen-ergo-10-mp` | Waldent | https://www.waldent.com/products/waldent-iocamerawithmonitor-ergo | 2026-11-24 |
| 17 | `waldent-intraoral-camera-monitor-clamp` | Waldent Spare Parts | https://www.waldent.com/products/waldent-camclamp1 | 2026-11-24 |
| 18 | `waldent-cord-for-intraoral-camera-smart-cam-with-pms` | Waldent Spare Parts | https://www.waldent.com/products/waldent-cord-for-intraoral-camera-smart-cam-with-pms | 2026-11-24 |
| 19 | `waldent-dental-x-ray-film-e-speed-pack-of-100` | Waldent | https://www.waldent.com/products/waldent-dental-x-ray-film-iopa-pack-of-100 | 2026-11-24 |
| 20 | `waldent-tooth-extraction-forcep-kit-set-of-12-anatomic-ultra-k1` | Waldent | https://www.waldent.com/products/waldent-tooth-extraction-forcep-kit-set-of-12-anatomic-ultra-k1-11 | 2026-11-24 |
| 21 | `waldent-composite-anterior-instrument-kit-blue-set-of-5-k14-5` | Waldent | https://www.waldent.com/products/waldent-composite-anterior-instrument-kit-blue-set-of-5-k14-5 | 2026-11-24 |
| 22 | `waldent-p-k-thomas-wax-carvers-set-of-5-k15-8` | Waldent | https://www.waldent.com/products/waldent-p-k-thomas-wax-carvers-set-of-5-k15-8 | 2026-11-24 |
| 23 | `waldent-oral-surgical-impaction-kit-set-of-21-k9-2` | Waldent | https://www.waldent.com/products/walse21 | 2026-11-24 |
| 24 | `waldent-hemostatic-liquid` | Waldent | https://www.waldent.com/products/waldent-hemostatic-liquid | 2026-11-24 |
| 25 | `waldent-orthodontic-tweed-loop-forming-pliers-10-107` | Waldent | https://www.waldent.com/products/waldent-orthodontic-tweed | 2026-11-24 |
| 26 | `waldent-ortho-self-ligating-brackets-mbt-0-022-hk-3-4-5` | Waldent Ortho | https://www.waldent.com/products/waldent-ortho-self-ligating-brackets-mbt-0-022-hk-3-4-5 | 2026-11-24 |
| 27 | `waldent-pedodontic-extraction-forceps-kit-premium-set-of-7-k1-9` | Waldent | https://www.waldent.com/products/waldent-pedodontic-extraction-forceps-kit-premium-set-of-7-k1-9 | 2026-11-24 |
| 28 | `waldent-caries-detector` | Waldent | https://www.waldent.com/products/waldent-caries-detector | 2026-11-24 |
| 29 | `waldent-fissureseal-pit-and-fissure-sealant-lc` | Waldent | https://www.waldent.com/products/waldent-fissureseal | 2026-11-24 |
| 30 | `waldent-crown-and-bridge-tooth-preparation-diamond-bur-kit-set` | Waldent | https://www.waldent.com/products/waldent-crown-bridge-tooth-preparation-diamond-bur-kit-set-of-14 | 2026-11-24 |
| 31 | `waldent-nanofill-zirconium-composite-kit` | Waldent | https://www.waldent.com/products/waldent-nanofill-zirconium-composite-kit | 2026-11-24 |
| 32 | `waldent-implant-holding-tweezer-19-173` | Waldent | https://www.waldent.com/products/waldent-implant-holding-tweezers-19-173 | 2026-11-24 |
| 33 | `waldent-bestetch` | Waldent | https://www.waldent.com/products/waldent-bestetch | 2026-11-24 |
| 34 | `waldent-schuster-class-b-autoclave-23l` | Waldent | https://www.waldent.com/products/waldent-schuster-class-b-autoclave-23l | 2026-11-24 |

### Flagged rows (4)

| # | Row | Brand | Reason |
|---|-----|-------|--------|
| 1 | `waldent-surgical-saw-handpiece-reciprocating-up-and-down` | Waldent | no waldent.com page for a reciprocating surgical saw handpiece (model DGZ-R). The only Waldent surgical handpiece on the manufacturer site is the implant surgical 20-degree handpiece, a different instrument, and a site search for 'saw handpiece' returns no saw. Source left blank rather than guessed. |
| 2 | `waldent-crown-and-bridge-holding-forceps-with-rings-curved-21` | Waldent | no waldent.com page for Crown & Bridge Holding Forceps with rings (21/105). The manufacturer sitemap and site search return only the Temporary Crown Removing Pliers (21/104), a different instrument. Source left blank rather than guessed. |
| 3 | `waldent-schuster-class-b-autoclave-23l-with-sterilization-reels` | Waldent | this row is a retailer-assembled bundle (autoclave + reels/pouches sealing machine + BST-007 distiller). Waldent sells the autoclave alone and a different combo (with Foseal sealing machine and Aqua distiller), so no manufacturer page documents this exact bundle. Source left blank rather than guessed. |
| 4 | `sun-b-class-autoclave-with-printer-waldent-water-distiller-bst` | Waldent | retailer-assembled combo of a Sun B-class autoclave with printer and a Waldent BST-007 distiller. Waldent's own page covers only the distiller, not the combined bundle, so no single manufacturer page documents this item. Source left blank rather than guessed. |

## Notes on the verified rows

- All 34 URLs are on `www.waldent.com`, the manufacturer's own store. No
  retailer or marketplace URL is used anywhere.
- All 34 returned HTTP 200 when opened on 2026-11-24.
- 3 of the 34 pages currently show the product as out of stock
  (`OutOfStock`): Pedo Rubber Dam Frame - Small (16/139), Composite Anterior
  Instrument Kit - Blue - Set of 5 (K14/5), and Pedodontic Extraction Forceps
  Kit - Premium (set of 7) K1/9. The other 31 are `InStock`. The page and its
  title still resolve, so the provenance stands; the stock state is recorded in
  each row's `verification.note` and was not turned into a stock claim on the
  storefront.
- `waldent-dental-x-ray-film-e-speed-pack-of-100` is recorded against
  `https://www.waldent.com/products/waldent-dental-x-ray-film-iopa-pack-of-100`.
  The page's own title is "Waldent Dental X-Ray Film IOPA (Pack Of 100)" but the
  page copy and the E-Speed variant describe E-speed film, so this is the same
  product under Waldent's naming rather than a different item.
- `waldent-new-dental-clinic-setup-kit` is recorded against
  `https://www.waldent.com/products/waldent-new-clinical-setup-kit`
  ("Waldent New Clinical Setup Kit") — Waldent's own name for the kit.

## Notes on the flagged rows

These 4 rows carry `verification.method: "unverified - no manufacturer page
found"` and no `source`. They are flagged rather than given a guessed URL.

1. **Surgical Saw Handpiece - Reciprocating (DGZ-R)** — Waldent publishes no
   reciprocating surgical saw handpiece. The only surgical handpiece on
   `waldent.com` is the implant surgical 20° handpiece, a different instrument,
   and a site search for "saw handpiece" returns no saw. Model code DGZ-R
   appears nowhere on the site.
2. **Crown & Bridge Holding Forceps With Rings - Curved (21/105)** — the
   manufacturer sitemap and site search return only the Temporary Crown
   Removing Pliers (21/104). 21/105 is not on the site.
3. **Schuster Class B Autoclave 23L With Sterilization Reels & Pouches Sealing
   Machine and Water Distiller BST-007 Combo** — a retailer-assembled bundle.
   Waldent sells the autoclave alone and a *different* combo (Foseal sealing
   machine + Aqua distiller), so no manufacturer page documents this exact
   bundle.
4. **Sun B-Class Autoclave with Printer + Waldent Water Distiller BST-007
   Combo** — also a retailer-assembled combo. Waldent's own page covers only
   the BST-007 distiller, not the combined item.

For 1 and 2 the catalogue row may describe an item Waldent no longer lists; for
3 and 4 the row is a bundle rather than a manufacturer product. Both cases need
a decision from the owner (drop the row, or keep it flagged as
retailer-sourced), which is why they are flagged rather than removed.

## Batch 2 progress (2026-11-25)

Commit `437ac1a`. The batch-2 worker timed out mid-run; its edits were salvaged from its
local clone, audited and pushed by the coordinator.

> Historical snapshot (2026-11-25, after the GDC batch). Current counts are in the
> per-brand table further down: 75 verified, 15 flagged, 254 not started.

| Brand | Rows | Verified | Flagged | Not started |
| --- | --- | --- | --- | --- |
| Waldent family | 38 | 34 | 4 | 0 |
| GDC | 21 | 19 | 2 | 0 |
| Ammdent | 7 | 0 | 0 | 7 |
| All other brands | 278 | 0 | 0 | 278 |
| **Total** | **344** | **53** | **6** | **285** |

Every one of the 19 GDC source URLs was re-fetched by the coordinator on 2026-11-25:
19 of 19 returned HTTP 200 and every page title matched its row. The two flagged GDC rows
are the clinic package configurations GDC does not document: the OPP package is supplied
with a trolley bag, so the without-trolley variant has no manufacturer page, and the
premium package's own trolley configuration is the only one listed.

Remaining: 285 rows still not started, 39 of them the rest of the original batch-2 scope
(now stage10), starting with Ammdent's 7.

## Batch 3 progress (2026-11-25)

Ammdent's 7 rows are done, written directly by the coordinator because three worker
attempts at this task stopped mid-run.

| Brand | Rows | Verified | Flagged | Not started |
| --- | --- | --- | --- | --- |
| Waldent family | 38 | 34 | 4 | 0 |
| GDC | 21 | 19 | 2 | 0 |
| Ammdent | 7 | 6 | 1 | 0 |
| Woodpecker | 10 | 3 | 7 | 0 |
| All other brands | 268 | 0 | 0 | 268 |
| **Total** | **344** | **62** | **14** | **268** |

Verified against ammdent.com, each page opened on 2026-11-25 at HTTP 200 with the
product name in the page title: Biocanal, Canalarge, LC Cal Excel, D-Sense, FluroSolve,
and Nano Fill (cited on the syringe-pack page, since AMMDENT prints no "refill" SKU;
the kit page is a separate presentation).

Flagged: Sterigem Hand Rub 500ml. The manufacturer's whole sitemap (95 URLs) has no
hand-rub, sanitizer or Sterigem page, and site search returns nothing, so no source is
recorded rather than a guessed one.


## Woodpecker slice (2026-11-25)

3 of 10 verified against the manufacturer, 7 flagged.

Verified on glwoodpecker.com (Guilin Woodpecker), each page opened in a real browser
and read: Endo Pace (`#/pcdetails?e=390`), E-COM (`#/pcdetails?e=336`),
Ai Ray (`#/pcdetails?e=380`). The site is a client-rendered single-page app, so a
plain HTTP fetch returns only the app shell; the product body and specification table
render in the browser. Each note records the specs seen on the page.

Flagged, no source invented: Star Pen, U-600 LED, UDS-J, RTA D1, RTA Endo Space,
Surgic Smart, Ultra Surgery X. glwoodpecker.com publishes no sitemap (404), no
server-side product URLs, and its JSON API rejected every documented route tried, so
the page for each of these exact models could not be located and confirmed. They stay
not started rather than guessed.

## Jull-Dent slice (2026-12-06)

All 6 live Jull-Dent rows are now verified against the manufacturer's own site,
`julldent.com` (Jullundur Surgical Works, the Jull-Dent brand). None flagged.

| Brand | Rows | Verified | Flagged | Not started |
| --- | --- | --- | --- | --- |
| Waldent family | 38 | 34 | 4 | 0 |
| GDC | 21 | 19 | 2 | 0 |
| Ammdent | 7 | 6 | 1 | 0 |
| Woodpecker | 10 | 3 | 7 | 0 |
| Jull-Dent | 6 | 6 | 0 | 0 |
| Oracraft | 8 | 7 | 1 | 0 |
| All other brands | 254 | 0 | 0 | 254 |
| **Total** | **344** | **75** | **15** | **254** |

Rows and pages, each opened on 2026-12-06 at HTTP 200 with the model code in the
page title:

| Row | Manufacturer URL |
| --- | --- |
| `julldent-double-ended-palatal-anesthesia-tool-pat` (231) | https://www.julldent.com/product/julldent-231-palatal-anesthesia-tool-pat/ |
| `julldent-micro-trephine-drill-jull-dent-114` (114) | https://www.julldent.com/product/julldent-114-micro-trephine-drills/ |
| `julldent-long-diamond-drill-for-quad-zygoma` (175) | https://www.julldent.com/product/julldent-175-long-diamond-drill-for-quad-zygoma/ |
| `julldent-bone-profile-drill-6mm-pack-of-1` (016) | https://www.julldent.com/product/julldent-016-profile-drill-6mm/ |
| `julldent-sonic-pneumatic-elevator-kit-204` (204) | https://www.julldent.com/product/julldent-204-sonic-pneumatic-elevator-kit/ |
| `julldent-root-extractor-handle-2-0-4x-strength-jull-dent-185` (185) | https://www.julldent.com/product/julldent-185-root-extractor-handle-and-manual-knob-2-0-4x-strength-of-tip/ |

How the rows were found, because it changes the method for the remaining brands:
the first four were located from julldent.com's product sitemap and pushed on
2026-12-06 after the stage12 worker timed out with them uncommitted. The last two had
been flagged on 2026-12-05 on the strength of the sitemap alone, which lists 201
product URLs and omits both pages. The site's own search endpoint
(`https://www.julldent.com/?s=<model>`) does index them, and both pages were then
opened and read: 204 confirms the pen-shaped handle, 1.2 mm wedging depth and
0.3 MPa minimum pressure; 185 confirms the 2.0 handle with 4x strength of tip,
stainless-steel tip and aluminium handle (the row's 20 g weight is not printed on
the page, which the row's note now records).

Lesson for the remaining 262 rows: a sitemap is not proof of absence. Before
flagging a brand as "no manufacturer page found", query the manufacturer's on-site
search as well, as stage11 did for Woodpecker's client-rendered SPA.

## Oracraft slice — 2026-12-06

Scope: the 8 live rows under the brand `Oracraft`. Source of record:
`oradentalinstrument.com`, Oracraft Instrument Export Company, 1112 Committee Bazar,
Hoshiarpur 146001, Punjab — the manufacturer's own storefront.

One methodological note that matters for the rest of the catalogue: this site sits
behind a Cloudflare bot check. `curl` from the sandbox gets HTTP 403 on every path
(including `/wp-sitemap.xml`), and a browser user agent does not change that. The
pages were therefore read in a real browser session, where the challenge clears and
the site's own WooCommerce product search (`/?s=<code>&post_type=product`) resolves
each SKU. That search endpoint is what located the pages; none of the URLs were
constructed by hand.

Result: **7 of 8 verified, 1 flagged.**

| Row | Manufacturer URL |
| --- | --- |
| `oracraft-offer-package-standard-with-trolly-bag-ops` | https://oradentalinstrument.com/product/oracraft-offer-package-std-ops/ |
| `oracraft-offer-package-premium-with-trolly-bag-opp` | https://oradentalinstrument.com/product/oracraft-offer-package-premium-opp/ |
| `oracraft-plain-mouth-mirror-tops-set-of-12-mmtp5` | https://oradentalinstrument.com/product/oracraft-plain-mirror-mmtp5/ |
| `oracraft-mixing-flexible-spatula-ps6` | https://oradentalinstrument.com/product/oracraft-wax-spatula-flexibleps6/ |
| `oracraft-stainless-steel-double-ended-cement-spatula-3-cs4` | https://oradentalinstrument.com/product/oracraft-cement-spatulacs4/ |
| `oracraft-tofflemire-matrix-retainer-mrtu` | https://oradentalinstrument.com/product/oracraft-matrix-retainer-tofflemire-mrtu/ |
| `oracraft-dental-syringe-non-aspirating` | https://oradentalinstrument.com/product/dental-syringe-non-aspiratingsyr1-8/ |

Each page was opened and read on 2026-12-06; the SKU appears in the page title and
the description text was compared with the row. Both offer packages print their full
kit contents (OPS: CRS, PMT, SISP10, EFSP12, RESP9, FIS12, Trolley Bag. OPP: CRP,
PMT, SISP10, EFPP12, REPP9, EFPPP7, CIGS6, ITRLDPP8, Trolley Bag). Two rows carry a
small naming difference, recorded rather than smoothed over: the manufacturer lists
PS6 as a *wax* spatula that it describes as used for elastomer, and the site lists
the non-aspirating syringe as two separate SKUs (SYR1.8 and SYR2.2) where the row is
one product with both sizes. No stock state is printed on any of these pages.

Flagged (1): `oracraft-membrane-placement-pmpis` — the manufacturer's own search
returns nothing for PMPIS, "membrane" or "placement" as a product, and the whole
IMPLANTOLOGY category (47 products over two pages, subcategories Bone Injectors and
Bone Collectors, Bone Scrapper & Bone Mill, Calipers, Drills, Endo Guns for
Retrograds, Osteotomes Bone Chisel & Mallets, Osteotomes Concave, Osteotomes Convex,
Sinus Lift Instruments) contains no membrane placement instrument. Method recorded as
"unverified - no manufacturer page found", source left blank.

Checks: zero price lines changed, zero deletions, `npx tsc --noEmit` clean,
`node tools/check-expansion.mjs` unchanged (the published catalogue rows are not part
of the staging proposal).

## Batch 4 — 2026-12-06 (Maarc, Vishal Dentocare, Labodent, Samit Products)

Scope: the next live rows in brand-count order after the closed slices — Labodent (7),
Vishal Dentocare (6), Maarc (6) and Samit Products (5). The three brands that follow
Oracraft add up to 19, so Samit Products' 5 rows were taken as well (24 rows in total)
rather than splitting one brand across two batches.

Result: **12 verified, 12 flagged, 0 not started in these four brands.**

### Current state (authoritative, after batch 4)

| Brand slice | Rows | Verified | Flagged | Not started |
| --- | --- | --- | --- | --- |
| Waldent family | 38 | 34 | 4 | 0 |
| GDC | 21 | 19 | 2 | 0 |
| Woodpecker | 10 | 3 | 7 | 0 |
| Oracraft | 8 | 7 | 1 | 0 |
| Ammdent | 7 | 6 | 1 | 0 |
| Labodent | 7 | 0 | 7 | 0 |
| Jull-Dent | 6 | 6 | 0 | 0 |
| Maarc | 6 | 6 | 0 | 0 |
| Vishal Dentocare | 6 | 6 | 0 | 0 |
| Samit Products | 5 | 0 | 5 | 0 |
| All other brands | 230 | 0 | 0 | 230 |
| **Total** | **344** | **87** | **27** | **230** |

The tables in the earlier sections of this file are snapshots taken at the time of
that batch; this one is the current count. Counts were recomputed from
`src/data/catalogue/*.ts` after the batch: 87 rows carry a `source` plus a
`verification` block, 27 carry `verification.method: "unverified - no manufacturer
page found"` with no `source`, and 230 have neither.

### Maarc — 6 of 6 verified

Source of record: `maarcdental.com`, Maarc Dental (Shiva Products, 214 Bluebell
Industrial Estate, Vasai East, Palghar). Every row was located in the manufacturer's
own `product-sitemap.xml` (154 URLs) and the page was then opened and read.

| Row | Manufacturer URL |
| --- | --- |
| `maarc-applicator-tips-pack-of-10-9601-010` (9601/010) | https://maarcdental.com/product/applicator-tips/ |
| `maarc-twin-kleen-18-root-canal-irrigant-3032-250` (3032/250) | https://maarcdental.com/product/twin-kleen-18-250ml/ |
| `maarc-bite-wafers-bite-registration-wax-2210-010` (2210/010) | https://maarcdental.com/product/bite-wafers/ |
| `maarc-bite-rims-bite-registration-wax-2214-010` (2214/010) | https://maarcdental.com/product/bite-rims/ |
| `maarc-casting-wax-sheets-2206-200` (2206/200) | https://maarcdental.com/product/casting-wax/ |
| `maarc-pro-paste-prophylaxis-paste-9002-090` (9002/090) | https://maarcdental.com/product/pro-paste-prophylaxis-paste/ |

All six returned HTTP 200 on 2026-12-06 and every SKU matched the row exactly. One
property of this site matters for the next batch: the product page body prints only
the product name and breadcrumb — no description and no SKU — while the SKU and the
description are served in the manufacturer's own product record for that same page
(`/wp-json/wc/store/v1/products?slug=<slug>`). Both were read, so each note records
the page title actually returned plus the SKU from the manufacturer's own record for
that URL. Naming differences recorded rather than smoothed over: the manufacturer
titles 2206/200 "Casting Wax" where the row says "Casting Wax Sheets"; 2214/010 is
"Bite Rims" with no "Bite Registration Wax" suffix and its manufacturer record shows a
price of 0.00 INR (no price set) — recorded as seen, and the row's price was not
touched; 2210/010 is "Bite Wafers" described as an impression wax, not "Bite
Registration Wax".

### Vishal Dentocare — 6 of 6 verified

Source of record: `vishaldentocare.com`, the manufacturer's own storefront (80 product
URLs in `product-sitemap.xml`). All six returned HTTP 200 on 2026-12-06.

| Row | Manufacturer URL |
| --- | --- |
| `vishal-dentocare-arti-prick-cartridges` | https://vishaldentocare.com/product/inj-arti-prick-cartridges-articaine-hcl-4-and-adrenaline-1-100000-local-anesthetic-cartridges-2/ |
| `vishal-dentocare-gel-topical-anaesthetic` | https://vishaldentocare.com/product/vishal-care-gel-benzocaine-topical-anesthetic-gel/ |
| `vishal-dentocare-cmcp` | https://vishaldentocare.com/product/cmcp-para-chlorophenol-camphor-safeguard-dentine-post-cavity-prep-2/ |
| `vishal-dentocare-quick-seal-root-canal-sealer-with-dexamethasone` | https://vishaldentocare.com/product/quick-seal-root-canal-sealer-with-dexamethasone/ |
| `vishal-dentocare-v-carie-solve` | https://vishaldentocare.com/product/v%E2%80%90-carie%E2%80%90-solve-chemo-mechanical-removal-of-dental-caries/ |
| `vishal-dentocare-peripack` | https://vishaldentocare.com/product/peripack-periodontal-pack/ |

This site prints **no SKU anywhere** — not in the page title, not in the body, not in
the store API record — so each row is matched on the product name in the page title,
and the notes say so instead of implying a SKU match. Naming differences recorded:
the manufacturer's anaesthetic gel is "Vishal Care Gel – Benzocaine Topical Anesthetic
Gel" (the row's "2-5%" concentration is not printed on the page and is not
re-asserted); the cartridges are "Inj. Arti Prick Cartridges – Articaine HCL 4% and
Adrenaline 1:1,00,000" with no pack size printed; V‐CARIE‐SOLVE is filed by the
manufacturer under *Oral hygiene* while the row sits in pedodontics, and its slug uses
U+2010 hyphens, so the URL must be requested percent-encoded (the sitemap lists it with
literal hyphens and both resolve to the same page).

### Labodent — 7 flagged

No manufacturer page exists to cite. `labodent.com` is a parked GoDaddy lander (HTTP
200 serving only a script redirect to `/lander`, which answers HTTP 307) with no
catalogue, product page or sitemap; `labodent.in` answers HTTP 200 but is a GoDaddy
website-builder placeholder titled "labodent.in" with no products; the domain has no
indexed pages; and no downloadable Labodent catalogue PDF could be found. The brand is
visible only on retailer and marketplace listings, which may not be the source of
record. All 7 rows carry `method: "unverified - no manufacturer page found"`, no
`source`, and a note naming the checks and the model code that could not be located
(DMLS CoCr powder 15-53µm 5 kg, ALN Nexy-type burs, DLC Roland-type burs, SD-210/8GL
compressor, BT-M4H37LN micromotor, ST-C A1 zirconia discs, Glaze Paste 15 g).

### Samit Products — 5 flagged

No manufacturer website exists at all: `samitproducts.com`, `samitproducts.in`,
`samitdental.com`, `samitdental.in`, `samit.co.in`, `samitdentalproducts.com` and
`samit.co` do not resolve, and `samit.in` belongs to an unrelated geoscience company.
The firm (E-64, Flatted Factory Complex, Jhandewalan, New Delhi 110055) appears only
in trade directories and on retailer and marketplace listings, which cannot be the
source of record, and no Samit catalogue PDF was found. All 5 rows are flagged with
the reason recorded and no source.

### What this batch changes for the next one

- A brand with **no web presence at all** is a different failure from a brand behind a
  bot check or a thin page. Labodent and Samit Products cannot be verified by any
  amount of searching; they need an owner decision (drop, or keep flagged), not another
  worker run. Together they are 12 of the 27 flagged rows.
- `maarcdental.com` is a clean WooCommerce source and worth reusing: the product
  sitemap lists every URL and the store API carries the SKU that the page body omits.
- `vishaldentocare.com` publishes no SKUs, so for that brand a name-in-title match is
  the strongest evidence available; the notes say so rather than implying more.

Checks: zero price lines changed (`git diff` for added `price:` lines = 0), zero
deletions, `npx tsc --noEmit` clean before each of the four pushes, and each commit
confirmed on the remote with `git ls-remote origin refs/heads/main`:
`a46e8b4` (Maarc), `0a09f1a` (Vishal Dentocare), `ff185b5` (Labodent), `ca8dedc`
(Samit Products). This document update is the commit immediately after `ca8dedc`.

## Batch 5 — 2026-12-07 (Cotisen, Prime Dental Products, Xcem)

Scope: the next three live brands by product count after batch 4 — Cotisen (5),
Prime Dental Products (5) and Xcem (5). 15 rows in total, each manufacturer page
re-opened on 2026-12-07 rather than trusting an earlier run's notes.

### Cotisen — 5 of 5 verified

Source of record: `www.promiseedental.com`, Huanghua Promisee Dental Co., Ltd.
(Kangtian Road, Longchuang Industrial Park, Huanghua City, Hebei, P.R. China). The
company text on every product page states "Since established in 2008 … In 2011, the
independent brand 'Cotisen' was established", so the Promisee page is the manufacturer
page for a Cotisen row. Its `sitemap.xml` lists 614 URLs and was the index used: the
on-site search `/results.html?searchCname=<term>` returns HTTP 200 but renders its
results client-side, with no product links in the server HTML, so it cannot locate a
page.

| Row | Item code | Manufacturer URL |
| --- | --- | --- |
| `cotisen-micro-applicators-ultra-fine-black-pack-of-1` | MA01K | https://www.promiseedental.com/micro_applicator/micro_applicator_ultrathin_.html |
| `cotisen-cotton-roll-clip-pack-of-5` | CDM | https://www.promiseedental.com/cotton_roll_dispenser/cotton_roll_clip.html |
| `cotisen-alginate-mixing-spatula-plastic-pk-of-1` | SP01/SP02/SP03 | https://www.promiseedental.com/mixing_bowl/spatulal.html |
| `cotisen-x-ray-film-holder` | XH01 | https://www.promiseedental.com/others/x-ray_film_holder.html |
| `cotisen-disposable-plastic-instrument-trays-pack-of-100` | DPT01 | https://www.promiseedental.com/medical_plastic_trays/disposable_plastic_tray.html |

All five returned HTTP 200 on 2026-12-07 and every item code matched the row. Five
differences between the live row and the manufacturer page were recorded in the
verification note and **the rows were left unchanged**:

- MA01K: the row is packaged "Pack of 1"; the manufacturer packs 100 pcs/bag,
  4 bags/box, 32 boxes/ctn. The row's spec "Length: Usually around 15-20 cm" also
  contradicts the page's 50x112mm.
- CDM: no contradiction; the page additionally states the clip is PP material, which
  the row does not print.
- SP01/02/03: the row's colour is "Multicolour" where the manufacturer names three
  colours (pink, blue, white) across the three items; the row's "Autoclave: Upto 121C"
  is not printed on the page (and is not contradicted).
- XH01: the page states **PA material**; the row says **ABS**. The row's "25 gm"
  weight is not printed (the page gives 16KGS per carton).
- DPT01: the row is packaged "Pack of 100"; the manufacturer prints **400 pcs/ctn** and
  no 100-piece pack at all. The row's colour "White" is one of six colours listed, and
  the row's own spec block files the item under "Endodontics" where the manufacturer
  files it under Medical Plastic Trays.

State after this batch: **92 verified, 27 flagged, 225 not started.**

### Prime Dental Products — 5 of 5 verified

Source of record: `prime-dental.in`, Prime Dental Products Pvt. Ltd. (footer on every
page: "(c) Copyright 2026. All Rights Reserved. Prime Dental Products Pvt. Ltd.";
sitemap 159 URLs). Two properties of this site matter and are recorded in every note:
every page returns the **same `<title>` ":: Prime Dental ::"**, so each product was
identified from its own **"Product Catagory" block** (the site's own spelling) rather
than from the title; and `primedental.in` **without the hyphen is an unrelated
Pondicherry dental clinic**, so only the hyphenated domain was cited.

| Row | Product / code | Manufacturer URL |
| --- | --- | --- |
| `prime-dental-citra-wash` | Citra Wash 30 ml (no SKU printed) | https://prime-dental.in/citra-wash.aspx |
| `prime-dental-algingum-alginate-impression-material` | Algin-Gum, ALG001, 500 g pouch | https://prime-dental.in/algin-gum.aspx |
| `prime-dental-prime-chrome-alginate` | Prime Chrome, PCR001, 450 g pouch | https://prime-dental.in/prime-chrome.aspx |
| `prime-dental-bite-registration-putty` | Ad Sil Acura Bite Registration Putty, 100 ml + 100 ml (no SKU printed) | https://prime-dental.in/bite-registration-putty.aspx |
| `prime-dental-aster-compo-polishing-paste-for-composite-4gm` | Aster Compo 4 g syringe (no SKU printed) | https://prime-dental.in/aster-compo.aspx |

All five returned HTTP 200 on 2026-12-07. Facts confirmed against the pages: Citra
Wash is a "root canal irrigation solution based on 20% citric acid" for
"dissolving/cleaning residues of calcium hydroxide"; Algin-Gum is dust-free alginate,
pista green with mint aroma, 2 scoops 18 gm to 1 measure 36 ml, end of mix 40 s, final
set 2 min; Prime Chrome is chromatic with lemon flavour, 2 scoops 18 gm to 1 measure
36 ml, end of mix 40 s, final set 2.15 min; Ad Sil Acura Bite Registration Putty is
addition-silicone, Shore A 87, 100 ml base + 100 ml catalyst, mixing 25 s, insertion
45 s, final set 1 min 45 s; Aster Compo is a 4 g syringe of alumina-based composite
polishing paste, non-splattering, thixotropic, mint fragrance. Differences recorded and
left unchanged: the row's "Mixing Ratio 2:1" (Algin-Gum) is not printed as a ratio on
the page, which prints the 2 scoops 18 gm / 1 measure 36 ml quantities; the row's
"Color: Orange" (bite registration putty) is not printed at all; the row's "Texture:
Fine grit" (Aster Compo) is not printed.

State after this batch: **97 verified, 27 flagged, 220 not started.**

### Xcem — 3 verified, 2 flagged

Source of record: `xcem.co.in` only. The site's own page titles point at
`xcemimplant.com`, but that host **cannot be opened**: its TLS certificate is issued
to `CN = *.web-hosting.com` with no SAN for `xcemimplant.com`, so the connection fails
with curl error 60 before any page is served. `xcem.co.in` is the same storefront on a
working certificate. It is WooCommerce: `/wp-sitemap.xml` indexes
`/wp-sitemap-posts-product-1.xml`, which lists **132 product URLs**, and the store API
(`/wp-json/wc/store/v1/products`) returns the same 132 records, so the sitemap is a
complete index here.

| Row | SKU / block | Manufacturer URL |
| --- | --- | --- |
| `xcem-osspore-ptfe-membranes` | OSPTFEMEMB | https://xcem.co.in/shop/uncategorized/osspore-ptfe-membrane/ |
| `xcem-osspore-collagen-membranes` | OSCOMEMB-1 ("OSSPORE Gingitex") | https://xcem.co.in/shop/dental-collagen-membrane-foams/osspore-dental-collagen-membrane-ham/ |
| `xcem-osspore-perio-chip` | SKU printed as N/A; "Osspore Perio CHIP" block | https://xcem.co.in/shop/dental-gelatin-products/peroxchip-ribbon/ |

All three returned HTTP 200 on 2026-12-07. Discrepancies recorded, rows unchanged:

- PTFE membrane: the row says "three sizes: 10 x 15"; the page's only options are
  granule size 100-500U / 500-1000U and pack size .5gm / 1gm, and its Description tab
  is empty. No 10x15 membrane size is printed anywhere.
- Collagen: the manufacturer calls the product **"OSSPORE Gingitex"**, not "Osspore
  Collagen Membranes"; the four size options (10x15, 15x20, 20x32, 30x42) do match the
  row's "four sizes", and the page also describes a second formulation (80% collagen +
  10% potassium/calcium alginate + 10% TCP/HA) that the row omits.
- Perio chip: the row matches the "Osspore Perio CHIP" block (pocket depth >= 5 mm,
  5 mm x 5 mm chip, slow-release chlorhexidine gluconate + triclosan), but the page's
  composition also lists Tricalcium Phosphate, which the row omits, and the page slug
  and title call the item "Perox Chip and Ribbon". The two sibling pages — Osspore
  Perox Chip M ("Perio CHIP PLUS", metronidazole) and Osspore Perox Chip MC
  (minocycline) — were opened and rejected as different products.

**Flagged (2), no source recorded:**

- `xcem-caresept-enzymatic-disinfectant-11275` — no Caresept or enzymatic disinfectant
  among the storefront's 132 products; `/?s=caresept&post_type=product` returns "No
  products were found matching your selection."; the store API search returns 0.
- `xcem-hexpron-water-line-disinfectant-hex200` — the same result for Hexpron: no
  water-line disinfectant or descaler among the 132 products, site search and store API
  both return nothing.

Both notes record the TLS failure on `xcemimplant.com` and that the model codes
(11275, HEX200) could not be matched anywhere on the manufacturer's storefront.

### Current state (authoritative, after batch 5)

| Brand slice | Rows | Verified | Flagged | Not started |
| --- | --- | --- | --- | --- |
| Waldent family | 38 | 34 | 4 | 0 |
| GDC | 21 | 19 | 2 | 0 |
| Woodpecker | 10 | 3 | 7 | 0 |
| Oracraft | 8 | 7 | 1 | 0 |
| Ammdent | 7 | 6 | 1 | 0 |
| Labodent | 7 | 0 | 7 | 0 |
| Jull-Dent | 6 | 6 | 0 | 0 |
| Maarc | 6 | 6 | 0 | 0 |
| Vishal Dentocare | 6 | 6 | 0 | 0 |
| Samit Products | 5 | 0 | 5 | 0 |
| Cotisen | 5 | 5 | 0 | 0 |
| Prime Dental Products | 5 | 5 | 0 | 0 |
| Xcem | 5 | 3 | 2 | 0 |
| All other brands | 215 | 0 | 0 | 215 |
| **Total** | **344** | **100** | **29** | **215** |

Counts recomputed from `src/data/catalogue/*.ts`: 100 rows carry a `source` plus a
`verification` block, 29 carry `verification.method: "unverified - no manufacturer
page found"` with no `source`, and 215 have neither.

### What this batch changes for the next one

- A client-rendered on-site search is not an index, but a **sitemap is not proof of
  absence** either: for Xcem the sitemap and the store API agreed on 132 products and
  the site's own search confirmed the two missing disinfectants, which is why those two
  flags rest on three independent checks rather than a sitemap-only guess (the
  Jull-Dent lesson).
- Prime Dental Products needs the "Product Catagory" block read on every page, because
  the `<title>` is identical site-wide; a title match proves nothing on that domain.
- Promisee/Cotisen publishes item codes and full packing data on the page, which makes
  it a good source — and the pack-size mismatches on three Cotisen rows come from the
  row's own supplier text, not the manufacturer, so they need an owner decision rather
  than a silent edit.

Checks: zero price lines changed (`git diff` for added `price:` lines = 0), zero
deletions, `npx tsc --noEmit` clean before each push, and each commit confirmed on the
remote with `git ls-remote origin refs/heads/main`.
