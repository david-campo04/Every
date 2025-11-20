#!/bin/bash
set -e

echo "🚀 Starting A2Z Clone API..."

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
max_attempts=30
attempt=0

until python -c "import psycopg2; psycopg2.connect('${DATABASE_URL}')" 2>/dev/null; do
  attempt=$((attempt + 1))
  if [ $attempt -ge $max_attempts ]; then
    echo "❌ Database connection failed after $max_attempts attempts"
    exit 1
  fi
  echo "⏳ Database is unavailable - sleeping (attempt $attempt/$max_attempts)"
  sleep 2
done

echo "✅ Database is ready!"

# Initialize database if needed
echo "📦 Initializing database..."
python -m app.database.init_db || echo "⚠️  Database initialization skipped (may already exist)"

echo "🎉 Starting application server..."
exec "$@"

