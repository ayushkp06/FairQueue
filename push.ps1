$ErrorActionPreference = "Continue"
Write-Host "Installing Git..."
winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements --silent

$gitPath = "C:\Program Files\Git\cmd\git.exe"

& $gitPath config --global user.name "FairQueue Builder"
& $gitPath config --global user.email "builder@fairqueue"

& $gitPath init
& $gitPath add .
& $gitPath commit -m "feat(core): implement FairQueue AI priority algorithm and clinical web UI"
& $gitPath branch -M main
& $gitPath remote remove origin 2>$null
& $gitPath remote add origin "https://github.com/ayushkp06/FairQueue.git"

Write-Host "Please watch your screen for a GitHub login popup to authenticate the push!"
& $gitPath push -u origin main
