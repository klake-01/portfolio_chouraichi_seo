import json
import os

def analyze(path, label):
    if not os.path.exists(path):
        print(f"File not found: {path}")
        return
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    print(f"================== {label} ==================")
    print("Requested URL:", data.get("requestedUrl"))
    print("Final URL:", data.get("finalDisplayedUrl"))
    print("Lighthouse Version:", data.get("lighthouseVersion"))
    print("User Agent:", data.get("environment", {}).get("userAgent"))
    
    cats = data.get("categories", {})
    for k, v in cats.items():
        print(f"Category [{v.get('title')}]: {int(v.get('score', 0) * 100)}")
    
    audits = data.get("audits", {})
    metrics = [
        'first-contentful-paint',
        'largest-contentful-paint',
        'speed-index',
        'total-blocking-time',
        'cumulative-layout-shift',
        'interactive',
        'mainthread-work-breakdown',
        'bootup-time',
        'total-byte-weight',
        'dom-size'
    ]
    print("\n--- Key Metrics ---")
    for m in metrics:
        if m in audits:
            a = audits[m]
            print(f"  {m:26}: score={str(a.get('score')):4} | display={a.get('displayValue')} | numeric={a.get('numericValue')}")

    print("\n--- Failed / Warning Audits ---")
    for k, a in audits.items():
        score = a.get("score")
        if score is not None and score < 0.9 and score != 0:
            print(f"  [WARN] {k:35}: score={score} | {a.get('displayValue', '')} | {a.get('title')}")
        elif score == 0:
            print(f"  [FAIL] {k:35}: score=0 | {a.get('displayValue', '')} | {a.get('title')}")

    print("\n--- Layout Shifts Details ---")
    cls_audit = audits.get("layout-shifts", {})
    if "details" in cls_audit and "items" in cls_audit["details"]:
        for item in cls_audit["details"]["items"]:
            print("  Shift item:", item.get("score"), item.get("node", {}).get("snippet"))

    print("\n--- Accessibility Failures ---")
    for k, a in audits.items():
        if a.get("score") == 0 and "accessibility" in a.get("id", ""):
            print(f"  A11Y FAIL {k}: {a.get('title')} -> {a.get('displayValue', '')}")

    # Contrast & Labels in A11y
    color_contrast = audits.get("color-contrast", {})
    if color_contrast.get("score") == 0:
        print("\n--- Color Contrast Failures ---")
        items = color_contrast.get("details", {}).get("items", [])
        for it in items:
            node = it.get("node", {})
            print(f"  Contrast: {node.get('snippet')} | Selector: {node.get('selector')} | Explanation: {node.get('explanation')}")

    label_names = audits.get("label-content-name-mismatch", {})
    if label_names.get("score") == 0:
        print("\n--- Label Content Name Mismatch ---")
        items = label_names.get("details", {}).get("items", [])
        for it in items:
            node = it.get("node", {})
            print(f"  Mismatch: {node.get('snippet')} | Selector: {node.get('selector')}")

    print("\n--- Largest Network Requests ---")
    net_reqs = audits.get("network-requests", {}).get("details", {}).get("items", [])
    sorted_reqs = sorted(net_reqs, key=lambda x: x.get("transferSize", 0), reverse=True)
    for r in sorted_reqs[:10]:
        print(f"  {r.get('transferSize', 0)/1024:8.1f} KB | {r.get('resourceType', ''):10} | {r.get('url', '')[:80]}")

analyze('c:/Users/HP/Downloads/mobile performance.json', 'MOBILE REPORT')
print("\n" + "#" * 60 + "\n")
analyze('c:/Users/HP/Downloads/desktop perfprmance.json', 'DESKTOP REPORT')

