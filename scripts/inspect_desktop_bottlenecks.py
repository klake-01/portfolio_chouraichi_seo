import json

with open(r'C:\Users\HP\Downloads\desktop perfprmance.json', 'r', encoding='utf-8') as f:
    desk = json.load(f)

# Inspect long tasks
print("--- LONG TASKS IN DESKTOP ---")
long_tasks = desk['audits'].get('long-tasks', {})
for item in long_tasks.get('details', {}).get('items', [])[:10]:
    print(f"  duration: {item.get('duration')} ms | startTime: {item.get('startTime')} ms | url: {item.get('url')}")

# Inspect third party summary
print("\n--- THIRD PARTY SUMMARY ---")
tp = desk['audits'].get('third-party-summary', {})
for item in tp.get('details', {}).get('items', []):
    print(f"  entity: {item.get('entity')} | transferSize: {item.get('transferSize')/1024:.1f} KB | blockingTime: {item.get('blockingTime')} ms")

# Inspect render blocking resources
print("\n--- RENDER BLOCKING ---")
rb = desk['audits'].get('render-blocking-resources', {})
for item in rb.get('details', {}).get('items', []):
    print(f"  url: {item.get('url')} | wastedMs: {item.get('wastedMs')}")

# Inspect fonts
print("\n--- FONT DISPLAY ---")
fd = desk['audits'].get('font-display', {})
for item in fd.get('details', {}).get('items', []):
    print(f"  url: {item.get('url')} | wastedMs: {item.get('wastedMs')}")

