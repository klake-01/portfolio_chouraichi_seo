import json

with open('reports/performance/latest/mobile_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

print("--- ACCESSIBILITY AUDITS < 1 ---")
for ref in d['categories']['accessibility']['auditRefs']:
    k = ref['id']
    audit = d['audits'].get(k, {})
    if audit.get('score') is not None and audit.get('score') < 1:
        print(f"  {k}: score={audit.get('score')} | {audit.get('title')}")
        for it in audit.get('details', {}).get('items', []):
            print("    node:", it.get('node', {}).get('snippet'))

print("\n--- PERFORMANCE OPPORTUNITIES & DIAGNOSTICS ---")
for ref in d['categories']['performance']['auditRefs']:
    k = ref['id']
    audit = d['audits'].get(k, {})
    if audit.get('score') is not None and audit.get('score') < 0.9:
        print(f"  {k:30}: score={audit.get('score')} | display={audit.get('displayValue')}")
