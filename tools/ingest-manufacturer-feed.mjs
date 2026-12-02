#!/usr/bin/env node
/**
 * Ingest a manufacturer's own machine-readable product feed into catalogue rows.
 *
 * This is the bulk path that replaces hand-mapped PDF catalogues. A Shopify-style
 * storefront exposes /products.json: every product object carries the title, handle,
 * product_type, tags, variant SKUs and the manufacturer's own body_html. That is a
 * Tier-1 source (see docs/EXPANSION-METHOD.md) and it is machine-readable, so a whole
 * catalogue can be ingested in one pass instead of 40-60 rows per hand-mapped PDF.
 *
 * The rules the tool enforces, rather than trusting the operator to remember:
 *
 *   - only the manufacturer's OWN products. A store that also retails other brands
 *     is a retailer for those, and a retailer is never the source of record. A product
 *     is owned when its SKU carries one of the config's ownSkuPrefixes and does not
 *     carry an excluded (third-party) prefix.
 *   - sourceUrl is the manufacturer's own page for that exact product, built from the
 *     feed handle - never a search result, never another domain.
 *   - specs are 3-8 label/value pairs read verbatim from that product's body_html.
 *     A product that does not print at least 3 is dropped, never padded.
 *   - packaging comes from the variant title, and only when that title reads as a pack
 *     size. Otherwise it is left blank rather than invented.
 *   - price is always null and imagePermission always "none": no price is inferred and
 *     no photograph is attached without recorded permission.
 *   - a slug or product name that already exists live or staged is skipped, and the
 *     skip is reported.
 *
 * Raw feed responses are cached under staging/expansion/feeds/<site>/ so a run is
 * resumable, re-runnable offline, and reproducible: the cached file's sha256 and byte
 * count are what the row's verificationNote cites.
 *
 * Usage
 *   node tools/ingest-manufacturer-feed.mjs --config staging/expansion/feeds/waldent.config.json \
 *        --out staging/expansion/parts/waldent-feed-batch-1.json
 *
 * Options
 *   --config <file>   feed config (see staging/expansion/feeds/waldent.config.json)
 *   --out <file>      write the emitted rows here (default: stdout summary only)
 *   --limit <n>       emit at most n rows (batched commits)
 *   --offset <n>      skip the first n emittable rows (continue a batch)
 *   --refresh         re-fetch every page even when a cached copy exists
 *   --report <file>   write the full run report (counts, per-category, skips) as JSON
 *   --dry             do everything except write --out
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const FEEDS = "staging/expansion/feeds";
const PARTS = "staging/expansion/parts";

// ---------------------------------------------------------------- cli
const argv = process.argv.slice(2);
const arg = (name, dflt = undefined) => {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return dflt;
  const v = argv[i + 1];
  return v && !v.startsWith("--") ? v : true;
};
const flag = (name) => argv.includes(`--${name}`);

const configPath = arg("config");
if (!configPath) {
  console.error("Missing --config <file>. See staging/expansion/feeds/waldent.config.json.");
  process.exit(2);
}
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, configPath), "utf8"));

const OUT = arg("out");
const LIMIT = arg("limit") ? Number(arg("limit")) : Infinity;
const OFFSET = arg("offset") ? Number(arg("offset")) : 0;
const REFRESH = flag("refresh");
const DRY = flag("dry");

// A feed is not always Shopify's /products.json. `feedShape` selects the normaliser;
// `ownershipMode` selects how a product is proven to be the brand's own.
const SHAPE = cfg.feedShape || "shopify";
const OWNERSHIP = cfg.ownershipMode || "sku";

// ---------------------------------------------------------------- helpers
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ENT = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018",
  ldquo: "\u201c", rdquo: "\u201d", ndash: "\u2013", mdash: "\u2014", deg: "\u00b0", times: "\u00d7",
  micro: "\u00b5", plusmn: "\u00b1", hellip: "\u2026", reg: "\u00ae", trade: "\u2122", copy: "\u00a9",
  frac12: "\u00bd", sup2: "\u00b2", sup3: "\u00b3", empty: "", bull: "\u2022",
};
function decodeEntities(s) {
  return String(s).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (m, g) => {
    if (g[0] === "#") {
      const cp = g[1] === "x" || g[1] === "X" ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : m;
    }
    return ENT[g] !== undefined ? ENT[g] : m;
  });
}
function toText(html) {
  return decodeEntities(String(html).replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}
const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
const normName = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(for|with|and|the|of|pack)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// ---------------------------------------------------------------- spec extraction
// Labels that are section headings, not specifications.
const BAD_LABEL =
  /^(note|notes|features?|indications?|benefits?|advantages?|applications?|uses?|suitable for use in|suitable for|direction(s)? (for|to) use|how to use|description|key features|key benefits|contents?|includes?|package contents?|storage|shelf life|warranty|disclaimer|caution|warning|precautions?|contra-?indications?|composition|ingredients?|why (choose|buy)|overview|product description|other information|additional information|please note|important|tips?|ideal for|best for|recommended for|available (in|sizes?)|variants?|shades? available|sizes? available|product (name|title)|item name|packaging)\b/i;
// Values that open with a factual construction are specifications even when the
// sentence reads long ("Made of high-quality stainless steel, ensuring...").
const FACTUAL_PREFIX =
  /^(designed (for|to)|made (from|of)|manufactured (from|of)|constructed (from|of)|includes?|supplied|compatible|for use|available (in|with)|works with|used (for|in)|fits )/i;
// Values that open with marketing verbs are prose, not a specification.
const MARKETING_START =
  /^(ensures?|ensure|enhances?|provides?|offers?|allows?|helps?|delivers?|designed|ideal|perfect|suitable|comes|works?|features?|prevents?|reduces?|improves?|supports?|maintains?|gives|makes|created|crafted|built|easy|comfortable|excellent|superior|high[- ]quality|best|great|trusted|premium|essential|integral|available in|fully|made (from|of|with)|manufactured|constructed|engineered|used for|can be|may be|there is|it is|this is)\b/i;

// A bullet-derived label may not end in a preposition or a verb, and may not open
// with a word that marks the bullet as a sentence rather than a specification.
const LABEL_STOPWORD = /\b(with|from|into|of|at|to|in|on|by|for|ranges?|is|are|was|were|the|a|an|and|or|as)$/i;
const LABEL_NONFACT = /^(the|it|this|these|those|there|uniformly|slidebox|each|also|both|all|every|available|ideal|suitable)\b/i;

/**
 * Reads label/value pairs out of one product's body_html.
 * Order of trust: a specification table first, then "Label: value" lines, then
 * "Label – 12mm" lines, then a bolded label followed by a short value.
 * Every returned pair is a substring of the page's own text; nothing is paraphrased.
 */
