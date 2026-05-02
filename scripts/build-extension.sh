#!/bin/bash
set -e
echo "Building extension..."
npx vite build --mode extension
echo "Copying extension files..."
cp extension/manifest.json dist-extension/
cp extension/background.js dist-extension/
mkdir -p dist-extension/icons
cp extension/icons/*.png dist-extension/icons/ 2>/dev/null || echo "No icons to copy (use placeholder)"
echo "Extension built in dist-extension/"
