import re

with open("chapter_5.html", "r", encoding="utf-8") as f:
    text = f.read()

print("--- PTE MATCHES ---")
for m in re.finditer(r".{0,30}\bPTE\b.{0,30}", text, re.IGNORECASE):
    print(m.group(0))

print("\n--- RID MATCHES ---")
for m in re.finditer(r".{0,20}\bRID\b.{0,20}", text):
    print(m.group(0))

print("\n--- 'בספר' MATCHES ---")
for m in re.finditer(r".{0,30}בספר.{0,30}", text):
    print(m.group(0))
