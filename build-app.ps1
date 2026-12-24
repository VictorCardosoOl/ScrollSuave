<#
.SYNOPSIS
    Compila o aplicativo desktop SmoothScroll (Windows) a partir da raiz do projeto.

.DESCRIPTION
    Executa a pipeline completa do app desktop:
      1. Verifica dependencias de toolchain (node, pnpm, cargo e wasm-pack).
      2. Instala pacotes JS caso node_modules nao exista (ou com -Install).
      3. Compila o motor Rust para WebAssembly (src/lib/engine-wasm).
      4. Executa o build Tauri (executavel e instaladores NSIS/MSI).
      5. Exibe o tempo total e os artefatos gerados.

    Se TAURI_SIGNING_PRIVATE_KEY nao estiver definida no ambiente, gera
    automaticamente uma config temporaria desativando artefatos assinados do
    updater para permitir builds locais sem chave privada.

.PARAMETER Fast
    Usa o profile Cargo `release-fast` com bundle NSIS (3x a 5x mais rapido
    que o release completo, ideal para testes locais do instalador).

.PARAMETER NoBundle
    Usa o profile Cargo `release-dev` sem gerar instaladores (gera apenas o .exe).

.PARAMETER SkipWasm
    Pula a etapa build:wasm quando `src/lib/engine-wasm` ja existir.

.PARAMETER Install
    Forca a execucao de `pnpm install` antes de iniciar o build.

.EXAMPLE
    .\build-app.ps1
    .\build-app.ps1 -Fast
    .\build-app.ps1 -NoBundle -SkipWasm
#>
[CmdletBinding()]
param(
    [switch]$Fast,
    [switch]$NoBundle,
    [switch]$SkipWasm,
    [switch]$Install
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if ($Fast -and $NoBundle) {
    throw "Use apenas -Fast ou -NoBundle por vez, nao ambos."
}

function Require-Command {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][string]$Hint
    )
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Ferramenta obrigatoria nao encontrada: '$Name'. $Hint"
    }
}

$stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
$tempConfigPath = $null

Push-Location $PSScriptRoot
try {
    $shouldBuildWasm = -not ($SkipWasm -and (Test-Path "src\lib\engine-wasm"))

    Write-Host "==> Verificando ferramentas necessarias..." -ForegroundColor Cyan
    Require-Command -Name "node" -Hint "Instale o Node.js 20+ (https://nodejs.org)."
    Require-Command -Name "pnpm" -Hint "Ative com 'corepack enable' ou instale via 'npm i -g pnpm'."
    Require-Command -Name "cargo" -Hint "Instale o Rust via rustup (https://rustup.rs)."
    if ($shouldBuildWasm) {
        Require-Command -Name "wasm-pack" -Hint "Instale com 'cargo install wasm-pack'."
    }

    if ($Install -or -not (Test-Path "node_modules")) {
        Write-Host "==> Instalando dependencias JS (pnpm install)..." -ForegroundColor Cyan
        & pnpm install
        if ($LASTEXITCODE -ne 0) {
            throw "pnpm install falhou com codigo $LASTEXITCODE."
        }
    }

    if ($shouldBuildWasm) {
        Write-Host "==> Compilando motor WASM (pnpm run build:wasm)..." -ForegroundColor Cyan
        & pnpm run build:wasm
        if ($LASTEXITCODE -ne 0) {
            throw "Build WASM falhou com codigo $LASTEXITCODE."
        }
    } else {
        Write-Host "==> Pulando build WASM (-SkipWasm e src\lib\engine-wasm encontrado)." -ForegroundColor DarkGray
    }

    $tauriArgs = @("tauri", "build")
    $cargoExtraArgs = @()
    if ($NoBundle) {
        $profileName = "release-fast"
        $modeLabel = "release-fast (somente .exe GUI, sem instalador)"
        $tauriArgs += @("--no-bundle")
        $cargoExtraArgs = @("--", "--profile", "release-fast")
    } elseif ($Fast) {
        $profileName = "release-fast"
        $modeLabel = "release-fast (bundle NSIS rapido)"
        $tauriArgs += @("--bundles", "nsis")
        $cargoExtraArgs = @("--", "--profile", "release-fast")
    } else {
        $profileName = "release"
        $modeLabel = "release (instaladores NSIS + MSI)"
        $tauriArgs += @("--bundles", "nsis,msi")
    }

    if ([string]::IsNullOrWhiteSpace($env:TAURI_SIGNING_PRIVATE_KEY)) {
        $tempConfigPath = Join-Path ([System.IO.Path]::GetTempPath()) ("smoothscroll-tauri-local-" + [guid]::NewGuid().ToString("N") + ".json")
        $overrideConfig = '{"bundle":{"createUpdaterArtifacts":false}}'
        [System.IO.File]::WriteAllText($tempConfigPath, $overrideConfig, (New-Object System.Text.UTF8Encoding($false)))
        $tauriArgs += @("--config", $tempConfigPath)
        Write-Host "==> TAURI_SIGNING_PRIVATE_KEY ausente: desativando artefatos assinados do updater para este build local." -ForegroundColor Yellow
    }

    if ($cargoExtraArgs.Count -gt 0) {
        $tauriArgs += $cargoExtraArgs
    }

    Write-Host "==> Iniciando build Tauri [$modeLabel]..." -ForegroundColor Cyan
    & pnpm @tauriArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Build Tauri falhou com codigo $LASTEXITCODE."
    }

    $stopwatch.Stop()
    $elapsed = $stopwatch.Elapsed.ToString("mm\:ss")
    Write-Host ""
    Write-Host "==> Build concluido com sucesso em $elapsed!" -ForegroundColor Green

    $candidateRoots = @(
        (Join-Path $PSScriptRoot "target\$profileName"),
        (Join-Path $PSScriptRoot "src-tauri\target\$profileName")
    )

    $artifacts = @()
    foreach ($root in $candidateRoots) {
        if (-not (Test-Path $root)) { continue }

        $exeFiles = Get-ChildItem -Path $root -Filter "*.exe" -File -ErrorAction SilentlyContinue
        foreach ($f in $exeFiles) { $artifacts += $f }

        $bundleDir = Join-Path $root "bundle"
        if (Test-Path $bundleDir) {
            $bundleFiles = Get-ChildItem -Path $bundleDir -Recurse -File -Include "*.exe", "*.msi" -ErrorAction SilentlyContinue
            foreach ($f in $bundleFiles) { $artifacts += $f }
        }
    }

    if ($artifacts.Count -gt 0) {
        Write-Host "Artefatos gerados:" -ForegroundColor Green
        foreach ($item in ($artifacts | Sort-Object FullName -Unique)) {
            $sizeMb = [Math]::Round($item.Length / 1MB, 2)
            Write-Host ("  - {0} ({1} MB)" -f $item.FullName, $sizeMb)
        }
    } else {
        Write-Host "Aviso: nenhum .exe/.msi encontrado nos diretorios target\$profileName ou src-tauri\target\$profileName." -ForegroundColor Yellow
    }
}
finally {
    if ($tempConfigPath -and (Test-Path $tempConfigPath)) {
        Remove-Item -Path $tempConfigPath -Force -ErrorAction SilentlyContinue
    }
    Pop-Location
}
