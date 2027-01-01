# WildSummons deploy script: mirrors WildSummons\ to WoW Forever AddOns\WildSummons\.
param(
    [string]$TargetDir = ""
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $PSScriptRoot
$SourceDir = Join-Path $RepoRoot "WildSummons"
$TocPath = Join-Path $SourceDir "WildSummons.toc"
$BindingsSrc = Join-Path $SourceDir "Bindings.xml"
$MediaSrc = Join-Path $SourceDir "Media"

if ([string]::IsNullOrWhiteSpace($TargetDir)) {
    if (-not [string]::IsNullOrWhiteSpace($env:WOW_FOREVER_ADDONS)) {
        $TargetDir = Join-Path $env:WOW_FOREVER_ADDONS "WildSummons"
    } else {
        $TargetDir = "C:\Program Files (x86)\World of Warcraft\_forever_\Interface\AddOns\WildSummons"
    }
}
$TargetDir = $TargetDir.TrimEnd('\', '/')

if (-not (Test-Path $SourceDir)) {
    throw "Source folder missing: $SourceDir"
}
if (-not (Test-Path $TocPath)) {
    throw "TOC file missing: $TocPath"
}
if (-not (Test-Path $BindingsSrc)) {
    throw "Bindings.xml missing: $BindingsSrc"
}

$AddOnsParent = Split-Path -Parent $TargetDir
if ([string]::IsNullOrWhiteSpace($AddOnsParent) -or -not (Test-Path $AddOnsParent)) {
    throw "WoW Forever AddOns folder not found: $AddOnsParent. Pass -TargetDir `"<WoW>\_forever_\Interface\AddOns\WildSummons`" or set `$env:WOW_FOREVER_ADDONS."
}
if ((Split-Path -Leaf $TargetDir) -ne "WildSummons") {
    throw "TargetDir must end with \WildSummons to avoid deleting unrelated files: $TargetDir"
}

# Parse Lua file list from .toc
$TocFiles = Get-Content $TocPath | Where-Object {
    $_ -and -not $_.TrimStart().StartsWith("#")
} | ForEach-Object { $_.Trim() }

foreach ($rel in $TocFiles) {
    $srcFile = Join-Path $SourceDir $rel
    if (-not (Test-Path $srcFile)) {
        throw "Missing TOC-listed source file: $srcFile"
    }
}

$MediaFiles = @()
if (Test-Path $MediaSrc) {
    $MediaFiles = Get-ChildItem -Path $MediaSrc -Filter "*.tga" -File | Sort-Object Name
}

# Ensure clean target mirror (strictly inside AddOns\WildSummons)
if (Test-Path $TargetDir) {
    Get-ChildItem -Path $TargetDir -Force | Remove-Item -Recurse -Force
} else {
    New-Item -ItemType Directory -Path $TargetDir | Out-Null
}

Copy-Item -Path (Join-Path $SourceDir "*") -Destination $TargetDir -Recurse -Force

# Verify WildSummons.toc, all TOC-listed .lua files, Bindings.xml, and Media\*.tga
$CodeBytes = 0
$VerifiedLua = 0
foreach ($rel in $TocFiles) {
    $dstFile = Join-Path $TargetDir $rel
    if (-not (Test-Path $dstFile)) {
        throw "Deploy verification failed, missing Lua file: $dstFile"
    }
    $CodeBytes += (Get-Item $dstFile).Length
    $VerifiedLua++
}

$DstToc = Join-Path $TargetDir "WildSummons.toc"
$DstBindings = Join-Path $TargetDir "Bindings.xml"
if (-not (Test-Path $DstToc)) { throw "Deploy verification failed, missing: $DstToc" }
if (-not (Test-Path $DstBindings)) { throw "Deploy verification failed, missing: $DstBindings" }
$CodeBytes += (Get-Item $DstToc).Length + (Get-Item $DstBindings).Length

$MediaBytes = 0
$VerifiedMedia = 0
foreach ($mf in $MediaFiles) {
    $dstMedia = Join-Path (Join-Path $TargetDir "Media") $mf.Name
    if (-not (Test-Path $dstMedia)) {
        throw "Deploy verification failed, missing Media asset: $dstMedia"
    }
    $dstLen = (Get-Item $dstMedia).Length
    if ($dstLen -ne $mf.Length -or $dstLen -le 0) {
        throw "Deploy verification failed, size mismatch for Media\$($mf.Name): expected $($mf.Length), got $dstLen"
    }
    $MediaBytes += $dstLen
    $VerifiedMedia++
}

Write-Host "Deployed WildSummons cleanly to: $TargetDir"
Write-Host "Verified Lua+TOC+Bindings: $VerifiedLua Lua files | $CodeBytes bytes ($([Math]::Round($CodeBytes / 1024, 1)) KB)"
Write-Host "Verified Media\*.tga: $VerifiedMedia textures | $MediaBytes bytes ($([Math]::Round($MediaBytes / 1024, 1)) KB)"
