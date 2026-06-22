from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import User, Cart, CartItem, Product
from app.schemas import CartItemCreate, CartOut
from app.auth import get_current_user

router = APIRouter(prefix="/api/cart", tags=["cart"])


def get_or_create_cart(db: Session, user: User) -> Cart:
    if not user.cart:
        cart = Cart(user_id=user.id)
        db.add(cart)
        db.commit()
        db.refresh(user)
    return user.cart


@router.get("", response_model=CartOut)
def get_cart(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    cart = get_or_create_cart(db, user)
    db.refresh(cart)
    return cart


@router.post("", response_model=CartOut)
def add_to_cart(
    payload: CartItemCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.stock < payload.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock")

    cart = get_or_create_cart(db, user)

    # merge identical line items (same product, size, color)
    existing = next(
        (
            ci for ci in cart.items
            if ci.product_id == payload.product_id
            and ci.size == payload.size
            and ci.color == payload.color
        ),
        None,
    )
    if existing:
        existing.quantity += payload.quantity
    else:
        item = CartItem(
            cart_id=cart.id,
            product_id=payload.product_id,
            quantity=payload.quantity,
            size=payload.size,
            color=payload.color,
        )
        db.add(item)
    db.commit()
    db.refresh(cart)
    return cart


@router.put("/{item_id}", response_model=CartOut)
def update_qty(
    item_id: int,
    payload: CartItemCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cart = get_or_create_cart(db, user)
    item = next((ci for ci in cart.items if ci.id == item_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    if payload.quantity <= 0:
        db.delete(item)
    else:
        item.quantity = payload.quantity
    db.commit()
    db.refresh(cart)
    return cart


@router.delete("/{item_id}", response_model=CartOut)
def remove_item(
    item_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    cart = get_or_create_cart(db, user)
    item = next((ci for ci in cart.items if ci.id == item_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    db.delete(item)
    db.commit()
    db.refresh(cart)
    return cart


@router.delete("", response_model=CartOut)
def clear_cart(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    cart = get_or_create_cart(db, user)
    for ci in list(cart.items):
        db.delete(ci)
    db.commit()
    db.refresh(cart)
    return cart
