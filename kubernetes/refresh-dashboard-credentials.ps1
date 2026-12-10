
$ErrorActionPreference = "Stop"

$configDir = Join-Path $env:USERPROFILE ".devopsflow-kubernetes"

New-Item -ItemType Directory -Force -Path $configDir | Out-Null

$token = kubectl --context=minikube -n default create token devopsflow-reader --duration=1h

if ($LASTEXITCODE -ne 0 -or -not $token) {
    throw "Unable to generate Kubernetes token."
}

$ca = kubectl --context=minikube config view --minify --flatten --raw -o jsonpath='{.clusters[0].cluster.certificate-authority-data}'

if ($LASTEXITCODE -ne 0 -or -not $ca) {
    throw "Unable to retrieve CA certificate."
}

$server = kubectl --context=minikube config view --minify -o jsonpath='{.clusters[0].cluster.server}'

if ($LASTEXITCODE -ne 0 -or -not $server) {
    throw "Unable to retrieve Kubernetes API address."
}

$serverUri = [Uri]$server

if ($serverUri.Scheme -ne "https" -or $serverUri.Host -ne "127.0.0.1") {
    throw "Unexpected Kubernetes API address."
}

$config = @{
    url = "https://host.docker.internal:$($serverUri.Port)"
    token = $token
    ca = $ca
} | ConvertTo-Json -Compress

$configPath = Join-Path $configDir "config.json"
$tempPath = Join-Path $configDir ("config-" + [Guid]::NewGuid().ToString() + ".tmp")

[System.IO.File]::WriteAllText($tempPath, $config)


if (Test-Path $configPath) {
    [System.IO.File]::Replace($tempPath, $configPath, [NullString]::Value)
} else {
    [System.IO.File]::Move($tempPath, $configPath)
}


Write-Host "KUBERNETES CREDENTIALS UPDATED SUCCESSFULLY" -ForegroundColor Green
Write-Host "Configuration directory: $configDir"
Write-Host "API port: $($serverUri.Port)"