function specsFromHtml(html, title) {
  const out = [];
  const seen = new Set();
  const normTitle = normName(title || "");

  const push = (rawLabel, rawValue, source) => {
    const label = toText(rawLabel).replace(/[:：]\s*$/, "").replace(/[\s,;.\-\u2013\u2014]+$/, "").trim();
    const value = toText(rawValue).trim();
    if (!label || !value) return;
    if (!/^[A-Za-z]/.test(label)) return;
    if (label.length > 55 || value.length > 200) return;
    if (label.split(/\s+/).length > 6) return;
    if (BAD_LABEL.test(label)) return;
    if (/[.;]$/.test(label)) return;
    if (/^\d/.test(label)) return;
    if (!/[A-Za-z]/.test(value)) return;
    if (/[\u2013\u2014-]\s*\d+\s*$/.test(label)) return; // "Gear Ratio – 10" split of 10:1
    if (/^\d/.test(value) && value.length < 3) return;
    const words = value.split(/\s+/).length;
    const hasNumber = /\d/.test(value);
    const factual = FACTUAL_PREFIX.test(value);
    if (/\.$/.test(value) && words > 5 && !hasNumber && !factual) return; // a sentence of prose
    if (words > 24) return;
    if (MARKETING_START.test(value) && !hasNumber && !factual) return;
    if (/\b(will|you|your|we|our|patients?|dentists?|clinicians?)\b/i.test(value) && !hasNumber) return;
    const key = label.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(key)) return;
    seen.add(key);
    const nv = normName(value);
    if (nv && normTitle && (nv === normTitle || normTitle.startsWith(nv) || nv.startsWith(normTitle))) return;
    out.push({ label, value, source });
  };

  const s = String(html || "");

  for (const table of s.matchAll(/<table[\s\S]*?<\/table>/gi)) {
    for (const row of table[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
      const cells = [...row[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => m[1]);
      if (cells.length === 2) push(cells[0], cells[1], "specification table");
    }
  }

  for (const el of s.matchAll(/<(li|p)[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const t = toText(el[2]);
    let m = t.match(/^([A-Za-z][A-Za-z0-9 /&().%\u00b0\u00d7\u2013-]{1,45}?)\s*[:：]\s*(.{2,220})$/);
    if (m) { push(m[1], m[2], "listed specification"); continue; }
    m = t.match(/^([A-Za-z][A-Za-z0-9 /&().%\u00b0\u00d7]{1,32}?)\s+[\u2013\u2014]\s+(\d[^.]{0,60})$/);
    if (m) { push(m[1], m[2], "listed specification"); continue; }
    m = el[2].match(/<strong[^>]*>([^<]{2,45}?)<\/strong>\s*[:：\u2013\u2014-]?\s*(.{2,120})$/i);
    if (m) push(m[1], m[2], "listed specification");
    // A bullet that is a short label followed by a measurement ("Bur Length 25mm",
    // "Flexural modulus 12,6 GPa"). The label may not end in a preposition or verb,
    // which is what keeps sentence fragments out.
    const bare = t.replace(/\.$/, "");
    m = bare.match(/^([A-Za-z][A-Za-z0-9 ./()\u00b0-]{1,28}?)\s*[-\u2013\u2014]?\s+(\d[\w.,/~%\u00b0\u00d7+\- ]{0,40})$/);
    if (m) {
      const label = m[1].trim();
      if (label.split(/\s+/).length <= 3 && !LABEL_STOPWORD.test(label) && !LABEL_NONFACT.test(label)) {
        push(label, m[2], "listed specification");
      }
    }
  }

  return out.slice(0, 8);
}

// ---------------------------------------------------------------- packaging
// A variant title is used as packaging only when it reads as a pack size.
const PACK_SIZE = [
  /^(pack|set|box|jar|bottle|kit|carton|tube|syringe)\s*(of|-)?\s*\d+(\s*(pcs|pieces|pc|nos|no|units|ml|g|gm|kg))?$/i,
  /^\d+\s*(pcs|pieces|pc|nos|no|units)\b/i,
  /^\d+\s*(ml|g|gm|kg)\b(\s*(pack|jar|bottle|tube|syringe|box))?$/i,
  /^(pack|set|box)\s*[-x]\s*\d+$/i,
];
function packagingFromVariants(variants) {
  if (!Array.isArray(variants) || variants.length === 0) return "";
  const titles = [...new Set(variants.map((v) => String(v.title || "").trim()))].filter(
    (t) => t && !/^default( title)?$/i.test(t)
  );
  if (titles.length === 0) return "";
  // one variant, and it reads as a pack size
  if (titles.length === 1) {
    const t = titles[0];
    if (PACK_SIZE.some((re) => re.test(t))) return t.replace(/\s+/g, " ");
    return "";
  }
  // several variants that are all the same pack size statement
  const packs = titles.filter((t) => PACK_SIZE.some((re) => re.test(t)));
  if (packs.length === titles.length && new Set(packs).size === 1) return packs[0].replace(/\s+/g, " ");
  return "";
}

// ---------------------------------------------------------------- existing catalogue
function readExisting() {
  const dir = path.join(ROOT, "src/data/catalogue");
  const slugs = new Set();
  const names = new Map();
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".ts") || f === "index.ts") continue;
    const s = fs.readFileSync(path.join(dir, f), "utf8");
    for (const m of s.matchAll(/slug:\s*"([^"]+)"/g)) slugs.add(m[1]);
    for (const m of s.matchAll(/name:\s*"([^"]+)"/g)) names.set(normName(m[1]), f);
  }
  return { slugs, names };
}
function readStaged() {
  const slugs = new Map();
  const names = new Map();
  if (!fs.existsSync(path.join(ROOT, PARTS))) return { slugs, names };
  for (const f of fs.readdirSync(path.join(ROOT, PARTS)).filter((x) => x.endsWith(".json")).sort()) {
    let data;
    try { data = JSON.parse(fs.readFileSync(path.join(ROOT, PARTS, f), "utf8")); } catch { continue; }
    if (!Array.isArray(data)) continue;
    for (const r of data) {
      if (r?.slug) slugs.set(r.slug, f);
      if (r?.name) names.set(normName(r.name), f);
    }
  }
  return { slugs, names };
}
const tokenSet = (s) => new Set(normName(s).split(" ").filter((w) => w.length > 2));
function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

