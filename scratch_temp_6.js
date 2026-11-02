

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


// Flashcards state for chapter 6
if (typeof flashcardsData === 'undefined') {
  window.flashcardsData = {};
}
if (typeof currentCardIdx === 'undefined') {
  window.currentCardIdx = {};
}

window.flashcardsData[6] = [{"term": "כיצד Stack Canary מזהה גלישת חוצץ?", "def": "הכנרית מונחת במחסנית לפני כתובת החזרה. כל גלישה מהחוצץ הדורסת את כתובת החזרה חייבת לדרוס קודם את הכנרית. שינוי בערכה גורם לקריסת התוכנית המבוקרת במקום להרצת קוד תוקף."}, {"term": "כיצד ROP עוקף את מנגנון DEP/NX?", "def": "DEP מונע הרצת קוד שנכתב במחסנית. ב-ROP התוקף אינו מזריק קוד חדש, אלא משרשר כתובות של מקטעי קוד קיימים וחוקיים בספריות המערכת (Gadgets) המסתיימים ב-ret."}, {"term": "מדוע Prepared Statements מונע לחלוטין SQLi?", "def": "כי מנוע מסד הנתונים מקמפל את השאילתה ומקבע את המבנה הלוגי שלה מראש. קלט המשתמש מועבר כפרמטר נתונים טהור ולעולם אינו יכול להשפיע על המבנה הלוגי."}, {"term": "ההבדל בין Stored XSS ל-Reflected XSS", "def": "ב-Stored XSS הקוד הזדוני נשמר במסד הנתונים של האתר ופוגע בכל מי שצופה בעמוד. ב-Reflected הקוד מוחדר בקישור זדוני ומוחזר מידית מהשרת רק למי שלחץ עליו."}, {"term": "כיצד נוצרת פגיעות TOCTOU?", "def": "כאשר קיימת הפרדה בזמן בין בדיקת ההרשאה לפעולה (Check) לבין ביצוע הפעולה בפועל (Use). התוקף מחליף את הקובץ התמים בקובץ מערכת רגיש בחלון הזמן שביניהן."}, {"term": "מדוע ASLR יעיל יותר כאשר מופעל DEP?", "def": "כי ללא DEP תוקף יכול להשתמש ב-NOP Sled ולהמר על כתובת במחסנית. השילוב ביניהם מחייב ניחוש כתובת מדויקת מתוך מיליארדי אפשרויות ללא יכולת להריץ קוד מוזרק."}];
window.currentCardIdx[6] = 0;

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
