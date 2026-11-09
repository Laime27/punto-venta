param(
    [string]$Notas = "Mejoras y correcciones."
)

$ErrorActionPreference = "Stop"

$REPOSITORIO = "Laime27/punto-venta-releases"
$CLAVE_PRIVADA = "$env:USERPROFILE\.tauri\punto-venta.key"

$raiz = (Resolve-Path "$PSScriptRoot\..").Path
$version = (Get-Content "$raiz\src-tauri\tauri.conf.json" -Raw | ConvertFrom-Json).version

if (-not (Test-Path $CLAVE_PRIVADA)) { throw "No se encontro la clave privada en $CLAVE_PRIVADA" }

$secreto = Read-Host "Contrasena de la clave privada" -AsSecureString
$puntero = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secreto)

try {
    $env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($puntero)
    Push-Location $raiz

    $comprobacion = New-TemporaryFile
    $env:TAURI_SIGNING_PRIVATE_KEY_PATH = $CLAVE_PRIVADA
    pnpm tauri signer sign $comprobacion.FullName *> $null
    $contrasenaValida = $LASTEXITCODE -eq 0
    Remove-Item $comprobacion.FullName, "$($comprobacion.FullName).sig" -ErrorAction SilentlyContinue
    Remove-Item Env:\TAURI_SIGNING_PRIVATE_KEY_PATH
    if (-not $contrasenaValida) { throw "Contrasena incorrecta para la clave privada. No se compilo nada." }

    $env:TAURI_SIGNING_PRIVATE_KEY = $CLAVE_PRIVADA
    pnpm tauri build
    if ($LASTEXITCODE -ne 0) { throw "La compilacion fallo." }
} finally {
    Pop-Location
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($puntero)
    Remove-Item Env:\TAURI_SIGNING_PRIVATE_KEY, Env:\TAURI_SIGNING_PRIVATE_KEY_PASSWORD -ErrorAction SilentlyContinue
}

$origen = "$raiz\src-tauri\target\release\bundle\nsis\Punto de Venta_${version}_x64-setup.exe"
$salida = "$raiz\src-tauri\target\publicar\$version"
$instalador = "PuntoDeVenta_${version}_x64-setup.exe"

New-Item -ItemType Directory -Force $salida | Out-Null
Copy-Item $origen "$salida\$instalador" -Force
Copy-Item "$origen.sig" "$salida\$instalador.sig" -Force

$manifiesto = [ordered]@{
    version   = $version
    notes     = $Notas
    pub_date  = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    platforms = @{
        "windows-x86_64" = @{
            signature = (Get-Content "$origen.sig" -Raw).Trim()
            url       = "https://github.com/$REPOSITORIO/releases/download/v$version/$instalador"
        }
    }
}

[IO.File]::WriteAllText("$salida\latest.json", ($manifiesto | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding($false)))

Write-Host ""
Write-Host "Version $version lista en: $salida"
Write-Host "Crea un Release con la etiqueta v$version en https://github.com/$REPOSITORIO/releases/new"
Write-Host "y sube: $instalador, $instalador.sig y latest.json"
