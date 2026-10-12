import json

transcript_path = r"C:\Users\72671\.gemini\antigravity-ide\brain\26142189-16f8-4e60-8b6e-4e020eac6e1c\.system_generated\logs\transcript.jsonl"

with open(transcript_path, "r", encoding="utf-8") as f:
    for line in f:
        obj = json.loads(line)
        if obj.get("type") == "USER_INPUT":
            content = obj.get("content", "")
            if "הקריפטוגרפיה" in content or "SB" in content or "2.1" in content:
                print(f"Found input length: {len(content)}")
                # save to file
                with open(r"c:\Users\72671\Desktop\מבוא לאבטחת המרחב המקוון\סיכום\scratch\ch2\prompt6_extracted.txt", "w", encoding="utf-8") as out:
                    out.write(content)
                print("Saved to prompt6_extracted.txt")
                break
