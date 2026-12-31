# Run once in the local Windows repository. Requires internet for open-source dependencies/model.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Refresh-Path {
    $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') + ';' + $env:Path
}
function Install-IfMissing($Command, $Package) {
    if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) {
        if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw "Missing $Command. Install $Package and rerun." }
        & winget install --id $Package --exact --accept-package-agreements --accept-source-agreements
        if ($LASTEXITCODE -ne 0) { throw "winget could not install $Package" }
        Refresh-Path
    }
}
Install-IfMissing node OpenJS.NodeJS.LTS
Install-IfMissing ffmpeg Gyan.FFmpeg
if (-not (Get-Command py -ErrorAction SilentlyContinue)) { Install-IfMissing python Python.Python.3.11 }
if (-not (Get-Command ffprobe -ErrorAction SilentlyContinue)) { throw 'FFprobe not on PATH. Reopen Antigravity and rerun setup.' }
& node -e "if(parseInt(process.versions.node)<20)process.exit(1)"
if ($LASTEXITCODE -ne 0) { throw 'Node 20 or newer required.' }
& npm.cmd install --no-fund --no-audit
if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }
& npx.cmd playwright install chromium
if ($LASTEXITCODE -ne 0) {
    $Browser = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $Browser) { throw 'Chromium installation failed, and no local Chrome/Edge was found.' }
    Write-Warning 'Playwright browser download failed. Local Chrome/Edge will be used instead.'
}
if (-not (Test-Path .venv\Scripts\python.exe)) {
    if (Get-Command py -ErrorAction SilentlyContinue) { & py -3.11 -m venv .venv; if ($LASTEXITCODE -ne 0) { & py -3 -m venv .venv } }
    else { & python -m venv .venv }
    if ($LASTEXITCODE -ne 0) { throw 'Python venv failed; Python 3.11 recommended.' }
}
& .venv\Scripts\python.exe -m pip install 'faster-whisper>=1.1,<2'
if ($LASTEXITCODE -ne 0) { throw 'Whisper install failed' }
New-Item -ItemType Directory -Force private, renders | Out-Null
& node --test tests/battleworld.test.cjs tests/scene-smoke.test.cjs
if ($LASTEXITCODE -ne 0) { throw 'Validation tests failed' }
Write-Host 'Setup ready. Open this repository in Antigravity and send a voiceover with /cinematic-reels.'
