$utf8 = [System.Text.Encoding]::UTF8

# =========================================================================
# 1. FIX CHAPTER 8
# =========================================================================
$ch8 = [System.IO.File]::ReadAllText('chapter_8.html', $utf8)

# Fix unescaped <script> tag at line 2767
$ch8 = $ch8.Replace('תגיות `<script>`', 'תגיות `&lt;script&gt;`')

# Fix handleOptionClick to support both Format A and Format B
$oldHandlerCh8 = @'
        function handleOptionClick(button, isCorrect, expText) {
            const parent = button.closest('.q-item-box');
            if (!parent) return;

            const buttons = parent.querySelectorAll('.q-option-btn');
            const feedbackEl = parent.querySelector('.q-feedback-box');

            if (isCorrect) {
                buttons.forEach(btn => {
                    btn.disabled = true;
                    if (btn !== button) btn.style.opacity = '0.5';
                });
                button.className = 'q-option-btn correct';
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>כל הכבוד, תשובה נכונה! 🎉</b><br>' + expText;
                }
            } else {
                button.className = 'q-option-btn incorrect';
                button.disabled = true;
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>תשובה לא נכונה. נסו שוב או עיינו בהסבר:</b><br>' + expText;
                }
            }
            if (window.MathJax && MathJax.typesetPromise) {
                MathJax.typesetPromise([feedbackEl]).catch(err => console.log(err.message));
            }
        }
'@

$newUniversalHandler = @'
        function handleOptionClick(button, isCorrect, expOrTargetId) {
            const parent = button.closest('.q-item-box');
            if (!parent) return;

            const buttons = parent.querySelectorAll('.q-option-btn');
            const targetEl = expOrTargetId ? document.getElementById(expOrTargetId) : null;

            if (targetEl) {
                // Format B: Dedicated option explanation box by ID
                parent.querySelectorAll('[id*="_opt"]').forEach(el => el.classList.add('hidden'));
                targetEl.classList.remove('hidden');

                buttons.forEach(btn => {
                    btn.disabled = true;
                    btn.classList.remove('hover:bg-slate-50', 'border-slate-200');
                    const icon = btn.querySelector('.opt-icon');
                    if (btn === button) {
                        if (isCorrect) {
                            btn.classList.add('bg-emerald-50', 'border-emerald-500', 'text-emerald-900', 'font-medium');
                            if (icon) {
                                icon.textContent = '✅';
                                icon.classList.remove('opacity-0');
                            }
                        } else {
                            btn.classList.add('bg-rose-50', 'border-rose-500', 'text-rose-900');
                            if (icon) {
                                icon.textContent = '❌';
                                icon.classList.remove('opacity-0');
                            }
                        }
                    } else {
                        btn.style.opacity = '0.6';
                    }
                });

                if (typeof triggerMathRender === 'function') {
                    triggerMathRender(targetEl);
                }
            } else {
                // Format A: Injected feedback box
                const feedbackEl = parent.querySelector('.q-feedback-box');

                if (isCorrect) {
                    buttons.forEach(btn => {
                        btn.disabled = true;
                        if (btn !== button) btn.style.opacity = '0.5';
                    });
                    button.className = 'q-option-btn correct';
                    if (feedbackEl) {
                        feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-medium block animate-fadeIn';
                        feedbackEl.innerHTML = '<b>כל הכבוד, תשובה נכונה! 🎉</b><br>' + (expOrTargetId || '');
                    }
                } else {
                    button.className = 'q-option-btn incorrect';
                    button.disabled = true;
                    if (feedbackEl) {
                        feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs font-medium block animate-fadeIn';
                        feedbackEl.innerHTML = '<b>תשובה לא נכונה. נסו שוב או עיינו בהסבר:</b><br>' + (expOrTargetId || '');
                    }
                }

                if (feedbackEl && typeof triggerMathRender === 'function') {
                    triggerMathRender(feedbackEl);
                }
            }
        }
'@

if ($ch8.Contains($oldHandlerCh8)) {
    $ch8 = $ch8.Replace($oldHandlerCh8, $newUniversalHandler)
    Write-Host "Updated handleOptionClick in chapter_8.html"
} else {
    Write-Host "WARNING: Could not find exact oldHandlerCh8 in chapter_8.html"
}

