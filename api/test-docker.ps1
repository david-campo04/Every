# PowerShell script to test Docker setup
Write-Host "🐳 Testing Docker Configuration..." -ForegroundColor Cyan

# Check if Docker is running
Write-Host "`n📋 Checking Docker..." -ForegroundColor Yellow
try {
    docker --version | Out-Null
    Write-Host "✅ Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker is not installed or not running" -ForegroundColor Red
    exit 1
}

# Check if Docker Compose is available
try {
    docker-compose --version | Out-Null
    Write-Host "✅ Docker Compose is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker Compose is not installed" -ForegroundColor Red
    exit 1
}

# Validate docker-compose.yml
Write-Host "`n📋 Validating docker-compose.yml..." -ForegroundColor Yellow
try {
    docker-compose config | Out-Null
    Write-Host "✅ docker-compose.yml is valid" -ForegroundColor Green
} catch {
    Write-Host "❌ docker-compose.yml has errors" -ForegroundColor Red
    exit 1
}

# Build images
Write-Host "`n🔨 Building Docker images..." -ForegroundColor Yellow
docker-compose build

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Images built successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to build images" -ForegroundColor Red
    exit 1
}

# Start containers
Write-Host "`n🚀 Starting containers..." -ForegroundColor Yellow
docker-compose up -d

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Containers started" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to start containers" -ForegroundColor Red
    exit 1
}

# Wait for services to be ready
Write-Host "`n⏳ Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check container status
Write-Host "`n📊 Container Status:" -ForegroundColor Yellow
docker-compose ps

# Test health endpoint
Write-Host "`n🏥 Testing health endpoint..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/api/health" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ API is healthy and responding" -ForegroundColor Green
        Write-Host "Response: $($response.Content)" -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Health check failed (service may still be starting)" -ForegroundColor Yellow
    Write-Host "Check logs with: docker-compose logs api" -ForegroundColor Gray
}

Write-Host "`n✅ Docker setup test completed!" -ForegroundColor Green
Write-Host "`n📝 Useful commands:" -ForegroundColor Cyan
Write-Host "  View logs: docker-compose logs -f api" -ForegroundColor Gray
Write-Host "  Stop: docker-compose down" -ForegroundColor Gray
Write-Host "  Restart: docker-compose restart" -ForegroundColor Gray
Write-Host "  Shell: docker-compose exec api /bin/bash" -ForegroundColor Gray

