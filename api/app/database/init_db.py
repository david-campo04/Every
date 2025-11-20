"""
Initialize database - Create all tables
"""

from app.database.base import Base, engine
from app.models import (
    User, Category, Vendor, Product, ProductImage,
    Order, OrderItem, Cart, Review, Address,
    Coupon, Wishlist, Notification, Report
)
from app.models.newsletter import NewsletterSubscription


def init_db():
    """Create all database tables"""
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")


if __name__ == "__main__":
    init_db()


