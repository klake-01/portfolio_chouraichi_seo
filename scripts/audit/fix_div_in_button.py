"""Codemod: inside <button>...</button> JSX, turn <div> into <span> (phrasing content only).

A <span> keeps the layout when it gets `block` (if its className has no display utility yet).
Usage: python scripts/audit/fix_div_in_button.py src/pages/BookCallPage.tsx [...]
"""
import re
import sys

DISPLAY = re.compile(r'\b(flex|inline-flex|grid|inline-grid|block|inline-block|inline|hidden|contents)\b')


def fix_div_open(tag: str) -> str:
    tag = tag.replace('<div', '<span', 1)
    m = re.search(r'className=(["{`])', tag)
    if not m:
        return tag.replace('<span', '<span className="block"', 1)
    # static string className
    sm = re.search(r'className="([^"]*)"', tag)
    if sm and not DISPLAY.search(sm.group(1)):
        tag = tag.replace(sm.group(0), f'className="block {sm.group(1)}"', 1)
    tm = re.search(r'className=\{`([^`]*)`\}', tag)
    if tm and not DISPLAY.search(tm.group(1)):
        tag = tag.replace(tm.group(0), 'className={`block ' + tm.group(1) + '`}', 1)
    return tag


def transform(src: str) -> tuple[str, int]:
    out, i, changes = [], 0, 0
    for m in re.finditer(r'<button\b', src):
        pass
    pos = 0
    pattern = re.compile(r'<button\b.*?</button>', re.S)
    for m in pattern.finditer(src):
        out.append(src[pos:m.start()])
        block = m.group(0)
        # open tags (multi-line safe: up to the first unbraced '>')
        new_block = []
        j = 0
        for dm in re.finditer(r'<div\b(?:[^>{]|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})*?/?>', block):
            new_block.append(block[j:dm.start()])
            new_block.append(fix_div_open(dm.group(0)))
            j = dm.end()
            changes += 1
        new_block.append(block[j:])
        block = ''.join(new_block).replace('</div>', '</span>')
        out.append(block)
        pos = m.end()
    out.append(src[pos:])
    return ''.join(out), changes


if __name__ == '__main__':
    for path in sys.argv[1:]:
        text = open(path, encoding='utf-8').read()
        new, n = transform(text)
        if n:
            open(path, 'w', encoding='utf-8', newline='').write(new)
        print(f'{path}: {n} div(s) -> span')
