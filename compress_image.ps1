Add-Type -AssemblyName System.Drawing

$sourcePath = "Gemini_Generated_Image_2ke3452ke3452ke3.png"
$outputPath = "hero-bg.jpg"

$srcImage = [System.Drawing.Image]::FromFile((Resolve-Path $sourcePath))
Write-Output "Original Size: $($srcImage.Width) x $($srcImage.Height)"

$targetWidth = 1600
$targetHeight = [int]($srcImage.Height * ($targetWidth / $srcImage.Width))

$destImage = New-Object System.Drawing.Bitmap $targetWidth, $targetHeight
$graphics = [System.Drawing.Graphics]::FromImage($destImage)
$graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

$graphics.DrawImage($srcImage, 0, 0, $targetWidth, $targetHeight)

$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]75)

$destImage.Save($outputPath, $codec, $encoderParams)

$graphics.Dispose()
$destImage.Dispose()
$srcImage.Dispose()

$fileInfo = Get-Item $outputPath
Write-Output "Compressed JPEG Size: $($fileInfo.Length) bytes ($([math]::Round($fileInfo.Length / 1KB, 1)) KB)"

$bytes = [System.IO.File]::ReadAllBytes((Resolve-Path $outputPath))
$b64 = [System.Convert]::ToBase64String($bytes)
[System.IO.File]::WriteAllText("hero_b64.txt", $b64, [System.Text.Encoding]::UTF8)
Write-Output "Base64 Length: $($b64.Length) chars"
