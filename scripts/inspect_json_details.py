import json

with open(r'C:\Users\HP\Downloads\mobile performance.json', 'r', encoding='utf-8') as f:
    mob = json.load(f)

with open(r'C:\Users\HP\Downloads\desktop perfprmance.json', 'r', encoding='utf-8') as f:
    desk = json.load(f)

def print_audit_details(name, data):
    print(f"\n==================== {name} ====================")
    audits = data['audits']
    
    # 1. LCP Element
    lcp_elem = audits.get('largest-contentful-paint-element', {})
    print("--- LCP ELEMENT ---")
    items = lcp_elem.get('details', {}).get('items', [])
    for it in items:
        node = it.get('node', {})
        print(f"Node: {node.get('snippet')} | Selector: {node.get('selector')} | nodeLabel: {node.get('nodeLabel')}")

    # 2. Main Thread Breakdown
    mt = audits.get('mainthread-work-breakdown', {})
    print("\n--- MAIN THREAD WORK BREAKDOWN ---")
    for it in mt.get('details', {}).get('items', []):
        print(f"  {it.get('groupLabel', it.get('group')):30}: {it.get('duration', 0):.1f} ms")

    # 3. Bootup Time (Execution Time by Script)
    bootup = audits.get('bootup-time', {})
    print("\n--- TOP SCRIPTS BY EXECUTION TIME ---")
    for it in bootup.get('details', {}).get('items', [])[:10]:
        print(f"  {it.get('url')[:70]:70} | exec: {it.get('scripting', 0):.1f} ms | parse: {it.get('scriptParseCompile', 0):.1f} ms | total: {it.get('total', 0):.1f} ms")

    # 4. Network Requests Top By Transfer Size
    nr = audits.get('network-requests', {})
    print("\n--- TOP NETWORK REQUESTS BY TRANSFER SIZE ---")
    items = sorted(nr.get('details', {}).get('items', []), key=lambda x: x.get('transferSize', 0), reverse=True)
    for it in items[:15]:
        print(f"  {it.get('url')[:70]:70} | {it.get('resourceType', 'unknown'):10} | size: {it.get('transferSize', 0)/1024:.1f} KB | time: {it.get('networkEndTime', 0) - it.get('networkRequestTime', 0):.1f} ms | prio: {it.get('priority')}")

    # 5. Layout Shifts (CLS)
    ls = audits.get('layout-shifts', {})
    print("\n--- LAYOUT SHIFTS ---")
    for it in ls.get('details', {}).get('items', []):
        print(f"  Score: {it.get('score')} | Node: {it.get('node', {}).get('snippet')}")

print_audit_details("MOBILE REPORT", mob)
print_audit_details("DESKTOP REPORT", desk)

