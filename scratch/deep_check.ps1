# Deep check for the 9 missing terms - English only to avoid encoding issues

$checks = @(
    @{ File="chapter_1.html"; Terms=@("Insider","insider","Outsider","outsider","Internal"); Desc="Ch1: Insider attack" },
    @{ File="chapter_2.html"; Terms=@("man in the middle","Man in the Middle","Man-in-the-Middle","MITM","man-in-the-middle"); Desc="Ch2: MITM attack" },
    @{ File="chapter_3.html"; Terms=@("cross-realm","Cross-realm","cross realm","Cross Realm","inter-realm"); Desc="Ch3: Cross-realm Kerberos" },
    @{ File="chapter_4.html"; Terms=@("convert channel","covert channel","Covert Channel","covert","Convert Channel"); Desc="Ch4: Covert channels" },
    @{ File="chapter_5.html"; Terms=@("Canary","canary","stack cookie","Stack Cookie","cookie"); Desc="Ch5: Canary" },
    @{ File="chapter_5.html"; Terms=@("ASLR","aslr","Address Space Layout","randomization"); Desc="Ch5: ASLR" },
    @{ File="chapter_6.html"; Terms=@("same origin","Same Origin","same-origin","Same-Origin","SOP"); Desc="Ch6: Same origin" },
    @{ File="chapter_8.html"; Terms=@("Sniffing","sniffing","sniff","Sniff","sniffer","Sniffer"); Desc="Ch8: Sniffing" },
    @{ File="chapter_8.html"; Terms=@("Syn attack","SYN attack","syn attack","SYN Attack","SYN flood","syn flood","SYN","syn"); Desc="Ch8: SYN attack" }
)

foreach ($check in $checks) {
    $text = [System.IO.File]::ReadAllText($check.File, [System.Text.Encoding]::UTF8)
    $foundTerms = @()
    
    foreach ($term in $check.Terms) {
        if ($text.Contains($term)) {
            $foundTerms += $term
        }
    }
    
    if ($foundTerms.Count -gt 0) {
        Write-Output "FOUND - $($check.Desc) => $($foundTerms -join ', ')"
    } else {
        Write-Output "MISSING - $($check.Desc)"
    }
}
