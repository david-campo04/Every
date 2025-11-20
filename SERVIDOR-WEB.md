# Servidor Web - A2Z Clone

## 🚀 Inicio Rápido

### Windows
```bash
start-server.bat
```

### Linux/Mac
```bash
chmod +x start-server.sh
./start-server.sh
```

### Manual
```bash
python server.py
```

---

## 📋 Características

### ✅ Cookies Implementadas

1. **Newsletter Popup Cookie**
   - Si el usuario rechaza el popup de newsletter, se guarda una cookie
   - El popup no volverá a aparecer durante 1 año
   - Cookie: `newsletter_popup=dismissed`

2. **Sesión del Usuario**
   - Mantiene la sesión del usuario durante 7 días
   - Sincroniza con el servidor automáticamente
   - Cookie: `a2z_session_token`

### ✅ Servidor Web

- **Puerto**: 8080 (por defecto)
- **Acceso Local**: http://localhost:8080
- **Acceso desde Red**: http://[TU_IP]:8080
- **CORS**: Habilitado para todos los orígenes
- **Cache**: Deshabilitado para HTML (siempre carga datos frescos)

### ✅ Sincronización de Datos

- Los datos se cargan **siempre frescos** cada vez que entras a una pantalla
- No hay cache de datos, siempre se consulta la API
- Los productos, carrito, pedidos, etc. se actualizan automáticamente

---

## 🌐 Acceso desde Otros Dispositivos

### En la misma red WiFi:

1. **Inicia el servidor** (ver arriba)

2. **Obtén tu IP local**:
   - El servidor mostrará tu IP cuando inicie
   - Ejemplo: `http://192.168.1.100:8080`

3. **Accede desde otro dispositivo**:
   - Abre el navegador en tu teléfono/tablet
   - Ve a: `http://[TU_IP]:8080/templates/home/index.html`
   - Reemplaza `[TU_IP]` con la IP que mostró el servidor

### Ejemplo:
```
Servidor muestra: Network: http://192.168.1.100:8080
Acceso desde móvil: http://192.168.1.100:8080/templates/home/index.html
```

---

## 🔧 Configuración

### Cambiar Puerto

Edita `server.py` y cambia:
```python
port = 8080  # Cambia este número
```

### Cambiar Host

Por defecto escucha en todas las interfaces (`0.0.0.0`). Para solo local:
```python
host = '127.0.0.1'  # Solo localhost
```

---

## 📝 Endpoints del Servidor

### Cookies

- `POST /api/cookies/newsletter` - Guardar preferencia de newsletter
- `POST /api/cookies/session` - Refrescar sesión

### Archivos Estáticos

- Todos los archivos HTML, CSS, JS, imágenes se sirven automáticamente
- Rutas relativas funcionan correctamente

---

## 🔄 Flujo de Datos

1. **Usuario entra a una pantalla**
   - Se carga el HTML
   - Se ejecutan los scripts de inicialización

2. **Scripts cargan datos**
   - `templates-init.js` detecta la pantalla
   - Llama a `apiClient` para obtener datos frescos
   - Renderiza los datos en la pantalla

3. **Cookies se manejan automáticamente**
   - Newsletter popup verifica cookie antes de mostrar
   - Sesión se mantiene y sincroniza

4. **Datos siempre frescos**
   - Cada vez que entras a una pantalla, se consulta la API
   - No hay cache, siempre datos actualizados

---

## 🐛 Solución de Problemas

### El servidor no inicia
- Verifica que Python esté instalado: `python --version`
- Verifica que el puerto 8080 no esté en uso
- Cambia el puerto en `server.py` si es necesario

### No puedo acceder desde otro dispositivo
- Verifica que ambos dispositivos estén en la misma red WiFi
- Verifica que el firewall no esté bloqueando el puerto 8080
- Asegúrate de usar la IP correcta (la que muestra el servidor)

### Los datos no se actualizan
- Verifica que la API esté corriendo (puerto 8000)
- Abre la consola del navegador (F12) y revisa errores
- Verifica que `apiClient` esté configurado correctamente

### Las cookies no funcionan
- Verifica que el servidor esté corriendo (no funciona con `file://`)
- Revisa la consola del navegador para errores
- Asegúrate de que `cookies-handler.js` esté cargado

---

## 📱 Uso en Producción

Para producción, considera:
- Usar un servidor web profesional (Nginx, Apache)
- Configurar HTTPS
- Implementar rate limiting
- Configurar CORS apropiadamente
- Usar un servidor de aplicaciones (Gunicorn, uWSGI)

---

## ✅ Checklist

- [x] Servidor web funcionando
- [x] Cookies para newsletter popup
- [x] Cookies para sesión
- [x] Acceso desde otros dispositivos
- [x] Datos siempre frescos
- [x] Sincronización automática

---

¡Listo! El servidor está configurado y funcionando. 🎉

