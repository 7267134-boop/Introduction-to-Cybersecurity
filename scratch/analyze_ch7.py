import re

with open('chapter_7.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(f"Total lines: {len(lines)}")

for i, line in enumerate(lines):
    # Check for tab buttons or tab content wrappers
    if 'id="tab-' in line or 'showTab(' in line or 'class="tab-content' in line or '<main' in line or '</main>' in line or '<section' in line:
        if any(keyword in line for keyword in ['id="tab-', 'class="tab-content', '<main', '</main>']):
            print(f"Line {i+1}: {line.strip()[:100]}")
