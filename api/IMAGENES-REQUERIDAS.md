# Validación de Imágenes Requeridas para Productos

## Resumen

Se ha implementado la validación para requerir que todos los productos (incluyendo ropa) tengan al menos una imagen de muestra al ser creados.

## Cambios Implementados

### 1. Campo `images` ahora es requerido

**Archivo**: `api/app/routers/products.py`

- El campo `images` en `ProductCreate` ahora es obligatorio
- Se usa `Field(..., min_length=1)` para validar que haya al menos una imagen
- Descripción: "At least one product image (sample/preview) is required"

### 2. Validación con Pydantic

Se agregó un validador personalizado que:
- Verifica que la lista de imágenes no esté vacía
- Valida que cada URL de imagen no esté vacía
- Elimina espacios en blanco de las URLs

```python
@field_validator('images')
@classmethod
def validate_images(cls, v):
    """Validate that images are not empty"""
    if not v or len(v) == 0:
        raise ValueError("At least one product image (sample/preview) is required")
    # Validate that image URLs are not empty strings
    for img_url in v:
        if not img_url or not img_url.strip():
            raise ValueError("Image URLs cannot be empty")
    return [url.strip() for url in v]  # Trim whitespace
```

### 3. Primera imagen como muestra

- La primera imagen en la lista se marca automáticamente como `is_primary=True`
- Esta es la imagen de muestra/preview del producto
- Se guarda en la base de datos con `display_order=0`

### 4. Validación adicional en el endpoint

Se agregó validación adicional en el endpoint `create_product`:
- Verifica que haya al menos una imagen antes de crear el producto
- Valida que las URLs de imágenes no estén vacías

## Comportamiento

### ✅ Producto CON imágenes (funciona)
```json
{
  "name": "Camiseta",
  "description": "Camiseta de algodón",
  "price": 29.99,
  "stock": 10,
  "category_id": 1,
  "images": [
    "https://example.com/camiseta-muestra.jpg",
    "https://example.com/camiseta-detalle.jpg"
  ]
}
```

**Resultado**: Producto creado exitosamente
- Primera imagen (`camiseta-muestra.jpg`) se marca como `is_primary=True`
- Todas las imágenes se guardan correctamente

### ❌ Producto SIN imágenes (rechazado)
```json
{
  "name": "Camiseta",
  "description": "Camiseta de algodón",
  "price": 29.99,
  "stock": 10,
  "category_id": 1,
  "images": []
}
```

**Resultado**: Error 400 Bad Request
```json
{
  "detail": [
    {
      "type": "too_short",
      "loc": ["body", "images"],
      "msg": "String should have at least 1 character",
      "input": [],
      "ctx": {"min_length": 1}
    }
  ]
}
```

### ❌ Producto con imágenes vacías (rechazado)
```json
{
  "images": ["", "  ", "https://example.com/image.jpg"]
}
```

**Resultado**: Error 400 Bad Request
```json
{
  "detail": "Image URLs cannot be empty"
}
```

## Estructura de Datos

### ProductImage Model
- `id`: ID único de la imagen
- `product_id`: ID del producto al que pertenece
- `image_url`: URL de la imagen
- `is_primary`: Boolean - `True` para la primera imagen (muestra)
- `display_order`: Orden de visualización (0 para la primera)
- `created_at`: Fecha de creación

### Respuesta del API

Cuando se crea un producto con imágenes, la respuesta incluye:
```json
{
  "id": 1,
  "name": "Camiseta",
  "price": 29.99,
  "images": [
    "https://example.com/camiseta-muestra.jpg",
    "https://example.com/camiseta-detalle.jpg"
  ],
  ...
}
```

## Endpoints Afectados

1. **POST /api/products/** - Crear producto
   - Ahora requiere al menos una imagen
   - Valida que las URLs no estén vacías

2. **PUT /api/products/{product_id}** - Actualizar producto
   - Si se actualizan las imágenes, también requiere al menos una
   - Valida que las URLs no estén vacías

## Pruebas

Para probar la validación, puedes usar:

```powershell
# Test: Producto sin imágenes (debe fallar)
$prod = @{
    name="Test"
    price=10.0
    stock=5
    category_id=1
    images=@()
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:8000/api/products/" `
    -Method POST -Body $prod -ContentType "application/json" `
    -Headers @{"Authorization"="Bearer $token"}
```

## Notas Importantes

1. **Imagen de muestra**: La primera imagen en el array siempre será la imagen principal/muestra del producto
2. **URLs**: Actualmente se aceptan URLs (no upload de archivos). Para implementar upload de archivos, se necesitaría agregar un endpoint adicional.
3. **Validación**: La validación ocurre tanto a nivel de Pydantic (schema) como en el endpoint (lógica de negocio)
4. **Compatibilidad**: Los productos existentes sin imágenes seguirán funcionando, pero no se podrán crear nuevos productos sin imágenes

## Próximos Pasos (Opcional)

1. Implementar upload de archivos de imágenes
2. Validar formato de imágenes (jpg, png, webp)
3. Validar tamaño máximo de imágenes
4. Generar thumbnails automáticamente
5. Almacenar imágenes en cloud storage (S3, Cloudinary, etc.)

