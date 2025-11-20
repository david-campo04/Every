# A2Z Clone API

API REST para la plataforma de e-commerce A2Z Clone, desarrollada con FastAPI.

## 🚀 Características

- **FastAPI**: Framework moderno y rápido para construir APIs
- **Autenticación**: Sistema de autenticación con JWT
- **Productos**: Gestión completa de productos
- **Pedidos**: Sistema de pedidos y gestión de órdenes
- **Carrito**: Carrito de compras
- **Usuarios**: Gestión de usuarios y perfiles
- **Vendedores**: Panel de vendedores
- **Categorías**: Sistema de categorías de productos
- **Reseñas**: Sistema de reseñas y calificaciones

## 📁 Estructura del Proyecto

```
api/
├── main.py                 # Punto de entrada de la aplicación
├── requirements.txt        # Dependencias del proyecto
├── .env.example           # Ejemplo de variables de entorno
├── README.md             # Este archivo
└── app/
    ├── __init__.py
    ├── routers/          # Routers de la API
    │   ├── auth.py      # Autenticación
    │   ├── products.py  # Productos
    │   ├── users.py     # Usuarios
    │   ├── orders.py    # Pedidos
    │   ├── cart.py      # Carrito
    │   ├── categories.py # Categorías
    │   ├── vendors.py   # Vendedores
    │   └── reviews.py   # Reseñas
    ├── schemas/          # Esquemas Pydantic
    ├── models/          # Modelos de base de datos
    ├── database/        # Configuración de BD
    └── utils/           # Utilidades
```

## 🛠️ Instalación

### 1. Crear entorno virtual

```bash
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
```

### 2. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus configuraciones
```

### 4. Ejecutar la aplicación

```bash
# Desarrollo
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# O usando Python directamente
python main.py
```

La API estará disponible en:
- **API**: http://localhost:8000
- **Documentación Swagger**: http://localhost:8000/api/docs
- **Documentación ReDoc**: http://localhost:8000/api/redoc

## 📚 Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener usuario actual
- `POST /api/auth/forgot-password` - Solicitar reset de contraseña
- `POST /api/auth/reset-password` - Resetear contraseña

### Productos
- `GET /api/products/` - Listar productos (con filtros)
- `GET /api/products/{id}` - Obtener producto por ID
- `POST /api/products/` - Crear producto
- `PUT /api/products/{id}` - Actualizar producto
- `DELETE /api/products/{id}` - Eliminar producto

### Pedidos
- `GET /api/orders/` - Listar pedidos del usuario
- `GET /api/orders/{id}` - Obtener pedido por ID
- `POST /api/orders/` - Crear nuevo pedido
- `PUT /api/orders/{id}/status` - Actualizar estado del pedido
- `POST /api/orders/{id}/cancel` - Cancelar pedido

### Carrito
- `GET /api/cart/` - Obtener carrito
- `POST /api/cart/items` - Agregar item al carrito
- `PUT /api/cart/items/{product_id}` - Actualizar cantidad
- `DELETE /api/cart/items/{product_id}` - Eliminar item
- `DELETE /api/cart/` - Vaciar carrito

### Usuarios
- `GET /api/users/me` - Obtener perfil actual
- `PUT /api/users/me` - Actualizar perfil
- `GET /api/users/{id}` - Obtener usuario (admin)
- `GET /api/users/` - Listar usuarios (admin)

### Categorías
- `GET /api/categories/` - Listar categorías
- `GET /api/categories/{id}` - Obtener categoría
- `POST /api/categories/` - Crear categoría
- `PUT /api/categories/{id}` - Actualizar categoría
- `DELETE /api/categories/{id}` - Eliminar categoría

### Vendedores
- `GET /api/vendors/` - Listar vendedores
- `GET /api/vendors/{id}` - Obtener vendedor
- `GET /api/vendors/{id}/products` - Productos del vendedor
- `POST /api/vendors/` - Crear vendedor
- `PUT /api/vendors/{id}` - Actualizar vendedor

### Reseñas
- `GET /api/reviews/product/{product_id}` - Reseñas de un producto
- `POST /api/reviews/` - Crear reseña
- `PUT /api/reviews/{id}` - Actualizar reseña
- `DELETE /api/reviews/{id}` - Eliminar reseña

## 🔐 Autenticación

La API utiliza JWT (JSON Web Tokens) para autenticación. Para acceder a endpoints protegidos:

1. Iniciar sesión en `/api/auth/login`
2. Obtener el token de acceso
3. Incluir el token en el header: `Authorization: Bearer <token>`

## 🗄️ Base de Datos

La API está preparada para trabajar con PostgreSQL o SQLite. Configura la URL de conexión en el archivo `.env`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/a2z_clone_db
```

## 🧪 Testing

```bash
# Ejecutar tests
pytest

# Con cobertura
pytest --cov=app
```

## 📝 Desarrollo

### Formateo de código

```bash
black .
flake8 .
mypy .
```

## 🚧 Estado del Proyecto

⚠️ **Nota**: Esta es una estructura inicial. Los endpoints están definidos pero necesitan implementación completa de:
- Lógica de negocio
- Conexión a base de datos
- Validaciones adicionales
- Manejo de errores mejorado
- Tests unitarios e integración

## 📄 Licencia

Este proyecto es parte de A2Z Clone e-commerce platform.

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request


