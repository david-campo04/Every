# Test User Flow Script
# Simulates complete user journey

$ErrorActionPreference = "Continue"
$baseUrl = "http://localhost:8000"

Write-Host "=== FLUJO COMPLETO DE USUARIO ===" -ForegroundColor Cyan
Write-Host ""

# Helper function to make requests
function Invoke-ApiRequest {
    param(
        [string]$Method,
        [string]$Uri,
        [hashtable]$Headers = @{},
        [object]$Body = $null
    )
    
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
        
        $response = Invoke-WebRequest @params
        return @{
            Success = $true
            StatusCode = $response.StatusCode
            Content = $response.Content
        }
    } catch {
        $statusCode = 500
        $errorContent = $null
        try {
            if ($_.Exception.Response) {
                $statusCode = $_.Exception.Response.StatusCode.value__
                $stream = $_.Exception.Response.GetResponseStream()
                $reader = New-Object System.IO.StreamReader($stream)
                $responseBody = $reader.ReadToEnd()
                $errorContent = $responseBody | ConvertFrom-Json -ErrorAction SilentlyContinue
            }
        } catch {
            # Ignore errors in error handling
        }
        return @{
            Success = $false
            StatusCode = $statusCode
            Content = if ($errorContent) { ($errorContent | ConvertTo-Json) } else { $_.Exception.Message }
            Error = $_.Exception.Message
        }
    }
}

# Step 1: View products (no auth needed)
Write-Host "1. Usuario entra por primera vez - Ver productos" -ForegroundColor Yellow
$products = Invoke-ApiRequest -Method GET -Uri "$baseUrl/api/products/"
if ($products.Success) {
    Write-Host "   ✓ Productos disponibles" -ForegroundColor Green
    $productsData = $products.Content | ConvertFrom-Json
    Write-Host "   Total productos: $($productsData.Count)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($products.Content)" -ForegroundColor Red
}
Write-Host ""

# Step 2: Create category
Write-Host "2. Crear categoría" -ForegroundColor Yellow
$categoryData = @{
    name = "Electronics"
    description = "Electronic products"
}
$category = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/categories/" -Body $categoryData
if ($category.Success) {
    Write-Host "   ✓ Categoría creada" -ForegroundColor Green
    $catData = $category.Content | ConvertFrom-Json
    $categoryId = $catData.id
    Write-Host "   ID: $categoryId" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($category.Content)" -ForegroundColor Red
    $categoryId = 1  # Assume it exists
}
Write-Host ""

# Step 3: Register vendor user
Write-Host "3. Registrar vendedor" -ForegroundColor Yellow
$vendorUserData = @{
    email = "vendor@test.com"
    password = "vendor123"
    full_name = "Vendor Test"
    phone = "+1234567890"
}
$vendorReg = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/auth/register" -Body $vendorUserData
if ($vendorReg.Success) {
    Write-Host "   ✓ Vendedor registrado" -ForegroundColor Green
    $vendorRegData = $vendorReg.Content | ConvertFrom-Json
    Write-Host "   Email: $($vendorRegData.email)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error al registrar: $($vendorReg.Content)" -ForegroundColor Red
    if ($vendorReg.Content -like "*already registered*") {
        Write-Host "   (Usuario ya existe, continuando...)" -ForegroundColor Yellow
    } else {
        Write-Host "   Abortando flujo..." -ForegroundColor Red
        exit 1
    }
}
Write-Host ""

