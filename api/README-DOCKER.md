# Docker Setup - A2Z Clone API

Guía completa para ejecutar la API con Docker.

## 🐳 Requisitos Previos

- Docker (versión 20.10 o superior)
- Docker Compose (versión 2.0 o superior)

## 🚀 Inicio Rápido

### 1. Construir y levantar los contenedores

```bash
# Construir las imágenes
make build

# O manualmente:
docker-compose build

# Levantar los contenedores
make up

# O manualmente:
docker-compose up -d
```

### 2. Inicializar la base de datos

```bash
# Inicializar tablas
make init-db

# O manualmente:
docker-compose exec api python -m app.database.init_db
```

### 3. Verificar que todo funciona

```bash
# Ver logs
make logs

# Verificar estado
make status

# Probar la API
curl http://localhost:8000/api/health
```

## 📋 Comandos Disponibles

### Usando Makefile (recomendado)

```bash
make help          # Ver todos los comandos disponibles
make build         # Construir imágenes Docker
make up            # Levantar contenedores
make down          # Detener contenedores
make logs          # Ver logs de la API
make logs-db       # Ver logs de la base de datos
make logs-all      # Ver todos los logs
make restart       # Reiniciar contenedores
make clean         # Limpiar contenedores y volúmenes
make init-db       # Inicializar base de datos
make shell         # Abrir shell en el contenedor API
make status        # Ver estado de contenedores
```

### Usando Docker Compose directamente

```bash
# Construir
docker-compose build

# Levantar
docker-compose up -d

# Ver logs
docker-compose logs -f api

# Detener
docker-compose down

# Reiniciar
docker-compose restart

# Ver estado
docker-compose ps

# Ejecutar comando en contenedor
docker-compose exec api python -m app.database.init_db
```

## 🔧 Desarrollo

Para desarrollo con hot-reload:

```bash
# Usar configuración de desarrollo
make dev

# O manualmente:
docker-compose -f docker-compose.dev.yml up -d

# Ver logs de desarrollo
make dev-logs

# Detener desarrollo
make dev-down
```

## 📊 Servicios

### API
- **Puerto**: 8000
- **URL**: http://localhost:8000
- **Documentación**: http://localhost:8000/api/docs
- **Health Check**: http://localhost:8000/api/health

### Base de Datos PostgreSQL
- **Puerto**: 5432
- **Usuario**: a2z_user
- **Contraseña**: a2z_password
- **Base de datos**: a2z_clone_db

## 🔍 Ver Logs

### Logs en tiempo real
```bash
# Solo API
docker-compose logs -f api

# Solo base de datos
docker-compose logs -f db

# Todos los servicios
docker-compose logs -f
```

### Logs con límite de líneas
```bash
# Últimas 100 líneas
docker-compose logs --tail=100 api

# Desde un tiempo específico
docker-compose logs --since 10m api
```

## 🗄️ Base de Datos

### Conectar a la base de datos

```bash
# Desde el host
psql -h localhost -U a2z_user -d a2z_clone_db

# Desde el contenedor
docker-compose exec db psql -U a2z_user -d a2z_clone_db
```

### Backup de base de datos

```bash
# Crear backup
docker-compose exec db pg_dump -U a2z_user a2z_clone_db > backup.sql

# Restaurar backup
docker-compose exec -T db psql -U a2z_user a2z_clone_db < backup.sql
```

## 🧹 Limpieza

### Limpiar contenedores y volúmenes

```bash
# Detener y eliminar contenedores, volúmenes
make clean

# O manualmente:
docker-compose down -v
```

### Limpiar imágenes no utilizadas

```bash
docker system prune -a
```

## 🔐 Variables de Entorno

Las variables de entorno se pueden configurar en:

1. Archivo `.env` (crear desde `env.example`)
2. En `docker-compose.yml` directamente
3. Como variables de entorno del sistema

### Variables importantes:

- `DATABASE_URL`: URL de conexión a la base de datos
- `SECRET_KEY`: Clave secreta para JWT (cambiar en producción)
- `DEBUG`: Modo debug (True/False)
- `ALLOWED_ORIGINS`: Orígenes permitidos para CORS

## 🐛 Troubleshooting

### El contenedor no inicia

```bash
# Ver logs detallados
docker-compose logs api

# Verificar estado
docker-compose ps

# Reiniciar
docker-compose restart api
```

### Error de conexión a la base de datos

```bash
# Verificar que la BD está corriendo
docker-compose ps db

# Ver logs de la BD
docker-compose logs db

# Verificar conectividad
docker-compose exec api python -c "import psycopg2; psycopg2.connect('postgresql://a2z_user:a2z_password@db:5432/a2z_clone_db')"
```

### Puerto ya en uso

Si el puerto 8000 está ocupado, cambiar en `docker-compose.yml`:

```yaml
ports:
  - "8001:8000"  # Cambiar 8001 por el puerto deseado
```

### Reconstruir desde cero

```bash
# Detener todo
docker-compose down -v

# Reconstruir
docker-compose build --no-cache

# Levantar
docker-compose up -d
```

## 📝 Notas

- Los logs están configurados con rotación (máx 10MB, 3 archivos)
- La base de datos persiste en un volumen Docker
- Los uploads se guardan en `./uploads` (montado como volumen)
- El health check verifica que la API esté respondiendo cada 30 segundos

## 🚀 Producción

Para producción, asegúrate de:

1. Cambiar `SECRET_KEY` por una clave segura
2. Configurar `DEBUG=False`
3. Usar un proxy reverso (nginx)
4. Configurar SSL/TLS
5. Usar variables de entorno seguras
6. Configurar backups de base de datos

