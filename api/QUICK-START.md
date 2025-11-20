# 🚀 Quick Start Guide - Docker

## Inicio Rápido (Windows)

### 1. Verificar Docker

```powershell
docker --version
docker-compose --version
```

### 2. Construir y Levantar

```powershell
cd api
docker-compose build
docker-compose up -d
```

### 3. Inicializar Base de Datos

```powershell
docker-compose exec api python -m app.database.init_db
```

### 4. Verificar

```powershell
# Ver logs
docker-compose logs -f api

# Probar API
Invoke-WebRequest -Uri "http://localhost:8000/api/health"
```

## Comandos Útiles

```powershell
# Ver logs en tiempo real
docker-compose logs -f api

# Ver estado de contenedores
docker-compose ps

# Detener todo
docker-compose down

# Reiniciar
docker-compose restart

# Abrir shell en contenedor
docker-compose exec api /bin/bash
```

## URLs Importantes

- **API**: http://localhost:8000
- **Documentación**: http://localhost:8000/api/docs
- **Health Check**: http://localhost:8000/api/health

## Solución de Problemas

Si algo no funciona:

1. Ver logs: `docker-compose logs api`
2. Verificar estado: `docker-compose ps`
3. Reconstruir: `docker-compose build --no-cache`
4. Limpiar todo: `docker-compose down -v`