// ---------------------------------------------------------------- fetch + cache
const cacheDir = path.join(ROOT, FEEDS, cfg.site);
fs.mkdirSync(cacheDir, { recursive: true });

async function fetchPage(page) {
  const query = (cfg.feedQuery || "limit={limit}&page={page}")
    .replace("{limit}", String(cfg.limit))
    .replace("{page}", String(page));
  const url = `${cfg.baseUrl}${cfg.feedPath}?${query}`;
  const cachePath = path.join(cacheDir, `products-page-${page}.json`);
  const metaPath = path.join(cacheDir, `products-page-${page}.meta.json`);
  if (!REFRESH && fs.existsSync(cachePath) && fs.existsSync(metaPath)) {
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    const body = fs.readFileSync(cachePath);
    if (crypto.createHash("sha256").update(body).digest("hex") === meta.sha256) {
      console.log(`  page ${page}: cache hit (${body.length} bytes, sha256 ${meta.sha256.slice(0, 12)}…)`);
      return { page, url, status: meta.status, bytes: body.length, sha256: meta.sha256, body, cached: true };
    }
    console.log(`  page ${page}: cache sha256 mismatch, re-fetching`);
  }
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          accept: "application/json",
          "user-agent": `SOMIL-catalogue-ingest/1.0 (+${cfg.site} product feed; one request per page, cached)`,
        },
      });
      const body = Buffer.from(await res.arrayBuffer());
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const sha256 = crypto.createHash("sha256").update(body).digest("hex");
      JSON.parse(body.toString("utf8")); // must be JSON before it is cached
      fs.writeFileSync(cachePath, body);
      fs.writeFileSync(
        metaPath,
        JSON.stringify(
          { url, status: res.status, bytes: body.length, sha256, fetchedAt: new Date().toISOString() },
          null,
          2
        )
      );
      console.log(`  page ${page}: HTTP ${res.status}, ${body.length} bytes, sha256 ${sha256.slice(0, 12)}…`);
      return { page, url, status: res.status, bytes: body.length, sha256, body, cached: false };
    } catch (e) {
      lastErr = e;
      console.log(`  page ${page}: attempt ${attempt} failed (${e.message})`);
      await sleep(1500 * attempt);
    }
  }
  throw new Error(`page ${page} could not be fetched: ${lastErr?.message}`);
}

