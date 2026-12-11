# Vygeneruje ikony aplikace (modrý čtverec #0a84ff, žlutý blesk #ffd60a), bez průhlednosti a bez zaoblení.
# Spuštění: powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$pts = @(@(56,10), @(24,56), @(46,56), @(40,90), @(76,40), @(53,40), @(62,10))
function New-Icon([int]$size, [string]$file) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#0a84ff'))
    $poly = foreach ($p in $pts) { New-Object System.Drawing.PointF(($p[0] * $size / 100.0), ($p[1] * $size / 100.0)) }
    $g.FillPolygon((New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#ffd60a'))), [System.Drawing.PointF[]]$poly)
    $g.Dispose()
    $bmp.Save((Join-Path $root $file), [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
}
New-Icon 180 'apple-touch-icon.png'
New-Icon 192 'icon-192.png'
New-Icon 512 'icon-512.png'