[System.IO.File]::WriteAllText('chapter_8.html', $ch8, $utf8)
Write-Host "chapter_8.html written successfully"


# =========================================================================
# 2. FIX CHAPTER 6
# =========================================================================
$ch6 = [System.IO.File]::ReadAllText('chapter_6.html', $utf8)

# Fix unescaped tags and accidental alerts
$ch6 = $ch6.Replace('`search.php?q=<script>...`', '`search.php?q=&lt;script&gt;...`')
$ch6 = $ch6.Replace('#<img src=x onerror=alert(1)>', '#&lt;img src=x onerror=alert(1)&gt;')
$ch6 = $ch6.Replace('תגיות כגון `<script>` או `<img>`', 'תגיות כגון `&lt;script&gt;` או `&lt;img&gt;`')
$ch6 = $ch6.Replace('`<script> let name = "$input"; </script>`', '`&lt;script&gt; let name = "$input"; &lt;/script&gt;`')
$ch6 = $ch6.Replace('תגיות `<script>alert(1)</script>`', 'תגיות `&lt;script&gt;alert(1)&lt;/script&gt;`')
$ch6 = $ch6.Replace('להזריק תגית `<script>`', 'להזריק תגית `&lt;script&gt;`')
$ch6 = $ch6.Replace('<img \ src=x \ onerror=alert(document.domain)>', '&lt;img \ src=x \ onerror=alert(document.domain)&gt;')
$ch6 = $ch6.Replace('`<img src=x onerror=...>`', '`&lt;img src=x onerror=...&gt;`')
$ch6 = $ch6.Replace('`</a><script>`', '`&lt;/a&gt;&lt;script&gt;`')
$ch6 = $ch6.Replace('`<script>` או `<img onerror=...>`', '`&lt;script&gt;` או `&lt;img onerror=...&gt;`')

# Fix Hebrew quote syntax errors in chapter 6
$ch6 = $ch6.Replace("נשלפת ע''י פקודת ret", "נשלפת על ידי פקודת ret")
$ch6 = $ch6.Replace("מגאדג''ט אחד למשנהו", "מגאדג\'ט אחד למשנהו")
$ch6 = $ch6.Replace("בגאדג''ט pop rdi; ret", "בגאדג\'ט pop rdi; ret")
$ch6 = $ch6.Replace("(שנשלטת ע''י התוקף)", "(שנשלטת על ידי התוקף)")

# Update handleOptionClick in chapter 6
$oldHandlerCh6 = @'
        function handleOptionClick(button, isCorrect, expText) {
            const parent = button.closest('.q-item-box');
            if (!parent) return;

            const buttons = parent.querySelectorAll('.q-option-btn');
            const feedbackEl = parent.querySelector('.q-feedback-box');

            if (isCorrect) {
                buttons.forEach(btn => {
                    btn.disabled = true;
                    if (btn !== button) btn.style.opacity = '0.5';
                });
                button.className = 'q-option-btn correct';
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>כל הכבוד, תשובה נכונה! 🎉</b><br>' + expText;
                }
            } else {
                button.className = 'q-option-btn incorrect';
                button.disabled = true;
                if (feedbackEl) {
                    feedbackEl.className = 'q-feedback-box mt-3 p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs font-medium block animate-fadeIn';
                    feedbackEl.innerHTML = '<b>תשובה לא נכונה. נסו שוב או עיינו בהסבר:</b><br>' + expText;
                }
            }
            if (window.MathJax && MathJax.typesetPromise) {
                MathJax.typesetPromise([feedbackEl]).catch(err => console.log(err.message));
            }
        }
'@

if ($ch6.Contains($oldHandlerCh6)) {
    $ch6 = $ch6.Replace($oldHandlerCh6, $newUniversalHandler)
    Write-Host "Updated handleOptionClick in chapter_6.html"
} else {
    Write-Host "WARNING: Could not find exact oldHandlerCh6 in chapter_6.html"
}

[System.IO.File]::WriteAllText('chapter_6.html', $ch6, $utf8)
Write-Host "chapter_6.html written successfully"
