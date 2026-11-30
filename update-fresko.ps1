$ErrorActionPreference = 'Stop'

# Actualizador silencioso de Fresko POS.
# No modifica fresko.db, backups, node_modules ni la configuración local.
$appRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$repo = 'jyzy241-source/fresko'
$branch = 'main'
$stateDir = Join-Path $env:APPDATA 'Fresko'
$tokenFile = Join-Path $stateDir 'update-token.txt'
$versionFile = Join-Path $appRoot 'public\build-version.txt'
$logFile = Join-Path $stateDir 'update.log'
$tempRoot = Join-Path $env:TEMP ('fresko-update-' + [guid]::NewGuid().ToString('N'))

try {
  New-Item -ItemType Directory -Force -Path $stateDir | Out-Null
  $headers = @{ 'User-Agent' = 'Fresko-POS-Updater' }
  if (Test-Path -LiteralPath $tokenFile) {
    $token = (Get-Content -LiteralPath $tokenFile -Raw).Trim()
    if ($token) { $headers.Authorization = "Bearer $token" }
  }

  $api = "https://api.github.com/repos/$repo/commits/$branch"
  $commit = Invoke-RestMethod -Uri $api -Headers $headers -UseBasicParsing
  $remoteSha = [string]$commit.sha
  $stateFile = Join-Path $stateDir 'installed-commit.txt'
  $localSha = if (Test-Path -LiteralPath $stateFile) { (Get-Content -LiteralPath $stateFile -Raw).Trim() } else { '' }
  $installedVersion = if (Test-Path -LiteralPath $versionFile) { (Get-Content -LiteralPath $versionFile -Raw).Trim() } else { '' }
  $frontendOk = (Test-Path (Join-Path $appRoot 'public\index.html')) -and (Test-Path (Join-Path $appRoot 'public\js\reports-filter-detail.js')) -and (Test-Path (Join-Path $appRoot 'public\js\cash-close-final-override.js'))
  if ($remoteSha -and $remoteSha -eq $localSha -and $installedVersion -eq $remoteSha -and $frontendOk) { exit 0 }

  New-Item -ItemType Directory -Force -Path $tempRoot | Out-Null
  $zip = Join-Path $tempRoot 'source.zip'
  $extract = Join-Path $tempRoot 'extract'
  $download = "https://api.github.com/repos/$repo/zipball/$branch"
  Invoke-WebRequest -Uri $download -Headers $headers -OutFile $zip -UseBasicParsing
  Expand-Archive -LiteralPath $zip -DestinationPath $extract -Force
  $source = Get-ChildItem -LiteralPath $extract -Directory | Where-Object { Test-Path (Join-Path $_.FullName 'public\index.html') } | Select-Object -First 1
  if (-not $source) { throw 'No se encontró el contenido de la actualización.' }

  $copyItems = @('public','src','migrations','scripts','server.js','package.json','package-lock.json','README.md','start.bat','start.sh','fresko-launch.bat','launch.bat','update-fresko.ps1')
  foreach ($item in $copyItems) {
    $from = Join-Path $source.FullName $item
    $to = Join-Path $appRoot $item
    if (Test-Path -LiteralPath $from) {
      if ((Get-Item -LiteralPath $from).PSIsContainer) {
        New-Item -ItemType Directory -Force -Path $to | Out-Null
        Copy-Item -LiteralPath (Join-Path $from '*') -Destination $to -Recurse -Force
      } else {
        Copy-Item -LiteralPath $from -Destination $to -Force
      }
    }
  }
  Set-Content -LiteralPath $versionFile -Value $remoteSha -NoNewline
  Set-Content -LiteralPath $stateFile -Value $remoteSha -NoNewline
  Add-Content -LiteralPath $logFile -Value ("$(Get-Date -Format s) UPDATED $remoteSha")
} catch {
  # Una caída de Internet no debe impedir iniciar el POS con la versión local.
} finally {
  if (Test-Path -LiteralPath $tempRoot) { Remove-Item -LiteralPath $tempRoot -Recurse -Force -ErrorAction SilentlyContinue }
}
