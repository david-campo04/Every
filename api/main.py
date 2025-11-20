"""
A2Z Clone - FastAPI Application
E-commerce API for A2Z Clone platform
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

from app.routers import (
    auth,
    products,
    users,
    orders,
    cart,
    categories,
    vendors,
    reviews,
    wishlist,
    newsletter
)

# Initialize FastAPI app
app = FastAPI(
    title="A2Z Clone API",
    description="E-commerce API for A2Z Clone platform",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS Middleware
from app.config import settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list if hasattr(settings, 'allowed_origins_list') else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(orders.router, prefix="/api/orders", tags=["Orders"])
app.include_router(cart.router, prefix="/api/cart", tags=["Cart"])
app.include_router(categories.router, prefix="/api/categories", tags=["Categories"])
app.include_router(vendors.router, prefix="/api/vendors", tags=["Vendors"])
app.include_router(reviews.router, prefix="/api/reviews", tags=["Reviews"])
app.include_router(wishlist.router, prefix="/api/wishlist", tags=["Wishlist"])
app.include_router(newsletter.router, prefix="/api/newsletter", tags=["Newsletter"])


@app.get("/")
async def root():
    """Root endpoint"""
    logger.info("Root endpoint accessed")
    return {
        "message": "Welcome to A2Z Clone API",
        "version": "1.0.0",
        "docs": "/api/docs",
        "health": "/api/health"
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    import logging
    logging.info("Health check requested")
    return {
        "status": "healthy",
        "service": "A2Z Clone API",
        "version": "1.0.0",
        "timestamp": datetime.now().isoformat()
    }


if __name__ == "__main__":
    import uvicorn
    logger.info("Starting A2Z Clone API server...")
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info",
        access_log=True
    )


