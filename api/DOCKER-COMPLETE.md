# Docker Setup Completo - A2Z Clone

## 🐳 Servicios en Docker

Ahora **TODOS** los servicios están en Docker y se inician automáticamente:

### 1. Base de Datos (PostgreSQL)
- **Contenedor**: `a2z_db`
- **Puerto**: 5432
- **Estado**: ✅ Corriendo

### 2. API (FastAPI)
- **Contenedor**: `a2z_api`
- **Puerto**: 8000
- **URL**: http://localhost:8000/api
- **Estado**: ✅ Corriendo

### 3. Servidor Web (Python HTTP)
- **Contenedor**: `a2z_web`
- **Puerto**: 8080
- **URL**: http://localhost:8080
- **Estado**: ✅ Corriendo

---

## 🚀 Comandos Principales

### Iniciar todos los servicios
```bash
cd api
docker-compose up -d
```

### Ver estado de todos los servicios
```bash
cd api
docker-compose ps
```

### Ver logs de un servicio específico
```bash
# Logs del servidor web
docker-compose logs -f web

# Logs de la API
docker-compose logs -f api

# Logs de la base de datos
docker-compose logs -f db
```

### Detener todos los servicios
```bash
cd api
docker-compose down
```

### Reiniciar un servicio específico
```bash
cd api
docker-compose restart web
docker-compose restart api
```

### Reconstruir un servicio (después de cambios)
```bash
cd api
docker-compose up -d --build web
```

---

## 🌐 URLs de Acceso

### Local
- **Home**: http://localhost:8080/templates/home/index.html
- **API Docs**: http://localhost:8000/api/docs
- **API Health**: http://localhost:8000/api/health

### Desde otros dispositivos (misma red)
- **Home**: http://[TU_IP]:8080/templates/home/index.html
- **API**: http://[TU_IP]:8000/api

---

## 📋 Verificación

### Verificar que todo está corriendo:
```bash
cd api
docker-compose ps
```

Deberías ver:
```
NAME      STATUS
a2z_db    Up (healthy)
a2z_api   Up (healthy)
a2z_web   Up
```

### Verificar que el servidor web responde:
```bash
curl http://localhost:8080
```

### Verificar que la API responde:
```bash
curl http://localhost:8000/api/health
```

---

## 🔧 Configuración

### Cambiar puertos

Edita `api/docker-compose.yml`:

```yaml
web:
  ports:
    - "8080:8080"  # Cambia el primer número (puerto host)
```

Luego reinicia:
```bash
docker-compose up -d --force-recreate web
```

---

## 🐛 Solución de Problemas

### El servidor web no inicia
```bash
# Ver logs
docker-compose logs web

# Reconstruir
docker-compose up -d --build web
```

### Los servicios no se comunican
- Verifica que estén en la misma red: `docker network ls`
- Verifica que los contenedores estén corriendo: `docker-compose ps`

### Puerto ya en uso
- Cambia el puerto en `docker-compose.yml`
- O detén el proceso que usa ese puerto

---

## ✅ Ventajas de Docker

1. **Inicio Automático**: Todos los servicios se inician juntos
2. **Aislamiento**: Cada servicio corre en su propio contenedor
3. **Portabilidad**: Funciona igual en cualquier máquina
4. **Fácil Gestión**: Un solo comando para todo
5. **Logs Centralizados**: Fácil ver logs de todos los servicios

---

## 📝 Notas

- Los servicios se reinician automáticamente si fallan (`restart: unless-stopped`)
- Los logs se rotan automáticamente (máximo 10MB, 3 archivos)
- Los volúmenes persisten los datos entre reinicios

---

¡Todo está configurado y funcionando! 🎉

