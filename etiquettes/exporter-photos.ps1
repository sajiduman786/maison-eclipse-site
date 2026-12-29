# Pose la nouvelle étiquette de chaque référence sur la photo du flacon (etiquettes/photo.html) :
#   assets\parfums\<id>\flacon.jpg  (700 x 1000 px)
# Repart toujours des photos d'origine (etiquettes\photos-origine\<id>.jpg). Les références sans photo
# prennent celle d'un flacon au même bouchon (couleurs.bouchon dans js/parfums.js).
# À relancer après exporter-site.ps1 quand une étiquette change.
# Utilisation : powershell -ExecutionPolicy Bypass -File exporter-photos.ps1 [-Seul <id>] [-Sortie <dossier>]

param([string]$Seul, [string]$Sortie, [int]$Port = 8093)

$ErrorActionPreference = "Continue" # Edge écrit des avertissements sans gravité sur la sortie d'erreur
Add-Type -AssemblyName System.Drawing
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$ici = $PSScriptRoot
$site = Split-Path -Parent $ici
$profil = Join-Path $env:TEMP "maison-eclipse-edge-photo"
$commun = @("--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=8000", "--window-size=700,1000", "--user-data-dir=$profil")

# Le canvas doit lire les pixels des images : la page est servie en local (serve.ps1), pas ouverte en file://
$serveur = Start-Job -ScriptBlock { param($s, $p) & powershell -ExecutionPolicy Bypass -File (Join-Path $s "serve.ps1") -Port $p } -ArgumentList $site, $Port
Start-Sleep -Seconds 2

# Encodeur JPEG qualité 92
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$qualite = New-Object System.Drawing.Imaging.EncoderParameters 1
$qualite.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 92L

try {
  $ids = [regex]::Matches([IO.File]::ReadAllText((Join-Path $site "js\parfums.js")), 'id: "([^"]+)"') | ForEach-Object { $_.Groups[1].Value }
  if ($Seul) { $ids = @($Seul) }

  foreach ($id in $ids) {
    $png = Join-Path $env:TEMP "me-photo-$id.png"
    $liste = ($commun + @("--screenshot=$png", "http://localhost:$Port/etiquettes/photo.html?ref=$id")) | ForEach-Object { '"' + $_ + '"' }
    Start-Process -FilePath $edge -ArgumentList $liste -Wait -NoNewWindow -RedirectStandardError (Join-Path $env:TEMP "me-edge-err.txt")

    $dossier = if ($Sortie) { $Sortie } else { Join-Path $site "assets\parfums\$id" }
    New-Item -ItemType Directory -Force $dossier | Out-Null
    $jpg = if ($Sortie) { Join-Path $dossier "$id.jpg" } else { Join-Path $dossier "flacon.jpg" }
    $image = [System.Drawing.Image]::FromFile($png)
    $image.Save($jpg, $jpeg, $qualite)
    $image.Dispose()
    Remove-Item $png
    Get-Item $jpg | Select-Object @{ n = "Photo"; e = { $id } }, Length
  }
}
finally {
  Stop-Job $serveur; Remove-Job $serveur
}
