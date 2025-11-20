"""
Reviews Router - Simple functional implementation
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from app.database.base import get_db
from app.models.review import Review
from app.models.product import Product
from app.models.user import User
from app.routers.auth import get_current_user

router = APIRouter()


class ReviewCreate(BaseModel):
    """Review creation schema"""
    product_id: int
    rating: int  # 1-5
    comment: Optional[str] = None


class ReviewResponse(BaseModel):
    """Review response schema"""
    id: int
    product_id: int
    user_id: int
    user_name: str
    rating: int
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


@router.get("/product/{product_id}", response_model=List[ReviewResponse])
async def get_product_reviews(
    product_id: int,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get reviews for a product"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    reviews = db.query(Review).filter(
        Review.product_id == product_id
    ).filter(
        Review.is_approved == True
    ).order_by(Review.created_at.desc()).offset(skip).limit(limit).all()
    
    result = []
    for review in reviews:
        user = db.query(User).filter(User.id == review.user_id).first()
        result.append(ReviewResponse(
            id=review.id,
            product_id=review.product_id,
            user_id=review.user_id,
            user_name=user.full_name if user else "Anonymous",
            rating=review.rating,
            comment=review.comment,
            created_at=review.created_at
        ))
    
    return result


@router.post("/", response_model=ReviewResponse, status_code=201)
async def create_review(
    review: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new review"""
    if not 1 <= review.rating <= 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    
    # Check product exists
    product = db.query(Product).filter(Product.id == review.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if user already reviewed this product
    existing_review = db.query(Review).filter(
        Review.product_id == review.product_id,
        Review.user_id == current_user.id
    ).first()
    
    if existing_review:
        raise HTTPException(
            status_code=400,
            detail="You have already reviewed this product"
        )
    
    # Create review
    new_review = Review(
        product_id=review.product_id,
        user_id=current_user.id,
        rating=review.rating,
        comment=review.comment,
        is_approved=True  # Auto-approve for simplicity
    )
    
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    
    # Update product rating
    avg_rating = db.query(func.avg(Review.rating)).filter(
        Review.product_id == review.product_id,
        Review.is_approved == True
    ).scalar()
    
    review_count = db.query(func.count(Review.id)).filter(
        Review.product_id == review.product_id,
        Review.is_approved == True
    ).scalar()
    
    product.rating = round(avg_rating, 2) if avg_rating else 0.0
    product.review_count = review_count
    db.commit()
    
    return ReviewResponse(
        id=new_review.id,
        product_id=new_review.product_id,
        user_id=new_review.user_id,
        user_name=current_user.full_name,
        rating=new_review.rating,
        comment=new_review.comment,
        created_at=new_review.created_at
    )


@router.put("/{review_id}", response_model=ReviewResponse)
async def update_review(
    review_id: int,
    rating: int,
    comment: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a review"""
    if not 1 <= rating <= 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
    
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    
    # Check ownership
    if review.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only update your own reviews")
    
    review.rating = rating
    if comment is not None:
        review.comment = comment
    
    db.commit()
    db.refresh(review)
    
    # Update product rating
    product = db.query(Product).filter(Product.id == review.product_id).first()
    if product:
        avg_rating = db.query(func.avg(Review.rating)).filter(
            Review.product_id == review.product_id,
            Review.is_approved == True
        ).scalar()
        
        review_count = db.query(func.count(Review.id)).filter(
            Review.product_id == review.product_id,
            Review.is_approved == True
        ).scalar()
        
        product.rating = round(avg_rating, 2) if avg_rating else 0.0
        product.review_count = review_count
        db.commit()
    
    user = db.query(User).filter(User.id == review.user_id).first()
    return ReviewResponse(
        id=review.id,
        product_id=review.product_id,
        user_id=review.user_id,
        user_name=user.full_name if user else "Anonymous",
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at
    )


@router.delete("/{review_id}", status_code=204)
async def delete_review(
    review_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a review"""
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    
    # Check ownership or admin
    if review.user_id != current_user.id and current_user.role.value != "admin":
        raise HTTPException(status_code=403, detail="You don't have permission to delete this review")
    
    product_id = review.product_id
    db.delete(review)
    db.commit()
    
    # Update product rating
    product = db.query(Product).filter(Product.id == product_id).first()
    if product:
        avg_rating = db.query(func.avg(Review.rating)).filter(
            Review.product_id == product_id,
            Review.is_approved == True
        ).scalar()
        
        review_count = db.query(func.count(Review.id)).filter(
            Review.product_id == product_id,
            Review.is_approved == True
        ).scalar()
        
        product.rating = round(avg_rating, 2) if avg_rating else 0.0
        product.review_count = review_count
        db.commit()
    
    return None
