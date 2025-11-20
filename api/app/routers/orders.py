"""
Orders Router - Simple functional implementation
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from enum import Enum

from app.database.base import get_db
from app.models.order import Order, OrderItem, OrderStatus, PaymentMethod
from app.models.cart import Cart
from app.models.product import Product
from app.models.user import User
from app.models.coupon import Coupon
from app.routers.auth import get_current_user

router = APIRouter()


class OrderItemCreate(BaseModel):
    """Order item creation schema"""
    product_id: int
    quantity: int
    price: float


class OrderCreate(BaseModel):
    """Order creation schema"""
    shipping_address: str
    billing_address: Optional[str] = None
    payment_method: str
    notes: Optional[str] = None
    coupon_code: Optional[str] = None


class OrderItemResponse(BaseModel):
    """Order item response schema"""
    id: int
    product_id: int
    product_name: str
    quantity: int
    price: float
    subtotal: float

    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    """Order response schema"""
    id: int
    order_number: str
    user_id: int
    status: str
    total_amount: float
    shipping_address: str
    billing_address: Optional[str] = None
    payment_method: str
    items: List[OrderItemResponse]
    created_at: datetime

    class Config:
        from_attributes = True


def generate_order_number() -> str:
    """Generate unique order number"""
    return f"ORD-{datetime.now().strftime('%Y%m%d%H%M%S')}-{datetime.now().microsecond}"


@router.post("/", response_model=OrderResponse, status_code=201)
async def create_order(
    order_data: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new order from cart"""
    # Get cart items
    cart_items = db.query(Cart).filter(Cart.user_id == current_user.id).all()
    
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    # Calculate totals
    subtotal = 0.0
    order_items_data = []
    
    for cart_item in cart_items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).first()
        if not product or not product.is_active:
            raise HTTPException(
                status_code=400,
                detail=f"Product {cart_item.product_id} is not available"
            )
        
        if product.stock < cart_item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for product {product.name}"
            )
        
        item_subtotal = product.price * cart_item.quantity
        subtotal += item_subtotal
        
        order_items_data.append({
            "product": product,
            "quantity": cart_item.quantity,
            "price": product.price,
            "subtotal": item_subtotal
        })
    
    # Apply coupon if provided
    discount = 0.0
    shipping_cost = 0.0  # Free shipping for now
    
    if order_data.coupon_code:
        coupon = db.query(Coupon).filter(
            Coupon.code == order_data.coupon_code,
            Coupon.is_active == True
        ).first()
        
        if coupon:
            if coupon.valid_from <= datetime.now() <= coupon.valid_to:
                if coupon.used_count < (coupon.usage_limit or float('inf')):
                    if subtotal >= coupon.min_purchase_amount:
                        if coupon.discount_type.value == "percentage":
                            discount = subtotal * (coupon.discount_value / 100)
                            if coupon.max_discount_amount:
                                discount = min(discount, coupon.max_discount_amount)
                        else:
                            discount = coupon.discount_value
                        
                        # Update coupon usage
                        coupon.used_count += 1
                        db.commit()
    
    total_amount = subtotal + shipping_cost - discount
    
    # Create order
    order = Order(
        user_id=current_user.id,
        order_number=generate_order_number(),
        status=OrderStatus.PENDING,
        shipping_address=order_data.shipping_address,
        billing_address=order_data.billing_address or order_data.shipping_address,
        payment_method=PaymentMethod(order_data.payment_method),
        payment_status="pending",
        subtotal=subtotal,
        shipping_cost=shipping_cost,
        discount=discount,
        total_amount=total_amount,
        notes=order_data.notes,
        coupon_code=order_data.coupon_code
    )
    
    db.add(order)
    db.commit()
    db.refresh(order)
    
    # Create order items and update stock
    order_items_response = []
    for item_data in order_items_data:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item_data["product"].id,
            quantity=item_data["quantity"],
            price=item_data["price"],
            subtotal=item_data["subtotal"]
        )
        db.add(order_item)
        
        # Update product stock
        item_data["product"].stock -= item_data["quantity"]
    
    db.commit()
    
    # Refresh order items to get IDs
    for item_data in order_items_data:
        order_item = db.query(OrderItem).filter(
            OrderItem.order_id == order.id,
            OrderItem.product_id == item_data["product"].id
        ).first()
        
        if order_item:
            order_items_response.append(OrderItemResponse(
                id=order_item.id,
                product_id=item_data["product"].id,
                product_name=item_data["product"].name,
                quantity=item_data["quantity"],
                price=item_data["price"],
                subtotal=item_data["subtotal"]
            ))
    
    # Clear cart
    db.query(Cart).filter(Cart.user_id == current_user.id).delete()
    
    db.commit()
    db.refresh(order)
    
    return OrderResponse(
        id=order.id,
        order_number=order.order_number,
        user_id=order.user_id,
        status=order.status.value,
        total_amount=order.total_amount,
        shipping_address=order.shipping_address,
        billing_address=order.billing_address,
        payment_method=order.payment_method.value,
        items=order_items_response,
        created_at=order.created_at
    )


