# Inicio Rápido - A2Z Clone

## 🚀 Pasos para Iniciar Todo

### 1. Iniciar la API (Docker) ✅

La API ya está corriendo en Docker. Si no está corriendo:

```bash
cd api
docker-compose up -d
```

**Verificar que está corriendo:**
- http://localhost:8000/api/health
- http://localhost:8000/api/docs

---

### 2. Iniciar el Servidor Web (Python) ⚠️

El servidor web **NO está en Docker**, debe iniciarse por separado:

#### Windows:
```bash
start-server.bat
```

#### Linux/Mac:
```bash
chmod +x start-server.sh
./start-server.sh
```

#### Manual:
```bash
python server.py
```

**El servidor mostrará:**
```
Server running on:
  Local:   http://localhost:8080
  Network: http://[TU_IP]:8080
```

---

## 📋 Estado Actual

### ✅ Ya Corriendo (Docker):
- **API FastAPI**: Puerto 8000
- **Base de Datos PostgreSQL**: Puerto 5432

### ⚠️ Debe Iniciarse:
- **Servidor Web Python**: Puerto 8080

---

## 🌐 Acceso

Una vez que ambos servidores estén corriendo:

### Local:
- **Home**: http://localhost:8080/templates/home/index.html
- **API**: http://localhost:8000/api/docs

### Desde Otros Dispositivos (misma red):
- **Home**: http://[TU_IP]:8080/templates/home/index.html
- (Reemplaza [TU_IP] con la IP que muestra el servidor)

---

## 🔍 Verificar Estado

### Verificar API:
```bash
cd api
docker-compose ps
```

### Verificar Servidor Web:
- Debe estar mostrando mensajes en la consola
- Debe responder en http://localhost:8080

---

## ⚡ Inicio Automático (Opcional)

Puedes crear un script que inicie ambos:

### Windows (`start-all.bat`):
```batch
@echo off
echo Iniciando API...
cd api
start docker-compose up
cd ..
timeout /t 5
echo Iniciando Servidor Web...
start python server.py
```

### Linux/Mac (`start-all.sh`):
```bash
#!/bin/bash
echo "Iniciando API..."
cd api && docker-compose up -d && cd ..
sleep 5
echo "Iniciando Servidor Web..."
python3 server.py
```

---

## 📝 Notas

- **API**: Corre en Docker, se reinicia automáticamente
- **Servidor Web**: Corre fuera de Docker, debe iniciarse manualmente
- **Puertos**:
  - API: 8000
  - DB: 5432
  - Web: 8080

---

¡Listo! Ahora tienes todo funcionando. 🎉

