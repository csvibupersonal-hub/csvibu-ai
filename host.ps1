$projectDir = "C:\Users\csvib\OpenCode-Creations\csvibu-ai"
$port = 3000

Start-Process -NoNewWindow -FilePath "npx.cmd" -ArgumentList "next start -p $port" -WorkingDirectory $projectDir
Start-Sleep -Seconds 5

$lt = Start-Process -NoNewWindow -FilePath "npx.cmd" -ArgumentList "localtunnel --port $port" -WorkingDirectory $projectDir -RedirectStandardOutput "$env:TEMP\lt_out.txt" -RedirectStandardError "$env:TEMP\lt_err.txt"
Start-Sleep -Seconds 10

$url = ""
if (Test-Path "$env:TEMP\lt_out.txt") {
  $c = Get-Content "$env:TEMP\lt_out.txt" -Raw
  if ($c -match 'https?://[^\s"]+') { $url = $matches[0] }
}
if (-not $url -and (Test-Path "$env:TEMP\lt_err.txt")) {
  $c = Get-Content "$env:TEMP\lt_err.txt" -Raw
  if ($c -match 'https?://[^\s"]+') { $url = $matches[0] }
}

Write-Host "============================================="
Write-Host "  Csvibu-AI is LIVE!"
Write-Host "  Public URL: $url"
Write-Host "  Auto-shutdown in 5 minutes"
Write-Host "============================================="

Start-Sleep -Seconds 300
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host "Shut down."
