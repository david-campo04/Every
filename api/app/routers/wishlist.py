"""
Wishlist Router - Simple functional implementation
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional

from app.database.base import get_db
from app.models.wishlist import Wishlist
from app.models.product import Product
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter()


class WishlistItemResponse(BaseModel):
    """Wishlist item response schema"""
    id: int
    product_id: int
    product_name: str
    product_price: float
    product_image: str = ""
    rating: Optional[float] = None

    class Config:
        from_attributes = True


@router.get("/", response_model=List[WishlistItemResponse])
async def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's wishlist"""
    wishlist_items = db.query(Wishlist).filter(Wishlist.user_id == current_user.id).all()
    
    result = []
    for item in wishlist_items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            continue
        
        # Get primary image
        primary_image = ""
        if product.images:
            primary_img = next((img for img in product.images if img.is_primary), product.images[0] if product.images else None)
            if primary_img:
                primary_image = primary_img.image_url
        
        result.append(WishlistItemResponse(
            id=item.id,
            product_id=product.id,
            product_name=product.name,
            product_price=product.price,
            product_image=primary_image,
            rating=product.rating
        ))
    
    return result


@router.post("/{product_id}", response_model=WishlistItemResponse)
async def add_to_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add product to wishlist"""
    # Check product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if already in wishlist
    existing = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Product already in wishlist")
    
    # Add to wishlist
    wishlist_item = Wishlist(
        user_id=current_user.id,
        product_id=product_id
    )
    
    db.add(wishlist_item)
    db.commit()
    db.refresh(wishlist_item)
    
    # Get primary image
    primary_image = ""
    if product.images:
        primary_img = next((img for img in product.images if img.is_primary), product.images[0] if product.images else None)
        if primary_img:
            primary_image = primary_img.image_url
    
    return WishlistItemResponse(
        id=wishlist_item.id,
        product_id=product.id,
        product_name=product.name,
        product_price=product.price,
        product_image=primary_image,
        rating=product.rating
    )


@router.delete("/{product_id}", status_code=204)
async def remove_from_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Remove product from wishlist"""
    wishlist_item = db.query(Wishlist).filter(
        Wishlist.user_id == current_user.id,
        Wishlist.product_id == product_id
    ).first()
    
    if not wishlist_item:
        raise HTTPException(status_code=404, detail="Product not found in wishlist")
    
    db.delete(wishlist_item)
    db.commit()
    return None

