"""Turn p3-crawl.jsonl into a CSV inventory + a plain list of SEO issues (no scoring, raw facts).

Usage: python scripts/audit/crawl/analyze_crawl.py reports/audit-raw/p3-crawl.jsonl [sitemap_url]
Writes next to the input: p3-crawl-inventory.csv, p3-crawl-issues.txt
"""
import csv
import json
import sys
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path

src = Path(sys.argv[1])
sitemap_root = sys.argv[2] if len(sys.argv) > 2 else "https://www.yassinechouraichi.com/sitemap.xml"
rows = [json.loads(l) for l in src.read_text(encoding="utf-8").splitlines() if l.strip()]
# last record per URL wins
pages = {r["url"]: r for r in rows}

NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def fetch_sitemap(url, acc):
    req = urllib.request.Request(url, headers={"User-Agent": "SiteAuditBot/1.0"})
    root = ET.fromstring(urllib.request.urlopen(req, timeout=30).read())
    for sm in root.findall("s:sitemap/s:loc", NS):
        fetch_sitemap(sm.text.strip(), acc)
    for loc in root.findall("s:url/s:loc", NS):
        acc.add(loc.text.strip())
    return acc


sitemap = fetch_sitemap(sitemap_root, set())

inlinks = defaultdict(set)
for u, r in pages.items():
    for l in r.get("links_internal", []):
        inlinks[l].add(u)

html = {u: r for u, r in pages.items() if r.get("status") == 200 and "text/html" in r.get("content_type", "")}
issues = []


def add(kind, url, detail=""):
    issues.append((kind, url, detail))


for u, r in pages.items():
    s = r.get("status")
    if s and s >= 400:
        add(f"HTTP_{s}", u, "linked from: " + ", ".join(sorted(inlinks.get(u, []))[:5]))
    elif s and 300 <= s < 400:
        tgt = r.get("location", "")
        nxt = pages.get(tgt) or pages.get(tgt.rstrip("/") + "/")
        if nxt and 300 <= (nxt.get("status") or 0) < 400:
            add("REDIRECT_CHAIN", u, f"{u} -> {tgt} -> {nxt.get('location')}")
        if inlinks.get(u):
            add(f"INTERNAL_LINK_TO_{s}", u, f"-> {tgt}; linked from: " + ", ".join(sorted(inlinks[u])[:5]))
        if u in sitemap:
            add("SITEMAP_URL_REDIRECTS", u, f"-> {tgt}")

for u in sorted(sitemap):
    r = pages.get(u)
    if not r:
        add("SITEMAP_URL_NOT_CRAWLED", u)
    elif r.get("status") != 200:
        add("SITEMAP_URL_NON_200", u, str(r.get("status")))
    if u in pages and not (inlinks.get(u) - {u}):
        add("ORPHAN_IN_SITEMAP_NO_INLINKS", u)

