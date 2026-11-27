import re

files = ['dist/index.html', 'dist/fr/index.html', 'dist/en/index.html']
for path in files:
    print('=' * 50)
    print('FILE:', path)
    with open(path, encoding='utf-8') as f:
        content = f.read()
    
    lang_m = re.findall(r'<html\s+lang="([^"]*)"', content)
    print('HTML Lang:', lang_m)
    
    title_m = re.findall(r'<title>(.*?)</title>', content)
    print('Title:', title_m)
    
    desc_m = re.findall(r'<meta\s+name="description"\s+content="([^"]*)"', content)
    print('Description:', desc_m)
    
    canon_m = re.findall(r'<link\s+rel="canonical"\s+href="([^"]*)"', content)
    print('Canonical:', canon_m)
    
    hreflangs = re.findall(r'<link\s+rel="alternate"\s+hreflang="([^"]*)"\s+href="([^"]*)"', content)
    print('Hreflangs:', hreflangs)
    
    h1_m = re.findall(r'<h1[^>]*>(.*?)</h1>', content, re.DOTALL)
    print('H1 text:', [h.strip() for h in h1_m])

