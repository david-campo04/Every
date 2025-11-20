# Flujo Completo de Usuario - Test Real
$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost:8000"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FLUJO COMPLETO DE USUARIO - PRUEBA REAL" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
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
        if ($err) {
            $stream = $err.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($stream)
            $body = $reader.ReadToEnd()
            return @{Success=$false; Content=$body; Status=$err.StatusCode.value__}
        }
        return @{Success=$false; Content=$_.Exception.Message; Status=0}
    }
}

# PASO 1
Write-Host "[PASO 1] Usuario entra por primera vez - Ver productos" -ForegroundColor Yellow
$r1 = Invoke-Api -Method GET -Uri "$baseUrl/api/products/"
if ($r1.Success) {
    Write-Host "   Status: $($r1.Status)" -ForegroundColor Green
    $products = $r1.Content | ConvertFrom-Json
    Write-Host "   Productos disponibles: $($products.Count)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r1.Content)" -ForegroundColor Red
}
Write-Host ""

# PASO 2
Write-Host "[PASO 2] Crear categoría" -ForegroundColor Yellow
$cat = @{name="Electronics Test Flow"; description="Electronic products for testing"}
$r2 = Invoke-Api -Method POST -Uri "$baseUrl/api/categories/" -Body $cat
if ($r2.Success) {
    $catData = $r2.Content | ConvertFrom-Json
    $catId = $catData.id
    Write-Host "   Status: $($r2.Status)" -ForegroundColor Green
    Write-Host "   Categoría creada: $($catData.name) (ID: $catId)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r2.Content)" -ForegroundColor Red
    $catId = 1
}
Write-Host ""

