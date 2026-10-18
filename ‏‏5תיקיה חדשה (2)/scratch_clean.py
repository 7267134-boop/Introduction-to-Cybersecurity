import re
import os

path = r'c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום\chapter_11.html'

try:
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
except UnicodeDecodeError:
    with open(path, 'r', encoding='windows-1255') as f:
        content = f.read()

# Replace sim 1
content = re.sub(r'<!-- Simulation Logic -->.*?</div>\s*</article>', 
                 r'<!-- Simulation Logic -->\n                        <div id="qa-vs-sec-sim"></div>\n                        <script src="assets/js/sim_11_1.js"></script>\n                    </div>\n                </article>', 
                 content, flags=re.DOTALL)

# Replace sim 2
content = re.sub(r'<!-- Simulation 2 Logic -->.*?</div>\s*</article>', 
                 r'<!-- Simulation 2 Logic -->\n                        <div id="sim-11-2-container"></div>\n                        <script src="assets/js/sim_11_2.js"></script>\n                    </div>\n                </article>', 
                 content, flags=re.DOTALL)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print("HTML cleaned and saved as UTF-8.")
