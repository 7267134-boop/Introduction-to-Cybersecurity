[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# ==========================================
# FIX CHAPTER 2
# ==========================================
Write-Output "Processing chapter_2.html..."
$c2 = [System.IO.File]::ReadAllText("chapter_2.html", [System.Text.Encoding]::UTF8)

# Find positions
$modesEndStr = "</section> <!-- End of tab-modes -->"
$idxModesEnd = $c2.IndexOf($modesEndStr) + $modesEndStr.Length

$auth1StartStr = '<!-- TAB 6 PART 1: Hash and MAC -->'
$idxAuth1Start = $c2.IndexOf($auth1StartStr)

$auth1EndStr = '</section> <!-- End of tab-auth-1 -->'
$idxAuth1End = $c2.IndexOf($auth1EndStr) + $auth1EndStr.Length

$asymStartStr = '<!-- TAB 4: Asymmetric Key -->'
$idxAsymStart = $c2.IndexOf($asymStartStr)

$asymEndStr = '</section> <!-- End of tab-asymmetric -->'
$idxAsymEnd = $c2.IndexOf($asymEndStr) + $asymEndStr.Length

$auth2StartStr = '<!-- TAB 6 PART 2: Certs -->'
$idxAuth2Start = $c2.IndexOf($auth2StartStr)

$mainCloseStr = "</main>"
$idxMainClose = $c2.IndexOf($mainCloseStr)
$idxAuth2End = $c2.LastIndexOf("</section>", $idxMainClose) + "</section>".Length

# Slices
$c2_part1 = $c2.Substring(0, $idxModesEnd)
$c2_asym = $c2.Substring($idxAsymStart, $idxAsymEnd - $idxAsymStart)
$c2_auth1 = $c2.Substring($idxAuth1Start, $idxAuth1End - $idxAuth1Start)
$c2_auth2 = $c2.Substring($idxAuth2Start, $idxAuth2End - $idxAuth2Start)
$c2_partEnd = $c2.Substring($idxAuth2End)

# Adjust Asym block
$c2_asym = [System.Text.RegularExpressions.Regex]::Replace($c2_asym, '<!-- TAB 4: Asymmetric Key -->', '<!-- TAB 5: Asymmetric Key -->')

# Asym bottom buttons
$oldAsymBtnsRegex = '<div class="w-full flex justify-between items-center pb-8 relative z-50">[\s\S]*?</section> <!-- End of tab-asymmetric -->'
$newAsymBtns = @'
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

$c2_asym = [System.Text.RegularExpressions.Regex]::Replace($c2_asym, $oldAsymBtnsRegex, $newAsymBtns)

# Adjust Auth1 block: change to tab-auth, remove closing section
$c2_auth1 = [System.Text.RegularExpressions.Regex]::Replace($c2_auth1, '<!-- TAB 6 PART 1: Hash and MAC -->\s*<section id="tab-auth-1"', '<!-- TAB 6: Authentication, Integrity & Certificates -->`r`n            <section id="tab-auth"')
$c2_auth1 = [System.Text.RegularExpressions.Regex]::Replace($c2_auth1, '\s*</section>\s*<!-- End of tab-auth-1 -->', '')

# Adjust Auth2 block: remove opening section & redundant div, update bottom buttons
$c2_auth2 = [System.Text.RegularExpressions.Regex]::Replace($c2_auth2, '<!-- TAB 6 PART 2: Certs -->\s*<section id="tab-auth-2" class="tab-content animate-fade-in">\s*<div\s+class="content-wrapper overflow-hidden clear-both w-full block bg-white px-6 md:px-10 pb-6 md:pb-10 pt-4 md:pt-6 rounded-3xl shadow-sm mb-8">', '')

$oldAuth2BtnsRegex = '<div class="w-full flex justify-between items-center pb-8 relative z-50">[\s\S]*?</section>'
$newAuthBtns = @'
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

$c2_auth2 = [System.Text.RegularExpressions.Regex]::Replace($c2_auth2, $oldAuth2BtnsRegex, $newAuthBtns)

# Script in c2_partEnd
$oldC2ScriptRegex = 'function showTab\(tabId\) \{[\s\S]*?if \(window\.innerWidth < 1024\) \{[\s\S]*?\}[\s\S]*?\}'
$newC2Script = @'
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

$c2_partEnd = [System.Text.RegularExpressions.Regex]::Replace($c2_partEnd, $oldC2ScriptRegex, $newC2Script)

$c2_final = $c2_part1 + "`r`n`r`n            " + $c2_asym + "`r`n`r`n            " + $c2_auth1 + "`r`n`r`n" + $c2_auth2 + $c2_partEnd
[System.IO.File]::WriteAllText("chapter_2.html", $c2_final, [System.Text.Encoding]::UTF8)
Write-Output "Chapter 2 successfully rewritten!"

# ==========================================
# FIX CHAPTER 3
# ==========================================
Write-Output "Processing chapter_3.html..."
$c3 = [System.IO.File]::ReadAllText("chapter_3.html", [System.Text.Encoding]::UTF8)

# In chapter_3.html:
# 1. tab-mfa-1 opening tag -> <section id="tab-mfa" class="tab-content active w-full">
# 2. remove closing tag of tab-mfa-1
# 3. mod-2: remove <section id="mod-2" class="tab-content w-full"> and its bottom buttons and </section>
# 4. cut tab-mfa-2 and tab-mfa-3 from after tab-attacks and place them inside tab-mfa (before sim-authfactors or after mod-2)
# Let's inspect chapter_3 structure cleanly:
# Currently in chapter_3:
# lines 113 to 285: tab-mfa-1
# lines 289 to 464: mod-2
# lines 466 to 592: tab-storage
# lines 594 to 727: tab-attacks
# lines 732 to 847: tab-mfa-2 (smart cards)
# lines 852 to 969: tab-mfa-3 (biometrics)
# lines 971 to 1008: tab-otp
# lines 1010 to 1057: tab-needham
# lines 1059 to 1220: tab-kerberos

# Locate markers in c3:
$mfa1Start = $c3.IndexOf('<section id="tab-mfa-1"')
$mfa1End = $c3.IndexOf('</section> <!-- End of tab-mfa-1 -->') + '</section> <!-- End of tab-mfa-1 -->'.Length

$mod2Start = $c3.IndexOf('<section id="mod-2"')
$mod2End = $c3.IndexOf('</section>', $mod2Start) + '</section>'.Length

$storageStart = $c3.IndexOf('<section id="tab-storage"')
$storageEnd = $c3.IndexOf('</section>', $storageStart) + '</section>'.Length

$attacksStart = $c3.IndexOf('<section id="tab-attacks"')
$attacksEnd = $c3.IndexOf('</section> <!-- End of tab-attacks -->') + '</section> <!-- End of tab-attacks -->'.Length

$mfa2Start = $c3.IndexOf('<section id="tab-mfa-2"')
$mfa2End = $c3.IndexOf('</section> <!-- End of tab-mfa-2 -->') + '</section> <!-- End of tab-mfa-2 -->'.Length

$mfa3Start = $c3.IndexOf('<section id="tab-mfa-3"')
$mfa3End = $c3.IndexOf('</section>', $mfa3Start) + '</section>'.Length

$otpStart = $c3.IndexOf('<section id="tab-otp"')
$otpEnd = $c3.IndexOf('</section>', $otpStart) + '</section>'.Length

$needhamStart = $c3.IndexOf('<section id="tab-needham"')
$needhamEnd = $c3.IndexOf('</section>', $needhamStart) + '</section>'.Length

$kerberosStart = $c3.IndexOf('<section id="tab-kerberos"')
$c3_mainClose = $c3.IndexOf('</main>')
$kerberosEnd = $c3.LastIndexOf('</section>', $c3_mainClose) + '</section>'.Length

$c3_header_before = $c3.Substring(0, $mfa1Start)
$c3_mfa1 = $c3.Substring($mfa1Start, $mfa1End - $mfa1Start)
$c3_mod2 = $c3.Substring($mod2Start, $mod2End - $mod2Start)
$c3_storage = $c3.Substring($storageStart, $storageEnd - $storageStart)
$c3_attacks = $c3.Substring($attacksStart, $attacksEnd - $attacksStart)
$c3_mfa2 = $c3.Substring($mfa2Start, $mfa2End - $mfa2Start)
$c3_mfa3 = $c3.Substring($mfa3Start, $mfa3End - $mfa3Start)
$c3_otp = $c3.Substring($otpStart, $otpEnd - $otpStart)
$c3_needham = $c3.Substring($needhamStart, $needhamEnd - $needhamStart)
$c3_kerberos = $c3.Substring($kerberosStart, $kerberosEnd - $kerberosStart)
$c3_tail = $c3.Substring($kerberosEnd)

# Now assemble a unified Tab 1: tab-mfa
# In c3_mfa1: change id="tab-mfa-1" to id="tab-mfa"
$c3_mfa1 = [System.Text.RegularExpressions.Regex]::Replace($c3_mfa1, '<section id="tab-mfa-1" class="tab-content active w-full">', '<section id="tab-mfa" class="tab-content active w-full">')
# remove simulation container and closing section from mfa1 so we can place it at end of Tab 1
$c3_mfa1 = [System.Text.RegularExpressions.Regex]::Replace($c3_mfa1, '<div id="deep-sim-authfactors-container"[\s\S]*?</section> <!-- End of tab-mfa-1 -->', '')

# In c3_mod2: remove <section id="mod-2"...> and </section> and its bottom buttons
$c3_mod2_content = [System.Text.RegularExpressions.Regex]::Replace($c3_mod2, '<section id="mod-2"[\s\S]*?<div class="content-wrapper max-w-5xl mx-auto p-4 md:p-8 space-y-8">', '')
$c3_mod2_content = [System.Text.RegularExpressions.Regex]::Replace($c3_mod2_content, '<div class="flex justify-between items-center max-w-5xl mx-auto mt-12[\s\S]*?</section>', '')

# In c3_mfa2: remove <section id="tab-mfa-2"...> and </section> <!-- End of tab-mfa-2 -->
$c3_mfa2_content = [System.Text.RegularExpressions.Regex]::Replace($c3_mfa2, '<section id="tab-mfa-2"[\s\S]*?<div class="content-wrapper max-w-5xl mx-auto p-4 md:p-8 space-y-8">', '')
$c3_mfa2_content = [System.Text.RegularExpressions.Regex]::Replace($c3_mfa2_content, '\s*</div>\s*</section> <!-- End of tab-mfa-2 -->', '')

# In c3_mfa3: remove <section id="tab-mfa-3"...> and </section>
$c3_mfa3_content = [System.Text.RegularExpressions.Regex]::Replace($c3_mfa3, '<section id="tab-mfa-3"[\s\S]*?<div class="content-wrapper max-w-5xl mx-auto p-4 md:p-8 space-y-8">', '')
$c3_mfa3_content = [System.Text.RegularExpressions.Regex]::Replace($c3_mfa3_content, '\s*</div>\s*</section>', '')

# Combine all into tab-mfa:
$tab_mfa_bottom = @'
                <!-- SIMULATION 1: Authentication Factors Matrix -->
                <div id="deep-sim-authfactors-container" class="my-8 w-full"></div>
            </div>
            
            <div class="flex justify-between items-center max-w-5xl mx-auto mt-12 pt-6 border-t border-slate-200 pb-8 px-4 md:px-0">
                <div></div>
                <button class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" onclick="showTab('tab-storage')">
                    <span>הבא: אחסון סיסמאות</span>
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                </button>
            </div>
        </section> <!-- End of tab-mfa -->
'@

$unified_tab_mfa = $c3_mfa1 + "`r`n`r`n" + $c3_mfa2_content + "`r`n`r`n" + $c3_mfa3_content + "`r`n`r`n" + $c3_mod2_content + "`r`n`r`n" + $tab_mfa_bottom

# Tab 2: tab-storage buttons
# Make sure previous is tab-mfa and next is tab-attacks
$storageBtns = @'
            <div class="flex justify-between items-center max-w-5xl mx-auto mt-12 pt-6 border-t border-slate-200 pb-8 px-4 md:px-0">
                <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2" onclick="showTab('tab-mfa')">
                    <svg class="h-5 w-5 rotate-180" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                    <span>הקודם: גורמי אימות ו-MFA</span>
                </button>
                <button class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" onclick="showTab('tab-attacks')">
                    <span>הבא: תקיפות והגנות סיסמה</span>
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                </button>
            </div>
        </section>
'@
$c3_storage = [System.Text.RegularExpressions.Regex]::Replace($c3_storage, '<div class="flex justify-between[\s\S]*?</section>', $storageBtns)

# Tab 3: tab-attacks buttons
# Make sure previous is tab-storage and next is tab-otp
$attacksBtns = @'
            <div class="flex justify-between items-center max-w-5xl mx-auto mt-12 pt-6 border-t border-slate-200 pb-8 px-4 md:px-0">
                <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2" onclick="showTab('tab-storage')">
                    <svg class="h-5 w-5 rotate-180" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                    <span>הקודם: אחסון סיסמאות</span>
                </button>
                <button class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" onclick="showTab('tab-otp')">
                    <span>הבא: סיסמאות חד-פעמיות (OTP)</span>
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                </button>
            </div>
        </section> <!-- End of tab-attacks -->
'@
$c3_attacks = [System.Text.RegularExpressions.Regex]::Replace($c3_attacks, '<div class="flex justify-between[\s\S]*?</section> <!-- End of tab-attacks -->', $attacksBtns)

# Tab 4: tab-otp buttons
# Make sure previous is tab-attacks and next is tab-needham
$otpBtns = @'
            <div class="flex justify-between items-center max-w-5xl mx-auto mt-12 pt-6 border-t border-slate-200 pb-8 px-4 md:px-0">
                <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2" onclick="showTab('tab-attacks')">
                    <svg class="h-5 w-5 rotate-180" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                    <span>הקודם: תקיפות והגנות סיסמה</span>
                </button>
                <button class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" onclick="showTab('tab-needham')">
                    <span>הבא: פרוטוקול Needham-Schroeder</span>
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                </button>
            </div>
        </section>
'@
$c3_otp = [System.Text.RegularExpressions.Regex]::Replace($c3_otp, '<div class="flex justify-between[\s\S]*?</section>', $otpBtns)

# Tab 5: tab-needham buttons
# Make sure previous is tab-otp and next is tab-kerberos
$needhamBtns = @'
            <div class="flex justify-between items-center max-w-5xl mx-auto mt-12 pt-6 border-t border-slate-200 pb-8 px-4 md:px-0">
                <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2" onclick="showTab('tab-otp')">
                    <svg class="h-5 w-5 rotate-180" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                    <span>הקודם: סיסמאות חד-פעמיות (OTP)</span>
                </button>
                <button class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" onclick="showTab('tab-kerberos')">
                    <span>הבא: אימות מרחוק (Kerberos)</span>
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                </button>
            </div>
        </section>
'@
$c3_needham = [System.Text.RegularExpressions.Regex]::Replace($c3_needham, '<div class="flex justify-between[\s\S]*?</section>', $needhamBtns)

# Tab 6: tab-kerberos buttons
# Make sure previous is tab-needham and next is chapter_4.html
$kerberosBtns = @'
            <div class="flex justify-between items-center max-w-5xl mx-auto mt-12 pt-6 border-t border-slate-200 pb-8 px-4 md:px-0">
                <button class="px-6 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold hover:bg-slate-300 transition-all shadow-sm flex items-center gap-2" onclick="showTab('tab-needham')">
                    <svg class="h-5 w-5 rotate-180" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                    <span>הקודם: פרוטוקול Needham-Schroeder</span>
                </button>
                <a class="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2" href="chapter_4.html">
                    <span>המשך לפרק 4: בקרת גישה</span>
                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path clip-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" fill-rule="evenodd"></path>
                    </svg>
                </a>
            </div>
        </section>
'@
$c3_kerberos = [System.Text.RegularExpressions.Regex]::Replace($c3_kerberos, '<div class="flex justify-between[\s\S]*?</section>', $kerberosBtns)

# Update showTab in c3_tail
$newC3Script = @'
function showTab(tabId) {
            document.querySelectorAll('.tab-content').forEach(el => {
                el.classList.remove('active');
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
$oldC3ScriptRegex = 'function showTab\(tabId\) \{[\s\S]*?document\.querySelector\(''main''\)\.scrollTo\(\{ top: 0, behavior: ''smooth'' \}\);\s*\}'
$c3_tail = [System.Text.RegularExpressions.Regex]::Replace($c3_tail, $oldC3ScriptRegex, $newC3Script)

# Reassemble Chapter 3
$c3_final = $c3_header_before + $unified_tab_mfa + "`r`n`r`n" + $c3_storage + "`r`n`r`n" + $c3_attacks + "`r`n`r`n" + $c3_otp + "`r`n`r`n" + $c3_needham + "`r`n`r`n" + $c3_kerberos + $c3_tail

[System.IO.File]::WriteAllText("chapter_3.html", $c3_final, [System.Text.Encoding]::UTF8)
Write-Output "Chapter 3 successfully rewritten!"
