# Exporte l'étiquette unique Maison Éclipse avec Edge (sans rien installer) :
#  - impression\maison-eclipse-30x50.png : fichier noir et blanc 300 dpi à importer dans l'application Niimbot
#    (ruban or sur étiquettes noires mates : l'or se pose partout où le fichier est noir)
#  - rendu\masque-maison-eclipse.png : le même dessin en haute définition, pour le rendu (rendu\etiquette.html)
# Utilisation : powershell -ExecutionPolicy Bypass -File exporter.ps1

$ErrorActionPreference = "Continue" # Edge écrit des avertissements sans gravité sur la sortie d'erreur
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$ici = $PSScriptRoot
$profil = Join-Path $env:TEMP "maison-eclipse-edge"
$base = "file:///" + ($ici -replace '\\', '/' -replace ' ', '%20') + "/atelier.html"
$etiquette = "maison-eclipse" # l'étiquette unique, sans nom de parfum, pour tous les flacons
$format = "30x50"; $px = "354,591" # à garder en accord avec FORMAT dans etiquettes.js

New-Item -ItemType Directory -Force (Join-Path $ici "impression"), (Join-Path $ici "rendu") | Out-Null
$commun = @("--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", "--virtual-time-budget=4000", "--user-data-dir=$profil")

# Un seul Edge à la fois sur le même profil : on attend la fin de chaque capture
function Lancer-Edge($arguments) {
  $liste = ($commun + $arguments) | ForEach-Object { '"' + $_ + '"' }
  Start-Process -FilePath $edge -ArgumentList $liste -Wait -NoNewWindow -RedirectStandardError (Join-Path $env:TEMP "me-edge-err.txt")
}

$png = Join-Path $ici "impression\maison-eclipse-$format.png"
Lancer-Edge @("--window-size=$px", "--screenshot=$png", "$base`?imprimer=$etiquette")
$l, $h = $px.Split(","); $px4 = "$([int]$l * 4),$([int]$h * 4)"
Lancer-Edge @("--window-size=$px4", "--screenshot=$(Join-Path $ici "rendu\masque-$etiquette.png")", "$base`?masque=$etiquette")
Write-Output "Étiquette : $png"
