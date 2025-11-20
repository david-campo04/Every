# Modelos de Base de Datos - A2Z Clone API

Documentación de los modelos de base de datos basados en las pantallas del frontend.

## 📊 Modelos Principales

### 1. **User** (Usuario)
Modelo para usuarios del sistema (clientes, vendedores, administradores).

**Campos:**
- `id`: ID único
- `email`: Email único del usuario
- `password_hash`: Hash de la contraseña
- `full_name`: Nombre completo
- `phone`: Teléfono (opcional)
- `role`: Rol (customer, vendor, admin)
- `is_active`: Estado activo/inactivo
- `created_at`, `updated_at`: Timestamps

**Relaciones:**
- `orders`: Pedidos del usuario
- `cart_items`: Items en el carrito
- `reviews`: Reseñas realizadas
- `addresses`: Direcciones guardadas
- `wishlist_items`: Lista de deseos
- `vendor`: Perfil de vendedor (si aplica)

---

### 2. **Product** (Producto)
Modelo principal para productos del catálogo.

**Campos:**
- `id`: ID único
- `name`: Nombre del producto
- `description`: Descripción completa
- `short_description`: Descripción corta
- `price`: Precio
- `stock`: Cantidad en stock
- `sku`: Código SKU único
- `category_id`: Categoría del producto
- `vendor_id`: Vendedor (opcional)
- `brand`, `season`, `color`, `fit`, `size`: Información adicional
- `attributes`: Atributos adicionales (JSON)
- `rating`: Calificación promedio
- `review_count`: Número de reseñas
- `is_active`, `is_featured`: Estados
- `created_at`, `updated_at`: Timestamps

**Relaciones:**
- `category`: Categoría
- `vendor`: Vendedor
- `images`: Imágenes del producto
- `order_items`: Items en pedidos
- `cart_items`: Items en carritos
- `reviews`: Reseñas
- `wishlist_items`: En listas de deseos

---

### 3. **ProductImage** (Imagen de Producto)
Imágenes asociadas a productos.

**Campos:**
- `id`: ID único
- `product_id`: Producto asociado
- `image_url`: URL de la imagen
- `is_primary`: Imagen principal
- `display_order`: Orden de visualización
- `created_at`: Timestamp

---

### 4. **Category** (Categoría)
Categorías de productos con soporte para subcategorías.

**Campos:**
- `id`: ID único
- `name`: Nombre de la categoría
- `description`: Descripción
- `parent_id`: Categoría padre (para subcategorías)
- `created_at`, `updated_at`: Timestamps

**Relaciones:**
- `parent`: Categoría padre
- `subcategories`: Subcategorías
- `products`: Productos en esta categoría

---

### 5. **Vendor** (Vendedor)
Perfil de vendedor asociado a un usuario.

**Campos:**
- `id`: ID único
- `user_id`: Usuario asociado (único)
- `name`: Nombre del vendedor
- `description`: Descripción
- `email`, `phone`, `address`: Información de contacto
- `rating`: Calificación promedio
- `product_count`: Número de productos
- `is_active`: Estado activo
- `created_at`, `updated_at`: Timestamps

**Relaciones:**
- `user`: Usuario asociado
- `products`: Productos del vendedor

---

### 6. **Order** (Pedido)
Pedidos realizados por usuarios.

**Campos:**
- `id`: ID único
- `user_id`: Usuario que realizó el pedido
- `order_number`: Número de pedido único
- `status`: Estado (pending, confirmed, processing, shipped, delivered, cancelled, refunded)
- `shipping_address`, `billing_address`: Direcciones
- `payment_method`: Método de pago
- `payment_status`: Estado del pago
- `subtotal`, `shipping_cost`, `discount`, `total_amount`: Montos
- `notes`: Notas adicionales
- `coupon_code`: Código de cupón aplicado
- `created_at`, `updated_at`, `shipped_at`, `delivered_at`: Timestamps

**Relaciones:**
- `user`: Usuario
- `items`: Items del pedido

---

### 7. **OrderItem** (Item de Pedido)
Items individuales dentro de un pedido.

**Campos:**
- `id`: ID único
- `order_id`: Pedido asociado
- `product_id`: Producto
- `quantity`: Cantidad
- `price`: Precio al momento del pedido
- `subtotal`: Total del item (quantity * price)
- `created_at`: Timestamp

**Relaciones:**
- `order`: Pedido
- `product`: Producto

---

### 8. **Cart** (Carrito)
Items en el carrito de compras del usuario.

