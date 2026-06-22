from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    User, Product, Category, Brand, ProductImage, Order
)
from app.schemas import (
    ProductCreate, ProductUpdate, ProductOut,
    CategoryCreate, CategoryOut,
    BrandCreate, BrandOut,
    OrderOut, OrderStatusUpdate,
    UserOut,
)
from app.auth import get_admin_user, slugify

router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
    dependencies=[Depends(get_admin_user)],
)


# ---------------- CATEGORIES ----------------
@router.post("/categories", response_model=CategoryOut)
def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    slug = payload.slug or slugify(payload.name)
    if db.query(Category).filter(Category.slug == slug).first():
        raise HTTPException(status_code=400, detail="Slug already exists")
    cat = Category(
        name=payload.name,
        slug=slug,
        image=payload.image,
        description=payload.description,
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return cat


@router.put("/categories/{cat_id}", response_model=CategoryOut)
def update_category(cat_id: int, payload: CategoryCreate, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == cat_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    cat.name = payload.name
    if payload.slug:
        cat.slug = payload.slug
    cat.image = payload.image
    cat.description = payload.description
    db.commit()
    db.refresh(cat)
    return cat


@router.delete("/categories/{cat_id}")
def delete_category(cat_id: int, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.id == cat_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(cat)
    db.commit()
    return {"message": "Deleted"}


# ---------------- BRANDS ----------------
@router.post("/brands", response_model=BrandOut)
def create_brand(payload: BrandCreate, db: Session = Depends(get_db)):
    slug = payload.slug or slugify(payload.name)
    if db.query(Brand).filter(Brand.slug == slug).first():
        raise HTTPException(status_code=400, detail="Slug already exists")
    brand = Brand(
        name=payload.name,
        slug=slug,
        logo=payload.logo,
        description=payload.description,
    )
    db.add(brand)
    db.commit()
    db.refresh(brand)
    return brand


@router.put("/brands/{brand_id}", response_model=BrandOut)
def update_brand(brand_id: int, payload: BrandCreate, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    brand.name = payload.name
    if payload.slug:
        brand.slug = payload.slug
    brand.logo = payload.logo
    brand.description = payload.description
    db.commit()
    db.refresh(brand)
    return brand


@router.delete("/brands/{brand_id}")
def delete_brand(brand_id: int, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.id == brand_id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    db.delete(brand)
    db.commit()
    return {"message": "Deleted"}


# ---------------- PRODUCTS ----------------
@router.post("/products", response_model=ProductOut)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    slug = payload.slug or slugify(payload.name)
    base = slug
    i = 1
    while db.query(Product).filter(Product.slug == slug).first():
        slug = f"{base}-{i}"
        i += 1

    product = Product(
        name=payload.name,
        slug=slug,
        description=payload.description,
        price=payload.price,
        sale_price=payload.sale_price,
        category_id=payload.category_id,
        brand_id=payload.brand_id,
        sizes=",".join(payload.sizes),
        colors=",".join(payload.colors),
        stock=payload.stock,
        is_featured=payload.is_featured,
        rating=payload.rating,
        review_count=payload.review_count,
    )
    db.add(product)
    db.flush()

    for idx, url in enumerate(payload.image_urls):
        db.add(ProductImage(product_id=product.id, url=url, position=idx))

    db.commit()
    db.refresh(product)
    return product


@router.put("/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if payload.name is not None:
        product.name = payload.name
    if payload.description is not None:
        product.description = payload.description
    if payload.price is not None:
        product.price = payload.price
    if payload.sale_price is not None:
        product.sale_price = payload.sale_price
    if payload.category_id is not None:
        product.category_id = payload.category_id
    if payload.brand_id is not None:
        product.brand_id = payload.brand_id
    if payload.sizes is not None:
        product.sizes = ",".join(payload.sizes)
    if payload.colors is not None:
        product.colors = ",".join(payload.colors)
    if payload.stock is not None:
        product.stock = payload.stock
    if payload.is_featured is not None:
        product.is_featured = payload.is_featured

    db.commit()
    db.refresh(product)
    return product


@router.put("/products/{product_id}/images")
def replace_images(product_id: int, urls: List[str], db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for img in product.images:
        db.delete(img)
    for idx, url in enumerate(urls):
        db.add(ProductImage(product_id=product.id, url=url, position=idx))
    db.commit()
    return {"message": "Images updated"}


@router.delete("/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()
    return {"message": "Deleted"}


# ---------------- ORDERS ----------------
@router.get("/orders", response_model=List[OrderOut])
def all_orders(db: Session = Depends(get_db)):
    return db.query(Order).order_by(Order.created_at.desc()).all()


@router.put("/orders/{order_id}/status", response_model=OrderOut)
def update_order_status(order_id: int, payload: OrderStatusUpdate, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    valid = {"pending", "confirmed", "shipped", "delivered", "cancelled"}
    if payload.status not in valid:
        raise HTTPException(status_code=400, detail="Invalid status")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order


# ---------------- USERS ----------------
@router.get("/users", response_model=List[UserOut])
def all_users(db: Session = Depends(get_db)):
    return db.query(User).order_by(User.id).all()


# ---------------- DASHBOARD STATS ----------------
@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    total_orders = db.query(Order).count()
    total_revenue = sum(o.total for o in db.query(Order).all())
    total_products = db.query(Product).count()
    total_users = db.query(User).filter(User.role == "customer").count()
    total_categories = db.query(Category).count()
    total_brands = db.query(Brand).count()

    recent_orders = (
        db.query(Order).order_by(Order.created_at.desc()).limit(5).all()
    )
    low_stock = (
        db.query(Product).filter(Product.stock <= 5).order_by(Product.stock.asc()).limit(8).all()
    )

    return {
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "total_products": total_products,
        "total_users": total_users,
        "total_categories": total_categories,
        "total_brands": total_brands,
        "recent_orders": [
            {
                "id": o.id,
                "order_number": o.order_number,
                "total": o.total,
                "status": o.status,
                "customer": o.full_name,
                "created_at": o.created_at.isoformat(),
            }
            for o in recent_orders
        ],
        "low_stock": [
            {"id": p.id, "name": p.name, "stock": p.stock}
            for p in low_stock
        ],
    }
