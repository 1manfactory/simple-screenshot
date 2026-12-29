$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

$manifest = Get-Content manifest.json -Raw -Encoding UTF8 |
    ConvertFrom-Json

$version = $manifest.version
$output = Join-Path $PSScriptRoot "dist/simple-screenshot-$version.zip"

$files = @(
    "manifest.json"
    "LICENSE"
    "editor/editor.html"
    "editor/editor.js"
    "popup/popup.html"
    "popup/popup.js"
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

New-Item -ItemType Directory -Path dist -Force | Out-Null

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (Test-Path $output) {
    Remove-Item $output
}

$archive = [System.IO.Compression.ZipFile]::Open(
    $output,
    [System.IO.Compression.ZipArchiveMode]::Create
)

try {
    foreach ($file in $files) {
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
            $archive,
            (Join-Path $PSScriptRoot $file),
            $file,
            [System.IO.Compression.CompressionLevel]::Optimal
        ) | Out-Null
    }
} finally {
    $archive.Dispose()
}

Write-Host ""
Write-Host "Build completed: $output"
Write-Host ""

$archive = [System.IO.Compression.ZipFile]::OpenRead($output)

try {
    $archive.Entries | ForEach-Object {
        Write-Host $_.FullName
    }
} finally {
    $archive.Dispose()
}