$settingsPath = Join-Path $env:APPDATA 'Code\User\settings.json'
$backupPath = Join-Path $env:APPDATA ("Code\User\settings.backup-" + (Get-Date -Format 'yyyyMMdd-HHmmss') + ".json")

if (-not (Test-Path $settingsPath)) {
  Write-Output "No VS Code user settings found at $settingsPath"
  exit 0
}

Copy-Item $settingsPath $backupPath -Force
Write-Output "Backup: $backupPath"

$settings = Get-Content $settingsPath -Raw | ConvertFrom-Json

# Remove the setting that disables Copilot for every language
if ($settings.PSObject.Properties.Name -contains 'github.copilot.enable') {
  $settings.PSObject.Properties.Remove('github.copilot.enable')
  Write-Output "Removed github.copilot.enable (it disabled Copilot for all languages)"
}

# Tabnine is not installed, so this setting does nothing
if ($settings.PSObject.Properties.Name -contains 'tabnine.experimentalAutoImports') {
  $settings.PSObject.Properties.Remove('tabnine.experimentalAutoImports')
  Write-Output "Removed stale tabnine setting"
}

# Make sure editor suggestions are explicitly on
$settings | Add-Member -NotePropertyName 'editor.inlineSuggest.enabled' -NotePropertyValue $true -Force
$settings | Add-Member -NotePropertyName 'editor.suggestOnTriggerCharacters' -NotePropertyValue $true -Force
$settings | Add-Member -NotePropertyName 'typescript.suggest.enabled' -NotePropertyValue $true -Force
$settings | Add-Member -NotePropertyName 'typescript.suggest.autoImports' -NotePropertyValue $true -Force

$settings | ConvertTo-Json -Depth 20 | Set-Content $settingsPath -Encoding UTF8
Write-Output "Updated $settingsPath"
Get-Content $settingsPath -Raw
