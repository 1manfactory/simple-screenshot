#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")"

VERSION=$(sed -nE 's/^[[:space:]]*"version"[[:space:]]*:[[:space:]]*"([^"]+)".*/\1/p' manifest.json)

if [[ -z "$VERSION" ]]; then
    echo "Error: Version not found in manifest.json." >&2
    exit 1
fi

OUTPUT="dist/simple-screenshot-${VERSION}.zip"

mkdir -p dist

FILES=(
    manifest.json
    LICENSE
    editor/editor.html
    editor/editor.js
    popup/popup.html
    popup/popup.js
    icons/icon-16.png
    icons/icon-32.png
    icons/icon-48.png
    icons/icon-96.png
    icons/icon-128.png
)

for file in "${FILES[@]}"; do
    if [[ ! -f "$file" ]]; then
        echo "Error: Missing file: $file" >&2
        exit 1
    fi
done

rm -f "$OUTPUT"

tar -a -cf "$OUTPUT" "${FILES[@]}"

echo
echo "Build completed: $OUTPUT"
echo
tar -tf "$OUTPUT"