// ---------------------------------------------------------------- feed shapes
/**
 * Normalises a non-Shopify feed object into the Shopify-ish shape the rest of the tool
 * already understands (title, handle, body_html, product_type, tags, variants).
 * Nothing is invented: every field is copied from the feed object, and __permalink is
 * the feed's own product URL, which is what sourceUrl cites.
 */
function normaliseProduct(raw) {
  if (SHAPE === "shopify") return raw;
  if (SHAPE === "woocommerce") {
    const cats = (raw.categories || []).map((c) => decodeEntities(c.name || "")).filter(Boolean);
    const tags = (raw.tags || []).map((t) => decodeEntities(t.name || "")).filter(Boolean);
    const brands = (raw.brands || []).map((b) => decodeEntities(b.name || "")).filter(Boolean);
    const body = [raw.short_description || "", raw.description || ""].filter(Boolean).join("\n");
    const varSku = raw.sku || (Array.isArray(raw.variations) && raw.variations[0] ? raw.variations[0].sku : "") || "";
    return {
      ...raw,
      title: decodeEntities(raw.name || "").replace(/\s+/g, " ").trim(),
      handle: raw.slug || String(raw.id),
      body_html: body,
      product_type: cats[0] || "",
      tags: [...tags, ...brands],
      variants: [{ sku: varSku, title: "" }],
      __categories: cats,
      __permalink: raw.permalink || "",
    };
  }
  throw new Error(`unknown feedShape "${SHAPE}"`);
}

// ---------------------------------------------------------------- main
const started = Date.now();
console.log(`Feed ingest: ${cfg.site} (${cfg.brand})`);
console.log(`Feed: ${cfg.baseUrl}${cfg.feedPath} pages ${cfg.pages.join(", ")} @ limit ${cfg.limit}`);

const pages = [];
for (const p of cfg.pages) pages.push(await fetchPage(p));

