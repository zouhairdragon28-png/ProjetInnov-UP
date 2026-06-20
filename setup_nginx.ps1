$nginxVersion = "1.26.1"
$zipUrl = "https://nginx.org/download/nginx-$nginxVersion.zip"
$currentDir = Get-Location
$zipPath = "$currentDir\nginx.zip"
$nginxDir = "$currentDir\nginx"

Write-Host "=============================================" -ForegroundColor Green
Write-Host "    Configuration Automatique de Nginx       " -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""

# 1. Download and Extract Nginx if not exists
if (-not (Test-Path $nginxDir)) {
    Write-Host "[1/4] Telechargement de Nginx $nginxVersion avec curl..." -ForegroundColor Cyan
    if (Test-Path $zipPath) { Remove-Item -Path $zipPath -Force }
    
    # Run curl.exe to download the zip file
    curl.exe -L -o "$zipPath" "$zipUrl"
    
    Write-Host "[2/4] Extraction des fichiers..." -ForegroundColor Cyan
    Expand-Archive -Path $zipPath -DestinationPath $currentDir
    
    # Rename folder to just 'nginx'
    Rename-Item -Path "$currentDir\nginx-$nginxVersion" -NewName "nginx"
    
    # Cleanup zip file
    Remove-Item -Path $zipPath -Force
    Write-Host "[OK] Nginx installe dans $nginxDir" -ForegroundColor Green
} else {
    Write-Host "[1/4] Nginx est deja telecharge dans le dossier 'nginx'." -ForegroundColor Yellow
}

# 2. Write custom nginx.conf
Write-Host "[3/4] Configuration du fichier nginx.conf..." -ForegroundColor Cyan
$nginxConf = @"
events {
    worker_connections 1024;
}

http {
    include       mime.types;
    default_type  application/octet-stream;

    sendfile        on;
    keepalive_timeout  65;

    server {
        listen       8080;
        server_name  localhost;

        # 1. Serve React Frontend static files
        location / {
            root   html;
            index  index.html index.htm;
            try_files `$uri `$uri/ /index.html;
        }

        # 2. Proxy API calls to Node.js Backend
        location /api/ {
            proxy_pass http://localhost:3001/api/;
            proxy_http_version 1.1;
            proxy_set_header Upgrade `$http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host `$host;
            proxy_cache_bypass `$http_upgrade;
        }

        # 3. Proxy upload files to Node.js uploads directory
        location /uploads/ {
            proxy_pass http://localhost:3001/uploads/;
            proxy_http_version 1.1;
            proxy_set_header Host `$host;
            proxy_cache_bypass `$http_upgrade;
        }
    }
}
"@

$utf8NoBomEncoding = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText("$nginxDir\conf\nginx.conf", $nginxConf, $utf8NoBomEncoding)
Write-Host "[OK] Fichier nginx.conf genere avec succes." -ForegroundColor Green

# 3. Build React App and copy to Nginx html directory
Write-Host "[4/4] Compilation du Frontend (npm run build)..." -ForegroundColor Cyan
cd "$currentDir\frontend"
npm install
npm run build

if (Test-Path "$currentDir\frontend\dist") {
    Write-Host "Copie de la version compile (dist) vers Nginx html..." -ForegroundColor Cyan
    # Clear old html folder
    Remove-Item -Path "$nginxDir\html\*" -Recurse -Force -ErrorAction SilentlyContinue
    # Copy new dist files
    Copy-Item -Path "$currentDir\frontend\dist\*" -Destination "$nginxDir\html" -Recurse -Force
    Write-Host "[OK] Compilation et copie terminees avec succes !" -ForegroundColor Green
} else {
    Write-Host "Error: La compilation du frontend a echoue (medias dist introuvables)." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=============================================" -ForegroundColor Green
Write-Host "Nginx est configure et pret !" -ForegroundColor Green
Write-Host "Vous pouvez utiliser Lancer_Avec_Nginx.bat pour tout demarrer." -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
