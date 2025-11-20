#!/bin/bash
# Bash script to test Docker setup

echo "🐳 Testing Docker Configuration..."

# Check if Docker is running
echo ""
echo "📋 Checking Docker..."
if docker --version > /dev/null 2>&1; then
    echo "✅ Docker is installed"
else
    echo "❌ Docker is not installed or not running"
    exit 1
fi

# Check if Docker Compose is available
if docker-compose --version > /dev/null 2>&1; then
    echo "✅ Docker Compose is installed"
else
    echo "❌ Docker Compose is not installed"
    exit 1
fi

# Validate docker-compose.yml
echo ""
echo "📋 Validating docker-compose.yml..."
if docker-compose config > /dev/null 2>&1; then
    echo "✅ docker-compose.yml is valid"
else
    echo "❌ docker-compose.yml has errors"
    exit 1
fi

# Build images
echo ""
echo "🔨 Building Docker images..."
docker-compose build

if [ $? -eq 0 ]; then
    echo "✅ Images built successfully"
else
    echo "❌ Failed to build images"
    exit 1
fi

# Start containers
echo ""
echo "🚀 Starting containers..."
docker-compose up -d

if [ $? -eq 0 ]; then
    echo "✅ Containers started"
else
    echo "❌ Failed to start containers"
    exit 1
fi

# Wait for services to be ready
echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check container status
echo ""
echo "📊 Container Status:"
docker-compose ps

# Test health endpoint
echo ""
echo "🏥 Testing health endpoint..."
sleep 5

if curl -f http://localhost:8000/api/health > /dev/null 2>&1; then
    echo "✅ API is healthy and responding"
    curl -s http://localhost:8000/api/health | echo
else
    echo "⚠️  Health check failed (service may still be starting)"
    echo "Check logs with: docker-compose logs api"
fi

echo ""
echo "✅ Docker setup test completed!"
echo ""
echo "📝 Useful commands:"
echo "  View logs: docker-compose logs -f api"
echo "  Stop: docker-compose down"
echo "  Restart: docker-compose restart"
echo "  Shell: docker-compose exec api /bin/bash"

