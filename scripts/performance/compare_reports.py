import json
import os
import sys

def parse_report(path):
    if not os.path.exists(path):
        return None
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    cats = data.get('categories', {})
    auds = data.get('audits', {})
    return {
        'perf': int(cats.get('performance', {}).get('score', 0) * 100),
        'a11y': int(cats.get('accessibility', {}).get('score', 0) * 100),
        'bp': int(cats.get('best-practices', {}).get('score', 0) * 100),
        'seo': int(cats.get('seo', {}).get('score', 0) * 100),
        'fcp': auds.get('first-contentful-paint', {}).get('displayValue', 'N/A'),
        'lcp': auds.get('largest-contentful-paint', {}).get('displayValue', 'N/A'),
        'tbt': auds.get('total-blocking-time', {}).get('displayValue', 'N/A'),
        'cls': auds.get('cumulative-layout-shift', {}).get('displayValue', 'N/A'),
        'si': auds.get('speed-index', {}).get('displayValue', 'N/A'),
    }

base_mob = parse_report('reports/performance/baseline/mobile_performance_baseline.json')
late_mob = parse_report('reports/performance/latest/mobile_performance_latest.json')

base_desk = parse_report('reports/performance/baseline/desktop_performance_baseline.json')
late_desk = parse_report('reports/performance/latest/desktop_performance_latest.json')

print("=" * 80)
print(f"{'METRIC':<20} | {'BASE MOBILE':<12} | {'FINAL MOBILE':<12} | {'BASE DESKTOP':<12} | {'FINAL DESKTOP':<12}")
print("-" * 80)

def fmt(obj, key):
    return str(obj.get(key, 'N/A')) if obj else 'N/A'

metrics = [
    ('Performance', 'perf'),
    ('Accessibility', 'a11y'),
    ('Best Practices', 'bp'),
    ('SEO', 'seo'),
    ('FCP', 'fcp'),
    ('LCP', 'lcp'),
    ('TBT', 'tbt'),
    ('CLS', 'cls'),
    ('Speed Index', 'si'),
]

for label, k in metrics:
    bm = fmt(base_mob, k)
    lm = fmt(late_mob, k)
    bd = fmt(base_desk, k)
    ld = fmt(late_desk, k)
    print(f"{label:<20} | {bm:<12} | {lm:<12} | {bd:<12} | {ld:<12}")

print("=" * 80)

