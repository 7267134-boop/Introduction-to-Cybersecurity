import re

tab1_path = r'scratch\ch2\tab1_fundamentals.html'
va1a_path = r'scratch\ch2\va2_1a.html'
va1b_path = r'scratch\ch2\va2_1b.html'

with open(tab1_path, 'r', encoding='utf-8') as f:
    tab1 = f.read()

with open(va1a_path, 'r', encoding='utf-8') as f:
    va1a = f.read()

with open(va1b_path, 'r', encoding='utf-8') as f:
    va1b = f.read()

# Replace GRAPHICAL AID 2
old_aid2_pattern = re.compile(
    r'<!-- GRAPHICAL AID 2: KERCKHOFFS PRINCIPLE FLOWCHART -->.*?</div>\s*</div>\s*(?=<!-- 4 CRITICAL REASONS FOR KERCKHOFFS -->)',
    re.DOTALL
)

if not old_aid2_pattern.search(tab1):
    print("ERROR: old_aid2_pattern not found!")
    exit(1)

tab1_new = old_aid2_pattern.sub(va1a + "\n\n                        ", tab1)

# Insert va1b right before <!-- 4. SHANNON'S CONFUSION & DIFFUSION -->
target = '<!-- 4. SHANNON\'S CONFUSION & DIFFUSION -->'
if target not in tab1_new:
    print("ERROR: target for va1b not found!")
    exit(1)

tab1_new = tab1_new.replace(target, va1b + "\n\n                    " + target)

with open(tab1_path, 'w', encoding='utf-8') as f:
    f.write(tab1_new)

print("SUCCESS: Injected VA2.1a and VA2.1b into tab1_fundamentals.html")
