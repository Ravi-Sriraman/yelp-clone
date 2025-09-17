#!/bin/bash

# Yelp Application Docker Startup Script

set -e

echo "🚀 Starting Yelp Application with Docker..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose > /dev/null 2>&1; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Function to wait for service to be ready
wait_for_service() {
    local service=$1
    local port=$2
    local max_attempts=30
    local attempt=1

    echo "⏳ Waiting for $service to be ready..."

    while [ $attempt -le $max_attempts ]; do
        if curl -f http://localhost:$port/actuator/health > /dev/null 2>&1; then
            echo "✅ $service is ready!"
            return 0
        fi

        echo "🔄 Attempt $attempt/$max_attempts - $service not ready yet..."
        sleep 2
        attempt=$((attempt + 1))
    done

    echo "❌ $service failed to start within expected time"
    return 1
}

# Stop and remove existing containers
echo "🧹 Cleaning up existing containers..."
docker-compose down --remove-orphans

# Build and start services
echo "🏗️  Building and starting services..."
docker-compose up --build -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 10

# Wait for the application to be ready
wait_for_service "Yelp Application" 8080

echo ""
echo "🎉 Yelp Application is now running!"
echo ""
echo "📋 Service Information:"
echo "   🌐 Application: http://localhost:8080"
echo "   🏥 Health Check: http://localhost:8080/actuator/health"
echo "   🗄️  PostgreSQL: localhost:5432"
echo "   🔴 Redis: localhost:6379"
echo ""
echo "📚 API Endpoints:"
echo "   👤 Users: http://localhost:8080/api/users"
echo "   🏢 Businesses: http://localhost:8080/api/businesses"
echo "   🔍 Search: http://localhost:8080/api/businesses/search"
echo ""
echo "🛠️  Management Commands:"
echo "   📊 View logs: docker-compose logs -f"
echo "   🛑 Stop services: docker-compose down"
echo "   🔄 Restart: docker-compose restart"
echo ""