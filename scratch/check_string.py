import os

def search_text():
    files = ['chapter_1.html', 'chapter_2.html', 'chapter_3.html', 'chapter_4.html', 'chapter_5.html', 'chapter_6.html', 'chapter_7.html', 'chapter_8.html', 'index.html']
    target = 'בניית מודל ההגנה הארגוני'
    for f in files:
        if os.path.exists(f):
            with open(f, 'r', encoding='utf-8', errors='ignore') as fp:
                content = fp.read()
                if target in content:
                    print(f"Found in {f} ({len(content)} bytes)")
                else:
                    print(f"Not in {f}")

if __name__ == '__main__':
    search_text()
