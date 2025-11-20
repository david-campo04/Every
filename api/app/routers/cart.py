"""
Cart Router - Simple functional implementation
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List

from app.database.base import get_db
from app.models.cart import Cart
from app.models.product import Product
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter()


class CartItem(BaseModel):
    """Cart item schema"""
    product_id: int
    quantity: int


class CartItemResponse(BaseModel):
    """Cart item response schema"""
    id: int
    product_id: int
    product_name: str
    product_price: float
    product_image: str = ""
    quantity: int
    subtotal: float

    class Config:
        from_attributes = True


class CartResponse(BaseModel):
    """Cart response schema"""
    items: List[CartItemResponse]
    total: float
    item_count: int


@router.get("/", response_model=CartResponse)
async def get_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's shopping cart"""
    cart_items = db.query(Cart).filter(Cart.user_id == current_user.id).all()
    
    items = []
    total = 0.0
    
    for cart_item in cart_items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).first()
        if not product:
            continue
        
        # Get primary image
        primary_image = ""
        if product.images:
            primary_img = next((img for img in product.images if img.is_primary), product.images[0] if product.images else None)
            if primary_img:
                primary_image = primary_img.image_url
        
        subtotal = product.price * cart_item.quantity
        total += subtotal
        
        items.append(CartItemResponse(
            id=cart_item.id,
            product_id=product.id,
            product_name=product.name,
            product_price=product.price,
            product_image=primary_image,
            quantity=cart_item.quantity,
            subtotal=subtotal
        ))
    
    return CartResponse(
        items=items,
        total=total,
        item_count=len(items)
    )


@router.post("/items", response_model=CartItemResponse)
async def add_to_cart(
    item: CartItem,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add item to cart"""
    if item.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")
    
    # Check product exists
    product = db.query(Product).filter(Product.id == item.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if not product.is_active:
        raise HTTPException(status_code=400, detail="Product is not available")
    
    if product.stock < item.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    # Check if item already in cart
    existing_cart_item = db.query(Cart).filter(
        Cart.user_id == current_user.id,
        Cart.product_id == item.product_id
    ).first()
    
    if existing_cart_item:
        # Update quantity
        existing_cart_item.quantity += item.quantity
        if existing_cart_item.quantity > product.stock:
            existing_cart_item.quantity = product.stock
        db.commit()
        db.refresh(existing_cart_item)
        cart_item = existing_cart_item
    else:
        # Create new cart item
        cart_item = Cart(
            user_id=current_user.id,
            product_id=item.product_id,
            quantity=item.quantity
        )
        db.add(cart_item)
        db.commit()
        db.refresh(cart_item)
    
    # Get primary image
    primary_image = ""
    if product.images:
        primary_img = next((img for img in product.images if img.is_primary), product.images[0] if product.images else None)
        if primary_img:
            primary_image = primary_img.image_url
    
    return CartItemResponse(
        id=cart_item.id,
        product_id=product.id,
        product_name=product.name,
        product_price=product.price,
        product_image=primary_image,
        quantity=cart_item.quantity,
        subtotal=product.price * cart_item.quantity
    )


@router.put("/items/{product_id}", response_model=CartItemResponse)
async def update_cart_item(
    product_id: int,
    quantity: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update cart item quantity"""
    if quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")
    
    cart_item = db.query(Cart).filter(
        Cart.user_id == current_user.id,
        Cart.product_id == product_id
    ).first()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    # Check stock
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if product.stock < quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    cart_item.quantity = quantity
    db.commit()
    db.refresh(cart_item)
    
    # Get primary image
    primary_image = ""
    if product.images:
        primary_img = next((img for img in product.images if img.is_primary), product.images[0] if product.images else None)
        if primary_img:
            primary_image = primary_img.image_url
    
    return CartItemResponse(
        id=cart_item.id,
        product_id=product.id,
        product_name=product.name,
        product_price=product.price,
        product_image=primary_image,
        quantity=cart_item.quantity,
        subtotal=product.price * cart_item.quantity
    )


@router.delete("/items/{product_id}", status_code=204)
async def remove_from_cart(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove item from cart"""
    cart_item = db.query(Cart).filter(
        Cart.user_id == current_user.id,
        Cart.product_id == product_id
    ).first()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Item not found in cart")
    
    db.delete(cart_item)
    db.commit()
    return None


@router.delete("/", status_code=204)
async def clear_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Clear entire cart"""
    db.query(Cart).filter(Cart.user_id == current_user.id).delete()
    db.commit()
    return None
