"""
Newsletter Router - Maneja suscripciones al newsletter
"""

from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

from app.database.base import get_db
from app.models.newsletter import NewsletterSubscription

router = APIRouter()


class NewsletterSubscribe(BaseModel):
    """Newsletter subscription request"""
    email: EmailStr
    source: Optional[str] = Field(default="popup", description="Source of subscription (popup, footer, etc.)")


class NewsletterUnsubscribe(BaseModel):
    """Newsletter unsubscribe request"""
    email: EmailStr


class NewsletterResponse(BaseModel):
    """Newsletter subscription response"""
    id: int
    email: str
    is_active: bool
    subscribed_at: datetime
    source: Optional[str] = None

    class Config:
        from_attributes = True


@router.post("/subscribe", response_model=NewsletterResponse, status_code=201)
async def subscribe_newsletter(
    subscription: NewsletterSubscribe,
    db: Session = Depends(get_db)
):
    """Subscribe to newsletter"""
    # Check if email already exists
    existing = db.query(NewsletterSubscription).filter(
        NewsletterSubscription.email == subscription.email
    ).first()

    if existing:
        # If exists and inactive, reactivate
        if not existing.is_active:
            existing.is_active = True
            existing.unsubscribed_at = None
            existing.source = subscription.source
            db.commit()
            db.refresh(existing)
            return NewsletterResponse(
                id=existing.id,
                email=existing.email,
                is_active=existing.is_active,
                subscribed_at=existing.subscribed_at,
                source=existing.source
            )
        else:
            # Already subscribed
            return NewsletterResponse(
                id=existing.id,
                email=existing.email,
                is_active=existing.is_active,
                subscribed_at=existing.subscribed_at,
                source=existing.source
            )

    # Create new subscription
    new_subscription = NewsletterSubscription(
        email=subscription.email,
        source=subscription.source,
        is_active=True
    )

    db.add(new_subscription)
    db.commit()
    db.refresh(new_subscription)

    return NewsletterResponse(
        id=new_subscription.id,
        email=new_subscription.email,
        is_active=new_subscription.is_active,
        subscribed_at=new_subscription.subscribed_at,
        source=new_subscription.source
    )


@router.post("/unsubscribe", response_model=dict, status_code=200)
async def unsubscribe_newsletter(
    unsubscribe: NewsletterUnsubscribe,
    db: Session = Depends(get_db)
):
    """Unsubscribe from newsletter"""
    subscription = db.query(NewsletterSubscription).filter(
        NewsletterSubscription.email == unsubscribe.email
    ).first()

    if not subscription:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Email not found in subscriptions"
        )

    if not subscription.is_active:
        return {"message": "Email already unsubscribed"}

    subscription.is_active = False
    subscription.unsubscribed_at = datetime.utcnow()
    db.commit()

    return {"message": "Successfully unsubscribed"}


@router.get("/check/{email}", response_model=dict)
async def check_subscription(
    email: str,
    db: Session = Depends(get_db)
):
    """Check if email is subscribed"""
    subscription = db.query(NewsletterSubscription).filter(
        NewsletterSubscription.email == email
    ).first()

    if not subscription:
        return {"subscribed": False, "email": email}

    return {
        "subscribed": subscription.is_active,
        "email": email,
        "subscribed_at": subscription.subscribed_at.isoformat() if subscription.subscribed_at else None
    }

