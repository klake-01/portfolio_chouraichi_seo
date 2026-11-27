import json

with open(r'C:\Users\HP\Downloads\mobile performance.json', 'r', encoding='utf-8') as f:
    mob = json.load(f)

# Look at network requests in order
nr = mob['audits']['network-requests']['details']['items']
print("MOBILE REQUEST WATERFALL (First 20 requests):")
for r in nr[:20]:
    start = r.get('networkRequestTime', 0)
    end = r.get('networkEndTime', 0)
    dur = end - start
    url = r.get('url', '')
    if len(url) > 60:
        url = '...' + url[-57:]
    print(f"  [{start:7.1f} - {end:7.1f} | {dur:6.1f}ms] {r.get('resourceType',''):8} {r.get('transferSize',0)/1024:6.1f}KB {url}")

print(f"\nTotal Requests: {len(nr)}")
total_bytes = sum(r.get('transferSize', 0) for r in nr)
print(f"Total Bytes Transferred: {total_bytes / (1024*1024):.2f} MB")

# Check trace items if available
print("\n--- TIMINGS IN AUDITS ---")
for k in ['first-contentful-paint', 'largest-contentful-paint', 'speed-index', 'interactive', 'total-blocking-time']:
    a = mob['audits'].get(k, {})
    print(f"  {k:25}: numeric={a.get('numericValue')} display={a.get('displayValue')}")

