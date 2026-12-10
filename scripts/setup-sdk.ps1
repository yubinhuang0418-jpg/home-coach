# 安裝 Android SDK（命令列工具、平台、建置工具），並設定環境變數
$ErrorActionPreference = 'Stop'
$sdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$java = 'C:\Program Files\Android\Android Studio\jbr'
New-Item -ItemType Directory -Force $sdk | Out-Null

# 1. 從 Google 官方套件清單找最新的 Windows 命令列工具
$latest = Join-Path $sdk 'cmdline-tools\latest'
if (-not (Test-Path "$latest\bin\sdkmanager.bat")) {
  Write-Host '下載 Android 命令列工具…'
  [xml]$repo = (Invoke-WebRequest 'https://dl.google.com/android/repository/repository2-3.xml' -UseBasicParsing).Content
  $pkg = $repo.SelectNodes('//remotePackage') | Where-Object { $_.path -eq 'cmdline-tools;latest' } | Select-Object -First 1
  $url = ($pkg.archives.archive | Where-Object { $_.'host-os' -eq 'windows' } | Select-Object -First 1).complete.url
  $zip = Join-Path $env:TEMP 'cmdline-tools.zip'
  Invoke-WebRequest "https://dl.google.com/android/repository/$url" -OutFile $zip -UseBasicParsing
  $tmp = Join-Path $env:TEMP 'cmdline-tools-x'
  if (Test-Path $tmp) { Remove-Item -Recurse -Force $tmp }
  Expand-Archive $zip $tmp
  New-Item -ItemType Directory -Force (Split-Path $latest) | Out-Null
  Move-Item (Join-Path $tmp 'cmdline-tools') $latest
  Remove-Item $zip
}

$env:JAVA_HOME = $java
$env:ANDROID_HOME = $sdk
[Environment]::SetEnvironmentVariable('JAVA_HOME', $java, 'User')
[Environment]::SetEnvironmentVariable('ANDROID_HOME', $sdk, 'User')

# 2. 讀取專案需要的 SDK 版本
$vars = Get-Content (Join-Path $PSScriptRoot '..\android\variables.gradle') -Raw
$api = [regex]::Match($vars, 'compileSdkVersion\s*=\s*(\d+)').Groups[1].Value
Write-Host "專案使用 API $api"

$sm = "$latest\bin\sdkmanager.bat"
$ErrorActionPreference = "Continue"
# 3. 授權條款：請自行閱讀後輸入 y 同意（已同意過會直接略過）
$list = (& $sm --list 2>&1 | Out-String) -split "\r?\n"
$bt = $list | ForEach-Object { if ($_ -match "^\s*(build-tools[/;][0-9.]+)\s") { $Matches[1] } } | Where-Object { $_ -notmatch "rc" } | Sort-Object { [version]($_ -replace "build-tools[/;]","") } -Descending | Select-Object -First 1
Write-Host "安裝 platforms;android-$api、$bt、platform-tools…"
& $sm "platforms/android-$api.0" $bt "platform-tools" 2>&1 | Out-Host
& $sm --list_installed 2>&1 | Out-Host
Write-Host "SDK 安裝完成：$sdk"
