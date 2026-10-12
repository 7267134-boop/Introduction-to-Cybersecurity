import os
import glob
import re

for filepath in sorted(glob.glob("chapter_*.html")):
    if "bak" in filepath or "backup" in filepath or "overhauled" in filepath:
        continue
    with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()
    
    tabs = re.findall(r'id=["\'](tab-[^"\']+)["\']', content)
    svgs = len(re.findall(r'<svg', content, re.IGNORECASE))
    sims = re.findall(r'id=["\'](sim-wrapper-[^"\']+)["\']', content)
    questions = re.findall(r'class=["\'][^"\']*mcq-card[^"\']*["\']', content)
    open_q = re.findall(r'class=["\'][^"\']*open-q-card[^"\']*["\']', content)
    
    # Check for visual aids or diagrams
    diagram_matches = re.findall(r'(עזר|תרשים|דיאגרמה|המחשה)\s*([0-9\.\א-\ת]+)', content)
    
    print(f"File: {filepath}")
    print(f"  Size: {len(content):,} chars")
    print(f"  Tabs ({len(tabs)}): {tabs}")
    print(f"  SVG tags: {svgs}")
    print(f"  Simulations ({len(sims)}): {sims}")
    print(f"  MCQs: {len(questions)}, Open: {len(open_q)}")
    print(f"  Diagram mentions: {len(diagram_matches)}")
    print("-" * 50)
