import os

base_dir = r"c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום"
ch2_dir = os.path.join(base_dir, "scratch", "ch2")

files = [
    "sidebar_and_head.html",
    "tab1_fundamentals.html",
    "tab2_classical.html",
    "tab3_symmetric.html",
    "tab4_modes.html",
    "tab5_asymmetric.html",
    "tab6_auth.html",
    "tab7_exercises.html",
]

content_parts = []

for f in files:
    path = os.path.join(ch2_dir, f)
    with open(path, "r", encoding="utf-8") as fp:
        content_parts.append(fp.read())

# Add closing tags for the container div and main tag
content_parts.append("\n        </div>\n    </main>\n")

# Add modal and scripts
modal_path = os.path.join(ch2_dir, "modal_and_sims.html")
with open(modal_path, "r", encoding="utf-8") as fp:
    content_parts.append(fp.read())

full_html = "\n".join(content_parts)

out_path = os.path.join(base_dir, "chapter_2.html")
with open(out_path, "w", encoding="utf-8") as fp:
    fp.write(full_html)

print(f"Successfully assembled chapter_2.html! Total length: {len(full_html)} characters.")
