import re

with open('scratch/ch3/modal_and_sims.html', 'r', encoding='utf-8') as f:
    text = f.read()

matches = re.findall(r'<div id="(sim-[^"]+)"', text)
print("Found simulators in modal_and_sims.html:")
for m in matches:
    print(" -", m)