**Campos:**
- `id`: ID único
- `user_id`: Usuario
- `product_id`: Producto
- `quantity`: Cantidad
- `created_at`, `updated_at`: Timestamps

**Relaciones:**
- `user`: Usuario
- `product`: Producto

---

### 9. **Review** (Reseña)
Reseñas y calificaciones de productos.

**Campos:**
- `id`: ID único
- `product_id`: Producto reseñado
- `user_id`: Usuario que reseña
- `rating`: Calificación (1-5)
- `comment`: Comentario
- `is_approved`: Aprobada/No aprobada
- `created_at`, `updated_at`: Timestamps

**Relaciones:**
- `product`: Producto
- `user`: Usuario

---

### 10. **Address** (Dirección)
Direcciones de envío y facturación de usuarios.

**Campos:**
- `id`: ID único
- `user_id`: Usuario
- `first_name`, `last_name`: Nombre
- `email`, `phone`: Contacto
- `company_name`: Empresa (opcional)
- `address`, `country`, `city`, `state`, `zipcode`: Dirección completa
- `is_billing`, `is_shipping`, `is_default`: Tipos y estado
- `created_at`, `updated_at`: Timestamps

**Relaciones:**
- `user`: Usuario

---

### 11. **Coupon** (Cupón)
Códigos promocionales y cupones de descuento.

**Campos:**
- `id`: ID único
- `code`: Código único del cupón
- `description`: Descripción
- `discount_type`: Tipo (percentage, fixed)
- `discount_value`: Valor del descuento
- `min_purchase_amount`: Monto mínimo de compra
- `max_discount_amount`: Descuento máximo (opcional)
- `usage_limit`: Límite de usos totales
- `used_count`: Usos actuales
- `valid_from`, `valid_to`: Fechas de validez
- `is_active`: Estado activo
- `created_at`, `updated_at`: Timestamps

---

### 12. **Wishlist** (Lista de Deseos)
Productos guardados en lista de deseos.

**Campos:**
- `id`: ID único
- `user_id`: Usuario
- `product_id`: Producto
- `created_at`: Timestamp

**Relaciones:**
- `user`: Usuario
- `product`: Producto

**Constraints:**
- Combinación única de `user_id` y `product_id`

---

### 13. **Notification** (Notificación)
Notificaciones para usuarios y vendedores.

**Campos:**
- `id`: ID único
- `user_id`: Usuario (opcional, null para notificaciones globales)
- `vendor_id`: Vendedor (opcional)
- `type`: Tipo (order, review, product, system, message)
- `title`: Título
- `message`: Mensaje
- `is_read`: Leída/No leída
- `link`: URL relacionada (opcional)
- `created_at`: Timestamp

---

### 14. **Report** (Reporte)
Reportes e issues del vendor dashboard.

**Campos:**
- `id`: ID único
- `vendor_id`: Vendedor
- `user_id`: Usuario que reporta (opcional)
- `order_id`, `product_id`: Relaciones opcionales
- `title`: Título del reporte
- `description`: Descripción
- `priority`: Prioridad (low, medium, urgent)
- `status`: Estado (pending, in_progress, resolved, closed)
- `response`: Respuesta del vendedor
- `resolved_at`: Fecha de resolución
- `created_at`, `updated_at`: Timestamps

---

## 🔗 Relaciones Principales

```
User
├── orders (Order[])
├── cart_items (Cart[])
├── reviews (Review[])
├── addresses (Address[])
├── wishlist_items (Wishlist[])
└── vendor (Vendor) [opcional]

Vendor
├── user (User)
└── products (Product[])

Product
├── category (Category)
├── vendor (Vendor) [opcional]
├── images (ProductImage[])
├── order_items (OrderItem[])
├── cart_items (Cart[])
├── reviews (Review[])
└── wishlist_items (Wishlist[])

Order
├── user (User)
└── items (OrderItem[])

OrderItem
├── order (Order)
└── product (Product)

Category
├── parent (Category) [opcional]
├── subcategories (Category[])
└── products (Product[])
```

## 🚀 Inicialización

Para crear todas las tablas en la base de datos:

```bash
python -m app.database.init_db
```

O desde Python:

```python
from app.database.init_db import init_db
init_db()
```

## 📝 Notas

- Todos los modelos incluyen timestamps automáticos (`created_at`, `updated_at`)
- Las relaciones están configuradas con `cascade` apropiado
- Los enums están definidos para mantener consistencia de datos
- Se incluyen constraints donde es necesario (rating range, unique combinations)
- Los modelos están basados en las pantallas HTML existentes del frontend


