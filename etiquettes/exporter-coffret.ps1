# Exporte l'étiquette « coffret » (Santal de Paris) avec Edge, sans rien installer :
#  - impression\coffret-santal-de-paris-30x50.svg : le fichier vectoriel (texte vectorisé, encre noire, fond transparent)
#  - impression\coffret-santal-de-paris-30x50.pdf : le même en PDF vectoriel, page de 30 x 50 mm
#  - impression\coffret-santal-de-paris-30x50.png : noir et blanc 300 dpi, à importer dans l'application Niimbot
#  - rendu\apercu-coffret-santal-de-paris.png     : aperçu or sur étiquette noire
# Utilisation : powershell -ExecutionPolicy Bypass -File exporter-coffret.ps1

$ErrorActionPreference = "Continue" # Edge écrit des avertissements sans gravité sur la sortie d'erreur
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$ici = $PSScriptRoot
$profil = Join-Path $env:TEMP "maison-eclipse-edge"
$base = "file:///" + ($ici -replace '\\', '/' -replace ' ', '%20') + "/coffret.html"
$nomFichier = "coffret-santal-de-paris-30x50"
$px = "354,591" # 30 x 50 mm à 300 dpi

New-Item -ItemType Directory -Force (Join-Path $ici "impression"), (Join-Path $ici "rendu") | Out-Null
$commun = @("--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", "--virtual-time-budget=6000", "--user-data-dir=$profil")
$sortieTexte = Join-Path $env:TEMP "me-edge-out.txt"

function Lancer-Edge($arguments) {
  $liste = ($commun + $arguments) | ForEach-Object { '"' + $_ + '"' }
  Start-Process -FilePath $edge -ArgumentList $liste -Wait -NoNewWindow -RedirectStandardOutput $sortieTexte -RedirectStandardError (Join-Path $env:TEMP "me-edge-err.txt")
}

# SVG : la page écrit le code dans un bloc texte, qu'on récupère dans le DOM
Lancer-Edge @("--dump-dom", "$base`?svg")
$dom = [IO.File]::ReadAllText($sortieTexte, [Text.Encoding]::UTF8)
$m = [regex]::Match($dom, '<script type="text/plain" id="sortie">(.*?)</script>', 'Singleline')
if ($m.Success) {
  [IO.File]::WriteAllText((Join-Path $ici "impression\$nomFichier.svg"), $m.Groups[1].Value, (New-Object Text.UTF8Encoding $false))
} else { Write-Warning "SVG introuvable dans la page (police non chargée ?)" }

# PNG 300 dpi pour la Niimbot
Lancer-Edge @("--window-size=$px", "--screenshot=$(Join-Path $ici "impression\$nomFichier.png")", "$base`?imprimer")

# PDF vectoriel
Lancer-Edge @("--no-pdf-header-footer", "--print-to-pdf-no-header", "--print-to-pdf=$(Join-Path $ici "impression\$nomFichier.pdf")", "$base`?pdf")

# Aperçu or, 4 fois plus fin
$l, $h = $px.Split(","); $px4 = "$([int]$l * 4),$([int]$h * 4)"
Lancer-Edge @("--window-size=$px4", "--screenshot=$(Join-Path $ici "rendu\apercu-coffret-santal-de-paris.png")", "$base`?apercu")

Get-ChildItem (Join-Path $ici "impression\$nomFichier.*"), (Join-Path $ici "rendu\apercu-coffret-santal-de-paris.png") | Select-Object Name, Length
