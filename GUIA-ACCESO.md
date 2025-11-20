# Guía de Acceso a las Pantallas - A2Z Clone

## 📋 Requisitos Previos

### 1. API debe estar corriendo

Primero, asegúrate de que la API esté funcionando:

```bash
cd api
docker-compose up
```

O si prefieres desarrollo:

```bash
cd api
docker-compose -f docker-compose.dev.yml up
```

La API estará disponible en: **http://localhost:8000**

Puedes verificar que está funcionando visitando:
- **http://localhost:8000/api/health** - Health check
- **http://localhost:8000/api/docs** - Documentación interactiva (Swagger)

---

## 🌐 Acceso a las Pantallas HTML

### Opción 1: Abrir directamente los archivos HTML (Recomendado para desarrollo)

Puedes abrir los archivos HTML directamente en tu navegador. Sin embargo, **necesitas que la API esté corriendo** para que funcionen correctamente.

#### Pantalla Principal (Home)
```
templates/home/index.html
```
O simplemente abre:
```
index.html
```
(este archivo redirige automáticamente a `templates/home/index.html`)

#### Tienda (Shop)
```
templates/shop/shop.html
```

#### Detalle de Producto
```
templates/product/product-detail.html?id=1
```
(Reemplaza `1` con el ID del producto que quieras ver)

#### Carrito
```
templates/account/cart.html
```

#### Checkout
```
templates/account/checkout.html
```

#### Login
```
templates/account/login.html
```

#### Mi Cuenta
```
templates/account/my-account.html
```

#### Dashboard de Vendedor
```
templates/vendor/vendor-dashboard.html
```

---

### Opción 2: Usar un servidor web local (Recomendado para producción)

Para evitar problemas de CORS y tener una mejor experiencia, puedes usar un servidor web local.

#### Con Python (si tienes Python instalado):

```bash
# Python 3
python -m http.server 8080

# O Python 2
python -m SimpleHTTPServer 8080
```

Luego accede a:
- **http://localhost:8080/templates/home/index.html**

#### Con Node.js (si tienes Node.js instalado):

```bash
# Instalar http-server globalmente
npm install -g http-server

# Ejecutar servidor
http-server -p 8080
```

Luego accede a:
- **http://localhost:8080/templates/home/index.html**

#### Con PHP (si tienes PHP instalado):

```bash
php -S localhost:8080
```

Luego accede a:
- **http://localhost:8080/templates/home/index.html**

---

## 🔗 URLs Completas de Acceso

### Si usas servidor local en puerto 8080:

| Pantalla | URL |
|----------|-----|
| **Home** | http://localhost:8080/templates/home/index.html |
| **Shop** | http://localhost:8080/templates/shop/shop.html |
| **Producto** | http://localhost:8080/templates/product/product-detail.html?id=1 |
| **Carrito** | http://localhost:8080/templates/account/cart.html |
| **Checkout** | http://localhost:8080/templates/account/checkout.html |
| **Login** | http://localhost:8080/templates/account/login.html |
| **Mi Cuenta** | http://localhost:8080/templates/account/my-account.html |
| **Dashboard Vendedor** | http://localhost:8080/templates/vendor/vendor-dashboard.html |

### Si abres directamente los archivos:

| Pantalla | Ruta Relativa desde la raíz |
|----------|----------------------------|
| **Home** | `templates/home/index.html` |
| **Shop** | `templates/shop/shop.html` |
| **Producto** | `templates/product/product-detail.html?id=1` |
| **Carrito** | `templates/account/cart.html` |
| **Checkout** | `templates/account/checkout.html` |
| **Login** | `templates/account/login.html` |
| **Mi Cuenta** | `templates/account/my-account.html` |
| **Dashboard Vendedor** | `templates/vendor/vendor-dashboard.html` |

---

## ⚙️ Configuración de la API

La API está configurada para correr en **http://localhost:8000** por defecto.

Si necesitas cambiar la URL de la API, edita el archivo:
```
js/api-client.js
```

Y cambia la línea:
```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

---

## 🚀 Inicio Rápido

### Paso 1: Iniciar la API
```bash
cd api
docker-compose up
```

### Paso 2: Abrir la pantalla principal

**Opción A - Directo:**
- Navega a la carpeta del proyecto
- Abre `index.html` o `templates/home/index.html` en tu navegador

**Opción B - Con servidor:**
```bash
# En la raíz del proyecto
python -m http.server 8080
```
- Abre: http://localhost:8080/templates/home/index.html

---

## 🔍 Verificación

### Verificar que la API está funcionando:

1. Abre en el navegador: **http://localhost:8000/api/health**
   - Deberías ver: `{"status":"healthy",...}`

2. Abre: **http://localhost:8000/api/docs**
   - Deberías ver la documentación interactiva de Swagger

### Verificar que las pantallas cargan:

1. Abre la pantalla principal
2. Abre la consola del navegador (F12)
3. Deberías ver que se están cargando productos desde la API
4. Si hay errores, verifica que la API esté corriendo

---

## 📝 Notas Importantes

1. **CORS**: La API está configurada para aceptar peticiones desde cualquier origen (`allow_origins=["*"]`), así que no deberías tener problemas de CORS.

2. **Autenticación**: Para usar funciones que requieren login (carrito, checkout, etc.), primero debes registrarte o hacer login.

3. **Base de Datos**: La API usa PostgreSQL en Docker. Asegúrate de que el contenedor de la base de datos esté corriendo.

4. **Puertos**:
   - API: `8000`
   - Base de Datos: `5432`
   - Servidor Web (si usas): `8080` (o el que prefieras)

---

## 🐛 Solución de Problemas

### Error: "Failed to fetch" o "Network error"
- Verifica que la API esté corriendo: http://localhost:8000/api/health
- Verifica que no haya un firewall bloqueando el puerto 8000

### Error: "CORS policy"
- La API ya está configurada para permitir CORS
- Si persiste, verifica que estés accediendo desde `localhost` o `127.0.0.1`

### Los productos no se cargan
- Abre la consola del navegador (F12) y revisa los errores
- Verifica que la API tenga productos en la base de datos
- Prueba acceder directamente a: http://localhost:8000/api/products/

### No puedo hacer login
- Verifica que la API esté corriendo
- Revisa la consola del navegador para ver errores
- Asegúrate de tener usuarios registrados en la base de datos

---

## 📞 Endpoints de la API

La API está disponible en: **http://localhost:8000/api**

Endpoints principales:
- `GET /api/products/` - Listar productos
- `GET /api/products/{id}` - Ver producto
- `POST /api/auth/register` - Registrarse
- `POST /api/auth/login` - Login
- `GET /api/cart/` - Ver carrito
- `POST /api/cart/items` - Agregar al carrito
- `POST /api/orders/` - Crear pedido
- Y muchos más... (ver `/api/docs`)

---

¡Listo! Ahora puedes acceder a todas las pantallas y usar la aplicación completa. 🎉