for u, r in html.items():
    if u not in sitemap and "noindex" not in (r.get("meta_robots", "") + r.get("x_robots_tag", "")):
        add("INDEXABLE_NOT_IN_SITEMAP", u)
    t, d = r.get("title", ""), r.get("meta_description", "")
    if not t:
        add("TITLE_MISSING", u)
    elif len(t) > 60 or len(t) < 25:
        add("TITLE_LENGTH", u, f"{len(t)} chars: {t}")
    if not d:
        add("META_DESC_MISSING", u)
    elif len(d) > 160 or len(d) < 70:
        add("META_DESC_LENGTH", u, f"{len(d)} chars")
    h1 = r.get("h1", [])
    if len(h1) != 1:
        add("H1_COUNT", u, f"{len(h1)}: {h1[:3]}")
    c = r.get("canonical", "")
    if not c:
        add("CANONICAL_MISSING", u)
    elif c != u:
        add("CANONICAL_NOT_SELF", u, f"-> {c}")
    hl = r.get("hreflang", {}) or {}
    if not hl:
        add("HREFLANG_MISSING", u)
    else:
        if u not in hl.values():
            add("HREFLANG_NO_SELF_REF", u, json.dumps(hl))
        if "x-default" not in hl:
            add("HREFLANG_NO_X_DEFAULT", u)
        for lang, alt in hl.items():
            a = pages.get(alt)
            if a and a.get("status") == 200 and u not in (a.get("hreflang") or {}).values():
                add("HREFLANG_NOT_RECIPROCAL", u, f"{lang} -> {alt}")
            elif a and a.get("status") != 200:
                add("HREFLANG_TARGET_NON_200", u, f"{lang} -> {alt} ({a.get('status')})")
    if r.get("meta_refresh"):
        add("META_REFRESH", u, r["meta_refresh"])
    if r.get("img_missing_alt"):
        add("IMG_MISSING_ALT", u, str(r["img_missing_alt"]))
    if r.get("word_count", 0) < 300 and "noindex" not in r.get("meta_robots", ""):
        add("THIN_CONTENT_<300_WORDS", u, str(r.get("word_count")))
    if r.get("depth", 0) > 3:
        add("CLICK_DEPTH_>3", u, str(r.get("depth")))

for field, kind in (("title", "DUPLICATE_TITLE"), ("meta_description", "DUPLICATE_META_DESC")):
    cnt = Counter(r.get(field) for r in html.values() if r.get(field))
    for val, n in cnt.items():
        if n > 1:
            urls = [u for u, r in html.items() if r.get(field) == val]
            add(kind, urls[0], f"{n} pages: {urls} | {val[:80]}")
h1c = Counter(r["h1"][0] for r in html.values() if r.get("h1"))
for val, n in h1c.items():
    if n > 1:
        add("DUPLICATE_H1", "", f"{n} pages share H1: {val[:80]}")

out_csv = src.with_name("p3-crawl-inventory.csv")
cols = ["url", "status", "location", "depth", "in_sitemap", "inlinks", "title", "title_len", "meta_description",
        "desc_len", "canonical", "meta_robots", "x_robots_tag", "html_lang", "hreflang", "h1_count", "h1",
        "h2_count", "word_count", "img_missing_alt", "jsonld_types", "bytes"]
with out_csv.open("w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(cols)
    for u, r in sorted(pages.items()):
        w.writerow([u, r.get("status"), r.get("location"), r.get("depth"), u in sitemap, len(inlinks.get(u, [])),
                    r.get("title"), len(r.get("title") or ""), r.get("meta_description"),
                    len(r.get("meta_description") or ""), r.get("canonical"), r.get("meta_robots"),
                    r.get("x_robots_tag"), r.get("html_lang"), json.dumps(r.get("hreflang"), ensure_ascii=False),
                    len(r.get("h1") or []), " | ".join(r.get("h1") or []), r.get("h2_count"), r.get("word_count"),
                    r.get("img_missing_alt"), ",".join(sorted(set(r.get("jsonld_types") or []))), r.get("bytes")])

out_txt = src.with_name("p3-crawl-issues.txt")
status_dist = Counter(r.get("status") for r in pages.values())
ext = Counter(l for r in html.values() for l in r.get("links_external", []))
with out_txt.open("w", encoding="utf-8") as f:
    f.write(f"Crawled URLs: {len(pages)} | HTML 200: {len(html)} | Sitemap URLs: {len(sitemap)}\n")
    f.write(f"Status distribution: {dict(status_dist)}\n")
    f.write(f"Issue counts: {dict(Counter(k for k, _, _ in issues).most_common())}\n\n")
    for kind, u, d in sorted(issues):
        f.write(f"{kind}\t{u}\t{d}\n")
    f.write("\nEXTERNAL LINK TARGETS (count of pages linking):\n")
    for l, n in ext.most_common():
        f.write(f"{n}\t{l}\n")
print(out_txt.read_text(encoding="utf-8")[:3000])
