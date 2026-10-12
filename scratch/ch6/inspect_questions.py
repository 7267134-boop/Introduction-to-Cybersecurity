import re

with open('scratch/ch6/questions_repo.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's find all open questions:
# Each open question starts with <details class="group bg-white ... border border-emerald-200 ...
pattern = re.compile(
    r'(<details class="[^"]*bg-emerald-50/20[^"]*">.*?'
    r'<summary[^>]*>(.*?)</summary>.*?'
    r'🎯 שאלת הרקע והדילמה:</strong>\s*(.*?)</p>)',
    re.DOTALL
)

matches = pattern.findall(text)
print(f'Total matches: {len(matches)}')
for i, (full, summary, dilemma) in enumerate(matches):
    clean_summary = ' '.join(re.sub(r'<[^>]+>', ' ', summary).split())
    clean_dilemma = ' '.join(re.sub(r'<[^>]+>', ' ', dilemma).split())
    print(f'--- Q{i+1} ---')
    print('Current Summary:', clean_summary)
    print('Dilemma Prompt :', clean_dilemma)
