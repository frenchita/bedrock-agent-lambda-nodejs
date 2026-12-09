#!/usr/bin/env bash
set -euo pipefail
mkdir -p dist
cd lambda
zip -r ../dist/lambda.zip index.mjs
cd ..
echo "Lambda zip creado en dist/lambda.zip"
