"""Polite SEO inventory crawler (audit tooling, read-only GETs).

Run:
  tools/.venv-audit/Scripts/scrapy runspider scripts/audit/crawl/site_spider.py \
      -a base=https://www.yassinechouraichi.com -O reports/audit-raw/p3-crawl.jsonl
Then: tools/.venv-audit/Scripts/python scripts/audit/crawl/analyze_crawl.py reports/audit-raw/p3-crawl.jsonl
"""
from urllib.parse import urljoin, urlparse, urldefrag

import scrapy
from scrapy.spiders import SitemapSpider

SKIP_EXT = (".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg", ".pdf", ".ico",
            ".css", ".js", ".xml", ".txt", ".json", ".woff", ".woff2", ".mp4")


class SiteSpider(SitemapSpider):
    name = "site_audit"
    custom_settings = {
        "ROBOTSTXT_OBEY": True,
        "CONCURRENT_REQUESTS": 1,
        "DOWNLOAD_DELAY": 0.5,
        "AUTOTHROTTLE_ENABLED": True,
        "USER_AGENT": "SiteAuditBot/1.0 (+owner self-audit)",
        "REDIRECT_ENABLED": False,  # record redirects explicitly
        "HTTPERROR_ALLOW_ALL": True,
        "DEPTH_LIMIT": 6,
        "CLOSESPIDER_PAGECOUNT": 2000,
        "LOG_LEVEL": "INFO",
    }

    def __init__(self, base="https://www.yassinechouraichi.com", *a, **kw):
        super().__init__(*a, **kw)
        self.base = base.rstrip("/")
        self.host = urlparse(self.base).netloc
        self.sitemap_urls = [f"{self.base}/sitemap.xml"]
        self.seen = set()

    def sitemap_filter(self, entries):
        for e in entries:
            yield e

    def _sitemap_cb(self, response):
        # SitemapSpider default callback = parse; tag sitemap-origin pages
        return self.parse(response, from_sitemap=True)

    def start_requests(self):
        for req in super().start_requests():
            yield req
        yield scrapy.Request(f"{self.base}/", callback=self.parse, cb_kwargs={"depth_src": "home"})

    def parse(self, response, from_sitemap=False, depth_src=None, referer=None):
        url = response.url
        status = response.status
        item = {
            "url": url,
            "status": status,
            "referer": referer or (response.request.headers.get("Referer") or b"").decode(errors="ignore"),
            "from_sitemap": bool(from_sitemap or response.meta.get("sitemap")),
            "depth": response.meta.get("depth", 0),
            "location": (response.headers.get("Location") or b"").decode(errors="ignore"),
            "x_robots_tag": (response.headers.get("X-Robots-Tag") or b"").decode(errors="ignore"),
            "content_type": (response.headers.get("Content-Type") or b"").decode(errors="ignore"),
            "bytes": len(response.body),
        }
        if 300 <= status < 400 and item["location"]:
            target = urljoin(url, item["location"])
            yield item
            if urlparse(target).netloc == self.host and target not in self.seen:
                self.seen.add(target)
                yield scrapy.Request(target, callback=self.parse, cb_kwargs={"referer": url}, dont_filter=True)
            return
        if "text/html" not in item["content_type"]:
            yield item
            return

        sel = response
        item.update({
            "title": (sel.css("title::text").get() or "").strip(),
            "meta_description": (sel.css('meta[name="description"]::attr(content)').get() or "").strip(),
            "meta_robots": (sel.css('meta[name="robots"]::attr(content)').get() or "").strip(),
            "canonical": sel.css('link[rel="canonical"]::attr(href)').get() or "",
            "html_lang": sel.css("html::attr(lang)").get() or "",
            "hreflang": {l.attrib.get("hreflang"): l.attrib.get("href")
                         for l in sel.css('link[rel="alternate"][hreflang]')},
            "h1": [" ".join(h.css("*::text").getall()).strip() for h in sel.css("h1")],
            "h2_count": len(sel.css("h2")),
            "meta_refresh": sel.css('meta[http-equiv="refresh"]::attr(content)').get() or "",
            "img_missing_alt": len(sel.xpath("//img[not(@alt)]")),
            "jsonld_types": sel.xpath('//script[@type="application/ld+json"]/text()').re(r'"@type"\s*:\s*"([^"]+)"'),
            "word_count": len(" ".join(sel.xpath("//body//text()[not(ancestor::script) and not(ancestor::style)]").getall()).split()),
        })
        links = []
        for href in sel.css("a::attr(href)").getall():
            absu, _ = urldefrag(urljoin(url, href.strip()))
            p = urlparse(absu)
            if p.scheme not in ("http", "https"):
                continue
            links.append(absu)
        item["links_internal"] = sorted({l for l in links if urlparse(l).netloc == self.host})
        item["links_external"] = sorted({l for l in links if urlparse(l).netloc != self.host})
        yield item

        for l in item["links_internal"]:
            if l.lower().endswith(SKIP_EXT) or "/admin" in l or "/api/" in l:
                continue
            if l not in self.seen:
                self.seen.add(l)
                yield scrapy.Request(l, callback=self.parse, cb_kwargs={"referer": url})
