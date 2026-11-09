$ErrorActionPreference = "Stop"

$origen = (Resolve-Path "$PSScriptRoot\..\..\punto-venta-backend").Path
$destino = "$PSScriptRoot\..\src-tauri\resources\laravel-backend"

robocopy $origen $destino /MIR /NFL /NDL /NJH /NJS /NP /XD .git node_modules tests storage vendor .vscode .idea /XF .env .env.* *.sqlite phpunit.xml
if ($LASTEXITCODE -ge 8) { throw "No se pudo copiar el backend (robocopy $LASTEXITCODE)." }

$destino = (Resolve-Path $destino).Path
Remove-Item "$destino\.env", "$destino\.env.*", "$destino\database\*.sqlite", "$destino\bootstrap\cache\*.php" -Force -ErrorAction SilentlyContinue
Remove-Item "$destino\phpunit.xml" -Force -ErrorAction SilentlyContinue
Remove-Item "$destino\storage", "$destino\tests", "$destino\bootstrap\cache\cache" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item "$PSScriptRoot\..\src-tauri\target\release\laravel-backend" -Recurse -Force -ErrorAction SilentlyContinue

Push-Location $destino
try {
    composer install --no-dev --optimize-autoloader --no-interaction --no-scripts
    if ($LASTEXITCODE -ne 0) { throw "composer install fallo." }
} finally {
    Pop-Location
}

$global:LASTEXITCODE = 0
