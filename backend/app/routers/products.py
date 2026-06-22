from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Product, Category, Brand, ProductImage
from app.schemas import ProductOut, CategoryOut, BrandOut
from app.auth import slugify

router = APIRouter(prefix="/api", tags=["products"])


def _split(value: str) -> List[str]:
    return [x.strip() for x in value.split(",") if x.strip()]


def serialize_product(p: Product) -> dict:
    data = {
        "id": p.id,
        "name": p.name,
        "slug": p.slug,
        "description": p.description,
        "price": p.price,
        "sale_price": p.sale_price,
        "effective_price": p.effective_price,
        "category_id": p.category_id,
        "brand_id": p.brand_id,
        "sizes": _split(p.sizes or ""),
        "colors": _split(p.colors or ""),
        "stock": p.stock,
        "is_featured": p.is_featured,
        "rating": p.rating,
        "review_count": p.review_count,
        "created_at": p.created_at,
        "images": [
            {"id": img.id, "url": img.url, "position": img.position}
            for img in p.images
        ],
        "category": p.category,
        "brand": p.brand,
    }
    return data


@router.get("/products")
def list_products(
    category: Optional[str] = None,    # category slug
    brand: Optional[str] = None,        # brand slug
    size: Optional[str] = None,
    color: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    search: Optional[str] = None,
    sort: Optional[str] = Query(None, regex="^(newest|price_asc|price_desc|rating)$"),
    featured: Optional[bool] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db),
):
    q = db.query(Product).options(
        joinedload(Product.category), joinedload(Product.brand), joinedload(Product.images)
    )

    if category:
        cat = db.query(Category).filter(Category.slug == category).first()
        if cat:
            q = q.filter(Product.category_id == cat.id)
    if brand:
        br = db.query(Brand).filter(Brand.slug == brand).first()
        if br:
            q = q.filter(Product.brand_id == br.id)
    if size:
        q = q.filter(Product.sizes.ilike(f"%{size}%"))
    if color:
        q = q.filter(Product.colors.ilike(f"%{color}%"))
    if min_price is not None:
        q = q.filter(Product.price >= min_price)
    if max_price is not None:
        q = q.filter(Product.price <= max_price)
    if search:
        q = q.filter(Product.name.ilike(f"%{search}%"))
    if featured:
        q = q.filter(Product.is_featured.is_(True))

    if sort == "price_asc":
        q = q.order_by(Product.price.asc())
    elif sort == "price_desc":
        q = q.order_by(Product.price.desc())
    elif sort == "rating":
        q = q.order_by(Product.rating.desc())
    else:
        q = q.order_by(Product.created_at.desc())

    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()

    return {
        "items": [serialize_product(p) for p in items],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
    }


@router.get("/products/{slug}", response_model=ProductOut)
def get_product(slug: str, db: Session = Depends(get_db)):
    p = (
        db.query(Product)
        .options(joinedload(Product.category), joinedload(Product.brand), joinedload(Product.images))
        .filter(Product.slug == slug)
        .first()
    )
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return serialize_product(p)


@router.get("/categories", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.name).all()


@router.get("/brands", response_model=List[BrandOut])
def list_brands(db: Session = Depends(get_db)):
    return db.query(Brand).order_by(Brand.name).all()
