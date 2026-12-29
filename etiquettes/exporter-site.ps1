# Génère l'étiquette de chaque référence pour le flacon 3D du site, dans ses couleurs (js/parfums.js) :
#   assets\parfums\<id>\etiquette.png  (30 x 50 mm, 1416 x 2364 px)
# Les textes de chaque étiquette sont dans ETIQUETTES (etiquettes/coffret.js).
# Utilisation : powershell -ExecutionPolicy Bypass -File exporter-site.ps1

param([string]$Seul)

$ErrorActionPreference = "Continue" # Edge écrit des avertissements sans gravité sur la sortie d'erreur
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$ici = $PSScriptRoot
$site = Split-Path -Parent $ici
$profil = Join-Path $env:TEMP "maison-eclipse-edge"
$base = "file:///" + ($ici -replace '\\', '/' -replace ' ', '%20') + "/coffret.html"
$px = "1416,2364" # 4 fois la résolution d'impression (354 x 591 px)
$commun = @("--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", "--virtual-time-budget=6000", "--user-data-dir=$profil")

# Toutes les références de js/parfums.js (option : -Seul <id> pour une seule)
$ids = [regex]::Matches([IO.File]::ReadAllText((Join-Path $site "js\parfums.js")), 'id: "([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
if ($Seul) { $ids = @($Seul) }

foreach ($id in $ids) {
  New-Item -ItemType Directory -Force (Join-Path $site "assets\parfums\$id") | Out-Null
  $png = Join-Path $site "assets\parfums\$id\etiquette.png"
  $liste = ($commun + @("--window-size=$px", "--screenshot=$png", "$base`?site=$id")) | ForEach-Object { '"' + $_ + '"' }
  Start-Process -FilePath $edge -ArgumentList $liste -Wait -NoNewWindow -RedirectStandardError (Join-Path $env:TEMP "me-edge-err.txt")
  Get-Item $png | Select-Object @{ n = "Étiquette"; e = { $id } }, Length
}