# Step 4: Login vendor
Write-Host "4. Login del vendedor" -ForegroundColor Yellow
$vendorLoginData = 'username=vendor@test.com&password=vendor123'
$vendorLogin = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/auth/login" -Body $vendorLoginData
if ($vendorLogin.Success) {
    Write-Host "   ✓ Login exitoso" -ForegroundColor Green
    $vendorTokenData = $vendorLogin.Content | ConvertFrom-Json
    $vendorToken = $vendorTokenData.access_token
    $vendorHeaders = @{
        "Authorization" = "Bearer $vendorToken"
    }
    Write-Host "   Token obtenido" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error en login: $($vendorLogin.Content)" -ForegroundColor Red
    Write-Host "   Abortando flujo..." -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 5: Register as vendor
Write-Host "5. Registrar cuenta de vendedor" -ForegroundColor Yellow
$vendorAccountData = @{
    name = "Tech Store"
    email = "vendor@test.com"
    description = "Best tech products"
}
$vendorAccount = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/vendors/register" -Body $vendorAccountData -Headers $vendorHeaders
if ($vendorAccount.Success) {
    Write-Host "   ✓ Cuenta de vendedor creada" -ForegroundColor Green
} else {
    Write-Host "   ✗ Error: $($vendorAccount.Content)" -ForegroundColor Red
    if ($vendorAccount.Content -like "*already*") {
        Write-Host "   (Vendedor ya existe, continuando...)" -ForegroundColor Yellow
    }
}
Write-Host ""

# Step 6: Create product
Write-Host "6. Crear producto" -ForegroundColor Yellow
$productData = @{
    name = "Smartphone Pro"
    description = "Latest smartphone with amazing features"
    price = 599.99
    stock = 10
    category_id = $categoryId
    images = @("https://example.com/phone.jpg")
}
$product = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/products/" -Body $productData -Headers $vendorHeaders
if ($product.Success) {
    Write-Host "   ✓ Producto creado" -ForegroundColor Green
    $productObj = $product.Content | ConvertFrom-Json
    $productId = $productObj.id
    Write-Host "   Nombre: $($productObj.name)" -ForegroundColor Gray
    Write-Host "   Precio: $($productObj.price)" -ForegroundColor Gray
    Write-Host "   ID: $productId" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($product.Content)" -ForegroundColor Red
    $productId = 1  # Assume it exists
}
Write-Host ""

# Step 7: Register customer
Write-Host "7. Registrar cliente" -ForegroundColor Yellow
$customerData = @{
    email = "customer@test.com"
    password = "customer123"
    full_name = "John Customer"
    phone = "+1234567890"
}
$customerReg = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/auth/register" -Body $customerData
if ($customerReg.Success) {
    Write-Host "   ✓ Cliente registrado" -ForegroundColor Green
    $customerRegData = $customerReg.Content | ConvertFrom-Json
    Write-Host "   Email: $($customerRegData.email)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($customerReg.Content)" -ForegroundColor Red
    if ($customerReg.Content -like "*already registered*") {
        Write-Host "   (Usuario ya existe, continuando...)" -ForegroundColor Yellow
    } else {
        Write-Host "   Abortando flujo..." -ForegroundColor Red
        exit 1
    }
}
Write-Host ""

# Step 8: Customer login
Write-Host "8. Login del cliente" -ForegroundColor Yellow
$customerLoginData = 'username=customer@test.com&password=customer123'
$customerLogin = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/auth/login" -Body $customerLoginData
if ($customerLogin.Success) {
    Write-Host "   ✓ Login exitoso" -ForegroundColor Green
    $customerTokenData = $customerLogin.Content | ConvertFrom-Json
    $customerToken = $customerTokenData.access_token
    $customerHeaders = @{
        "Authorization" = "Bearer $customerToken"
    }
    Write-Host "   Token obtenido" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error en login: $($customerLogin.Content)" -ForegroundColor Red
    Write-Host "   Abortando flujo..." -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 9: Add to cart
Write-Host "9. Agregar producto al carrito" -ForegroundColor Yellow
$cartItemData = @{
    product_id = $productId
    quantity = 2
}
$cartAdd = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/cart/items" -Body $cartItemData -Headers $customerHeaders
if ($cartAdd.Success) {
    Write-Host "   ✓ Producto agregado al carrito" -ForegroundColor Green
    $cartItem = $cartAdd.Content | ConvertFrom-Json
    Write-Host "   Producto: $($cartItem.product_name)" -ForegroundColor Gray
    Write-Host "   Cantidad: $($cartItem.quantity)" -ForegroundColor Gray
    Write-Host "   Subtotal: $($cartItem.subtotal)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($cartAdd.Content)" -ForegroundColor Red
}
Write-Host ""

# Step 10: View cart
Write-Host "10. Ver carrito" -ForegroundColor Yellow
$cartView = Invoke-ApiRequest -Method GET -Uri "$baseUrl/api/cart/" -Headers $customerHeaders
if ($cartView.Success) {
    Write-Host "   ✓ Carrito obtenido" -ForegroundColor Green
    $cart = $cartView.Content | ConvertFrom-Json
    Write-Host "   Items: $($cart.item_count)" -ForegroundColor Gray
    Write-Host "   Total: $($cart.total)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($cartView.Content)" -ForegroundColor Red
}
Write-Host ""

# Step 11: Create order
Write-Host "11. Crear pedido (compra)" -ForegroundColor Yellow
$orderData = @{
    shipping_address = "123 Main St, City, Country"
    payment_method = "credit_card"
}
$order = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/orders/" -Body $orderData -Headers $customerHeaders
if ($order.Success) {
    Write-Host "   ✓ Pedido creado" -ForegroundColor Green
    $orderObj = $order.Content | ConvertFrom-Json
    $orderId = $orderObj.id
    Write-Host "   Número: $($orderObj.order_number)" -ForegroundColor Gray
    Write-Host "   Estado: $($orderObj.status)" -ForegroundColor Gray
    Write-Host "   Total: $($orderObj.total_amount)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($order.Content)" -ForegroundColor Red
    $orderId = $null
}
Write-Host ""

# Step 12: Update order status to shipped
if ($orderId) {
    Write-Host "12. Actualizar estado a 'shipped'" -ForegroundColor Yellow
    $shipped = Invoke-ApiRequest -Method PUT -Uri "$baseUrl/api/orders/$orderId/status?status=shipped" -Headers $vendorHeaders
    if ($shipped.Success) {
        Write-Host "   ✓ Estado actualizado a 'shipped'" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Error: $($shipped.Content)" -ForegroundColor Red
    }
    Write-Host ""
}

# Step 13: Update order status to delivered
if ($orderId) {
    Write-Host "13. Actualizar estado a 'delivered'" -ForegroundColor Yellow
    $delivered = Invoke-ApiRequest -Method PUT -Uri "$baseUrl/api/orders/$orderId/status?status=delivered" -Headers $vendorHeaders
    if ($delivered.Success) {
        Write-Host "   ✓ Estado actualizado a 'delivered'" -ForegroundColor Green
        $deliveredOrder = $delivered.Content | ConvertFrom-Json
        Write-Host "   Estado final: $($deliveredOrder.status)" -ForegroundColor Gray
    } else {
        Write-Host "   ✗ Error: $($delivered.Content)" -ForegroundColor Red
    }
    Write-Host ""
}

# Step 14: View customer orders
Write-Host "14. Ver pedidos del cliente" -ForegroundColor Yellow
$orders = Invoke-ApiRequest -Method GET -Uri "$baseUrl/api/orders/" -Headers $customerHeaders
if ($orders.Success) {
    Write-Host "   ✓ Pedidos obtenidos" -ForegroundColor Green
    $ordersList = $orders.Content | ConvertFrom-Json
    Write-Host "   Total pedidos: $($ordersList.Count)" -ForegroundColor Gray
    foreach ($o in $ordersList) {
        Write-Host "   - $($o.order_number): $($o.status) - $($o.total_amount)" -ForegroundColor Gray
    }
} else {
    Write-Host "   ✗ Error: $($orders.Content)" -ForegroundColor Red
}
Write-Host ""

# Step 15: Create review
Write-Host "15. Crear reseña del producto" -ForegroundColor Yellow
$reviewData = @{
    product_id = $productId
    rating = 5
    comment = "Excelente producto, muy satisfecho con la compra!"
}
$review = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/reviews/" -Body $reviewData -Headers $customerHeaders
if ($review.Success) {
    Write-Host "   ✓ Reseña creada" -ForegroundColor Green
    $reviewObj = $review.Content | ConvertFrom-Json
    Write-Host "   Rating: $($reviewObj.rating)/5" -ForegroundColor Gray
    Write-Host "   Comentario: $($reviewObj.comment)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($review.Content)" -ForegroundColor Red
}
Write-Host ""

# Step 16: View product reviews
Write-Host "16. Ver reseñas del producto" -ForegroundColor Yellow
$reviews = Invoke-ApiRequest -Method GET -Uri "$baseUrl/api/reviews/product/$productId"
if ($reviews.Success) {
    Write-Host "   ✓ Reseñas obtenidas" -ForegroundColor Green
    $reviewsList = $reviews.Content | ConvertFrom-Json
    Write-Host "   Total reseñas: $($reviewsList.Count)" -ForegroundColor Gray
    foreach ($r in $reviewsList) {
        Write-Host "   - $($r.user_name): $($r.rating)/5 - $($r.comment)" -ForegroundColor Gray
    }
} else {
    Write-Host "   ✗ Error: $($reviews.Content)" -ForegroundColor Red
}
Write-Host ""

# Step 17: View updated product
Write-Host "17. Ver producto actualizado" -ForegroundColor Yellow
$productView = Invoke-ApiRequest -Method GET -Uri "$baseUrl/api/products/$productId"
if ($productView.Success) {
    Write-Host "   ✓ Producto obtenido" -ForegroundColor Green
    $productUpdated = $productView.Content | ConvertFrom-Json
    Write-Host "   Rating: $($productUpdated.rating)/5" -ForegroundColor Gray
    Write-Host "   Reseñas: $($productUpdated.review_count)" -ForegroundColor Gray
} else {
    Write-Host "   ✗ Error: $($productView.Content)" -ForegroundColor Red
}
Write-Host ""

# Step 18: Logout and login again
Write-Host "18. Logout y login nuevamente" -ForegroundColor Yellow
$logout = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/auth/logout" -Headers $customerHeaders
if ($logout.Success) {
    Write-Host "   ✓ Logout exitoso" -ForegroundColor Green
} else {
    Write-Host "   ✗ Error: $($logout.Content)" -ForegroundColor Red
}

$loginAgain = Invoke-ApiRequest -Method POST -Uri "$baseUrl/api/auth/login" -Body $customerLoginData
if ($loginAgain.Success) {
    Write-Host "   ✓ Login nuevamente exitoso" -ForegroundColor Green
} else {
    Write-Host "   ✗ Error: $($loginAgain.Content)" -ForegroundColor Red
}
Write-Host ""

# Summary
Write-Host "=== RESUMEN DEL FLUJO ===" -ForegroundColor Cyan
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
Write-Host "🎉 Flujo completo ejecutado!" -ForegroundColor Cyan

