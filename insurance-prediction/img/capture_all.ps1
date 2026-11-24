$Chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$Dir = Split-Path -Parent $MyInvocation.MyCommand.Path

$items = @(
  @{ name = "01_sheetmerge_launch_dialog_1080p.png"; html = "$Dir\01_sheetmerge_launch_dialog.html" },
  @{ name = "02_sheetmerge_sidebar_1080p.png"; html = "$Dir\02_sheetmerge_sidebar.html" },
  @{ name = "03_sheetmerge_dashboard_1080p.png"; html = "$Dir\03_sheetmerge_dashboard.html" },
  @{ name = "04_sheetmerge_settings_1080p.png"; html = "$Dir\04_sheetmerge_settings.html" },
  @{ name = "05_yamm_coexistence_sheet_1080p.png"; html = "$Dir\05_yamm_coexistence_sheet.html" }
)

foreach ($item in $items) {
  $outPng = Join-Path $Dir $item.name
  $htmlUrl = "file:///" + ($item.html -replace '\\', '/')
  Write-Host "Capturing 1920x1080: $($item.name)..."
  Start-Process -FilePath $Chrome -ArgumentList "--headless=new", "--no-sandbox", "--disable-gpu", "--window-size=1920,1080", "--hide-scrollbars", "--screenshot=`"$outPng`"", "`"$htmlUrl`"" -Wait
  if (Test-Path $outPng) {
    $size = (Get-Item $outPng).Length
    Write-Host "  ✓ Saved: $outPng ($size bytes)"
  } else {
    Write-Error "  ✗ Failed to save $outPng"
  }
}

Write-Host "All screenshots captured successfully."
