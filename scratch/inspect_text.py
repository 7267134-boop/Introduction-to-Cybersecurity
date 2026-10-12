# -*- coding: utf-8 -*-
import io, re

with io.open("chapter_1.html", "r", encoding="utf-8") as f:
    text = f.read()

terms = [
    "FIPS",
    "FIPS 199",
    "max(C",
    "המחומש",
    "מחומש",
    "מדוע אבטחת מידע היא אתגר כה מורכב",
    "RFC 2828",
    "Passive",
    "Active",
    "Usurpation",
    "Deception",
    "Disruption",
    "Disclosure",
    "Saltzer",
    "Schroeder",
    "סלצר",
    "Common Criteria",
    "EAL",
    "הבטחה והערכה",
    "ISOC",
    "ITU-T",
    "ITU",
    "העברת סיכון",
    "קבלה, הימנעות",
    "SIEM",
    "SOC",
    "PRF_K",
    "LPWA",
    "קרקהופס",
    "Kerckhoff",
    "עזיבת עובד",
    "ספר",
    "מדריך",
    "מדריך הלמידה",
    "ספר הקורס",
    "ספר הלימוד"
]

print("=== INSPECTION RESULTS ===")
for t in terms:
    cnt = len(re.findall(re.escape(t), text, re.IGNORECASE))
    print(f"{t}: {cnt}")