@router.get("/", response_model=List[OrderResponse])
async def get_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's orders"""
    orders = db.query(Order).filter(Order.user_id == current_user.id).order_by(Order.created_at.desc()).all()
    
    result = []
    for order in orders:
        items = []
        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            items.append(OrderItemResponse(
                id=item.id,
                product_id=item.product_id,
                product_name=product.name if product else "Product not found",
                quantity=item.quantity,
                price=item.price,
                subtotal=item.subtotal
            ))
        
        result.append(OrderResponse(
            id=order.id,
            order_number=order.order_number,
            user_id=order.user_id,
            status=order.status.value,
            total_amount=order.total_amount,
            shipping_address=order.shipping_address,
            billing_address=order.billing_address,
            payment_method=order.payment_method.value,
            items=items,
            created_at=order.created_at
        ))
    
    return result


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get order by ID"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check ownership
    if order.user_id != current_user.id and current_user.role.value != "admin":
        raise HTTPException(status_code=403, detail="You don't have permission to view this order")
    
    items = []
    for item in order.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        items.append(OrderItemResponse(
            id=item.id,
            product_id=item.product_id,
            product_name=product.name if product else "Product not found",
            quantity=item.quantity,
            price=item.price,
            subtotal=item.subtotal
        ))
    
    return OrderResponse(
        id=order.id,
        order_number=order.order_number,
        user_id=order.user_id,
        status=order.status.value,
        total_amount=order.total_amount,
        shipping_address=order.shipping_address,
        billing_address=order.billing_address,
        payment_method=order.payment_method.value,
        items=items,
        created_at=order.created_at
    )


@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    status: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update order status (vendor/admin only)"""
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check permissions
    if current_user.role.value not in ["vendor", "admin"]:
        raise HTTPException(status_code=403, detail="Only vendors and admins can update order status")
    
    try:
        order.status = OrderStatus(status)
        if status == "shipped":
            order.shipped_at = datetime.now()
        elif status == "delivered":
            order.delivered_at = datetime.now()
        
        db.commit()
        db.refresh(order)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    items = []
    for item in order.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        items.append(OrderItemResponse(
            id=item.id,
            product_id=item.product_id,
            product_name=product.name if product else "Product not found",
            quantity=item.quantity,
            price=item.price,
            subtotal=item.subtotal
        ))
    
    return OrderResponse(
        id=order.id,
        order_number=order.order_number,
        user_id=order.user_id,
        status=order.status.value,
        total_amount=order.total_amount,
        shipping_address=order.shipping_address,
        billing_address=order.billing_address,
        payment_method=order.payment_method.value,
        items=items,
        created_at=order.created_at
    )
