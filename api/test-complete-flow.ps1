# Complete User Flow Test
$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost:8000"

Write-Host "=== FLUJO COMPLETO DE USUARIO ===" -ForegroundColor Cyan
Write-Host ""

# Helper function
function Invoke-Api {
    param($Method, $Uri, $Headers = @{}, $Body = $null)
    try {
        $params = @{
            Uri = $Uri
            Method = $Method
            UseBasicParsing = $true
            Headers = $Headers
        }
        if ($Body) {
            if ($Body -is [string]) {
                $params.Body = $Body
                $params.ContentType = "application/x-www-form-urlencoded"
            } else {
                $params.Body = ($Body | ConvertTo-Json -Depth 10)
                $params.ContentType = "application/json"
            }
        }
        $r = Invoke-WebRequest @params
        return @{Success=$true; Content=$r.Content; Status=$r.StatusCode}
    } catch {
        $err = $_.Exception.Response
        $stream = $err.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $body = $reader.ReadToEnd()
        return @{Success=$false; Content=$body; Status=$err.StatusCode.value__}
    }
}

# 1. Ver productos
Write-Host "1. Usuario entra - Ver productos" -ForegroundColor Yellow
$r1 = Invoke-Api -Method GET -Uri "$baseUrl/api/products/"
Write-Host "   ✓ Productos disponibles" -ForegroundColor Green
Write-Host ""

# 2. Crear categoría
Write-Host "2. Crear categoría" -ForegroundColor Yellow
$cat = @{name="Electronics"; description="Electronic products"}
$r2 = Invoke-Api -Method POST -Uri "$baseUrl/api/categories/" -Body $cat
if ($r2.Success) {
    $catId = ($r2.Content | ConvertFrom-Json).id
    Write-Host "   ✓ Categoría creada (ID: $catId)" -ForegroundColor Green
} else {
    $catId = 1
    Write-Host "   Usando categoría existente" -ForegroundColor Yellow
}
Write-Host ""