const rawProducts = [];
for (const pg of pages) {
  const json = JSON.parse(pg.body.toString("utf8"));
  // Shopify wraps the page in { products: [...] }; the WooCommerce Store API returns
  // the array itself. Both are a list of product objects.
  const list = Array.isArray(json) ? json : json.products;
  if (!Array.isArray(list)) throw new Error(`page ${pg.page}: no products array`);
  for (const prod of list) rawProducts.push({ ...prod, __page: pg.page, __pageUrl: pg.url });
}
console.log(`Fetched ${rawProducts.length} product objects across ${pages.length} pages`);

// de-duplicate the feed itself on handle
const byHandle = new Map();
for (const p of rawProducts) {
  const key = p.handle || p.slug || String(p.id);
  if (!byHandle.has(key)) byHandle.set(key, p);
}
const feedDupes = rawProducts.length - byHandle.size;
const products = [...byHandle.values()].map(normaliseProduct);

// ---- ownership filter
const ownPrefixes = cfg.ownSkuPrefixes.map((x) => x.toUpperCase());
const excludedPrefixes = (cfg.excludeSkuPrefixes || []).map((x) => x.toUpperCase());
const excludedBrandTags = new Set((cfg.excludeBrandTags || []).map((x) => x.toLowerCase()));

function skuOf(p) {
  const v = (p.variants || [])[0] || {};
  return String(v.sku || "").trim();
}
function skuPrefix(sku) {
  const m = String(sku).match(/^[A-Za-z]+/);
  return m ? m[0].toUpperCase() : "";
}

const excluded = { thirdPartySku: [], thirdPartyBrandTag: [], noSku: [] };
const owned = [];
for (const p of products) {
  const sku = skuOf(p);
  const prefix = sku ? skuPrefix(sku) : "";
  // an excluded prefix is excluded under every ownership mode
  if (prefix && excludedPrefixes.includes(prefix)) {
    excluded.thirdPartySku.push({ handle: p.handle, title: p.title, sku, prefix });
    continue;
  }
  const brandTags = (p.tags || []).filter((t) => /^brand_/i.test(t)).map((t) => t.toLowerCase());
  const hasForeignBrandTag = brandTags.some((t) => excludedBrandTags.has(t));
  if (hasForeignBrandTag) {
    excluded.thirdPartyBrandTag.push({ handle: p.handle, title: p.title, sku });
    continue;
  }
  if (OWNERSHIP === "single-brand-storefront") {
    // The site is the manufacturer's own storefront and stocks no third party, so every
    // product it lists is the brand's own. The config records the evidence for that.
    owned.push(p);
    continue;
  }
  if (!sku) { excluded.noSku.push({ handle: p.handle, title: p.title }); continue; }
  if (!ownPrefixes.includes(prefix)) {
    excluded.thirdPartySku.push({ handle: p.handle, title: p.title, sku, prefix });
    continue;
  }
  owned.push(p);
}
console.log(`Own products: ${owned.length} of ${products.length} (excluded ${excluded.thirdPartySku.length} third-party SKU prefixes, ${excluded.noSku.length} without a SKU)`);

// ---- category + subcategory
const catSlugs = new Set(
  [...fs.readFileSync(path.join(ROOT, "src/data/categories.ts"), "utf8").matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1])
);
function categoryOf(p) {
  const t = String(p.product_type || "").trim();
  if (t && cfg.categoryMap[t]) return { slug: cfg.categoryMap[t], via: `product_type "${t}"` };
  for (const c of p.__categories || []) {
    if (cfg.categoryMap && cfg.categoryMap[c]) return { slug: cfg.categoryMap[c], via: `category "${c}"` };
  }
  for (const tag of p.tags || []) {
    if (cfg.tagCategoryMap && cfg.tagCategoryMap[tag]) {
      return { slug: cfg.tagCategoryMap[tag], via: `tag "${tag}"` };
    }
  }
  for (const rule of cfg.titleCategoryRules || []) {
    if (String(p.title || "").toLowerCase().includes(String(rule.match).toLowerCase())) {
      return { slug: rule.category, via: `title rule "${rule.match}"` };
    }
  }
  if (cfg.defaultCategory) return { slug: cfg.defaultCategory, via: "config default" };
  return null;
}
function subcategoryOf(p, categorySlug) {
  for (const tag of p.tags || []) {
    for (const pre of cfg.subcategoryTagPrefixes || []) {
      if (tag.toLowerCase().startsWith(pre.toLowerCase())) {
        return { value: tag.slice(pre.length).trim(), via: `tag "${tag}"` };
      }
    }
  }
  for (const tag of p.tags || []) {
    for (const pre of cfg.subcategoryFileTagPrefixes || []) {
      if (tag.toLowerCase().startsWith(pre.toLowerCase())) {
        return { value: tag.slice(pre.length).trim(), via: `tag "${tag}"` };
      }
    }
  }
  if (cfg.subcategoryFromFirstCategory && (p.__categories || []).length) {
    return { value: p.__categories[0], via: `category "${p.__categories[0]}"` };
  }
  const t = String(p.product_type || "").trim();
  if (t && !/^(combo|combo pack)$/i.test(t)) return { value: t, via: `product_type "${t}"` };
  if (cfg.defaultSubcategory) return { value: cfg.defaultSubcategory, via: "config default" };
  if (t) return { value: t, via: `product_type "${t}"` };
  return { value: cfg.brand, via: "brand fallback" };
}

