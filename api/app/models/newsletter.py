"""
Newsletter Subscription Model
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func
from app.database.base import Base


class NewsletterSubscription(Base):
    """Newsletter subscription model"""
    __tablename__ = "newsletter_subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    subscribed_at = Column(DateTime(timezone=True), server_default=func.now())
    unsubscribed_at = Column(DateTime(timezone=True), nullable=True)
    source = Column(String, nullable=True)  # e.g., "popup", "footer", "registration"

    def __repr__(self):
        return f"<NewsletterSubscription(id={self.id}, email={self.email}, active={self.is_active})>"

