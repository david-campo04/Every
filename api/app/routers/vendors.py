"""
Vendors Router - Simple functional implementation with statistics
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta

from app.database.base import get_db
from app.models.vendor import Vendor
from app.models.product import Product
from app.models.order import Order, OrderItem, OrderStatus
from app.models.user import User, UserRole
from app.routers.auth import get_current_user

router = APIRouter()


class VendorCreate(BaseModel):
    """Vendor creation schema"""
    name: str
    description: Optional[str] = None
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None


class VendorResponse(BaseModel):
    """Vendor response schema"""
    id: int
    name: str
    description: Optional[str] = None
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    rating: Optional[float] = None
    product_count: int = 0
    is_active: bool = True

    class Config:
        from_attributes = True


class VendorStats(BaseModel):
    """Vendor statistics schema"""
    total_sales: float
    total_orders: int
    average_rating: float
    product_count: int
    recent_orders: List[dict]
    top_products: List[dict]


@router.post("/register", response_model=VendorResponse, status_code=201)
async def register_vendor(
    vendor_data: VendorCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Register as a vendor"""
    # Check if user is already a vendor
    existing_vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
    if existing_vendor:
        raise HTTPException(
            status_code=400,
            detail="User is already registered as a vendor"
        )
    
    # Update user role
    current_user.role = UserRole.VENDOR
    
    # Create vendor
    vendor = Vendor(
        user_id=current_user.id,
        name=vendor_data.name,
        description=vendor_data.description,
        email=vendor_data.email,
        phone=vendor_data.phone,
        address=vendor_data.address
    )
    
    db.add(vendor)
    db.commit()
    db.refresh(vendor)
    
    return VendorResponse(
        id=vendor.id,
        name=vendor.name,
        description=vendor.description,
        email=vendor.email,
        phone=vendor.phone,
        address=vendor.address,
        rating=vendor.rating,
        product_count=vendor.product_count,
        is_active=vendor.is_active
    )


@router.get("/me", response_model=VendorResponse)
async def get_my_vendor(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's vendor profile"""
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    return VendorResponse(
        id=vendor.id,
        name=vendor.name,
        description=vendor.description,
        email=vendor.email,
        phone=vendor.phone,
        address=vendor.address,
        rating=vendor.rating,
        product_count=vendor.product_count,
        is_active=vendor.is_active
    )


@router.get("/me/stats", response_model=VendorStats)
async def get_vendor_stats(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get vendor sales statistics"""
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor profile not found")
    
    # Get vendor products
    vendor_products = db.query(Product.id).filter(Product.vendor_id == vendor.id).subquery()
    
    # Calculate date range
    start_date = datetime.now() - timedelta(days=days)
    
    # Get orders with vendor products
    orders = db.query(Order).join(OrderItem).filter(
        OrderItem.product_id.in_(db.query(vendor_products.c.id)),
        Order.created_at >= start_date
    ).all()
    
    # Calculate statistics
    total_sales = sum(order.total_amount for order in orders)
    total_orders = len(set(order.id for order in orders))
    
    # Average rating from products
    avg_rating = db.query(func.avg(Product.rating)).filter(
        Product.vendor_id == vendor.id,
        Product.rating.isnot(None)
    ).scalar()
    
    # Recent orders (last 5)
    recent_orders_data = []
    order_ids = list(set(order.id for order in orders))[:5]
    for order_id in order_ids:
        order = db.query(Order).filter(Order.id == order_id).first()
        if order:
            user = db.query(User).filter(User.id == order.user_id).first()
            recent_orders_data.append({
                "order_id": order.id,
                "order_number": order.order_number,
                "customer_name": user.full_name if user else "Unknown",
                "status": order.status.value,
                "amount": order.total_amount,
                "created_at": order.created_at.isoformat()
            })
    
    # Top products (by sales)
    top_products_data = []
    product_sales = db.query(
        OrderItem.product_id,
        func.sum(OrderItem.quantity).label('total_sold'),
        func.sum(OrderItem.subtotal).label('total_revenue')
    ).join(Order).filter(
        OrderItem.product_id.in_(db.query(vendor_products.c.id)),
        Order.created_at >= start_date,
        Order.status != OrderStatus.CANCELLED
    ).group_by(OrderItem.product_id).order_by(func.sum(OrderItem.subtotal).desc()).limit(5).all()
    
    for product_sale in product_sales:
        product = db.query(Product).filter(Product.id == product_sale.product_id).first()
        if product:
            top_products_data.append({
                "product_id": product.id,
                "product_name": product.name,
                "total_sold": product_sale.total_sold,
                "total_revenue": float(product_sale.total_revenue),
                "rating": product.rating
            })
    
    return VendorStats(
        total_sales=total_sales,
        total_orders=total_orders,
        average_rating=round(avg_rating, 2) if avg_rating else 0.0,
        product_count=vendor.product_count,
        recent_orders=recent_orders_data,
        top_products=top_products_data
    )


@router.get("/{vendor_id}", response_model=VendorResponse)
async def get_vendor(vendor_id: int, db: Session = Depends(get_db)):
    """Get vendor by ID"""
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    return VendorResponse(
        id=vendor.id,
        name=vendor.name,
        description=vendor.description,
        email=vendor.email,
        phone=vendor.phone,
        address=vendor.address,
        rating=vendor.rating,
        product_count=vendor.product_count,
        is_active=vendor.is_active
    )


@router.get("/{vendor_id}/products", response_model=List[dict])
async def get_vendor_products(
    vendor_id: int,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get products by vendor"""
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    
    products = db.query(Product).filter(
        Product.vendor_id == vendor_id,
        Product.is_active == True
    ).offset(skip).limit(limit).all()
    
    result = []
    for product in products:
        images = [img.image_url for img in product.images]
        result.append({
            "id": product.id,
            "name": product.name,
            "price": product.price,
            "rating": product.rating,
            "review_count": product.review_count,
            "stock": product.stock,
            "images": images
        })
    
    return result
