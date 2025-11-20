"""
Products Router - Simple functional implementation
"""

from fastapi import APIRouter, HTTPException, Query, Depends, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional
from datetime import datetime

from app.database.base import get_db
from app.models.product import Product, ProductImage
from app.models.category import Category
from app.models.vendor import Vendor
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter()


class ProductBase(BaseModel):
    """Base product schema"""
    name: str
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: float
    stock: int
    category_id: int
    sku: Optional[str] = None
    brand: Optional[str] = None
    season: Optional[str] = None
    color: Optional[str] = None
    fit: Optional[str] = None
    size: Optional[str] = None


class ProductCreate(ProductBase):
    """Product creation schema"""
    images: List[str] = Field(default=[], description="Product images (sample/preview). Required unless 'pruebas' field is present.")
    pruebas: Optional[bool] = Field(default=False, description="If true, allows creating product without images (for testing)")
    
    @field_validator('images')
    @classmethod
    def validate_images(cls, v):
        """Validate that image URLs are not empty strings"""
        # If pruebas is True, allow empty images (validation happens in endpoint)
        # Otherwise, require at least one image
        if v and len(v) > 0:
            # Validate that image URLs are not empty strings
            for img_url in v:
                if not img_url or not img_url.strip():
                    raise ValueError("Image URLs cannot be empty")
            return [url.strip() for url in v]  # Trim whitespace
        return v  # Allow empty if pruebas will be checked in endpoint


class ProductResponse(ProductBase):
    """Product response schema"""
    id: int
    vendor_id: Optional[int] = None
    rating: Optional[float] = None
    review_count: int = 0
    is_active: bool = True
    is_featured: bool = False
    created_at: datetime
    images: List[str] = []

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ProductResponse])
async def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100),
    category_id: Optional[int] = None,
    vendor_id: Optional[int] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    db: Session = Depends(get_db)
):
    """Get list of products with filtering"""
    query = db.query(Product).filter(Product.is_active == True)
    
    if category_id:
        query = query.filter(Product.category_id == category_id)
    if vendor_id:
        query = query.filter(Product.vendor_id == vendor_id)
    if search:
        query = query.filter(
            or_(
                Product.name.ilike(f"%{search}%"),
                Product.description.ilike(f"%{search}%")
            )
        )
    if min_price:
        query = query.filter(Product.price >= min_price)
    if max_price:
        query = query.filter(Product.price <= max_price)
    
    products = query.offset(skip).limit(limit).all()
    
    result = []
    for product in products:
        images = [img.image_url for img in product.images]
        product_dict = {
            **product.__dict__,
            "images": images
        }
        result.append(ProductResponse(**product_dict))
    
    return result


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get product by ID"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    images = [img.image_url for img in product.images]
    product_dict = {
        **product.__dict__,
        "images": images
    }
    return ProductResponse(**product_dict)


@router.post("/", response_model=ProductResponse, status_code=201)
async def create_product(
    product: ProductCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new product (vendor only)"""
    if current_user.role.value != "vendor" and current_user.role.value != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only vendors can create products"
        )
    
    # Get vendor
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
    if not vendor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor profile not found"
        )
    
    # Check category exists
    category = db.query(Category).filter(Category.id == product.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Validate images (unless pruebas is True)
    if not product.pruebas:
        if not product.images or len(product.images) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="At least one product image (sample/preview) is required. Use 'pruebas: true' to bypass this requirement."
            )
        
        # Validate image URLs (basic validation)
        for image_url in product.images:
            if not image_url or not image_url.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Image URLs cannot be empty"
                )
    
    # Create product
    new_product = Product(
        name=product.name,
        description=product.description,
        short_description=product.short_description,
        price=product.price,
        stock=product.stock,
        category_id=product.category_id,
        vendor_id=vendor.id,
        sku=product.sku,
        brand=product.brand,
        season=product.season,
        color=product.color,
        fit=product.fit,
        size=product.size
    )
    
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    
    # Add images (first image is the primary/sample image) - only if images are provided
    if product.images and len(product.images) > 0:
        for idx, image_url in enumerate(product.images):
            image = ProductImage(
                product_id=new_product.id,
                image_url=image_url.strip(),
                is_primary=(idx == 0),  # First image is the sample/preview
                display_order=idx
            )
            db.add(image)
    
    db.commit()
    db.refresh(new_product)
    
    # Update vendor product count
    vendor.product_count = db.query(Product).filter(Product.vendor_id == vendor.id).count()
    db.commit()
    
    images = [img.image_url for img in new_product.images]
    product_dict = {
        **new_product.__dict__,
        "images": images
    }
    return ProductResponse(**product_dict)


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product: ProductCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update product information (vendor only)"""
    existing_product = db.query(Product).filter(Product.id == product_id).first()
    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check ownership
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
    if existing_product.vendor_id != vendor.id and current_user.role.value != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this product"
        )
    
    # Update product fields
    for field, value in product.dict(exclude={"images"}).items():
        setattr(existing_product, field, value)
    
    # Update images (require at least one image unless pruebas is True)
    if product.images is not None:
        if not product.pruebas and len(product.images) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="At least one product image (sample/preview) is required. Use 'pruebas: true' to bypass this requirement."
            )
        # Validate image URLs (if images are provided)
        if len(product.images) > 0:
            for image_url in product.images:
                if not image_url or not image_url.strip():
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Image URLs cannot be empty"
                    )
        # Delete old images
        db.query(ProductImage).filter(ProductImage.product_id == product_id).delete()
        # Add new images (first image is the primary/sample image) - only if images are provided
        if len(product.images) > 0:
            for idx, image_url in enumerate(product.images):
                image = ProductImage(
                    product_id=product_id,
                    image_url=image_url.strip(),
                    is_primary=(idx == 0),  # First image is the sample/preview
                    display_order=idx
                )
                db.add(image)
    
    db.commit()
    db.refresh(existing_product)
    
    images = [img.image_url for img in existing_product.images]
    product_dict = {
        **existing_product.__dict__,
        "images": images
    }
    return ProductResponse(**product_dict)


@router.delete("/{product_id}", status_code=204)
async def delete_product(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a product (vendor only)"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check ownership
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()
    if product.vendor_id != vendor.id and current_user.role.value != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this product"
        )
    
    db.delete(product)
    db.commit()
    return None
