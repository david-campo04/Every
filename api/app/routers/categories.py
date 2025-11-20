"""
Categories Router - Simple functional implementation
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from app.database.base import get_db
from app.models.category import Category

router = APIRouter()


class CategoryBase(BaseModel):
    """Base category schema"""
    name: str
    description: Optional[str] = None
    parent_id: Optional[int] = None


class CategoryCreate(CategoryBase):
    """Category creation schema"""
    pass


class CategoryResponse(CategoryBase):
    """Category response schema"""
    id: int
    created_at: datetime
    product_count: int = 0

    class Config:
        from_attributes = True


@router.get("/", response_model=List[CategoryResponse])
async def get_categories(
    parent_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Get list of categories"""
    query = db.query(Category)
    
    if parent_id is not None:
        query = query.filter(Category.parent_id == parent_id)
    else:
        query = query.filter(Category.parent_id.is_(None))
    
    categories = query.all()
    
    result = []
    for category in categories:
        # Count products in category
        product_count = len(category.products) if category.products else 0
        result.append(CategoryResponse(
            id=category.id,
            name=category.name,
            description=category.description,
            parent_id=category.parent_id,
            created_at=category.created_at,
            product_count=product_count
        ))
    
    return result


@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(category_id: int, db: Session = Depends(get_db)):
    """Get category by ID"""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    product_count = len(category.products) if category.products else 0
    
    return CategoryResponse(
        id=category.id,
        name=category.name,
        description=category.description,
        parent_id=category.parent_id,
        created_at=category.created_at,
        product_count=product_count
    )


@router.post("/", response_model=CategoryResponse, status_code=201)
async def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db)
):
    """Create a new category"""
    # Check parent exists if provided
    if category.parent_id:
        parent = db.query(Category).filter(Category.id == category.parent_id).first()
        if not parent:
            raise HTTPException(status_code=404, detail="Parent category not found")
    
    new_category = Category(
        name=category.name,
        description=category.description,
        parent_id=category.parent_id
    )
    
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    
    return CategoryResponse(
        id=new_category.id,
        name=new_category.name,
        description=new_category.description,
        parent_id=new_category.parent_id,
        created_at=new_category.created_at,
        product_count=0
    )
