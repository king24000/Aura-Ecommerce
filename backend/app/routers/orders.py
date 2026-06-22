import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Order, OrderItem, Cart, Product
from app.schemas import OrderCreate, OrderOut
from app.auth import get_current_user

router = APIRouter(prefix="/api/orders", tags=["orders"])


def _line_total(items):
    total = 0.0
    for it in items:
        price = it.product.effective_price if it.product else 0
        total += price * it.quantity
    return total


@router.post("", response_model=OrderOut)
def place_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not user.cart or not user.cart.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total = _line_total(user.cart.items)
    order = Order(
        user_id=user.id,
        order_number="ORD" + uuid.uuid4().hex[:8].upper(),
        total=total,
        status="pending",
        payment_method=payload.payment_method or "COD",
        full_name=payload.full_name,
        phone=payload.phone,
        address_line=payload.address_line,
        city=payload.city,
        state=payload.state,
        pincode=payload.pincode,
    )
    db.add(order)
    db.flush()

    for ci in user.cart.items:
        product = ci.product
        if not product:
            continue
        img_url = product.images[0].url if product.images else None
        oi = OrderItem(
            order_id=order.id,
            product_id=product.id,
            product_name=product.name,
            product_image=img_url,
            quantity=ci.quantity,
            price=product.effective_price,
            size=ci.size,
            color=ci.color,
        )
        db.add(oi)
        # reduce stock
        product.stock = max(0, product.stock - ci.quantity)

    # clear cart
    for ci in list(user.cart.items):
        db.delete(ci)
    db.commit()
    db.refresh(order)
    return order


@router.get("", response_model=list[OrderOut])
def my_orders(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return (
        db.query(Order)
        .filter(Order.user_id == user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order or (order.user_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=404, detail="Order not found")
    return order
