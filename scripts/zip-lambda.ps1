New-Item -ItemType Directory -Force -Path dist | Out-Null
Compress-Archive -Path lambda/index.mjs -DestinationPath dist/lambda.zip -Force
Write-Output "Lambda zip creado en dist/lambda.zip"
