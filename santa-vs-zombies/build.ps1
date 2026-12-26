# Rebuilds santa_vs_zombies.html from main.blood. Run from this folder.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
blood build zombie_game.main --target wasm32-unknown-unknown --emit cdylib -o city.wasm
if ($LASTEXITCODE -ne 0) { throw "blood build failed" }
$wasm = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$PSScriptRoot\city.wasm"))
$html = [IO.File]::ReadAllText("$PSScriptRoot\web\template.html").Replace("__WASM__", $wasm)
[IO.File]::WriteAllText("$PSScriptRoot\santa_vs_zombies.html", $html)
Write-Host "Built santa_vs_zombies.html"
