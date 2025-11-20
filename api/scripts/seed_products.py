"""
Script para registrar productos de ejemplo en la base de datos
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.database.base import SessionLocal, engine
from app.models import User, Category, Vendor, Product, ProductImage
from app.models.user import UserRole
import bcrypt

def get_or_create_category(db: Session, name: str):
    """Get or create a category"""
    category = db.query(Category).filter(Category.name == name).first()
    if not category:
        category = Category(name=name, description=f"{name} category")
        db.add(category)
        db.commit()
        db.refresh(category)
    return category

def get_or_create_vendor_user(db: Session):
    """Get or create a vendor user"""
    vendor_user = db.query(User).filter(User.email == "vendor@example.com").first()
    if not vendor_user:
        # Create vendor user
        password_hash = bcrypt.hashpw("vendor123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        vendor_user = User(
            email="vendor@example.com",
            password_hash=password_hash,
            full_name="Vendor User",
            role=UserRole.VENDOR
        )
        db.add(vendor_user)
        db.commit()
        db.refresh(vendor_user)
        
        # Create vendor profile
        vendor = Vendor(
            user_id=vendor_user.id,
            name="Fashion Store",
            email=vendor_user.email,
            description="Quality fashion products",
            product_count=0
        )
        db.add(vendor)
        db.commit()
        db.refresh(vendor)
    else:
        vendor = db.query(Vendor).filter(Vendor.user_id == vendor_user.id).first()
        if not vendor:
            vendor = Vendor(
                user_id=vendor_user.id,
                name="Fashion Store",
                email=vendor_user.email,
                description="Quality fashion products",
                product_count=0
            )
            db.add(vendor)
            db.commit()
            db.refresh(vendor)
    return vendor_user, vendor

def seed_products():
    """Seed products into database"""
    db = SessionLocal()
    
    try:
        print("Creating categories...")
        dresses_cat = get_or_create_category(db, "Dresses")
        shirts_cat = get_or_create_category(db, "Shirts")
        pants_cat = get_or_create_category(db, "Pants")
        accessories_cat = get_or_create_category(db, "Accessories")
        
        print("Creating vendor...")
        vendor_user, vendor = get_or_create_vendor_user(db)
        
        print("Creating products...")
        
        products_data = [
            {
                "name": "Elegant Summer Dress",
                "description": "Beautiful summer dress perfect for any occasion",
                "short_description": "Elegant summer dress",
                "price": 79.99,
                "stock": 50,
                "category": dresses_cat,
                "sku": "DRS-001",
                "brand": "Fashion Brand",
                "season": "Summer",
                "color": "Blue",
                "fit": "Regular",
                "size": "M",
                "images": [
                    "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500",
                    "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500"
                ]
            },
            {
                "name": "Classic White Shirt",
                "description": "Classic white shirt for professional look",
                "short_description": "Classic white shirt",
                "price": 45.99,
                "stock": 100,
                "category": shirts_cat,
                "sku": "SHT-001",
                "brand": "Classic Wear",
                "season": "All Season",
                "color": "White",
                "fit": "Regular",
                "size": "L",
                "images": [
                    "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=500",
                    "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500"
                ]
            },
            {
                "name": "Denim Jeans",
                "description": "Comfortable denim jeans for everyday wear",
                "short_description": "Denim jeans",
                "price": 59.99,
                "stock": 75,
                "category": pants_cat,
                "sku": "PTS-001",
                "brand": "Denim Co",
                "season": "All Season",
                "color": "Blue",
                "fit": "Slim",
                "size": "32",
                "images": [
                    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
                    "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500"
                ]
            },
            {
                "name": "Leather Handbag",
                "description": "Elegant leather handbag for daily use",
                "short_description": "Leather handbag",
                "price": 89.99,
                "stock": 30,
                "category": accessories_cat,
                "sku": "ACC-001",
                "brand": "Luxury Bags",
                "season": "All Season",
                "color": "Brown",
                "fit": "One Size",
                "size": "Medium",
                "images": [
                    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
                    "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500"
                ]
            },
            {
                "name": "Floral Print Dress",
                "description": "Beautiful floral print dress for spring",
                "short_description": "Floral print dress",
                "price": 69.99,
                "stock": 40,
                "category": dresses_cat,
                "sku": "DRS-002",
                "brand": "Fashion Brand",
                "season": "Spring",
                "color": "Pink",
                "fit": "Regular",
                "size": "S",
                "images": [
                    "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500",
                    "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500"
                ]
            },
            {
                "name": "Casual T-Shirt",
                "description": "Comfortable casual t-shirt",
                "short_description": "Casual t-shirt",
                "price": 24.99,
                "stock": 150,
                "category": shirts_cat,
                "sku": "SHT-002",
                "brand": "Casual Wear",
                "season": "All Season",
                "color": "Black",
                "fit": "Regular",
                "size": "M",
                "images": [
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
                    "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=500"
                ]
            },
            {
                "name": "Formal Trousers",
                "description": "Professional formal trousers",
                "short_description": "Formal trousers",
                "price": 54.99,
                "stock": 60,
                "category": pants_cat,
                "sku": "PTS-002",
                "brand": "Formal Wear",
                "season": "All Season",
                "color": "Black",
                "fit": "Regular",
                "size": "34",
                "images": [
                    "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500",
                    "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500"
                ]
            },
            {
                "name": "Designer Sunglasses",
                "description": "Stylish designer sunglasses",
                "short_description": "Designer sunglasses",
                "price": 39.99,
                "stock": 80,
                "category": accessories_cat,
                "sku": "ACC-002",
                "brand": "SunStyle",
                "season": "Summer",
                "color": "Black",
                "fit": "One Size",
                "size": "Standard",
                "images": [
                    "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500",
                    "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500"
                ]
            },
        ]
        
        for product_data in products_data:
            # Check if product already exists
            existing = db.query(Product).filter(Product.sku == product_data["sku"]).first()
            if existing:
                print(f"Product {product_data['name']} already exists, skipping...")
                continue
            
            # Create product
            product = Product(
                name=product_data["name"],
                description=product_data["description"],
                short_description=product_data["short_description"],
                price=product_data["price"],
                stock=product_data["stock"],
                category_id=product_data["category"].id,
                vendor_id=vendor.id,
                sku=product_data["sku"],
                brand=product_data["brand"],
                season=product_data["season"],
                color=product_data["color"],
                fit=product_data["fit"],
                size=product_data["size"]
            )
            db.add(product)
            db.commit()
            db.refresh(product)
            
            # Add images
            for idx, image_url in enumerate(product_data["images"]):
                image = ProductImage(
                    product_id=product.id,
                    image_url=image_url,
                    is_primary=(idx == 0),
                    display_order=idx
                )
                db.add(image)
            
            db.commit()
            print(f"Created product: {product_data['name']}")
        
        # Update vendor product count
        vendor.product_count = db.query(Product).filter(Product.vendor_id == vendor.id).count()
        db.commit()
        
        print(f"\nSuccessfully created {len(products_data)} products!")
        print(f"Vendor: {vendor.name}")
        print(f"Total products: {vendor.product_count}")
        
    except Exception as e:
        print(f"Error seeding products: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_products()