// ---- existing slugs / names
const live = readExisting();
const staged = readStaged();
const liveTokens = new Map([...live.names.keys()].map((n) => [n, tokenSet(n)]));
const stagedTokens = new Map([...staged.names.keys()].map((n) => [n, tokenSet(n)]));

// ---- build rows
const skips = { noSpecs: [], noCategory: [], duplicateSlug: [], duplicateName: [], nearDuplicate: [], badSku: [] };
const built = [];

for (const p of owned) {
  const sku = skuOf(p);
  const specs = specsFromHtml(p.body_html, p.title);
  if (specs.length < 3) { skips.noSpecs.push({ handle: p.handle, title: p.title, sku, found: specs.length }); continue; }

  const cat = categoryOf(p);
  if (!cat || !catSlugs.has(cat.slug)) { skips.noCategory.push({ handle: p.handle, title: p.title, type: p.product_type }); continue; }

  const sub = subcategoryOf(p, cat.slug);
  const packaging = packagingFromVariants(p.variants);

  let title = String(p.title || "").replace(/\s+/g, " ").trim();
  if (!title) { skips.badSku.push({ handle: p.handle, sku }); continue; }

  // slug: brand-prefixed title slug, made unique with the SKU when needed
  const brandSlug = slugify(cfg.brand);
  let base = slugify(title);
  if (!base.startsWith(brandSlug)) base = `${brandSlug}-${base}`;
  let slug = base;
  const taken = (s) => live.slugs.has(s) || staged.slugs.has(s) || built.some((r) => r.slug === s);
  if (taken(slug)) {
    const withSku = slugify(`${base} ${sku}`);
    if (taken(withSku)) { skips.duplicateSlug.push({ handle: p.handle, title, slug: base, sku }); continue; }
    slug = withSku;
  }
  if (live.slugs.has(slug)) { skips.duplicateSlug.push({ handle: p.handle, title, slug, sku }); continue; }

  // name collision: exact normalised match, then a token-overlap check against the
  // live and staged catalogue so a near-identical product is not listed twice.
  const nName = normName(title);
  if (live.names.has(nName)) { skips.duplicateName.push({ handle: p.handle, title, sku, where: live.names.get(nName) }); continue; }
  if (staged.names.has(nName)) { skips.duplicateName.push({ handle: p.handle, title, sku, where: staged.names.get(nName) }); continue; }
  const mine = tokenSet(title);
  let near = null;
  for (const [n, tk] of liveTokens) {
    const j = jaccard(mine, tk);
    if (j >= 0.72 && mine.size >= 2) { near = { name: n, where: "live", score: Number(j.toFixed(2)) }; break; }
  }
  if (!near) {
    for (const [n, tk] of stagedTokens) {
      const j = jaccard(mine, tk);
      if (j >= 0.72 && mine.size >= 2) { near = { name: n, where: "staged", score: Number(j.toFixed(2)) }; break; }
    }
  }
  if (near) { skips.nearDuplicate.push({ handle: p.handle, title, sku, ...near }); continue; }

  const pageMeta = pages.find((pg) => pg.page === p.__page);
  const productUrl =
    cfg.sourceUrlFrom === "permalink" && p.__permalink
      ? p.__permalink
      : `${cfg.baseUrl}/products/${p.handle}`;
  const variantNote = (p.variants || []).length > 1 ? ` (1 of ${p.variants.length} variants)` : "";
  const summarySpecs = specs.slice(0, 3).map((s) => `${s.label}: ${s.value}`).join("; ");
  const summary = `${title} from ${cfg.brand}${packaging ? `, supplied as ${packaging}` : ""}. ${summarySpecs}.`
    .replace(/\s+/g, " ")
    .slice(0, 320);

  built.push({
    slug,
    name: title,
    brand: cfg.brand,
    category: cat.slug,
    subcategory: sub.value,
    packaging,
    summary,
    specs: specs.map(({ label, value }) => ({ label, value })),
    price: null,
    sourceUrl: productUrl,
    sourceType: cfg.sourceType || "manufacturer",
    verifiedOn: cfg.verifiedOn,
    verificationNote:
      `${cfg.site} ${cfg.feedPath} page ${p.__page} of ${cfg.pages.length} ` +
      `(${cfg.baseUrl}${cfg.feedPath}?limit=${cfg.limit}&page=${p.__page}, HTTP ${pageMeta.status}, ` +
      `${pageMeta.bytes} bytes, sha256 ${pageMeta.sha256}) read ${cfg.verifiedOn}: product handle "${p.handle}", ` +
      `SKU ${sku || "(none printed in the feed)"}${variantNote}, product_type "${p.product_type || ""}". ` +
      `${specs.length} specifications taken verbatim from that product's own body_html ` +
      `(${[...new Set(specs.map((s) => s.source))].join(", ")}); page URL ${productUrl}.`,
    imagePermission: "none",
    _page: p.__page,
    _sku: sku,
    _catVia: cat.via,
    _subVia: sub.via,
  });
}

