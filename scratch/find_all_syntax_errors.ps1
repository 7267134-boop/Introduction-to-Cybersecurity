$c = [System.IO.File]::ReadAllText("chapter_6.html")

# Find all onclick attributes
$regex = [regex]'onclick="([^"]*)"'
$matches = $regex.Matches($c)

Write-Host "Found $($matches.Count) onclick attributes"

$problematic = @()
for ($i = 0; $i -lt $matches.Count; $i++) {
    $m = $matches[$i]
    $js = $m.Groups[1].Value
    # Check for quotes inside quotes or unescaped quotes
    # For example, if there is a single quote inside a single-quoted string
    # Let's see: does it have '' or \' or unescaped '
    if ($js -match "handleOptionClick") {
        # Check if argument parsing works
        # Try to see if it starts with handleOptionClick(this, (true|false), '...')
        if ($js -match "^handleOptionClick\(this,\s*(true|false),\s*'(.*)'\)$") {
            $inner = $matches[2]
            # If inner contains unescaped '
            # In $inner, check for any '
            if ($inner -match "'") {
                Write-Host "SYNTAX ERROR in onclick (inner single quotes): $js"
                $problematic += $js
            }
        } elseif ($js -notmatch "^handleOptionClick\(this,\s*(true|false),\s*'[a-zA-Z0-9_]+'\)$") {
            Write-Host "UNUSUAL onclick: $js"
        }
    }
}
Write-Host "Total problematic: $($problematic.Count)"