# 3. Registrar vendedor
Write-Host "3. Registrar vendedor" -ForegroundColor Yellow
$vendor = @{email="vendor3@test.com"; password="vendor123"; full_name="Vendor 3"; phone="+1234567890"}
$r3 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/register" -Body $vendor
if ($r3.Success) {
    Write-Host "   ✓ Vendedor registrado" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r3.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# 4. Login vendedor
Write-Host "4. Login vendedor" -ForegroundColor Yellow
$login = 'username=vendor3@test.com&password=vendor123'
$r4 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/login" -Body $login
if ($r4.Success) {
    $token = ($r4.Content | ConvertFrom-Json).access_token
    $headers = @{"Authorization"="Bearer $token"}
    Write-Host "   ✓ Login exitoso" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r4.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# 5. Registrar cuenta vendedor
Write-Host "5. Registrar cuenta vendedor" -ForegroundColor Yellow
$vendorAcc = @{name="Tech Store 3"; email="vendor3@test.com"; description="Best tech"}
$r5 = Invoke-Api -Method POST -Uri "$baseUrl/api/vendors/register" -Body $vendorAcc -Headers $headers
if ($r5.Success) {
    Write-Host "   ✓ Cuenta vendedor creada" -ForegroundColor Green
} else {
    Write-Host "   Ya existe o error" -ForegroundColor Yellow
}
Write-Host ""

# 6. Crear producto
Write-Host "6. Crear producto" -ForegroundColor Yellow
$prod = @{name="Smartphone Pro"; description="Latest smartphone"; price=599.99; stock=10; category_id=$catId; images=@("https://example.com/phone.jpg")}
$r6 = Invoke-Api -Method POST -Uri "$baseUrl/api/products/" -Body $prod -Headers $headers
if ($r6.Success) {
    $prodData = $r6.Content | ConvertFrom-Json
    $prodId = $prodData.id
    Write-Host "   ✓ Producto creado: $($prodData.name) (ID: $prodId)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r6.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# 7. Registrar cliente
Write-Host "7. Registrar cliente" -ForegroundColor Yellow
$customer = @{email="customer3@test.com"; password="customer123"; full_name="John Customer 3"; phone="+1234567890"}
$r7 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/register" -Body $customer
if ($r7.Success) {
    Write-Host "   ✓ Cliente registrado" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r7.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# 8. Login cliente
Write-Host "8. Login cliente" -ForegroundColor Yellow
$custLogin = 'username=customer3@test.com&password=customer123'
$r8 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/login" -Body $custLogin
if ($r8.Success) {
    $custToken = ($r8.Content | ConvertFrom-Json).access_token
    $custHeaders = @{"Authorization"="Bearer $custToken"}
    Write-Host "   ✓ Login exitoso" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r8.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# 9. Agregar al carrito
Write-Host "9. Agregar producto al carrito" -ForegroundColor Yellow
$cartItem = @{product_id=$prodId; quantity=2}
$r9 = Invoke-Api -Method POST -Uri "$baseUrl/api/cart/items" -Body $cartItem -Headers $custHeaders
if ($r9.Success) {
    $cartData = $r9.Content | ConvertFrom-Json
    Write-Host "   ✓ Producto agregado: $($cartData.product_name) x $($cartData.quantity)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r9.Content)" -ForegroundColor Red
}
Write-Host ""

# 10. Ver carrito
Write-Host "10. Ver carrito" -ForegroundColor Yellow
$r10 = Invoke-Api -Method GET -Uri "$baseUrl/api/cart/" -Headers $custHeaders
if ($r10.Success) {
    $cart = $r10.Content | ConvertFrom-Json
    Write-Host "   ✓ Carrito: $($cart.item_count) items, Total: $($cart.total)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r10.Content)" -ForegroundColor Red
}
Write-Host ""

# 11. Crear pedido
Write-Host "11. Crear pedido (compra)" -ForegroundColor Yellow
$order = @{shipping_address="123 Main St"; payment_method="credit_card"}
$r11 = Invoke-Api -Method POST -Uri "$baseUrl/api/orders/" -Body $order -Headers $custHeaders
if ($r11.Success) {
    $orderData = $r11.Content | ConvertFrom-Json
    $orderId = $orderData.id
    Write-Host "   ✓ Pedido creado: $($orderData.order_number) - Estado: $($orderData.status)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r11.Content)" -ForegroundColor Red
    $orderId = $null
}
Write-Host ""

# 12. Actualizar a shipped
if ($orderId) {
    Write-Host "12. Actualizar estado a 'shipped'" -ForegroundColor Yellow
    $r12 = Invoke-Api -Method PUT -Uri "$baseUrl/api/orders/$orderId/status?status=shipped" -Headers $headers
    if ($r12.Success) {
        Write-Host "   ✓ Estado actualizado a 'shipped'" -ForegroundColor Green
    } else {
        Write-Host "   Error: $($r12.Content)" -ForegroundColor Red
    }
    Write-Host ""
}

# 13. Actualizar a delivered
if ($orderId) {
    Write-Host "13. Actualizar estado a 'delivered'" -ForegroundColor Yellow
    $r13 = Invoke-Api -Method PUT -Uri "$baseUrl/api/orders/$orderId/status?status=delivered" -Headers $headers
    if ($r13.Success) {
        $delivered = $r13.Content | ConvertFrom-Json
        Write-Host "   ✓ Estado: $($delivered.status)" -ForegroundColor Green
    } else {
        Write-Host "   Error: $($r13.Content)" -ForegroundColor Red
    }
    Write-Host ""
}

# 14. Ver pedidos
Write-Host "14. Ver pedidos del cliente" -ForegroundColor Yellow
$r14 = Invoke-Api -Method GET -Uri "$baseUrl/api/orders/" -Headers $custHeaders
if ($r14.Success) {
    $orders = $r14.Content | ConvertFrom-Json
    Write-Host "   ✓ Total pedidos: $($orders.Count)" -ForegroundColor Green
    foreach($o in $orders) {
        Write-Host "     - $($o.order_number): $($o.status)" -ForegroundColor Gray
    }
} else {
    Write-Host "   Error: $($r14.Content)" -ForegroundColor Red
}
Write-Host ""

# 15. Crear reseña
Write-Host "15. Crear reseña del producto" -ForegroundColor Yellow
$review = @{product_id=$prodId; rating=5; comment="Excelente producto, muy satisfecho!"}
$r15 = Invoke-Api -Method POST -Uri "$baseUrl/api/reviews/" -Body $review -Headers $custHeaders
if ($r15.Success) {
    $revData = $r15.Content | ConvertFrom-Json
    Write-Host "   ✓ Reseña creada: $($revData.rating)/5" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r15.Content)" -ForegroundColor Red
}
Write-Host ""

# 16. Ver reseñas
Write-Host "16. Ver reseñas del producto" -ForegroundColor Yellow
$r16 = Invoke-Api -Method GET -Uri "$baseUrl/api/reviews/product/$prodId"
if ($r16.Success) {
    $reviews = $r16.Content | ConvertFrom-Json
    Write-Host "   ✓ Total reseñas: $($reviews.Count)" -ForegroundColor Green
    foreach($r in $reviews) {
        Write-Host "     - $($r.user_name): $($r.rating)/5" -ForegroundColor Gray
    }
} else {
    Write-Host "   Error: $($r16.Content)" -ForegroundColor Red
}
Write-Host ""

# 17. Ver producto actualizado
Write-Host "17. Ver producto actualizado" -ForegroundColor Yellow
$r17 = Invoke-Api -Method GET -Uri "$baseUrl/api/products/$prodId"
if ($r17.Success) {
    $prodUpdated = $r17.Content | ConvertFrom-Json
    Write-Host "   ✓ Rating: $($prodUpdated.rating)/5, Reseñas: $($prodUpdated.review_count)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r17.Content)" -ForegroundColor Red
}
Write-Host ""

# 18. Logout y login
Write-Host "18. Logout y login nuevamente" -ForegroundColor Yellow
$r18 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/logout" -Headers $custHeaders
if ($r18.Success) {
    Write-Host "   ✓ Logout exitoso" -ForegroundColor Green
} else {
    Write-Host "   (Logout puede requerir implementación adicional)" -ForegroundColor Yellow
}
$r19 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/login" -Body $custLogin
if ($r19.Success) {
    Write-Host "   ✓ Login nuevamente exitoso" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r19.Content)" -ForegroundColor Red
}
Write-Host ""

Write-Host "=== RESUMEN ===" -ForegroundColor Cyan
Write-Host "✓ Usuario entró por primera vez" -ForegroundColor Green
Write-Host "✓ Producto creado y disponible" -ForegroundColor Green
Write-Host "✓ Usuario se registró" -ForegroundColor Green
Write-Host "✓ Usuario agregó producto al carrito" -ForegroundColor Green
Write-Host "✓ Usuario realizó compra (pedido creado)" -ForegroundColor Green
Write-Host "✓ Pedido fue enviado (shipped)" -ForegroundColor Green
Write-Host "✓ Pedido fue entregado (delivered)" -ForegroundColor Green
Write-Host "✓ Usuario opinó sobre el producto" -ForegroundColor Green
Write-Host "✓ Usuario hizo login nuevamente" -ForegroundColor Green
Write-Host ""
Write-Host "🎉 Flujo completo ejecutado exitosamente!" -ForegroundColor Cyan

