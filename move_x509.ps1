$ErrorActionPreference = "Stop"

$c3Path = "chapter_3.html"
$c2Path = "chapter_2.html"

$c3 = [IO.File]::ReadAllText($c3Path, [Text.Encoding]::UTF8)
$c2 = [IO.File]::ReadAllText($c2Path, [Text.Encoding]::UTF8)

# Find tab-x509 in chapter_3
$x509Start = $c3.IndexOf("<section class=`"tab-content hidden`" id=`"tab-x509`"")
if ($x509Start -eq -1) {
    Write-Host "tab-x509 not found in chapter 3"
    exit 1
}

# The section goes until </main> or next <section
$x509End = $c3.IndexOf("</main>", $x509Start)
if ($x509End -eq -1) { $x509End = $c3.Length }

$x509Html = $c3.Substring($x509Start, $x509End - $x509Start)
$innerStart = $x509Html.IndexOf(">") + 1
$innerHtml = $x509Html.Substring($innerStart).Trim()
# Remove </section> if it exists at the end
if ($innerHtml.EndsWith("</section>")) {
    $innerHtml = $innerHtml.Substring(0, $innerHtml.Length - 10)
}

# Now inject it into chapter 2 right before <div id="sim-container-hashreq"
$simIndex = $c2.IndexOf("<div id=`"sim-container-hashreq`"")
if ($simIndex -eq -1) {
    Write-Host "sim-container-hashreq not found in chapter 2"
    exit 1
}

$c2New = $c2.Substring(0, $simIndex) + "`n<!-- Merged X.509 from Chapter 3 -->`n" + $innerHtml + "`n" + $c2.Substring($simIndex)
[IO.File]::WriteAllText($c2Path, $c2New, [Text.Encoding]::UTF8)

Write-Host "Successfully moved X.509 to chapter 2!"