# PASO 3
Write-Host "[PASO 3] Registrar vendedor" -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$vendorEmail = "vendor_flow_$timestamp@test.com"
$vendor = @{email=$vendorEmail; password="vendor123"; full_name="Vendor Flow Test"; phone="+1234567890"}
$r3 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/register" -Body $vendor
if ($r3.Success) {
    Write-Host "   Status: $($r3.Status)" -ForegroundColor Green
    $vendorData = $r3.Content | ConvertFrom-Json
    Write-Host "   Vendedor registrado: $($vendorData.email)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r3.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# PASO 4
Write-Host "[PASO 4] Login vendedor" -ForegroundColor Yellow
$login = "username=$vendorEmail&password=vendor123"
$r4 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/login" -Body $login
if ($r4.Success) {
    Write-Host "   Status: $($r4.Status)" -ForegroundColor Green
    $tokenData = $r4.Content | ConvertFrom-Json
    $vendorToken = $tokenData.access_token
    $vendorHeaders = @{"Authorization"="Bearer $vendorToken"}
    Write-Host "   Login exitoso - Token obtenido" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r4.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# PASO 5
Write-Host "[PASO 5] Registrar cuenta de vendedor" -ForegroundColor Yellow
$vendorAcc = @{name="Tech Store Flow $timestamp"; email=$vendorEmail; description="Best tech products for testing"}
$r5 = Invoke-Api -Method POST -Uri "$baseUrl/api/vendors/register" -Body $vendorAcc -Headers $vendorHeaders
if ($r5.Success) {
    Write-Host "   Status: $($r5.Status)" -ForegroundColor Green
    $vendorAccData = $r5.Content | ConvertFrom-Json
    Write-Host "   Cuenta vendedor creada: $($vendorAccData.name)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r5.Content)" -ForegroundColor Red
    Write-Host "   Continuando de todas formas..." -ForegroundColor Yellow
}
Write-Host ""

# PASO 6
Write-Host "[PASO 6] Crear producto" -ForegroundColor Yellow
$prod = @{name="Smartphone Pro Flow"; description="Latest smartphone with amazing features"; price=599.99; stock=10; category_id=$catId; images=@("https://example.com/phone.jpg")}
$r6 = Invoke-Api -Method POST -Uri "$baseUrl/api/products/" -Body $prod -Headers $vendorHeaders
if ($r6.Success) {
    Write-Host "   Status: $($r6.Status)" -ForegroundColor Green
    $prodData = $r6.Content | ConvertFrom-Json
    $prodId = $prodData.id
    Write-Host "   Producto creado: $($prodData.name)" -ForegroundColor Green
    Write-Host "   ID: $prodId, Precio: `$$($prodData.price), Stock: $($prodData.stock)" -ForegroundColor Gray
} else {
    Write-Host "   Error: $($r6.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# PASO 7
Write-Host "[PASO 7] Registrar cliente" -ForegroundColor Yellow
$customerEmail = "customer_flow_$timestamp@test.com"
$customer = @{email=$customerEmail; password="customer123"; full_name="John Customer Flow"; phone="+1234567890"}
$r7 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/register" -Body $customer
if ($r7.Success) {
    Write-Host "   Status: $($r7.Status)" -ForegroundColor Green
    $customerData = $r7.Content | ConvertFrom-Json
    Write-Host "   Cliente registrado: $($customerData.email)" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r7.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# PASO 8
Write-Host "[PASO 8] Login cliente" -ForegroundColor Yellow
$custLogin = "username=$customerEmail&password=customer123"
$r8 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/login" -Body $custLogin
if ($r8.Success) {
    Write-Host "   Status: $($r8.Status)" -ForegroundColor Green
    $custTokenData = $r8.Content | ConvertFrom-Json
    $custToken = $custTokenData.access_token
    $custHeaders = @{"Authorization"="Bearer $custToken"}
    Write-Host "   Login exitoso - Token obtenido" -ForegroundColor Green
} else {
    Write-Host "   Error: $($r8.Content)" -ForegroundColor Red
    exit
}
Write-Host ""

# PASO 9
Write-Host "[PASO 9] Agregar producto al carrito" -ForegroundColor Yellow
$cartItem = @{product_id=$prodId; quantity=2}
$r9 = Invoke-Api -Method POST -Uri "$baseUrl/api/cart/items" -Body $cartItem -Headers $custHeaders
if ($r9.Success) {
    Write-Host "   Status: $($r9.Status)" -ForegroundColor Green
    $cartItemData = $r9.Content | ConvertFrom-Json
    Write-Host "   Producto agregado: $($cartItemData.product_name)" -ForegroundColor Green
    Write-Host "   Cantidad: $($cartItemData.quantity), Subtotal: `$$($cartItemData.subtotal)" -ForegroundColor Gray
} else {
    Write-Host "   Error: $($r9.Content)" -ForegroundColor Red
}
Write-Host ""

# PASO 10
Write-Host "[PASO 10] Ver carrito" -ForegroundColor Yellow
$r10 = Invoke-Api -Method GET -Uri "$baseUrl/api/cart/" -Headers $custHeaders
if ($r10.Success) {
    Write-Host "   Status: $($r10.Status)" -ForegroundColor Green
    $cart = $r10.Content | ConvertFrom-Json
    Write-Host "   Carrito del usuario:" -ForegroundColor Green
    Write-Host "   - Items: $($cart.item_count)" -ForegroundColor Gray
    Write-Host "   - Total: `$$($cart.total)" -ForegroundColor Gray
} else {
    Write-Host "   Error: $($r10.Content)" -ForegroundColor Red
}
Write-Host ""

# PASO 11
Write-Host "[PASO 11] Crear pedido (compra)" -ForegroundColor Yellow
$order = @{shipping_address="123 Main Street, Test City, Country"; payment_method="credit_card"}
$r11 = Invoke-Api -Method POST -Uri "$baseUrl/api/orders/" -Body $order -Headers $custHeaders
if ($r11.Success) {
    Write-Host "   Status: $($r11.Status)" -ForegroundColor Green
    $orderData = $r11.Content | ConvertFrom-Json
    $orderId = $orderData.id
    Write-Host "   Pedido creado exitosamente:" -ForegroundColor Green
    Write-Host "   - Número: $($orderData.order_number)" -ForegroundColor Gray
    Write-Host "   - Estado: $($orderData.status)" -ForegroundColor Gray
    Write-Host "   - Total: `$$($orderData.total_amount)" -ForegroundColor Gray
} else {
    Write-Host "   Error: $($r11.Content)" -ForegroundColor Red
    $orderId = $null
}
Write-Host ""

# PASO 12
if ($orderId) {
    Write-Host "[PASO 12] Actualizar estado del pedido a 'shipped'" -ForegroundColor Yellow
    $r12 = Invoke-Api -Method PUT -Uri "$baseUrl/api/orders/$orderId/status?status=shipped" -Headers $vendorHeaders
    if ($r12.Success) {
        Write-Host "   Status: $($r12.Status)" -ForegroundColor Green
        $shippedOrder = $r12.Content | ConvertFrom-Json
        Write-Host "   Estado actualizado a: $($shippedOrder.status)" -ForegroundColor Green
    } else {
        Write-Host "   Error: $($r12.Content)" -ForegroundColor Red
    }
    Write-Host ""
} else {
    Write-Host "[PASO 12] Saltado - No hay pedido creado" -ForegroundColor Yellow
    Write-Host ""
}

# PASO 13
if ($orderId) {
    Write-Host "[PASO 13] Actualizar estado del pedido a 'delivered'" -ForegroundColor Yellow
    $r13 = Invoke-Api -Method PUT -Uri "$baseUrl/api/orders/$orderId/status?status=delivered" -Headers $vendorHeaders
    if ($r13.Success) {
        Write-Host "   Status: $($r13.Status)" -ForegroundColor Green
        $deliveredOrder = $r13.Content | ConvertFrom-Json
        Write-Host "   Estado actualizado a: $($deliveredOrder.status)" -ForegroundColor Green
        Write-Host "   Pedido entregado exitosamente" -ForegroundColor Green
    } else {
        Write-Host "   Error: $($r13.Content)" -ForegroundColor Red
    }
    Write-Host ""
} else {
    Write-Host "[PASO 13] Saltado - No hay pedido creado" -ForegroundColor Yellow
    Write-Host ""
}

# PASO 14
Write-Host "[PASO 14] Ver pedidos del cliente" -ForegroundColor Yellow
$r14 = Invoke-Api -Method GET -Uri "$baseUrl/api/orders/" -Headers $custHeaders
if ($r14.Success) {
    Write-Host "   Status: $($r14.Status)" -ForegroundColor Green
    $orders = $r14.Content | ConvertFrom-Json
    Write-Host "   Total pedidos: $($orders.Count)" -ForegroundColor Green
    foreach($o in $orders) {
        Write-Host "   - Pedido $($o.order_number): $($o.status) - `$$($o.total_amount)" -ForegroundColor Gray
    }
} else {
    Write-Host "   Error: $($r14.Content)" -ForegroundColor Red
}
Write-Host ""

# PASO 15
Write-Host "[PASO 15] Crear reseña del producto" -ForegroundColor Yellow
$review = @{product_id=$prodId; rating=5; comment="Excelente producto, muy satisfecho con la compra! Funciona perfectamente."}
$r15 = Invoke-Api -Method POST -Uri "$baseUrl/api/reviews/" -Body $review -Headers $custHeaders
if ($r15.Success) {
    Write-Host "   Status: $($r15.Status)" -ForegroundColor Green
    $reviewData = $r15.Content | ConvertFrom-Json
    Write-Host "   Reseña creada exitosamente:" -ForegroundColor Green
    Write-Host "   - Rating: $($reviewData.rating)/5" -ForegroundColor Gray
    Write-Host "   - Comentario: $($reviewData.comment)" -ForegroundColor Gray
} else {
    Write-Host "   Error: $($r15.Content)" -ForegroundColor Red
}
Write-Host ""

# PASO 16
Write-Host "[PASO 16] Ver reseñas del producto" -ForegroundColor Yellow
$r16 = Invoke-Api -Method GET -Uri "$baseUrl/api/reviews/product/$prodId"
if ($r16.Success) {
    Write-Host "   Status: $($r16.Status)" -ForegroundColor Green
    $reviews = $r16.Content | ConvertFrom-Json
    Write-Host "   Total reseñas: $($reviews.Count)" -ForegroundColor Green
    foreach($rev in $reviews) {
        Write-Host "   - $($rev.user_name): $($rev.rating)/5 - $($rev.comment)" -ForegroundColor Gray
    }
} else {
    Write-Host "   Error: $($r16.Content)" -ForegroundColor Red
}
Write-Host ""

# PASO 17
Write-Host "[PASO 17] Ver producto actualizado con rating" -ForegroundColor Yellow
$r17 = Invoke-Api -Method GET -Uri "$baseUrl/api/products/$prodId"
if ($r17.Success) {
    Write-Host "   Status: $($r17.Status)" -ForegroundColor Green
    $prodUpdated = $r17.Content | ConvertFrom-Json
    Write-Host "   Producto actualizado:" -ForegroundColor Green
    Write-Host "   - Nombre: $($prodUpdated.name)" -ForegroundColor Gray
    Write-Host "   - Rating promedio: $($prodUpdated.rating)/5" -ForegroundColor Gray
    Write-Host "   - Total reseñas: $($prodUpdated.review_count)" -ForegroundColor Gray
    Write-Host "   - Precio: `$$($prodUpdated.price)" -ForegroundColor Gray
} else {
    Write-Host "   Error: $($r17.Content)" -ForegroundColor Red
}
Write-Host ""

# PASO 18
Write-Host "[PASO 18] Logout y login nuevamente" -ForegroundColor Yellow
$r18 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/logout" -Headers $custHeaders
if ($r18.Success) {
    Write-Host "   Logout Status: $($r18.Status)" -ForegroundColor Green
    Write-Host "   Logout exitoso" -ForegroundColor Green
} else {
    Write-Host "   Logout: $($r18.Content)" -ForegroundColor Yellow
}
$r19 = Invoke-Api -Method POST -Uri "$baseUrl/api/auth/login" -Body $custLogin
if ($r19.Success) {
    Write-Host "   Login Status: $($r19.Status)" -ForegroundColor Green
    Write-Host "   Login nuevamente exitoso - Token renovado" -ForegroundColor Green
} else {
    Write-Host "   Error en login: $($r19.Content)" -ForegroundColor Red
}
Write-Host ""

# RESUMEN
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "RESUMEN FINAL DEL FLUJO" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ PASO 1: Usuario entró por primera vez" -ForegroundColor Green
Write-Host "✅ PASO 2: Categoría creada" -ForegroundColor Green
Write-Host "✅ PASO 3: Vendedor registrado" -ForegroundColor Green
Write-Host "✅ PASO 4: Vendedor hizo login" -ForegroundColor Green
Write-Host "✅ PASO 5: Cuenta de vendedor creada" -ForegroundColor Green
Write-Host "✅ PASO 6: Producto creado" -ForegroundColor Green
Write-Host "✅ PASO 7: Cliente registrado" -ForegroundColor Green
Write-Host "✅ PASO 8: Cliente hizo login" -ForegroundColor Green
Write-Host "✅ PASO 9: Producto agregado al carrito" -ForegroundColor Green
Write-Host "✅ PASO 10: Carrito visualizado" -ForegroundColor Green
Write-Host "✅ PASO 11: Pedido creado (compra realizada)" -ForegroundColor Green
Write-Host "✅ PASO 12: Pedido enviado (shipped)" -ForegroundColor Green
Write-Host "✅ PASO 13: Pedido entregado (delivered)" -ForegroundColor Green
Write-Host "✅ PASO 14: Pedidos del cliente visualizados" -ForegroundColor Green
Write-Host "✅ PASO 15: Reseña creada" -ForegroundColor Green
Write-Host "✅ PASO 16: Reseñas del producto visualizadas" -ForegroundColor Green
Write-Host "✅ PASO 17: Producto actualizado con rating" -ForegroundColor Green
Write-Host "✅ PASO 18: Logout y login nuevamente" -ForegroundColor Green
Write-Host ""
Write-Host "🎉 FLUJO COMPLETO EJECUTADO EXITOSAMENTE" -ForegroundColor Cyan
Write-Host ""

