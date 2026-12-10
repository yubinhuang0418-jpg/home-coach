# 建置上架用的 AAB（以及可直接安裝到手機測試的 APK）
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
Set-Location $root
npm run sync
if ($LASTEXITCODE -ne 0) { throw 'cap sync 失敗' }
Set-Location (Join-Path $root 'android')
.\gradlew.bat --no-daemon bundleRelease assembleRelease
if ($LASTEXITCODE -ne 0) { throw 'Gradle 建置失敗' }
$out = Join-Path $root 'release'
New-Item -ItemType Directory -Force $out | Out-Null
Copy-Item 'app\build\outputs\bundle\release\app-release.aab' (Join-Path $out 'home-coach.aab') -Force
Copy-Item 'app\build\outputs\apk\release\app-release.apk' (Join-Path $out 'home-coach.apk') -Force
Write-Host "完成：$out"
Get-ChildItem $out | Format-Table Name, @{n='MB';e={[math]::Round($_.Length/1MB,1)}}
