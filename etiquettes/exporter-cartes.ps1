# Exporte la carte olfactive de chaque référence qui a ses notes (etiquettes/carte.html) :
#   assets\parfums\<id>\notes.jpg  (900 x 1284 px)
# Santal de Paris et Blanche Bête gardent leurs cartes illustrées : elles ne sont refaites que si on les nomme avec -Seul.
# Utilisation : powershell -ExecutionPolicy Bypass -File exporter-cartes.ps1 [-Seul <id>] [-Sortie <dossier>]

param([string]$Seul, [string]$Sortie, [int]$Port = 8095)

$ErrorActionPreference = "Continue" # Edge écrit des avertissements sans gravité sur la sortie d'erreur
Add-Type -AssemblyName System.Drawing
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$ici = $PSScriptRoot
$site = Split-Path -Parent $ici
$profil = Join-Path $env:TEMP "maison-eclipse-edge-carte"
$commun = @("--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=10000", "--window-size=900,1284", "--user-data-dir=$profil")
$illustrees = @("santal-de-paris", "blanche-bete")

# Les modules ES ne se chargent pas en file:// : la page est servie en local (serve.ps1)
$serveur = Start-Job -ScriptBlock { param($s, $p) & powershell -ExecutionPolicy Bypass -File (Join-Path $s "serve.ps1") -Port $p } -ArgumentList $site, $Port
Start-Sleep -Seconds 2

$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$qualite = New-Object System.Drawing.Imaging.EncoderParameters 1
$qualite.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 92L

try {
  # Les références dont les notes sont renseignées (notes: { tete: ... })
  $texte = [IO.File]::ReadAllText((Join-Path $site "js\parfums.js"))
  $ids = [regex]::Matches($texte, 'id: "([^"]+)",[^\n]*\n\s*notes: \{') | ForEach-Object { $_.Groups[1].Value } | Where-Object { $illustrees -notcontains $_ }
  if ($Seul) { $ids = @($Seul) }

  foreach ($id in $ids) {
    $png = Join-Path $env:TEMP "me-carte-$id.png"
    $liste = ($commun + @("--screenshot=$png", "http://localhost:$Port/etiquettes/carte.html?ref=$id")) | ForEach-Object { '"' + $_ + '"' }
    Start-Process -FilePath $edge -ArgumentList $liste -Wait -NoNewWindow -RedirectStandardError (Join-Path $env:TEMP "me-edge-err.txt")

    $dossier = if ($Sortie) { $Sortie } else { Join-Path $site "assets\parfums\$id" }
    New-Item -ItemType Directory -Force $dossier | Out-Null
    $jpg = if ($Sortie) { Join-Path $dossier "$id.jpg" } else { Join-Path $dossier "notes.jpg" }
    $image = [System.Drawing.Image]::FromFile($png)
    $image.Save($jpg, $jpeg, $qualite)
    $image.Dispose()
    Remove-Item $png
    Get-Item $jpg | Select-Object @{ n = "Carte"; e = { $id } }, Length
  }
}
finally {
  Stop-Job $serveur; Remove-Job $serveur
}
