

// Unified navigation helper
function navigateToLocalFile(url, newTab) {
  try {
    if (newTab) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = url;
    }
  } catch (e) {
    window.location.href = url;
  }
}
window.navigateToLocalFile = navigateToLocalFile;


// Flashcards state for chapter 3
if (typeof flashcardsData === 'undefined') {
  window.flashcardsData = {};
}
if (typeof currentCardIdx === 'undefined') {
  window.currentCardIdx = {};
}

window.flashcardsData[3] = [{"term": "כיצד Salt מנטרל טבלאות קשת?", "def": "מאחר שה-Salt ייחודי ואקראי לכל משתמש, תוקף אינו יכול להשתמש בטבלה אחת מוכנה מראש לכל המשתמשים, ונאלץ לחשב טבלה שלמה מחדש עבור כל משתמש בנפרד."}, {"term": "משמעות הנוסחה N / (n+1) בחיפוש סיסמאות", "def": "כאשר n משתמשים בוחרים סיסמה מתוך מרחב N, התוקף מנחש סיסמאות מול כל המשתמשים במקביל. תוחלת הניסיונות עד לפריצה הראשונה קטנה פי n+1 מחיפוש על משתמש בודד."}, {"term": "כיצד עובד מסנן בלום (Bloom Filter)?", "def": "הוא ממפה מילים למערך ביטים באמצעות מספר פונקציות Hash שונות. אם כל הביטים דלוקים - המילה כנראה קיימת (ייתכן False Positive); אם לפחות ביט אחד כבוי - המילה בוודאות אינה קיימת."}, {"term": "מדוע פרוטוקול אתגר-תגובה עמיד לשידור חוזר?", "def": "משום שהאתגר R הוא מספר אקראי חד-פעמי (Nonce). גם אם תוקף מקליט את התשובה f(K, R), השרת יבחר אתגר שונה לחלוטין באימות הבא והתשובה המוקלטת תידחה."}, {"term": "כיצד שרשרת למפורט מאפשרת סיסמה חד-פעמית?", "def": "האימות מתחיל מ-P0 = f^n(p) ומתקדם אחורה. השרת שומר את האיבר האחרון שאומת, וכאשר הלקוח שולח את האיבר הקודם, השרת מפעיל עליו f פעם אחת ומוודא התאמה."}, {"term": "ההבדל בין שגיאות ביומטריות FAR ו-FRR", "def": "FAR היא שגיאה של אישור מתחזה (סיכון אבטחתי חמור); FRR היא שגיאה של דחיית מורשה (פגיעה בנוחות). EER היא נקודת האיזון שבה שתיהן שוות."}];
window.currentCardIdx[3] = 0;

if (typeof updateCardUI === 'undefined') {
  window.updateCardUI = function(cNum) {
    const data = window.flashcardsData[cNum];
    if (!data) return;
    const idx = window.currentCardIdx[cNum];
    const item = data[idx];
    const termEl = document.getElementById('fc-term-' + cNum);
    const defEl = document.getElementById('fc-def-' + cNum);
    const counterEl = document.getElementById('fc-counter-' + cNum);
    const btnEl = document.getElementById('fc-reveal-btn-' + cNum);
    if (termEl) termEl.textContent = item.term;
    if (defEl) {
      defEl.textContent = item.def;
      defEl.classList.add('hidden');
    }
    if (btnEl) btnEl.textContent = "הצג הגדרה 💡";
    if (counterEl) counterEl.textContent = `כרטיס ${idx + 1} מתוך ${data.length}`;
  };

  window.toggleCard = function(cNum) {
    const defEl = document.getElementById('fc-def-' + cNum);
    const btnEl = document.getElementById('fc-reveal-btn-' + cNum);
    if (!defEl || !btnEl) return;
    if (defEl.classList.contains('hidden')) {
      defEl.classList.remove('hidden');
      btnEl.textContent = "הסתר הגדרה 🙈";
    } else {
      defEl.classList.add('hidden');
      btnEl.textContent = "הצג הגדרה 💡";
    }
  };

  window.nextCard = function(cNum) {
    const data = window.flashcardsData[cNum];
    if (!data) return;
    window.currentCardIdx[cNum] = (window.currentCardIdx[cNum] + 1) % data.length;
    window.updateCardUI(cNum);
  };

  window.prevCard = function(cNum) {
    const data = window.flashcardsData[cNum];
    if (!data) return;
    window.currentCardIdx[cNum] = (window.currentCardIdx[cNum] - 1 + data.length) % data.length;
    window.updateCardUI(cNum);
  };
}