const emittable = built.slice(OFFSET, OFFSET === 0 && LIMIT === Infinity ? undefined : OFFSET + LIMIT);
const rows = emittable.map(({ _page, _sku, _catVia, _subVia, ...row }) => row);

// ---- report
const byCat = {};
const byPage = {};
for (const r of rows) {
  byCat[r.category] = (byCat[r.category] || 0) + 1;
  const pg = built.find((b) => b.slug === r.slug)?._page;
  byPage[pg] = (byPage[pg] || 0) + 1;
}
const seconds = (Date.now() - started) / 1000;
const report = {
  site: cfg.site,
  brand: cfg.brand,
  generatedAt: new Date().toISOString(),
  feed: pages.map((p) => ({ page: p.page, url: p.url, status: p.status, bytes: p.bytes, sha256: p.sha256, cached: p.cached })),
  feedProducts: products.length,
  feedDuplicates: feedDupes,
  ownedProducts: owned.length,
  emittableRows: built.length,
  written: rows.length,
  offset: OFFSET,
  limit: LIMIT === Infinity ? null : LIMIT,
  rowsPerCategory: byCat,
  rowsPerPage: byPage,
  skipped: Object.fromEntries(Object.entries(skips).map(([k, v]) => [k, v.length])),
  skippedDetail: skips,
  excluded: {
    thirdPartySku: excluded.thirdPartySku,
    thirdPartyBrandTag: excluded.thirdPartyBrandTag,
    noSku: excluded.noSku,
  },
  seconds: Number(seconds.toFixed(2)),
  rowsPerMinute: rows.length ? Number(((rows.length / seconds) * 60).toFixed(1)) : 0,
};

console.log("");
console.log(`emittable rows: ${built.length}`);
console.log(`rows written:   ${rows.length}${OFFSET || LIMIT !== Infinity ? ` (offset ${OFFSET}, limit ${LIMIT === Infinity ? "all" : LIMIT})` : ""}`);
console.log("rows per category:", JSON.stringify(byCat));
console.log("skipped:", JSON.stringify(report.skipped));
console.log(`elapsed ${seconds.toFixed(1)}s, ${report.rowsPerMinute} rows/min`);

const reportPath = arg("report");
if (reportPath) {
  fs.writeFileSync(path.join(ROOT, reportPath), JSON.stringify(report, null, 2));
  console.log(`report: ${reportPath}`);
}

if (OUT && !DRY) {
  fs.mkdirSync(path.dirname(path.join(ROOT, OUT)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, OUT), JSON.stringify(rows, null, 2) + "\n");
  console.log(`wrote ${OUT}`);
}
if (!OUT) console.log("(no --out given: nothing written)");
