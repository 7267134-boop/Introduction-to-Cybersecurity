import os
import re

patterns = [
    re.compile(r'מדריך\s*הלמידה'),
    re.compile(r'מדריך\s*למידה'),
    re.compile(r'במדריך'),
    re.compile(r'ספר\s*הקורס'),
    re.compile(r'בספר\s*הקורס'),
    re.compile(r'בספר\b'),
    re.compile(r'עמודים?\s*\d+'),
    re.compile(r'עמ[\'׳]\s*\d+'),
    re.compile(r'בספר\s*הלימוד'),
    re.compile(r'איור\s*\d+\.\d+\s*במדריך')
]

targets = []
# chapter 1 & 2
targets.append('chapter_1.html')
targets.append('chapter_2.html')

# slices in scratch/ch2 and scratch
for root, dirs, files in os.walk('scratch'):
    for f in files:
        if f.endswith('.html') and not f.endswith('backup.html'):
            targets.append(os.path.join(root, f))

for target in targets:
    if not os.path.exists(target):
        continue
    with open(target, 'r', encoding='utf-8', errors='ignore') as fp:
        lines = fp.readlines()
    
    matches_found = []
    for idx, line in enumerate(lines, 1):
        for pat in patterns:
            m = pat.search(line)
            if m:
                matches_found.append((idx, m.group(0), line.strip()))
                break
    
    if matches_found:
        print(f"=== {target} ({len(matches_found)} matches) ===")
        for line_num, match_str, text in matches_found:
            # truncate text if too long
            disp_text = text if len(text) < 120 else text[:115] + '...'
            print(f"  L{line_num} [{match_str}]: {disp_text}")
