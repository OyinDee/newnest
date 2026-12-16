param(
  [string]$Html = 'docs/swagger-guide.html',
  [string]$Pdf = 'docs/NestJS-Swagger-Guide.pdf'
)

$root = Split-Path -Parent $PSScriptRoot
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$htmlPath = if ([System.IO.Path]::IsPathRooted($Html)) { $Html } else { Join-Path $root $Html }
$pdfPath = if ([System.IO.Path]::IsPathRooted($Pdf)) { $Pdf } else { Join-Path $root $Pdf }
$profile = Join-Path $env:TEMP 'edge-pdf-profile'

if (-not (Test-Path $htmlPath)) { Write-Output "HTML not found: $htmlPath"; exit 1 }
if (Test-Path $pdfPath) { Remove-Item $pdfPath -Force }

$fileUrl = 'file:///' + ($htmlPath -replace '\\', '/')
$edgeArgs = @(
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  "--user-data-dir=$profile",
  "--print-to-pdf=$pdfPath",
  $fileUrl
)

Start-Process -FilePath $edge -ArgumentList $edgeArgs -Wait -WindowStyle Hidden

for ($i = 0; $i -lt 40; $i++) {
  if (Test-Path $pdfPath) { break }
  Start-Sleep -Milliseconds 500
}

if (Test-Path $pdfPath) {
  $item = Get-Item $pdfPath
  Write-Output "PDF created: $($item.FullName)"
  Write-Output "Size: $($item.Length) bytes"
} else {
  Write-Output 'PDF NOT CREATED'
  exit 1
}
