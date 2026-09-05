[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

# Locate sections by their markers
$idxModesEnd = $content.IndexOf("</section> <!-- End of tab-modes -->")
if ($idxModesEnd -lt 0) { throw "Could not find End of tab-modes" }
$idxModesEnd += "</section> <!-- End of tab-modes -->".Length

$idxAuth1Start = $content.IndexOf('<!-- TAB 6 PART 1: Hash and MAC -->')
if ($idxAuth1Start -lt 0) { throw "Could not find TAB 6 PART 1" }

$idxAuth1End = $content.IndexOf('</section> <!-- End of tab-auth-1 -->')
if ($idxAuth1End -lt 0) { throw "Could not find End of tab-auth-1" }
$idxAuth1End += '</section> <!-- End of tab-auth-1 -->'.Length

$idxAsymStart = $content.IndexOf('<!-- TAB 4: Asymmetric Key -->')
if ($idxAsymStart -lt 0) { throw "Could not find TAB 4: Asymmetric Key" }

$idxAsymEnd = $content.IndexOf('</section> <!-- End of tab-asymmetric -->')
if ($idxAsymEnd -lt 0) { throw "Could not find End of tab-asymmetric" }
$idxAsymEnd += '</section> <!-- End of tab-asymmetric -->'.Length

$idxAuth2Start = $content.IndexOf('<!-- TAB 6 PART 2: Certs -->')
if ($idxAuth2Start -lt 0) { throw "Could not find TAB 6 PART 2: Certs" }

$idxMain = $content.IndexOf('</main>')
$idxAuth2Close = $content.LastIndexOf('</section>', $idxMain)
$idxAuth2End = $idxAuth2Close + '</section>'.Length

Write-Output "Modes End: $idxModesEnd"
Write-Output "Auth1 Start: $idxAuth1Start, End: $idxAuth1End"
Write-Output "Asym Start: $idxAsymStart, End: $idxAsymEnd"
Write-Output "Auth2 Start: $idxAuth2Start, End: $idxAuth2End"

# Extract text parts
$partBeforeModesEnd = $content.Substring(0, $idxModesEnd)
$asymBlock = $content.Substring($idxAsymStart, $idxAsymEnd - $idxAsymStart)
$auth1Block = $content.Substring($idxAuth1Start, $idxAuth1End - $idxAuth1Start)
$auth2Block = $content.Substring($idxAuth2Start, $idxAuth2End - $idxAuth2Start)
$partAfterAuth2 = $content.Substring($idxAuth2End)

# Update asymBlock:
# Replace header if needed or add standard header
# Update bottom buttons
$asymBlock = [System.Text.RegularExpressions.Regex]::Replace($asymBlock, '<!-- TAB 4: Asymmetric Key -->\s*<section id="tab-asymmetric" class="tab-content animate-fade-in">\s*<div\s+class="content-wrapper overflow-hidden clear-both w-full block bg-white px-6 md:px-10 pb-6 md:pb-10 pt-4 md:pt-6 rounded-3xl shadow-sm mb-8">', 
@'
            <!-- TAB 5: Asymmetric Key -->
            <section id="tab-asymmetric" class="tab-content animate-fade-in">
                <div
                    class="content-wrapper overflow-hidden clear-both w-full block bg-white px-6 md:px-10 pb-6 md:pb-10 pt-4 md:pt-6 rounded-3xl shadow-sm mb-8">
                    <header class="mb-8 border-b border-slate-200 pb-4">
                        <div class="inline-block bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full mb-2">פרק 2 • סעיף 2.5</div>
                        <h1 class="text-3xl md:text-4xl font-black text-slate-900">הצפנה א-סימטרית ומפתחות</h1>
                        <p class="text-slate-500 text-sm mt-1">פתרון בעיית הפצת המפתחות, אלגוריתם RSA, חילופי מפתחות Diffie-Hellman</p>
                    </header>
'@)

$newAsymButtons = @'
                <!-- Tab-asymmetric footer nav -->
                <div style="clear: both; width: 100%; height: 1px;"></div>
                <hr class="border-slate-300 my-8 w-full opacity-75">
                <div class="w-full flex justify-between items-center pb-8 relative z-50">
                    <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2" onclick="showTab('tab-modes')">
                        <svg class="h-5 w-5 rotate-180" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                        </svg>
                        <span>הקודם: מצבי פעולה של צופני גוש</span>
                    </button>
                    <button class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" onclick="showTab('tab-auth')">
                        <span>הבא: אימות, שלמות ותעודות</span>
                        <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                        </svg>
                    </button>
                </div>
            </section> <!-- End of tab-asymmetric -->
'@

$asymBlock = [System.Text.RegularExpressions.Regex]::Replace($asymBlock, '<!-- Tab-asymmetric footer nav -->[\s\S]*?</section> <!-- End of tab-asymmetric -->', $newAsymButtons)

# Clean auth1Block and auth2Block to merge into single tab-auth
# In auth1Block, replace opening section
$auth1Block = [System.Text.RegularExpressions.Regex]::Replace($auth1Block, '<!-- TAB 6 PART 1: Hash and MAC -->\s*<section id="tab-auth-1" class="tab-content animate-fade-in">\s*<div\s+class="content-wrapper overflow-hidden clear-both w-full block bg-white px-6 md:px-10 pb-6 md:pb-10 pt-4 md:pt-6 rounded-3xl shadow-sm mb-8">', 
@'
            <!-- TAB 6: Authentication, Integrity & Certificates -->
            <section id="tab-auth" class="tab-content animate-fade-in">
                <div
                    class="content-wrapper overflow-hidden clear-both w-full block bg-white px-6 md:px-10 pb-6 md:pb-10 pt-4 md:pt-6 rounded-3xl shadow-sm mb-8">
                    <header class="mb-8 border-b border-slate-200 pb-4">
                        <div class="inline-block bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full mb-2">פרק 2 • סעיף 2.6</div>
                        <h1 class="text-3xl md:text-4xl font-black text-slate-900">אימות, שלמות ותעודות</h1>
                        <p class="text-slate-500 text-sm mt-1">פונקציות גיבוב (Hash), קודי אימות הודעה (MAC), חתימות דיגיטליות ותשתיות מפתח ציבורי (PKI)</p>
                    </header>
'@)

# Remove the closing of tab-auth-1:
$auth1Block = [System.Text.RegularExpressions.Regex]::Replace($auth1Block, '\s*</section>\s*<!-- End of tab-auth-1 -->', '')

# In auth2Block, remove opening section and outer div
$auth2Block = [System.Text.RegularExpressions.Regex]::Replace($auth2Block, '<!-- TAB 6 PART 2: Certs -->\s*<section id="tab-auth-2" class="tab-content animate-fade-in">\s*<div\s+class="content-wrapper overflow-hidden clear-both w-full block bg-white px-6 md:px-10 pb-6 md:pb-10 pt-4 md:pt-6 rounded-3xl shadow-sm mb-8">', '')

# Replace bottom buttons of auth2Block:
$newAuthButtons = @'
                <div style="clear: both; width: 100%; height: 1px;"></div>
                <hr class="border-slate-300 my-8 w-full opacity-75">
                <div class="w-full flex justify-between items-center pb-8 relative z-50">
                    <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2" onclick="showTab('tab-asymmetric')">
                        <svg class="h-5 w-5 rotate-180" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                        </svg>
                        <span>הקודם: הצפנה א-סימטרית ומפתחות</span>
                    </button>
                    <a class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" href="chapter_3.html">
                        <span>המשך לפרק 3: בקרת כניסה (אימות)</span>
                        <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                        </svg>
                    </a>
                </div>
            </section> <!-- End of tab-auth -->
'@

$auth2Block = [System.Text.RegularExpressions.Regex]::Replace($auth2Block, '<div class="w-full flex justify-between items-center pb-8 relative z-50">[\s\S]*?</section>', $newAuthButtons)

# Also update the showTab script in partAfterAuth2
$newShowTab = @'
        function showTab(tabId) {
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('active-nav');
            });
            
            const targetTab = document.getElementById(tabId);
            const targetBtn = document.getElementById('btn-' + tabId);
            if (targetTab) targetTab.classList.add('active');
            if (targetBtn) targetBtn.classList.add('active-nav');

            document.querySelector('main').scrollTo({ top: 0, behavior: 'smooth' });

            if (window.innerWidth < 1024) {
                document.body.classList.add('sidebar-collapsed');
            }
        }
'@

$partAfterAuth2 = [System.Text.RegularExpressions.Regex]::Replace($partAfterAuth2, 'function showTab\(tabId\) \{[\s\S]*?if \(window\.innerWidth < 1024\) \{[\s\S]*?\}[\s\S]*?\}', $newShowTab)

# Reassemble
$finalContent = $partBeforeModesEnd + "`r`n`r`n" + $asymBlock + "`r`n`r`n" + $auth1Block + "`r`n`r`n" + $auth2Block + $partAfterAuth2

[System.IO.File]::WriteAllText("chapter_2.html", $finalContent, [System.Text.Encoding]::UTF8)
Write-Output "Successfully restructured chapter_2.html!"
