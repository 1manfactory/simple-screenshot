
$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

$manifestJson = Get-Content manifest.json -Raw -Encoding UTF8
$version = ($manifestJson | ConvertFrom-Json).version

$files = @(
    "LICENSE"
    "background.js"
    "capture/selection.js"
    "capture/fullpage.js"
    "editor/editor.html"
    "editor/editor.js"
    "popup/popup.html"
    "popup/popup.js"
    "progress/progress.html"
    "progress/progress.js"
    "icons/icon-16.png"
    "icons/icon-32.png"
    "icons/icon-48.png"
    "icons/icon-96.png"
    "icons/icon-128.png"
)

foreach ($file in $files) {
    if (-not (Test-Path $file -PathType Leaf)) {
        throw "Missing file: $file"
    }
}

$dist = Join-Path $PSScriptRoot "dist"

New-Item -ItemType Directory -Path $dist -Force | Out-Null

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

foreach ($browser in @("chrome", "firefox")) {

    $manifest = $manifestJson | ConvertFrom-Json

    if ($browser -eq "chrome") {
        $manifest.background.PSObject.Properties.Remove("scripts")
        $manifest.PSObject.Properties.Remove("browser_specific_settings")
    } else {
        $manifest.background.PSObject.Properties.Remove("service_worker")
    }

    $buildDir = Join-Path $dist $browser
    $output = Join-Path $dist "simple-screenshot-$version-$browser.zip"

    if (Test-Path $buildDir) {
        Remove-Item $buildDir -Recurse -Force
    }

    New-Item -ItemType Directory -Path $buildDir -Force | Out-Null

    foreach ($file in $files) {
        $source = Join-Path $PSScriptRoot $file
        $target = Join-Path $buildDir $file
        $targetDir = Split-Path $target -Parent

        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null

        Copy-Item $source $target
    }

    $manifestPath = Join-Path $buildDir "manifest.json"

    [System.IO.File]::WriteAllText(
        $manifestPath,
        ($manifest | ConvertTo-Json -Depth 100),
        [System.Text.UTF8Encoding]::new($false)
    )

    if (Test-Path $output) {
        Remove-Item $output -Force
    }

    [System.IO.Compression.ZipFile]::CreateFromDirectory(
        $buildDir,
        $output,
        [System.IO.Compression.CompressionLevel]::Optimal,
        $false
    )

    Write-Host ""
    Write-Host "Browser: $browser"
    Write-Host "Development: $buildDir"
    Write-Host "Release: $output"
    Write-Host ""

    $archive = [System.IO.Compression.ZipFile]::OpenRead($output)

    try {
        $archive.Entries | ForEach-Object {
            Write-Host $_.FullName
        }
    } finally {
        $archive.Dispose()
    }
}

Write-Host ""
Write-Host "All builds completed successfully."
