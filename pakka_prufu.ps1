# ============================================================================
# Pakkar skref_fyrir_skref/ í EINA staka HTML-skrá (til að senda í síma/vinum)
# Keyrsla: hægri-smella -> "Run with PowerShell" eða í PowerShell: .\pakka_prufu.ps1
# ============================================================================
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$indexPath = Join-Path $root 'index.html'
$outPath = Join-Path $root 'skref_fyrir_skref_stakt.html'

$html = [System.IO.File]::ReadAllText($indexPath, [System.Text.UTF8Encoding]::new($false))

# 1. Inline <link rel="stylesheet" href="..." />
$cssRegex = [regex]'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>'
$html = $cssRegex.Replace($html, {
  param($m)
  $rel = ($m.Groups[1].Value -replace '\?.*$', '') -replace '/', '\'
  $cssFile = Join-Path $root $rel
  $cssText = [System.IO.File]::ReadAllText($cssFile, [System.Text.UTF8Encoding]::new($false))
  return "<style>`n$cssText`n  </style>"
})

# 2. Inline all <script src="..."></script> tags in exact order
$jsRegex = [regex]'<script\s+src="([^"]+)"></script>'
$html = $jsRegex.Replace($html, {
  param($m)
  $rel = ($m.Groups[1].Value -replace '\?.*$', '') -replace '/', '\'
  $jsFile = Join-Path $root $rel
  $jsText = [System.IO.File]::ReadAllText($jsFile, [System.Text.UTF8Encoding]::new($false))
  $jsText = $jsText -replace '</script>', '<\/script>'
  return "<script>`n// --- $rel ---`n$jsText`n</script>"
})

# 3. Inline assets/cardtest.png og assets/jonas_sheet.png sem data URI svo stök skrá virki 100% án assets/ möppu!
foreach ($assetRel in @('assets/cardtest.png', 'assets/jonas_sheet.png', 'assets/jonas_small.png')) {
  $assetFile = Join-Path $root ($assetRel -replace '/', '\')
  if (Test-Path $assetFile) {
    $b64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($assetFile))
    $html = $html.Replace($assetRel, "data:image/png;base64,$b64")
  }
}

[System.IO.File]::WriteAllText($outPath, $html, [System.Text.UTF8Encoding]::new($false))
Write-Host "Tilbúið! Stök HTML-skrá vistuð í: $outPath" -ForegroundColor Green
